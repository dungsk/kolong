// Maps: the same Korong in different places. Only scenery is drawn here, by code; Korong is always the original art.
// Plain script loaded after meadow.js (shares its globals: ctx, W, H, MAP, ID, ...). Each look overrides parts of MAP.
// Opening a map: with bones, or for free by doing things in the other apps (counted from the bones they send).
// "paid" marks maps that will also be openable by paying later (shown as 유료 예정 only; no payment exists yet).

const MAP_LIST = [
  { id: 'meadow', name: '평원', desc: '처음 놀던 풀밭' },
  { id: 'beach', name: '바닷가', desc: '모래사장, 파도, 갈매기, 조개', bones: 800 },
  { id: 'sakura', name: '벚꽃길', desc: '꽃잎이 흩날리는 분홍 길', goal: ['walkAll', 7, '산책 완주'], paid: true },
  { id: 'snow', name: '눈밭', desc: '소복한 눈, 동글동글 참새', goal: ['medMin', 60, '명상 누적', '분'], paid: true },
  { id: 'camp', name: '별빛 캠핑', desc: '언제나 밤, 모닥불과 반딧불', goal: ['diary', 30, '일기'], paid: true },
];
const BASE_MAP = { ...MAP };

/* ---------- small pens ---------- */
const pen = (fill, lw = 1.3) => { ctx.fillStyle = fill; ctx.strokeStyle = NAVY; ctx.lineWidth = lw; };
const jit = (id, k = 1) => (sr(id, boil) - .5) * k;

// particles that drift across the screen (petals, snow, sparks); one set per map
let drift = [], driftT = 0;
function driftStep(t, make, draw) {
  const dt = clamp(t - driftT, 0, .1); driftT = t;
  if (!drift.length) drift = Array.from({ length: make.n }, (_, i) => make.spawn(i, true));
  drift.forEach((p, i) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (make.gone(p)) drift[i] = make.spawn(i, false); draw(p, t); });
}

/* ---------- the looks ---------- */
const LOOK = {
  meadow: {},

  beach: {
    sky: h => { const s = skyFor(h); return [s[0], s[1], s[3] > .4 ? '#8e8a72' : '#f2e3bc', s[3]]; },
    hill: night => night > .4 ? '#36607c' : '#a9d9ea', // the sea
    land(hz, night, t) { // foam lines rolling in
      ctx.strokeStyle = night > .4 ? 'rgba(220,235,255,.5)' : '#fffdf8'; ctx.lineWidth = 2;
      for (let k = 0; k < 2; k++) { const y = hz - 8 + k * 9 + Math.sin(t * .8 + k * 2) * 2; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 18) ctx.lineTo(x, y + Math.sin(x * .05 + t * 1.5 + k) * 1.6); ctx.stroke(); }
    },
    tuft: () => null,
    palette: ['#f7c6c9', '#fffdf8', '#f6d48f', '#cfe3f5'],
    bloom(f) { // shells and starfish on the sand
      const s = lerp(6, 11, depth(f.y)); pen(f.c, 1.2);
      ctx.save(); ctx.translate(f.x, f.y - s * .4);
      if (f.id % 3) { ctx.beginPath(); ctx.moveTo(0, s * .6); ctx.arc(0, 0, s, Math.PI * 1.05, -Math.PI * .05); ctx.closePath(); ctx.fill(); ctx.stroke(); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, s * .6); ctx.lineTo(i * s * .35, -s * .75); ctx.stroke(); } }
      else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? s * .45 : s * 1.05; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    },
    bug(b, t) { // a gull high over the sea: two arcs flapping
      const y = H * .12 + (b.y - H * .45) * .6, f = Math.sin(t * 6 + b.ph) * 4; ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x - 11, y + f); ctx.quadraticCurveTo(b.x - 5, y - 6, b.x, y); ctx.quadraticCurveTo(b.x + 5, y - 6, b.x + 11, y + f); ctx.stroke();
    },
  },

  sakura: {
    sky: h => { const s = skyFor(h); return [s[0], s[1], s[3] > .4 ? '#8aa38a' : '#d9eec8', s[3]]; },
    hill: night => night > .4 ? '#7a6a86' : '#f6cfdc', // blossom on the far hill
    palette: ['#f7b6c8', '#fde3ea', '#fffdf8', '#f49ab0'],
    props: () => [W * .3, W * .74].map((x, i) => ({ y: horizon() + 26 + i * 4, d: () => drawBlossomTree(x, horizon() + 26 + i * 4, i) })),
    air: t => driftStep(t, {
      n: Math.round(W / 22),
      spawn: (i, first) => ({ x: rand(-20, W), y: first ? rand(0, H) : -10, vx: rand(10, 28), vy: rand(22, 40), a: rand(0, TAU), va: rand(-2, 2) }),
      gone: p => p.y > H + 10 || p.x > W + 20,
    }, p => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = '#f9c4d3'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.4, 0, 0, TAU); ctx.fill(); ctx.restore(); }),
  },

  snow: {
    sky: h => { const s = skyFor(h); return s[3] > .4 ? [s[0], s[1], '#b9c5dd', s[3]] : ['#c6d8ea', '#eef4fa', '#f6f9fd', s[3]]; },
    hill: night => night > .4 ? '#8796b5' : '#e2ebf5',
    tuft: () => 'rgba(110,140,180,.35)',
    palette: ['#ffffff'],
    bloom(f) { // little snow mounds
      const s = lerp(4, 9, depth(f.y)); pen('#ffffff', 1.1);
      ctx.beginPath(); ctx.ellipse(f.x, f.y - s * .3, s * 1.2, s * .55, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    },
    bug(b, t) { // a round sparrow hopping in the air
      const y = b.y - 20 + Math.abs(Math.sin(t * 3 + b.ph)) * -6, d = Math.sign(b.vx) || 1;
      pen('#c99a6b', 1.4); ctx.beginPath(); ctx.ellipse(b.x, y, 9, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
      pen('#f6efe2', 1); ctx.beginPath(); ctx.ellipse(b.x + d * 2, y + 2.5, 5, 3.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(b.x + d * 4, y - 2, 1.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f0b44c'; ctx.beginPath(); ctx.moveTo(b.x + d * 8.5, y - 1); ctx.lineTo(b.x + d * 12, y); ctx.lineTo(b.x + d * 8.5, y + 1.5); ctx.fill();
    },
    air: t => driftStep(t, {
      n: Math.round(W / 9),
      spawn: (i, first) => ({ x: rand(0, W), y: first ? rand(0, H) : -6, vx: rand(-6, 6), vy: rand(18, 42), a: rand(0, TAU), va: rand(1, 2), r: rand(1.2, 3) }),
      gone: p => p.y > H + 6,
    }, (p, tt) => { ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(p.x + Math.sin(tt + p.a) * 6, p.y, p.r, 0, TAU); ctx.fill(); }),
  },

  camp: {
    sky: () => skyFor(22), // always a starry night
    props: () => [
      { y: minY() + 4, d: () => drawTent(W * .8, minY() + 4) },
      { y: lerp(minY(), maxY(), .32), d: () => drawFire(W * .6, lerp(minY(), maxY(), .32)) },
    ],
    air: t => driftStep(t, { // sparks from the fire
      n: 14,
      spawn: () => ({ x: W * .6 + rand(-8, 8), y: lerp(minY(), maxY(), .32) - 20, vx: rand(-8, 8), vy: rand(-46, -26), a: 0, va: 1 }),
      gone: p => p.a > rand(1.2, 2.2),
    }, p => { ctx.globalAlpha = clamp(1 - p.a / 2, 0, 1); ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }),
  },
};

function drawBlossomTree(x, y, seed) {
  const s = baseH() * .9;
  pen('#9b7356', 2); ctx.beginPath(); ctx.moveTo(x - s * .05, y); ctx.lineTo(x - s * .03, y - s * .55); ctx.lineTo(x + s * .03, y - s * .55); ctx.lineTo(x + s * .06, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  pen('#f7c3d2', 1.6);
  for (const [dx, dy, r] of [[-.22, -.62, .2], [.2, -.64, .21], [0, -.8, .25], [-.1, -.55, .17], [.14, -.5, .16]]) {
    ctx.beginPath(); ctx.arc(x + dx * s + jit(seed * 7 + dx * 10, 1.5), y + dy * s, r * s, 0, TAU); ctx.fill(); ctx.stroke();
  }
}
function drawTent(x, y) {
  const s = baseH() * scaleAt(y) * 1.1;
  pen('#f2c46d', 2.2); ctx.beginPath(); ctx.moveTo(x - s * .62, y); ctx.lineTo(x, y - s * .85); ctx.lineTo(x + s * .62, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  pen('#3a4f72', 1.8); ctx.beginPath(); ctx.moveTo(x - s * .16, y); ctx.lineTo(x, y - s * .5); ctx.lineTo(x + s * .16, y); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function drawFire(x, y) {
  const s = baseH() * scaleAt(y) * .45, t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(255,200,110,.18)'; ctx.beginPath(); ctx.ellipse(x, y - s * .2, s * 2.2, s * 1.1, 0, 0, TAU); ctx.fill();
  pen('#8a5a3c', 2); for (const a of [-.35, .35]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.rect(-s * .6, -s * .08, s * 1.2, s * .16); ctx.fill(); ctx.stroke(); ctx.restore(); }
  for (const [c, k] of [['#f49a5a', 1], ['#ffd25e', .6]]) {
    const f = 1 + Math.sin(t * 9 + k * 3) * .08; pen(c, 1.6);
    ctx.beginPath(); ctx.moveTo(x - s * .4 * k, y - s * .05); ctx.quadraticCurveTo(x - s * .45 * k, y - s * .7 * k * f, x, y - s * 1.2 * k * f); ctx.quadraticCurveTo(x + s * .45 * k, y - s * .7 * k * f, x + s * .4 * k, y - s * .05); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

/* ---------- which maps are open ---------- */
ID.owned = ID.owned || [];
ID.map = ID.map || 'meadow';
// counts for the free openings, from the rewards the other apps send (bones.js ids: app:kind:date...)
if (!ID.stats) {
  ID.stats = { walkAll: 0, medMin: 0, diary: 0 };
  try { for (const id of (JSON.parse(localStorage.getItem('kolong-bones')) || {}).paid || []) noteStat(id, ''); } catch (e) {}
}
function noteStat(id, why) {
  if (id.startsWith('walk-all:')) ID.stats.walkAll++;
  else if (id.startsWith('diary:')) ID.stats.diary++;
  else if (id.startsWith('med:')) ID.stats.medMin += +((String(why).match(/(\d+)분/) || [])[1] || 0);
}
const progressOf = m => m.goal ? Math.min(ID.stats[m.goal[0]] || 0, m.goal[1]) : 0;
// 지금은 모든 지도를 열어 둔다 (사용자 결정 2026-12-05). false로 바꾸면 원래 잠금 조건으로 돌아간다.
const ALL_OPEN = true;
const earnedMap = m => m.id === 'meadow' || ID.owned.includes(m.id) || (m.goal && progressOf(m) >= m.goal[1]);
const isOpen = m => ALL_OPEN || earnedMap(m);
// called by collectBones() in meadow.js for each reward that arrives
function mapsNoteRewards(got) {
  const before = MAP_LIST.filter(earnedMap).length;
  for (const r of got) noteStat(r.id, r.why);
  const now = MAP_LIST.filter(m => earnedMap(m) && !ID.owned.includes(m.id) && m.id !== 'meadow');
  for (const m of now) ID.owned.push(m.id); // achievements become owned, so they reach the other devices too
  if (!ALL_OPEN && MAP_LIST.filter(earnedMap).length > before) setTimeout(() => toast(`새 지도가 열렸어요: ${now.map(m => m.name).join(', ')}`, 4), 5500);
}

function useMap(id) {
  ID.map = MAP_LIST.some(m => m.id === id) ? id : 'meadow';
  MAP = { ...BASE_MAP, ...LOOK[ID.map] }; drift = [];
  makeScenery(); makeBugs(); saveIdle();
}

/* ---------- the map sheet ---------- */
function renderMaps() {
  $('mapsStats').textContent = `뼈다귀 ${Math.floor(ID.bones)}개 · 산책 완주 ${ID.stats.walkAll}번 · 명상 ${ID.stats.medMin}분 · 일기 ${ID.stats.diary}편`;
  $('mapsList').replaceChildren(...MAP_LIST.map(m => {
    const row = document.createElement('div'); row.className = 'row';
    const info = document.createElement('div');
    info.innerHTML = '<b></b> <span class="lv"></span><small></small>';
    info.querySelector('b').textContent = m.name;
    info.querySelector('small').textContent = m.desc + (m.paid && !isOpen(m) ? ' · 바로 열기는 유료 예정' : '');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'buy'; btn.id = 'map-' + m.id;
    if (ID.map === m.id) { btn.textContent = '지금 여기'; btn.disabled = true; }
    else if (isOpen(m)) { btn.textContent = '가기'; btn.onclick = () => { useMap(m.id); $('maps').hidden = true; toast(`${m.name}에 왔어요`, 2); bubble('curious', 2); }; }
    else if (m.bones) {
      btn.textContent = `뼈다귀 ${m.bones}`; btn.disabled = ID.bones < m.bones;
      btn.onclick = () => {
        if (ID.bones < m.bones) return;
        spend(m.bones); ID.owned.push(m.id); saveIdle(); LINK.commit(true);
        useMap(m.id); $('maps').hidden = true; popHearts(4); toast(`${m.name}이(가) 열렸어요!`, 3); hudIdle(true);
      };
    } else { btn.textContent = `${m.goal[2]} ${progressOf(m)}/${m.goal[1]}${m.goal[3] || ''}`; btn.disabled = true; }
    info.querySelector('.lv').textContent = isOpen(m) ? '' : '잠김';
    row.append(info, btn); return row;
  }));
}
$('mapBtn').addEventListener('click', () => { renderMaps(); $('maps').hidden = false; $('mapsClose').focus(); });
$('mapsClose').addEventListener('click', () => { $('maps').hidden = true; $('mapBtn').focus(); });
$('maps').addEventListener('click', e => { if (e.target.id === 'maps') $('maps').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') $('maps').hidden = true; });

useMap(ID.map);
