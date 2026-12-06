// The meadow's fortune slip screen: draws only. What the slip says and whether to pay comes from js/fortune.js.
// Assumptions: the day is recomputed on every open (midnight rollover); the slip itself is never stored.
// The reward goes into the shared kolong-bones ledger and window.Meadow.collect() pays it (deduped by id).
import { dayKey, drawFortune, shouldReward, withReward, againLine, onUnfold, msToMidnight, isDev, fortuneDev, REWARD } from './fortune.js';

const POSE = { daegil: 'main-hearts', junggil: 'love', gil: 'curious', sogil: 'surprised', josim: 'tired' };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// same key and recipe as js/link.js, so the login link and the slip agree on the device
function device() {
  try {
    let d = localStorage.getItem('kolong-device');
    if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); localStorage.setItem('kolong-device', d); }
    return d;
  } catch (e) { return 'guest'; }
}
function ledger() {
  try { return JSON.parse(localStorage.getItem('kolong-bones')) || {}; } catch (e) { return {}; }
}
// false when the write throws (storage full or blocked): then nothing was queued and the same day can try again
function saveLedger(l) {
  try { localStorage.setItem('kolong-bones', JSON.stringify(l)); return true; } catch (e) { console.warn('[fortune] ledger write failed'); return false; }
}

const btn = el('button', null, '운세 쪽지');
btn.id = 'fortuneBtn'; btn.type = 'button';
const home = document.getElementById('locationActions');
if (home) home.appendChild(btn); else { btn.classList.add('alone'); (document.getElementById('wrap') || document.body).appendChild(btn); }

const box = el('div'); box.id = 'fortune'; box.hidden = true;
box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '운세 쪽지');
const sheet = el('div', 'sheet');
const head = el('div', 'shopHead'); head.appendChild(el('b', null, '운세 쪽지'));
const close = el('button', null, '닫기'); close.id = 'fortuneClose'; close.type = 'button';
head.appendChild(close);
const say = el('p', 'fortuneSay');
const korong = el('img', 'fortuneKorong'); korong.alt = '';
const slip = el('button', 'fortuneSlip'); slip.type = 'button';
const body = el('div', 'fortuneBody');
const gift = el('p', 'fortuneGift');
sheet.append(head, say, korong, slip, body, gift, el('p', 'note', '재미로 보는 운빨이에요'));
box.appendChild(sheet);
(document.getElementById('wrap') || document.body).appendChild(box);

// ?dev=1: the steps behind the slip on screen. Built only then, so normal pages get no element at all.
// The shared developer-notes block (js/devnotes.js, coming later) is meant to go right after this one.
const devBox = isDev(location.search) ? el('details', 'devpanel') : null;
if (devBox) { devBox.open = true; sheet.appendChild(devBox); }
function drawDev(day, dev) {
  if (!devBox) return;
  const ms = msToMidnight(new Date());
  const rows = [...fortuneDev(dev, day, ledger()), ['다음 자정까지', `${Math.floor(ms / 3600e3)}시간 ${Math.floor(ms / 60e3) % 60}분`]];
  const table = el('table');
  for (const [k, v] of rows) { const tr = el('tr'); tr.append(el('th', null, k), el('td', null, v)); table.appendChild(tr); }
  // the dim layer covers the meadow's 메모 button (js/meadow-dev.js), so the panel offers its own way in
  const memo = el('button', 'devMemo', '메모 열기'); memo.type = 'button';
  memo.addEventListener('click', () => document.querySelector('#meadowDevNotes .md-open')?.click());
  devBox.replaceChildren(el('summary', null, '개발자 보기'), table, memo);
}

function label() { btn.textContent = shouldReward(ledger(), dayKey(new Date())) ? '운세 쪽지' : '오늘 쪽지'; }

function fill(f) {
  body.replaceChildren();
  const stamp = el('div', 'fortuneStamp', f.gradeName); stamp.dataset.grade = f.grade;
  body.append(stamp, el('p', 'fortuneLine', f.line));
  const dl = el('dl', 'fortuneLuck');
  const row = (k, v) => { const w = el('div'); w.append(el('dt', null, k), v); dl.appendChild(w); };
  const color = el('dd'); const dot = el('span', 'fortuneDot'); dot.style.setProperty('--dot', f.color.hex);
  color.append(dot, document.createTextNode(f.color.name));
  row('행운의 색', color);
  row('행운의 숫자', el('dd', null, String(f.number)));
  row('행운의 음식', el('dd', null, f.food));
  row('오늘 해 볼 일', el('dd', null, f.todo));
  body.appendChild(dl);
}

let today = null; // { day, first } for the slip on screen
function unfold() {
  if (!today || slip.hidden) return;
  const act = onUnfold(today.day, dayKey(new Date()), ledger());
  if (act === 'redraw') {
    open();
    if (!slip.hidden) say.textContent = '날짜가 바뀌어서 새 쪽지를 물어 왔어요. 다시 눌러 봐요';
    return;
  }
  slip.hidden = true; body.hidden = false; sheet.classList.add('open');
  if (act === 'pay') {
    const next = withReward(ledger(), today.day);
    if (next && saveLedger(next)) {
      const day = today.day; // collect is async: redraw the dev rows once pending has moved to paid
      Promise.resolve(window.Meadow?.collect?.()).finally(() => drawDev(day, device()));
      gift.textContent = `뼈다귀 ${REWARD}개는 쪽지 심부름값이에요`;
    } else {
      gift.textContent = '뼈다귀를 저장하지 못했어요. 닫았다가 다시 열면 또 받을 수 있어요';
    }
    gift.hidden = false;
  }
  if (today.first) say.textContent = '쪽지를 펼쳤어요! 오늘 하루 이걸로 가요';
  drawDev(today.day, device());
  label();
}

function open() {
  const day = dayKey(new Date()), dev = device(), f = drawFortune(dev, day);
  const first = shouldReward(ledger(), day);
  today = { day, first };
  fill(f); drawDev(day, dev);
  korong.src = `sprites/${POSE[f.grade] || 'main'}.webp`;
  gift.hidden = true;
  if (first) {
    say.textContent = '코롱이가 쪽지를 물고 왔어요. 눌러서 펼쳐 봐요';
    slip.textContent = '접힌 쪽지'; slip.hidden = false; body.hidden = true; sheet.classList.remove('open');
  } else {
    say.textContent = againLine(dev, day);
    slip.hidden = true; body.hidden = false; sheet.classList.add('open');
  }
  box.hidden = false; label();
  (first ? slip : close).focus();
}
function shut() { box.hidden = true; today = null; label(); btn.focus(); }

btn.addEventListener('click', open);
slip.addEventListener('click', unfold);
close.addEventListener('click', shut);
box.addEventListener('click', e => { if (e.target === box) shut(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) shut(); });
addEventListener('storage', e => { if (e.key === 'kolong-bones') label(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) label(); });
// a tab left open over midnight: 오늘 쪽지 -> 운세 쪽지 (+1s so the new day has surely begun)
(function atMidnight() { setTimeout(() => { label(); atMidnight(); }, msToMidnight(new Date()) + 1000); })();
label();
