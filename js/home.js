// The page around the meadow: the note box, what each feature has waiting, and the page taking the meadow's colours.
// A note only waits here (js/inbox.js); kolong-desk takes it in the next time it is opened.
import { readInput, drop, peek, isSend } from './inbox.js';
import { dueCount } from './core.js';
import { dress, icon } from './wear.js';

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
  let book = null; try { book = JSON.parse(localStorage.getItem('kolong-school-v1')); } catch (e) {}
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, pages = Object.values(book?.skills || {}).filter(s => s?.lv && s.due <= today).length;
  if (pages) $('moneyLine').textContent = `오늘 복습 ${pages}장`;
  $('memoLine').textContent = memos ? `새 메모 ${memos}개` : '적어 둔 것 찾기';
}

/* ---------- the mall: what Korong wears, and what is in the bankbook ---------- */
const left = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
let worn = null;
window.Meadow.dress = (g, pose, w, h) => dress(g, pose, w, h, worn);
function mall() {
  worn = left('kolong-wear');
  const money = +left('kolong-mall-sum')?.money || 0;
  $('mallLine').textContent = money > 0 ? `통장에 ${money.toLocaleString('ko-KR')}원` : '공부하고 번 월급으로 플렉스';
}
{
  const g = $('mallGoods').getContext('2d');
  for (const [id, x, y, size] of [['tote', 100, 118, 168], ['crown', 290, 128, 168], ['shades', 468, 130, 150]]) icon(g, id, x, y, size);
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

const wake = () => { news(); mall(); paint(); };
wake(); label();
setInterval(paint, 1000); // another map or another hour
addEventListener('pageshow', wake);
addEventListener('storage', e => { if (e.key === 'kolong-desk-sum' || e.key === 'kolong-inbox') news(); if (e.key === 'kolong-wear' || e.key === 'kolong-mall-sum') mall(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

$('snackGame').addEventListener('click', () => $('playBtn').click());
