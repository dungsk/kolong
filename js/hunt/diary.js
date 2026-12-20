// What really happened on the hunting ground today, told as a four-cut comic by naengi. Same cuts as toon-data.js, drawn by toon.js.
import { MOBS, HATS, JOBS, boneName } from './core.js';

const eul = w => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0 ? '을' : '를'), top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0], sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const K = (mood, x = 300, s = 350) => ['korong', mood, x, s], M = (id, x = 800, s = 360, mood = 'happy') => ['mob:' + id, mood, x, id === 'boss' ? 470 : s];
// what a monster says after it won, and after it lost
const WON = { alarm: '5분 뒤에 또 올게', monday: '다음 주에 봐', bus: '다음 차는 17분 뒤입니다', paper: '반려입니다', unread: '...', meeting: '결론은 다음 회의에서', card: '최소 결제도 됩니다', box: '반품은 안 됩니다', chicken: '거봐, 먹을 거면서', boss: '내일 일찍 좀 나오지' };
const LOST = { alarm: '그래, 더 자라...', monday: '화요일한테 이를 거야', bus: '기사님 도와주세요', paper: '저 아직 안 읽으셨잖아요', unread: '읽었어... 읽었다고', meeting: '그럼 메일로 하겠습니다', card: '다음 달에 두 배로 올게', box: '나 안에 뭐 있었게?', chicken: '무라도 남겨 줘', boss: '...먼저 들어가 보게' };

/** [title, cuts], or null when nothing happened yet. Only things that are in the log are told. */
export function diary(s, log = s.log) {
  if (!log) return null; const beat = top(log.kills), n = sum(log.kills), fell = top(log.fell), falls = sum(log.fell), hat = log.hats.at(-1); if (!n && !falls && !log.right && !log.wrong && !log.best && !log.down && !log.broke && !log.job) return null;
  const at = { alarm: 'street', monday: 'street', bus: 'street', paper: 'office', unread: 'office', meeting: 'office', boss: 'office', card: 'night', box: 'night', chicken: 'night' }, mid = [], add = (w, title, cut) => mid.push({ w, title, cut });
  if (log.win) add(100, '부장님을 이긴 날', { bg: 'office', cap: log.win > 1 ? `부장님을 ${log.win}번 이겼다` : '드디어 부장님을 이겼다', who: [K('happy', 260), M('boss', 780)], say: [[0, '저 먼저 들어가 보겠습니다!'], [1, LOST.boss]] });
  if (log.broke) add(95, '뼈다귀가 부러진 날', { bg: 'room', cap: '+10 넘는 뼈다귀를 두드렸다', who: [K('wow', 300), ['neo', 'wow', 790, 400]], say: [[0, '뚝? 방금 뚝이라고 했어?'], [1, '저는 분명히 말했습니다']] });
  if (hat) add(80, `${eul(HATS[hat].name)} 주운 날`, { bg: at[HATS[hat].from], cap: `${MOBS[HATS[hat].from].name}한테서 나왔다`, hat, who: [K('love', 320, 370), ['hwik', 'mad', 810, 370]], say: [[0, `${HATS[hat].name}! 잘 어울려?`], [1, '나도 하나 줘!']] });
  if (log.job) add(75, '직업이 생긴 날', { bg: 'field', cap: '오늘부터 직업이 있다', who: [K('happy', 300), ['kko', 'smug', 800, 400]], say: [[0, `나 이제 ${JOBS[log.job].name}야`], [1, '월급은 없습니다']] });
  if (log.best >= 3) add(50 + log.best * 3, `뼈다귀 +${log.best}`, { bg: 'room', cap: `${boneName(log.best)} +${log.best}`, who: [['neo', 'happy', 300, 400], K('happy', 800)], say: [[0, '붙었어요! 한 번만 더 할까요?'], [1, '딱 한 번만 더!']], prop: [['bone', 550, 640, log.best]] });
  if (log.down >= 2) add(48, '딱 한 번만 더', { bg: 'room', cap: `두드렸다가 ${log.down}번 내려갔다`, who: [['neo', 'smug', 300, 400], K('mad', 800)], say: [[0, '이번엔 진짜 감이 왔어요'], [1, '아까도 그랬잖아']] });
  if (fell) add(60 + fell[1], `${MOBS[fell[0]].name}한테 진 날`, { bg: at[fell[0]], cap: fell[1] > 1 ? `${MOBS[fell[0]].name}한테 ${fell[1]}번 졌다` : `${MOBS[fell[0]].name}한테 졌다`, who: [K('cry', 280, 320), M(fell[0], 800, 400)], say: [[1, WON[fell[0]]], [0, '조금만 누워 있을게']] });
  if (log.right) add(40 + log.right, '문제를 맞힌 날', { bg: 'field', cap: `만세 문제를 ${log.right}개 맞혔다`, who: [['manse', 'wow', 320, 420], K('happy', 810)], say: [[0, '네가 이걸 어떻게 아느냐'], [1, '찍... 공부했어요!']] });
  else if (log.wrong) add(38, '문제를 틀린 날', { bg: 'field', cap: `만세 문제를 ${log.wrong}개 틀렸다`, who: [['manse', 'smug', 320, 420], K('cry', 810)], say: [[0, '내가 300년 전에 틀린 문제구나'], [1, '그럼 저도 300년만 주세요']] });
  if (beat) add(45 + Math.min(20, beat[1] / 3), `${MOBS[beat[0]].name} ${beat[1]}마리`, { bg: at[beat[0]], cap: `${eul(MOBS[beat[0]].name)} ${beat[1]}마리 잡았다`, who: [K('mad', 280, 340), M(beat[0], 800, 340, 'hurt')], say: [[0, '얍! 얍! 그만 좀 와!'], [1, LOST[beat[0]]]] });
  if (log.ate >= 3) add(44, '밥심으로 버틴 날', { bg: 'room', cap: `주먹밥을 ${log.ate}개 먹었다`, who: [K('happy', 300), ['mungchi', 'wow', 800, 430]], say: [[0, '전략적으로 먹은 거야'], [1, '그거 내 점심이었는데']] });
  mid.sort((a, b) => b.w - a.w); const two = mid.slice(0, 2);
  const first = beat ? { bg: 'street', cap: '오늘 아침', who: [K('happy', 300), M(beat[0], 810, 320)], say: [[0, '오늘은 안 싸우고 조용히 살아야지'], [1, MOBS[beat[0]].says[0]]] } : { bg: 'field', cap: '오늘 아침', who: [K('happy', 300), ['naengi', 'smug', 810, 350]], say: [[0, '오늘은 진짜 강해질 거야'], [1, '어제도 들었어']] };
  const last = falls > 2 ? { bg: 'night', cap: `오늘 쓰러진 횟수 ${falls}번`, who: [['naengi', 'smug', 300, 360], K('sleep', 790, 240)], say: [[0, '바닥이 제일 편하지?']] }
    : log.win ? { bg: 'dusk', cap: '오늘은 해가 떠 있을 때 집에 왔다', who: [K('happy', 200, 300), ['hwik', 'wow', 470, 330], ['mungchi', 'happy', 740, 370], ['naengi', 'happy', 960, 300]], say: [[1, '이 시간에 집에 올 수 있는 거였어?']] }
      : log.up ? { bg: 'dusk', cap: `레벨 ${log.from}에서 ${s.lv}까지`, who: [K('smug', 300, 330), ['naengi', 'happy', 800, 360]], say: [[0, '나 좀 세진 것 같지 않아?'], [1, '내일 월요일이 확인해 줄 거야']] }
        : { bg: 'dusk', cap: '집에 가는 길', who: [K('cry', 300, 330), ['mungchi', 'happy', 800, 430]], say: [[0, '내일은 더 많이 잡을 거야'], [1, '밥부터 먹고 잡자']] };
  if (two.length === 1) two.push({ cut: { bg: 'field', cap: '쉬는 시간', who: [['kko', 'smug', 320, 410], K('smug', 810, 330)], say: [[0, '잘하고 계십니다. 저는 보고만 있었습니다'], [1, '네, 봤어요']] } });
  return [two[0].title || '아무튼 바쁜 날', [first, ...two.map(x => x.cut).reverse(), last]];
}
