// Pure logic of the meadow's login link. No DOM, no storage, no network: checked by tests/core.test.mjs.
// Records in the 'meadow' collection: 'dev:<deviceId>' = one device's ledger {earned, spent, lv, ...},
// written only by that device, so "last writer wins" never mixes two devices' numbers.

export const devKey = id => 'dev:' + id;

// what the account's other devices add to this one: their bones left, their upgrades (highest level wins)
export function othersOf(records, myKey) {
  let bones = 0; const lv = {}, owned = new Set();
  for (const r of records) {
    if (!r.key.startsWith('dev:') || r.key === myKey) continue;
    bones += (+r.earned || 0) - (+r.spent || 0);
    for (const [k, v] of Object.entries(r.lv || {})) lv[k] = Math.max(lv[k] || 0, +v || 0);
    for (const m of r.owned || []) owned.add(m);
  }
  return { bones, lv, owned: [...owned] };
}
export function mergeLevels(mine, theirs) {
  const o = { ...mine };
  for (const [k, v] of Object.entries(theirs)) o[k] = Math.max(o[k] || 0, v);
  return o;
}
// leaving the account: keep only what this device can pay for itself, never a negative wallet
export const afterLogout = ({ earned, spent }) => ({ earned: Math.max(earned, spent), spent });

const GIFT_REACTIONS = {
  walk: { pose: 'main-hearts', face: 'love', line: '산책 선물이다! 같이 걷자', hearts: 4, hop: true },
  med: { pose: 'lying-small', face: 'tired', line: '명상 선물 받고 포근해졌어', hearts: 1 },
  diary: { pose: 'curious', face: 'curious', line: '노트 선물이다! 오늘은 어땠어?', hearts: 2, tilt: -.13 },
  saju: { pose: 'surprised', face: 'surprised', line: '사주 선물에 눈이 동그래졌어', hearts: 3 },
  bingo: { pose: 'main-hearts', face: 'love', line: '도장 찍었구나! 나 양 아니야', hearts: 3, hop: true },
  award: { pose: 'love', face: 'love', line: '상 받았다며? 나도 좀 보여 줘', hearts: 5, hop: true },
  three: { pose: 'main-hearts', face: 'love', line: '달력 뜯었구나! 사흘만 하면 돼', hearts: 3, hop: true },
  study: { pose: 'main-hearts', face: 'love', line: '공부 선물이다! 한 줄 쌓였네', hearts: 4, hop: true },
};

export function rewardReaction(id) {
  const name = String(id || '');
  const sep = name.indexOf(':');
  if (sep < 1) return null;
  const source = name.slice(0, sep);
  return Object.hasOwn(GIFT_REACTIONS, source) ? GIFT_REACTIONS[source]
    : source === 'walk-all' ? GIFT_REACTIONS.walk : null;
}

/* ---------- the study badge ---------- */
// sum: what kolong-desk left in kolong-desk-sum, {todo, due: ['YYYY-MM-DD', ...]}
export function dueCount(sum, now) {
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return Array.isArray(sum?.due) ? sum.due.filter(d => typeof d === 'string' && d <= day).length : 0;
}

/* ---------- rewards from the other apps (kolong-bones) into the wallet (korong-idle) ----------
   The wallet record keeps paid: {rewardId: n} for the ids it already counted, so one wallet write
   settles "increment + which ids" together. The ledger's paid is only a hint written after that.
   Assumption: an id in the ledger's paid but not in the wallet is old data from the collector that
   added first and recorded nothing, so it counts as already applied. */
const PAID_KEEP = 300;
const trimPaid = paid => Object.fromEntries(Object.entries(paid).slice(-PAID_KEEP));
export function applyRewards(wallet, ledger) {
  const paid = { ...(wallet.paid || {}) }, old = new Set(ledger.paid || []), gained = [];
  let earned = wallet.earned;
  for (const r of Array.isArray(ledger.pending) ? ledger.pending : []) {
    if (typeof r?.id !== 'string' || Object.hasOwn(paid, r.id) || old.has(r.id)) continue;
    const n = +r.n || 0; paid[r.id] = n; earned += n; gained.push(r);
  }
  const ids = new Set([...old, ...Object.keys(paid)]);
  return {
    wallet: { ...wallet, earned, paid: trimPaid(paid) },
    ledger: { ...ledger, paid: [...ids].slice(-PAID_KEEP), pending: [] },
    gained,
  };
}
// Before a tab saves its wallet: take the rewards another tab already paid into the stored one.
// Everything else stays this tab's own (idle bones, levels): only reward ids are merged.
export function mergeWallet(mine, stored) {
  const paid = { ...(mine.paid || {}) };
  let earned = mine.earned;
  for (const [id, n] of Object.entries(stored?.paid || {})) {
    if (Object.hasOwn(paid, id)) continue;
    paid[id] = n; earned += +n || 0;
  }
  return { ...mine, earned, paid: trimPaid(paid) };
}
// Read the latest stored wallet, merge it into ours and write, with no await in between.
// Returns the merged wallet so memory takes another tab's paid rewards too. Throws if the write fails.
export function saveWallet(storage, mine, key = 'korong-idle') {
  let stored = null; try { stored = JSON.parse(storage.getItem(key)); } catch (e) {}
  const merged = stored ? mergeWallet(mine, stored) : mine;
  storage.setItem(key, JSON.stringify(merged));
  return merged;
}
// Clear from the latest ledger only the ids the wallet holds (or the ledger already marks paid).
// Anything another tab queued meanwhile stays pending for the next run.
export function prunePending(ledger, paidIds) {
  const ids = new Set([...(ledger.paid || []), ...paidIds]);
  const pending = (Array.isArray(ledger.pending) ? ledger.pending : [])
    .filter(r => typeof r?.id === 'string' && !ids.has(r.id));
  return { ...ledger, paid: [...ids].slice(-PAID_KEEP), pending };
}

/* ---------- sync: a collection is split into Drive files by fileOf(key, value) ---------- */
export function itemsOfFile(map, f, fileOf) { const o = {}; for (const k in map) if (fileOf(k, map[k]) === f) o[k] = map[k]; return o; }
// Last writer wins per item (a deletion is an item too: {deleted, updated}).
// Mutates map. changed: local data took something from remote. push: remote lacks something newer we have.
export function mergeFile(map, f, remote, fileOf) {
  let changed = false, push = false;
  for (const k in remote) {
    const r = remote[k], l = map[k];
    if (!r || typeof r.updated !== 'number') continue;
    if (!l || r.updated > l.updated) { map[k] = r; changed = true; }
    else if (l.updated > r.updated) push = true;
  }
  for (const k in map) if (fileOf(k, map[k]) === f && !(k in remote)) push = true;
  return { changed, push };
}
