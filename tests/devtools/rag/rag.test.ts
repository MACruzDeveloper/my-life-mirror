import { describe, expect, it } from "vitest";
import manifest from "../../../rag/sources.json";
import { SourceManifest } from "../../../src/devtools/rag/sourceManifest";
import { chunkText, createSearchIndex } from "../../../src/devtools/rag/searchIndex";
import { htmlToText } from "../../../src/devtools/rag/htmlToText";
import { verifyProposals, type IdeaProposal } from "../../../src/devtools/rag/proposeIdeas";
import { STANDARD_CATEGORIES } from "@modules/categories/domain/standardCategories";

describe("RAG de ideas (DEV-02)", () => {
  it("el manifiesto de fuentes es válido: https, licencia, fecha y categorías que existen", () => {
    const sources = SourceManifest.parse(manifest);
    const keys = STANDARD_CATEGORIES.map((category) => category.key);

    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) for (const category of source.categories) expect(keys, source.id).toContain(category);
    expect(SourceManifest.safeParse([{ ...sources[0], url: "http://inseguro.example" }]).success).toBe(false);
  });

  it("extrae el texto entre las marcas y separa los párrafos", () => {
    const html = "<nav>menú</nav><p>Descargar PDF</p><h2>Barreras</h2><p>Sal a caminar &amp; sube escaleras.</p><script>x()</script><p>Mapa web</p>";

    expect(htmlToText(html, { startAfter: "Descargar PDF", endBefore: "Mapa web" })).toBe("Barreras\n\nSal a caminar & sube escaleras.");
    // Si la página cambia y la marca ya no está, mejor un error que meter el menú y el pie en el RAG.
    expect(() => htmlToText(html, { startAfter: "No existe" })).toThrow(/No existe/);
  });

  it("encuentra el fragmento relevante sin importar tildes ni mayúsculas", () => {
    const chunks = [
      ...chunkText("a", "Usa las escaleras en lugar del ascensor siempre que puedas."),
      ...chunkText("b", "Una alimentación variada incluye fruta y verdura."),
    ];

    const [best] = createSearchIndex(chunks).search("ESCALERAS y ascensor", 1);

    expect(best.sourceId).toBe("a");
  });

  it("descarta las propuestas con una cita que no está en su fuente o que no pasan el filtro", () => {
    const chunks = chunkText("fuente", "Baja una parada antes del autobús y camina el resto del trayecto hasta casa.");
    const good: IdeaProposal = {
      textEs: "Bájate una parada antes del autobús y camina tranquilo el último tramo hasta casa.",
      textEn: "Get off the bus one stop early and take a calm walk for the last stretch home.",
      sourceId: "fuente",
      quote: "baja una parada antes del  autobús",
      why: "",
    };

    const result = verifyProposals(
      [
        good,
        { ...good, quote: "Una cita inventada que no está en la fuente." },
        { ...good, sourceId: "otra" },
        { ...good, textEn: "You must walk." },
      ],
      chunks,
    );

    expect(result.accepted).toEqual([good]);
    expect(result.discarded.map((item) => item.reason)).toEqual(["quote", "quote", "filter"]);
  });
});
