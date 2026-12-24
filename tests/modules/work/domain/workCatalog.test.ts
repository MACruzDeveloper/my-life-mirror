import { describe, expect, it } from "vitest";
import { DREAM_JOBS, FUTURE_DIRECTIONS, WORK_STATUSES } from "@modules/work/domain/WorkProfile";
import { WORK_CONTENT, workLink } from "@modules/work/domain/workContent";
import { CATEGORY_PAGES } from "@modules/categories/ui/categoryPages";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

function text(locale: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], locale);
}

describe("Catálogo de Trabajo (RF-49)", () => {
  it("cada trabajo soñado, sin repetir, con tres acercamientos que llevan a páginas que existen, y su texto en los dos idiomas", () => {
    const keys = DREAM_JOBS.map((job) => job.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const job of DREAM_JOBS) {
      expect(job.steps, job.key).toHaveLength(3);
      for (const page of job.steps) expect(CATEGORY_PAGES, job.key).toContain(page);
      for (const locale of [es, en]) for (const path of [`trabajo.sueno.lista.${job.key}.nombre`, ...[0, 1, 2].map((n) => `trabajo.sueno.lista.${job.key}.pasos.${n}`)]) expect(text(locale, path), path).toBeTruthy();
    }
  });

  it("situaciones, direcciones y tarjetas con su texto en los dos idiomas, y enlaces que existen", () => {
    const paths = [
      ...WORK_STATUSES.map((status) => `trabajo.situacion.opciones.${status}`),
      ...FUTURE_DIRECTIONS.flatMap((direction) => [`trabajo.futuro.direcciones.${direction}`, `trabajo.futuro.consejos.${direction}`]),
      ...(["search", "balance", "rights", "grow"] as const).flatMap((block) => WORK_CONTENT[block].flatMap(({ key }) => [`trabajo.${block}.lista.${key}.titulo`, `trabajo.${block}.lista.${key}.texto`])),
      ...WORK_CONTENT.links.map(({ key }) => `trabajo.enlaces.${key}`),
    ];
    for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
    for (const block of ["search", "balance", "rights", "grow"] as const) for (const { links = [] } of WORK_CONTENT[block]) for (const link of links) expect(workLink(link)?.url, link).toMatch(/^https:\/\//);
  });
});
