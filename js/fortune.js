// The meadow's daily fortune slip: pure (no screen, storage or network). Tested by tests/fortune.test.mjs.
// Assumptions (docs: _orca/fortune/plan.md):
// - the day's slip is never stored; seed = device id + local date, so reopening the same day redraws the same slip.
// - reward 10 bones once per day, sent through the shared kolong-bones ledger (meadow collectBones dedupes by id).
import { LINES, COLORS, FOODS, TODOS, AGAIN } from './fortune-texts.js';

export const REWARD = 10;
// no bad grades; "조심" is a gentle heads-up
export const GRADES = [
  { id: 'daegil', name: '대길', p: .12 },
  { id: 'junggil', name: '중길', p: .22 },
  { id: 'gil', name: '길', p: .30 },
  { id: 'sogil', name: '소길', p: .24 },
  { id: 'josim', name: '조심', p: .12 },
];

const pad = n => String(n).padStart(2, '0');
export const dayKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const rewardId = day => 'fortune:' + day;

// cyrb53-style string hash folded to 32 bits
export function seedOf(device, day) {
  const s = String(device) + '|' + day;
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 ^ h2) >>> 0;
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// every roll behind one slip, in a fixed order (grade, line, color, number, food, todo).
// drawFortune keeps the values, fortuneDev shows the steps, so the two can never disagree.
export function rollFortune(device, day) {
  const seed = seedOf(device, day), r = mulberry32(seed);
  const pick = arr => { const i = Math.floor(r() * arr.length); return { i, n: arr.length, v: arr[i] }; };
  const x = r();
  let rest = x, grade = GRADES[GRADES.length - 1];
  for (const cand of GRADES) { if (rest < cand.p) { grade = cand; break; } rest -= cand.p; }
  const line = pick(LINES[grade.id]), color = pick(COLORS), number = 1 + Math.floor(r() * 99);
  return { seed, x, grade, line, color, number, food: pick(FOODS), todo: pick(TODOS) };
}

export function drawFortune(device, day) {
  const r = rollFortune(device, day);
  return {
    grade: r.grade.id, gradeName: r.grade.name, line: r.line.v,
    color: r.color.v, number: r.number, food: r.food.v, todo: r.todo.v,
  };
}

// ledger = parsed localStorage['kolong-bones'] ({paid: [id], pending: [{id, n, why}]}), may be missing
export function shouldReward(ledger, day) {
  const id = rewardId(day);
  const paid = Array.isArray(ledger?.paid) ? ledger.paid : [];
  const pending = Array.isArray(ledger?.pending) ? ledger.pending : [];
  return !paid.includes(id) && !pending.some(p => p?.id === id);
}

// a new ledger with today's reward queued, or null when it is already there
export function withReward(ledger, day) {
  if (!shouldReward(ledger, day)) return null;
  const l = ledger && typeof ledger === 'object' ? ledger : {};
  return { ...l, pending: [...(Array.isArray(l.pending) ? l.pending : []), { id: rewardId(day), n: REWARD, why: '운세 쪽지' }] };
}

// what Korong says when the slip is opened again the same day (fixed for the day, varies across days)
export const againLine = (device, day) => AGAIN[seedOf(device, day + '|again') % AGAIN.length];

// tapping the folded slip: if midnight passed since the sheet opened, show the new day's slip instead of paying
// yesterday's; otherwise pay unless the reward is already queued or paid (another tab)
export function onUnfold(openedDay, nowDay, ledger) {
  if (openedDay !== nowDay) return 'redraw';
  return shouldReward(ledger, nowDay) ? 'pay' : 'show';
}

// ms until the next local midnight (the button label changes then)
export const msToMidnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;

/* ---------- ?dev=1: the steps behind today's slip, as [label, value] rows; fortune-ui.js draws them ---------- */
// only "dev=1" turns it on (same rule as kolong-saju/js/dev.js)
export const isDev = search => new URLSearchParams(search || '').get('dev') === '1';

// the panel may be screenshotted or shared, so the device id shows only its first 4 characters;
// an id of 4 or fewer (a hand-set test value) is hidden whole
const maskDevice = d => { const s = String(d); return s.length <= 4 ? '*'.repeat(s.length) : s.slice(0, 4) + '*'.repeat(s.length - 4); };
const nth = p => `${p.i + 1}번째 / ${p.n}개`;

export function fortuneDev(device, day, ledger) {
  const r = rollFortune(device, day), id = rewardId(day);
  let lo = 0;
  const bands = GRADES.map(g => {
    const band = `${g.name} ${lo.toFixed(2)}~${(lo + g.p).toFixed(2)}${g === r.grade ? ' <-' : ''}`;
    lo += g.p;
    return band;
  });
  const paid = Array.isArray(ledger?.paid) && ledger.paid.includes(id);
  const queued = Array.isArray(ledger?.pending) && ledger.pending.some(p => p?.id === id);
  const state = paid ? '지급 끝(paid)' : queued ? '대기 중(pending), 평원이 곧 지급' : '없음';
  return [
    ['날짜', day],
    ['기기', maskDevice(device)],
    ['시드', `${r.seed} (0x${r.seed.toString(16).padStart(8, '0')})`],
    ['등급 굴림 x', r.x.toFixed(4)],
    ['등급 구간', bands.join(', ')],
    ['등급', `${r.grade.name} (${r.grade.id}, 확률 ${Math.round(r.grade.p * 100)}%)`],
    ['한마디', nth(r.line)],
    ['행운의 색', `${nth(r.color)}, ${r.color.v.name} ${r.color.v.hex}`],
    ['행운의 숫자', `${r.number} (1~99)`],
    ['행운의 음식', nth(r.food)],
    ['오늘 해 볼 일', nth(r.todo)],
    ['보상 id', id],
    ['장부', `${state}, ${shouldReward(ledger, day) ? '펼치면 지급' : '다시 지급 안 함'}`],
  ];
}
