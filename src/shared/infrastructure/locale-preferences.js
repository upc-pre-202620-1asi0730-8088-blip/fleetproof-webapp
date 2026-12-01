export const DEFAULT_LOCALE = 'en-US';
export const LOCALE_STORAGE_KEY = 'fleetproof-language';

export function normalizeLocale(value) {
  return value === 'es' || value === 'es-419' ? 'es-419' : DEFAULT_LOCALE;
}
export function readLocale(storage) {
  try {
    const preferences = storage ?? globalThis.localStorage;
    return normalizeLocale(preferences?.getItem(LOCALE_STORAGE_KEY));
  } catch { return DEFAULT_LOCALE; }
}
export function saveLocale(value, storage) {
  try { (storage ?? globalThis.localStorage)?.setItem(LOCALE_STORAGE_KEY, normalizeLocale(value)); }
  catch { /* A blocked storage must not prevent navigation. */ }
}
