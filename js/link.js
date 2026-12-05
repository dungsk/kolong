// The meadow's optional login link. Without a login nothing here runs and the meadow lives on this device.
// With one (here, or already in another Korong app on this browser), every device of the account shares
// bones and upgrades through Drive "코롱이 평원/meadow.json". meadow.js exposes window.Meadow for this.
import { CLIENT_ID } from './config.js';
import { ST, kv, loadStore, persistNow, storeKey, put, live } from './store.js';
import { sync, sync$, onSync, hasToken, loadGsi, signIn } from './drive.js';
import { devKey, othersOf, mergeLevels, afterLogout } from './core.js';

const M = window.Meadow, $ = id => document.getElementById(id);
let dev = localStorage.getItem('kolong-device');
if (!dev) { dev = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); localStorage.setItem('kolong-device', dev); }
const MY = devKey(dev);

/* ---------- ledger ---------- */
const mine = () => ({ earned: Math.floor(M.ID.earned), spent: M.ID.spent, lv: M.ID.lv, owned: M.ID.owned || [] });
let lastPut = 0;
// called by meadow.js on every save (at most once a minute reaches the store) and on purchases (right away)
M.LINK.commit = force => {
  if (!ST.acct || (!force && Date.now() - lastPut < 60000)) return;
  lastPut = Date.now(); put('meadow', MY, mine());
};
function applyRemote() {
  const o = othersOf(live('meadow'), MY);
  const before = JSON.stringify(M.ID.lv);
  M.LINK.others = o.bones;
  M.ID.lv = mergeLevels(M.ID.lv, o.lv);
  M.ID.owned = [...new Set([...(M.ID.owned || []), ...o.owned])];
  M.refresh(JSON.stringify(M.ID.lv) !== before);
}
onSync(what => { if (what === 'remote') applyRemote(); renderAcct(); });

/* ---------- account ---------- */
async function link(acct) {
  ST.acct = acct; await kv.set('acct', acct); await kv.del('unlinked');
  await loadStore(); applyRemote();
  M.LINK.commit(true); await persistNow();
  sync(true); renderAcct();
}
async function unlink() {
  // only this meadow lets go of the account; the other apps (and the Google token) stay as they are
  await kv.del(storeKey()); await kv.del('acct'); await kv.set('unlinked', true);
  ST.acct = null; M.LINK.others = 0;
  Object.assign(M.ID, afterLogout(M.ID)); M.refresh(); M.save();
  M.toast('이 기기 평원만 남겼어요. 다시 로그인하면 이어져요', 3.5); renderAcct();
}

function renderAcct() {
  const box = $('acct'); if (!box) return;
  const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'buy'; b.textContent = label; b.onclick = fn; return b; };
  const p = document.createElement('p');
  if (!ST.acct) {
    p.textContent = '지금은 이 기기에만 저장돼요. 구글로 로그인하면 폰·PC 평원이 이어지고 드라이브에 백업돼요.';
    return box.replaceChildren(p, btn('구글로 로그인', async () => {
      try { await loadGsi(); const a = await signIn(); await link(a); M.toast('연결됐어요! 다른 기기 평원과 이어져요', 3); }
      catch (e) { M.toast('로그인을 마치지 못했어요. 팝업이 막혔다면 허용해 주세요', 3.5); }
    }));
  }
  const t = sync$.busy ? '드라이브에 올리는 중…' : !hasToken() ? '연결이 잠깐 끊겼어요(누르면 다시 연결)' : sync$.err ? '드라이브에 못 올렸어요' :
    sync$.last ? `드라이브에 저장됨 ${new Date(sync$.last).toTimeString().slice(0, 5)}` : '';
  p.textContent = `${ST.acct.email}로 연결됨${t ? ' · ' + t : ''}`;
  box.replaceChildren(p, btn('지금 동기화', () => { M.LINK.commit(true); sync(true); }), btn('연결 끊기', unlink));
}
$('shopBtn').addEventListener('click', renderAcct);

/* ---------- boot ---------- */
if (CLIENT_ID) {
  ST.acct = (await kv.get('acct')) || null;
  if (!ST.acct && !(await kv.get('unlinked'))) {
    // logged in to another Korong app on this browser: link quietly with the same account
    let tok = null; try { tok = JSON.parse(localStorage.getItem('kolong-tok') || 'null'); } catch (e) {}
    if (tok && tok.email) ST.acct = { email: tok.email, name: tok.email };
    if (ST.acct) await kv.set('acct', ST.acct);
  }
  if (ST.acct) { await loadStore(); applyRemote(); M.LINK.commit(true); sync(false); loadGsi().catch(() => {}); }
}
addEventListener('pagehide', () => { if (ST.acct) { M.LINK.commit(true); persistNow(); } });
