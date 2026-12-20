// friends.html: the people of the meadow and their comics. The last words of a comic can be the reader's own.
import { CAST, IDS, MOODS, pic } from './friends.js';
import { BOOKS, ALL } from './toon-data.js';
import { drawCut, drawToon, aloud } from './toon.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; }, SEEN = 'kolong-toon-seen';
const seen = (() => { try { const a = JSON.parse(localStorage.getItem(SEEN)); return new Set(Array.isArray(a) ? a : []); } catch { return new Set(); } })();
const show = id => { for (const m of ['home', 'read']) $(m).hidden = m !== id; $(id).focus({ preventScroll: true }); scrollTo(0, 0); };
let at = 0, last = '';

// ---- everybody on the grass: a tap makes them say their line and change their face
const ORDER = ['manse', 'mungchi', 'neo', 'kko', 'naengi', 'hwik', 'korong'];
for (const id of ORDER) {
  let n = 0; const img = el('img', { src: pic(id), alt: '' }), b = el('button', { type: 'button', className: id, ariaLabel: CAST[id].name }, img);
  b.addEventListener('click', () => { const c = CAST[id], mood = MOODS[++n % MOODS.length]; if (id !== 'korong') img.src = pic(id, mood); for (const x of $('crowd').children) x.classList.toggle('on', x === b); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    $('bio').replaceChildren(el('b', {}, `${c.name}, ${c.kind}`), el('q', {}, c.says), el('span', {}, `${c.line}. 좋아하는 건 ${c.likes}, 싫어하는 건 ${c.hates}.`)); });
  $('crowd').append(b);
}
$('bio').textContent = `친구가 ${IDS.length - 1}마리 생겼어요. 위에서 아무나 눌러 보세요.`;

// ---- the comics
function list() {
  let i0 = 0; $('books').replaceChildren(...BOOKS.flatMap(([book, l]) => { const from = i0; i0 += l.length; return [el('h2', {}, book), el('ol', { className: 'toons' }, ...l.map(([name, cuts], k) => one(name, cuts, from + k)))]; }));
}
function one(name, cuts, i) {
  const c = el('canvas'); drawCut(c, { ...cuts[0], say: [], cap: '' }); return el('li', { className: seen.has(i) ? 'seen' : '' }, el('button', { type: 'button', onclick: () => read(i) }, c, el('b', {}, name), el('span', {}, `${i + 1}화${seen.has(i) ? ', 봤음' : ''}`)));
}
function read(i) {
  at = i; last = ''; seen.add(i); try { localStorage.setItem(SEEN, JSON.stringify([...seen])); } catch { /* private window */ } try { count('toon'); } catch { /* counter blocked */ }
  const [name, cuts] = ALL[i]; $('title').textContent = name; $('no').textContent = `${i + 1}화`; $('word').value = '';
  $('cuts').replaceChildren(...cuts.map(c => { const v = el('canvas', { ariaLabel: aloud(c) }); v.setAttribute('role', 'img'); drawCut(v, c); pop.observe(v); return v; }));
  $('next').textContent = i + 1 < ALL.length ? `다음 화, ${ALL[i + 1][0]}` : '처음부터 다시 보기'; history.replaceState(null, '', `#${i + 1}`); show('read');
}
const pop = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); pop.unobserve(e.target); } }), { threshold: .25 });
$('line').addEventListener('submit', async e => { e.preventDefault(); last = $('word').value.trim(); document.activeElement?.blur(); const cuts = ALL[at][1], v = $('cuts').lastChild; await drawCut(v, cuts.at(-1), last); v.ariaLabel = last || '원래 대사'; v.classList.remove('in'); void v.offsetWidth; v.classList.add('in'); v.scrollIntoView({ block: 'center' }); });
$('next').addEventListener('click', () => read((at + 1) % ALL.length)); $('back').addEventListener('click', () => { history.replaceState(null, '', location.pathname); list(); show('home'); });
$('send').addEventListener('click', async () => {
  const b = $('send'), label = b.textContent, tell = s => { b.textContent = s; setTimeout(() => { b.textContent = label; }, 2000); }, url = `${location.origin}${location.pathname}#${at + 1}`, say = last ? `마지막 대사 내가 썼어. ${ALL[at][0]}` : `${ALL[at][0]} (${ALL[at][2]} ${at + 1}화)`;
  try {
    const c = await drawToon(ALL[at], at + 1, last, ALL[at][2]), blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)), pic1 = new File([blob], 'toon.jpg', { type: 'image/jpeg' });
    if (navigator.share) { const d = { text: `${say}\n${url}` }; if (navigator.canShare?.({ files: [pic1] })) d.files = [pic1]; await navigator.share(d); return; }
    const a = el('a', { href: URL.createObjectURL(blob), download: 'toon.jpg' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); tell('그림으로 저장했어요');
  } catch (e) { if (e.name !== 'AbortError') tell('화면을 캡처해서 보내 주세요'); }
});
const go = () => { const n = Number(location.hash.slice(1)); if (Number.isInteger(n) && n >= 1 && n <= ALL.length) read(n - 1); else { list(); show('home'); } };
addEventListener('hashchange', go); go();
