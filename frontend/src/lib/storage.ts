const memoryStore = new Map<string, string>();

function isWebStorageAvailable() {
  return typeof globalThis !== 'undefined' && typeof globalThis.localStorage !== 'undefined';
}

export async function setJsonStorage<T>(key: string, value: T) {
  const raw = JSON.stringify(value);
  memoryStore.set(key, raw);
  if (isWebStorageAvailable()) {
    globalThis.localStorage.setItem(key, raw);
  }
}

export async function getJsonStorage<T>(key: string): Promise<T | null> {
  const fromWeb = isWebStorageAvailable() ? globalThis.localStorage.getItem(key) : null;
  const raw = fromWeb ?? memoryStore.get(key) ?? null;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function removeStorage(key: string) {
  memoryStore.delete(key);
  if (isWebStorageAvailable()) {
    globalThis.localStorage.removeItem(key);
  }
}
