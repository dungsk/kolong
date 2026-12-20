// Draws one cut of a comic, and the whole comic as one picture to send.
import { pic, CAST } from './friends.js';
import { mob, hat, bone } from './hunt/draw.js';
import { MOBS } from './hunt/core.js';

const INK = '#14294a', FONT = "'Pretendard Variable',Pretendard,sans-serif", W = 1080, H = 760, GROUND = 700, shelf = new Map();
const load = src => { if (!shelf.has(src)) shelf.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; })); return shelf.get(src); };
export const ready = () => Promise.all([document.fonts?.load(`800 40px ${FONT}`, '평원').catch(() => {}), document.fonts?.load(`900 40px ${FONT}`, '평원').catch(() => {})]);
export function wrap(g, text, max) { const out = []; for (const para of text.split('\n')) { let line = ''; for (const w of para.split(' ')) { const next = line ? line + ' ' + w : w; if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next; } out.push(line); } return out; }

const SKY = { field: ['#bfe3fb', '#eaf7ff', '#a9d98b'], dusk: ['#ffb98a', '#ffe3bd', '#9cbf77'], night: ['#24305e', '#4a5a94', '#4d7a5c'], snow: ['#b8cbe3', '#e6eef8', '#f7fbff'], snownight: ['#1f2c57', '#5366a3', '#eef4ff'], room: ['#f6dfb4', '#f6dfb4', '#c98f58'], street: ['#ffb59a', '#ffe9c4', '#8b98ba'], office: ['#d3efe9', '#d3efe9', '#8fa3d4'] };
const pen = (g, w = 7) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const poly = (g, pts, fill, w = 7) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); if (w) pen(g, w); };
const disc = (g, x, y, rx, ry, fill, w = 7) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); if (w) pen(g, w); };
function ground(g, bg) {
  const [a, b, c] = SKY[bg], sky = g.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (bg === 'room' || bg === 'office') { g.fillStyle = c; g.fillRect(0, 610, W, 150); g.beginPath(); g.moveTo(0, 610); g.lineTo(W, 610); pen(g, 6); g.beginPath(); g.roundRect(56, 190, 190, 210, 12); g.fillStyle = '#cdeafc'; g.fill(); pen(g); g.beginPath(); g.moveTo(151, 190); g.lineTo(151, 400); g.moveTo(56, 295); g.lineTo(246, 295); pen(g, 5); return; }
  if (bg.endsWith('night')) { disc(g, 950, 110, 46, 46, '#ffe9a8', 0); g.fillStyle = '#fff'; for (const [x, y] of [[90, 90], [240, 190], [420, 60], [620, 130], [760, 50], [1010, 250], [60, 290]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } } else if (bg !== 'snow') for (const [x, y, s] of [[170, 130, 1], [900, 90, 1.2]]) { g.fillStyle = '#ffffffd0'; for (const [p, q, r] of [[-60, 8, 34], [0, -8, 46], [58, 10, 32]]) { g.beginPath(); g.arc(x + p * s, y + q * s, r * s, 0, 7); g.fill(); } }
  g.beginPath(); g.moveTo(-10, 560); g.bezierCurveTo(260, 500, 420, 560, 620, 535); g.bezierCurveTo(820, 505, 960, 545, 1090, 525); g.lineTo(1090, 770); g.lineTo(-10, 770); g.closePath(); g.fillStyle = c; g.fill(); pen(g, 6);
  if (bg.startsWith('snow')) { g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc((i * 197) % W, (i * 131) % H, 4 + i % 5, 0, 7); g.fill(); } }
}
const PROPS = {
  bone(g, x, y, n) { g.save(); g.translate(x, y); g.scale(4.4, 4.4); bone(g, n); g.restore(); },
  sign(g, x, y, s) { poly(g, [[x - 9, y - 210], [x + 9, y - 210], [x + 9, y], [x - 9, y]], '#b98353'); g.save(); g.translate(x, y - 260); g.rotate(-.05); poly(g, [[-120, -62], [120, -62], [120, 62], [-120, 62]], '#fff6c8'); g.font = `900 50px ${FONT}`; g.fillStyle = '#c93a2b'; g.textAlign = 'center'; g.fillText(s, 0, 18, 220); g.restore(); },
  paper(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(.08); poly(g, [[-82, -104], [82, -104], [82, 104], [-82, 104]], '#fff'); g.font = `900 42px ${FONT}`; g.fillStyle = INK; g.textAlign = 'center'; g.fillText(s, 0, -46, 140); for (const q of [-14, 14, 42]) { g.beginPath(); g.moveTo(-54, q); g.lineTo(54, q); pen(g, 4); } disc(g, 44, 72, 19, 19, '#ffffff00', 0); g.beginPath(); g.arc(44, 72, 19, 0, 7); g.lineWidth = 6; g.strokeStyle = '#e2513c'; g.stroke(); g.restore(); },
  deed(g, x, y, s) { const [a, b] = s.split('\n'); g.save(); g.translate(x, y); g.rotate(-.04); poly(g, [[-240, -210], [240, -210], [240, 210], [-240, 210]], '#fffdf3', 8); g.fillStyle = '#dbe8d8'; g.fillRect(-206, -178, 412, 78); g.textAlign = 'center'; g.fillStyle = INK; g.font = `900 48px ${FONT}`; g.fillText(b.startsWith('1726') ? '등기부등본' : '계약서', 0, -122); g.font = `900 62px ${FONT}`; g.fillStyle = '#c93a2b'; g.fillText(a, 0, 0, 440); g.font = `900 52px ${FONT}`; g.fillStyle = INK; g.fillText(b, 0, 96, 440); g.restore(); },
  house(g, x, y) { poly(g, [[x - 130, y], [x - 130, y - 170], [x + 130, y - 170], [x + 130, y]], '#e8a35c'); poly(g, [[x - 168, y - 160], [x, y - 300], [x + 168, y - 160]], '#e2513c'); g.beginPath(); g.moveTo(x - 54, y); g.lineTo(x - 54, y - 70); g.arc(x, y - 70, 54, Math.PI, 0); g.lineTo(x + 54, y); g.closePath(); g.fillStyle = '#4b3a44'; g.fill(); pen(g); },
  roof(g, x, y) { poly(g, [[x - 190, y], [x, y - 150], [x + 190, y]], '#e2513c'); },
  tree(g, x, y) { poly(g, [[x - 26, y], [x - 18, y - 260], [x + 18, y - 260], [x + 26, y]], '#b98353'); for (const [p, q, r] of [[-70, -300, 74], [70, -300, 74], [0, -380, 92]]) disc(g, x + p, y + q, r, r * .92, '#7cb668'); },
  rock(g, x, y) { g.beginPath(); g.moveTo(x - 220, y); g.bezierCurveTo(x - 240, y - 170, x - 100, y - 250, x, y - 244); g.bezierCurveTo(x + 130, y - 246, x + 236, y - 150, x + 216, y); g.closePath(); g.fillStyle = '#86ab86'; g.fill(); pen(g); g.beginPath(); g.moveTo(x - 90, y - 190); g.lineTo(x - 40, y - 110); g.lineTo(x + 60, y - 112); g.lineTo(x + 100, y - 196); g.moveTo(x - 40, y - 110); g.lineTo(x - 90, y - 20); g.moveTo(x + 60, y - 112); g.lineTo(x + 110, y - 24); pen(g, 5); g.font = `900 46px ${FONT}`; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('쿨...', x, y - 266); },
  carrots(g, x, y) { for (let i = 0; i < 4; i++) { const p = x - 240 + i * 180; for (const r of [-.5, 0, .5]) { g.beginPath(); g.moveTo(p, y + 6); g.quadraticCurveTo(p + r * 30, y - 30, p + r * 74, y - 54); g.lineWidth = 12; g.strokeStyle = '#3f8f4c'; g.stroke(); } disc(g, p, y + 12, 21, 14, '#ff9138', 5); } },
};
// Korong has one large picture, so the mood is added around it
function moodOf(g, mood, x, top, s) {
  const line = (pts, w = 8, c = INK) => { g.beginPath(); pts.forEach(([p, q], i) => (i ? g.lineTo(p, q) : g.moveTo(p, q))); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  if (mood === 'wow') for (const [a, b] of [[-.5, -.1], [-.34, -.14], [-.18, -.15]]) line([[x + a * s, top + (b + .16) * s], [x + (a - .05) * s, top + b * s]]);
  if (mood === 'smug') { g.font = `900 ${s * .24}px ${FONT}`; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('?', x - s * .34, top + s * .1); }
  if (mood === 'cry') for (const [a, b] of [[-.1, .42], [.13, .4]]) { g.beginPath(); g.ellipse(x + a * s, top + (b + .07) * s, .025 * s, .06 * s, 0, 0, 7); g.fillStyle = '#8cc9ff'; g.fill(); pen(g, 4); }
  if (mood === 'mad') { line([[x - .16 * s, top + .28 * s], [x - .05 * s, top + .33 * s]]); line([[x + .2 * s, top + .26 * s], [x + .09 * s, top + .31 * s]]); }
}
export async function drawCut(canvas, cut, last) {
  canvas.width = W; canvas.height = H; const imgs = await Promise.all([ready(), ...cut.who.map(([id, mood]) => (isMob(id) ? null : load(id === 'korong' && mood !== 'sleep' ? pic(id) : pic(id, mood))))]); imgs.shift();
  const g = canvas.getContext('2d'), says = cut.say.map((s, i) => [s[0], last && i === cut.say.length - 1 ? last : s[1]]); g.lineJoin = g.lineCap = 'round'; ground(g, cut.bg);
  for (const [k, x, y, s] of cut.prop || []) if (k !== 'carrots' && k !== 'roof') PROPS[k](g, x, y, s);
  cut.who.forEach(([id, mood, x, s, flip], i) => { if (isMob(id)) { const b = MOBS[id.slice(4)], k = s / (b.h + 6); g.save(); g.translate(x, GROUND + 4); g.scale(k, k); mob(g, b.id, .4 + i, { happy: '', hurt: 'hurt', cry: 'hurt', mad: 'mad', smug: 'sly' }[mood] ?? ''); g.restore(); return; }
    const lying = id === 'korong' && mood === 'sleep', tall = lying ? s * .72 : s, im = imgs[i], w = tall * im.width / im.height; g.save(); g.translate(x, GROUND + 14); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -tall, w, tall); g.restore(); if (id === 'korong' && mood !== 'sleep') { moodOf(g, mood, x, GROUND + 14 - s, s); if (cut.hat) { g.save(); g.translate(x - s * .02, GROUND + 14 - s * .9); g.scale(s / 100, s / 100); hat(g, cut.hat); g.restore(); } } });
  for (const [k, x, y, s] of cut.prop || []) if (k === 'carrots' || k === 'roof') PROPS[k](g, x, y, s);
  let roof = 22; if (cut.cap) { g.font = `800 40px ${FONT}`; g.textAlign = 'left'; const w = g.measureText(cut.cap).width + 44; g.beginPath(); g.rect(0, 0, w, 68); g.fillStyle = '#fff6c8'; g.fill(); pen(g, 6); g.fillStyle = INK; g.fillText(cut.cap, 20, 48); roof = 80; }
  // speech: each speaker's words stack upward from the head, the earlier ones higher; nobody covers another bubble
  const boxes = [], lone = new Set(says.map(s => s[0])).size === 1; g.font = `800 46px ${FONT}`;
  const todo = says.map(([i, text], n) => ({ i, text, n })).reverse();
  for (const { i, text, n } of todo) {
    const [, , x, s] = cut.who[i], max = lone ? 760 : 400; g.font = `800 46px ${FONT}`; g.textAlign = 'center'; const lines = wrap(g, text, max), w = Math.max(...lines.map(l => g.measureText(l).width)) + 56, h = lines.length * 56 + 34, cx = Math.max(w / 2 + 16, Math.min(W - w / 2 - 16, x)), mine = boxes.filter(b => b.i === i), head = GROUND - s + 4;
    let y = (mine.length ? Math.min(...mine.map(b => b.y)) - 16 : head - 22) - h; y = Math.max(roof, y); const hit = boxes.find(b => b.i !== i && Math.abs(b.cx - cx) < (b.w + w) / 2 + 8 && y < b.y + b.h + 8 && b.y < y + h + 8); if (hit) y = Math.max(8, hit.y - h - 12);
    boxes.push({ i, cx, y, w, h, lines, x, tail: !mine.length, head, n });
  }
  for (const b of boxes) {
    const L = b.cx - b.w / 2, t = Math.max(L + 40, Math.min(L + b.w - 40, b.x)); g.beginPath(); g.roundRect(L, b.y, b.w, b.h, Math.min(44, b.h / 2)); g.fillStyle = '#fff'; g.fill(); pen(g, 7);
    if (b.tail) { const tip = Math.min(b.y + b.h + 34, Math.max(b.y + b.h + 20, b.head + 8)); g.beginPath(); g.moveTo(t - 18, b.y + b.h - 2); g.lineTo(t + (b.x - t) * .2 + 4, tip); g.lineTo(t + 18, b.y + b.h - 2); g.fillStyle = '#fff'; g.fill(); pen(g, 7); g.fillStyle = '#fff'; g.fillRect(t - 15, b.y + b.h - 10, 30, 8); }
    g.font = `800 46px ${FONT}`; g.textAlign = 'center'; g.fillStyle = INK; b.lines.forEach((l, k) => g.fillText(l, b.cx, b.y + 62 + k * 56));
  }
  return canvas;
}
export async function drawToon([title, cuts], no, last, book = '평원 사수 대작전') {
  const c = document.createElement('canvas'), top = 170, gap = 22; c.width = W + 80; c.height = top + cuts.length * (H + gap) + 70; await ready(); const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = INK; g.textAlign = 'left'; g.font = `900 84px ${FONT}`; g.fillText(title, 40, 116, 820); g.textAlign = 'right'; g.font = `800 44px ${FONT}`; g.fillText(Number.isInteger(no) ? `${no}화` : no, W + 40, 112);
  for (let i = 0; i < cuts.length; i++) { const one = await drawCut(document.createElement('canvas'), cuts[i], i === cuts.length - 1 ? last : ''), y = top + i * (H + gap); g.drawImage(one, 40, y); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(40, y, W, H); }
  g.textAlign = 'right'; g.font = `800 34px ${FONT}`; g.fillStyle = INK; g.fillText(last ? `${book}, 마지막 대사는 내가 씀` : book, W + 40, c.height - 28); return c;
}
const isMob = id => id.startsWith('mob:');
export const nameOf = id => (isMob(id) ? MOBS[id.slice(4)].name : CAST[id].name);
/** What a cut says, for people who listen to it. */
export const aloud = c => [c.cap, ...c.say.map(([w, t]) => `${nameOf(c.who[w][0])}: ${t}`)].filter(Boolean).join('. ');
