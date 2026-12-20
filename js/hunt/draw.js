// 코롱이 사냥터, the drawings: monsters, hats, the bone and the places. Same navy pen and shiny eyes as the friends (tools/friends.mjs).
// Everything stands with its feet at 0,0 and is drawn in world units. The comics (toon.js) use the same monsters.
export const INK = '#14294a', FONT = "'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif";
const pen = (g, w = 3.2, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const shape = (g, d, fill, w = 3.2) => { const p = typeof d === 'string' ? path(d) : d; if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(p); } };
const made = new Map(), path = d => { let p = made.get(d); if (!p) made.set(d, p = new Path2D(d)); return p; };
const disc = (g, x, y, rx, ry, fill, w = 3.2) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (w) pen(g, w); };
const slab = (g, x, y, w, h, r, fill, lw = 3.2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) pen(g, lw); };
const line = (g, pts, w = 3, c = INK) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); pen(g, w, c); };
export const word = (g, s, x, y, size, fill = INK, edge = '', max = 999) => { g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineWidth = size * .24; g.strokeStyle = edge; g.strokeText(s, x, y, max); } g.fillStyle = fill; g.fillText(s, x, y, max); };

// mood: '' plain, 'hurt', 'mad', 'sly'
function face(g, x, y, d, mood, s = 1) {
  for (const k of [-1, 1]) {
    const X = x + k * d;
    if (mood === 'hurt') line(g, [[X + k * 5 * s, y - 5 * s], [X - k * 5 * s, y], [X + k * 5 * s, y + 5 * s]], 3 * s);
    else { disc(g, X, y, 4.6 * s, 6.4 * s, INK, 0); disc(g, X - 1.5 * s, y - 2.6 * s, 1.8 * s, 2.1 * s, '#fff', 0); }
    if (mood === 'mad') line(g, [[X + k * 8 * s, y - 12 * s], [X - k * 5 * s, y - 7 * s]], 3.2 * s);
    if (mood === 'sly') { g.fillStyle = INK; g.fillRect(X - 7 * s, y - 8 * s, 14 * s, 5 * s); }
    for (const i of [-4, 0, 4]) line(g, [[X + k * 9 * s + i * s + s, y + 9 * s], [X + k * 9 * s + i * s - s, y + 14 * s]], 1.8 * s, '#ff8fa8');
  }
  g.beginPath(); if (mood === 'hurt') g.ellipse(x, y + 13 * s, 4 * s, 5 * s, 0, 0, 7); else if (mood === 'mad') { g.moveTo(x - 7 * s, y + 14 * s); g.quadraticCurveTo(x, y + 7 * s, x + 7 * s, y + 14 * s); } else { g.moveTo(x - 6 * s, y + 10 * s); g.quadraticCurveTo(x, y + 16 * s, x + 6 * s, y + 10 * s); } pen(g, 2.8 * s);
}
const feet = (g, d, t, fill = INK) => { for (const k of [-1, 1]) disc(g, k * d, -4 - Math.max(0, Math.sin(t * 9 + k * 1.6)) * 4, 8, 5, fill, 2.6); };

const DRAW = {
  alarm(g, t, m) {
    const r = m === 'hurt' ? 0 : Math.sin(t * 40) * (Math.sin(t * 3) > .3 ? .09 : 0); g.save(); g.rotate(r); line(g, [[-13, -8], [-18, 0]], 5); line(g, [[13, -8], [18, 0]], 5);
    for (const k of [-1, 1]) { g.save(); g.translate(k * 14, -44); g.rotate(k * .6); g.beginPath(); g.arc(0, 0, 9, Math.PI, 0); g.closePath(); g.fillStyle = '#ffd54a'; g.fill(); pen(g); g.restore(); } line(g, [[0, -46], [0, -53]], 4);
    disc(g, 0, -24, 21, 21, '#f2604c'); disc(g, 0, -24, 15.5, 15.5, '#fffdf3', 2.4); g.restore(); face(g, 0, -27, 6.5, m || 'mad', .74);
  },
  monday(g, t, m) {
    feet(g, 13, t, '#fff'); slab(g, -25, -54, 50, 48, 7, '#fffdf3'); g.save(); g.beginPath(); g.roundRect(-25, -54, 50, 48, 7); g.clip(); g.fillStyle = '#4b6fd0'; g.fillRect(-26, -55, 52, 19); g.restore(); slab(g, -25, -54, 50, 48, 7, ''); line(g, [[-25, -36], [25, -36]]);
    for (const x of [-13, 13]) line(g, [[x, -60], [x, -50]], 5, '#8d99b5'); word(g, '월', 0, -45, 14, '#fff'); face(g, 0, -25, 9, m || 'sly', .86);
  },
  bus(g, t, m, dir = 1) {
    const b = Math.sin(t * 22) * 1.3; g.save(); g.translate(0, b); slab(g, -46, -58, 92, 48, 12, '#3aa36b'); g.fillStyle = '#d8f2fb'; for (const x of [-38, -17]) { g.beginPath(); g.roundRect(x, -50, 17, 16, 4); g.fill(); pen(g, 2.6); } slab(g, 5, -52, 36, 25, 7, '#d8f2fb', 2.6); face(g, 23, -42, 8, m, .7); slab(g, -40, -27, 34, 11, 3, '#fff6c8', 2.2); g.save(); g.translate(-23, -21); g.scale(dir < 0 ? -1 : 1, 1); word(g, '17분 뒤', 0, 0, 8.5); g.restore(); disc(g, 42, -18, 3.4, 3.4, '#ffe27a', 2); g.restore();
    for (const x of [-26, 26]) { disc(g, x, -9, 9, 9, '#2c3550'); disc(g, x, -9, 3, 3, '#c9d3ea', 0); }
  },
  paper(g, t, m) {
    const f = Math.sin(t * 14); for (const k of [-1, 1]) { g.save(); g.translate(k * 20, -32); g.scale(k, 1); g.rotate(f * .45); shape(g, 'M0 4 Q14 -20 26 -12 Q22 -3 26 4 Q16 4 14 10 Q6 8 0 8 Z', '#fff'); g.restore(); }
    g.save(); g.rotate(f * .04); shape(g, 'M-20 -52 H10 L21 -41 V-4 H-20 Z', '#fffdf3'); shape(g, 'M10 -52 V-41 H21 Z', '#cfdcf2', 2.6); slab(g, -15, -48, 18, 9, 1, '', 2); word(g, '결재', -6, -43, 6.5); for (const y of [-12, -7.5]) line(g, [[-13, y], [13, y]], 1.8, '#a9b6d1'); face(g, 0, -29, 7.5, m || 'mad', .74); g.restore();
  },
  unread(g, t, m) {
    feet(g, 12, t, '#ffe14d'); shape(g, 'M-28 -44 Q-28 -56 -16 -56 H16 Q28 -56 28 -44 V-20 Q28 -8 16 -8 H-2 L-14 2 L-12 -8 H-16 Q-28 -8 -28 -20 Z', '#ffe14d'); face(g, 0, -34, 10, m || 'sly', .86); word(g, '1', 37, -13, 15, '#e0a800', '#fff');
  },
  meeting(g, t, m) {
    for (const [x, c] of [[-27, '#ff9d55'], [27, '#8fd08a']]) { disc(g, x, -38, 12, 13, c); disc(g, x - 4, -40, 1.9, 2.6, INK, 0); disc(g, x + 4, -40, 1.9, 2.6, INK, 0); line(g, [[x - 3, -33], [x + 3, -33]], 2); } disc(g, 0, -46, 14, 15, '#c9b6f2'); face(g, 0, -47, 6, m || 'sly', .62);
    slab(g, -38, -30, 76, 14, 7, '#b97a4b'); for (const x of [-26, 26]) line(g, [[x, -16], [x + Math.sin(t * 8) * 4, -1]], 6); slab(g, -12, -38, 12, 9, 2, '#fff', 2.2); word(g, '회의', 0, -22.5, 9, '#fff');
  },
  card(g, t, m) {
    const jaw = (Math.sin(t * 7) + 1) * 4; feet(g, 18, t, '#26335e'); g.save(); g.translate(0, jaw * .4); slab(g, -32, -20, 64, 13, 5, '#35457e'); g.restore(); shape(g, 'M-28 -20 l7 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 Z', '#fff', 2.4); g.save(); g.translate(0, -jaw * .6); slab(g, -32, -46, 64, 27, 6, '#4a5fb0'); slab(g, -26, -27, 14, 6, 2, '#ffd54a', 2); word(g, '할부', 17, -24, 8, '#dfe7ff'); face(g, 0, -37, 11, m || 'mad', .78); g.restore();
  },
  box(g, t, m) {
    const o = Math.abs(Math.sin(t * 4)) * 5; feet(g, 16, t, '#8a5a34'); shape(g, `M-28 -42 L-36 ${-50 - o} L-8 ${-52 - o} L0 -42 Z`, '#e3b27c'); shape(g, `M28 -42 L36 ${-50 - o} L8 ${-52 - o} L0 -42 Z`, '#e3b27c'); slab(g, -28, -43, 56, 38, 3, '#cf9558'); g.fillStyle = '#fff3b8'; g.fillRect(-6, -42, 12, 11); face(g, 0, -24, 10, m, .86); slab(g, 11, -14, 14, 7, 1, '#fff', 1.6);
  },
  chicken(g, t, m) {
    const f = Math.sin(t * 10) * .35; for (const k of [-1, 1]) { g.save(); g.translate(k * 20, -28); g.scale(k, 1); g.rotate(-.5 + f); shape(g, 'M0 0 Q18 -16 26 -2 Q24 12 6 10 Z', '#e08a36'); g.restore(); } for (const x of [-8, 8]) { line(g, [[x, -10], [x * 1.3, 0]], 7); line(g, [[x, -10], [x * 1.3, -1]], 2.6, '#fff8e6'); }
    shape(g, 'M0 -56 C24 -56 27 -34 24 -22 C21 -6 -21 -6 -24 -22 C-27 -34 -24 -56 0 -56 Z', '#ef9e45'); shape(g, 'M0 -54 C22 -54 25 -34 22 -23 C20 -11 8 -10 0 -10 C5 -24 -5 -38 0 -54 Z', '#d9402c', 0); shape(g, 'M0 -56 C24 -56 27 -34 24 -22 C21 -6 -21 -6 -24 -22 C-27 -34 -24 -56 0 -56 Z', ''); g.fillStyle = '#fff3c0cc'; for (const [x, y] of [[-14, -46], [12, -49], [17, -20], [-17, -18], [2, -12]]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } face(g, 0, -34, 9, m || 'sly', .9);
  },
  // a hippo in a suit, the coffee never leaves his hand
  boss(g, t, m) {
    const b = Math.sin(t * 3) * 1.6, mad = m === 'mad'; for (const x of [-34, 34]) slab(g, x - 19, -20, 38, 20, 8, '#23283f', 4);
    shape(g, 'M-58 -18 C-74 -70 -56 -104 0 -104 C56 -104 74 -70 58 -18 C40 -8 -40 -8 -58 -18 Z', '#3c4a78', 4); shape(g, 'M-20 -102 L0 -62 L20 -102 Z', '#fff', 3); shape(g, 'M-6 -94 H6 L10 -50 L0 -38 L-10 -50 Z', '#d8402f', 3); line(g, [[0, -38], [0, -12]], 3);
    g.save(); g.translate(-64, -62 + b); g.rotate(.35); slab(g, -15, -12, 30, 48, 14, '#3c4a78', 4); g.restore(); g.save(); g.translate(62, -70 - b * 2); g.rotate(-.7); slab(g, -14, -10, 28, 44, 13, '#3c4a78', 4); g.restore(); slab(g, 66, -62 - b * 2, 24, 30, 4, '#fff', 3.4); slab(g, 63, -66 - b * 2, 30, 8, 3, '#8a5a34', 3); slab(g, 66, -52 - b * 2, 24, 11, 0, '#3aa36b', 0);
    g.translate(0, b); for (const k of [-1, 1]) { disc(g, k * 42, -166, 13, 12, '#8e9bc4', 4); disc(g, k * 42, -165, 6, 5, '#f2b4c0', 0); }
    shape(g, 'M0 -176 C44 -176 56 -150 54 -124 C72 -112 66 -82 0 -82 C-66 -82 -72 -112 -54 -124 C-56 -150 -44 -176 0 -176 Z', mad ? '#c98a9d' : '#9daad3', 4); shape(g, 'M0 -126 C48 -128 64 -112 60 -100 C54 -80 -54 -80 -60 -100 C-64 -112 -48 -128 0 -126 Z', mad ? '#dca4b0' : '#b9c4e6', 3.4);
    for (const k of [-1, 1]) { disc(g, k * 17, -115, 5, 4, INK, 0); slab(g, k * 22 - 6, -96, 12, 11, 2, '#fff', 2.6); } shape(g, 'M-30 -174 C-20 -190 8 -186 30 -172 C10 -178 -10 -178 -30 -174 Z', INK, 3); line(g, [[-38, -100], [38, -100]], 3);
    for (const k of [-1, 1]) { const X = k * 24; if (m === 'hurt') line(g, [[X - 8, -152], [X + 8, -138]], 4), line(g, [[X + 8, -152], [X - 8, -138]], 4); else { disc(g, X, -145, 6.5, 8.5, INK, 0); disc(g, X - 2, -148, 2.4, 2.8, '#fff', 0); } slab(g, X - 15, -157, 30, 24, 9, '', 3.4); if (mad) line(g, [[X + k * 17, -167], [X - k * 9, -158]], 5); } line(g, [[-9, -147], [9, -147]], 3.4);
    if (mad) for (const [x, y] of [[-66, -170], [68, -176]]) { disc(g, x, y - (t * 30) % 14, 8, 7, '#fff', 3); }
  },
};
/** One monster, feet at 0,0, looking right when dir is 1. */
export function mob(g, id, t = 0, mood = '', dir = 1) { g.save(); g.lineJoin = g.lineCap = 'round'; if (dir < 0 && id === 'bus') g.scale(-1, 1); DRAW[id](g, t, mood, dir); g.restore(); }

/* ---------- worn and held ---------- */
// 0,0 is the top of the head
const HAT = {
  alarm: g => { g.translate(0, 6); g.scale(.72, .72); DRAW.alarm(g, 0, ''); },
  monday: g => { slab(g, -27, -3, 54, 11, 4, '#fff'); word(g, '월요병', 0, 3, 9.5, '#d8402f'); shape(g, 'M26 2 l14 -7 l-2 8 l5 8 Z', '#fff', 2.6); },
  bus: g => { g.translate(0, 6); g.scale(.62, .56); DRAW.bus(g, 0, ''); },
  paper: g => { shape(g, 'M-19 5 L2 -36 L19 5 Q0 11 -19 5 Z', '#fffdf3'); word(g, '급함', 0, -5, 9, '#d8402f'); },
  unread: g => { g.translate(0, 4); g.scale(.6, .6); shape(g, 'M-28 -44 Q-28 -56 -16 -56 H16 Q28 -56 28 -44 V-20 Q28 -8 16 -8 H6 L0 6 L-6 -8 H-16 Q-28 -8 -28 -20 Z', '#ffe14d'); word(g, '1', 0, -31, 34); },
  meeting: g => { shape(g, 'M-28 6 Q-24 -22 0 -24 Q24 -22 28 6 Z', '#c9b6f2'); line(g, [[0, -24], [0, -36]], 3); disc(g, 0, 7, 6, 4, '#ffe27a', 2.4); },
  card: g => { shape(g, 'M-23 6 L-27 -20 L-12 -8 L0 -27 L12 -8 L27 -20 L23 6 Z', '#4a5fb0'); for (const [x, y] of [[-27, -21], [0, -28], [27, -21]]) disc(g, x, y, 4, 4, '#ffd54a', 2.4); word(g, '한도초과', 0, -1, 8.5, '#fff'); },
  box: g => { shape(g, 'M-26 6 L-29 -22 H29 L26 6 Z', '#cf9558'); shape(g, 'M-29 -22 L-40 -12 L-28 -6 Z', '#e3b27c'); shape(g, 'M29 -22 L40 -12 L28 -6 Z', '#e3b27c'); slab(g, -5, -22, 10, 28, 0, '#fff3b8', 2); },
  chicken: g => { g.rotate(.5); line(g, [[-14, 4], [-28, 8]], 8); line(g, [[-14, 4], [-27, 8]], 3.4, '#fff8e6'); shape(g, 'M-16 4 Q-10 -16 10 -14 Q26 -8 18 4 Q6 16 -16 4 Z', '#ef9e45'); },
  boss: g => { slab(g, -27, -4, 54, 9, 4, '#d8402f'); shape(g, 'M20 2 L34 0 L44 26 L34 36 L26 28 Z', '#d8402f'); disc(g, 24, 1, 6, 6, '#d8402f'); },
};
export function hat(g, id) { if (!HAT[id]) return; g.save(); g.lineJoin = g.lineCap = 'round'; HAT[id](g); g.restore(); }
/** The bone, held at its lower end, pointing up. It grows and changes colour as it gets stronger. */
export function bone(g, n, t = 0) {
  const k = 1 + Math.min(15, n) * .028, c = n < 3 ? '#fff8e6' : n < 6 ? '#ffe9a8' : n < 10 ? '#9fe3ff' : n < 13 ? '#d9b3ff' : '#ff9a8a'; g.save(); g.lineJoin = g.lineCap = 'round'; g.scale(k, k);
  if (n >= 6) { g.globalAlpha = .35 + Math.sin(t * 6) * .12; disc(g, 0, -30, 20 + n * .5, 34, c, 0); g.globalAlpha = 1; }
  shape(g, 'M-4 -3 L-4 -42 C-16 -42 -16 -58 -5 -56 C-4 -62 4 -62 5 -56 C16 -58 16 -42 4 -42 L4 -3 C14 -2 12 10 3 8 C2 12 -2 12 -3 8 C-12 10 -14 -2 -4 -3 Z', c, 3); if (n >= 13) for (const y of [-38, -28, -18]) shape(g, `M4 ${y} l9 4 l-9 5 Z`, '#fff', 2); g.restore();
}

/* ---------- places ---------- */
const PLACE = {
  town: { sky: ['#8fd0f7', '#dff4ff'], far: '#b7e0a4', near: '#8ccb74', top: '#79bd5e', body: '#e8b878', mark: '#cf9a58' },
  road: { sky: ['#ffb59a', '#ffe9c4'], far: '#e9a59b', near: '#c98590', top: '#5d6b8f', body: '#8b98ba', mark: '#fff2b0' },
  office: { sky: ['#bfe6e0', '#eefaf5'], far: '#a5d3cc', near: '#8dbfba', top: '#f6f8ff', body: '#7f93c4', mark: '#5f74a9' },
  boss: { sky: ['#f0a35e', '#ffdf9b'], far: '#c77a4c', near: '#8f5238', top: '#7a3f2c', body: '#a85d3f', mark: '#d98b5d' },
  valley: { sky: ['#2c2f6b', '#8a5ea8'], far: '#4c3f86', near: '#392f6d', top: '#ffe27a', body: '#fffdf3', mark: '#c9cfe4' },
};
const seeded = n => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
/** How fast each far layer slides while Korong walks, the farthest first. */
export const DEPTH = { town: [.12, .25, .5], road: [.22, .55], office: [.2, .5], boss: [.25], valley: [.2, .5] };
export const bodyOf = id => PLACE[id].body;
/** The sky and what stands far away. v: { w, h, ground } in units, ground = where the floor is on the screen. only: 0 for the sky, a number of DEPTH for that layer alone, nothing for all */
export function backdrop(g, id, v, shift, t, only = -1) {
  const p = PLACE[id], still = only <= 0; g.lineJoin = g.lineCap = 'round';
  if (still) { const s = g.createLinearGradient(0, 0, 0, v.ground); s.addColorStop(0, p.sky[0]); s.addColorStop(1, p.sky[1]); g.fillStyle = s; g.fillRect(0, 0, v.w, v.h); }
  const each = (gap, k, fn) => { if (only >= 0 && only !== k) return; const off = shift * k, a = Math.floor(off / gap) - 1, b = Math.ceil((off + v.w) / gap) + 1; for (let i = a; i <= b; i++) fn(i * gap - off, seeded(i + gap), i); }, G = v.ground;
  if (id === 'town') { each(260, .12, (x, r) => cloud(g, x + r * 80, 70 + r * 130, .8 + r * .5)); each(420, .25, (x, r) => { disc(g, x, G + 40, 300, 170 + r * 60, p.far, 0); }); each(170, .5, (x, r) => { g.fillStyle = '#b98353'; g.fillRect(x - 5, G - 80 - r * 40, 10, 100); disc(g, x, G - 96 - r * 40, 34 + r * 12, 38 + r * 10, r > .5 ? '#7cb668' : '#94cb78', 0); }); }
  if (id === 'road') { if (still) disc(g, v.w * .74, G - 250, 46, 46, '#fff3c9', 0); each(130, .22, (x, r) => { const h = 120 + r * 190; g.fillStyle = p.far; g.fillRect(x, G - h, 104, h + 20); g.fillStyle = '#ffe9b899'; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 34 - 1; b++) if (seeded(a * 7 + b * 3 + r * 99) > .45) g.fillRect(x + 14 + a * 28, G - h + 14 + b * 34, 14, 16); }); each(230, .55, (x, r) => { g.fillStyle = p.near; g.fillRect(x, G - 150, 7, 160); g.beginPath(); g.roundRect(x - 26, G - 178, 60, 34, 8); g.fill(); word(g, r > .5 ? '출구' : '정류장', x + 4, G - 161, 15, '#ffe9c4'); }); }
  if (id === 'office') { each(210, .2, (x, r, i) => { slab(g, x, G - 420, 170, 250, 6, '#dff5ff', 0); g.fillStyle = '#ffffffb0'; g.beginPath(); g.moveTo(x + 20, G - 170); g.lineTo(x + 90, G - 420); g.lineTo(x + 130, G - 420); g.lineTo(x + 60, G - 170); g.fill(); slab(g, x, G - 420, 170, 250, 6, '', 0); if (i % 3 === 0) { disc(g, x + 190, G - 380, 17, 17, '#fff', 0); line(g, [[x + 190, G - 380], [x + 190, G - 391]], 3, p.mark); line(g, [[x + 190, G - 380], [x + 198, G - 380]], 3, p.mark); } }); each(190, .5, (x, r) => { slab(g, x, G - 118 - r * 12, 130, 140, 6, p.near, 0); slab(g, x + 30, G - 152 - r * 12, 62, 40, 5, '#6d9c9a', 0); g.fillStyle = r > .6 ? '#fff6c8' : '#d8f2ee'; g.fillRect(x + 36, G - 146 - r * 12, 50, 28); }); }
  if (id === 'boss') { if (still) disc(g, v.w / 2, G - 190, 78, 78, '#fff0b8', 0); each(300, .25, (x, r) => { g.fillStyle = p.far; g.fillRect(x, G - 120 - r * 90, 90, 240); g.fillRect(x + 110, G - 80 - r * 60, 120, 200); }); if (only > 0) return; g.fillStyle = p.near; for (let i = 0; i <= 4; i++) g.fillRect(i * v.w / 4 - 7, 0, 14, G); g.fillRect(0, G - 330, v.w, 12); slab(g, v.w / 2 - 128, G - 284, 256, 48, 5, '#fff0c9', 4); word(g, '일찍 온 새가 커피를 탄다', v.w / 2, G - 259, 20); }
  if (id === 'valley') { if (still) disc(g, v.w * .22, G - 330, 40, 40, '#ffe9a8', 0); g.fillStyle = '#fff'; if (still) for (let i = 0; i < 40; i++) { const a = .35 + .5 * Math.abs(Math.sin(t * 1.4 + i)); g.globalAlpha = a; g.fillRect(seeded(i) * v.w, seeded(i + 50) * (G - 120), 3, 3); } g.globalAlpha = 1; each(330, .2, (x, r) => { g.beginPath(); g.moveTo(x - 190, G + 20); g.lineTo(x, G - 190 - r * 120); g.lineTo(x + 190, G + 20); g.fillStyle = p.far; g.fill(); }); each(150, .5, (x, r) => { const h = 110 + r * 130; g.beginPath(); g.moveTo(x, G + 20); g.lineTo(x, G - h); for (let i = 0; i < 6; i++) g.lineTo(x + 7 + i * 13, G - h + (i % 2 ? 0 : 9)); g.lineTo(x + 78, G + 20); g.fillStyle = p.near; g.fill(); g.fillStyle = '#5a4c98'; for (let y = G - h + 26; y < G; y += 17) g.fillRect(x + 12, y, 30 + seeded(y + x) * 26, 5); }); }
}
export function cloud(g, x, y, s) { g.fillStyle = '#ffffffdd'; for (const [p, q, r] of [[-34, 5, 19], [0, -6, 27], [33, 6, 18]]) { g.beginPath(); g.arc(x + p * s, y + q * s, r * s, 0, 7); g.fill(); } }

/** The floor and the steps of a map, in world units. low: how far down the ground goes on this screen */
export function ground(g, id, m, low, x0, x1) {
  const p = PLACE[id]; g.lineJoin = g.lineCap = 'round';
  m.plats.forEach(([a, b, y], i) => {
    if (b < x0 || a > x1) return;
    if (!i) { g.fillStyle = p.body; g.fillRect(a - 400, 0, b - a + 800, low); g.fillStyle = p.mark; if (id === 'road') for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) g.fillRect(x, 40, 62, 8); else for (let k = Math.floor(x0 / 74); k * 74 < x1; k++) for (let r = 0; r < low / 44; r++) if (seeded(k * 3 + r * 17) > .5) g.fillRect(k * 74 + (r % 2) * 30, 34 + r * 44, 26, 6); g.fillStyle = p.top; g.fillRect(a - 400, 0, b - a + 800, 15); line(g, [[a - 400, 0], [b + 400, 0]], 4); line(g, [[a - 400, 15], [b + 400, 15]], 3); return; }
    const w = b - a;
    if (id === 'town') { slab(g, a, y, w, 22, 11, p.body, 3.6); slab(g, a, y, w, 11, 6, p.top, 3.6); for (const x of [a + 24, b - 24]) { g.fillStyle = '#b98353'; g.fillRect(x - 5, y + 22, 10, -y - 22); line(g, [[x - 5, y + 24], [x - 5, 0]], 2.6); line(g, [[x + 5, y + 24], [x + 5, 0]], 2.6); } }
    if (id === 'road') { slab(g, a, y, w, 15, 5, '#f7c948', 3.6); for (let x = a + 14; x < b - 20; x += 34) shape(g, `M${x} ${y + 14} l10 -13 h10 l-10 13 Z`, INK, 0); for (const x of [a + 30, b - 30]) line(g, [[x, y + 16], [x, y + 34]], 6); }
    if (id === 'office') { slab(g, a, y, w, 13, 4, '#fff', 3.6); slab(g, a + 12, y + 13, 46, 26, 3, '#b9c8ec', 3); line(g, [[a + 28, y + 25], [a + 42, y + 25]], 3); line(g, [[b - 16, y + 14], [b - 16, y + 38]], 5); if (w > 300) { slab(g, a + w / 2 - 26, y - 37, 52, 31, 4, '#8fa3d4', 3); g.fillStyle = '#dff5ff'; g.fillRect(a + w / 2 - 20, y - 31, 40, 19); line(g, [[a + w / 2, y - 6], [a + w / 2, y]], 6); } }
    if (id === 'boss') { slab(g, a, y, w, 18, 6, '#c98150', 3.6); line(g, [[a + 14, y + 9], [b - 14, y + 9]], 2.4, '#8f5238'); }
    if (id === 'valley') { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.lineTo(b, y + 22); const n = Math.round(w / 15); for (let k = 1; k <= n; k++) g.lineTo(b - k * w / n, y + (k % 2 ? 30 : 22)); g.closePath(); g.fillStyle = p.body; g.fill(); pen(g, 3.6); g.fillStyle = '#b7bfd8'; for (let x = a + 14; x < b - 50; x += 74) g.fillRect(x, y + 9, 46, 5); }
  });
}
/** A way out, with the name of the place behind it. */
export function door(g, x, y, name, open, t) {
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round'; shape(g, 'M-30 0 V-66 Q-30 -92 0 -92 Q30 -92 30 -66 V0 Z', '#b97a4b', 4); shape(g, 'M-20 0 V-62 Q-20 -80 0 -80 Q20 -80 20 -62 V0 Z', open ? '#fff6c8' : '#59647f', 3); if (open) { g.globalAlpha = .5 + Math.sin(t * 4) * .3; disc(g, 0, -36, 11, 22, '#ffd54a', 0); g.globalAlpha = 1; } else { slab(g, -9, -42, 18, 15, 3, '#ffd54a', 3); g.beginPath(); g.arc(0, -42, 6, Math.PI, 0); pen(g, 3); }
  word(g, name, 0, -108, 16, '#fff', INK); g.restore();
}
/** What lies on the ground or flies about. */
export function thing(g, d, t) {
  g.save(); g.translate(d.x, d.y); g.lineJoin = g.lineCap = 'round';
  if (d.kind === 'coin') { g.translate(0, -9); g.scale(Math.abs(Math.cos(t * 5 + d.x)) * .8 + .2, 1); disc(g, 0, 0, 9, 9, '#ffd54a', 2.8); line(g, [[0, -4], [0, 4]], 2.6); }
  else if (d.kind === 'food') { g.translate(0, -10 + Math.sin(t * 5) * 2); shape(g, 'M-13 9 L-3 -9 Q0 -13 3 -9 L13 9 Q0 13 -13 9 Z', '#fff', 2.8); slab(g, -6, 1, 12, 10, 1, '#2e4a3c', 2); }
  else if (d.kind === 'hat') { g.translate(0, -14 + Math.sin(t * 4) * 4); g.globalAlpha = .6; for (let i = 0; i < 8; i++) { g.rotate(.785); line(g, [[0, -32], [0, -44]], 4, '#ffd54a'); } g.globalAlpha = 1; hat(g, d.n); }
  else if (d.kind === 'paper') { g.rotate(t * 7 + d.spin); slab(g, -13, -17, 26, 34, 2, '#fffdf3', 3); word(g, '오늘까지', 0, -4, 6, '#d8402f'); line(g, [[-7, 5], [7, 5]], 2); }
  else if (d.kind === 'wave') { const k = Math.sign(d.vx); shape(g, `M${-18 * k} 14 Q${-8 * k} -22 ${16 * k} -18 Q${4 * k} -6 ${18 * k} 14 Z`, '#fff3c9', 3.4); }
  else if (d.kind === 'story' || d.kind === 'nag') { const big = d.kind === 'story', s = big ? '나 때는 말이야' : d.word, w = big ? 128 : 22 + s.length * 11, h = big ? 46 : 28, c = big ? ['#fff', '#fff', '#ffe1a8', '#ffb59a'][d.hp] || '#fff' : '#fff'; if (big) g.rotate(Math.sin(t * 6) * .04); slab(g, -w / 2, -h / 2, w, h, h / 2, c, 3.6); word(g, s, 0, 1, big ? 17 : 13); }
  g.restore();
}
