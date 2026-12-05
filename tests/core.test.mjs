// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';

test('other devices add their bones left and their upgrades', () => {
  const recs = [
    { key: 'dev:me', earned: 500, spent: 100, lv: { flowers: 1 } },
    { key: 'dev:pc', earned: 1000, spent: 300, lv: { flowers: 3, ball: 1 }, owned: ['beach'] },
    { key: 'dev:tab', earned: 50, spent: 0, lv: { flowers: 2 }, owned: ['beach', 'snow'] },
    { key: 'pref', map: 'beach' },
  ];
  const o = C.othersOf(recs, C.devKey('me'));
  assert.equal(o.bones, 750);
  assert.deepEqual(o.lv, { flowers: 3, ball: 1 });
  assert.deepEqual(o.owned.sort(), ['beach', 'snow']);
  assert.deepEqual(C.mergeLevels({ flowers: 1, house: 2 }, o.lv), { flowers: 3, house: 2, ball: 1 });
});

test('nothing else: the meadow is this device alone', () => {
  assert.deepEqual(C.othersOf([], 'dev:me'), { bones: 0, lv: {}, owned: [] });
});

test('logging out never leaves a negative wallet', () => {
  assert.deepEqual(C.afterLogout({ earned: 100, spent: 800 }), { earned: 800, spent: 800 });
  assert.deepEqual(C.afterLogout({ earned: 900, spent: 800 }), { earned: 900, spent: 800 });
});

test('core provides what the shared drive.js imports', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../js/drive.js', import.meta.url), 'utf8');
  const names = src.match(/import \{([^}]+)\} from '\.\/core\.js'/)[1].split(',').map(s => s.trim());
  for (const n of names) assert.equal(typeof C[n], 'function', n);
});
