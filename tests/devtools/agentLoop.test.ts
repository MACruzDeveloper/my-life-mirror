import { describe, expect, it } from "vitest";
import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";
import { runAgentLoop, type AgentStep, type AgentTool } from "../../src/devtools/agentLoop";

type Message = Anthropic.Messages.Message;
type Params = Anthropic.Messages.MessageCreateParamsNonStreaming;

const usage = { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };

function toolUse(id: string, name: string, input: unknown): Message {
  return { stop_reason: "tool_use", content: [{ type: "tool_use", id, name, input }], usage } as unknown as Message;
}
function final(json: unknown): Message {
  return { stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(json) }], usage } as unknown as Message;
}

/** Cliente con respuestas guionizadas; guarda una copia de cada petición. */
function scriptedClient(responses: Message[]) {
  const calls: Params[] = [];
  return {
    calls,
    messages: {
      create: async (params: Params) => {
        calls.push({ ...params, messages: structuredClone(params.messages) });
        const next = responses.shift();
        if (!next) throw new Error("sin respuesta guionizada");
        return next;
      },
    },
  };
}

const echo: AgentTool<{ word: string }> = {
  name: "echo",
  description: "Devuelve la palabra.",
  input: z.object({ word: z.string().max(10) }),
  run: async ({ word }) => ({ word }),
};
const broken: AgentTool<{ word: string }> = { ...echo, name: "broken", run: async () => { throw new Error("fallo de la herramienta"); } };

const Output = z.object({ answer: z.string().max(20) });
const limits = { maxIterations: 4, maxCostUsd: 0.05, maxTokens: 500 };

function run(client: ReturnType<typeof scriptedClient>, overrides: Partial<Parameters<typeof runAgentLoop>[0]> = {}) {
  const steps: AgentStep[] = [];
  const promise = runAgentLoop({ client, model: "m", system: "sys", userMessage: "go", tools: [echo, broken] as AgentTool<unknown>[], output: Output, limits, onStep: (step) => steps.push(step), ...overrides });
  return promise.then((result) => ({ ...result, logged: steps }));
}

describe("runAgentLoop (DEV-01)", () => {
  it("ejecuta la herramienta, devuelve su resultado y termina con la respuesta validada; un paso por iteración", async () => {
    const client = scriptedClient([toolUse("t1", "echo", { word: "hola" }), final({ answer: "ok" })]);

    const result = await run(client);

    expect(result).toMatchObject({ status: "done", result: { answer: "ok" } });
    expect(result.logged.map((step) => [step.iteration, step.stopReason, step.toolCalls])).toEqual([[1, "tool_use", ["echo"]], [2, "end_turn", []]]);
    expect(result.costUsd).toBeCloseTo(2 * (1000 * 0.1 + 100 * 0.5) / 1_000_000);
    const second = client.calls[1].messages;
    expect(second[2]).toEqual({ role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: '{"word":"hola"}' }] });
  });

  it("una herramienta que falla o una entrada fuera del esquema vuelven como is_error y el bucle sigue", async () => {
    const client = scriptedClient([toolUse("t1", "broken", { word: "x" }), toolUse("t2", "echo", { word: "demasiado larga" }), final({ answer: "ok" })]);

    const result = await run(client);

    expect(result.status).toBe("done");
    expect(client.calls[1].messages[2].content).toEqual([expect.objectContaining({ tool_use_id: "t1", is_error: true, content: expect.stringContaining("fallo de la herramienta") })]);
    expect(client.calls[2].messages[4].content).toEqual([expect.objectContaining({ tool_use_id: "t2", is_error: true })]);
  });

  it("para en max_iterations si el modelo sigue pidiendo herramientas", async () => {
    const client = scriptedClient(Array.from({ length: 10 }, (_, i) => toolUse(`t${i}`, "echo", { word: "a" })));

    const result = await run(client);

    expect(result.status).toBe("max_iterations");
    expect(client.calls).toHaveLength(4);
  });

  it("para en budget antes de una llamada que superaría el tope", async () => {
    const client = scriptedClient(Array.from({ length: 10 }, (_, i) => toolUse(`t${i}`, "echo", { word: "a" })));

    // Cada llamada cuesta 0,00015 USD: tras dos, una tercera pasaría de 0,0004.
    const result = await run(client, { limits: { ...limits, maxCostUsd: 0.0004 } });

    expect(result.status).toBe("budget");
    expect(client.calls).toHaveLength(2);
  });

  it("una respuesta final que no cumple el esquema es invalid_output; un rechazo para sin reintentar", async () => {
    expect((await run(scriptedClient([final({ answer: "x".repeat(30) })]))).status).toBe("invalid_output");
    const refusal = { stop_reason: "refusal", content: [], usage } as unknown as Message;
    expect((await run(scriptedClient([refusal]))).status).toBe("refusal");
  });
});
