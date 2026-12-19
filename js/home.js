// The page around the meadow: the note box, what each feature has waiting, and the page taking the meadow's colours.
// A note only waits here (js/inbox.js); kolong-desk takes it in the next time it is opened.
import { readInput, drop, peek, isSend } from './inbox.js';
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
  box.value = ''; label(); news();
  toast(link ? '공부함에 담았어요' : '메모했어요', 2.5);
});

/* ---------- what is waiting in the desk ---------- */
function news() {
  let sum = null; try { sum = JSON.parse(localStorage.getItem('kolong-desk-sum')); } catch (e) {}
  const due = dueCount(sum, new Date()), todo = +sum?.todo || 0;
  const kinds = peek().map(n => readInput(n.text)?.kind), memos = kinds.filter(k => k === 'memo').length, links = kinds.filter(k => k === 'links').length;
  $('dueBadge').hidden = !due; $('dueBadge').textContent = due;
  $('studyLine').textContent = due ? `복습할 것 ${due}개` : todo + links ? `볼 것 ${todo + links}개` : '영상 보고 한 줄씩';
  $('memoLine').textContent = memos ? `새 메모 ${memos}개` : '적어 둔 것 찾기';
}

/* ---------- the page is the same land as the meadow ---------- */
let shown = '';
function paint() {
  const { grass, night } = window.Meadow.look(), now = grass + night;
  if (now === shown) return;
  shown = now;
  document.documentElement.style.setProperty('--grass', grass);
  document.documentElement.classList.toggle('night', night);
}

const wake = () => { news(); paint(); };
wake(); label();
setInterval(paint, 1000); // another map or another hour
addEventListener('pageshow', wake);
addEventListener('storage', e => { if (e.key === 'kolong-desk-sum' || e.key === 'kolong-inbox') news(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

$('snackGame').addEventListener('click', () => $('playBtn').click());
