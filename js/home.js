// The meadow as a home screen: the note box above the dock, the games and more sheets, the review badge.
// A note only waits here (js/inbox.js); kolong-desk takes it in the next time it is opened.
import { readInput, drop, isSend } from './inbox.js';
import { dueCount } from './core.js';

const $ = id => document.getElementById(id);
const toast = (msg, secs) => window.Meadow.toast(msg, secs);

/* ---------- the note box ---------- */
const box = $('noteBox');
const isLink = () => readInput(box.value)?.kind === 'links';
const label = () => { $('noteBtn').textContent = isLink() ? '담기' : '메모'; };
box.addEventListener('input', label);
box.addEventListener('keydown', e => { if (isSend(e)) { e.preventDefault(); $('noteForm').requestSubmit(); } });
$('noteForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!readInput(box.value)) return box.focus();
  const link = isLink();
  if (!drop(box.value)) return toast('적어 두지 못했어요. 기기 저장 공간을 확인해 주세요', 4);
  box.value = ''; label();
  toast(link ? '공부함에 담았어요' : '메모했어요', 2.5);
});

/* ---------- sheets ---------- */
for (const [id, opener] of [['games', 'gamesBtn'], ['more', 'moreBtn']]) {
  const sheet = $(id), close = () => { sheet.hidden = true; $(opener).focus(); };
  $(opener).addEventListener('click', () => { sheet.hidden = false; $(id + 'Close').focus(); });
  $(id + 'Close').addEventListener('click', close);
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) close(); });
}
$('snackGame').addEventListener('click', () => { $('games').hidden = true; $('playBtn').click(); });

/* ---------- the review badge ---------- */
function badge() {
  let sum = null; try { sum = JSON.parse(localStorage.getItem('kolong-desk-sum')); } catch (e) {}
  const n = dueCount(sum, new Date());
  $('dueBadge').hidden = !n; $('dueBadge').textContent = n;
  $('studyLink').setAttribute('aria-label', n ? `공부, 복습할 것 ${n}개` : '공부');
}
badge();
addEventListener('pageshow', () => { badge(); label(); });
addEventListener('storage', e => { if (e.key === 'kolong-desk-sum') badge(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) badge(); });
