import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * SEC-06: el cifrado de los datos íntimos antes de guardarlos (docs/user-stories/SEC-06-cifrado-de-datos-intimos.md).
 * Lo usan los repositorios de Supabase; el dominio y los casos de uso no saben nada de él.
 *
 * AES-256-GCM con un vector aleatorio por valor: el mismo texto cifrado dos veces da resultados distintos, y
 * cualquier cambio en lo guardado se detecta al leer (falla en vez de devolver datos alterados). La clave vive
 * en el servidor (`DATA_ENCRYPTION_KEY`), nunca en la base: una copia de la base, sola, no se puede leer.
 *
 * Formato: `v1.<vector>.<cifrado y etiqueta>`, en base64url. La versión permite cambiar de clave más adelante.
 */
export interface FieldCipher {
  encrypt(text: string): string;
  decrypt(stored: string): string;
  /** Números, listas y objetos, como JSON. */
  encryptJson(value: unknown): string;
  decryptJson<T>(stored: string): T;
  /** Si un valor guardado ya está cifrado (para `encrypt:existing`). */
  isEncrypted(stored: string): boolean;
}

const VERSION = "v1";
const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;
/** 12 bytes en base64url son 16 caracteres; el cifrado lleva al menos la etiqueta (16 bytes, 22 caracteres). */
const ENCRYPTED = /^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{22,}$/;

export function createFieldCipher(keyBase64: string): FieldCipher {
  const key = Buffer.from(keyBase64, "base64");
  if (key.length !== 32) throw new Error("DATA_ENCRYPTION_KEY tiene que ser una clave de 32 bytes en base64 (ver .env.example)");

  const isEncrypted = (stored: string) => ENCRYPTED.test(stored);

  function encrypt(text: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, key, iv);
    const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final(), cipher.getAuthTag()]);
    return `${VERSION}.${iv.toString("base64url")}.${data.toString("base64url")}`;
  }

  function decrypt(stored: string): string {
    // Lo guardado antes de SEC-06, tal cual, hasta que `encrypt:existing` lo cifre en producción.
    if (!isEncrypted(stored)) return stored;
    const [, iv, payload] = stored.split(".");
    const data = Buffer.from(payload, "base64url");
    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(iv, "base64url"));
    decipher.setAuthTag(data.subarray(data.length - TAG_BYTES));
    return Buffer.concat([decipher.update(data.subarray(0, data.length - TAG_BYTES)), decipher.final()]).toString("utf8");
  }

  return { encrypt, decrypt, encryptJson: (value) => encrypt(JSON.stringify(value)), decryptJson: <T>(stored: string) => JSON.parse(decrypt(stored)) as T, isEncrypted };
}
