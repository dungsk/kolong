// rooms.html: a dark building whose windows light up as the rooms are visited. Only the visited ids are kept.
import { FLOORS } from './rooms.js';

const $ = id => document.getElementById(id), KEY = 'kolong-rooms-v1', ALL = FLOORS.flatMap(([, rooms]) => rooms);
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } };
const visit = id => { const s = read().add(id); try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* storage is full or blocked: the link still opens */ } };

for (const [name, rooms] of FLOORS) {
  const list = el('ul', 'rooms');
  for (const [id, title, say, href, pic] of rooms) {
    const img = el('img'); img.src = pic; img.alt = ''; img.loading = 'lazy'; img.width = 300; img.height = 210;
    const a = el('a', '', el('span', 'window', img), el('b', '', title), el('small', '', say)); a.href = href; a.dataset.id = id;
    a.addEventListener('click', () => visit(id)); list.append(el('li', '', a));
  }
  $('floors').append(el('section', 'floor', el('h2', '', name), list));
}
function lights() {
  const on = read(), n = ALL.filter(([id]) => on.has(id)).length;
  for (const a of document.querySelectorAll('.rooms a')) { const lit = on.has(a.dataset.id); a.classList.toggle('lit', lit); a.setAttribute('aria-label', a.querySelector('b').textContent + (lit ? ', 가 본 방' : '')); }
  $('count').textContent = n === ALL.length ? '온 건물에 불이 켜졌다!' : n ? `${ALL.length}개 방 중에 ${n}개 불 켰다` : `방 ${ALL.length}개, 아직 다 깜깜함`;
  $('any').textContent = n === ALL.length ? '아무 방이나 또 가기' : '안 가 본 방 아무거나';
  $('say').textContent = n === ALL.length ? '전기세는 네가 내' : n > 20 ? '벌써 이만큼이나?' : n ? '불 켜니까 좋다' : '다 만들었으니 난 잔다';
}
$('any').addEventListener('click', () => {
  const on = read(), left = ALL.filter(([id]) => !on.has(id)), from = left.length ? left : ALL, [id, , , href] = from[Math.random() * from.length | 0]; visit(id); location.href = href;
});
addEventListener('pageshow', lights); lights();
