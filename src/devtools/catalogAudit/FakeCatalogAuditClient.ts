import type Anthropic from "@anthropic-ai/sdk";

type Params = Anthropic.Messages.MessageCreateParamsNonStreaming;
type Message = Anthropic.Messages.Message;

const NO_USAGE = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };

function respond(stopReason: Message["stop_reason"], content: unknown[]): Message {
  return { stop_reason: stopReason, content, usage: NO_USAGE } as unknown as Message;
}

/**
 * DEV-01: cliente simulado del agente revisor, sin red ni gasto. Sigue el guion de
 * una ejecución real: lee la categoría en los dos idiomas, comprueba la primera idea
 * y devuelve un informe sin hallazgos con las claves que ha leído.
 */
export class FakeCatalogAuditClient {
  readonly messages = { create: async (params: Params): Promise<Message> => this.next(params) };

  private next(params: Params): Message {
    const category = /"([^"]+)"/.exec(String(params.messages[0].content))?.[1] ?? "general";
    const results = params.messages.flatMap((message) =>
      message.role === "user" && Array.isArray(message.content) ? message.content.filter((block) => block.type === "tool_result") : [],
    );
    const ideas = results.flatMap((result) => {
      try {
        const value: unknown = JSON.parse(String(result.content));
        return Array.isArray(value) ? (value as { key: string; text: string }[]) : [];
      } catch {
        return [];
      }
    });

    if (results.length === 0) {
      return respond("tool_use", [
        { type: "tool_use", id: "fake-es", name: "catalog_list_ideas", input: { category, locale: "es" } },
        { type: "tool_use", id: "fake-en", name: "catalog_list_ideas", input: { category, locale: "en" } },
      ]);
    }
    if (results.length === 2 && ideas.length > 0) {
      return respond("tool_use", [{ type: "tool_use", id: "fake-check", name: "catalog_check_text", input: { text: ideas[0].text } }]);
    }
    const checkedKeys = [...new Set(ideas.map((idea) => idea.key))];
    return respond("end_turn", [{ type: "text", text: JSON.stringify({ category, checkedKeys, findings: [] }) }]);
  }
}
