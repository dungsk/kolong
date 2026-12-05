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
