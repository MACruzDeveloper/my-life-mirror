import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { estimateCostUsd, type TokenUsage } from "#modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel.js";

/** Una herramienta del agente: su entrada se describe y se valida con zod. */
export interface AgentTool<I> {
  name: string;
  /** Qué hace, cuándo usarla y qué devuelve (el modelo elige con esto). */
  description: string;
  input: z.ZodType<I>;
  run(input: I): Promise<unknown>;
}

export interface AgentLimits {
  maxIterations: number;
  maxCostUsd: number;
  maxTokens: number;
}

export const AGENT_STATUSES = ["done", "max_iterations", "budget", "refusal", "max_tokens", "invalid_output"] as const;
export type AgentStatus = (typeof AGENT_STATUSES)[number];

/** Lo que se registra de cada llamada al modelo. */
export interface AgentStep {
  iteration: number;
  stopReason: string | null;
  toolCalls: string[];
  usage: TokenUsage;
  /** Gasto acumulado de la ejecución, en USD. */
  costUsd: number;
}

export interface AgentRun<T> {
  status: AgentStatus;
  result?: T;
  steps: AgentStep[];
  costUsd: number;
}

type MessagesClient = { messages: { create(params: Anthropic.Messages.MessageCreateParamsNonStreaming): Promise<Anthropic.Messages.Message> } };

/**
 * Esquema de entrada de una herramienta. No es `strict`: la API no admite en ese modo
 * las longitudes máximas (`.max()`), y el bucle valida cada entrada con zod antes de ejecutarla.
 */
function toolDefinition(tool: AgentTool<unknown>): Anthropic.Messages.Tool {
  const schema = z.toJSONSchema(tool.input, { io: "input" }) as Record<string, unknown>;
  delete schema.$schema;
  return { name: tool.name, description: tool.description, input_schema: schema as Anthropic.Messages.Tool.InputSchema };
}

async function runTool(tools: AgentTool<unknown>[], block: Anthropic.Messages.ToolUseBlock): Promise<Anthropic.Messages.ToolResultBlockParam> {
  const tool = tools.find((candidate) => candidate.name === block.name);
  const fail = (message: string) => ({ type: "tool_result" as const, tool_use_id: block.id, is_error: true, content: message });
  if (!tool) return fail(`Unknown tool "${block.name}".`);
  const input = tool.input.safeParse(block.input);
  if (!input.success) return fail(`Invalid input: ${z.prettifyError(input.error)}`);
  try {
    return { type: "tool_result", tool_use_id: block.id, content: JSON.stringify(await tool.run(input.data)) };
  } catch (error) {
    return fail(`Tool failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function parseFinal<T>(response: Anthropic.Messages.Message, output: z.ZodType<T>): T | undefined {
  const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
  try {
    const parsed = output.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * DEV-01: bucle de agente con herramientas, manual (no el *tool runner* del SDK) para
 * registrar cada paso y parar por iteraciones o por gasto. Herramientas, sistema y
 * formato de salida no cambian entre llamadas, así la caché sirve en cada iteración.
 */
export async function runAgentLoop<T>(options: {
  client: MessagesClient;
  model: string;
  system: string;
  userMessage: string;
  tools: AgentTool<unknown>[];
  output: z.ZodType<T>;
  limits: AgentLimits;
  onStep: (step: AgentStep) => void;
}): Promise<AgentRun<T>> {
  const { client, model, system, userMessage, tools, output, limits, onStep } = options;
  const messages: Anthropic.Messages.MessageParam[] = [{ role: "user", content: userMessage }];
  const toolDefinitions = tools.map(toolDefinition);
  const steps: AgentStep[] = [];
  let costUsd = 0;
  let lastCostUsd = 0;
  const finish = (status: AgentStatus, result?: T): AgentRun<T> => ({ status, ...(result === undefined ? {} : { result }), steps, costUsd });

  for (let iteration = 1; iteration <= limits.maxIterations; iteration++) {
    // La próxima llamada costará, como poco, lo que la última: si no cabe, se para antes de hacerla.
    if (costUsd + lastCostUsd > limits.maxCostUsd) return finish("budget");
    const response = await client.messages.create({
      model,
      max_tokens: limits.maxTokens,
      system,
      cache_control: { type: "ephemeral" },
      tools: toolDefinitions,
      output_config: { effort: "low", format: zodOutputFormat(output) },
      messages,
    });
    const usage: TokenUsage = {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      cacheReadTokens: response.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: response.usage.cache_creation_input_tokens ?? 0,
      model,
    };
    lastCostUsd = estimateCostUsd(usage);
    costUsd += lastCostUsd;
    const toolUses = response.content.filter((block): block is Anthropic.Messages.ToolUseBlock => block.type === "tool_use");
    const step: AgentStep = { iteration, stopReason: response.stop_reason, toolCalls: toolUses.map((block) => block.name), usage, costUsd };
    steps.push(step);
    onStep(step);

    if (response.stop_reason === "tool_use") {
      messages.push({ role: "assistant", content: response.content });
      messages.push({ role: "user", content: await Promise.all(toolUses.map((block) => runTool(tools, block))) });
      continue;
    }
    if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") return finish(response.stop_reason);
    const result = parseFinal(response, output);
    return result === undefined ? finish("invalid_output") : finish("done", result);
  }
  return finish("max_iterations");
}
