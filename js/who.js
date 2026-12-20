// who.html: answer eight messages in the friends' group chat and see whose answers they were.
import { CAST, IDS, pic } from './friends.js';
import { CHAT, ME, whoAmI, pairLine, readGuest } from './who-data.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; }, NAME = 'kolong-balance-name', INK = '#14294a', FONT = "'Pretendard Variable',Pretendard,sans-serif";
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(ok => setTimeout(ok, still ? 40 : ms)), show = id => { for (const m of ['start', 'room', 'done']) $(m).hidden = m !== id; $(id).focus({ preventScroll: true }); scrollTo(0, 0); };
let guest = readGuest(location.hash), name = '나', picks = [], run = 0, R = null;

function start() {
  run++; show('start'); let n; try { n = JSON.parse(localStorage.getItem(NAME)); } catch { /* first visit */ } $('name').value = typeof n === 'string' ? n : '';
  $('faces').replaceChildren(...(guest ? [guest.id] : ['mungchi', 'hwik', 'naengi', 'kko', 'neo']).map(id => el('img', { src: pic(id, 'smug'), alt: '' })));
  if (guest) { const jong = (guest.n.charCodeAt(guest.n.length - 1) - 0xac00) % 28 > 0; $('hi').textContent = `${guest.n}${jong ? '은' : '는'} ${CAST[guest.id].name} 과래요. 나는 누구고, 우리는 어떤 사이일까요?`; }
}
$('join').addEventListener('submit', e => { e.preventDefault(); document.activeElement?.blur(); name = $('name').value.trim().replace(/~/g, '') || '나'; try { localStorage.setItem(NAME, JSON.stringify(name === '나' ? '' : name)); } catch { /* private window */ } try { count('who'); } catch { /* counter blocked */ } chat(); });
$('quit').addEventListener('click', start); $('again').addEventListener('click', () => { guest = null; history.replaceState(null, '', location.pathname); $('hi').textContent = '평원 단톡방에 초대됐어요. 답장 여덟 번이면 들켜요.'; start(); });

const end = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: still ? 'auto' : 'smooth' });
function says(id, words, mood = 'happy') { const img = el('img', { src: pic(id, mood), alt: '' }); img.style.setProperty('--t', CAST[id].tint); $('log').append(el('li', {}, img, el('div', {}, el('small', {}, CAST[id].name), el('p', {}, words)))); end(); }
async function chat() {
  const my = ++run; picks = []; show('room'); $('log').replaceChildren(); $('picks').replaceChildren(); says('korong', `${name} 왔다! 얘들아 인사해!`); await wait(650);
  for (const [who, words, answers] of CHAT) {
    if (my !== run) return; says(who, words, who === 'korong' ? 'cry' : who === 'mungchi' ? 'cry' : 'happy'); const order = answers.map((_, i) => i); for (let j = 3; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [order[j], order[r]] = [order[r], order[j]]; }
    const i = await new Promise(ok => { $('picks').replaceChildren(...order.map(k => el('button', { type: 'button', textContent: answers[k][0], onclick: () => ok(k) }))); end(); });
    if (my !== run) return; picks.push(i); $('picks').replaceChildren(); $('log').append(el('li', { className: 'me' }, el('p', {}, answers[i][0]))); end(); await wait(420); if (my !== run) return; says(who, answers[i][2], answers[i][1] === who ? 'happy' : answers[i][1] === 'neo' ? 'mad' : 'wow'); await wait(900);
  }
  if (my === run) finish();
}
function finish() {
  run++; R = whoAmI(picks); const c = CAST[R.id]; show('done'); $('poster').ariaLabel = `${name}은 ${c.name}. ${ME[R.id][0]}. ${ME[R.id][1]}`; poster($('poster'));
  $('us').hidden = !guest; if (guest) { $('us').children[0].replaceChildren(el('img', { src: pic(guest.id), alt: '' }), el('img', { src: pic(R.id), alt: '' })); $('us').children[1].textContent = `${guest.n}, 그리고 ${name}`; $('us').children[2].textContent = pairLine(guest.id, R.id); }
  const tie = (id, h, s, mood = 'happy') => el('article', {}, el('img', { src: pic(id, mood), alt: '' }), el('div', {}, el('h2', {}, h), el('p', {}, s))), others = IDS.filter(id => id !== R.id);
  $('ties').replaceChildren(tie(R.id, `여덟 번 중 ${R.n}번, ${c.name}처럼 말했어요`, ME[R.id][2], 'smug'), ...(R.second ? [tie(R.second, `속에는 ${CAST[R.second].name}도 살아요`, `${ME[R.second][1]}. 졸리거나 배고프면 이쪽이 나와요.`)] : []), ...others.map(id => tie(id, `${CAST[id].name}를 만나면`.replace(/([가-힣])를/, (m, w) => w + ((w.charCodeAt(0) - 0xac00) % 28 ? '을' : '를')), pairLine(R.id, id), id === 'neo' ? 'smug' : 'happy')));
}
async function poster(canvas) {
  const c = CAST[R.id], im = new Image(); im.src = pic(R.id); await Promise.all([im.decode(), document.fonts?.load(`900 40px ${FONT}`, '나는').catch(() => {})]); canvas.width = 1080; canvas.height = 1350; const g = canvas.getContext('2d');
  const say = (s, y, size, color = INK, w = 900) => { g.font = `${w} ${size}px ${FONT}`; const m = g.measureText(s).width; if (m > 980) g.font = `${w} ${size * 980 / m}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = color; g.fillText(s, 540, y); };
  g.fillStyle = c.tint; g.fillRect(0, 0, 1080, 1350); g.save(); g.translate(540, 720); g.fillStyle = '#ffffff70'; for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(-50, -190); g.lineTo(0, -1100); g.lineTo(50, -190); g.fill(); } g.restore();
  say(`${name}의 정체는`, 118, 56); say(c.name, 288, 180); const h = 700, w = h * im.width / im.height; g.drawImage(im, 540 - w / 2, 330, w, h); g.fillStyle = '#fffdf6'; g.fillRect(0, 1068, 1080, 282); g.fillStyle = INK; g.fillRect(0, 1062, 1080, 8);
  say(ME[R.id][0], 1162, 72); say(ME[R.id][1], 1232, 46, INK, 700); say(`"${c.says}"`, 1306, 42, '#c93a2b', 800); return canvas;
}
$('send').addEventListener('click', async () => {
  const b = $('send'), label = b.textContent, tell = s => { b.textContent = s; setTimeout(() => { b.textContent = label; }, 2000); }, url = `${location.origin}${location.pathname}#w=${encodeURIComponent(`${name === '나' ? '친구' : name}~${R.id}`)}`, say = `나는 "${CAST[R.id].name}"래. ${ME[R.id][0]}. 너는 누구 나오나 해 봐, 우리 사이도 나와`;
  try {
    const blob = await new Promise(ok => $('poster').toBlob(ok, 'image/png')), p = new File([blob], 'who.png', { type: 'image/png' });
    if (navigator.share) { const d = { text: `${say}\n${url}` }; if (navigator.canShare?.({ files: [p] })) d.files = [p]; await navigator.share(d); return; }
    await navigator.clipboard.writeText(`${say}\n${url}`); tell('글과 링크를 복사했어요');
  } catch (e) { if (e.name !== 'AbortError') tell('화면을 캡처해서 보내 주세요'); }
});
addEventListener('hashchange', () => { guest = readGuest(location.hash); start(); });
start();
