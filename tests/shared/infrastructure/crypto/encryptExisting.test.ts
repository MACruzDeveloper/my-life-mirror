import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createFieldCipher } from "../../../../src/shared/infrastructure/crypto/fieldCipher";
import { ENCRYPTED_COLUMNS, encryptRow } from "../../../../src/shared/infrastructure/crypto/encryptExisting";

const cipher = createFieldCipher(randomBytes(32).toString("base64"));

describe("SEC-06: cifrar los datos que ya existían (`npm run encrypt:existing`)", () => {
  it("cifra solo lo que aún está en claro, sin tocar lo vacío ni cifrar dos veces", () => {
    const alreadyEncrypted = cipher.encrypt("Una nota ya cifrada");
    const changes = encryptRow({ id: "a1", score: "7", note: alreadyEncrypted }, ["score", "note"], cipher);
    expect(Object.keys(changes ?? {})).toEqual(["score"]);
    expect(cipher.decryptJson(changes!.score)).toBe(7);

    expect(encryptRow({ id: "a2", score: alreadyEncrypted, note: null }, ["score", "note"], cipher)).toBeUndefined();
  });

  it("las listas que la migración dejó como JSON siguen siendo listas al leerlas", () => {
    const changes = encryptRow({ user_id: "u1", doing: '["walk","water"]', changing: "[]" }, ["doing", "changing"], cipher);
    expect(cipher.decryptJson(changes!.doing)).toEqual(["walk", "water"]);
    expect(cipher.decryptJson(changes!.changing)).toEqual([]);
  });

  it("cubre las categorías sensibles y el perfil", () => {
    const tables = ENCRYPTED_COLUMNS.map(({ table }) => table);
    expect(tables).toEqual(expect.arrayContaining(["relationship_profiles", "health_habits", "sleep_rituals", "habit_counters", "profiles", "assessments"]));
  });
});
