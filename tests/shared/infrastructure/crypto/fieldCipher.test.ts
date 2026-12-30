import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createFieldCipher } from "../../../../src/shared/infrastructure/crypto/fieldCipher";

const key = () => randomBytes(32).toString("base64");

describe("SEC-06: el cifrado de los datos íntimos", () => {
  const cipher = createFieldCipher(key());

  it("guarda el texto ilegible y lo devuelve tal cual; el mismo texto, cifrado dos veces, no se repite", () => {
    const stored = cipher.encrypt("No llego a todo, y mi pareja tampoco");
    expect(stored).toMatch(/^v1\./);
    expect(stored).not.toContain("pareja");
    expect(cipher.decrypt(stored)).toBe("No llego a todo, y mi pareja tampoco");
    // Si no, se sabría qué personas escribieron lo mismo (o qué hábito es el más común).
    expect(cipher.encrypt("dejar de fumar")).not.toBe(cipher.encrypt("dejar de fumar"));
  });

  it("también números, listas y objetos", () => {
    expect(cipher.decryptJson(cipher.encryptJson(7))).toBe(7);
    expect(cipher.decryptJson(cipher.encryptJson(["walk", "water"]))).toEqual(["walk", "water"]);
    expect(cipher.decryptJson(cipher.encryptJson([{ key: "read", minutes: 10 }]))).toEqual([{ key: "read", minutes: 10 }]);
  });

  it("falla, en vez de devolver datos alterados, si alguien cambia el dato cifrado o con otra clave", () => {
    const stored = cipher.encrypt("Hoy he dormido mal");
    // El primer carácter del cifrado (el último de un base64 puede no llevar bits del dato).
    const [version, iv, data] = stored.split(".");
    const tampered = `${version}.${iv}.${data[0] === "A" ? "B" : "A"}${data.slice(1)}`;
    expect(() => cipher.decrypt(tampered)).toThrow();
    expect(() => createFieldCipher(key()).decrypt(stored)).toThrow();
  });

  it("mientras quedan datos de antes sin cifrar, los lee tal cual (hasta ejecutar `encrypt:existing`)", () => {
    expect(cipher.decrypt("Una nota de antes")).toBe("Una nota de antes");
    // Un texto que empieza como uno cifrado, pero no lo es.
    expect(cipher.decrypt("v1. Primera versión del plan")).toBe("v1. Primera versión del plan");
    expect(cipher.decryptJson("7")).toBe(7);
    expect(cipher.decryptJson('["walk"]')).toEqual(["walk"]);
    expect(cipher.isEncrypted("Una nota de antes")).toBe(false);
    expect(cipher.isEncrypted(cipher.encrypt("x"))).toBe(true);
  });

  it("no arranca sin una clave de 32 bytes: mejor parar que guardar sin cifrar", () => {
    expect(() => createFieldCipher("")).toThrow(/DATA_ENCRYPTION_KEY/);
    expect(() => createFieldCipher(randomBytes(16).toString("base64"))).toThrow(/DATA_ENCRYPTION_KEY/);
  });
});
