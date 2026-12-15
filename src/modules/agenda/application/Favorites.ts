import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { ConsentRequiredError, NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import { isoDayFrom } from "#shared/domain/isoDay.js";
import type { CategoryCatalogRepository } from "#modules/categories/domain/CategoryCatalogRepository.js";
import type { CategoryRepository } from "#modules/categories/domain/CategoryRepository.js";
import { FAVORITE_KINDS, type Favorite, type FavoriteRepository, MAX_FAVORITES_PER_USER, MAX_FAVORITE_NAME_LENGTH, belongsTo, frequenciesOf, isValidMeetingDay } from "../domain/Favorite.js";

interface Dependencies {
  favoriteRepository: FavoriteRepository;
  categoryRepository: CategoryRepository;
  catalog: CategoryCatalogRepository;
  clock: Clock;
}

export interface AddFavoriteInput {
  userId: string;
  categoryKey: string;
  kind: string;
  name: string;
  /** Solo se guarda en personas y prácticas. */
  everyDays?: number;
}

/** Lo que ve la interfaz: sin el usuario, que ya se sabe. */
export type FavoriteView = Omit<Favorite, "userId" | "createdAt"> & {
  /** El día en que se añadió: desde él se cuenta si no consta que se hayan visto. */
  readonly addedOn: string;
};

function toView({ id, kind, categoryKey, name, everyDays, lastMetOn, createdAt }: Favorite): FavoriteView {
  return { id, kind, categoryKey, name, ...(everyDays ? { everyDays } : {}), ...(lastMetOn ? { lastMetOn } : {}), addedOn: isoDayFrom(createdAt) };
}

/**
 * Si se puede guardar algo en esa categoría: siempre en las normales; en una
 * sensible (RGPD art. 9), solo con ella activa, porque activarla es lo que pide
 * el consentimiento (RF-04).
 */
async function checkStorable({ categoryRepository, catalog }: Pick<Dependencies, "categoryRepository" | "catalog">, userId: string, categoryKey: string): Promise<Result<true, NotFoundError | ConsentRequiredError>> {
  const entry = (await catalog.findAll()).find((category) => category.key === categoryKey);
  if (!entry) return err(new NotFoundError("Category not found"));
  if (!entry.isSensitiveData) return ok(true);
  const own = (await categoryRepository.findByUserId(userId)).find((category) => category.catalogId === entry.id);
  return own?.status === "active" ? ok(true) : err(new ConsentRequiredError("The category must be active to store anything in it"));
}

/** Caso de uso — RF-49: guardar un favorito en la página de una categoría. */
export function createAddFavorite({ favoriteRepository, categoryRepository, catalog, clock }: Dependencies) {
  return async function addFavorite(input: AddFavoriteInput): Promise<Result<FavoriteView, ValidationError | NotFoundError | ConsentRequiredError>> {
    const userId = input.userId.trim();
    const name = input.name.trim();
    const kind = FAVORITE_KINDS.find((known) => known === input.kind);
    if (!kind || !belongsTo(kind, input.categoryKey)) return err(new ValidationError("Unknown kind for this category"));
    if (name.length === 0 || name.length > MAX_FAVORITE_NAME_LENGTH) return err(new ValidationError(`Name must be 1-${MAX_FAVORITE_NAME_LENGTH} characters`));
    const frequencies = frequenciesOf(kind);
    const everyDays = frequencies.find((known) => known === input.everyDays);
    if (input.everyDays !== undefined && frequencies.length > 0 && !everyDays) return err(new ValidationError("Unknown frequency"));
    const storable = await checkStorable({ categoryRepository, catalog }, userId, input.categoryKey);
    if (!storable.ok) return storable;
    if ((await favoriteRepository.findByUserId(userId)).length >= MAX_FAVORITES_PER_USER) return err(new ValidationError("Too many favorites"));

    const favorite: Favorite = { id: randomUUID(), userId, kind, categoryKey: input.categoryKey, name, ...(everyDays ? { everyDays } : {}), createdAt: clock.now() };
    await favoriteRepository.save(favorite);
    return ok(toView(favorite));
  };
}

/** Caso de uso — RF-49: los favoritos de la persona, en el orden en que los añadió. */
export function createListFavorites(favoriteRepository: FavoriteRepository) {
  return async function listFavorites(userId: string): Promise<Result<FavoriteView[], never>> {
    const favorites = await favoriteRepository.findByUserId(userId.trim());
    return ok([...favorites].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map(toView));
  };
}

/** Caso de uso — RF-49: "Hemos quedado" con una persona o "Hecho hoy" en una práctica; con `null` (o la fecha anterior) se deshace. */
export function createSetLastMet({ favoriteRepository, categoryRepository, catalog, clock }: Dependencies) {
  return async function setLastMet(input: { userId: string; favoriteId: string; lastMetOn: string | null }): Promise<Result<FavoriteView, NotFoundError | ValidationError | ConsentRequiredError>> {
    const current = (await favoriteRepository.findByUserId(input.userId.trim())).find((favorite) => favorite.id === input.favoriteId.trim());
    if (!current) return err(new NotFoundError("Favorite not found"));
    if (frequenciesOf(current.kind).length === 0) return err(new ValidationError("Only people and practices have a last time"));
    if (input.lastMetOn !== null && !isValidMeetingDay(input.lastMetOn, clock.now())) return err(new ValidationError("Day must be real and not in the future"));
    const storable = await checkStorable({ categoryRepository, catalog }, current.userId, current.categoryKey);
    if (!storable.ok) return storable;

    const updated: Favorite = { ...current, lastMetOn: input.lastMetOn ?? undefined };
    await favoriteRepository.save(updated);
    return ok(toView(updated));
  };
}

/** Caso de uso — RF-49: borrar un favorito propio. Siempre se puede, también con la categoría desactivada. */
export function createDeleteFavorite(favoriteRepository: FavoriteRepository) {
  return async function deleteFavorite(input: { userId: string; favoriteId: string }): Promise<Result<void, NotFoundError>> {
    const deleted = await favoriteRepository.delete(input.userId.trim(), input.favoriteId.trim());
    return deleted ? ok(undefined) : err(new NotFoundError("Favorite not found"));
  };
}
