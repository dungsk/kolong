// The hunting ground: the rules, and a bot that really plays it
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/hunt/core.js';
import { enter, step, takeEvents, eat } from '../js/hunt/world.js';

const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647, show = (...a) => process.env.SHOW && console.log(...a);
/** Plays one map: walks to the nearest monster, jumps when it is higher, hits, eats when low. t is in seconds, 8 more for every fall. */
function bot(s, map, until, rnd, max = 1200) {
  let w = enter(map, s, rnd), t = 0, falls = 0; const ev = {};
  while (t < max && !until(s, ev)) {
    const me = w.me, far = m => Math.abs(m.x - me.x) + Math.abs(m.y - me.y) * 3, m = w.mobs.reduce((a, b) => (!a || far(b) < far(a) ? b : a), null), k = {}, danger = w.shots.some(q => !q.mine && Math.abs(q.x - me.x) < 110 && Math.abs(q.y - me.y) < 70);
    if (m) {
      const d = m.x - me.x, reach = (C.JOBS[s.job].far ? 190 : 40) + m.b.w / 2, way = d > 0 ? 'right' : 'left';
      if (Math.abs(d) > reach) k[way] = true; else { k[way] = Math.sign(d) !== me.dir; k.hit = true; k.skill = me.cool <= 0 && rnd() < .1; }
      if (m.y < me.y - 60 && me.ground && rnd() < .06) k.jump = true; if (m.y > me.y + 60 && me.ground && rnd() < .1) k.down = k.jump = true;
    }
    if (danger && me.ground) k.jump = true; if (me.hp < C.stats(s).hp * .4) k.food = true;
    step(w, k, 1 / 60); t += 1 / 60;
    assert.ok(Number.isFinite(me.x + me.y + me.hp) && me.y <= .01 && me.x > 0 && me.x < w.m.w, 'left the world');
    for (const e of takeEvents(w)) ev[e.k] = (ev[e.k] || 0) + 1;
    if (me.dead) { falls++; t += 8; s.food = Math.max(s.food, 3); w = enter(map, s, rnd); }
  }
  return { t: Math.round(t), falls, ev };
}

test('monsters, hats and maps name each other correctly, and nobody floats', () => {
  for (const h of Object.values(C.HATS)) assert.ok(C.MOBS[h.from]); for (const id of Object.keys(C.MOBS)) assert.ok(Object.values(C.HATS).some(h => h.from === id), id);
  for (const [id, m] of Object.entries(C.MAPS)) {
    const on = (x, y) => m.plats.some(p => p[2] === y && x >= p[0] && x <= p[1]);
    for (const x of m.mobs) assert.ok(C.MOBS[x], id); for (const p of m.plats) assert.ok(p[0] >= 0 && p[1] <= m.w);
    for (const [x, y, to] of m.doors) { assert.ok(C.MAPS[to].doors.some(d => d[2] === id), `${id} to ${to}: no way back`); assert.ok(on(x, y), `${id} door floats`); } for (const [who, x, y] of m.folk || []) assert.ok(on(x, y), who);
  }
});
test('every platform can be reached with two jumps', () => {
  for (const m of Object.values(C.MAPS)) { const ok = new Set([m.plats[0]]); for (const _ of m.plats) for (const p of m.plats) if ([...ok].some(q => q[2] - p[2] <= 150 && p[0] < q[1] + 90 && q[0] < p[1] + 90)) ok.add(p); assert.equal(ok.size, m.plats.length, m.name); }
});
test('a level costs more each time, and what is left over carries on', () => { for (let l = 1; l < 59; l++) assert.ok(C.need(l + 1) > C.need(l)); const s = C.fresh(); assert.equal(C.learn(s, C.need(1) + C.need(2) + 3), 2); assert.deepEqual([s.lv, s.exp], [3, 3]); });
test('the hammer keeps its word: the odds on the button, nothing lost below +5, back to +5 when it breaks', () => {
  const rnd = dice(11);
  for (const n of [0, 4, 7, 12]) {
    let up = 0, broke = 0; const N = 6000;
    for (let i = 0; i < N; i++) { const s = { ...C.fresh(), bone: n, coin: 1e6 }, r = C.hammer(s, rnd); if (r === 'up') up++; if (r === 'broke') broke++; assert.equal(s.bone, { up: n + 1, same: n, down: n - 1, broke: C.BACK }[r]); assert.equal(s.coin, 1e6 - C.boneCost(n)); if (n < 5) assert.notEqual(r, 'down'); if (n < C.BREAK) assert.notEqual(r, 'broke'); }
    assert.ok(Math.abs(up / N * 100 - C.CHANCE[n]) < 2.5, `${n}: ${up / N}`); if (n >= C.BREAK) assert.ok(Math.abs(broke / (N - up) - .3) < .03);
  }
  const poor = C.fresh(); assert.equal(C.hammer(poor, rnd), null); assert.equal(poor.bone, 0);
});
test('errands move only when asked, and a bone that is already strong counts', () => {
  const s = C.fresh(); assert.equal(C.tell(s, 'kill', 'alarm'), false); C.take(s); for (let i = 0; i < 9; i++) C.tell(s, 'kill', 'alarm'); C.tell(s, 'kill', 'monday'); assert.equal(s.did, 5);
  const was = s.coin; assert.ok(C.finish(s)); assert.ok(s.coin > was); assert.equal(s.quest, 1); assert.equal(C.finish(s), null);
  s.quest = 2; s.bone = 4; C.take(s); assert.ok(C.questDone(s)); for (let i = 0; i < 60; i++) { const q = C.questAt(i); assert.ok(q.n > 0 && (q.kind !== 'kill' || C.MOBS[q.mob])); }
});
test('a broken save does not break the game, a good one comes back the same', () => {
  for (const x of [null, 3, 'x', [], { v: 1 }, { v: 1, lv: 1e9, exp: -5, coin: NaN, job: 'constructor', hat: 'boss', hats: ['nope', 'alarm', 'alarm'], kills: { boss: 'x' }, log: { day: '2026-12-20', kills: { zz: 4, alarm: 2 }, hats: 5 } }]) { const s = C.tidy(x); assert.ok(s.lv >= 1 && s.lv <= C.MAX_LV && s.exp >= 0 && s.coin >= 0 && C.JOBS[s.job] && C.stats(s).hp > 0); }
  const s = C.fresh(); C.note(s, 'd', l => { l.up = 2; l.kills.alarm = 3; l.hats.push('alarm'); }); s.hats = ['alarm']; s.hat = 'alarm'; s.coin = 12; assert.deepEqual(C.tidy(JSON.parse(JSON.stringify(s))), s);
});
test('food heals and runs out', () => { const s = C.fresh(), w = enter('road', s, dice(3)); w.me.hp = 1; assert.ok(eat(w)); assert.ok(w.me.hp > 30); s.food = 0; w.me.hp = 1; assert.equal(eat(w), false); });
test('a bot grows up at a pace a person would like', () => {
  const rnd = dice(5), s = C.fresh(), go = (map, lv) => { const r = bot(s, map, x => x.lv >= lv, rnd); show(`${map} to lv${lv}: ${r.t}s, falls ${r.falls}, coin ${s.coin}, bone ${s.bone}, hats ${s.hats}`); while (s.bone < 7 && C.hammer(s, rnd)); return r; };
  const a = go('road', 3), b = go('road', 6), c = go('office', 8); s.job = 'sword'; const d = go('office', 11), f = bot(s, 'boss', (x, e) => e.win, rnd, 900); show(`boss ${f.t}s falls ${f.falls}`); const g = go('valley', 14);
  assert.ok(a.t < 75, 'slow start'); assert.ok(a.t + b.t + c.t + d.t < 1500, 'too slow'); assert.ok(a.falls <= 1 && b.falls <= 3, 'too hard at the start'); assert.ok(f.ev.win, 'the boss never loses'); assert.ok(g.t < 900, 'stuck in the valley');
});
test('every job can beat the boss', () => { for (const job of Object.keys(C.JOBS)) { const s = { ...C.fresh(), lv: 11, bone: 5, job, food: 9 }, r = bot(s, 'boss', (x, e) => e.win, dice(21), 900); show(job, r.t, r.falls); assert.ok(r.ev.win, job); } });
