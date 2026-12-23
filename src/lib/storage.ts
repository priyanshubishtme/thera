/**
 * The only module that touches localStorage.
 * Every key starts with `mt:v1:`. Every access is guarded by try/catch so
 * the site keeps working when storage is blocked, full, or corrupted.
 */

export const STORAGE_PREFIX = 'mt:v1:';

export const STORAGE_KEYS = {
  ageOk: 'mt:v1:age-ok',
  settings: 'mt:v1:settings',
  writing: (path: string) => `mt:v1:writing:${path}`,
  ladder: (path: string) => `mt:v1:ladder:${path}`,
  rating: (path: string) => `mt:v1:rating:${path}`,
} as const;

function getStore(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isOwnKey(key: string): boolean {
  return key.startsWith(STORAGE_PREFIX);
}

export function isStorageAvailable(): boolean {
  const store = getStore();
  if (!store) return false;
  try {
    const probe = `${STORAGE_PREFIX}__probe`;
    store.setItem(probe, '1');
    store.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readKey(key: string): string | null {
  if (!isOwnKey(key)) return null;
  try {
    const store = getStore();
    if (!store) return null;
    return store.getItem(key);
  } catch {
    return null;
  }
}

export function writeKey(key: string, value: string): boolean {
  if (!isOwnKey(key)) return false;
  try {
    const store = getStore();
    if (!store) return false;
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): boolean {
  if (!isOwnKey(key)) return false;
  try {
    const store = getStore();
    if (!store) return false;
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readJson<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  const raw = readKey(key);
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    return writeKey(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

/** Removes every key that starts with `mt:v1:`. Returns false if storage is blocked. */
export function removeAllMtData(): boolean {
  const store = getStore();
  if (!store) return false;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key && isOwnKey(key)) keys.push(key);
    }
    keys.forEach((key) => store.removeItem(key));
    return true;
  } catch {
    return false;
  }
}

export function hasAgeConfirmed(): boolean {
  return readKey(STORAGE_KEYS.ageOk) === 'true';
}

export function setAgeConfirmed(): boolean {
  return writeKey(STORAGE_KEYS.ageOk, 'true');
}
