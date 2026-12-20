// Draws Korong's friends: the same navy pen, shiny eyes and cheek strokes as Korong. node tools/friends.mjs <folder> writes SVG,
// and the pictures in friends/ are those files turned into webp (460x520, feet at y 500).
import { writeFileSync, mkdirSync } from 'node:fs';

const INK = '#14294a', W = 7;
const path = (d, fill = 'none', w = W, more = '') => `<path d="${d}" fill="${fill}" stroke="${w ? INK : 'none'}" stroke-width="${w}" ${more}/>`;
const oval = (x, y, rx, ry, fill, w = W, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${w ? INK : 'none'}" stroke-width="${w}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const tint = (d, c) => path(d, c, 0);

export const MOODS = ['happy', 'wow', 'smug', 'cry', 'mad', 'sleep'];
// x, y: the middle between the eyes. d: half the gap. snout draws the nose and tells where the mouth goes
function face(mood, x, y, d, { nose = 'dot', lid = '#fff', my = 46, cheek = '#ff9db4' } = {}) {
  const L = x - d, R = x + d, M = y + my, eye = (X, s = 1) => oval(X, y, 13 * s, 18 * s, INK, 0) + oval(X - 4 * s, y - 7 * s, 5 * s, 6 * s, '#fff', 0) + oval(X + 4 * s, y + 8 * s, 3 * s, 3 * s, '#8fb4e8', 0);
  const cheeks = [L - 34, R + 34].map(X => [-11, 0, 11].map(i => `<path d="M${X + i + 3} ${y + 32} l-5 15" stroke="${cheek}" stroke-width="5" fill="none"/>`).join('')).join('');
  const snout = nose === 'dot' ? oval(x, M - 10, 9, 7, INK, 0) : nose === 'big' ? oval(x, M - 10, 15, 11, INK, 0) + oval(x - 4, M - 14, 4, 3, '#fff', 0) : '';
  const beak = nose === 'beak', mouth = d => (beak ? '' : path(d, 'none', 6));
  const set = {
    happy: () => eye(L) + eye(R) + mouth(`M${x - 17} ${M + 6} q8 11 17 0 q9 11 17 0`),
    wow: () => [L, R].map(X => oval(X, y - 2, 20, 23, '#fff', 6) + oval(X, y, 6, 7, INK, 0)).join('') + (beak ? '' : oval(x, M + 16, 12, 16, '#b5384a', 6)) + path(`M${L - 16} ${y - 44} q14 -12 28 -5 M${R - 12} ${y - 49} q16 -6 28 5`, 'none', 6),
    smug: () => [L, R].map(X => oval(X, y, 17, 17, '#fff', 0) + oval(X + 5, y + 3, 9, 11, INK, 0) + path(`M${X - 20} ${y - 20} h40 v17 h-40 Z`, lid, 0) + path(`M${X - 20} ${y - 3} h40`, 'none', 7)).join('') + mouth(`M${x - 18} ${M + 10} q20 9 36 -8`),
    cry: () => [L, R].map(X => `<path d="M${X - 10} ${y + 6} q-5 34 -3 62 h24 q4 -30 -1 -62 Z" fill="#8cc9ff" stroke="${INK}" stroke-width="4"/>` + path(`M${X - 18} ${y - 4} q18 16 36 0`, 'none', 8)).join('') + (beak ? '' : path(`M${x - 22} ${M + 22} q22 -30 44 0 q-22 12 -44 0 Z`, '#b5384a', 6)),
    mad: () => eye(L, .9) + eye(R, .9) + path(`M${L - 20} ${y - 34} l36 15 M${R + 20} ${y - 34} l-36 15`, 'none', 9) + mouth(`M${x - 20} ${M + 18} q9 -14 18 -4 q8 -10 20 4`),
    sleep: () => path(`M${L - 17} ${y} q17 15 34 0 M${R - 17} ${y} q17 15 34 0`, 'none', 7) + (beak ? '' : oval(x + 4, M + 12, 8, 7, '#b5384a', 5)),
  };
  return cheeks + snout + set[mood]();
}
const legs = (fill, l = 175, r = 285, y = 470, w = 38) => oval(l, y + 8, w, 26, fill) + oval(r, y + 8, w, 26, fill);

export const FRIENDS = {
  // 뭉치, a big bear with a bib and a lettuce wrap
  mungchi: m => oval(230, 400, 142, 102, '#d9a878') + oval(230, 416, 88, 72, '#f6e0c4', 0) + legs('#d9a878', 150, 310, 468, 46)
    + oval(94, 92, 46, 44, '#d9a878') + oval(366, 92, 46, 44, '#d9a878') + oval(96, 96, 22, 20, '#f3b9a0', 0) + oval(364, 96, 22, 20, '#f3b9a0', 0)
    + path('M230 52 C350 48 412 122 402 206 C396 290 322 326 230 326 C138 326 64 290 58 206 C48 122 110 48 230 52 Z', '#d9a878') + oval(230, 248, 72, 50, '#f6e0c4', 0)
    + path('M164 322 Q230 352 296 322 L286 392 Q230 424 174 392 Z', '#fff') + tint('M214 366 q8 -12 22 -4 q16 10 2 20 q-20 8 -24 -16 Z', '#e2513c')
    + oval(104, 384, 30, 38, '#d9a878', W, 24) + oval(356, 384, 30, 38, '#d9a878', W, -24) + path('M326 352 q-12 -40 34 -44 q50 -4 46 36 q10 34 -36 36 q-40 4 -44 -28 Z', '#8fd08a') + oval(362, 338, 22, 16, '#b5603a', 5)
    + face(m, 230, 186, 62, { nose: 'big', lid: '#d9a878', my: 56 }),
  // 휙이, a fox who already left
  hwik: m => path('M300 420 C420 440 450 330 404 262 C396 320 352 330 318 366 Z', '#ff9d55') + path('M404 262 C432 304 430 342 408 372 C392 348 384 330 392 300 Z', '#fff')
    + path('M170 330 C150 400 152 470 178 482 L282 482 C308 470 310 400 290 330 Z', '#ff9d55') + tint('M200 338 C190 390 200 430 230 446 C260 430 270 390 260 338 Z', '#fff') + legs('#4b3a44', 190, 270, 474, 32)
    + path('M86 190 C70 110 70 60 88 22 C130 44 160 74 180 104 Z', '#ff9d55') + path('M374 190 C390 110 390 60 372 22 C330 44 300 74 280 104 Z', '#ff9d55') + tint('M84 70 C82 50 84 36 89 25 C106 35 118 44 128 53 Z', '#4b3a44') + tint('M376 70 C378 50 376 36 371 25 C354 35 342 44 332 53 Z', '#4b3a44')
    + path('M230 82 C320 78 396 130 408 204 C390 268 310 338 230 344 C150 338 70 268 52 204 C64 130 140 78 230 82 Z', '#ff9d55') + tint('M58 208 C110 204 168 226 190 268 C206 244 254 244 270 268 C292 226 350 204 402 208 C384 268 308 334 230 340 C152 334 76 268 58 208 Z', '#fff')
    + path('M74 146 C150 106 310 106 386 146 L394 170 C310 132 150 132 66 170 Z', '#e2513c', 7) + path('M386 150 l48 -16 l-10 24 l20 22 l-50 -8 Z', '#e2513c', 7)
    + path('M230 82 C320 78 396 130 408 204 C390 268 310 338 230 344 C150 338 70 268 52 204 C64 130 140 78 230 82 Z', 'none')
    + face(m, 230, 206, 66, { lid: '#ff9d55', my: 62 }),
  // 냉이, a cat who is always cold
  naengi: m => path('M306 450 C400 470 430 400 396 350 C384 330 358 340 366 362 C382 400 350 414 300 400 Z', '#b9c6dc') + path('M168 330 C140 400 146 474 176 484 L284 484 C314 474 320 400 292 330 Z', '#b9c6dc') + oval(230, 432, 48, 46, '#f3f6fb', 0) + legs('#f3f6fb', 188, 272, 474, 32)
    + path('M84 170 C72 100 78 60 92 34 C130 50 162 74 184 100 Z', '#b9c6dc') + path('M376 170 C388 100 382 60 368 34 C330 50 298 74 276 100 Z', '#b9c6dc') + tint('M98 112 C96 90 98 74 102 62 C120 72 134 82 146 94 Z', '#f7b6c4') + tint('M362 112 C364 90 362 74 358 62 C340 72 326 82 314 94 Z', '#f7b6c4')
    + path('M230 78 C330 74 398 130 400 206 C400 290 320 326 230 326 C140 326 60 290 60 206 C62 130 130 74 230 78 Z', '#b9c6dc') + tint('M206 82 h14 l-4 46 l-8 -2 Z M240 82 h14 l-2 44 l-8 2 Z M178 88 l12 -3 l2 34 l-8 2 Z M270 85 l12 3 l-6 33 l-8 -2 Z', '#7d8fb0')
    + path('M38 214 l48 10 M34 248 l52 2 M422 214 l-48 10 M426 248 l-52 2', 'none', 5)
    + path('M112 312 C160 352 300 352 348 312 C372 330 364 362 340 368 C280 392 180 392 120 368 C96 362 88 330 112 312 Z', '#e2513c') + path('M276 372 l52 -4 l8 84 l-50 6 Z', '#e2513c') + path('M284 436 l48 -5', 'none', 6) + path('M150 340 l-4 34 M196 350 l-2 34 M246 352 l2 34', '#e2513c', 5)
    + face(m, 230, 204, 64, { lid: '#b9c6dc', my: 50 }),
  // 꼬대표, a rooster who is nobody's boss
  kko: m => path('M316 330 C396 330 430 270 420 210 C396 226 388 214 392 190 C360 214 330 250 310 290 Z', '#3f8f7c') + path('M324 342 C390 360 440 330 446 286 C418 296 406 288 402 270', '#2f6fae')
    + path('M196 470 v26 m-22 6 l22 -10 l22 10 M264 470 v26 m-22 6 l22 -10 l22 10', 'none', 9) + path('M230 120 C330 120 352 250 356 330 C362 430 310 476 230 476 C150 476 98 430 104 330 C108 250 130 120 230 120 Z', '#fffdf6')
    + path('M164 130 C130 92 148 50 182 66 C178 20 226 8 236 50 C260 14 306 34 292 76 C330 72 334 112 296 134 C260 112 200 112 164 130 Z', '#e2513c')
    + path('M112 330 C70 350 70 412 108 420 C136 412 146 380 138 344 Z', '#fffdf6') + path('M348 330 C390 350 390 412 352 420 C324 412 314 380 322 344 Z', '#fffdf6')
    + path('M206 352 L254 352 L246 374 L262 436 L230 462 L198 436 L214 374 Z', '#2f4d8f') + path('M170 336 L230 360 L290 336 L262 388 L230 360 L198 388 Z', '#fff', 7)
    + path('M212 284 C196 316 218 338 230 312 C242 338 264 316 248 284 Z', '#e2513c', 7) + (['wow', 'cry'].includes(m) ? path('M188 256 Q230 226 272 256 Q250 274 230 276 Q210 274 188 256 Z', '#ffc23d') + path('M200 268 Q230 320 260 268 Q230 284 200 268 Z', '#ffc23d') : path('M188 262 Q230 228 272 262 Q252 294 230 300 Q208 294 188 262 Z', '#ffc23d') + path('M192 264 Q230 278 268 264', 'none', 6))
    + face(m, 230, 206, 56, { nose: 'beak', lid: '#fffdf6' }),
  // 너 사장, a raccoon with keys to homes he does not own
  neo: m => path('M302 440 C400 470 452 400 424 320 C414 296 384 300 382 326 C384 380 350 396 300 388 Z', '#a79c98') + path('M424 330 l-44 10 M428 372 l-48 -8 M402 420 l-34 -38', 'none', 15)
    + path('M160 328 C130 400 138 474 172 484 L288 484 C322 474 330 400 300 328 Z', '#2f4d6f') + path('M206 330 L230 420 L254 330 Z', '#fff') + path('M222 346 h16 l8 50 l-16 18 l-16 -18 Z', '#f2b632', 6) + path('M206 330 L180 372 L214 412 L230 420 L246 412 L280 372 L254 330', 'none', 7) + legs('#5c5250', 188, 272, 474, 32)
    + oval(106, 84, 42, 42, '#a79c98') + oval(354, 84, 42, 42, '#a79c98') + oval(108, 88, 20, 20, '#5c5250', 0) + oval(352, 88, 20, 20, '#5c5250', 0)
    + path('M230 62 C330 58 410 128 414 208 C396 290 320 330 230 330 C140 330 64 290 46 208 C50 128 130 58 230 62 Z', '#a79c98') + tint('M230 296 C180 320 110 304 80 262 C120 270 150 262 168 244 C196 226 264 226 292 244 C310 262 340 270 380 262 C350 304 280 320 230 296 Z', '#f5f0ea')
    + tint('M206 166 C160 140 96 160 72 214 C104 256 166 258 196 224 C208 206 212 186 206 166 Z M254 166 C300 140 364 160 388 214 C356 256 294 258 264 224 C252 206 248 186 254 166 Z', '#5c5250') + oval(164, 200, 27, 29, '#f5f0ea', 0) + oval(296, 200, 27, 29, '#f5f0ea', 0)
    + path('M112 380 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 'none', 8) + path('M96 402 l-16 46 l14 4 l4 -10 M116 406 l2 50 l14 -1 l-1 -11 M132 396 l26 38 l11 -8 l-5 -9', 'none', 8) + oval(138, 366, 24, 28, '#5c5250', W, 20)
    + face(m, 230, 200, 66, { lid: '#f5f0ea', my: 62, cheek: '#ffb3c2' }),
  // 만세, a turtle who has been asleep since 1726
  manse: m => path('M66 452 C40 330 120 236 240 236 C360 236 424 330 404 452 Z', '#6fae74') + path('M156 268 l34 52 l-40 60 l-74 -8 M190 320 h92 l42 60 l-42 64 M282 320 l34 -54 M324 380 l72 -8 M190 444 l-40 -64', 'none', 6) + path('M54 452 C150 478 330 478 416 452 C420 480 400 488 380 488 L90 488 C66 488 50 478 54 452 Z', '#f0e2b4') + legs('#a9d99b', 130, 340, 476, 40)
    + path('M230 70 C322 68 372 130 370 200 C368 276 306 312 230 312 C154 312 92 276 90 200 C88 130 138 68 230 70 Z', '#a9d99b') + oval(176, 104, 18, 10, '#86c07a', 0, -24) + oval(268, 96, 22, 11, '#86c07a', 0, 12) + oval(222, 92, 10, 6, '#86c07a', 0)
    + path('M176 268 C170 330 190 372 226 420 C250 378 292 340 284 268 C262 290 244 284 230 274 C216 284 198 290 176 268 Z', '#fff')
    + path('M124 164 C130 136 172 132 196 152 C176 158 150 160 136 182 Z', '#fff', 6) + path('M336 164 C330 136 288 132 264 152 C284 158 310 160 324 182 Z', '#fff', 6)
    + path('M398 300 C392 260 440 252 442 290 C444 310 424 318 420 340 L416 492', 'none', 13) + oval(408, 392, 24, 20, '#a9d99b')
    + face(m, 230, 206, 54, { lid: '#a9d99b', my: 42 }),
};

// the pen wobbles a little, like Korong's outline
export const svg = (who, mood) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 520" width="460" height="520"><defs><filter id="pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></defs><ellipse cx="230" cy="494" rx="170" ry="17" fill="#cfe6fb"/><g filter="url(#pen)" stroke-linecap="round" stroke-linejoin="round">${FRIENDS[who](mood)}</g></svg>`;

if (process.argv[2]) { mkdirSync(process.argv[2], { recursive: true }); for (const who of Object.keys(FRIENDS)) for (const m of MOODS) writeFileSync(`${process.argv[2]}/${who}-${m}.svg`, svg(who, m)); console.log('drawn', Object.keys(FRIENDS).length * MOODS.length); }
