import catalog from "./catalog/instruments.json" with { type: "json" };

/**
 * RF-49 (Formación): "Aprender a tocar". Catálogo cerrado (CAT-01): cada
 * instrumento con lo que cuesta empezar, si se puede practicar en casa sin
 * molestar (con cascos o en silencio) y lo que hace falta gastar para empezar.
 * Orientativo y sin marcas. Los textos, en `instrumentos.lista.<clave>`.
 */
export const INSTRUMENT_STARTS = ["easy", "medium", "hard"] as const;
export type InstrumentStart = (typeof INSTRUMENT_STARTS)[number];

export const INSTRUMENT_BUDGETS = ["low", "medium", "high"] as const;
export type InstrumentBudget = (typeof INSTRUMENT_BUDGETS)[number];

export interface Instrument {
  readonly key: string;
  readonly start: InstrumentStart;
  readonly quietAtHome: boolean;
  readonly budget: InstrumentBudget;
}

export const INSTRUMENTS = catalog as readonly Instrument[];

export interface InstrumentFilters {
  readonly easyStart?: boolean;
  readonly quietAtHome?: boolean;
}

/** Los filtros se suman: cada uno activo deja solo lo que lo cumple. */
export function instrumentsMatching(filters: InstrumentFilters): readonly Instrument[] {
  return INSTRUMENTS.filter((instrument) => (!filters.easyStart || instrument.start === "easy") && (!filters.quietAtHome || instrument.quietAtHome));
}
