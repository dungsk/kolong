// The meadow's friends: every picture, comic and answer is really there
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CAST, IDS, MOODS, pic } from '../js/friends.js';
import { TOONS } from '../js/toon-data.js';
import { CHAT, ME, PAIR, whoAmI, pairLine, readGuest } from '../js/who-data.js';

test('every friend has a picture for every mood', () => { for (const id of IDS) for (const m of MOODS) assert.ok(existsSync(new URL(pic(id, m))), `${id}-${m}`); });
test('comics: four cuts, known people, words that fit', () => {
  for (const [name, cuts] of TOONS) { assert.equal(cuts.length, 4, name); for (const c of cuts) { for (const [id, mood, x, size] of c.who) { assert.ok(CAST[id] && MOODS.includes(mood), `${name} ${id} ${mood}`); assert.ok(x > 0 && x < 1080 && size <= 470); } for (const [i, t] of c.say) { assert.ok(c.who[i], name); assert.ok(t.length <= 34, t); } } }
});
test('a chat answer for everybody, and answering like one friend gives that friend', () => {
  for (const [who, , a] of CHAT) { assert.ok(CAST[who]); assert.equal(a.length, 4); assert.equal(new Set(a.map(x => x[1])).size, 4); for (const x of a) assert.ok(ME[x[1]] && x[2]); }
  for (const id of IDS) { const r = whoAmI(CHAT.map(q => Math.max(0, q[2].findIndex(a => a[1] === id)))); assert.equal(r.id, id); assert.ok(r.n >= 4); }
});
test('with random answers nobody is left out and nobody takes over', () => {
  const n = Object.fromEntries(IDS.map(id => [id, 0])); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 7000; i++) n[whoAmI(CHAT.map(() => Math.floor(rnd() * 4))).id]++;
  for (const id of IDS) assert.ok(n[id] > 450 && n[id] < 1900, `${id} ${n[id]}`);
});
test('a line for every two friends', () => { assert.equal(Object.keys(PAIR).length, 28); for (const a of IDS) for (const b of IDS) assert.ok(pairLine(a, b), a + b); });
test('a guest comes in through the link, nonsense does not', () => { assert.deepEqual(readGuest('#w=' + encodeURIComponent('민수~kko')), { n: '민수', id: 'kko' }); for (const x of ['', '#w=a~zz', '#w=~kko', '#w=%E0%A4%A', '#w=a~constructor']) assert.equal(readGuest(x), null); });
