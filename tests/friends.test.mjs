// The meadow's friends: every picture, comic and answer is really there
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CAST, IDS, MOODS, pic } from '../js/friends.js';
import { ALL } from '../js/toon-data.js';
import { MOBS as MONSTERS, JOBS, fresh, note } from '../js/hunt/core.js';
import { diary } from '../js/hunt/diary.js';
import { TOPIC_IDS, pull, read, write } from '../js/pull-data.js';
import { CHAT, ME, PAIR, whoAmI, pairLine, readGuest } from '../js/who-data.js';

test('every friend has a picture for every mood', () => { for (const id of IDS) for (const m of MOODS) assert.ok(existsSync(new URL(pic(id, m))), `${id}-${m}`); });
function good([name, cuts]) {
  assert.equal(cuts.length, 4, name); assert.ok(name.length <= 22, name);
  for (const c of cuts) {
    for (const [id, mood, x, size] of c.who) { assert.ok(id.startsWith('mob:') ? MONSTERS[id.slice(4)] : CAST[id], `${name} ${id}`); assert.ok([...MOODS, 'hurt', 'love'].includes(mood), `${name} ${mood}`); assert.ok(x > 0 && x < 1080 && size <= 470, name); }
    assert.ok(!c.cap || c.cap.length <= 26, c.cap); for (const [i, t] of c.say) { assert.ok(c.who[i], name); assert.ok(t && t.length <= 36 && !t.includes('undefined'), `${name}: ${t}`); }
  }
}
test('comics: four cuts, known people, words that fit', () => { assert.equal(ALL.length, 16); ALL.forEach(good); });
test('the comic machine: every choice gives a whole comic, the link gives the same one back', () => {
  for (const a of IDS) for (const b of IDS) if (a !== b) for (const topic of TOPIC_IDS) for (let n = 0; n < 4; n++) good(pull({ a, b, topic, n }));
  assert.ok(new Set(Array.from({ length: 60 }, (_, n) => JSON.stringify(pull({ a: 'korong', b: 'neo', topic: 'money', n })))).size > 25, 'always the same comic');
  const p = { a: 'hwik', b: 'kko', topic: 'love', n: 321, names: ['민수~', '지 영'] }; assert.deepEqual(read(write(p)), p); for (const x of ['', '#', '#hwik.hwik.love.1', '#hwik.kko.zz.1', '#hwik.kko.love.-1', '#hwik.kko.love.1~%E0%A4%A', '#constructor.kko.love.1']) assert.equal(read(x), null, x);
});
test('the hunting diary: only what happened, for any kind of day', () => {
  const s = fresh(); assert.equal(diary(s), null); note(s, 'd', () => {}); assert.equal(diary(s), null);
  for (const id of Object.keys(MONSTERS)) { const a = fresh(); note(a, 'd', l => { l.kills[id] = 12; }); good(diary(a)); note(a, 'd', l => { l.fell[id] = 2; l.hats.push(id); }); const c = diary(a); good(c); assert.ok(JSON.stringify(c).includes(MONSTERS[id].name)); }
  for (const f of [l => { l.win = 2; l.broke = 1; }, l => { l.best = 12; l.down = 3; }, l => { l.right = 3; }, l => { l.wrong = 1; }, l => { l.ate = 5; l.kills.alarm = 1; l.up = 2; }, l => { l.fell.monday = 4; }, ...Object.keys(JOBS).filter(j => j !== 'none').map(j => l => { l.job = j; })]) { const a = fresh(); note(a, 'd', f); good(diary(a)); }
  const quiet = fresh(); note(quiet, 'd', l => { l.kills.alarm = 3; }); assert.ok(!JSON.stringify(diary(quiet)).includes('부장님'));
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
