import { describe, expect, it } from "vitest";
import { HEALTH_HABITS } from "@modules/health/domain/HealthHabits";
import { HEALTH_CONTENT, healthLink } from "@modules/health/domain/healthContent";
import { isRitualTime } from "@modules/health/domain/SleepRitual";
import es from "@shared/ui/i18n/locales/es.json";
import en from "@shared/ui/i18n/locales/en.json";

/** El valor de una clave con puntos ("salud.habitos.lista.walk") en un archivo de traducciones. */
function text(locale: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], locale);
}

describe("Catálogo de Salud (RF-49)", () => {
  it("cada hábito, sin repetir, con su texto en los dos idiomas; los que se quieren cambiar, con cómo empezar, quién ayuda y enlaces que existen", () => {
    const keys = HEALTH_HABITS.map((habit) => habit.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const { key, kind, helpers, links = [] } of HEALTH_HABITS) {
      const paths = [`salud.habitos.lista.${key}`, ...(kind === "change" ? [`salud.habitos.empezar.${key}`] : [])];
      for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
      if (kind === "change") expect(helpers?.length, key).toBeGreaterThan(0);
      for (const helper of helpers ?? []) expect(HEALTH_CONTENT.professionals, key).toContain(helper);
      for (const link of links) expect(healthLink(link)?.url, link).toMatch(/^https:\/\//);
    }
  });

  it("profesionales, lo básico, consejos y el ejemplo de ritual: con su texto en los dos idiomas, enlaces que existen y horas válidas", () => {
    const paths = [
      ...HEALTH_CONTENT.professionals.flatMap((key) => [`salud.quien.lista.${key}.nombre`, `salud.quien.lista.${key}.texto`, `salud.quien.lista.${key}.buscar`]),
      ...HEALTH_CONTENT.basics.flatMap(({ key }) => [`salud.basico.lista.${key}.titulo`, `salud.basico.lista.${key}.texto`]),
      ...HEALTH_CONTENT.sleepTips.map((key) => `salud.ritual.consejos.${key}`),
      ...HEALTH_CONTENT.ritualTemplate.map(({ step }) => `salud.ritual.ejemplo.${step}`),
      ...HEALTH_CONTENT.links.map(({ key }) => `salud.enlaces.${key}`),
      ...HEALTH_CONTENT.nature.flatMap(({ key }) => [`salud.naturaleza.lista.${key}.titulo`, `salud.naturaleza.lista.${key}.texto`]),
      ...HEALTH_CONTENT.therapies.flatMap(({ key }) => [`salud.terapias.lista.${key}.titulo`, `salud.terapias.lista.${key}.texto`]),
      ...HEALTH_CONTENT.forEveryone.flatMap((key) => [`salud.aTuManera.lista.${key}.titulo`, `salud.aTuManera.lista.${key}.texto`]),
      // «Días sin»: un nombre por cada hábito que se puede dejar.
      ...HEALTH_HABITS.filter((habit) => habit.kind === "change").map(({ key }) => `salud.diasSin.nombres.${key}`),
    ];
    for (const locale of [es, en]) for (const path of paths) expect(text(locale, path), path).toBeTruthy();
    for (const { links = [] } of [...HEALTH_CONTENT.basics, ...HEALTH_CONTENT.nature, ...HEALTH_CONTENT.therapies]) for (const link of links) expect(healthLink(link)?.url, link).toMatch(/^https:\/\//);
    // Solo se ahorra dejando algo: el gasto, nunca en lo que ya se hace bien.
    for (const habit of HEALTH_HABITS) if (habit.money) expect(habit.kind, habit.key).toBe("change");
    for (const { time } of HEALTH_CONTENT.ritualTemplate) expect(isRitualTime(time), time).toBe(true);
  });
});
