const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú",
  ntilde: "ñ", Ntilde: "Ñ", uuml: "ü", Uuml: "Ü", iexcl: "¡", iquest: "¿", laquo: "«", raquo: "»", ordm: "º", ordf: "ª",
  ndash: "–", mdash: "—", hellip: "…", larr: "←", rarr: "→", reg: "®", copy: "©", trade: "™", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", middot: "·", deg: "°",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === "#") return String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)));
    return ENTITIES[entity] ?? match;
  });
}

/**
 * DEV-02: el texto legible de una página, con un párrafo por bloque. Sin
 * dependencias: las fuentes son pocas páginas sencillas, elegidas a mano.
 * `startAfter` y `endBefore` recortan el menú y el pie de cada sitio.
 */
export function htmlToText(html: string, markers: { startAfter?: string; endBefore?: string } = {}): string {
  const text = decodeEntities(
    html
      .replace(/<(head|script|style|noscript|nav|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<\/?(p|div|h[1-6]|li|ul|ol|br|tr|section|article|header|footer|table|blockquote)\b[^>]*>/gi, "\n\n")
      .replace(/<[^>]+>/g, " "),
  );
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
  const start = markers.startAfter ? paragraphs.indexOf(markers.startAfter) : 0;
  if (start < 0) throw new Error(`No está la marca de inicio "${markers.startAfter}"`);
  const from = start + (markers.startAfter?.length ?? 0);
  const end = markers.endBefore ? paragraphs.indexOf(markers.endBefore, from) : paragraphs.length;
  if (end < 0) throw new Error(`No está la marca de fin "${markers.endBefore}"`);
  return paragraphs.slice(from, end).trim();
}
