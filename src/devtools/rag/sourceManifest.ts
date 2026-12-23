import { z } from "zod";
import { SUPPORTED_LOCALES } from "#shared/domain/locales.js";

/** DEV-02: una fuente externa del RAG. Su texto se descarga a `rag/sources/<id>.txt`, fuera de Git. */
export const RagSource = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).max(60),
  title: z.string().min(1).max(200),
  publisher: z.string().min(1).max(120),
  url: z.url({ protocol: /^https$/ }).max(500),
  locale: z.enum(SUPPORTED_LOCALES),
  /** Condiciones de reutilización, tal como las da la fuente. */
  license: z.string().min(1).max(300),
  /** La licencia de las fuentes públicas suele pedir citar la fecha de actualización; si no la hay, decirlo. */
  lastUpdated: z.string().min(1).max(100),
  categories: z.array(z.string().max(40)).min(1).max(20),
  /** Marcas de texto que delimitan el contenido (sin menús ni pie). */
  startAfter: z.string().max(200).optional(),
  endBefore: z.string().max(200).optional(),
});
export type RagSource = z.infer<typeof RagSource>;

export const SourceManifest = z.array(RagSource).max(50);
