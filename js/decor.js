// Decorating: buy small things (drawn by code, never Korong) and set them on the ground of each map.
// Plain script loaded after maps.js. Owned items travel with the login link (ID.owned 'd:<id>');
// where they stand is kept per map on this device (ID.place[map] = [{id, x, y}] as fractions of the screen).

const DECOR = [
  { id: 'pot', name: '꽃 화분', cost: 100, draw: (x, y, s) => { pen('#e59a6d', 2); ctx.beginPath(); ctx.moveTo(x - s * .16, y - s * .26); ctx.lineTo(x + s * .16, y - s * .26); ctx.lineTo(x + s * .12, y); ctx.lineTo(x - s * .12, y); ctx.closePath(); ctx.fill(); ctx.stroke(); for (const [dx, c] of [[-.08, '#f49ab0'], [.08, '#ffd25e'], [0, '#fffdf8']]) { ctx.strokeStyle = '#5c8a5a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + dx * s, y - s * .26); ctx.lineTo(x + dx * s * 1.4, y - s * .45); ctx.stroke(); pen(c, 1.2); ctx.beginPath(); ctx.arc(x + dx * s * 1.4, y - s * .48, s * .07, 0, TAU); ctx.fill(); ctx.stroke(); } } },
  { id: 'fence', name: '나무 울타리', cost: 120, draw: (x, y, s) => { pen('#f3e2c2', 1.8); for (let i = -2; i <= 2; i++) { const px = x + i * s * .2; ctx.beginPath(); ctx.moveTo(px - s * .06, y); ctx.lineTo(px - s * .06, y - s * .34); ctx.lineTo(px, y - s * .42); ctx.lineTo(px + s * .06, y - s * .34); ctx.lineTo(px + s * .06, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } for (const h of [.12, .26]) { ctx.beginPath(); ctx.rect(x - s * .48, y - s * h - s * .03, s * .96, s * .06); ctx.fill(); ctx.stroke(); } } },
  { id: 'lantern', name: '랜턴', cost: 180, draw: (x, y, s) => { const night = isNight() || ID.map === 'camp'; if (night) { ctx.fillStyle = 'rgba(255,214,120,.22)'; ctx.beginPath(); ctx.arc(x, y - s * .62, s * .4, 0, TAU); ctx.fill(); } ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * .5); ctx.stroke(); pen(night ? '#ffe08a' : '#fff6d8', 1.8); ctx.beginPath(); ctx.rect(x - s * .1, y - s * .72, s * .2, s * .22); ctx.fill(); ctx.stroke(); pen('#3a4f72', 1.6); ctx.beginPath(); ctx.moveTo(x - s * .13, y - s * .72); ctx.lineTo(x, y - s * .82); ctx.lineTo(x + s * .13, y - s * .72); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
  { id: 'bench', name: '벤치', cost: 200, draw: (x, y, s) => { pen('#c98f5e', 2); ctx.beginPath(); ctx.rect(x - s * .45, y - s * .3, s * .9, s * .08); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(x - s * .45, y - s * .5, s * .9, s * .1); ctx.fill(); ctx.stroke(); for (const dx of [-.38, .38]) { ctx.beginPath(); ctx.rect(x + dx * s - s * .03, y - s * .5, s * .06, s * .5); ctx.fill(); ctx.stroke(); } } },
  { id: 'tree', name: '동글 나무', cost: 250, draw: (x, y, s) => { pen('#9b7356', 2); ctx.beginPath(); ctx.rect(x - s * .06, y - s * .55, s * .12, s * .55); ctx.fill(); ctx.stroke(); pen(ID.map === 'snow' ? '#eef4fa' : '#9fd08f', 2); for (const [dx, dy, r] of [[0, -.95, .34], [-.24, -.7, .24], [.24, -.7, .24]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); ctx.stroke(); } } },
  { id: 'mailbox', name: '우체통', cost: 300, draw: (x, y, s) => { ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * .38); ctx.stroke(); pen('#e8615f', 2); ctx.beginPath(); ctx.moveTo(x - s * .16, y - s * .38); ctx.lineTo(x - s * .16, y - s * .58); ctx.arc(x, y - s * .58, s * .16, Math.PI, 0); ctx.lineTo(x + s * .16, y - s * .38); ctx.closePath(); ctx.fill(); ctx.stroke(); pen('#fffdf8', 1.2); ctx.beginPath(); ctx.rect(x - s * .1, y - s * .55, s * .2, s * .04); ctx.fill(); ctx.stroke(); } },
  { id: 'pond', name: '작은 연못', cost: 400, flat: true, draw: (x, y, s) => { pen('#a9d9ea', 2); ctx.beginPath(); ctx.ellipse(x, y - s * .06, s * .5, s * .16, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x - s * .1, y - s * .08, s * .18, s * .04, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); pen('#9fd08f', 1.3); ctx.beginPath(); ctx.ellipse(x + s * .22, y - s * .04, s * .09, s * .04, 0, 0, TAU); ctx.fill(); ctx.stroke(); } },
  { id: 'parasol', name: '파라솔', cost: 220, maps: ['beach'], draw: (x, y, s) => { ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * .9); ctx.stroke(); for (let i = 0; i < 4; i++) { pen(i % 2 ? '#fffdf8' : '#f49ab0', 1.8); const a0 = Math.PI + i * Math.PI / 4, a1 = a0 + Math.PI / 4; ctx.beginPath(); ctx.moveTo(x, y - s * .9); ctx.arc(x, y - s * .72, s * .5, a0, a1); ctx.closePath(); ctx.fill(); ctx.stroke(); } } },
  { id: 'castle', name: '모래성', cost: 250, maps: ['beach'], draw: (x, y, s) => { pen('#e8cf98', 1.8); ctx.beginPath(); ctx.rect(x - s * .3, y - s * .22, s * .6, s * .22); ctx.fill(); ctx.stroke(); for (const dx of [-.22, 0, .22]) { ctx.beginPath(); ctx.rect(x + dx * s - s * .08, y - s * (dx ? .38 : .48), s * .16, s * (dx ? .16 : .26)); ctx.fill(); ctx.stroke(); } pen('#f49ab0', 1.2); ctx.beginPath(); ctx.moveTo(x, y - s * .48); ctx.lineTo(x, y - s * .62); ctx.lineTo(x + s * .1, y - s * .58); ctx.lineTo(x, y - s * .55); ctx.fill(); ctx.stroke(); } },
  { id: 'snowman', name: '눈사람', cost: 250, maps: ['snow'], draw: (x, y, s) => { pen('#ffffff', 2); ctx.beginPath(); ctx.arc(x, y - s * .2, s * .2, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - s * .52, s * .14, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = NAVY; for (const dx of [-.05, .05]) { ctx.beginPath(); ctx.arc(x + dx * s, y - s * .55, s * .018, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f0a04c'; ctx.beginPath(); ctx.moveTo(x, y - s * .51); ctx.lineTo(x + s * .12, y - s * .49); ctx.lineTo(x, y - s * .47); ctx.fill(); pen('#e8615f', 1.4); ctx.beginPath(); ctx.rect(x - s * .13, y - s * .42, s * .26, s * .05); ctx.fill(); ctx.stroke(); } },
];
const MAX_EACH = 3; // copies of one thing on one map

ID.place = ID.place || {};
const owns = d => ID.owned.includes('d:' + d.id);
const fits = d => !d.maps || d.maps.includes(ID.map);
const placed = () => (ID.place[ID.map] = ID.place[ID.map] || []);

// depth-sorted with flowers, Korong and the house (meadow.js asks every frame)
function decorThings() {
  return placed().map(p => {
    const d = DECOR.find(x => x.id === p.id); if (!d) return null;
    const x = p.x * W, y = lerp(minY(), maxY(), p.y), s = baseH() * scaleAt(y) * 1.2;
    return { y: d.flat ? y - 40 : y, d: () => d.draw(x, y, s) };
  }).filter(Boolean);
}

/* ---------- placing: the next tap on the ground puts the thing there ---------- */
let placing = null;
cv.addEventListener('pointerdown', e => {
  if (!placing) return;
  e.stopImmediatePropagation(); e.preventDefault();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = clamp(((e.clientY - r.top) / r.height * H - minY()) / (maxY() - minY()), 0, 1);
  placed().push({ id: placing.id, x: clamp(x, .04, .96), y });
  toast(`${placing.name}을(를) 놓았어요`, 2); placing = null; $('placeBar').hidden = true; saveIdle();
}, true);
$('placeCancel').addEventListener('click', () => { placing = null; $('placeBar').hidden = true; });

/* ---------- the decorating sheet ---------- */
function renderDecor() {
  const m = MAP_LIST.find(x => x.id === ID.map);
  $('decorStats').textContent = `뼈다귀 ${Math.floor(ID.bones)}개 · 지금 꾸미는 곳: ${m ? m.name : ''}`;
  $('decorList').replaceChildren(...DECOR.filter(d => fits(d) || owns(d)).map(d => {
    const row = document.createElement('div'); row.className = 'row';
    const n = placed().filter(p => p.id === d.id).length;
    const info = document.createElement('div');
    info.innerHTML = '<b></b> <span class="lv"></span><small></small>';
    info.querySelector('b').textContent = d.name;
    info.querySelector('.lv').textContent = n ? `${n}개 놓음` : '';
    info.querySelector('small').textContent = d.maps ? `${d.maps.map(id => MAP_LIST.find(x => x.id === id).name).join('·')}에만` : '어느 지도든';
    const acts = document.createElement('div'); acts.className = 'acts';
    const btn = (label, fn, off) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'buy'; b.textContent = label; b.disabled = !!off; b.onclick = fn; acts.append(b); return b; };
    if (!owns(d)) btn(`뼈다귀 ${d.cost}`, () => {
      if (ID.bones < d.cost) return;
      spend(d.cost); ID.owned.push('d:' + d.id); saveIdle(); LINK.commit(true); hudIdle(true); popHearts(3); renderDecor();
    }, ID.bones < d.cost).id = 'decor-buy-' + d.id;
    else {
      btn('놓기', () => { placing = d; $('decor').hidden = true; $('placeBar').hidden = false; $('placeText').textContent = `${d.name}: 놓을 곳을 눌러 주세요`; }, !fits(d) || n >= MAX_EACH).id = 'decor-put-' + d.id;
      if (n) btn('치우기', () => { const l = placed(); l.splice(l.map(p => p.id).lastIndexOf(d.id), 1); saveIdle(); renderDecor(); });
    }
    row.append(info, acts); return row;
  }));
}
$('decorBtn').addEventListener('click', () => { renderDecor(); $('decor').hidden = false; $('decorClose').focus(); });
$('decorClose').addEventListener('click', () => { $('decor').hidden = true; $('decorBtn').focus(); });
$('decor').addEventListener('click', e => { if (e.target.id === 'decor') $('decor').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') { $('decor').hidden = true; placing = null; $('placeBar').hidden = true; } });
