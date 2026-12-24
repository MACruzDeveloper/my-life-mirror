import { normalize } from "#modules/recommendations/domain/ideaSafety.js";

export interface Chunk {
  id: string;
  sourceId: string;
  text: string;
}

/** Palabras sin tildes ni mayúsculas, de dos letras o más. */
export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1);
}

/** DEV-02: fragmentos de una fuente, uniendo párrafos hasta unas `maxWords` palabras. */
export function chunkText(sourceId: string, text: string, maxWords = 200): Chunk[] {
  const chunks: Chunk[] = [];
  let current: string[] = [];
  let words = 0;
  const flush = () => {
    if (current.length) chunks.push({ id: `${sourceId}#${chunks.length + 1}`, sourceId, text: current.join("\n\n") });
    current = [];
    words = 0;
  };
  for (const paragraph of text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)) {
    const length = paragraph.split(/\s+/).length;
    if (words > 0 && words + length > maxWords) flush();
    current.push(paragraph);
    words += length;
  }
  flush();
  return chunks;
}

/**
 * DEV-02: búsqueda léxica BM25 sobre los fragmentos, en memoria. Con unas pocas
 * páginas no compensan los embeddings: sería otro servicio, otro gasto y otro
 * sitio al que mandar texto.
 */
export function createSearchIndex(chunks: Chunk[], { k1 = 1.2, b = 0.75 } = {}) {
  const documents = chunks.map((chunk) => tokenize(chunk.text));
  const averageLength = documents.reduce((sum, tokens) => sum + tokens.length, 0) / Math.max(documents.length, 1);
  const documentFrequency = new Map<string, number>();
  for (const tokens of documents) for (const token of new Set(tokens)) documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1);

  return {
    search(query: string, limit: number): Chunk[] {
      const terms = [...new Set(tokenize(query))];
      return documents
        .map((tokens, index) => {
          const score = terms.reduce((sum, term) => {
            const frequency = tokens.filter((token) => token === term).length;
            if (!frequency) return sum;
            const df = documentFrequency.get(term) ?? 0;
            const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5));
            return sum + (idf * frequency * (k1 + 1)) / (frequency + k1 * (1 - b + (b * tokens.length) / averageLength));
          }, 0);
          return { chunk: chunks[index], score };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ chunk }) => chunk);
    },
  };
}
