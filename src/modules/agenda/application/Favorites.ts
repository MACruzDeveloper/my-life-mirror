import { randomUUID } from "node:crypto";
import { type Result, err, ok } from "#shared/domain/Result.js";
import type { Clock } from "#shared/domain/Clock.js";
import { NotFoundError, ValidationError } from "#shared/domain/DomainError.js";
import { isoDayFrom } from "#shared/domain/isoDay.js";
import { FAVORITE_KINDS, type Favorite, type FavoriteRepository, MAX_FAVORITES_PER_USER, MAX_FAVORITE_NAME_LENGTH, MEETING_FREQUENCIES, isValidMeetingDay } from "../domain/Favorite.js";

export interface AddFavoriteInput {
  userId: string;
  kind: string;
  name: string;
  /** Solo se guarda en las personas. */
  everyDays?: number;
}

/** Lo que ve la interfaz: sin el usuario, que ya se sabe. */
export type FavoriteView = Omit<Favorite, "userId" | "createdAt"> & {
  /** El día en que se añadió: desde él se cuenta si no consta que se hayan visto. */
  readonly addedOn: string;
};

function toView({ id, kind, name, everyDays, lastMetOn, createdAt }: Favorite): FavoriteView {
  return { id, kind, name, ...(everyDays ? { everyDays } : {}), ...(lastMetOn ? { lastMetOn } : {}), addedOn: isoDayFrom(createdAt) };
}

/** Caso de uso — RF-49: guardar una persona, un sitio o un plan favorito. */
export function createAddFavorite({ favoriteRepository, clock }: { favoriteRepository: FavoriteRepository; clock: Clock }) {
  return async function addFavorite(input: AddFavoriteInput): Promise<Result<FavoriteView, ValidationError>> {
    const userId = input.userId.trim();
    const name = input.name.trim();
    const kind = FAVORITE_KINDS.find((known) => known === input.kind);
    if (!kind) return err(new ValidationError("Unknown kind"));
    if (name.length === 0 || name.length > MAX_FAVORITE_NAME_LENGTH) return err(new ValidationError(`Name must be 1-${MAX_FAVORITE_NAME_LENGTH} characters`));
    const everyDays = MEETING_FREQUENCIES.find((known) => known === input.everyDays);
    if (input.everyDays !== undefined && !everyDays) return err(new ValidationError("Unknown frequency"));
    if ((await favoriteRepository.findByUserId(userId)).length >= MAX_FAVORITES_PER_USER) return err(new ValidationError("Too many favorites"));

    const favorite: Favorite = { id: randomUUID(), userId, kind, name, ...(kind === "person" && everyDays ? { everyDays } : {}), createdAt: clock.now() };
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

/** Caso de uso — RF-49: "Hemos quedado" con una persona; con `null` (o la fecha anterior) se deshace. */
export function createSetLastMet({ favoriteRepository, clock }: { favoriteRepository: FavoriteRepository; clock: Clock }) {
  return async function setLastMet(input: { userId: string; favoriteId: string; lastMetOn: string | null }): Promise<Result<FavoriteView, NotFoundError | ValidationError>> {
    const current = (await favoriteRepository.findByUserId(input.userId.trim())).find((favorite) => favorite.id === input.favoriteId.trim());
    if (!current) return err(new NotFoundError("Favorite not found"));
    if (current.kind !== "person") return err(new ValidationError("Only people have a last meeting"));
    if (input.lastMetOn !== null && !isValidMeetingDay(input.lastMetOn, clock.now())) return err(new ValidationError("Day must be real and not in the future"));

    const updated: Favorite = { ...current, lastMetOn: input.lastMetOn ?? undefined };
    await favoriteRepository.save(updated);
    return ok(toView(updated));
  };
}

/** Caso de uso — RF-49: borrar un favorito propio. */
export function createDeleteFavorite(favoriteRepository: FavoriteRepository) {
  return async function deleteFavorite(input: { userId: string; favoriteId: string }): Promise<Result<void, NotFoundError>> {
    const deleted = await favoriteRepository.delete(input.userId.trim(), input.favoriteId.trim());
    return deleted ? ok(undefined) : err(new NotFoundError("Favorite not found"));
  };
}
