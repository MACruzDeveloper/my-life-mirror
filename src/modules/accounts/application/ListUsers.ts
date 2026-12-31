import { type Result, err, ok } from "#shared/domain/Result.js";
import { ForbiddenError } from "#shared/domain/DomainError.js";
import type { AuthProvider, AuthenticatedUser, UserSummary } from "../domain/AuthProvider.js";
import type { Clock } from "#shared/domain/Clock.js";
import { inactiveSince } from "../domain/DataRetention.js";
import type { DataRetentionRepository } from "../domain/DataRetentionRepository.js";
import type { ProfileRepository } from "../domain/ProfileRepository.js";

/** SEC-07: `inactivo`, sin actividad en 12 meses (el administrador puede borrarla). */
export type ListedUser = UserSummary & { readonly name?: string; readonly inactivo: boolean };

/**
 * Caso de uso — ADM-01/ADM-03. Solo un admin puede listar usuarios. La comprobación
 * vive aquí, en la capa de aplicación, y no solo en el endpoint: así ningún
 * controlador futuro puede exponer la lista por olvidarse de comprobar el
 * rol (control de acceso en profundidad). `actor` debe venir de la sesión
 * verificada en el servidor, nunca de datos que envíe el cliente. Añade el
 * nombre del perfil (solo eso: ningún dato de contenido) para que el admin
 * reconozca a quién gestiona.
 * SEC-07: el último acceso es la última actividad (también con la sesión
 * renovada, que no pasa por `last_sign_in_at`); sin ella, el último inicio de
 * sesión o, si no, el alta.
 * Ver docs/user-stories/ADM-01-panel-administracion.md.
 */
export function createListUsers(authProvider: AuthProvider, profileRepository: ProfileRepository, { activity, clock }: { activity: Pick<DataRetentionRepository, "lastActivity">; clock: Clock }) {
  return async function listUsers(actor: AuthenticatedUser): Promise<Result<ListedUser[], ForbiddenError>> {
    if (actor.rol !== "admin") {
      return err(new ForbiddenError("Se requiere rol de administrador"));
    }

    const [users, lastActivity] = await Promise.all([authProvider.listAllUsers(), activity.lastActivity()]);
    const since = inactiveSince(clock.now());
    const withName = await Promise.all(
      users.map(async (u): Promise<ListedUser> => {
        const profile = await profileRepository.findByUserId(u.id);
        const ultimoAcceso = lastActivity.get(u.id) ?? u.ultimoAcceso;
        const listed = { ...u, ...(ultimoAcceso ? { ultimoAcceso } : {}), inactivo: (ultimoAcceso ?? u.creadoEn) < since };
        return profile ? { ...listed, name: profile.name } : listed;
      }),
    );
    return ok(withName.sort((a, b) => b.creadoEn.getTime() - a.creadoEn.getTime()));
  };
}
