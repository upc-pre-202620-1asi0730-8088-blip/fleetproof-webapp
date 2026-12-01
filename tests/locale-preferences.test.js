import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LOCALE, normalizeLocale, readLocale, saveLocale } from '../src/shared/infrastructure/locale-preferences.js';

test('first visit and unsupported preferences start in English', () => {
  assert.equal(DEFAULT_LOCALE, 'en-US');
  for (const value of [null, undefined, '', 'fr', 'en']) assert.equal(normalizeLocale(value), 'en-US');
  assert.equal(readLocale({ getItem: () => null }), 'en-US');
});
test('Spanish preferences migrate to Latin American Spanish', () => {
  for (const value of ['es', 'es-419']) assert.equal(readLocale({ getItem: () => value }), 'es-419');
});
test('chosen language persists with its canonical locale', () => {
  const data = new Map(), storage = { getItem: key => data.get(key), setItem: (k,v) => data.set(k,v) };
  saveLocale('es', storage); assert.equal(readLocale(storage), 'es-419');
  saveLocale('en-US', storage); assert.equal(readLocale(storage), 'en-US');
});
test('blocked browser storage does not break the application', () => {
  const storage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(readLocale(storage), 'en-US'); assert.doesNotThrow(() => saveLocale('es-419', storage));
});
