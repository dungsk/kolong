// npm test: the meadow's daily fortune slip (js/fortune.js, js/fortune-texts.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../js/fortune.js';
import * as T from '../js/fortune-texts.js';

const days = n => Array.from({ length: n }, (_, i) => F.dayKey(new Date(2026, 0, 1 + i)));

test('1. same device and day give the same slip, every time', () => {
  const a = F.drawFortune('dev-abc', '2026-12-06');
  for (let i = 0; i < 100; i++) assert.deepEqual(F.drawFortune('dev-abc', '2026-12-06'), a);
  for (const k of ['grade', 'gradeName', 'line', 'color', 'number', 'food', 'todo']) assert.ok(a[k] !== undefined && a[k] !== '', k);
  assert.ok(Number.isInteger(a.number) && a.number >= 1 && a.number <= 99);
});

test('2. another day or another device changes the slip', () => {
  const year = days(365).map(d => F.drawFortune('dev-abc', d));
  const lines = new Set(year.map(f => f.line));
  const todos = new Set(year.map(f => f.todo));
  assert.ok(lines.size >= 40, `only ${lines.size} different lines in a year`);
  assert.ok(todos.size >= 20, `only ${todos.size} different todos in a year`);
  let same = 0;
  for (let i = 1; i < year.length; i++) if (JSON.stringify(year[i]) === JSON.stringify(year[i - 1])) same++;
  assert.equal(same, 0, 'two days in a row gave the identical slip');
  const devs = Array.from({ length: 50 }, (_, i) => F.drawFortune('dev-' + i, '2026-12-06').line);
  assert.ok(new Set(devs).size >= 20, 'devices on the same day get too similar slips');
});

test('3. midnight: 23:59:59 and 00:00:00 are different days and different rewards', () => {
  const before = new Date(2026, 11, 6, 23, 59, 59), after = new Date(2026, 11, 7, 0, 0, 0);
  assert.equal(F.dayKey(before), '2026-12-06');
  assert.equal(F.dayKey(after), '2026-12-07');
  assert.notEqual(F.rewardId(F.dayKey(before)), F.rewardId(F.dayKey(after)));
  assert.equal(F.rewardId('2026-12-06'), 'fortune:2026-12-06');
  assert.equal(F.dayKey(new Date(2026, 0, 5)), '2026-01-05', 'zero padded');
});

test('4. grade odds stay within 3 points of the plan over 20000 seeds', () => {
  const count = Object.fromEntries(F.GRADES.map(g => [g.id, 0]));
  const ds = days(400);
  let n = 0;
  for (let d = 0; d < 50; d++) for (const day of ds) { count[F.drawFortune('dev-' + d, day).grade]++; n++; }
  assert.equal(n, 20000);
  const sum = F.GRADES.reduce((a, g) => a + g.p, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9, 'grade odds add up to 1');
  assert.deepEqual(F.GRADES.map(g => [g.name, g.p]), [['대길', .12], ['중길', .22], ['길', .30], ['소길', .24], ['조심', .12]]);
  for (const g of F.GRADES) {
    const share = count[g.id] / n;
    assert.ok(Math.abs(share - g.p) <= 0.03, `${g.id} ${share.toFixed(3)} vs ${g.p}`);
  }
});

test('5. the reward is paid once per day: shouldReward / withReward', () => {
  const day = '2026-12-06', id = F.rewardId(day);
  assert.equal(F.shouldReward({}, day), true);
  assert.equal(F.shouldReward(null, day), true);
  assert.equal(F.shouldReward({ paid: ['diary:x'], pending: [] }, day), true);
  assert.equal(F.shouldReward({ paid: [id] }, day), false);
  assert.equal(F.shouldReward({ pending: [{ id, n: 10 }] }, day), false);
  assert.equal(F.shouldReward({ paid: [id] }, '2026-12-07'), true);
  const led = { paid: ['diary:x'], pending: [{ id: 'walk:y', n: 3 }] };
  const next = F.withReward(led, day);
  assert.deepEqual(next.pending, [{ id: 'walk:y', n: 3 }, { id, n: 10, why: '운세 쪽지' }]);
  assert.deepEqual(next.paid, ['diary:x']);
  assert.deepEqual(led.pending, [{ id: 'walk:y', n: 3 }], 'input ledger is not mutated');
  assert.equal(F.withReward(next, day), null, 'second time: nothing to add');
  assert.equal(F.REWARD, 10);
});

/* ---------- 6. the sentences ---------- */
const FORBIDDEN = ['흉', '불길', '재앙', '죽', '망하', '망쳐', '사고', '아프', '다치', '위험', '불운', '최악', '큰일',
  '중요합니다', '중요해요', '여정', '다양한', '특별한 하루', '을 통해', '를 통해', '에 대해', '당신', '행운이 가득',
  '일진', '오행', '십신', '사주', '천간', '·', '—', '–',
  '액운', '화근', '재수 없', '대운', '세운', '용신', '기신', '삼재', '작은 변화가 큰', '하루를 만들어', 'ㆍ'];
const pools = {
  ...Object.fromEntries(Object.entries(T.LINES).map(([g, a]) => ['line:' + g, a])),
  color: T.COLORS.map(c => c.name), food: T.FOODS, todo: T.TODOS,
  again: T.AGAIN,
};
const LIMITS = { line: [14, 72], color: [2, 10], food: [2, 14], todo: [10, 48], again: [8, 40] };
const kind = k => k.split(':')[0];

test('6a. every grade has lines and pools meet the minimum size', () => {
  for (const g of F.GRADES) assert.ok((T.LINES[g.id] || []).length >= 12, `LINES.${g.id} needs 12+`);
  assert.ok(T.COLORS.length >= 15, 'COLORS 15+');
  assert.ok(T.FOODS.length >= 20, 'FOODS 20+');
  assert.ok(T.TODOS.length >= 25, 'TODOS 25+');
  assert.ok(T.AGAIN.length >= 4, 'AGAIN 4+');
  for (const c of T.COLORS) assert.match(c.hex, /^#[0-9a-f]{6}$/i, c.name);
});

test('6b. no empty, scary, cliche or saju words; no duplicates; fits the slip', () => {
  for (const [k, arr] of Object.entries(pools)) {
    assert.equal(new Set(arr).size, arr.length, `duplicate in ${k}`);
    const [lo, hi] = LIMITS[kind(k)];
    for (const s of arr) {
      assert.equal(typeof s, 'string');
      assert.ok(s.trim().length > 0 && s === s.trim(), `${k}: empty or padded "${s}"`);
      assert.ok(s.length >= lo && s.length <= hi, `${k}: length ${s.length} not in ${lo}..${hi}: ${s}`);
      for (const w of FORBIDDEN) assert.ok(!s.includes(w), `${k}: "${w}" in: ${s}`);
    }
  }
  const all = Object.values(T.LINES).flat();
  assert.equal(new Set(all).size, all.length, 'same line under two grades');
});

test('6c. lines do not all start the same way', () => {
  const all = Object.values(T.LINES).flat();
  const first = {};
  for (const s of all) { const w = s.split(/\s+/)[0]; first[w] = (first[w] || 0) + 1; }
  const [w, n] = Object.entries(first).sort((a, b) => b[1] - a[1])[0];
  assert.ok(n / all.length <= 0.1, `"${w}" starts ${n}/${all.length} lines`);
  for (const [g, arr] of Object.entries(T.LINES)) {
    const f = {};
    for (const s of arr) { const x = s.split(/\s+/)[0]; f[x] = (f[x] || 0) + 1; }
    assert.ok(Math.max(...Object.values(f)) <= 2, `${g}: one first word used 3+ times`);
  }
});

test('6d. lines do not keep ending the same way or forecasting the same way', () => {
  // Codex read the pool as "...날이에요 + ...해 봐요" over and over. Caps are set just above the rewritten pool
  // (worst grade: 4 of 13-14 lines share a last word, 1 uses 날이에요) so a new line that brings the pattern back fails.
  const last = s => s.replace(/[.!?]+$/, '').split(/\s+/).pop();
  const topEnding = arr => {
    const f = {};
    for (const s of arr) f[last(s)] = (f[last(s)] || 0) + 1;
    return Object.entries(f).sort((a, b) => b[1] - a[1])[0];
  };
  // the counter itself must see five different lines that end on the same word
  assert.deepEqual(topEnding(['밥을 먹어 봐요.', '산책 가 봐요!', '노래를 들어 봐요', '창문을 열어 봐요.', '물 한 잔 마셔 봐요.', '좋아요.']), ['봐요', 5]);
  for (const [g, arr] of Object.entries(T.LINES)) {
    const [w, n] = topEnding(arr);
    assert.ok(n <= 4, `${g}: ${n} lines end with "${w}", write a few as Korong's own remark instead`);
    const days = arr.filter(s => s.includes('날이에요')).length;
    assert.ok(days <= 2, `${g}: ${days} lines forecast with 날이에요`);
  }
  const warn = T.LINES.josim.filter(s => /기 쉬운|ㄹ 수 있어요|수 있어요|일 수 있/.test(s)).length;
  assert.ok(warn <= 1, `josim: ${warn} lines forecast a slip-up; say the easy thing to do first`);
  for (const s of T.AGAIN) assert.doesNotMatch(s, /내일 아침|자고 일어나/, 'AGAIN: the new slip comes when the date changes, not after sleep');
});

test('7. fortune.js and fortune-texts.js stay pure', () => {
  for (const f of ['js/fortune.js', 'js/fortune-texts.js']) {
    const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8')
      .split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
    assert.doesNotMatch(src, /\b(document|window|localStorage|sessionStorage|indexedDB|navigator)\b|\bfetch\(/, f);
    for (const m of src.matchAll(/^\s*import\b.*from '(.+)'/gm)) assert.ok(['./fortune-texts.js'].includes(m[1]), `${f} imports ${m[1]}`);
  }
});

test('8. reopening the same day: againLine is fixed for the day and comes from AGAIN', () => {
  const a = F.againLine('dev-abc', '2026-12-06');
  assert.ok(T.AGAIN.includes(a));
  for (let i = 0; i < 20; i++) assert.equal(F.againLine('dev-abc', '2026-12-06'), a);
  const seen = new Set(days(60).map(d => F.againLine('dev-abc', d)));
  assert.equal(seen.size, T.AGAIN.length, 'every AGAIN line shows up over two months');
});

test('9. midnight while the sheet is open: tapping the folded slip redraws instead of paying yesterday', () => {
  const id = F.rewardId('2026-12-07');
  assert.equal(F.onUnfold('2026-12-06', '2026-12-07', {}), 'redraw');
  assert.equal(F.onUnfold('2026-12-06', '2026-12-07', { paid: [id] }), 'redraw', 'date check comes first');
  assert.equal(F.onUnfold('2026-12-07', '2026-12-07', {}), 'pay');
  assert.equal(F.onUnfold('2026-12-07', '2026-12-07', null), 'pay');
  assert.equal(F.onUnfold('2026-12-07', '2026-12-07', { pending: [{ id, n: 10 }] }), 'show', 'another tab already queued it');
  assert.equal(F.onUnfold('2026-12-07', '2026-12-07', { paid: [id] }), 'show');
});

test('10. msToMidnight: when the button label must be recomputed', () => {
  assert.equal(F.msToMidnight(new Date(2026, 11, 6, 23, 59, 59)), 1000);
  assert.equal(F.msToMidnight(new Date(2026, 11, 6, 23, 59, 59, 999)), 1);
  assert.equal(F.msToMidnight(new Date(2026, 11, 6, 12, 0, 0)), 12 * 3600e3);
  assert.equal(F.msToMidnight(new Date(2026, 11, 31, 23, 0, 0)), 3600e3, 'year end');
  const d = new Date(2026, 11, 6, 0, 0, 0);
  assert.equal(F.dayKey(new Date(+d + F.msToMidnight(d))), '2026-12-07');
});

/* ---------- ?dev=1 panel ---------- */
test('11. isDev: only dev=1 turns it on', () => {
  for (const s of ['?dev=1', 'dev=1', '?a=2&dev=1']) assert.equal(F.isDev(s), true, s);
  for (const s of ['', null, undefined, '?dev=0', '?dev=true', '?dev', '?DEV=1', '?dev=1x']) assert.equal(F.isDev(s), false, String(s));
});

test('12. the dev panel and the slip share one roll; slips did not change when it was split out', () => {
  // pinned before rollFortune existed: the refactor must not move any roll
  const golden = [['dev-abc', '2026-12-06', 'sogil', '살구색', 96, '붕어빵'], ['mxb7', '2027-01-01', 'gil', '레몬색', 34, '비빔밥'],
    ['guest', '2026-02-28', 'junggil', '구름 회색', 13, '계란말이']];
  for (const [d, day, grade, color, number, food] of golden) {
    const f = F.drawFortune(d, day);
    assert.deepEqual([f.grade, f.color.name, f.number, f.food], [grade, color, number, food], `${d} ${day}`);
  }
  for (const day of days(120)) {
    const r = F.rollFortune('dev-abc', day), f = F.drawFortune('dev-abc', day);
    assert.equal(r.seed, F.seedOf('dev-abc', day));
    assert.equal(r.grade.id, f.grade);
    assert.equal(T.LINES[f.grade][r.line.i], f.line);
    assert.equal(T.COLORS[r.color.i], f.color);
    assert.equal(T.FOODS[r.food.i], f.food);
    assert.equal(T.TODOS[r.todo.i], f.todo);
    assert.equal(r.number, f.number);
    // the grade roll lands inside the interval of the grade it chose
    const k = F.GRADES.findIndex(g => g.id === f.grade);
    const lo = F.GRADES.slice(0, k).reduce((a, g) => a + g.p, 0);
    assert.ok(r.x >= lo - 1e-12 && (k === F.GRADES.length - 1 || r.x < lo + F.GRADES[k].p), `${day} x=${r.x}`);
  }
});

test('13. fortuneDev rows: what the panel shows, device masked, ledger state matches shouldReward', () => {
  const day = '2026-12-06', id = F.rewardId(day), dev = 'mxb71ejts4h6n';
  const rows = F.fortuneDev(dev, day, {});
  const get = k => rows.find(r => r[0] === k)?.[1];
  for (const r of rows) {
    assert.equal(r.length, 2);
    assert.ok(typeof r[1] === 'string' && r[1].length > 0, `${r[0]} empty`);
    assert.ok(!r[1].includes(dev), `${r[0]} shows the whole device id`);
  }
  assert.equal(get('날짜'), day);
  assert.equal(get('기기'), 'mxb7*********');
  const seed = F.seedOf(dev, day);
  assert.equal(get('시드'), `${seed} (0x${seed.toString(16).padStart(8, '0')})`);
  const f = F.drawFortune(dev, day);
  assert.ok(get('등급 구간').includes(`${f.gradeName} `) && get('등급 구간').includes('<-'), 'marks where x landed');
  assert.equal((get('등급 구간').match(/<-/g) || []).length, 1);
  assert.match(get('한마디'), new RegExp(`^\\d+번째 / ${T.LINES[f.grade].length}개$`));
  assert.match(get('행운의 숫자'), new RegExp(`^${f.number} `));
  assert.equal(get('보상 id'), id);
  assert.match(get('장부'), /^없음/);
  assert.match(get('장부'), /펼치면 지급/);
  assert.match(F.fortuneDev(dev, day, { pending: [{ id, n: 10 }] }).find(r => r[0] === '장부')[1], /^대기 중/);
  assert.match(F.fortuneDev(dev, day, { paid: [id] }).find(r => r[0] === '장부')[1], /^지급 끝/);
  assert.equal(F.fortuneDev('ab', day, null).find(r => r[0] === '기기')[1], '**', 'a short id is hidden whole');
  assert.equal(F.fortuneDev('abcd', day, null).find(r => r[0] === '기기')[1], '****');
  assert.equal(F.fortuneDev('abcde', day, null).find(r => r[0] === '기기')[1], 'abcd*');
});
