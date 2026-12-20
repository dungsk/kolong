// toon.html, the comic machine: choose two friends and what happened, and four cuts drop out. Words can be rewritten.
import { CAST, IDS, pic } from './friends.js';
import { TOPICS, TOPIC_IDS, pull, read, write } from './pull-data.js';
import { drawCut, drawToon, aloud } from './toon.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; }, KEY = 'kolong-pull-v1', any = l => l[Math.floor(Math.random() * l.length)];
const kept = (() => { try { const x = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(x?.names) ? x.names.map(n => String(n || '').slice(0, 8)) : ['', '']; } catch { return ['', '']; } })();
let p = { a: 'korong', b: 'naengi', topic: 'monday', n: 0, names: kept }, toon = null, guest = false;

function row(box, ids, key, face) {
  $(box).replaceChildren(...ids.map(id => { const b = el('button', { type: 'button', ariaLabel: face ? CAST[id].name : '', onclick: () => { p[key] = id; if (p.a === p.b) p[key === 'a' ? 'b' : 'a'] = any(IDS.filter(x => x !== id)); paint(); } }); if (face) b.append(el('img', { src: pic(id, id === 'korong' ? 'happy' : any(['happy', 'smug'])), alt: '' }), el('span', { textContent: CAST[id].name })); else b.textContent = TOPICS[id].name; b.dataset.id = id; return b; }));
}
const paint = () => { for (const [box, key] of [['who', 'a'], ['with', 'b'], ['what', 'topic']]) for (const b of $(box).children) b.setAttribute('aria-pressed', b.dataset.id === p[key]); $('na').placeholder = CAST[p.a].name; $('nb').placeholder = CAST[p.b].name; };
row('who', IDS, 'a', true); row('with', IDS, 'b', true); row('what', TOPIC_IDS, 'topic'); $('na').value = p.names[0]; $('nb').value = p.names[1];

function show() {
  toon = pull(p); $('title').textContent = toon[0]; $('from').hidden = !guest; history.replaceState(null, '', write(p));
  $('cuts').replaceChildren(...toon[1].map((c, i) => {
    const v = el('canvas', { ariaLabel: aloud(c) }), edit = el('div', { className: 'edit', hidden: true }), b = el('button', { type: 'button', className: 'cut', ariaExpanded: 'false', onclick: () => { edit.hidden = !edit.hidden; b.ariaExpanded = String(!edit.hidden); if (!edit.hidden) edit.querySelector('input').focus(); } }, v, el('span', { textContent: '대사 고치기' })); v.setAttribute('role', 'img'); b.style.animationDelay = `${i * .16}s`;
    for (const [k, [w, t]] of c.say.entries()) { const name = w === 0 ? p.names[0] || CAST[p.a].name : p.names[1] || CAST[p.b].name, input = el('input', { value: t, maxLength: 34, ariaLabel: `${name} 대사` }); input.addEventListener('input', () => { c.say[k][1] = input.value.trim() || '...'; drawCut(v, c); v.ariaLabel = aloud(c); }); edit.append(el('label', {}, el('b', { textContent: name }), input)); }
    drawCut(v, c); return el('li', {}, b, edit);
  }));
  $('out').hidden = false;
}
$('pull').addEventListener('click', () => {
  guest = false; p.names = [$('na').value.trim(), $('nb').value.trim()]; let n; do n = Math.floor(Math.random() * 1e5); while (n === p.n); p.n = n; try { localStorage.setItem(KEY, JSON.stringify({ names: p.names })); } catch { /* private window */ } try { count('pull'); } catch { /* counter blocked */ }
  $('machine').classList.remove('shake'); void $('machine').offsetWidth; $('machine').classList.add('shake'); show(); $('out').focus({ preventScroll: true }); $('title').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
});
$('dice').addEventListener('click', () => { p.a = any(IDS); p.b = any(IDS.filter(x => x !== p.a)); p.topic = any(TOPIC_IDS); paint(); $('pull').click(); });
$('send').addEventListener('click', async () => {
  const b = $('send'), label = b.textContent, tell = s => { b.textContent = s; setTimeout(() => { b.textContent = label; }, 2200); }, url = location.origin + location.pathname + write(p);
  try {
    const c = await drawToon(toon, '만화 자판기', '', '코롱이 만화 자판기'), blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)), file = new File([blob], 'toon.jpg', { type: 'image/jpeg' });
    if (navigator.share) { const d = { text: `${toon[0]}\n${url}` }; if (navigator.canShare?.({ files: [file] })) d.files = [file]; await navigator.share(d); return; }
    const a = el('a', { href: URL.createObjectURL(blob), download: 'toon.jpg' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); tell('그림으로 저장했어');
  } catch (e) { if (e.name !== 'AbortError') tell('화면을 캡처해서 보내 줘'); }
});
$('top').addEventListener('click', () => { $('machine').scrollIntoView({ block: 'start' }); $('pull').focus({ preventScroll: true }); });
const sent = read(location.hash); if (sent) { const mine = p.names; guest = true; p = sent; paint(); show(); p.names = sent.names; $('na').value = mine[0]; $('nb').value = mine[1]; $('title').scrollIntoView(); } else paint();
