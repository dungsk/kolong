// Original drawings.
const PET_FACES = [
  ['main-hearts', '쓰다듬어 줘서 활짝!'],
  ['main', '한 번 더 쓰다듬어 줄래?'],
  ['curious', '손을 따라 고개를 갸웃했어!'],
  ['surprised', '간질간질!'],
  ['main-hearts', '기분 최고'],
];
const SP = Object.fromEntries([
  'front', 'back', 'side', 'side2', 'surprised', 'main', 'main-hearts', 'lying', 'lying-small',
  'love', 'curious', 'pout', 'sulky', 'mung', 'tired', 'default',
].map(n => [n, `sprites/${n}.webp`]));
const IMG = {};
for (const k in SP) { const i = new Image(); i.src = SP[k]; IMG[k] = i; }

const NAVY = '#092d4f', MILK = '#fffdf8', BLUSH = '#f49ab0';
const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = matchMedia('(max-width: 420px)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

let W = 800, H = 600, DPR = 1;
function resize() {
  const r = cv.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  makeScenery();
}
// Mobile browsers drop a background tab's canvas and restore it with a reset transform,
// which drew the meadow at 1x into the top-left of a 2x canvas. Re-measure when that happens.
cv.addEventListener('contextrestored', resize);
function refit() { // only when the size really changed, so the flowers don't reshuffle on every return
  const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) resize();
}

/* hand-drawn line boil */
let boil = 0, boilT = 0;
function sr(a, b) { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }

/* meadow geometry: horizon, and the band Korong's feet can stand in */
const horizon = () => H * .42;
const minY = () => H * .58;
const maxY = () => narrowScreen.matches ? Math.max(minY() + 1, Math.min(H * .9, H - 103)) : H * .9;
const depth = y => clamp((y - minY()) / (maxY() - minY()), 0, 1);
const scaleAt = y => lerp(.72, 1.08, depth(y));
const baseH = () => clamp(Math.min(H * .24, W * .3), 90, 190);

/* ---------- scenery ----------
   MAP: the chosen map's look. js/maps.js replaces these defaults (the plain meadow) per map.
   sky(h) -> [top, bottom, grass, night]; hill(night) -> far hill color; land(hz, night, t): extra band between hill and ground;
   tuft: grass tuft color or null; palette: flower colors; bloom(f, t): draws one flower-like thing;
   bug(b, t): draws one daytime critter; air(t, dt): particles in front; props(): depth-sorted things on the ground */
let MAP = { sky: h => skyFor(h), hill: night => night > .4 ? '#5f7c74' : '#c3e0c0', land: null, tuft: night => night > .4 ? 'rgba(9,45,79,.5)' : 'rgba(9,45,79,.55)',
  palette: ['#f49ab0', '#fffdf8', '#ffd25e', '#b9d7f2'], bloom: null, bug: null, air: null, props: null };
let flowers = [], tufts = [], stars = [];
function makeScenery() {
  flowers = []; tufts = []; stars = [];
  const n = Math.round(W / 45 * (1 + .45 * lv('flowers')));
  for (let i = 0; i < n; i++) flowers.push({ x: rand(10, W - 10), y: rand(H * .5, H * .97), c: pick(MAP.palette), ph: rand(0, TAU), id: i });
  for (let i = 0; i < n * 1.6; i++) tufts.push({ x: rand(0, W), y: rand(H * .48, H), id: i });
  for (let i = 0; i < 60; i++) stars.push({ x: rand(0, W), y: rand(0, H * .4), r: rand(.6, 1.8), ph: rand(0, TAU) });
}

function skyFor(h) {
  // [top, bottom, grass, night amount]
  if (h < 5 || h >= 20.5) return ['#1c2a4d', '#3e5582', '#7f9f86', 1];
  if (h < 7.5) return ['#f2bfae', '#d6e8f5', '#cfe6c7', .15];
  if (h < 17) return ['#a7d2f0', '#e8f3fb', '#d4ecc9', 0];
  if (h < 19) return ['#f2a98d', '#f9dcbd', '#d2e2bb', .1];
  return ['#4b4f86', '#e7a99a', '#a9c4a2', .55];
}

function drawSky(t, now) {
  const h = now.getHours() + now.getMinutes() / 60, [top, bot, grass, night] = MAP.sky(h);
  const g = ctx.createLinearGradient(0, 0, 0, horizon());
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon() + 40);
  if (night > .4) {
    for (const s of stars) { ctx.globalAlpha = (.5 + .5 * Math.sin(t * 1.5 + s.ph)) * night; ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6cf'; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W * .8, H * .13, 22, 0, TAU); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#fff3b8'; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
    const sx = W * lerp(.1, .9, clamp((h - 6) / 13, 0, 1)), sy = H * (.1 + .12 * Math.abs(h - 12.5) / 6.5);
    ctx.beginPath(); ctx.arc(sx, sy, 24, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = night > .4 ? 'rgba(200,210,235,.35)' : 'rgba(255,255,255,.9)';
  [[.15, .12, 1], [.55, .07, .8], [.85, .22, .7], [.35, .26, .55]].forEach(([x, y, s], i) => {
    const cx = ((x * W + t * (6 + i * 2)) % (W + 200)) - 100, cy = y * H, r = 20 * s + W * .025 * s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.arc(cx + r, cy + 5, r * .8, 0, TAU); ctx.arc(cx - r, cy + 7, r * .7, 0, TAU); ctx.fill();
  });
  return { grass, night };
}

function wavyLine(y0, amp, freq, seed) {
  ctx.beginPath(); ctx.moveTo(0, y0);
  for (let x = 0; x <= W + 24; x += 24) ctx.lineTo(x, y0 + Math.sin(x * freq + seed) * amp + (sr(x + seed, boil) - .5) * 2.2);
}

function drawLand(grass, night) {
  const hz = horizon();
  // far hill
  ctx.fillStyle = MAP.hill(night);
  wavyLine(hz - 18, 14, .006, 1); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = NAVY; ctx.lineWidth = 1.6; wavyLine(hz - 18, 14, .006, 1); ctx.stroke();
  if (MAP.land) MAP.land(hz, night, clock);
  // near meadow
  ctx.fillStyle = grass;
  wavyLine(hz + 8, 6, .011, 3); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 2.2; wavyLine(hz + 8, 6, .011, 3); ctx.stroke();
  // grass tufts
  const tc = MAP.tuft(night); if (!tc) return;
  ctx.strokeStyle = tc; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (const g of tufts) {
    if (g.y < hz + 14) continue;
    const s = lerp(4, 9, depth(g.y)), j = (sr(g.id, boil) - .5) * 1.2;
    ctx.beginPath(); ctx.moveTo(g.x - s * .6, g.y - s + j); ctx.lineTo(g.x, g.y); ctx.lineTo(g.x + s * .6, g.y - s - j); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + j, g.y - s * 1.2); ctx.stroke();
  }
}

function drawFlower(f, t) {
  if (f.y < horizon() + 16) return;
  if (MAP.bloom) return MAP.bloom(f, t);
  const s = lerp(3.6, 8, depth(f.y)), sway = Math.sin(t * 1.6 + f.ph) * s * .5;
  ctx.strokeStyle = '#5c8a5a'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo(f.x, f.y - s * 1.6, f.x + sway, f.y - s * 2.6); ctx.stroke();
  const cx = f.x + sway, cy = f.y - s * 2.8;
  ctx.fillStyle = f.c; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.1;
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + f.ph; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * s * .7, cy + Math.sin(a) * s * .7, s * .55, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffd25e'; ctx.beginPath(); ctx.arc(cx, cy, s * .45, 0, TAU); ctx.fill(); ctx.stroke();
}

/* bone treat, same pen as the catch game */
function drawBone(x, y, s, seed) {
  const J = k => (sr(seed * 13 + k, boil) - .5) * 2 * s * .035, r = s * .19, lw = Math.max(1.5, s * .07);
  const parts = [[-s * .42 + J(1), -s * .15, r], [-s * .42, s * .15 + J(2), r], [s * .42 + J(3), -s * .15, r], [s * .42, s * .15 + J(4), r]];
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.2);
  ctx.lineJoin = 'round'; ctx.strokeStyle = NAVY; ctx.lineWidth = lw * 2;
  for (const [a, b, c] of parts) { ctx.beginPath(); ctx.arc(a, b, c, 0, TAU); ctx.stroke(); }
  ctx.strokeRect(-s * .42, -s * .12, s * .84, s * .24);
  ctx.fillStyle = MILK;
  for (const [a, b, c] of parts) { ctx.beginPath(); ctx.arc(a, b, c, 0, TAU); ctx.fill(); }
  ctx.fillRect(-s * .42, -s * .12, s * .84, s * .24);
  ctx.restore();
}

function drawHeart(x, y, s, a) {
  ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = BLUSH; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.5;
  const h = s * .5;
  ctx.beginPath(); ctx.moveTo(0, h * .85);
  ctx.bezierCurveTo(-h * 1.3, h * .1, -h * .75, -h * .95, 0, -h * .35);
  ctx.bezierCurveTo(h * .75, -h * .95, h * 1.3, h * .1, 0, h * .85);
  ctx.fill(); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
}

/* ---------- critters ---------- */
let bugs = [];
function makeBugs() { bugs = Array.from({ length: 2 + lv('friends') }, (_, i) => i).map(i => ({ x: rand(0, W), base: rand(H * .45, H * .7), vx: rand(18, 34) * (i ? -1 : 1), ph: rand(0, TAU) })); }
function updateBugs(dt, t) {
  for (const b of bugs) {
    b.x += b.vx * dt + Math.sin(t * 2 + b.ph) * 12 * dt;
    if (b.x < -30) b.x = W + 30; if (b.x > W + 30) b.x = -30;
    b.y = b.base + Math.sin(t * 1.3 + b.ph) * 26 + Math.sin(t * 5 + b.ph) * 4;
  }
}
function drawBugs(t, night) {
  for (const b of bugs) {
    if (night > .4) {
      const a = .5 + .5 * Math.sin(t * 3 + b.ph);
      ctx.fillStyle = `rgba(255,236,140,${.25 * a})`; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,244,190,${a})`; ctx.beginPath(); ctx.arc(b.x, b.y, 2.4, 0, TAU); ctx.fill();
      continue;
    }
    if (MAP.bug) { MAP.bug(b, t); continue; }
    const f = Math.abs(Math.sin(t * 11 + b.ph));
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = '#fbd3e0'; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.2;
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(side * 5 * f, -2, 5 * f + 1, 6, side * .4, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = NAVY; ctx.fillRect(-1, -5, 2, 8);
    ctx.restore();
  }
}

/* ---------- Korong ---------- */
const K = { dir: -1, x: 0, y: 0, tx: 0, ty: 0, state: 'idle', t: 2, pop: 0, walk: 0, mvx: 0, mvy: 0, bubble: null, sleepy: 0, target: null, reaction: null, jump: 0, landing: 0 };
let treats = [], hearts = [], zz = [], nextId = 1;
const S = { pets: 0, treats: 0, day: '', greeted: false };
function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
try { const s = JSON.parse(localStorage.getItem('korong-meadow') || '{}'); if (s.day === today()) Object.assign(S, s); } catch (e) {}
S.day = today();
function save() { try { localStorage.setItem('korong-meadow', JSON.stringify(S)); } catch (e) {} }
save();

function bubble(name, secs) { K.bubble = { name, t: secs, max: secs }; }
function isNight() { const h = new Date().getHours(); return h < 6 || h >= 21; }

const reactions = [];
function showReaction(reaction) {
  K.reaction = reaction;
  K.mvx = K.mvy = 0;
  setState('react', 3.1);
  $('status').textContent = reaction.line;
  bubble(reaction.face, 2.9);
  if (reaction.hop && !reduceMotion.matches) K.jump = 1;
  popHearts(reaction.hearts);
}

function greet(awaySince) {
  const day = today();
  if (S.day !== day) Object.assign(S, { day, pets: 0, treats: 0, greeted: false });
  const first = !S.greeted;
  const missed = awaySince > 0 && Date.now() - awaySince >= 3600000;
  if (!first && !missed) return false;
  S.greeted = true;
  save();
  showReaction({
    pose: missed ? 'main' : 'main-hearts', face: 'love',
    line: first && missed ? '오늘도 왔구나! 보고 싶었어'
      : missed ? '다시 왔구나! 보고 싶었어' : '오늘도 왔구나! 반가워',
    hearts: missed ? 3 : 2, hop: missed,
  });
  return true;
}

const STATUS = {
  idle: '코롱이가 바람 쐬는 중', wander: '코롱이 산책 중', sniff: '꽃 냄새 맡는 중', chase: '나비 쫓는 중',
  toBowl: '밥 먹으러 가는 중', toHouse: '집으로 터벅터벅', toBall: '공놀이 중', lie: '뒹굴뒹굴', sniffG: '킁킁 냄새 맡는 중', zoom: '우다다다!', bow: '놀자! 자세', circle: '빙글빙글 자리 잡는 중', shake: '털털', sleep: '쿨쿨 낮잠 중', eat: '냠냠 간식 먹는 중', toTreat: '간식이다!', pet: '기분 최고', grumpy: '자다 깨서 뾰로통'
};
function setState(s, t, pose = null) {
  if (K.state === 'eat' && s !== 'eat') K.eatSrc = '';
  K.state = s; K.t = t; K.pose = pose;
  if (s !== 'react') K.reaction = null;
  let txt = STATUS[s];
  if (s === 'sleep' && isNight()) txt = '쿨쿨 꿈나라';
  if (s === 'chase' && isNight()) txt = '반딧불이 구경 중';
  if (txt) $('status').textContent = txt;
}

function randomSpot() {
  if (reduceMotion.matches) return {
    x: clamp(K.x + rand(-32, 32), W * .1, W * .9),
    y: clamp(K.y + rand(-14, 14), minY(), maxY()),
  };
  return { x: rand(W * .1, W * .9), y: rand(minY(), maxY()) };
}

/* ---------- dog brain ---------- */
// side views as puppets: body, two leg pairs and tail cut from the original drawing (parts/)
const RIG = { meta: {"side": {"w": 166, "h": 185, "pivot": [139, 146], "legsY": 152}, "side2": {"w": 161, "h": 192, "pivot": [24, 150], "legsY": 160}}, img: Object.fromEntries(['side', 'side2'].flatMap(n => ['body', 'legA', 'legB', 'tail'].map(p => [`${n}-${p}`, `parts/${n}-${p}.png`]))) };
const RIGIMG = {};
for (const k in RIG.img) { const i = new Image(); i.src = RIG.img[k]; RIGIMG[k] = i; }
const ptr = { x: 0, y: 0, at: -99 };
let zoomLeft = 0, spinI = 0, fetchLeft = 0;

function faceKey() { return K.dir < 0 ? 'side' : 'side2'; }

function decide() {
  if (treats.length) { const tr = treats[0]; K.tx = tr.x; K.ty = tr.y; setState('toTreat', 20); bubble('surprised', 1); return; }
  const night = isNight();
  const r = Math.random();
  K.sleepy += night ? .25 : .08;
  if (lv('bowl') && ID.bowlFull && ID.happy < 75 && Math.random() < .5) { const b = BOWL(); K.tx = b.x - 34; K.ty = b.y + 6; setState('toBowl', 20); return; }
  if (BALL.on && Math.random() < .14) { fetchLeft = 2 + Math.floor(Math.random() * 3); setState('toBall', 10); return; }
  if (r < (night ? .4 : .12) + K.sleepy * .1) { if (lv('house') && Math.random() < .65) { const h = HOUSE(); K.tx = h.x + baseH() * .75; K.ty = h.y + 10; setState('toHouse', 15); } else { spinI = 0; setState('circle', 1.5); } return; }
  if (r < .45) { const s = randomSpot(); K.tx = s.x; K.ty = s.y; setState('wander', 15); return; }
  if (r < .58) {
    const fl = flowers.filter(f => f.y > minY() && f.y < maxY()
      && (!reduceMotion.matches || Math.hypot(f.x - K.x, f.y - K.y) < 60));
    if (fl.length) { const f = pick(fl); K.tx = clamp(f.x + 24, W * .08, W * .92); K.ty = f.y; K.target = f; setState('sniff', 15); return; }
  }
  if (r < .66) { setState('sniffG', rand(2, 3.5)); return; }
  if (r < .74 && bugs.length) { K.target = pick(bugs); setState('chase', rand(4, 6)); bubble('curious', 2); return; }
  if (r < .79) { startZoomies(); return; }
  if (r < .84) { setState('bow', 1.3); return; }
  setState('idle', rand(3, 6));
  if (Math.random() < .3) bubble(pick(['mung', 'curious', 'default']), 2);
}

function startZoomies() {
  if (reduceMotion.matches) {
    K.mvx = K.mvy = 0;
    setState('zoom', 1.8);
    bubble('love', 1.8);
    return;
  }
  zoomLeft = 3 + Math.floor(Math.random() * 3);
  nextZoom();
}
function nextZoom() { const s = randomSpot(); K.tx = s.x; K.ty = s.y; setState('zoom', 6); }

function setDir(d) { if (d && d !== K.dir) { K.dir = d; K.turnT = .16; } }
function moveToward(dt, speed) {
  const dx = K.tx - K.x, dy = K.ty - K.y, d = Math.hypot(dx, dy);
  const top = Math.min(speed, reduceMotion.matches ? 62 : speed) * scaleAt(K.y);
  const want = d < 3 ? 0 : Math.min(top, d * 2.4);
  const wx = d ? dx / d * want : 0, wy = d ? dy / d * want : 0;
  const a = Math.min(1, dt * (speed > 150 ? 7 : 4.5));
  K.mvx += (wx - K.mvx) * a; K.mvy += (wy - K.mvy) * a;
  if (Math.abs(K.mvx) > 10) setDir(Math.sign(K.mvx));
  K.x += K.mvx * dt; K.y += K.mvy * dt;
  return d < 5 && Math.hypot(K.mvx, K.mvy) < 14;
}

const MOVERS = new Set(['wander', 'sniff', 'chase', 'toTreat', 'zoom', 'toBowl', 'toHouse', 'toBall']);
function updateK(dt) {
  K.t -= dt; K.pop = Math.max(0, K.pop - dt * 3);
  const wasAirborne = K.jump > 0;
  K.jump = Math.max(0, K.jump - dt * 3.2);
  K.landing = wasAirborne && !K.jump ? 1 : Math.max(0, K.landing - dt * 7);
  K.clock = (K.clock || 0) + dt;
  if (K.bubble) { K.bubble.t -= dt; if (K.bubble.t <= 0) K.bubble = null; }
  const st = K.state;
  if (!MOVERS.has(st)) { const f = Math.pow(.004, dt); K.mvx *= f; K.mvy *= f; K.x += K.mvx * dt; K.y += K.mvy * dt; }
  const spd = Math.hypot(K.mvx, K.mvy);
  K.walk += dt * (spd > 8 ? 6 + spd * .06 : 0);
  K.turnT = Math.max(0, (K.turnT || 0) - dt);
  K.lookT = Math.max(0, (K.lookT || 0) - dt);
  K.tiltHold = Math.max(0, (K.tiltHold || 0) - dt);
  if (K.tiltHold <= 0) K.tiltGoal = 0;
  K.tilt = lerp(K.tilt || 0, K.tiltGoal || 0, Math.min(1, dt * 7));
  // tail: happy states wag fast
  const happy = st === 'pet' || st === 'eat' || st === 'toTreat' || st === 'zoom' || st === 'bow' || st === 'toBall' || st === 'toBowl';
  const wagSpeed = st === 'sleep' || st === 'lie' ? 0 : happy ? 22 : st === 'grumpy' ? 0 : 7;
  K.wag = (K.wag || 0) + dt * wagSpeed;
  K.wagAmp = lerp(K.wagAmp || 0, wagSpeed ? (happy ? .5 : .22) : 0, dt * 6);

  if (st === 'react') {
    if (K.t <= 0) {
      setState('idle', .4);
    }
  }
  else if (st === 'idle' || st === 'pet' || st === 'grumpy') {
    if (st === 'idle' && K.clock - ptr.at < 2.5 && Math.abs(ptr.x - K.x) > 30) setDir(Math.sign(ptr.x - K.x));
    if (st === 'idle' && K.lookT <= 0 && Math.random() < dt * .3) { K.lookT = rand(1, 1.8); setDir(Math.random() < .5 ? -1 : 1); }
    if (st === 'idle' && K.tiltHold <= 0 && Math.random() < dt * .18) { K.tiltGoal = (Math.random() < .5 ? -1 : 1) * rand(.1, .16); K.tiltHold = rand(.9, 1.6); if (Math.random() < .4) bubble('curious', 1.4); }
    if (K.t <= 0) { if (st === 'pet' && Math.random() < .25) { setState('bow', 1.1); } else decide(); }
  }
  else if (st === 'wander') {
    if (moveToward(dt, 70) || K.t <= 0) { Math.random() < .3 ? setState('sniffG', rand(1.5, 2.5)) : setState('idle', rand(2, 5)); }
  }
  else if (st === 'sniff') { if (moveToward(dt, 70)) { K.dir = Math.sign(K.target.x - K.x) || K.dir; setState('sniffG', 2.2); bubble('curious', 2.4); } else if (K.t <= 0) decide(); }
  else if (st === 'sniffG') { if (K.t <= 0) setState('idle', rand(1.5, 3)); }
  else if (st === 'chase') {
    const b = K.target; K.tx = clamp(b.x, W * .08, W * .92); K.ty = clamp(b.y + 120, minY(), maxY());
    if (!reduceMotion.matches) moveToward(dt, 135);
    if (K.t <= 0) { setState('idle', 2.5); bubble(pick(['mung', 'pout']), 2); }
  }
  else if (st === 'zoom') {
    if (reduceMotion.matches) {
      K.mvx = K.mvy = 0;
      if (K.t <= 0) setState('idle', 2.5, 'tired');
    } else if (moveToward(dt, 280) || K.t <= 0) {
      if (--zoomLeft > 0) nextZoom();
      else { setState('idle', 2.5, 'tired'); bubble(pick(['love', 'tired']), 2); }
    }
  }
  else if (st === 'bow') { if (K.t <= 0) { Math.random() < .55 ? startZoomies() : setState('idle', 2); } }
  else if (st === 'toTreat') {
    if (!treats.length) { decide(); return; }
    K.tx = treats[0].x; K.ty = treats[0].y;
    if (moveToward(dt, 185)) { setState('eat', 1.6); }
  }
  else if (st === 'eat') {
    if (Math.floor(K.t * 6) !== Math.floor((K.t + dt) * 6)) K.pop = .7;
    if (K.t <= 0) {
      if (K.eatSrc === 'bowl') { K.eatSrc = ''; ID.bowlFull = false; ID.bowlAt = Date.now(); addHappy(10); } else { treats.shift(); S.treats++; addHappy(8); } save(); hudIdle(true); K.sleepy = Math.max(0, K.sleepy - .3);
      bubble('love', 2.2); popHearts(3);
      if (!treats.length && Math.random() < .45) { setState('bow', 1); } else setState('pet', 2.2);
    }
  }
  else if (st === 'toBowl') { if (moveToward(dt, 120) || K.t <= 0) { K.eatSrc = 'bowl'; K.dir = 1; setState('eat', 2); } }
  else if (st === 'toHouse') { if (moveToward(dt, 70) || K.t <= 0) { spinI = 0; setState('circle', 1.5); } }
  else if (st === 'toBall') {
    K.tx = BALL.x + (BALL.x > K.x ? -14 : 14); K.ty = BALL.y;
    if (moveToward(dt, 210) || K.t <= 0) { kickBall(); if (--fetchLeft > 0) setState('toBall', 8); else { setState('idle', 2); bubble('love', 2); addHappy(3); } }
  }
  else if (st === 'circle') {
    spinI += dt;
    if (K.t <= 0) setState('lie', rand(7, 13));
  }
  else if (st === 'lie') { if (K.t <= 0) { if (Math.random() < .6 + (isNight() ? .3 : 0)) setState('sleep', rand(14, 30)); else setState('shake', .7); } }
  else if (st === 'sleep') {
    if (Math.random() < dt * .7) zz.push({ x: K.x - baseH() * .25, y: K.y - baseH() * .45 * scaleAt(K.y), t: 0 });
    if (K.t <= 0) { K.sleepy = 0; setState('shake', .8); bubble('tired', 2.5); }
  }
  else if (st === 'shake') { if (K.t <= 0) setState('idle', 2); }
  if (treats.length && (st === 'idle' || st === 'wander' || st === 'sniff' || st === 'sniffG' || st === 'chase' || st === 'lie' || st === 'bow' || st === 'zoom' || st === 'circle')) decide();
  if (!K.reaction && reactions.length && !treats.length && K.state !== 'eat' && K.state !== 'pet') {
    showReaction(reactions.shift());
  }
  K.x = clamp(K.x, W * .05, W * .95); K.y = clamp(K.y, minY(), maxY());
}

function spriteKey() {
  const st = K.state;
  if (K.reaction) return K.reaction.pose;
  if (K.pose) return K.pose;
  if (st === 'sleep') return 'lying-small';
  if (st === 'lie') return 'lying';
  if (K.turnT > 0 && st !== 'circle' && st !== 'pet' && st !== 'eat') return 'front';
  if (st === 'idle' && K.tiltHold > 0) return 'curious';
  if (st === 'idle' && K.lookT > 0) return faceKey();
  if (st === 'eat') return 'front';
  if (st === 'shake') return 'front';
  if (st === 'circle') {
    if (K.t < .6) return 'surprised';
    return reduceMotion.matches ? 'front' : ['front', 'side2', 'back', 'side'][Math.floor(spinI / .19) % 4];
  }
  if (st === 'pet') return K.pop > .2 || S.pets % 5 === 0 ? 'main-hearts' : 'main';
  if (st === 'sniffG' || st === 'bow') return reduceMotion.matches ? 'curious' : faceKey();
  const moving = Math.hypot(K.mvx, K.mvy) > 8;
  if (moving) {
    if (Math.abs(K.mvx) > Math.abs(K.mvy) * .6) return K.mvx < 0 ? 'side' : 'side2';
    return K.mvy < 0 ? 'back' : 'front';
  }
  if (st === 'idle' && K.clock - ptr.at < 2.5) return faceKey();
  return 'front';
}

/* side views are puppets: body + two leg pairs + tail, cut from the original drawing */
const loaded = im => im && im.complete && im.naturalWidth;
const usesRig = k => (k === 'side' || k === 'side2')
  && ['body', 'legA', 'legB', 'tail'].every(p => loaded(RIGIMG[k + '-' + p]));
function drawRig(name, w, h, moving) {
  const m = RIG.meta[name], k = h / m.h, ox = -w / 2, oy = -h;
  const p = K.walk;
  const g = clamp(Math.hypot(K.mvx, K.mvy) / 260, 0, 1);
  const stride = moving ? 1.6 + 2.4 * g : 0, lift = moving ? 2.4 + 3.2 * g : 0;
  const legs = [[RIGIMG[name + '-legA'], p], [RIGIMG[name + '-legB'], p + Math.PI]];
  for (const [im, ph] of legs) {
    ctx.drawImage(im, ox + Math.sin(ph) * stride * k, oy - Math.max(0, Math.sin(ph)) * lift * k, w, h);
  }
  const [px, py] = m.pivot, dir = name === 'side' ? 1 : -1;
  ctx.save();
  ctx.translate(ox + px * k, oy + py * k);
  ctx.rotate(reduceMotion.matches ? 0 : Math.sin(K.wag) * K.wagAmp * dir);
  ctx.translate(-(ox + px * k), -(oy + py * k));
  ctx.drawImage(RIGIMG[name + '-tail'], ox, oy, w, h);
  ctx.restore();
  ctx.drawImage(RIGIMG[name + '-body'], ox, oy, w, h);
}

let kBox = { x: 0, y: 0, w: 0, h: 0 };
function sizeOf(k) { return k.startsWith('main') ? 1.1 : k.startsWith('lying') ? .66 : 1; }
function drawOne(k, h, moving, alpha) {
  const isRig = usesRig(k);
  const im = isRig ? RIGIMG[k + '-body'] : IMG[k];
  if (!loaded(im)) return;
  const w = h * im.naturalWidth / im.naturalHeight;
  ctx.globalAlpha = alpha;
  if (isRig) drawRig(k, w, h, moving && !reduceMotion.matches);
  else ctx.drawImage(im, -w / 2, -h, w, h);
  window.Meadow.dress?.(ctx, k, w, h); // clothes from the mall (js/home.js)
  ctx.globalAlpha = 1;
}

function drawShadow(w, h, lift, settled) {
  ctx.save();
  ctx.translate(K.x, K.y + h * .008);
  const rise = clamp(lift / (h * .17), 0, 1);
  ctx.scale(w * (settled ? .46 : .33) * (1 - rise * .2), h * (settled ? .1 : .065));
  const shade = ctx.createRadialGradient(0, 0, .12, 0, 0, 1);
  shade.addColorStop(0, `rgba(9,45,79,${(settled ? .23 : .19) * (1 - rise * .6)})`);
  shade.addColorStop(1, 'rgba(9,45,79,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function drawK(t, drawDt) {
  const key = spriteKey();
  const im = usesRig(key) ? RIGIMG[key + '-body'] : IMG[key];
  if (!loaded(im)) return;
  const st = K.state, sc = scaleAt(K.y);
  const h = baseH() * sc * sizeOf(key), soft = reduceMotion.matches;
  const w = h * im.naturalWidth / im.naturalHeight;
  const spd = Math.hypot(K.mvx, K.mvy), moving = spd > 8;
  const gait = clamp(spd / 260, 0, 1), sw = Math.abs(Math.sin(K.walk));
  const settled = key.startsWith('lying');
  const hop = moving && !soft ? sw * h * (.022 + .055 * gait) : 0;
  const jump = soft ? 0 : 4 * K.jump * (1 - K.jump) * h * .14;
  const breath = Math.sin(t * (settled ? 1.65 : 2.4)) * (settled ? .027 : .014);
  const land = (moving ? Math.pow(1 - sw, 6) * (.012 + .036 * gait) : 0) + K.landing ** 2 * .075;
  const flex = soft ? 0 : K.pop * .07 + land;
  let sx = 1 + flex - breath * .5, sy = 1 - flex + breath, rot = 0;
  if (moving) rot = Math.sign(K.mvx) * .06 * gait + Math.sin(K.walk) * .02 * (.5 + gait);
  else if (st === 'idle') rot = Math.sin(t * .8) * .012;
  if (st === 'sniffG') rot = K.dir * (.1 + Math.sin(t * 9) * .025);
  if (st === 'bow') rot = K.dir * .2;
  if (st === 'shake') { sx += Math.sin(t * 45) * .07; rot = Math.sin(t * 45) * .07; }
  if (soft) { sx = sy = 1; rot = 0; }
  drawShadow(w, h, jump + hop, settled);
  ctx.save();
  // bow pivots on the back feet so the chest drops; everything else on the middle of the feet
  const pivotX = st === 'bow' && !soft ? -K.dir * w * .28 : 0;
  const plantedY = K.y + h * .04 - hop - jump;
  ctx.translate(K.x + pivotX, plantedY);
  ctx.rotate(rot);
  ctx.translate(-pivotX, 0);
  const tilt = soft ? 0 : K.reaction?.tilt ?? K.tilt;
  ctx.translate(0, -h * .4); ctx.rotate(tilt); ctx.translate(0, h * .4);
  ctx.scale(sx, sy);
  if (key !== K.lastKey) { K.prevKey = K.lastKey; K.lastKey = key; K.fadeT = .12; }
  K.fadeT = soft ? 0 : Math.max(0, (K.fadeT || 0) - drawDt);
  drawOne(key, h, moving, 1);
  if (K.fadeT > 0 && K.prevKey) drawOne(K.prevKey, h * sizeOf(K.prevKey) / sizeOf(key), moving, K.fadeT / .12);
  ctx.restore();
  kBox = { x: K.x - w * sx / 2, y: plantedY - h * sy, w: w * sx, h: h * sy };

  if (K.bubble) {
    const b = IMG[K.bubble.name], a = soft ? 1 : clamp(Math.min(K.bubble.t, K.bubble.max - K.bubble.t) * 5, 0, 1);
    if (b.complete && b.naturalWidth) {
      const r = clamp(h * .3, 28, 52);
      const bx = clamp(K.x + w * .32, r + 4, W - r - 4), by = K.y - h - r * .5;
      ctx.globalAlpha = a;
      ctx.fillStyle = MILK; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(K.x + w * .2, K.y - h * .9, 3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(K.x + w * .26, K.y - h * 1.0, 5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); ctx.stroke();
      const bw = r * 1.7, bh = bw * b.naturalHeight / b.naturalWidth;
      ctx.save(); ctx.beginPath(); ctx.arc(bx, by, r - 1.5, 0, TAU); ctx.clip();
      ctx.drawImage(b, bx - bw / 2, by - bh / 2 + r * .05, bw, bh); ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
}

function popHearts(n) {
  const soft = reduceMotion.matches;
  for (let i = 0; i < n; i++) hearts.push({ x: K.x + rand(-30, 30), y: K.y - baseH() * scaleAt(K.y) * .8, vx: soft ? 0 : rand(-20, 20), vy: soft ? 0 : rand(-70, -40), t: 0, s: rand(12, 18) });
}

/* ---------- idle economy: bones pile up while Korong lounges ---------- */
const UP = [
  { id: 'flowers', name: '꽃밭 넓히기', max: 5, base: 30, per: 2, desc: '꽃이 더 피어나요' },
  { id: 'friends', name: '나비 친구', max: 3, base: 50, per: 3, desc: '나비(밤엔 반딧불이)가 한 마리 더' },
  { id: 'ball', name: '공', max: 1, base: 80, per: 4, desc: '혼자 공을 굴리며 놀아요' },
  { id: 'house', name: '강아지집', max: 3, base: 150, per: 5, desc: '집 앞에서 낮잠, 자리 비운 동안 더 오래 모아요' },
  { id: 'bowl', name: '간식 그릇', max: 3, base: 220, per: 4, desc: '배고프면 스스로 먹고 기분을 챙겨요' },
];
const TREAT_COST = 2;
const upCost = (u, l) => Math.round(u.base * Math.pow(1.7, l));
const ID = { bones: 20, happy: 70, lv: {}, last: 0, bowlFull: true, bowlAt: 0, frac: 0 };
try { Object.assign(ID, JSON.parse(localStorage.getItem('korong-idle') || '{}')); } catch (e) {}
const lv = id => ID.lv[id] || 0;
/* Bones are a ledger: this device's lifetime earned/spent, plus what the account's other devices have left (LINK.others).
   Without login LINK.others stays 0 and the meadow lives on this device alone. js/link.js fills LINK in after a login. */
if (ID.earned === undefined) { ID.earned = ID.bones; ID.spent = 0; } // before the ledger: what was there counts as earned
const LINK = { others: 0, commit: () => {} };
function wallet() { ID.bones = ID.earned - ID.spent + LINK.others; return ID.bones; }
function earn(n) { ID.earned += n; wallet(); }
function spend(n) { ID.spent += n; wallet(); }
wallet();
function ratePerMin() { let r = 6; for (const u of UP) r += lv(u.id) * u.per; return r * (.5 + ID.happy / 100); }
// Another tab may have paid a reward into the stored wallet: take it before writing ours over it (core.mergeWallet).
let core = null;
function syncIdle() {
  if (!core) return;
  let stored; try { stored = JSON.parse(localStorage.getItem('korong-idle')); } catch (e) { return; }
  if (stored) { Object.assign(ID, core.mergeWallet(ID, stored)); wallet(); }
}
// Tabs take turns on the wallet: read latest, merge, write in one synchronous step inside a Web Lock (none: run straight).
// pagehide cannot wait for a lock, so it writes at once.
function walletTurn(fn, now) {
  if (now || !navigator.locks) return Promise.resolve(fn());
  return navigator.locks.request('kolong-wallet', fn).catch(() => null);
}
function writeIdle() { ID.last = Date.now(); try { Object.assign(ID, core.saveWallet(localStorage, ID)); wallet(); } catch (e) {} LINK.commit(false); }
function saveIdle(e) {
  if (!core) { import('./core.js').then(() => saveIdle()); return; } // never write without merging the stored wallet
  walletTurn(writeIdle, e?.type === 'pagehide');
}
function addHappy(n) { ID.happy = clamp(ID.happy + n, 0, 100); }

function fmtDur(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
  return h ? `${h}시간 ${m}분` : `${Math.max(1, m)}분`;
}
let toastT = 0, toastHideT = 0;
function toast(msg, secs) {
  const el = $('toast'); el.textContent = msg; el.hidden = false; el.style.opacity = 1;
  clearTimeout(toastT); clearTimeout(toastHideT);
  toastT = setTimeout(() => {
    el.style.opacity = 0;
    toastHideT = setTimeout(() => el.hidden = true, reduceMotion.matches ? 0 : 600);
  }, (secs || 3) * 1000);
}

function applyOffline() {
  if (!ID.last) { ID.last = Date.now(); return; }
  const away = (Date.now() - ID.last) / 1000;
  if (away < 60) return;
  const cap = (4 + 2 * lv('house')) * 3600, e = Math.min(away, cap);
  const gain = Math.floor(e / 60 * ratePerMin() * .5 * (1 + .25 * lv('house')));
  ID.happy = Math.max(30, ID.happy - e / 90);
  const bowlEvery = (10 - 2 * lv('bowl')) * 60000;
  if (lv('bowl') && Date.now() - ID.bowlAt > bowlEvery) ID.bowlFull = true;
  earn(gain); saveIdle(); hudIdle(true);
  if (gain > 0) toast(`${fmtDur(away)} 동안 코롱이가 혼자 놀면서 뼈다귀 ${gain}개를 모았어요`, 6);
}

let hudT = 0;
function hudIdle(force) {
  hudT -= 1;
  if (!force && hudT > 0) return; hudT = 8;
  $('count').textContent = `뼈다귀 ${Math.floor(ID.bones)} · +${ratePerMin().toFixed(1)}/분`;
  $('happyBar').style.width = Math.round(ID.happy) + '%';
  $('happyNum').textContent = Math.round(ID.happy);
  if (!$('shop').hidden) renderShop();
}

let saveT = 0;
function stepIdle(dt) {
  ID.frac += ratePerMin() / 60 * dt;
  if (ID.frac >= 1) { const n = Math.floor(ID.frac); earn(n); ID.frac -= n; }
  ID.happy = Math.max(0, ID.happy - dt / 90);
  if (lv('bowl') && !ID.bowlFull && Date.now() - ID.bowlAt > (10 - 2 * lv('bowl')) * 60000) ID.bowlFull = true;
  saveT += dt; if (saveT > 5) { saveT = 0; saveIdle(); }
  ID.last = Date.now();
  hudIdle();
}
/* bones from the other Korong apps: they leave notes in localStorage (same origin), the meadow collects them */
// The classic meadow, maps and decor scripts share bindings, so load the testable module with import().
const meadowCore = import('./core.js').then(m => core = m);
async function collectBones() {
  const { rewardReaction, applyRewards, prunePending } = await meadowCore;
  const got = await walletTurn(() => {
    // read both again (memory may be behind another tab); from here on it is synchronous
    let s; try { s = JSON.parse(localStorage.getItem('kolong-bones')) || {}; } catch (e) { return []; }
    if (!Array.isArray(s.pending) || !s.pending.length) return [];
    syncIdle();
    const r = applyRewards(ID, s);
    if (r.gained.length) {
      // one wallet write settles the bones and their ids; if it fails the queue stays and a later run pays
      try { localStorage.setItem('korong-idle', JSON.stringify({ ...r.wallet, last: Date.now() })); } catch (e) { return []; }
      Object.assign(ID, r.wallet); wallet();
    }
    // prune the latest ledger, not the snapshot: ids another tab queued meanwhile stay pending
    let latest; try { latest = JSON.parse(localStorage.getItem('kolong-bones')) || {}; } catch (e) { latest = s; }
    try { localStorage.setItem('kolong-bones', JSON.stringify(prunePending(latest, Object.keys(ID.paid || {})))); } catch (e) {}
    return r.gained;
  });
  if (!got || !got.length) return;
  const n = got.reduce((a, x) => a + (+x.n || 0), 0);
  addHappy(Math.min(15, got.length * 3)); mapsNoteRewards(got); saveIdle(); hudIdle(true);
  const why = [...new Set(got.map(r => String(r.why || '').replace(/ \d+분$/, '')))].slice(0, 3).join(' · ');
  const gifts = new Set(got.map(r => rewardReaction(r.id)).filter(Boolean));
  if (gifts.size) reactions.push(...gifts);
  else reactions.push({ pose: 'main-hearts', face: 'love', line: '선물 받아서 기분 좋아', hearts: 2 });
  toast(`선물 도착! 뼈다귀 +${n}${why ? ` (${why})` : ''}`, 5);
}
// after the "while you were away" message, if there was one
const collectSoon = () => setTimeout(collectBones, $('toast').hidden ? 400 : 6200);
addEventListener('storage', e => {
  if (e.key === 'kolong-bones') collectBones();
  else if (e.key === 'korong-idle') { syncIdle(); hudIdle(true); }
});
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    saveIdle();
  } else if (started) {
    refit();
    greet(hiddenAt);
    hiddenAt = 0;
    applyOffline();
    collectSoon();
  }
});
addEventListener('pagehide', saveIdle);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});

/* shop */
function renderShop() {
  $('shopStats').textContent = `뼈다귀 ${Math.floor(ID.bones)}개 · 지금 분당 +${ratePerMin().toFixed(1)} · 오늘 쓰담 ${S.pets}번, 간식 ${S.treats}번`;
  const list = $('shopList'); list.replaceChildren();
  for (const u of UP) {
    const l = lv(u.id), maxed = l >= u.max, c = upCost(u, l);
    const row = document.createElement('div'); row.className = 'row';
    const info = document.createElement('div');
    info.innerHTML = `<b></b> <span class="lv"></span><small></small>`;
    info.querySelector('b').textContent = u.name;
    info.querySelector('.lv').textContent = u.max > 1 ? `Lv ${l}/${u.max}` : (l ? '있음' : '');
    info.querySelector('small').textContent = `${u.desc} · 분당 +${u.per}`;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'buy'; btn.id = 'buy-' + u.id;
    btn.textContent = maxed ? '최고 레벨' : `뼈다귀 ${c}`;
    btn.disabled = maxed || ID.bones < c;
    btn.addEventListener('click', () => buy(u));
    row.append(info, btn); list.append(row);
  }
}
function buy(u) {
  const l = lv(u.id), c = upCost(u, l);
  if (l >= u.max || ID.bones < c) return;
  ID.lv[u.id] = l + 1; spend(c); saveIdle(); LINK.commit(true); // purchases reach the other devices right away
  if (u.id === 'flowers') makeScenery();
  if (u.id === 'friends') makeBugs();
  if (u.id === 'ball' && !BALL.on) placeBall();
  if (u.id === 'bowl') { ID.bowlFull = true; }
  addHappy(10); popHearts(4); bubble('love', 2.2); K.pop = 1;
  toast(`${u.name}${u.max > 1 ? ' Lv ' + (l + 1) : ''} 완료!`, 2.5);
  hudIdle(true); renderShop();
}
$('shopBtn').addEventListener('click', () => { renderShop(); $('shop').hidden = false; $('shopClose').focus(); });
$('shopClose').addEventListener('click', () => { $('shop').hidden = true; $('shopBtn').focus(); });
$('shop').addEventListener('click', e => { if (e.target.id === 'shop') { $('shop').hidden = true; } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('shop').hidden) { $('shop').hidden = true; $('shopBtn').focus(); } });

/* props on the meadow */
const HOUSE = () => ({ x: W * .14, y: minY() + 6 });
const BOWL = () => ({ x: W * .86, y: lerp(minY(), maxY(), .3) });
const BALL = { on: false, x: 0, y: 0, vx: 0, vy: 0, spin: 0 };
function placeBall() { BALL.on = true; BALL.x = W * .62; BALL.y = lerp(minY(), maxY(), .7); }
function kickBall() {
  const a = Math.random() * TAU;
  BALL.vx = Math.cos(a) * rand(220, 380); BALL.vy = Math.sin(a) * rand(80, 160);
  K.pop = .6;
}
function stepBall(dt) {
  if (!BALL.on) return;
  BALL.x += BALL.vx * dt; BALL.y += BALL.vy * dt; BALL.spin += BALL.vx * dt * .05;
  const f = Math.pow(.25, dt); BALL.vx *= f; BALL.vy *= f;
  if (BALL.x < W * .05 || BALL.x > W * .95) { BALL.vx *= -1; BALL.x = clamp(BALL.x, W * .05, W * .95); }
  if (BALL.y < minY() || BALL.y > maxY()) { BALL.vy *= -1; BALL.y = clamp(BALL.y, minY(), maxY()); }
}

function drawHouse() {
  const { x, y } = HOUSE(), s = baseH() * scaleAt(y) * 1.05, lvH = lv('house');
  ctx.lineJoin = 'round'; ctx.strokeStyle = NAVY; ctx.lineWidth = 2.2;
  ctx.fillStyle = '#f6efe2';
  ctx.beginPath(); ctx.rect(x - s * .55, y - s * .72, s * 1.1, s * .72); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ['#9cc7ea', '#9cc7ea', '#f49ab0', '#ffd25e'][lvH];
  ctx.beginPath(); ctx.moveTo(x - s * .7, y - s * .68); ctx.lineTo(x, y - s * 1.18); ctx.lineTo(x + s * .7, y - s * .68); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2c4a6a';
  ctx.beginPath(); ctx.moveTo(x - s * .2, y); ctx.lineTo(x - s * .2, y - s * .3); ctx.arc(x, y - s * .3, s * .2, Math.PI, 0); ctx.lineTo(x + s * .2, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = MILK; ctx.beginPath(); ctx.rect(x - s * .2, y - s * .66, s * .4, s * .14); ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = NAVY; ctx.font = `700 ${Math.round(s * .12)}px 'Pretendard Variable', Pretendard, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('코롱', x, y - s * .59); ctx.textBaseline = 'alphabetic';
}
function drawBowl() {
  const { x, y } = BOWL(), s = 26 * scaleAt(y);
  ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
  if (ID.bowlFull) { drawBone(x - s * .3, y - s * .7, s * .8, 901); drawBone(x + s * .35, y - s * .8, s * .75, 902); }
  ctx.fillStyle = '#f49ab0';
  ctx.beginPath(); ctx.moveTo(x - s, y - s * .5); ctx.quadraticCurveTo(x - s * .9, y + s * .15, x, y + s * .15); ctx.quadraticCurveTo(x + s * .9, y + s * .15, x + s, y - s * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = MILK; ctx.beginPath(); ctx.ellipse(x, y - s * .5, s, s * .22, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (ID.bowlFull) { drawBone(x, y - s * .62, s * .7, 903); }
}
function drawBall() {
  const r = 9 * scaleAt(BALL.y) + 2, x = BALL.x, y = BALL.y - r;
  ctx.fillStyle = 'rgba(9,45,79,.08)'; ctx.beginPath(); ctx.ellipse(x, BALL.y, r, r * .3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd25e'; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e46f8f'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x, y, r * .62, BALL.spin, BALL.spin + Math.PI * .9); ctx.stroke();
}
function propThings() {
  const out = [];
  if (lv('house')) { const h = HOUSE(); out.push({ y: h.y, d: drawHouse }); }
  if (lv('bowl')) { const b = BOWL(); out.push({ y: b.y, d: drawBowl }); }
  if (BALL.on) out.push({ y: BALL.y, d: drawBall });
  return out;
}

/* ---------- input ---------- */
function hitK(x, y) { const b = kBox; return x > b.x + b.w * .1 && x < b.x + b.w * .9 && y > b.y + b.h * .05 && y < b.y + b.h; }
// click, not pointerdown: the page scrolls, and a drag that starts on the meadow must not spend bones
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  hideHint();
  if (hitK(x, y)) {
    S.pets++; save(); K.pop = 1; addHappy(2); hudIdle(true);
    if (K.state === 'sleep' || K.state === 'lie' && Math.random() < .3) {
      bubble(K.state === 'sleep' ? 'pout' : 'sulky', 2.2); setState('grumpy', 2.4);
      return;
    }
    popHearts(2); if (!reduceMotion.matches) K.jump = 1;
    bubble(S.pets % 10 === 0 ? 'love' : pick(['love', 'love', 'default', 'curious']), 1.6);
    const [pose, line] = PET_FACES[(S.pets - 1) % PET_FACES.length] || PET_FACES[0];
    K.mvx = K.mvy = 0; setState('pet', 1.8, pose);
    $('status').textContent = line;
    return;
  }
  if (y > horizon() + 20 && treats.length < 3) {
    if (ID.bones < TREAT_COST) { bubble('pout', 1.6); toast('뼈다귀가 모자라요. 간식 캐치로 모아 보세요', 3); return; }
    spend(TREAT_COST); hudIdle(true);
    treats.push({ x: clamp(x, W * .06, W * .94), y: clamp(y, minY(), maxY()), id: nextId++, drop: 1 });
    if (K.state !== 'eat' && K.state !== 'toTreat' && K.state !== 'sleep') decide();
    if (K.state === 'sleep' && Math.random() < .5) { setState('idle', .3); bubble('surprised', 1.2); }
  }
});
cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.at = K.clock || 0; });
let hintHidden = false;
function hideHint() { if (!hintHidden) { hintHidden = true; setTimeout(() => $('hint').style.opacity = 0, 2500); } }

/* ---------- loop ---------- */
function step(dt) {
  clock += dt;
  if (!reduceMotion.matches) updateBugs(dt, clock);
  updateK(dt);
  stepIdle(dt);
  stepBall(dt);
  for (const h of hearts) { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; }
  hearts = hearts.filter(h => h.t < 1.3);
  for (const z of zz) {
    z.t += dt;
    if (!reduceMotion.matches) { z.y -= 18 * dt; z.x += Math.sin(z.t * 3) * 10 * dt; }
  }
  zz = zz.filter(z => z.t < 2.2);
  for (const tr of treats) tr.drop = Math.max(0, tr.drop - dt * 3);
}
let last = performance.now(), clock = 0, started = false;
function frame(now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); // every frame: a restored or reset context must not shrink the scene
  const drawDt = Math.min(.5, Math.max(0, (now - last) / 1000)); last = now;
  let rem = drawDt;
  const soft = reduceMotion.matches;
  if (!soft) { boilT += rem; if (boilT > .16) { boil++; boilT = 0; } }
  if (!started) {
    started = true; K.x = W * .5; K.y = lerp(minY(), maxY(), .55);
    makeBugs(); if (lv('ball')) placeBall();
    const greeted = greet(ID.last);
    applyOffline(); hudIdle(true); if (!greeted) decide(); collectSoon();
  }
  while (rem > 0) { const dt = Math.min(rem, .04); rem -= dt; step(dt); }
  if (scrollY > H) { requestAnimationFrame(frame); return; } // scrolled past: Korong lives on, nothing is drawn

  const date = new Date();
  const sceneTime = soft ? 0 : clock;
  const { grass, night } = drawSky(sceneTime, date);
  drawLand(grass, night);
  // depth-sorted things standing on the meadow
  const things = flowers.map(f => ({ y: f.y, d: () => drawFlower(f, sceneTime) }))
    .concat(treats.map(tr => ({ y: tr.y, d: () => drawBone(tr.x, tr.y - 8 - (soft ? 0 : tr.drop * 40), lerp(22, 34, depth(tr.y)), tr.id) })))
    .concat(propThings()).concat(MAP.props ? MAP.props() : []).concat(typeof decorThings === 'function' ? decorThings() : [])
    .concat([{ y: K.y, d: () => drawK(clock, drawDt) }]);
  things.sort((a, b) => a.y - b.y).forEach(o => o.d());
  drawBugs(sceneTime, night);
  if (MAP.air && !soft) MAP.air(clock, night);
  for (const h of hearts) drawHeart(h.x, h.y, h.s, clamp(1 - h.t / 1.3, 0, 1));
  ctx.font = "700 20px 'Pretendard Variable', Pretendard, sans-serif"; ctx.textAlign = 'center';
  for (const z of zz) { ctx.globalAlpha = clamp(1 - z.t / 2.2, 0, 1); ctx.fillStyle = night > .4 ? '#fffbe6' : NAVY; ctx.fillText('z', z.x, z.y); }
  ctx.globalAlpha = 1;
  if (night > .4) { ctx.fillStyle = 'rgba(16,26,60,.22)'; ctx.fillRect(0, horizon(), W, H); }
  requestAnimationFrame(frame);
}
/* ---------- minigame ---------- */
let frameEl = null;
$('playBtn').addEventListener('click', () => {
  const layer = $('gameLayer');
  frameEl = document.createElement('iframe');
  frameEl.src = 'catch.html'; frameEl.title = '간식 캐치';
  layer.replaceChildren(frameEl); layer.hidden = false;
  frameEl.focus();
});
addEventListener('message', e => {
  if (!frameEl || e.source !== frameEl.contentWindow || !e.data || e.data.korong !== 'home') return;
  $('gameLayer').hidden = true; $('gameLayer').replaceChildren(); frameEl = null;
  const sc = +e.data.score || 0;
  if (sc > 0) {
    earn(sc); addHappy(10); saveIdle(); hudIdle(true); toast(`간식 캐치 ${sc}점! 뼈다귀 +${sc}`, 3);
    K.sleepy = 0; K.mvx = K.mvy = 0; K.pop = 1;
    popHearts(sc >= 100 ? 6 : 3);
    bubble(sc >= 100 ? 'love' : sc >= 50 ? 'default' : 'tired', 2.6);
    const pose = sc >= 100 ? 'main-hearts' : sc >= 50 ? 'main' : null;
    setState('pet', 2.6, pose);
    $('status').textContent = sc >= 100 ? '간식 실컷 먹고 와서 행복' : '간식 먹고 돌아옴';
  }
  $('playBtn').focus();
});

new ResizeObserver(resize).observe(cv);
resize();
requestAnimationFrame(frame);

/* ---------- for js/link.js (the optional login link) ---------- */
window.Meadow = {
  ID, LINK, toast, save: saveIdle,
  collect: collectBones,
  // the grass colour now, so the page below can be the same land
  look() { const d = new Date(), [, , grass, night] = MAP.sky(d.getHours() + d.getMinutes() / 60); return { grass, night: night > .4 }; },
  // levelsChanged: upgrades came from another device, so the meadow is rebuilt (flowers, butterflies, ball)
  refresh(levelsChanged) { wallet(); if (levelsChanged) { makeScenery(); makeBugs(); if (lv('ball') && !BALL.on) placeBall(); } hudIdle(true); if (!$('shop').hidden) renderShop(); },
};
