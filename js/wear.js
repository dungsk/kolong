// The luxury goods as drawings, and where they sit on each Korong drawing. The same file in kolong-mall and kolong-game.
// Korong's own art is never touched: things are drawn over it. Draws on any 2D context; no DOM, no storage.
const NAVY = '#092d4f', TAU = Math.PI * 2;

/* Where things go, measured on each drawing scaled so its longer side is 300:
   size = that drawing, eye = middle between the eyes, gap = distance between them, tilt = head tilt in degrees,
   top = where a hat sits, neck = under the chin, head = head width, side = -1/1 for a profile looking left/right. */
const SPOT = {
  front: { size: [277, 300], eye: [150, 117], gap: 60, tilt: -8, top: [136, 44], neck: [152, 208], head: 225 },
  main: { size: [264, 300], eye: [147, 112], gap: 57, tilt: -8, top: [128, 42], neck: [148, 207], head: 225 },
  'main-hearts': { size: [267, 300], eye: [150, 112], gap: 57, tilt: -8, top: [131, 42], neck: [150, 207], head: 225 },
  default: { size: [300, 258], eye: [166, 142], gap: 63, tilt: -8, top: [150, 50], neck: [168, 240], head: 240 },
  curious: { size: [300, 262], eye: [146, 135], gap: 60, tilt: -22, top: [122, 68], neck: [190, 236], head: 215 },
  love: { size: [300, 263], eye: [160, 136], gap: 60, tilt: -14, top: [134, 60], neck: [172, 230], head: 215 },
  surprised: { size: [225, 300], eye: [116, 172], gap: 43, tilt: -5, top: [104, 124], neck: [122, 272], head: 205 },
  mung: { size: [276, 300], eye: [146, 165], gap: 60, tilt: -6, top: [132, 90], neck: [150, 262], head: 230 },
  pout: { size: [300, 300], eye: [166, 174], gap: 66, tilt: -10, top: [146, 82], neck: [175, 262], head: 240 },
  sulky: { size: [300, 259], eye: [132, 140], gap: 60, tilt: -13, top: [112, 64], neck: [148, 222], head: 225 },
  tired: { size: [300, 277], eye: [152, 189], gap: 64, tilt: -3, top: [136, 92], neck: [155, 240], head: 240 },
  lying: { size: [300, 171], eye: [118, 96], gap: 46, tilt: -5, top: [106, 34], neck: [116, 152], head: 180 },
  'lying-small': { size: [300, 179], eye: [118, 93], gap: 51, tilt: 4, top: [112, 24], neck: [112, 152], head: 190 },
  side: { size: [269, 300], eye: [76, 119], gap: 0, tilt: 0, top: [116, 52], neck: [128, 210], head: 215, side: -1 },
  side2: { size: [252, 300], eye: [183, 114], gap: 0, tilt: 0, top: [136, 52], neck: [116, 206], head: 215, side: 1 },
  back: { size: [285, 300], eye: null, gap: 0, tilt: 0, top: [140, 34], neck: [137, 204], head: 250, back: true },
};
const ORDER = ['neck', 'face', 'hat']; // what is drawn over what
export const SLOTS = { hat: '모자', face: '안경', neck: '목' };

// g is already placed the way the drawing is: feet at (0, 0), w wide, h tall. worn = {hat, face, neck}: item ids.
export function dress(g, name, w, h, worn) {
  const s = SPOT[name];
  if (!s || !worn) return;
  const k = w / s.size[0];
  for (const slot of ORDER) {
    const item = DRAW[worn[slot]], at = { hat: s.top, face: s.eye, neck: s.neck }[slot];
    if (!item || item.slot !== slot || !at) continue;
    g.save();
    g.translate(-w / 2 + at[0] * k, -h + at[1] * (h / s.size[1]));
    g.rotate(s.tilt * Math.PI / 180);
    g.scale(s.head * k / 100, s.head * k / 100);
    pen(g); item.draw(g, { side: s.side || 0, gap: s.gap / s.head * 100, back: !!s.back });
    g.restore();
  }
}
// one thing on its own, centred in a box of this size
export function icon(g, id, x, y, size) {
  const item = DRAW[id]; if (!item) return;
  const [cx, cy, span] = item.box;
  g.save(); g.translate(x, y); g.scale(size / span, size / span); g.translate(-cx, -cy);
  pen(g); item.draw(g, { side: 0, gap: 27, back: false });
  g.restore();
}

/* ---------- pens: a head is 100 wide ---------- */
const pen = g => { g.strokeStyle = NAVY; g.lineWidth = 2.6; g.lineJoin = g.lineCap = 'round'; };
const shape = (g, fill, path, line = true) => { g.beginPath(); path(g); g.fillStyle = fill; g.fill(); if (line) g.stroke(); };
const inside = (g, path, paint) => { g.save(); g.beginPath(); path(g); g.clip(); paint(g); g.restore(); };
const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); };
const lin = (g, x0, y0, x1, y1, ...cs) => { const l = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
function paw(g, x, y, s, c) { dot(g, x, y + s * .25, s * .55, c); for (const [a, b] of [[-.62, -.3], [-.22, -.68], [.22, -.68], [.62, -.3]]) dot(g, x + a * s, y + b * s, s * .24, c); }
function bone(g, x, y, s, c, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = c; g.beginPath(); g.rect(-s * .5, -s * .16, s, s * .32); g.fill();
  for (const a of [-1, 1]) for (const b of [-1, 1]) dot(g, a * s * .5, b * s * .18, s * .24, c);
  g.restore();
}
const twinkle = (g, x, y, s) => shape(g, '#fff', p => { p.moveTo(x, y - s); p.quadraticCurveTo(x, y, x + s, y); p.quadraticCurveTo(x, y, x, y + s); p.quadraticCurveTo(x, y, x - s, y); p.quadraticCurveTo(x, y, x, y - s); }, false);
const label = (g, t, x, y, size, c) => { g.fillStyle = c; g.font = `900 ${size}px "Pretendard Variable",Pretendard,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };

/* ---------- the twelve ---------- */
const GOLD = ['#fff1b0', '#f5c545', '#c98a1b'];
const brimmed = p => { p.moveTo(-27, 3); p.lineTo(-21, -25); p.quadraticCurveTo(0, -33, 21, -25); p.lineTo(27, 3); p.closePath(); };
const pouch = p => { p.moveTo(-27, -8); p.quadraticCurveTo(-40, 34, -30, 40); p.quadraticCurveTo(0, 47, 30, 40); p.quadraticCurveTo(40, 34, 27, -8); p.quadraticCurveTo(0, 0, -27, -8); };
const toteBody = p => { p.moveTo(-30, -14); p.lineTo(30, -14); p.lineTo(38, 34); p.quadraticCurveTo(0, 40, -38, 34); p.closePath(); };
const trunk = p => p.roundRect(-42, -22, 84, 56, 6);
const plaid = (g, x, y, w, h) => {
  g.fillStyle = '#e9c9a0'; g.fillRect(x, y, w, h);
  for (let i = x; i < x + w; i += 14) { g.fillStyle = '#ff9db355'; g.fillRect(i, y, 6, h); g.fillStyle = '#7b4a3a88'; g.fillRect(i + 9, y, 1.6, h); }
  for (let j = y; j < y + h; j += 12) { g.fillStyle = '#ff9db355'; g.fillRect(x, j, w, 5); g.fillStyle = '#7b4a3a88'; g.fillRect(x, j + 8, w, 1.6); }
};

export const DRAW = {
  beanie: { slot: 'hat', box: [0, -20, 88], draw(g) { // puffy like a duvet
    const dome = p => { p.moveTo(-33, 2); p.bezierCurveTo(-40, -44, 40, -44, 33, 2); p.closePath(); };
    shape(g, lin(g, -30, 0, 30, 0, '#ff6f91', '#ff9db3', '#e94f78'), dome);
    inside(g, dome, () => { g.lineWidth = 2; g.strokeStyle = '#b92e56'; for (const y of [-11, -23]) { g.beginPath(); g.moveTo(-40, y + 4); g.quadraticCurveTo(0, y - 6, 40, y + 4); g.stroke(); } g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-14, -25, 9, 4, -.4, 0, TAU); g.fill(); });
    shape(g, '#fff4e4', p => p.roundRect(-38, -5, 76, 13, 6.5));
    shape(g, '#fff', p => p.arc(0, -42, 10.5, 0, TAU));
    shape(g, NAVY, p => p.roundRect(8, -3, 19, 9, 2), false); paw(g, 17.5, 1.6, 4, '#fff');
  } },
  bucket: { slot: 'hat', box: [0, -11, 92], draw(g) {
    inside(g, brimmed, () => { plaid(g, -30, -36, 60, 42); bone(g, 0, -13, 16, '#7b4a3a', -.4); });
    g.beginPath(); brimmed(g); g.stroke();
    const brim = p => { p.moveTo(-26, 0); p.quadraticCurveTo(0, 8, 26, 0); p.lineTo(40, 11); p.quadraticCurveTo(0, 24, -40, 11); p.closePath(); };
    inside(g, brim, () => plaid(g, -42, -2, 84, 26)); g.beginPath(); brim(g); g.stroke();
  } },
  crown: { slot: 'hat', box: [0, -16, 84], draw(g) {
    const body = p => { p.moveTo(-31, 4); p.lineTo(-37, -27); p.lineTo(-18, -12); p.lineTo(0, -38); p.lineTo(18, -12); p.lineTo(37, -27); p.lineTo(31, 4); p.quadraticCurveTo(0, 11, -31, 4); };
    shape(g, lin(g, 0, -38, 0, 8, ...GOLD), body);
    for (const [x, y] of [[-37, -28], [0, -39], [37, -28]]) shape(g, '#fff7d6', p => p.arc(x, y, 4.6, 0, TAU));
    shape(g, '#e3243b', p => { p.moveTo(0, -14); p.lineTo(8, -5); p.lineTo(0, 4); p.lineTo(-8, -5); p.closePath(); });
    for (const x of [-20, 20]) shape(g, '#5ac8fa', p => p.arc(x, -4, 4, 0, TAU));
    twinkle(g, 20, -27, 8); twinkle(g, -25, -8, 5);
  } },
  shades: { slot: 'face', box: [0, 0, 84], draw(g, { side, gap }) {
    const lens = (x, w) => {
      const p = q => q.ellipse(x, 2, w, 13.5, 0, 0, TAU);
      shape(g, lin(g, 0, -12, 0, 16, '#2b1a3d', '#7b4a8c', '#ff9db3'), p);
      g.save(); g.strokeStyle = '#f5c545'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, 2, w - 2.2, 11.3, 0, 0, TAU); g.stroke(); g.restore();
      g.fillStyle = '#ffffff99'; g.beginPath(); g.ellipse(x - w * .35, -4, w * .28, 2.6, -.5, 0, TAU); g.fill();
    };
    if (side) { g.beginPath(); g.moveTo(-side * 4, -2); g.lineTo(-side * 40, -5); g.lineWidth = 4; g.stroke(); pen(g); return lens(side * 1, 10); }
    const x = Math.max(gap / 2, 15.5);
    g.beginPath(); g.moveTo(-x - 12, -2); g.lineTo(-x - 21, -5); g.moveTo(x + 12, -2); g.lineTo(x + 21, -5); g.moveTo(-5, -1); g.quadraticCurveTo(0, -5, 5, -1); g.stroke();
    lens(-x, 14); lens(x, 14); label(g, '킁', x + 8, 9, 5.5, '#ffe27a');
  } },
  visor: { slot: 'face', box: [0, 1, 92], draw(g, { side }) {
    const a = side ? [side < 0 ? -11 : -30, 41] : [-38, 76], p = q => q.roundRect(a[0], -10, a[1], 22, [9, 9, 12, 12]);
    shape(g, lin(g, a[0], 0, a[0] + a[1], 8, '#35e0ff', '#7d6bff', '#ff5fa8', '#ffd25e'), p);
    inside(g, p, () => { g.fillStyle = '#ffffff88'; g.beginPath(); g.moveTo(a[0] + 8, -12); g.lineTo(a[0] + 17, -12); g.lineTo(a[0] + 8, 14); g.lineTo(a[0] - 1, 14); g.fill(); g.fillStyle = '#ffffff44'; g.fillRect(a[0] + 21, -12, 3, 26); });
  } },
  scarf: { slot: 'neck', box: [4, 10, 92], draw(g, { side, back }) {
    const x = side ? side * 10 : 12;
    const tail = p => { p.moveTo(x - 9, 2); p.lineTo(x - 12, 33); p.lineTo(x + 9, 35); p.lineTo(x + 9, 2); p.closePath(); };
    if (!back) {
      inside(g, tail, () => plaid(g, x - 14, 0, 28, 38)); g.beginPath(); tail(g); g.stroke();
      g.lineWidth = 2; for (let i = -10; i <= 8; i += 4.5) { g.beginPath(); g.moveTo(x + i, 34); g.lineTo(x + i - 1, 40); g.stroke(); } pen(g);
    }
    const w = side ? 27 : 34, band = p => { p.moveTo(-w, -8); p.quadraticCurveTo(0, 5, w, -8); p.quadraticCurveTo(w + 5, 4, w - 3, 8); p.quadraticCurveTo(0, 20, -w + 3, 8); p.quadraticCurveTo(-w - 5, 4, -w, -8); };
    inside(g, band, () => plaid(g, -42, -10, 84, 32)); g.beginPath(); band(g); g.stroke();
  } },
  bow: { slot: 'neck', box: [0, 5, 92], draw(g, { side, back }) {
    if (back) return shape(g, '#7b4ad0', p => p.roundRect(-30, -4, 60, 8, 4));
    g.translate(side * 16, 3);
    const wing = s => p => { p.moveTo(0, 0); p.bezierCurveTo(s * 12, -24, s * 42, -22, s * 37, 0); p.bezierCurveTo(s * 42, 22, s * 12, 22, 0, 0); };
    for (const s of [-1, 1]) {
      shape(g, '#7b4ad0', p => { p.moveTo(0, 2); p.lineTo(s * 20, 32); p.lineTo(s * 8, 29); p.lineTo(s * 1, 33); p.closePath(); });
      shape(g, lin(g, 0, -18, 0, 20, '#a678f0', '#7b4ad0'), wing(s));
      inside(g, wing(s), () => { g.strokeStyle = '#ffe27a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 42, 0); g.stroke(); }); pen(g); g.beginPath(); wing(s)(g); g.stroke();
    }
    shape(g, '#ffe27a', p => p.roundRect(-8, -9, 16, 18, 5)); label(g, '킁', 0, .5, 10, NAVY);
  } },
  necklace: { slot: 'neck', box: [0, 8, 80], draw(g, { side, back }) {
    const w = side ? 24 : 30, n = 9;
    for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; shape(g, lin(g, 0, -10, 0, 12, ...GOLD), p => p.arc(t * w, -6 + (1 - t * t) * 13, 3.6, 0, TAU)); }
    if (back) return;
    const x = side * 13;
    g.save(); g.translate(x, 16); g.rotate(-.12);
    const b = p => { for (const a of [-1, 1]) for (const c of [-1, 1]) { p.moveTo(a * 11 + 5.4, c * 4.2); p.arc(a * 11, c * 4.2, 5.4, 0, TAU); } p.rect(-11, -4, 22, 8); };
    g.beginPath(); b(g); g.lineWidth = 5.2; g.stroke(); g.fillStyle = lin(g, 0, -10, 0, 10, ...GOLD); g.fill();
    g.restore(); pen(g); twinkle(g, x + 12, 9, 7); twinkle(g, x - 8, 20, 4);
  } },
  sack: { slot: '', box: [0, 8, 92], draw(g) { // a black plastic bag, thirty times the price
    g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 25, -6); g.bezierCurveTo(s * 24, -34, s * 8, -34, s * 8, -4); g.strokeStyle = NAVY; g.stroke(); } pen(g);
    shape(g, lin(g, -30, 0, 34, 30, '#4a4a5c', '#23232f', '#3a3a4a'), pouch);
    inside(g, pouch, () => { g.strokeStyle = '#ffffff55'; g.lineWidth = 2.4; for (const [x, y, u, v] of [[-22, 2, -26, 26], [-8, 4, -14, 18], [18, 3, 25, 22]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + u) / 2 - 4, (y + v) / 2, u, v); g.stroke(); } });
    label(g, '개렌시아가', 1, 24, 10, '#fff');
  } },
  shoes: { slot: '', box: [0, 5, 98], draw(g) { // the sole is most of the shoe
    const shoe = (x, y, s) => {
      g.save(); g.translate(x, y); g.scale(s, s);
      shape(g, lin(g, 0, 8, 0, 30, '#fff', '#cfd8e6'), p => { p.moveTo(-34, 10); p.lineTo(34, 10); p.quadraticCurveTo(42, 20, 35, 28); p.quadraticCurveTo(10, 33, -33, 28); p.quadraticCurveTo(-40, 18, -34, 10); });
      g.lineWidth = 2; for (const i of [-22, -8, 6, 20]) { g.beginPath(); g.moveTo(i, 13); g.lineTo(i + 3, 28); g.stroke(); } pen(g);
      shape(g, '#b8f24a', p => { p.moveTo(-33, 11); p.lineTo(-30, -18); p.quadraticCurveTo(-18, -24, -8, -17); p.lineTo(4, -4); p.quadraticCurveTo(32, -4, 35, 11); p.closePath(); });
      shape(g, '#ff5fa8', p => { p.moveTo(-31, -7); p.lineTo(-4, 11); p.lineTo(-33, 11); p.closePath(); });
      g.strokeStyle = '#fff'; g.lineWidth = 3; for (const i of [0, 7, 14]) { g.beginPath(); g.moveTo(-9 + i, -12 + i * .8); g.lineTo(-1 + i * 1.1, -17 + i * .9); g.stroke(); } pen(g);
      g.restore();
    };
    shoe(8, -12, .82); shoe(-4, 13, .95);
  } },
  tote: { slot: '', box: [0, 1, 96], draw(g) {
    g.lineWidth = 8; g.beginPath(); g.moveTo(-17, -12); g.bezierCurveTo(-17, -46, 17, -46, 17, -12); g.stroke(); g.strokeStyle = '#ffcf9a'; g.lineWidth = 3.6; g.stroke(); pen(g);
    inside(g, toteBody, () => { g.fillStyle = lin(g, 0, -14, 0, 38, '#8c4f74', '#643252'); g.fillRect(-45, -20, 90, 64); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = -36 + c * 15 + r % 2 * 7, y = -7 + r * 13; (r + c) % 2 ? paw(g, x, y, 5, '#ffcf9a') : bone(g, x, y, 7, '#ffcf9a', .6); } });
    g.beginPath(); toteBody(g); g.stroke();
    shape(g, '#ffcf9a', p => p.roundRect(-38, -18, 76, 8, 3)); shape(g, lin(g, 0, -12, 0, 4, ...GOLD), p => p.roundRect(-8, -13, 16, 13, 3)); label(g, '멍', 0, -6, 9, '#643252');
  } },
  trunk: { slot: '', box: [0, 4, 100], draw(g) {
    g.lineWidth = 7; g.beginPath(); g.moveTo(-12, -22); g.quadraticCurveTo(-12, -33, 0, -33); g.quadraticCurveTo(12, -33, 12, -22); g.stroke(); pen(g);
    inside(g, trunk, () => { g.fillStyle = lin(g, 0, -22, 0, 36, '#8c4f74', '#643252'); g.fillRect(-44, -24, 88, 62); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = -35 + c * 14 + r % 2 * 7, y = -13 + r * 14; (r + c) % 2 ? bone(g, x, y, 7, '#ffcf9a', .6) : paw(g, x, y, 5, '#ffcf9a'); } g.fillStyle = '#ffcf9a'; g.fillRect(-27, -24, 8, 62); g.fillRect(19, -24, 8, 62); });
    g.beginPath(); trunk(g); g.moveTo(-42, 2); g.lineTo(42, 2); g.stroke();
    for (const [x, y] of [[-42, -22], [42, -22], [-42, 34], [42, 34]]) shape(g, '#f5c545', p => p.arc(x * .93, y > 0 ? 30 : -18, 5, 0, TAU));
    shape(g, lin(g, 0, -6, 0, 12, ...GOLD), p => p.roundRect(-9, -6, 18, 17, 3)); dot(g, 0, 1, 2.6, '#643252'); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 7); g.strokeStyle = '#643252'; g.stroke();
  } },
};
