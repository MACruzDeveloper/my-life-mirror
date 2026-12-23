import type { z } from "zod";
import type { StructuredModel } from "#modules/recommendations/infrastructure/anthropic/StructuredModel.js";

/**
 * DEV-02: modelo simulado, sin red ni gasto. Propone una idea con una cita real del
 * primer fragmento (pasa la verificación) y otra con una cita inventada (se descarta),
 * para ver el recorrido completo.
 */
export class FakeIdeaProposalModel implements StructuredModel {
  readonly model = "fake-proposer";

  async ask<T>({ user, schema }: { system: string; user: string; schema: z.ZodType<T>; label?: string }): Promise<T> {
    const { fragments } = JSON.parse(user) as { fragments: { sourceId: string; text: string }[] };
    const first = fragments[0];
    const sentence = first?.text.split(/(?<=[.!?])\s+/).find((part) => part.length >= 40) ?? first?.text ?? "";
    const idea = {
      textEs: "Idea simulada: elige un momento tranquilo de esta semana para probar algo pequeño de esta guía.",
      textEn: "Simulated idea: pick a calm moment this week to try something small from this guide.",
      why: "Simulada: comprueba el recorrido sin gastar.",
    };
    const proposals = first
      ? [
          { ...idea, sourceId: first.sourceId, quote: sentence.slice(0, 200) },
          { ...idea, sourceId: first.sourceId, quote: "Una cita inventada que no aparece en ninguna fuente." },
        ]
      : [];
    return schema.parse({ proposals });
  }
}
