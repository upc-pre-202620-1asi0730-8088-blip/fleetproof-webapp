import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = async language => JSON.parse(await readFile(new URL(`../src/locales/${language}.json`, import.meta.url),'utf8'));
const leaves = (value, prefix = '') => Object.entries(value).flatMap(([key,child]) =>
  typeof child === 'object' && child !== null ? leaves(child, prefix + key + '.') : [[prefix + key, child]]);
test('English and Spanish catalogs cover the same non-empty messages', async () => {
  const en=leaves(await read('en')), es=leaves(await read('es'));
  assert.deepEqual(en.map(([key])=>key).sort(), es.map(([key])=>key).sort());
  for (const [key,value] of [...en,...es]) assert.ok(typeof value==='string' && value.trim(),key);
});
