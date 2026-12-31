import { describe, expect, it } from "vitest";
import { createListUsers } from "@modules/accounts/application/ListUsers";
import { InMemoryAuthProvider } from "@modules/accounts/infrastructure/InMemoryAuthProvider";
import { InMemoryProfileRepository } from "@modules/accounts/infrastructure/InMemoryProfileRepository";
import { InMemoryDataRetentionRepository } from "@modules/accounts/infrastructure/InMemoryDataRetentionRepository";
import { ForbiddenError } from "@shared/domain/DomainError";

async function scenario() {
  const auth = new InMemoryAuthProvider();
  const admin = await auth.register("admin@ejemplo.com", "Bici-Azul-Lluvia-47");
  auth.assignRoleForTest("admin@ejemplo.com", "admin");
  const user = await auth.register("ana@ejemplo.com", "Bici-Azul-Lluvia-47");
  await auth.register("luis@ejemplo.com", "Bici-Azul-Lluvia-47");
  const profiles = new InMemoryProfileRepository();
  await profiles.save({ userId: user.id, name: "Ana" });
  const activity = new InMemoryDataRetentionRepository();
  const clock = { now: () => new Date("2026-12-31T10:00:00Z") };
  return { listUsers: createListUsers(auth, profiles, { activity, clock }), activity, admin: { ...admin, rol: "admin" as const }, usuario: user };
}

describe("ListUsers (ADM-01)", () => {
  it("un admin recibe todos los usuarios, del más reciente al más antiguo", async () => {
    const { listUsers, admin } = await scenario();

    const result = await listUsers(admin);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.map((u) => u.email)).toEqual(["luis@ejemplo.com", "ana@ejemplo.com", "admin@ejemplo.com"]);
      expect(result.value[2].rol).toBe("admin");
      expect(result.value[0]).not.toHaveProperty("password");
    }
  });

  it("un usuario normal recibe ForbiddenError y ningún dato", async () => {
    const { listUsers, usuario } = await scenario();

    const result = await listUsers(usuario);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(ForbiddenError);
  });

  it("premium tampoco es admin", async () => {
    const { listUsers, usuario } = await scenario();

    const result = await listUsers({ ...usuario, rol: "premium" });

    expect(result.ok).toBe(false);
  });

  it("incluye el nombre del perfil cuando existe y si la cuenta está suspendida", async () => {
    const { listUsers, admin, usuario } = await scenario();

    const result = await listUsers(admin);

    expect(result.ok).toBe(true);
    if (result.ok) {
      const ana = result.value.find((u) => u.id === usuario.id);
      expect(ana?.name).toBe("Ana");
      expect(ana?.suspendido).toBe(false);
      expect(result.value.find((u) => u.email === "luis@ejemplo.com")?.name).toBeUndefined();
    }
  });

  it("SEC-07: el último acceso es la última actividad (también con la sesión renovada), y marca las cuentas sin actividad en 12 meses", async () => {
    const { listUsers, activity, admin, usuario } = await scenario();
    activity.addAccount(usuario.id, new Date("2025-12-01T10:00:00Z"));
    activity.addAccount(admin.id, new Date("2026-12-30T10:00:00Z"));

    const result = await listUsers(admin);

    expect(result.ok).toBe(true);
    if (result.ok) {
      const ana = result.value.find((u) => u.id === usuario.id);
      expect(ana).toMatchObject({ ultimoAcceso: new Date("2025-12-01T10:00:00Z"), inactivo: true });
      expect(result.value.find((u) => u.id === admin.id)).toMatchObject({ ultimoAcceso: new Date("2026-12-30T10:00:00Z"), inactivo: false });
      // Sin actividad apuntada (recién creada), cuenta desde el alta: no es inactiva.
      expect(result.value.find((u) => u.email === "luis@ejemplo.com")?.inactivo).toBe(false);
    }
  });
});
