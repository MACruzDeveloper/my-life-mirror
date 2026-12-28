import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { APIError } from "@anthropic-ai/sdk";
import { ANTHROPIC_MODEL, AnthropicStructuredModel, estimateCostUsd, isOutOfCredit, usageLogFields } from "@modules/recommendations/infrastructure/anthropic/AnthropicStructuredModel";

const Schema = z.object({ text: z.string() });

/** Cliente simulado del SDK: devuelve lo que diga el test y guarda la petición. */
function fakeClient(response: unknown) {
  const parse = vi.fn<(request: unknown) => Promise<unknown>>(async () => response);
  return { client: { messages: { parse } } as never, parse };
}

const usage = { input_tokens: 120, output_tokens: 40 };

describe("AnthropicStructuredModel (RF-40b)", () => {
  it("pide a Claude Haiku 5.5, con esfuerzo bajo y salida con esquema, y devuelve la respuesta ya validada", async () => {
    const { client, parse } = fakeClient({ stop_reason: "end_turn", parsed_output: { text: "hola" }, usage });
    const model = new AnthropicStructuredModel(client);

    const answer = await model.ask({ system: "reglas", user: "{}", schema: Schema });

    expect(answer).toEqual({ text: "hola" });
    expect(model.model).toBe("claude-haiku-5-5");
    const request = parse.mock.calls[0][0] as { output_config: { format: unknown } };
    expect(request).toMatchObject({ model: ANTHROPIC_MODEL, system: "reglas", messages: [{ role: "user", content: "{}" }], output_config: { effort: "low" } });
    expect(request.output_config.format).toBeDefined();
  });

  it("max_tokens es 2000 salvo que se pida otro (las herramientas locales con respuestas largas)", async () => {
    const { client, parse } = fakeClient({ stop_reason: "end_turn", parsed_output: { text: "hola" }, usage });

    await new AnthropicStructuredModel(client).ask({ system: "s", user: "u", schema: Schema });
    await new AnthropicStructuredModel(client, { maxTokens: 4000 }).ask({ system: "s", user: "u", schema: Schema });

    expect(parse.mock.calls.map(([request]) => (request as { max_tokens: number }).max_tokens)).toEqual([2000, 4000]);
  });

  it("si el modelo rehúsa, falla (se verá el texto curado)", async () => {
    const { client } = fakeClient({ stop_reason: "refusal", parsed_output: null, usage });

    await expect(new AnthropicStructuredModel(client).ask({ system: "s", user: "u", schema: Schema })).rejects.toThrow(/rehusado/);
  });

  it("si la respuesta no encaja con el esquema, falla", async () => {
    const { client } = fakeClient({ stop_reason: "end_turn", parsed_output: null, usage });

    await expect(new AnthropicStructuredModel(client).ask({ system: "s", user: "u", schema: Schema })).rejects.toThrow(/esquema/);
  });

  it("si la respuesta se corta por max_tokens, o no cumple el esquema (también sus límites), falla diciendo por qué", async () => {
    const cut = fakeClient({ stop_reason: "max_tokens", parsed_output: { text: "a medias" }, usage });
    const tooLong = fakeClient({ stop_reason: "end_turn", parsed_output: { text: "demasiado largo" }, usage });

    await expect(new AnthropicStructuredModel(cut.client).ask({ system: "s", user: "u", schema: Schema })).rejects.toThrow(/max_tokens/);
    await expect(new AnthropicStructuredModel(tooLong.client).ask({ system: "s", user: "u", schema: z.object({ text: z.string().max(5) }) })).rejects.toThrow(/esquema/);
  });

  it("avisa del consumo de cada llamada, con la caché, el modelo y para qué era (E0: coste en los logs)", async () => {
    const { client } = fakeClient({ stop_reason: "end_turn", parsed_output: { text: "hola" }, usage: { ...usage, cache_read_input_tokens: 1000 } });
    const seen: unknown[] = [];

    await new AnthropicStructuredModel(client, { onUsage: (tokens) => void seen.push(tokens) }).ask({ system: "s", user: "u", schema: Schema, label: "writer" });

    expect(seen).toEqual([{ inputTokens: 120, outputTokens: 40, cacheReadTokens: 1000, cacheWriteTokens: 0, model: "claude-haiku-5-5", label: "writer" }]);
  });

  it("el coste sale de un solo precio, y la línea del log no lleva nada de la persona", () => {
    const tokens = { inputTokens: 1_000_000, outputTokens: 1_000_000, cacheReadTokens: 1_000_000, cacheWriteTokens: 1_000_000, model: ANTHROPIC_MODEL, label: "reviewer" };

    expect(estimateCostUsd(tokens)).toBeCloseTo(0.1 + 0.5 + 0.01 + 0.125);
    expect(Object.keys(usageLogFields(tokens)).sort()).toEqual(["cacheReadTokens", "cacheWriteTokens", "costUsd", "inputTokens", "label", "model", "outputTokens"]);
  });
});

describe("isOutOfCredit: reconoce la cuenta sin saldo, para que el log lo diga claro", () => {
  const apiError = (status: number, type: string, message: string) => APIError.generate(status, { type: "error", error: { type, message } }, message, new Headers());

  it("sí: el 400 de saldo insuficiente y el error de facturación", () => {
    expect(isOutOfCredit(apiError(400, "invalid_request_error", "Your credit balance is too low to access the Anthropic API."))).toBe(true);
    expect(isOutOfCredit(apiError(402, "billing_error", "Billing issue"))).toBe(true);
  });

  it("no: el servicio saturado, otra petición mal formada o un fallo que no es de la API", () => {
    expect(isOutOfCredit(apiError(529, "overloaded_error", "Overloaded"))).toBe(false);
    expect(isOutOfCredit(apiError(400, "invalid_request_error", "max_tokens: too large"))).toBe(false);
    expect(isOutOfCredit(new Error("credit balance"))).toBe(false);
  });
});
