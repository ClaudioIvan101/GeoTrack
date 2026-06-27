// src/lib/storage.ts

interface SecureStoreModule {
  setItemAsync: (key: string, value: string) => Promise<void>;
  getItemAsync: (key: string) => Promise<string | null>;
  deleteItemAsync: (key: string) => Promise<void>;
}

// ── Sanitización de clave ─────────────────────────────────────────────────────
// SecureStore solo permite: letras, números, ".", "-", "_"
// Reemplazamos cualquier carácter inválido por "_"
function sanitizeKey(key: string): string {
  if (!key || key.trim() === '') {
    throw new Error(`[storage] Clave vacía o inválida: "${key}"`);
  }
  return key.replace(/[^a-zA-Z0-9.\-_]/g, '_');
}

// ── Detección de entorno ──────────────────────────────────────────────────────
const memoryStore = new Map<string, string>();

const hasLocalStorage =
  typeof globalThis !== 'undefined' &&
  typeof globalThis.localStorage !== 'undefined';

let SecureStore: SecureStoreModule | null = null;
try {
  SecureStore = require('expo-secure-store') as SecureStoreModule;
  if (typeof SecureStore?.setItemAsync !== 'function') {
    SecureStore = null;
  }
} catch {
  SecureStore = null;
}

const hasSecureStore = SecureStore !== null;

// ── API pública ───────────────────────────────────────────────────────────────

export async function setJsonStorage<T>(key: string, value: T): Promise<void> {
  const safeKey = sanitizeKey(key);
  const raw = JSON.stringify(value);

  memoryStore.set(safeKey, raw);

  if (hasLocalStorage) {
    globalThis.localStorage.setItem(safeKey, raw);
    return;
  }

  if (hasSecureStore) {
    await SecureStore!.setItemAsync(safeKey, raw);
    return;
  }
}

export async function getJsonStorage<T>(key: string): Promise<T | null> {
  const safeKey = sanitizeKey(key);
  let raw: string | null = null;

  if (hasLocalStorage) {
    raw = globalThis.localStorage.getItem(safeKey);
  } else if (hasSecureStore) {
    raw = await SecureStore!.getItemAsync(safeKey);
  } else {
    raw = memoryStore.get(safeKey) ?? null;
  }

  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function removeStorage(key: string): Promise<void> {
  const safeKey = sanitizeKey(key);

  memoryStore.delete(safeKey);

  if (hasLocalStorage) {
    globalThis.localStorage.removeItem(safeKey);
    return;
  }

  if (hasSecureStore) {
    await SecureStore!.deleteItemAsync(safeKey);
  }
}