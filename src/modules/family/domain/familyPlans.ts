import catalog from "./catalog/familyPlans.json" with { type: "json" };
import { ADVENTURE_ACTIVITIES } from "#modules/adventure/domain/AdventureActivity.js";
import { HOBBIES } from "#modules/hobbies/domain/Hobby.js";
import type { ChildrenAnswer } from "./FamilyProfile.js";

/** Con quién encaja: con peques, solo entre adultos o para todos. */
export const FAMILY_PLAN_AUDIENCES = ["all", "kids", "adults"] as const;
export type FamilyPlanAudience = (typeof FAMILY_PLAN_AUDIENCES)[number];

/** Un plan propio de Familia. Textos en `familia.planes.lista.<clave>`. */
export interface FamilyPlan {
  readonly key: string;
  readonly audience: FamilyPlanAudience;
  readonly place: "home" | "out";
  /** Sirve con la familia lejos. */
  readonly distance?: boolean;
  /** Tiene un sitio que buscar cerca (en Maps): `familia.planes.lista.<clave>.buscar`. */
  readonly search?: boolean;
}

export const FAMILY_PLANS = catalog as readonly FamilyPlan[];

/** Lo que enseña la página: los propios y los de otros catálogos con `alsoIn: ["familia"]`, cada uno con su origen (que guarda sus marcas). */
export interface FamilyPlanCard {
  readonly key: string;
  readonly source: "family" | "adventure" | "hobby";
  readonly audience: FamilyPlanAudience;
  readonly place: "home" | "out";
  readonly distance: boolean;
  readonly search: boolean;
}

/** Las de Aventura con peques desde esta edad; por encima, entre adultos. */
const KIDS_MAX_MIN_AGE = 8;

/**
 * RF-49 (Familia): "Planes en familia". Los propios y los compartidos, escritos
 * una sola vez en su catálogo (la sala de escape vive en Aventura). Con hijos,
 * primero lo de peques y al final lo de adultos; sin hijos, al revés. Sin
 * responder, el orden del catálogo. Nunca se quita ninguno: hay filtros.
 */
export function familyPlansFor(children: ChildrenAnswer | undefined): FamilyPlanCard[] {
  const own: FamilyPlanCard[] = FAMILY_PLANS.map((plan) => ({ key: plan.key, source: "family", audience: plan.audience, place: plan.place, distance: plan.distance === true, search: plan.search === true }));
  const hobbies: FamilyPlanCard[] = HOBBIES.filter((hobby) => hobby.alsoIn?.includes("familia")).map((hobby) => ({ key: hobby.key, source: "hobby", audience: "all", place: hobby.place, distance: false, search: true }));
  const adventure: FamilyPlanCard[] = ADVENTURE_ACTIVITIES.filter((activity) => activity.alsoIn?.includes("familia")).map((activity) => ({
    key: activity.key,
    source: "adventure",
    audience: activity.minAge <= KIDS_MAX_MIN_AGE ? "all" : "adults",
    place: "out",
    distance: false,
    search: true,
  }));
  const plans = [...own, ...hobbies, ...adventure];
  const order: readonly FamilyPlanAudience[] | undefined = children === "yes" ? ["kids", "all", "adults"] : children === "no" ? ["adults", "all", "kids"] : undefined;
  return order ? order.flatMap((audience) => plans.filter((plan) => plan.audience === audience)) : plans;
}
