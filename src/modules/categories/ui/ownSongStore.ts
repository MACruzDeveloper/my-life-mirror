/**
 * RF-49: la canción propia de una persona en una página de categoría. El archivo
 * se queda en su navegador (IndexedDB): no se envía al servidor, así que la app no
 * guarda música con derechos de nadie, y no se ve en otros dispositivos. Va con el
 * email: en un ordenador compartido, cada cuenta oye la suya.
 */
const DATABASE = "my-life-mirror";
const STORE = "songs";

const keyOf = (email: string, categoryKey: string) => `${email}/${categoryKey}`;

function run<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const database = opening.result;
      const transaction = database.transaction(STORE, mode);
      const pending = request(transaction.objectStore(STORE));
      // Al completar la transacción, no la petición: si no cabe, falla aquí.
      transaction.oncomplete = () => {
        database.close();
        resolve(pending.result);
      };
      transaction.onerror = transaction.onabort = () => {
        database.close();
        reject(transaction.error);
      };
    };
  });
}

export async function readOwnSong(email: string, categoryKey: string): Promise<File | null> {
  if (typeof indexedDB === "undefined") return null;
  return ((await run("readonly", (store) => store.get(keyOf(email, categoryKey)))) as File | undefined) ?? null;
}

export async function saveOwnSong(email: string, categoryKey: string, file: File): Promise<void> {
  await run("readwrite", (store) => store.put(file, keyOf(email, categoryKey)));
}

export async function deleteOwnSong(email: string, categoryKey: string): Promise<void> {
  await run("readwrite", (store) => store.delete(keyOf(email, categoryKey)));
}

/** Al eliminar la cuenta (RF-05): las de ese email, en este navegador. */
export async function deleteAllOwnSongs(email: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  await run("readwrite", (store) => store.delete(IDBKeyRange.bound(`${email}/`, `${email}/￿`)));
}
