// 코롱이 사냥터, what moves: one step of the world at a time. No screen: the same code runs in the tests with a bot playing.
import { MOBS, MAPS, JOBS, HATS, stats, roll, learn, tell, FOOD_MAX } from './core.js';

const G = 1900, JUMP = 690, HALF = 22, CALM = .9, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); // CALM: seconds nothing hurts after a hit
export const TALL = 62;

export function enter(id, s, rnd = Math.random, from = '') {
  const m = MAPS[id], door = m.doors.find(d => d[2] === from), w = { id, m, s, rnd, t: 0, ev: [], mobs: [], drops: [], shots: [], wait: [], boss: null,
    me: { x: door ? door[0] : m.start, y: door ? door[1] : 0, vx: 0, vy: 0, dir: door && door[0] > m.w / 2 ? -1 : 1, ground: true, jumps: 0, hp: stats(s).hp, calm: 1, swing: 0, next: 0, cool: 0, act: 0, hide: 0, through: 0, dead: false, walk: 0, done: new Set() } };
  for (let i = 0; i < m.n; i++) spawn(w, m.mobs[i % m.mobs.length]);
  if (id === 'boss') bossIn(w);
  return w;
}
const say = (w, k, o = {}) => w.ev.push({ k, ...o }), pick = (w, l) => l[Math.floor(w.rnd() * l.length)];
export function takeEvents(w) { const e = w.ev; w.ev = []; return e; }

function spawn(w, id, at = null) {
  const b = MOBS[id], small = !!at?.small, hp = Math.round(b.hp * (small ? .4 : 1)); let p = at?.p, x = at?.x ?? 0;
  if (!p) { do p = pick(w, w.m.plats); while (p[1] - p[0] < b.w * 2.5); for (let i = 0; i < 12; i++) { x = p[0] + b.w + w.rnd() * (p[1] - p[0] - 2 * b.w); if (Math.abs(x - w.me.x) > 190 || Math.abs(p[2] - w.me.y) > 80) break; } }
  const m = { id, b, p, x, y: p[2], vy: 0, dir: w.rnd() < .5 ? -1 : 1, hp, max: hp, atk: b.atk * (small ? .6 : 1), t: w.rnd() * 3, hurt: 0, mad: 0, push: at?.push || 0, small, size: small ? .66 : 1, born: 0, fade: false, talk: 2 + w.rnd() * 6, word: '' };
  w.mobs.push(m); return m;
}
/** The boss is promoted every time it loses: 42% more health, 16% more force. */
function bossIn(w) { const k = w.s.boss, b = MOBS.boss, m = spawn(w, 'boss', { p: w.m.plats[0], x: 700 }); m.hp = m.max = Math.round(b.hp * 1.42 ** k); Object.assign(m, { atk: b.atk * 1.16 ** k, dir: -1, mode: 'walk', clock: 1.8, n: 0 }); w.boss = m; }
export const tired = m => m.hp < m.max * .36;

// the first floor under x that is not above y
const floorAt = (w, x, y) => { let f = 0; for (const p of w.m.plats) if (x >= p[0] - 12 && x <= p[1] + 12 && p[2] >= y - .01 && p[2] < f) f = p[2]; return f; };
const boxOf = m => [m.x - m.b.w * m.size / 2, m.y - m.b.h * m.size, m.x + m.b.w * m.size / 2, m.y], cross = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** mult 1 is a plain swing, anything else is the skill. */
function hurtMob(w, m, mult, push) {
  if (m.hp <= 0) return; if (m.fade) { say(w, 'miss', { x: m.x, y: m.y - m.b.h }); return; }
  const { me } = w, j = JOBS[w.s.job], plain = mult === 1, power = (plain ? j.power : mult) * (me.hide > 0 ? j.mult : 1);
  for (let i = 0; i < (plain ? j.hits : 1) && m.hp > 0; i++) { const r = roll(w.s, w.rnd, power); m.hp -= r.n; say(w, 'hit', { x: m.x, y: m.y - m.b.h * m.size, i, ...r }); }
  m.hurt = .22; m.mad = 5; if (m !== w.boss) m.push = push * (m.b.move === 'split' ? 150 : 260);
  if (me.hide > 0) me.hide = Math.min(me.hide, .25); // one good ambush, then everybody sees you
  if (m.hp <= 0) die(w, m);
}
function die(w, m) {
  const { s } = w, b = m.b, isBoss = m === w.boss, k = m.small ? .4 : 1; if (!m.small) s.kills[m.id] = (s.kills[m.id] || 0) + 1;
  say(w, 'kill', { id: m.id, x: m.x, y: m.y - b.h / 2, small: m.small });
  const total = Math.max(1, Math.round(b.coin * k * stats(s).coin * (.8 + w.rnd() * .5) * (isBoss ? 1.25 ** s.boss : 1))), heap = isBoss ? 14 : total > 14 ? 2 : 1;
  for (let i = 0; i < heap; i++) drop(w, 'coin', m, Math.ceil(total / heap));
  const hat = Object.values(HATS).find(h => h.from === m.id);
  if (!m.small) { if (w.rnd() < .07) drop(w, 'food', m, 1); if (!s.hats.includes(hat.id) && !w.drops.some(d => d.n === hat.id) && w.rnd() < (isBoss ? .5 : m.id === 'bus' ? .07 : .022)) drop(w, 'hat', m, hat.id); }
  const exp = Math.round(b.exp * k * (isBoss ? 1.3 ** s.boss : 1)), up = learn(s, exp); say(w, 'exp', { n: exp });
  if (isBoss) { s.boss++; w.boss = null; w.shots = w.shots.filter(q => q.mine); for (const o of w.mobs) o.hp = 0; if (tell(s, 'boss', '', s.boss)) say(w, 'quest'); say(w, 'win'); } else if (!m.small && tell(s, 'kill', m.id)) say(w, 'quest');
  if (up) { w.me.hp = stats(s).hp; say(w, 'level', { up }); }
  if (m.small) return;
  if (b.move === 'split') for (const d of [-1, 1]) spawn(w, m.id, { small: true, p: m.p, x: clamp(m.x + d * 24, m.p[0] + 30, m.p[1] - 30), push: d * 240 });
  if (w.m.n) w.wait.push([w.t + 3.2 + w.rnd() * 2, m.id]);
}
const drop = (w, kind, m, n) => w.drops.push({ kind, n, x: m.x, y: m.y - 26, vx: (w.rnd() - .5) * 240, vy: -320 - w.rnd() * 160, t: 0 });

function hurtMe(w, n, from, id) {
  const me = w.me; if (me.calm > 0 || me.act > 0 || me.hide > 0 || me.dead) return;
  const d = Math.max(1, Math.round(n * (.9 + w.rnd() * .2) - stats(w.s).def)); me.hp = Math.max(0, me.hp - d); me.calm = CALM; me.vx = from < me.x ? 250 : -250; me.vy = -260; me.ground = false; say(w, 'ouch', { x: me.x, y: me.y - TALL, n: d });
  if (me.hp <= 0) { me.dead = true; say(w, 'fall', { id }); }
}
export function eat(w) { const { me, s } = w, top = stats(s).hp; if (s.food < 1 || me.hp >= top || me.dead) return false; s.food--; const n = Math.round(top * .45); me.hp = Math.min(top, me.hp + n); say(w, 'eat', { n, x: me.x, y: me.y - TALL }); return true; }

/** keys: left right down hit (held), jump skill food (true for one step only) */
export function step(w, keys, dt) {
  const { me, s } = w, st = stats(s), j = JOBS[s.job]; w.t += dt;
  for (const k of ['calm', 'next', 'cool', 'act', 'hide', 'swing', 'through']) me[k] = Math.max(0, me[k] - dt);
  if (me.dead) me.vx *= .9; else move(w, keys, dt, st, j);
  me.vy = Math.min(900, me.vy + G * dt); const was = me.y; me.x = clamp(me.x + me.vx * dt, HALF, w.m.w - HALF); me.y += me.vy * dt; me.walk += Math.abs(me.vx) * dt;
  const f = floorAt(w, me.x, me.through > 0 ? was + 14 : was);
  if (me.vy >= 0 && me.y >= f) { if (!me.ground && me.vy > 300) say(w, 'land', { x: me.x, y: f }); me.y = f; me.vy = 0; me.ground = true; me.jumps = 0; } else me.ground = false;
  if (me.act > 0) for (const m of [...w.mobs]) if (!me.done.has(m) && cross([me.x - 46, me.y - 80, me.x + 46, me.y], boxOf(m))) { me.done.add(m); hurtMob(w, m, j.mult, me.dir); }
  for (const m of [...w.mobs]) moveMob(w, m, dt); w.mobs = w.mobs.filter(m => m.hp > 0);
  moveShots(w, dt); moveDrops(w, dt);
  if (w.wait.length && w.wait[0][0] < w.t) spawn(w, w.wait.shift()[1]);
}
function move(w, keys, dt, st, j) {
  const { me } = w, go = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (me.act > 0) me.vx = me.dir * (j.kind === 'dash' ? 760 : 520);
  else { if (go) me.dir = go; me.vx += (go * st.speed * (me.hide > 0 ? 1.35 : 1) - me.vx) * Math.min(1, (me.ground ? 14 : 7) * dt); }
  if (keys.jump && keys.down && me.ground && me.y < 0) { me.through = .22; me.ground = false; me.vy = 60; }
  else if (keys.jump && (me.ground || me.jumps < 2)) { me.jumps = me.ground ? 1 : 2; me.vy = -JUMP * (me.jumps === 2 ? .86 : 1); me.ground = false; say(w, 'jump', { x: me.x, y: me.y, two: me.jumps === 2 }); }
  if (keys.food) eat(w);
  if (keys.hit && me.next <= 0 && me.act <= 0) swing(w, j);
  if (keys.skill && me.cool <= 0) skill(w, j);
}
function swing(w, j) {
  const me = w.me; me.next = j.every; me.swing = .24; say(w, 'swing', { far: !!j.far });
  if (j.far) { w.shots.push({ mine: true, kind: 'nag', x: me.x + me.dir * 34, y: me.y - 38, vx: me.dir * 520, vy: 0, t: .72, left: 2, seen: new Set(), word: pick(w, ['좀!', '야!', '라떼!', '했어?', '또?']) }); return; }
  const box = me.dir > 0 ? [me.x - 18, me.y - 92, me.x + j.reach, me.y + 6] : [me.x - j.reach, me.y - 92, me.x + 18, me.y + 6];
  w.mobs.filter(m => cross(box, boxOf(m))).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x)).slice(0, 3).forEach(m => hurtMob(w, m, 1, me.dir));
  for (const q of w.shots) if (q.hp && cross(box, [q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r])) crack(w, q);
}
// a long story can be interrupted: three hits and it is over
function crack(w, q) { q.vx *= .6; say(w, 'clink', { x: q.x, y: q.y }); if (!--q.hp) q.t = 0; }
function skill(w, j) {
  const me = w.me; me.cool = j.cool; say(w, 'skill', { kind: j.kind, x: me.x, y: me.y });
  if (j.kind === 'hide') me.hide = 3;
  else if (j.kind === 'nova') { for (const m of [...w.mobs]) if (Math.hypot(m.x - me.x, m.y - m.b.h / 2 - me.y + 36) < 215 + m.b.w / 2) hurtMob(w, m, j.mult, Math.sign(m.x - me.x) || 1); }
  else { me.act = j.kind === 'dash' ? .34 : .3; me.calm = Math.max(me.calm, me.act + .15); me.done = new Set(); }
}

function moveMob(w, m, dt) {
  if (m.hp <= 0) return;
  const { me } = w, b = m.b, dx = me.x - m.x, near = Math.abs(dx) < 330 && Math.abs(me.y - m.y) < 90 && !me.hide && !me.dead;
  m.t += dt; m.born += dt; m.hurt = Math.max(0, m.hurt - dt); m.mad = Math.max(0, m.mad - dt);
  if ((m.talk -= dt) <= 0) { m.word = m.word ? '' : pick(w, b.says); m.talk = m.word ? 1.8 : 5 + w.rnd() * 8; }
  if (m === w.boss) boss(w, m, dt); else {
    let v = b.speed * (m.small ? 1.5 : 1); const flee = b.move === 'run' && near && Math.abs(dx) < 260;
    if (b.move === 'run') { if (flee) m.dir = -Math.sign(dx) || 1; else v = 50; } else if (near && (m.mad > 0 || b.move === 'chase')) { if (Math.abs(dx) > 8) m.dir = Math.sign(dx); if (b.move === 'chase') v *= 1.5; }
    if (b.move === 'fade') m.fade = m.t % 4.2 > 2.9;
    if (b.move === 'hop') { if (m.y >= m.p[2] && m.t > 1.1) { m.t = w.rnd() * .5; m.vy = -430; } else if (m.y >= m.p[2]) v = 0; m.vy += G * .7 * dt; m.y = Math.min(m.p[2], m.y + m.vy * dt); }
    if (b.move === 'fly') { const to = m.mad > 0 && near ? me.y - 14 : m.p[2] - 46 - Math.sin(m.t * 2) * 22; m.y += clamp(to - m.y, -110 * dt, 110 * dt); }
    if (m.hurt <= 0) m.x += m.dir * v * dt; m.x += m.push * dt; m.push *= Math.max(0, 1 - 7 * dt);
    const half = b.w * m.size / 2, lo = m.p[0] + half, hi = m.p[1] - half; if (m.x <= lo || m.x >= hi) { m.x = clamp(m.x, lo, hi); m.dir = m.x <= lo ? 1 : -1; }
  }
  if (m.born > .5 && !m.fade) { const q = boxOf(m), pad = m === w.boss ? 26 : 8; if (cross([me.x - 16, me.y - 54, me.x + 16, me.y - 4], [q[0] + pad, q[1] + pad, q[2] - pad, q[3]])) hurtMe(w, m.atk, m.x, m.id); }
}

/* ---------- the boss: every move is shown before it lands ---------- */
const TALK = { paper: ['이거 오늘까지', '급한 거 아닌데 지금 좀'], stomp: ['회식!', '다들 모여 봐'], story: ['나 때는 말이야'], call: ['회의실로 오세요'] };
function boss(w, m, dt) {
  const { me } = w, hard = tired(m), pace = hard ? .72 : 1, dx = me.x - m.x, hold = v => clamp(v, 90, w.m.w - 90), shot = o => w.shots.push({ vy: 0, t: 3, n: m.atk, ...o }); m.clock -= dt;
  if (m.mode === 'walk') {
    if (Math.abs(dx) > 30) m.dir = Math.sign(dx); m.x = hold(m.x + m.dir * m.b.speed * (hard ? 1.35 : 1) * dt);
    if (m.clock <= 0) { const l = hard && w.mobs.length < 3 ? ['paper', 'stomp', 'call', 'story'] : ['paper', 'stomp', 'story']; m.next = l[m.n++ % l.length]; m.mode = 'ready'; m.clock = .8 * pace; m.word = pick(w, TALK[m.next]); m.talk = 1.6; say(w, 'boss', { what: m.next }); }
  } else if (m.mode === 'ready' && m.clock <= 0) {
    m.mode = 'walk'; m.clock = 1.9 * pace;
    if (m.next === 'stomp') { m.mode = 'jump'; m.vy = -760; }
    if (m.next === 'paper') for (let i = 0; i < (hard ? 5 : 3); i++) { const T = .85 + i * .16, g = G * .35; shot({ kind: 'paper', x: m.x, y: m.y - 120, vx: (dx + (i - 1) * 110) / T, vy: 96 / T - g * T / 2, g, r: 18 }); }
    if (m.next === 'story') shot({ kind: 'story', x: m.x + m.dir * 90, y: -34, vx: m.dir * (hard ? 190 : 140), r: 34, t: 6, hp: 3 });
    if (m.next === 'call') for (const d of [-1, 1]) spawn(w, 'meeting', { small: true, p: w.m.plats[0], x: clamp(m.x + d * 120, 60, w.m.w - 60), push: d * 200 });
  } else if (m.mode === 'jump') {
    m.vy += G * dt; m.y += m.vy * dt; m.x = hold(m.x + clamp(dx, -220, 220) * dt);
    if (m.y >= 0) { m.y = 0; m.vy = 0; m.mode = 'walk'; m.clock = 1.9 * pace; for (const d of [-1, 1]) shot({ kind: 'wave', x: m.x + d * 70, y: -14, vx: d * (hard ? 390 : 310), r: 20 }); say(w, 'stomp', { x: m.x }); }
  }
}
function moveShots(w, dt) {
  const { me } = w;
  for (const q of [...w.shots]) {
    q.t -= dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t <= 0) continue;
    if (q.mine) {
      const m = w.mobs.find(m => m.hp > 0 && !q.seen.has(m) && cross([q.x - 20, q.y - 18, q.x + 20, q.y + 18], boxOf(m))); if (m) { q.seen.add(m); hurtMob(w, m, 1, Math.sign(q.vx)); if (!--q.left) q.t = 0; }
      const o = w.shots.find(o => o.hp && Math.hypot(o.x - q.x, o.y - q.y) < o.r + 20); if (o) { crack(w, o); q.t = 0; }
    } else if (q.g && q.y > 0) q.t = 0;
    else if (cross([me.x - 15, me.y - 52, me.x + 15, me.y], [q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r])) { hurtMe(w, q.n, q.x, 'boss'); if (q.kind !== 'wave') q.t = 0; }
  }
  w.shots = w.shots.filter(q => q.t > 0 && q.x > -60 && q.x < w.m.w + 60);
}
function moveDrops(w, dt) {
  const { me, s } = w;
  for (const d of w.drops) {
    d.t += dt; const gap = Math.hypot(me.x - d.x, me.y - 30 - d.y) || 1;
    if (d.t > .45 && gap < 120 && !me.dead) { const v = Math.min(gap, 560 * dt); d.x += (me.x - d.x) / gap * v; d.y += (me.y - 30 - d.y) / gap * v; }
    else { const f = floorAt(w, d.x, d.y); d.vy += G * .6 * dt; d.x = clamp(d.x + d.vx * dt, 14, w.m.w - 14); d.y += d.vy * dt; if (d.y >= f) { d.y = f; d.vy = 0; d.vx = 0; } }
    if (d.t <= .3 || gap > 40 || me.dead) continue; d.got = true;
    if (d.kind === 'coin') s.coin += d.n; else if (d.kind === 'food') s.food = Math.min(FOOD_MAX, s.food + 1); else { if (!s.hats.includes(d.n)) s.hats.push(d.n); if (!s.hat) s.hat = d.n; }
    say(w, 'get', { kind: d.kind, n: d.n, x: d.x, y: d.y });
  }
  w.drops = w.drops.filter(d => !d.got && d.t < (d.kind === 'hat' ? 90 : 25));
}
/** Who or what stands next to Korong: { folk } or { door }. */
export function beside(w) {
  const { me, m } = w, at = (x, y) => Math.abs(me.x - x) < 62 && Math.abs(me.y - y) < 40, f = m.folk?.find(f => at(f[1], f[2])); if (f) return { folk: f[0] };
  const d = m.doors.find(d => at(d[0], d[1])); return d ? { door: d[2] } : null;
}
