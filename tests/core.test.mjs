// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';

test('other devices add their bones left and their upgrades', () => {
  const recs = [
    { key: 'dev:me', earned: 500, spent: 100, lv: { flowers: 1 } },
    { key: 'dev:pc', earned: 1000, spent: 300, lv: { flowers: 3, ball: 1 }, owned: ['beach'] },
    { key: 'dev:tab', earned: 50, spent: 0, lv: { flowers: 2 }, owned: ['beach', 'snow'] },
    { key: 'pref', map: 'beach' },
  ];
  const o = C.othersOf(recs, C.devKey('me'));
  assert.equal(o.bones, 750);
  assert.deepEqual(o.lv, { flowers: 3, ball: 1 });
  assert.deepEqual(o.owned.sort(), ['beach', 'snow']);
  assert.deepEqual(C.mergeLevels({ flowers: 1, house: 2 }, o.lv), { flowers: 3, house: 2, ball: 1 });
});

test('nothing else: the meadow is this device alone', () => {
  assert.deepEqual(C.othersOf([], 'dev:me'), { bones: 0, lv: {}, owned: [] });
});

test('logging out never leaves a negative wallet', () => {
  assert.deepEqual(C.afterLogout({ earned: 100, spent: 800 }), { earned: 800, spent: 800 });
  assert.deepEqual(C.afterLogout({ earned: 900, spent: 800 }), { earned: 900, spent: 800 });
});

test('gift reactions distinguish the four apps and group both walk rewards', () => {
  const gifts = ['walk:daily', 'med:session', 'diary:entry', 'saju:reading'].map(C.rewardReaction);
  assert.equal(new Set(gifts.map(gift => gift.face)).size, 4);
  assert.equal(new Set(gifts.map(gift => gift.pose)).size, 4);
  assert.equal(C.rewardReaction('walk-all:daily'), gifts[0]);
  assert.equal(C.rewardReaction('walk'), null);
  assert.equal(C.rewardReaction('unknown:daily'), null);
  assert.equal(C.rewardReaction('constructor:daily'), null);
});

test('core provides what the shared drive.js imports', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../js/drive.js', import.meta.url), 'utf8');
  const names = src.match(/import \{([^}]+)\} from '\.\/core\.js'/)[1].split(',').map(s => s.trim());
  for (const n of names) assert.equal(typeof C[n], 'function', n);
});

/* rewards from the other apps: an id reaches the wallet exactly once, whatever the tabs do */
const wal = (earned, paid = {}) => ({ earned, spent: 0, paid });
const led = (pending, paid = []) => ({ pending, paid });
const R = (id, n = 10) => ({ id, n, why: 'x' });

test('a reward is applied once and recorded in the wallet itself', () => {
  const r = C.applyRewards(wal(100), led([R('fortune:1'), R('fortune:1'), R('walk:a', 5)]));
  assert.equal(r.wallet.earned, 115);
  assert.deepEqual(r.wallet.paid, { 'fortune:1': 10, 'walk:a': 5 });
  assert.deepEqual(r.gained.map(g => g.id), ['fortune:1', 'walk:a']);
  assert.deepEqual(r.ledger.pending, []);
  assert.deepEqual(r.ledger.paid.sort(), ['fortune:1', 'walk:a']);
});

test('two tabs collecting the same snapshot end with the reward once', () => {
  const snap = led([R('fortune:1')]);
  const a = C.applyRewards(wal(100), snap).wallet, b = C.applyRewards(wal(100), snap).wallet;
  assert.equal(C.mergeWallet(a, b).earned, 110);
  assert.equal(C.mergeWallet(b, a).earned, 110);
  // a tab that already holds the reward (merged from storage) does not apply it again
  assert.equal(C.applyRewards(a, snap).gained.length, 0);
});

test('a stale tab saving does not wipe a reward another tab paid', () => {
  const stale = wal(100);
  const stored = C.applyRewards(wal(100), led([R('fortune:1')])).wallet;
  const saved = C.mergeWallet(stale, stored);
  assert.equal(saved.earned, 110);
  assert.equal(saved.paid['fortune:1'], 10);
  assert.equal(stale.earned, 100, 'inputs are not mutated');
});

test('wallet write failed: the ledger is untouched, a rerun pays', () => {
  const ledger = led([R('fortune:1')]);
  C.applyRewards(wal(100), ledger); // result never persisted
  assert.equal(ledger.pending.length, 1);
  assert.equal(C.applyRewards(wal(100), ledger).wallet.earned, 110);
});

test('wallet written but ledger write failed: a rerun only clears the queue', () => {
  const w = C.applyRewards(wal(100), led([R('fortune:1')])).wallet;
  const r = C.applyRewards(w, led([R('fortune:1')]));
  assert.equal(r.wallet.earned, 110);
  assert.equal(r.gained.length, 0);
  assert.deepEqual(r.ledger.pending, []);
});

test('old data: paid in the ledger but not in the wallet counts as already applied', () => {
  const r = C.applyRewards({ earned: 100, spent: 0 }, led([R('fortune:1')], ['fortune:1']));
  assert.equal(r.wallet.earned, 100);
  assert.equal(r.gained.length, 0);
  assert.deepEqual(C.mergeWallet({ earned: 5, spent: 0 }, { earned: 9 }).earned, 5);
});

test('different rewards added at the same time are all kept', () => {
  const a = C.applyRewards(wal(100), led([R('walk:a', 5)])).wallet;
  const b = C.applyRewards(wal(100), led([R('saju:b', 7)])).wallet;
  const m = C.mergeWallet(a, b);
  assert.equal(m.earned, 112);
  assert.deepEqual(Object.keys(m.paid).sort(), ['saju:b', 'walk:a']);
  // a reward queued after the snapshot stays pending for the next run
  const r = C.applyRewards(a, led([R('walk:a', 5), R('diary:c', 3)], ['walk:a']));
  assert.equal(r.wallet.earned, 108);
  assert.deepEqual(r.ledger.pending, []);
});

// verify-report-4: the two lost-update races
const mem = (o = {}) => ({ o, getItem: k => (k in o ? o[k] : null), setItem(k, v) { this.o[k] = String(v); } });

test('stale tab B saving after tab A paid a reward keeps the +5', () => {
  const store = mem({ 'korong-idle': JSON.stringify(wal(100)) });
  const B = JSON.parse(store.getItem('korong-idle')); // B read before A paid
  const A = C.applyRewards(wal(100), led([R('walk:a', 5)])).wallet;
  store.setItem('korong-idle', JSON.stringify(A)); // A pays and clears the ledger
  const saved = C.saveWallet(store, { ...B, earned: B.earned + 2 }); // B earned 2 idle bones meanwhile
  const out = JSON.parse(store.getItem('korong-idle'));
  assert.equal(out.earned, 107);
  assert.equal(out.paid['walk:a'], 5);
  assert.equal(saved.earned, 107, 'memory takes the increment too');
});

test('an id queued while collecting stays pending: only paid ids are pruned', () => {
  const snap = led([R('walk:a', 5)]);
  const r = C.applyRewards(wal(100), snap);
  const latest = led([R('walk:a', 5), R('diary:b', 3)]); // another tab added b after the snapshot
  const pruned = C.prunePending(latest, Object.keys(r.wallet.paid));
  assert.deepEqual(pruned.pending.map(x => x.id), ['diary:b']);
  assert.ok(pruned.paid.includes('walk:a'));
  assert.equal(C.applyRewards(r.wallet, pruned).wallet.earned, 108, 'the next run pays b');
});

test('the study badge counts reviews due today or before, on this device\'s own date', () => {
  const sum = { todo: 2, due: ['2026-12-18', '2026-12-19', '2026-12-20'] };
  assert.equal(C.dueCount(sum, new Date(2026, 11, 19, 0, 5)), 2);
  assert.equal(C.dueCount(sum, new Date(2026, 11, 19, 23, 55)), 2);
  for (const bad of [null, {}, { due: 'x' }, { due: [null, 3] }]) assert.equal(C.dueCount(bad, new Date()), 0);
});
test('a study line has its own gift reaction', () => {
  assert.match(C.rewardReaction('study:2026-12-19:1').line, /공부/);
});
