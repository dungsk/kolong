// The meadow's developer notes (?dev=1 only). meadow.js is a plain script, so this small module hooks the shared
// js/devnotes.js onto the page. Without ?dev=1 it does nothing: no notes element, no stylesheet, no localStorage read.
// Assumptions: a window is "open" when its element exists and is not [hidden] (how meadow.js and fortune-ui.js show them);
// the notes open from a small 메모 button as an overlay with its own scroll. The page itself never scrolls, because a drag
// on the meadow canvas would also drop treats or pet Korong (verify-report-2, item 2).
import { mountDevNotes } from './devnotes.js';

// [element id, screen name], top-most first: the fortune sheet (z-index 6) opens over the others;
// gameLayer and placeBar share z-index 5 and the game comes later in index.html, so it wins
export const WINDOWS = [
  ['fortune', '운세 쪽지'], ['shop', '상점'], ['maps', '지도'], ['decor', '꾸미기'], ['games', '게임'], ['more', '더보기'], ['gameLayer', '간식 캐치'], ['placeBar', '꾸미기'],
];
export function screenName(openIds) {
  const hit = WINDOWS.find(([id]) => openIds.includes(id));
  return hit ? hit[1] : '평원';
}

if (new URLSearchParams(globalThis.location?.search || '').get('dev') === '1') {
  const openIds = () => WINDOWS.map(([id]) => id).filter(id => { const n = document.getElementById(id); return n && !n.hidden; });
  const make = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
  const root = document.createElement('div');
  root.id = 'meadowDevNotes';
  const openBtn = make('button', 'md-open', '메모'); openBtn.type = 'button';
  const panel = make('div', 'md-panel'); panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '개발자 메모');
  const close = make('button', 'md-close', '닫기'); close.type = 'button';
  const body = document.createElement('div');
  panel.append(close, body); root.append(openBtn, panel);
  (document.getElementById('wrap') || document.body).appendChild(root);
  const notes = mountDevNotes(body, { app: '평원', screen: () => screenName(openIds()) });
  openBtn.addEventListener('click', () => { panel.hidden = false; notes.refresh(); close.focus(); });
  close.addEventListener('click', () => { panel.hidden = true; openBtn.focus(); });
  // a window opening or closing flips its hidden attribute; fortune-ui.js may add its window after this runs.
  // Other hidden flips (toast, the notes' own parts) leave the name as is, so they cause no redraw.
  let shown = screenName(openIds());
  const seen = new MutationObserver(() => {
    const now = screenName(openIds());
    if (now !== shown) { shown = now; notes.refresh(); }
  });
  seen.observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
}
