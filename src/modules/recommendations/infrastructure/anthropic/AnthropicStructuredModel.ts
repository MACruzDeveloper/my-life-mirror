import Anthropic, { APIError } from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import type { StructuredModel } from "./StructuredModel.js";

/** El Haiku actual: rápido y el más barato; suficiente para reescribir una frase o emparejar con una lista. */
export const ANTHROPIC_MODEL = "claude-haiku-5-5";

/** Margen para el razonamiento del modelo (cuenta como salida) más una respuesta corta. */
const MAX_TOKENS = 2000;
/** Por debajo del límite del caso de uso (8 s), para que la petición no siga viva (ni facturando) cuando ya nadie la espera. */
const TIMEOUT_MS = 7000;

/**
 * Precio de Claude Haiku 5.5, en USD por millón de tokens (prompts de hasta 100.000 tokens;
 * consultado el 23 dic. 2026). Un solo sitio: lo usan el log de producción y la evaluación.
 */
export const ANTHROPIC_PRICES = { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 } as const;

/** El consumo de una llamada. Sin nada de la persona: va tal cual al log. */
export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  model: string;
  /** Para qué era la llamada (`writer`, `reviewer`, `suggester`). */
  label?: string;
}

/** Coste estimado de una llamada, en USD. */
export function estimateCostUsd(usage: TokenUsage): number {
  const { input, output, cacheWrite, cacheRead } = ANTHROPIC_PRICES;
  return (usage.inputTokens * input + usage.outputTokens * output + usage.cacheWriteTokens * cacheWrite + usage.cacheReadTokens * cacheRead) / 1_000_000;
}

/** E0: la línea del log de cada llamada real ("Uso de IA"): tokens, modelo, para qué y coste. Nunca el id de la persona. */
export function usageLogFields(usage: TokenUsage) {
  return { ...usage, costUsd: Number(estimateCostUsd(usage).toFixed(6)) };
}

/**
 * La cuenta de la API sin saldo: un 400 «Your credit balance is too low» o un error de facturación.
 * El usuario ve lo mismo que con cualquier fallo (la idea original con su aviso); esto es para que el
 * log lo diga claro y el autor recargue el saldo, que ninguna API permite consultar.
 */
export function isOutOfCredit(error: unknown): boolean {
  if (!(error instanceof APIError)) return false;
  const type = (error.error as { error?: { type?: unknown } } | undefined)?.error?.type;
  return error.status === 402 || type === "billing_error" || /credit balance/i.test(error.message);
}

type MessagesClient = { messages: Pick<Anthropic["messages"], "parse"> };

/**
 * RF-40b: `StructuredModel` sobre la API de Anthropic. Esfuerzo bajo (son tareas
 * cortas) y salida estructurada: la respuesta llega ya validada contra el
 * esquema. Un rechazo del modelo o una respuesta que no encaja son errores, y
 * quien lo usa cae al texto curado. Sin reintentos: es mejor el texto curado
 * ahora que la idea personalizada tarde.
 */
export class AnthropicStructuredModel implements StructuredModel {
  readonly model = ANTHROPIC_MODEL;
  private readonly client: MessagesClient;
  private readonly onUsage?: (usage: TokenUsage) => void | Promise<void>;
  private readonly maxTokens: number;

  /** `maxTokens`: solo para las herramientas locales (DEV-02), con respuestas más largas que las de la app. */
  constructor(client: MessagesClient, options: { onUsage?: (usage: TokenUsage) => void | Promise<void>; maxTokens?: number } = {}) {
    this.client = client;
    this.onUsage = options.onUsage;
    this.maxTokens = options.maxTokens ?? MAX_TOKENS;
  }

  async ask<T>({ system, user, schema, label }: { system: string; user: string; schema: z.ZodType<T>; label?: string }): Promise<T> {
    const response = await this.client.messages.parse({
      model: ANTHROPIC_MODEL,
      max_tokens: this.maxTokens,
      system,
      messages: [{ role: "user", content: user }],
      output_config: { effort: "low", format: zodOutputFormat(schema) },
    });
    // Se espera: en una función serverless, lo que queda pendiente al responder puede no terminar.
    await this.onUsage?.({
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      cacheReadTokens: response.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: response.usage.cache_creation_input_tokens ?? 0,
      model: ANTHROPIC_MODEL,
      ...(label ? { label } : {}),
    });
    if (response.stop_reason === "refusal") throw new Error("El modelo ha rehusado la petición");
    if (response.stop_reason === "max_tokens") throw new Error("Respuesta cortada por max_tokens");
    // Se valida otra vez con zod: la API no impone las longitudes (`.max()`) de la salida estructurada.
    const parsed = schema.safeParse(response.parsed_output);
    if (!parsed.success) throw new Error("La respuesta del modelo no encaja con el esquema");
    return parsed.data;
  }
}

/** El modelo real, con la clave del servidor. */
export function createAnthropicModel(apiKey: string, options: { onUsage?: (usage: TokenUsage) => void | Promise<void> } = {}): AnthropicStructuredModel {
  return new AnthropicStructuredModel(new Anthropic({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 }), options);
}
