// 코롱이 사냥터, the screen: draws world.js, turns fingers and keys into its input, and lets the friends talk. The rules are in core.js.
import * as C from './core.js';
import { enter, step, takeEvents, beside, tired, TALL } from './world.js';
import * as D from './draw.js';
import { CAST, pic } from '../friends.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; }, rnd = Math.random, KEY = 'kolong-hunt-v1', calm = matchMedia('(prefers-reduced-motion:reduce)');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, num = n => Math.round(n).toLocaleString('ko-KR'), hit1 = k => { try { count(k); } catch { /* counter blocked */ } };
const s = C.tidy((() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })()), isNew = s.lv === 1 && !s.quest && !s.took;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: the game goes on, nothing is kept */ } }, log = fn => C.note(s, today(), fn);
const ro = t => { const c = (t.charCodeAt(t.length - 1) - 0xac00) % 28; return t + (c && c !== 8 ? '으로' : '로'); }; // 방으로, 마을로
let w = enter('town', s), open = 'start', mute = false, last = 0, left = 0, shake = 0, flash = 0, cam = { x: 0, y: 0 }, fx = [];

/* ---------- sound ---------- */
let ac = null; const wake = () => { try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { /* no sound here */ } };
const TONE = { hit: [320, 120, .09, 'square', .05], crit: [760, 150, .16, 'square', .08], kill: [240, 660, .13, 'triangle', .16], coin: [1180, 1560, .08, 'sine', .09], jump: [260, 520, .11, 'sine', .09], ouch: [200, 70, .22, 'sawtooth', .1], level: [440, 1320, .5, 'triangle', .2], eat: [300, 480, .18, 'sine', .14], bad: [240, 60, .5, 'sawtooth', .1], good: [520, 1040, .32, 'triangle', .18], boss: [110, 70, .4, 'sawtooth', .12], skill: [180, 900, .22, 'sawtooth', .07] };
function snd(k) { if (mute || !ac || ac.state !== 'running') return; const [a, b, len, type, vol] = TONE[k], t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }

/* ---------- fingers and keys ---------- */
const held = new Set(), once = { jump: false, skill: false, food: false };
let tapped = 0; // a tap can be shorter than one frame, so a hit is remembered for a moment
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'hit', KeyJ: 'hit', KeyX: 'skill', KeyK: 'skill', KeyC: 'food', KeyL: 'food' };
addEventListener('keydown', e => {
  if (open) { if (e.code === 'Escape' && open !== 'start') shut(); return; } if (e.target.closest?.('input')) return;
  if (e.code === 'Enter') { if (document.activeElement === document.body || document.activeElement === $('cv')) { e.preventDefault(); go(); } return; }
  const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); document.body.classList.add('keys'); if (k in once) { if (!e.repeat) once[k] = true; } else { held.add(k); if (k === 'hit') tapped = .18; }
});
addEventListener('keyup', e => held.delete(KEYS[e.code])); const letGo = () => { held.clear(); for (const b of document.querySelectorAll('#pad .on')) b.classList.remove('on'); }; addEventListener('blur', letGo);
for (const b of document.querySelectorAll('#acts button')) {
  const k = b.dataset.k, up = () => { held.delete(k); b.classList.remove('on'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); wake(); b.setPointerCapture(e.pointerId); b.classList.add('on'); if (k in once) once[k] = true; else { held.add(k); tapped = .18; } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up);
}
// one pad for both ways, so a thumb can slide from left to right. Sliding down and jumping goes through a step
{ const p = $('way'), set = e => { const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height; held.delete('left'); held.delete('right'); held.delete('down'); if (y > .86) held.add('down'); if (Math.abs(x) > .07) held.add(x < 0 ? 'left' : 'right'); $('wl').classList.toggle('on', held.has('left')); $('wr').classList.toggle('on', held.has('right')); }, off = () => { for (const k of ['left', 'right', 'down']) held.delete(k); $('wl').classList.remove('on'); $('wr').classList.remove('on'); };
  p.addEventListener('pointerdown', e => { e.preventDefault(); wake(); p.setPointerCapture(e.pointerId); set(e); }); p.addEventListener('pointermove', e => { if (p.hasPointerCapture(e.pointerId)) set(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) p.addEventListener(n, off); }
addEventListener('contextmenu', e => { if (e.target.closest('#pad,#cv')) e.preventDefault(); });

/* ---------- the view ---------- */
const cv = $('cv'), g = cv.getContext('2d', { alpha: false }), V = { w: 430, h: 700, ground: 520, k: 1 };
// Painting lines is slow on an old phone, so whatever looks the same twice is painted once and stamped after that.
let sharp = 2, slow = 0, frames = 0, stamps = new Map(), place = null; const sheet = (w0, h0) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w0)), height: Math.max(1, Math.ceil(h0)) });
/** Stamps a picture so that its own 0,0 lands on x, y. box: [left, top, right, bottom] in units */
function stamp(key, box, x, y, fn) {
  let c = stamps.get(key); if (!c) { if (stamps.size > 420) stamps.delete(stamps.keys().next().value); c = sheet((box[2] - box[0]) * V.k, (box[3] - box[1]) * V.k); const a = c.getContext('2d'); a.scale(V.k, V.k); a.translate(-box[0], -box[1]); fn(a); stamps.set(key, c); }
  g.drawImage(c, x + box[0], y + box[1], c.width / V.k, c.height / V.k);
}
const label = (t, x, y, size, fill = '#fff', edge = D.INK) => { const r = String(t).length * size * .62 + size * .5; stamp(`w${t}|${size}|${fill}|${edge}`, [-r, -size, r, size], x, y, a => D.word(a, t, 0, 0, size, fill, edge)); };
const beat = (t, per = 12, rate = 12) => (Math.floor(t * rate) % per) / rate; // a short loop of drawings
/** The sky, the far layers and the floor of this map, each on its own sheet. */
function paint() {
  const id = w.id, m = w.m, far = Math.max(0, m.w - V.w), k = Math.min(V.k, 2), pad = Math.max(10, (V.w - m.w) / 2 + 10), make = (w0, h0, kk, fn) => { const c = sheet(w0 * kk, h0 * kk), a = c.getContext('2d'); a.scale(kk, kk); fn(a); return { c, z: V.k / kk }; };
  slow = 0; frames = -60; // the first second after a new map is loading, not speed
  place = { id, pad, sky: make(V.w, V.h, V.k, a => D.backdrop(a, id, V, 0, 0, 0)), far: D.DEPTH[id].map(d => ({ d, ...make(V.w + far * d + 2, V.h, k, a => D.backdrop(a, id, { w: V.w + far * d, h: V.h, ground: V.ground }, 0, 0, d)) })), floor: make(m.w + pad * 2, 520, k, a => { a.translate(pad, 400); D.ground(a, id, m, 120, -pad, m.w + pad); }) };
}
function fit() { const W = innerWidth, H = innerHeight, d = Math.min(sharp, devicePixelRatio || 1), tall = H > W, touch = getComputedStyle($('pad')).display !== 'none'; cv.width = Math.round(W * d); cv.height = Math.round(H * d); const k = tall ? W / 430 : Math.max(.5, H / (touch ? 430 : 600)); V.k = k * d; V.w = W / k; V.h = H / k; V.ground = V.h - (touch ? (tall ? $('pad').offsetHeight / k + 22 : 92) : 78); stamps.clear(); place = null; }
addEventListener('resize', fit);
const ART = {}; for (const n of ['side', 'side2']) for (const p of ['body', 'legA', 'legB', 'tail']) { const i = new Image(); i.src = `parts/${n}-${p}.png`; ART[`${n}-${p}`] = i; } for (const id of ['manse', 'naengi', 'mungchi', 'kko', 'neo', 'hwik']) for (const m of ['happy', 'wow']) { const i = new Image(); i.src = pic(id, m); ART[id + m] = i; } { const i = new Image(); i.src = 'sprites/lying.webp'; ART.lying = i; }
const ok = i => i?.complete && i.naturalWidth;
const RIG = { side: { w: 166, h: 185, pivot: [139, 146], legs: 152 }, side2: { w: 161, h: 192, pivot: [24, 150], legs: 160 } };
/** Korong from the side, cut into body, legs and tail (as on the meadow), with the bone and a hat. */
function korong() {
  const { me } = w, name = me.dir < 0 ? 'side' : 'side2', m = RIG[name], H = 78, k = H / m.h, W = m.w * k, part = p => ART[`${name}-${p}`], job = C.JOBS[s.job]; if (!ok(part('body'))) return;
  if (me.dead) { if (ok(ART.lying)) { g.drawImage(ART.lying, me.x - 46, me.y - 48, 92, 52); label('Z', me.x + 30, me.y - 62 - Math.sin(w.t * 3) * 4, 18); } return; }
  g.save(); g.globalAlpha = me.hide > 0 ? .35 : me.calm > 0 && !me.act && Math.sin(w.t * 40) > .2 ? .45 : 1; g.fillStyle = '#14294a30'; g.beginPath(); g.ellipse(me.x, me.y + (me.ground ? 1 : 3), 26, 5, 0, 0, 7); if (me.ground) g.fill(); g.translate(me.x, me.y);
  if (me.act > 0) { if (job.kind === 'roll') { g.translate(0, -34); g.rotate(me.dir * (1 - me.act / .3) * 6.28); g.translate(0, 34); } else g.transform(1, 0, me.dir * -.28, 1, 0, 0); }
  const run = Math.min(1, Math.abs(me.vx) / 160), p = me.walk / 13, x0 = -W / 2, y0 = -H + 4, bob = me.ground ? Math.abs(Math.sin(p)) * 2.4 * run : 0;
  for (const [n, f] of [['legA', p], ['legB', p + Math.PI]]) g.drawImage(part(n), x0 + Math.sin(f) * 4.5 * run, y0 - Math.max(0, Math.sin(f)) * 4 * run - (me.ground ? 0 : 3), W, H);
  g.save(); const [px, py] = m.pivot; g.translate(x0 + px * k, y0 + py * k - bob); g.rotate(Math.sin(w.t * (run ? 16 : 7)) * .3); g.translate(-x0 - px * k, -y0 - py * k); g.drawImage(part('tail'), x0, y0, W, H); g.restore();
  g.drawImage(part('body'), 0, 0, m.w, m.legs, x0, y0 - bob, W, m.legs * k); if (s.hat) { g.save(); g.translate(me.dir * 1, y0 + 13 - bob); stamp('hat' + s.hat, [-50, -50, 50, 34], 0, 0, a => D.hat(a, s.hat)); g.restore(); }
  const q = me.swing > 0 ? 1 - me.swing / .24 : 0, turn = me.swing > 0 ? -1.3 + 3.3 * Math.min(1, q * 1.5) : .5 + Math.sin(p) * .1 * run; g.save(); g.translate(me.dir * 22, -20 - bob); g.scale(me.dir, 1); g.rotate(turn); g.scale(.95, .95); const glow = beat(w.t, 8, 8); stamp(`bone${s.bone}|${s.bone < 6 ? 0 : glow}`, [-42, -100, 42, 20], 0, 0, a => D.bone(a, s.bone, glow)); g.restore();
  if (me.swing > 0 && !job.far) { const r = job.reach + 4; g.globalAlpha = .85 * (1 - q); g.beginPath(); g.arc(me.dir * 6, -34, r, me.dir > 0 ? -1.25 : Math.PI + 1.25, me.dir > 0 ? .62 : Math.PI - .62, me.dir < 0); g.arc(me.dir * -10, -34, r * .82, me.dir > 0 ? .5 : Math.PI - .5, me.dir > 0 ? -1.05 : Math.PI + 1.05, me.dir > 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = D.INK; g.stroke(); }
  g.restore();
}
function monsters() {
  for (const m of w.mobs) {
    const big = m === w.boss; g.save(); g.globalAlpha = m.fade ? .3 : Math.min(1, m.born * 4); g.fillStyle = '#14294a2c'; g.beginPath(); g.ellipse(m.x, (m.b.move === 'fly' || big ? m.p[2] : m.y) + 1, m.b.w * m.size * .45, 5, 0, 0, 7); g.fill();
    g.translate(m.x, m.y); const pop = m.born < .25 ? m.born * 4 : 1, sq = m.hurt > 0 ? .86 : 1; g.scale(m.size * pop * (2 - sq), m.size * pop * sq); if (big && m.mode === 'ready') g.rotate(Math.sin(w.t * 50) * .03);
    const mood = m.hurt > 0 ? 'hurt' : m.mad > 0 || (big && (tired(m) || m.mode === 'ready')) ? 'mad' : '', at = beat(m.t), r = big ? 106 : 56; stamp(`${m.id}|${mood}|${at}|${m.id === 'bus' ? m.dir : 1}`, [-r, big ? -200 : -74, r, 10], 0, 0, a => D.mob(a, m.id, at, mood, m.dir)); g.restore();
    const top = m.y - m.b.h * m.size - 14; if (!big && m.hp < m.max) { g.fillStyle = D.INK; g.beginPath(); g.roundRect(m.x - 24, top - 3, 48, 10, 5); g.fill(); g.fillStyle = '#ff6b5e'; g.beginPath(); g.roundRect(m.x - 22, top - 1, Math.max(3, 44 * m.hp / m.max), 6, 3); g.fill(); }
    if (m.word && !m.fade) bubble(m.word, m.x, top - (big ? 6 : 14), big ? 17 : 13);
  }
}
function bubble(t, x, y, size) { g.font = `800 ${size}px ${D.FONT}`; const W = g.measureText(t).width + 18, h = size + 13; x = Math.max(cam.x + W / 2 + 4, Math.min(cam.x + V.w - W / 2 - 4, x)); g.beginPath(); g.roundRect(x - W / 2, y - h, W, h, h / 2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = D.INK; g.stroke(); g.fillStyle = D.INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y - h / 2 + 1); }
function folk() {
  const q = C.questAt(s.quest); for (const [id, x, y] of w.m.folk || []) {
    const near = Math.abs(w.me.x - x) < 62, im = ART[id + (near ? 'wow' : 'happy')], H = id === 'mungchi' ? 104 : 92; if (ok(im)) { const W = H * im.width / im.height; stamp(id + near, [0, 0, W, H], x - W / 2, y - H + 4 - (near ? Math.abs(Math.sin(w.t * 5)) * 4 : 0), a => a.drawImage(im, 0, 0, W, H)); } label(CAST[id].name, x, y - H - 8, 15);
    const mark = q.who === id ? (C.questDone(s) ? '?' : s.took ? '' : '!') : ''; if (mark) { const b = Math.sin(w.t * 5) * 3; g.beginPath(); g.arc(x, y - H - 36 + b, 15, 0, 7); g.fillStyle = '#ffd54a'; g.fill(); g.lineWidth = 3; g.strokeStyle = D.INK; g.stroke(); label(mark, x, y - H - 35 + b, 20, D.INK, ''); }
  }
}
/* ---------- effects: numbers, stars, and the noises of a comic ---------- */
const NOISE = ['퍽', '팍', '뚝', '얍', '콱'], add = o => { fx.push({ t: 0, vx: 0, vy: 0, life: .8, ...o }); if (fx.length > 90) fx.shift(); };
const star = (x, y, r, n, fill) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * .62 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = D.INK; g.stroke(); };
const bits = (x, y, n, cs) => { for (let i = 0; i < n; i++) add({ k: 'bit', x, y, vx: (rnd() - .5) * 420, vy: -rnd() * 380, life: .55, c: cs[i % cs.length], r: 3 + rnd() * 4 }); };
function effects(dt) {
  for (const f of fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'bit') f.vy += 1100 * dt; const q = f.t / f.life; if (q >= 1) continue; g.save(); g.globalAlpha = q > .7 ? (1 - q) / .3 : 1;
    if (f.k === 'bit') { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - q * .6), 0, 7); g.fill(); g.lineWidth = 1.8; g.strokeStyle = D.INK; g.stroke(); }
    if (f.k === 'num') { const z = f.size * (q < .12 ? .6 + q * 5 : 1); g.translate(f.x, f.y - Math.min(1, q * 3) * 26); g.rotate(f.r || 0); if (f.crit) star(0, 0, z * 1.35 + String(f.s).length * 4, 9, '#ffd54a'); g.scale(z / f.size, z / f.size); label(f.s, 0, 1, f.size, f.c, f.crit ? '#fff' : D.INK); }
    if (f.k === 'ring') { g.lineWidth = 12 * (1 - q); g.strokeStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r * Math.sqrt(q), 0, 7); g.stroke(); }
    if (f.k === 'rays') { g.translate(f.x, f.y); g.rotate(q * .5); g.fillStyle = f.c; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-16, -190 * Math.min(1, q * 4)); g.lineTo(16, -190 * Math.min(1, q * 4)); g.fill(); } }
    g.restore(); }
  fx = fx.filter(f => f.t < f.life);
}
function draw(dt) {
  const { me } = w, tx = w.m.w < V.w ? (w.m.w - V.w) / 2 : Math.max(0, Math.min(w.m.w - V.w, me.x + me.dir * 34 - V.w / 2)), room = V.ground - 200, ty = Math.max(0, -me.y - room + 90), e = Math.min(1, dt * 7); cam.x += (tx - cam.x) * e; cam.y += (ty - cam.y) * e; if (w.fresh) { cam = { x: tx, y: ty }; w.fresh = false; } if (place?.id !== w.id) paint();
  // big sheets land on whole dots: then they are copied as they are, which is many times faster than blending them in between
  const dot = v => Math.round(v * V.k) / V.k, cx = dot(cam.x), cy = dot(cam.y), lay = (p, x, y) => { g.setTransform(1, 0, 0, 1, 0, 0); if (p.z === 1) g.drawImage(p.c, Math.round(x * V.k), Math.round(y * V.k)); else g.drawImage(p.c, Math.round(x * V.k), Math.round(y * V.k), p.c.width * p.z, p.c.height * p.z); };
  shake = Math.max(0, shake - dt * 30); const j = calm.matches ? 0 : shake, gy = dot(V.ground) + cy, sx = dot(-cx + (rnd() - .5) * j), sy = dot(gy + (rnd() - .5) * j), P = place; lay(P.sky, 0, 0); for (const p of P.far) lay(p, -Math.max(0, cx) * p.d, cy);
  lay(P.floor, sx - P.pad, sy - 400); g.setTransform(V.k, 0, 0, V.k, 0, 0); g.translate(sx, sy); g.fillStyle = D.bodyOf(w.id); g.fillRect(cam.x - 30, 119, V.w + 60, V.h); for (const [x, y, to] of w.m.doors) if (Math.abs(x - cam.x - V.w / 2) < V.w / 2 + 60) { const open1 = C.canGo(s, to), q = beat(w.t, 13, 8); stamp(`door${to}${open1}${open1 ? q : 0}`, [-80, -124, 80, 6], x, y, a => D.door(a, 0, 0, C.MAPS[to].name, open1, q)); }
  folk(); for (const d of w.drops) if (d.kind === 'coin') { const q = beat(w.t + d.x, 10, 16); stamp('coin' + q, [-12, -22, 12, 4], d.x, d.y, a => D.thing(a, { kind: 'coin', x: 0, y: 0 }, q)); } else D.thing(g, d, w.t); monsters(); korong(); for (const q of w.shots) D.thing(g, q, w.t); effects(dt);
  if (flash > 0) { flash -= dt; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.max(0, flash) * 1.6; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; }
}

/* ---------- what just happened ---------- */
function happen(e) {
  const me = w.me;
  if (e.k === 'hit') { add({ k: 'num', s: num(e.n), x: e.x + (rnd() - .5) * 26, y: e.y - 8 - e.i * 24, size: e.crit ? 27 : 21, c: e.crit ? '#d8402f' : '#fff', crit: e.crit, r: (rnd() - .5) * .25 }); snd(e.crit ? 'crit' : 'hit'); if (e.crit) { shake = 7; navigator.vibrate?.(12); } }
  else if (e.k === 'miss') add({ k: 'num', s: '읽씹', x: e.x, y: e.y, size: 18, c: '#c9d3ea' });
  else if (e.k === 'kill') { log(l => { if (!e.small) l.kills[e.id] = (l.kills[e.id] || 0) + 1; }); bits(e.x, e.y, 9, ['#ffd54a', '#fff', '#ff9d55']); add({ k: 'num', s: NOISE[Math.floor(rnd() * NOISE.length)] + '!', x: e.x, y: e.y, size: 30, c: '#d8402f', crit: true, r: (rnd() - .5) * .5, life: .45 }); snd('kill'); }
  else if (e.k === 'exp') add({ k: 'num', s: `경험치 ${num(e.n)}`, x: me.x, y: me.y - TALL - 26, size: 14, c: '#b9f2a1', life: 1 });
  else if (e.k === 'level') { log(l => { l.up += e.up; }); add({ k: 'rays', x: me.x, y: me.y - 36, c: '#fff3b0', life: 1.1 }); add({ k: 'ring', x: me.x, y: me.y - 36, r: 170, c: '#ffd54a', life: .6 }); add({ k: 'num', s: `레벨 ${s.lv}!`, x: me.x, y: me.y - 112, size: 38, c: '#ffd54a', life: 1.5 }); flash = .3; snd('level'); hud(); if (s.lv >= C.JOB_LV && s.lv - e.up < C.JOB_LV) toast('꼬대표가 직업을 준대. 마을로 가 봐'); }
  else if (e.k === 'get') { if (e.kind === 'coin') { add({ k: 'num', s: `+${num(e.n)}`, x: e.x, y: e.y - 20, size: 15, c: '#ffd54a', life: .6 }); snd('coin'); } else if (e.kind === 'food') { toast('주먹밥을 주웠어'); snd('eat'); } else { log(l => l.hats.push(e.n)); snd('good'); toast(`${C.HATS[e.n].name}! 가방에서 써 봐`); hit1('hunthat'); } }
  else if (e.k === 'ouch') { add({ k: 'num', s: `-${num(e.n)}`, x: e.x, y: e.y - 8, size: 24, c: '#ff8f84' }); shake = 10; snd('ouch'); navigator.vibrate?.(30); }
  else if (e.k === 'eat') { log(l => { l.ate++; }); add({ k: 'num', s: `+${num(e.n)}`, x: e.x, y: e.y, size: 22, c: '#b9f2a1' }); snd('eat'); }
  else if (e.k === 'jump') { snd('jump'); if (e.two) add({ k: 'ring', x: e.x, y: e.y, r: 34, c: '#ffffffc0', life: .3 }); }
  else if (e.k === 'skill') { snd('skill'); add({ k: 'num', s: C.JOBS[s.job].skill + '!', x: e.x, y: e.y - 104, size: 26, c: '#fff', life: .7 }); if (e.kind === 'nova') { add({ k: 'ring', x: e.x, y: e.y - 36, r: 215, c: '#fff', life: .45 }); for (const [i, t] of ['좀!', '야!', '또?', '왜!'].entries()) { const a = i * 1.57 + .7; add({ k: 'num', s: t, x: e.x, y: e.y - 36, vx: Math.cos(a) * 330, vy: Math.sin(a) * 230, size: 26, c: '#fff', life: .5 }); } shake = 9; } }
  else if (e.k === 'boss') snd('boss'); else if (e.k === 'stomp') { shake = 22; snd('boss'); add({ k: 'num', s: '쿵!', x: e.x, y: -80, size: 54, c: '#d8402f', crit: true, life: .5 }); }
  else if (e.k === 'clink') add({ k: 'num', s: '말 끊기!', x: e.x, y: e.y - 30, size: 17, c: '#fff', life: .5 });
  else if (e.k === 'quest') { if (C.questDone(s)) { toast(`부탁 끝! ${CAST[C.questAt(s.quest).who].name}한테 가자`); snd('good'); } }
  else if (e.k === 'fall') fell(e.id); else if (e.k === 'win') { log(l => { l.win++; }); hit1('huntwin'); snd('level'); flash = .5; setTimeout(won, 1900); }
}
let toasting = 0; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toasting); toasting = setTimeout(() => { $('toast').hidden = true; }, 2600); }

/* ---------- words on the screen ---------- */
const seen = {}; const put = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } }, bar = (id, v) => { v = Math.round(Math.max(0, Math.min(1, v)) * 200) / 2; if (seen[id] !== v) { seen[id] = v; $(id).style.width = v + '%'; } };
function hud() {
  const st = C.stats(s), job = C.JOBS[s.job], b = w.boss; put('lv', s.lv); bar('hp', w.me.hp / st.hp); put('hpn', `${Math.ceil(w.me.hp)}/${st.hp}`); bar('xp', s.exp / C.need(s.lv)); put('coin', num(s.coin)); put('food', s.food); put('skill', job.skill);
  const line = C.questLine(s), q = C.questAt(s.quest); put('quest', C.questDone(s) ? `${CAST[q.who].name}한테 돌아가기` : line || `마을의 ${CAST[q.who].name}한테 부탁이 있어`);
  const cool = w.me.cool / job.cool; if (seen.cool !== Math.ceil(cool * 20)) { seen.cool = Math.ceil(cool * 20); $('skillb').style.setProperty('--c', cool.toFixed(2)); }
  if (seen.boss !== !!b) { seen.boss = !!b; $('bossbar').hidden = !b; } if (b) { bar('bosshp', b.hp / b.max); put('bossn', `부장님${s.boss ? `, 승진 ${s.boss}번` : ''}`); }
  const at = open ? null : beside(w), t = !at ? '' : at.folk ? `${CAST[at.folk].name}한테 말 걸기` : C.canGo(s, at.door) ? `${ro(C.MAPS[at.door].name)} 가기` : '부장님을 이겨야 열려'; put('go', t); if (seen.goh !== !t) { seen.goh = !t; $('go').hidden = !t; }
}
const go = () => { const at = beside(w); if (!at) return; if (at.folk) talk(at.folk); else if (C.canGo(s, at.door)) travel(at.door, w.id); }; $('go').addEventListener('click', go);
function travel(id, from = '') { w = enter(id, s, rnd, from); w.fresh = true; fx = []; letGo(); shut(); save(); hud(); $('place').textContent = C.MAPS[id].name; $('place').hidden = false; $('place').style.animation = 'none'; void $('place').offsetWidth; $('place').style.animation = ''; if (id === 'boss') toast('예고하는 말을 잘 듣고 피해'); hit1('hunt-' + id); }

/* ---------- the panel ---------- */
let back = null;
function panel(name, who, title, ...kids) { open = name; letGo(); back ??= document.activeElement; const p = $('panel'); $('face').hidden = !who; if (who && $('face').src !== pic(...who)) { $('face').removeAttribute('src'); $('face').src = pic(...who); } $('ptitle').textContent = title; $('pbody').replaceChildren(...kids.flat().filter(Boolean)); p.hidden = false; p.scrollTop = 0; document.body.classList.add('paused'); p.focus({ preventScroll: true }); hud(); }
function shut() { open = ''; $('panel').hidden = true; document.body.classList.remove('paused'); back = null; $('cv').focus({ preventScroll: true }); hud(); }
$('close').addEventListener('click', () => { if (w.me.dead) travel('town'); else shut(); });
const say = t => el('p', { className: 'say', textContent: t }), small = t => el('p', { className: 'small', textContent: t }), btn = (t, fn, cls = '', off = false) => el('button', { type: 'button', textContent: t, className: cls, disabled: off, onclick: () => { wake(); fn(); } });
const art = (w0, h0, fn) => { const c = el('canvas', { width: w0 * 2, height: h0 * 2 }); c.style.width = w0 + 'px'; c.setAttribute('aria-hidden', 'true'); const a = c.getContext('2d'); a.scale(2, 2); fn(a); return c; };
const HOME = m => C.RIDES.find(r => C.MAPS[r].mobs.includes(m)); // where a monster lives
const ROLE = { kko: ['직업 고르기', jobs], mungchi: ['주먹밥 사기', shop], neo: ['뼈다귀 두드리기', forge], manse: ['문제 내 주세요', quiz], naengi: ['오늘 일기 그려 줘', comic], hwik: ['태워 줘', ride] };
const HELLO = { kko: '평원 주식회사에 오신 걸 환영합니다. 직원은 없습니다.', mungchi: '밥은 먹고 싸워. 안 먹으면 지고, 지면 배고파.', neo: '딱 한 번만 두드려 볼까요? 오늘 감이 좋은데.', manse: '문제를 맞히면 경험치를 주마. 틀리면 풀이를 주마.', naengi: '네가 오늘 뭘 했는지 다 봤어. 네 컷으로 그려 줄까?', hwik: '어디 가? 타! 벌써 출발했어!' };
function talk(id) {
  const q = C.questAt(s.quest), mine = q.who === id, [label, fn] = ROLE[id], role = btn(label, () => fn(), mine && (!s.took || C.questDone(s)) ? '' : 'main');
  if (mine && C.questDone(s)) { const p = C.prize(s.quest); panel('talk', [id, 'happy'], CAST[id].name, say(q.done), btn(`보상 받기: 동전 ${num(p.coin)}, 경험치 ${num(p.exp)}`, () => { const r = C.finish(s); if (r.up) { w.me.hp = C.stats(s).hp; happen({ k: 'level', up: r.up }); } snd('good'); save(); const n = C.questAt(s.quest); if (n.who === id) talk(id); else { shut(); toast(`다음은 ${CAST[n.who].name}한테 가 봐`); } }, 'main')); return; }
  if (mine && !s.took) { panel('talk', [id, 'wow'], CAST[id].name, say(q.say), btn('내가 할게', () => { C.take(s); save(); if (C.questDone(s)) { talk(id); return; } const to = q.kind === 'kill' ? HOME(q.mob) : q.kind === 'boss' ? 'office' : ''; if (to && C.canGo(s, to)) panel('talk', [id, 'happy'], CAST[id].name, say('고마워. 바로 갈래?'), btn(`${ro(C.MAPS[to].name)} 가기`, () => travel(to, 'town'), 'main'), btn('마을 더 볼래', shut)); else fn(); }, 'main'), role); return; }
  panel('talk', [id, 'smug'], CAST[id].name, say(mine ? `${C.questLine(s)}. 아직이지? 기다릴게.` : HELLO[id]), role);
}
function jobs() {
  if (s.lv < C.JOB_LV) { panel('job', ['kko', 'smug'], '직업 고르기', say(`레벨 ${C.JOB_LV}이 되면 직업을 드립니다. 지금은 레벨 ${s.lv}, 백수입니다.`), btn('알겠어', shut, 'main')); return; }
  const free = s.job === 'none'; panel('job', ['kko', 'happy'], '직업 고르기', say(free ? '첫 직업은 공짜입니다. 바꾸는 건 돈이 듭니다.' : `지금은 ${C.JOBS[s.job].name}. 바꾸려면 동전 ${num(C.JOB_FEE)}개입니다.`), Object.entries(C.JOBS).filter(([id]) => id !== 'none' && id !== s.job).map(([id, j]) => { const b = btn('', () => { if (!free) s.coin -= C.JOB_FEE; s.job = id; log(l => { l.job = id; }); save(); snd('level'); hit1('job-' + id); shut(); happen({ k: 'skill', kind: '', x: w.me.x, y: w.me.y }); toast(`이제 ${j.name}. 스킬은 ${j.skill}`); }, 'pick', !free && s.coin < C.JOB_FEE); b.append(el('b', { textContent: j.name }), el('span', { textContent: `${j.line}. 스킬은 ${j.skill}` })); return b; }));
}
function shop() { const p = C.foodPrice(s.lv), full = s.food >= C.FOOD_MAX, buy = n => { s.coin -= p * n; s.food += n; save(); snd('eat'); shop(); }, n = Math.min(C.FOOD_MAX - s.food, Math.floor(s.coin / p)); panel('shop', ['mungchi', full ? 'happy' : 'smug'], '뭉치네 주먹밥', say(full ? '가방이 꽉 찼어. 이제 먹어도 돼.' : `하나에 동전 ${p}개. 먹으면 체력이 절반쯤 차.`), small(`주먹밥 ${s.food}/${C.FOOD_MAX}개, 동전 ${num(s.coin)}개`), btn('하나 줘', () => buy(1), 'main', full || s.coin < p), n > 1 && btn(`${n}개 줘, 동전 ${num(n * p)}개`, () => buy(n)), btn('나갈래', shut)); }
function forge(r = '') {
  const n = s.bone, cost = C.boneCost(n), done = n >= C.BONE_MAX, c = art(200, 150, a => { a.translate(100, 128); a.scale(1.75, 1.75); D.bone(a, n, 1); });
  const words = { up: ['happy', `붙었어요! +${n}!`], same: ['smug', '아깝다. 그대로예요.'], down: ['wow', `어라. +${n}까지 내려갔네요.`], broke: ['cry', `뚝. 부러졌어요. +${n}부터 다시 합시다.`] }[r] || ['happy', '딱 한 번만 두드려 볼까요?'];
  if (r) { c.className = r; snd(r === 'up' ? 'good' : 'bad'); navigator.vibrate?.(r === 'up' ? 40 : 15); }
  panel('forge', ['neo', words[0]], '너 사장네 대장간', say(words[1]), el('div', { className: 'bone' }, c, el('b', { textContent: `${C.boneName(n)} +${n}` }), el('span', { textContent: `공격력 ${C.stats(s).atk}${done ? '' : `, 붙으면 ${C.stats({ ...s, bone: n + 1 }).atk}`}` })), done ? say('더 붙일 데가 없어요. 제가 졌습니다.') : el('div', { className: 'odds' }, el('b', { textContent: `성공 ${C.CHANCE[n]}%` }), el('span', { textContent: C.boneRisk(n) })),
    !done && btn(`두드리기, 동전 ${num(cost)}개`, () => { const was = s.bone, o = C.hammer(s, rnd); if (!o) return; log(l => { if (o === 'up') l.best = Math.max(l.best, s.bone); if (o === 'down') l.down++; if (o === 'broke') l.broke++; }); if (o === 'up' && C.tell(s, 'bone', '', s.bone) && C.questDone(s)) toast('부탁 끝! 너 사장한테 말 걸어 봐'); save(); hit1('hammer'); $('pbody').querySelector('canvas')?.classList.add('hit'); forge(o); if (was >= C.BREAK && o === 'broke') shake = 20; }, 'main', s.coin < cost), small(`지금 동전 ${num(s.coin)}개`), btn('오늘은 여기까지', shut));
}
let drill = null;
async function quiz() {
  panel('quiz', ['manse', 'sleep'], '만세의 문제', say('흠... 문제가 어디 있더라...')); try { drill ||= await import('../../../kolong-money/js/drill.js'); } catch { if (open === 'quiz') panel('quiz', ['manse', 'sleep'], '만세의 문제', say('문제집을 못 찾겠구나. 인터넷을 켜고 다시 오너라.'), btn('알겠어', shut, 'main')); return; } if (open !== 'quiz') return;
  // what was studied on the worksheet since last time turns into experience here
  let done = 0; try { done = Object.values(JSON.parse(localStorage.getItem('kolong-school-v1'))?.skills || {}).reduce((a, x) => a + (Number(x?.lv) || 0), 0); } catch { /* never opened */ } const more = done - s.studied; if (more > 0) { const exp = Math.round(C.need(s.lv) * Math.min(1.5, more * .15)); s.studied = done; const up = C.learn(s, exp); save(); snd('level'); if (up) happen({ k: 'level', up }); panel('quiz', ['manse', 'wow'], '만세의 문제', say(`돈 학습지에서 공부하고 왔구나. 경험치 ${num(exp)}을 주마.`), btn('문제도 내 주세요', ask, 'main'), btn('고마워요', shut)); return; } ask();
}
function ask() {
  let p; do p = drill.problem(drill.SKILLS[Math.floor(rnd() * drill.SKILLS.length)].id); while (p.type !== 'tap' && p.type !== 'pick'); const list = p.type === 'tap' ? p.rows.map(r => r[0]) : p.options;
  const table = el('dl', {}, ...p.rows.map(([a, b, gone]) => el('div', { className: gone ? 'gone' : '' }, el('dt', { textContent: a }), el('dd', { textContent: b }))));
  panel('quiz', ['manse', 'happy'], '만세의 문제', say(p.ask), small(p.paper), table, el('div', { className: 'four' }, ...list.map((t, i) => btn(t, () => {
    const right = i === p.answer, exp = Math.round(C.need(s.lv) * .14); log(l => { l[right ? 'right' : 'wrong']++; }); let up = 0; if (right) { s.quizzed++; up = C.learn(s, exp); C.tell(s, 'quiz', ''); } save(); snd(right ? 'good' : 'bad'); hit1('huntquiz'); if (up) happen({ k: 'level', up });
    panel('quiz', ['manse', right ? 'wow' : 'smug'], right ? '맞았다' : '틀렸다', say(right ? `허허, 제법이구나. 경험치 ${num(exp)}이다.` : `답은 "${list[p.answer]}"이니라. 왜냐하면,`), el('ol', { className: 'why' }, ...p.steps.map(([t]) => el('li', { textContent: t }))), btn('하나 더', ask, 'main'), C.questDone(s) && C.questAt(s.quest).who === 'manse' ? btn('부탁 다 했어요', () => talk('manse')) : btn('그만할래', shut), el('a', { href: '../kolong-money/school.html', textContent: '돈 학습지에서 제대로 배우기' }));
  }))));
}
function ride() { panel('ride', ['hwik', 'happy'], '휙이 택시', say('어디로 갈까? 요금은 공짜야. 왜냐면 벌써 출발했거든!'), C.RIDES.map((id, i) => { const can = C.canGo(s, id), b = btn('', () => travel(id, id === 'road' ? 'town' : C.MAPS[id].doors[0][2]), 'pick', !can); b.append(el('b', { textContent: C.MAPS[id].name }), el('span', { textContent: can ? `레벨 ${C.MAPS[id].lv}부터 갈 만해` : '부장님을 한 번 이겨야 열려' })); return b; }), btn('걸어갈래', shut)); }
async function comic() {
  panel('comic', ['naengi', 'smug'], '냉이의 사냥 일기', say('잠깐만. 손 좀 녹이고.')); const [{ diary }, T] = await Promise.all([import('./diary.js'), import('../toon.js')]); if (open !== 'comic') return; const d = diary(s);
  if (!d) { panel('comic', ['naengi', 'smug'], '냉이의 사냥 일기', say('오늘 한 게 없잖아. 뭐라도 하고 와. 지는 것도 돼.'), btn('다녀올게', shut, 'main')); return; } hit1('huntcomic');
  const send = btn('이 만화 보내기', async () => { const tell = t => { send.textContent = t; setTimeout(() => { send.textContent = '이 만화 보내기'; }, 2200); }, url = location.origin + location.pathname; try { const c = await T.drawToon(d, `레벨 ${s.lv}`, '', '코롱이 사냥 일기'), blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)), file = new File([blob], 'hunt.jpg', { type: 'image/jpeg' }); if (navigator.share) { const o = { text: `${d[0]}. 진짜 있었던 일이야\n${url}` }; if (navigator.canShare?.({ files: [file] })) o.files = [file]; await navigator.share(o); } else { const a = el('a', { href: URL.createObjectURL(blob), download: 'hunt.jpg' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); tell('그림으로 저장했어'); } } catch (e) { if (e.name !== 'AbortError') tell('화면을 캡처해서 보내 줘'); } }, 'main');
  panel('comic', ['naengi', 'happy'], d[0], el('div', { className: 'cuts' }, ...d[1].map(c => { const v = el('canvas', { ariaLabel: T.aloud(c) }); v.setAttribute('role', 'img'); T.drawCut(v, c); return v; })), send, btn('다 봤어', () => (w.me.dead ? travel('town') : shut())));
}
function fell(id) { const lost = Math.min(s.coin, Math.round(s.coin * .06)); s.coin -= lost; log(l => { l.fell[id] = (l.fell[id] || 0) + 1; }); save(); snd('bad'); const m = w.id; setTimeout(() => panel('fell', ['naengi', 'smug'], `${C.MOBS[id].name}한테 졌다`, say(lost ? `누워 있는 동안 동전 ${num(lost)}개를 흘렸어. 네 컷으로 그려 놨으니까 봐.` : '바닥이 제일 편하지? 네 컷으로 그려 놨으니까 봐.'), btn('바로 다시 갈래', () => travel(m, C.MAPS[m].doors[0][2]), 'main'), btn('만화로 보기', comic), btn('마을로 돌아가기', () => travel('town'))), 900); }
function won() { if (w.id !== 'boss') return; hit1('huntwinpanel'); panel('won', ['korong', 'love'], '칼퇴 성공', say(s.boss === 1 ? '부장님을 이겼다! 카드값 골짜기로 가는 문도 열렸어.' : `부장님을 ${s.boss}번째 이겼다. 부장님은 또 승진해서 돌아온대.`), btn('오늘 일기 만화로 보기', comic, 'main'), btn('꼬대표한테 자랑하러 가기', () => travel('town')), btn('여기 더 있을래', shut)); }
$('bag').addEventListener('click', () => { if (open) return; wake(); bag(); });
function bag() {
  const st = C.stats(s), hats = Object.values(C.HATS).map(h => { const has = s.hats.includes(h.id), b = btn('', () => { s.hat = s.hat === h.id ? '' : h.id; w.me.hp = Math.min(w.me.hp, C.stats(s).hp); save(); bag(); }, 'hat', !has); b.append(art(76, 60, a => { a.translate(38, 44); a.scale(.95, .95); if (!has) a.filter = 'brightness(0) opacity(.28)'; D.hat(a, h.id); }), el('b', { textContent: has ? h.name : '???' }), el('span', { textContent: has ? h.say : `${C.MOBS[h.from].name}한테서` })); b.setAttribute('aria-pressed', s.hat === h.id); return b; });
  panel('bag', null, '가방', el('dl', {}, ...[['직업', C.JOBS[s.job].name], ['공격력', st.atk], ['체력', st.hp], ['치명타', Math.round(st.crit * 100) + '%'], ['뼈다귀', `${C.boneName(s.bone)} +${s.bone}`], ['잡은 몬스터', num(Object.values(s.kills).reduce((a, b) => a + b, 0)) + '마리']].map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })))), el('h3', { textContent: `모자 ${s.hats.length}/${hats.length}` }), el('div', { className: 'hats' }, ...hats), w.id !== 'town' && btn('마을로 돌아가기', () => travel('town')), btn(mute ? '소리 켜기' : '소리 끄기', () => { mute = !mute; bag(); }));
}

/* ---------- the loop ---------- */
const DT = 1 / 60;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  // a phone that cannot keep up gets fewer dots, not fewer pictures
  if (!open && document.visibilityState === 'visible') { frames++; if (frames > 0 && dt > .024) slow++; if (frames === 90) { if (slow > 45 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; fit(); } slow = frames = 0; } }
  if (open && open !== 'start' && !$('panel').hidden) return;
  if (!open) { left += dt; while (left >= DT) { left -= DT; const keys = { left: held.has('left'), right: held.has('right'), down: held.has('down'), hit: (held.has('hit') || tapped > 0) && w.id !== 'town', jump: once.jump, skill: once.skill && w.id !== 'town', food: once.food }; once.jump = once.skill = once.food = false; tapped = w.me.swing > .2 ? 0 : Math.max(0, tapped - DT); step(w, keys, DT); for (const e of takeEvents(w)) happen(e); } hud(); } else w.t += dt;
  draw(dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); letGo(); } }); setInterval(() => { if (!open) save(); }, 5000);
$('start').addEventListener('click', () => { wake(); $('title').hidden = true; document.body.classList.remove('title'); fit(); hit1('hunt'); open = ''; $('cv').focus({ preventScroll: true }); hud(); if (isNew) talk('kko'); }); if (!isNew) $('start').textContent = `레벨 ${s.lv}, 이어서 하기`;
window.hunt = { get w() { return w; }, s, travel, talk, happen }; // for the browser test
fit(); w.fresh = true; hud(); requestAnimationFrame(frame);
