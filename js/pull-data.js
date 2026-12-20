// 만화 자판기: two friends, one thing that happened, four cuts. No screen. The same choice and number always make the same comic, so a link can carry it.
import { CAST, IDS } from './friends.js';

// What each friend says whatever happens: first the advice nobody asked for, then what they do while it gets worse
export const TALK = {
  korong: [['선착순이면 서둘러야지!', '그거 나도 하고 싶어!', '괜찮아, 나도 맨날 그래'], ['나는 응원하고 있을게!', '어? 지금 뭐 하는 거였지?']],
  mungchi: [['밥부터 먹고 생각해', '그거 먹는 거야?', '배고파서 그래'], ['미안, 먹느라 못 들었어', '두 그릇째 먹으면서 생각해 볼게']],
  hwik: [['일단 출발해!', '난 벌써 하고 왔어!', '생각하지 말고 뛰어!'], ['나 먼저 간다!', '벌써 끝난 줄 알았는데?']],
  naengi: [['춥다. 네가 잘못했네', '그럴 줄 알았어', '나 같으면 그냥 자'], ['봐, 내 말이 맞지', '나 여기서 구경할게']],
  kko: [['한마디만 하겠습니다', '저를 믿으세요. 근거는 없습니다', '그건 제가 시킨 겁니다'], ['저는 지시만 하겠습니다', '책임은 다 같이 집시다']],
  neo: [['딱 한 번만 더 해 봐요', '좋은 방법이 있는데 3만 원이에요', '지금 아니면 못 해요'], ['저는 분명히 말했습니다', '환불은 안 됩니다']],
  manse: [['옛날에는 말이다... (잔다)', '300년만 지나면 괜찮다', '1726년에도 그랬느니라'], ['쿨...', '급할 것 없다. 나는 안 급하다']],
};
// name, the monster that turns up, places, first cut [cap, words], second cut words, third [cap, words], and endings [cap, who speaks, words, mood of a, mood of b]
const T = (name, mob, bg, open, ask, worse, ends) => ({ name, mob, bg, open, ask, worse, ends });
export const TOPICS = {
  monday: T('월요일', 'monday', ['room', 'street', 'office', 'dusk'], ['{a}의 월요일 아침', '어제가 금요일이었는데'], '월요일 좀 안 오게 하는 방법 없어?', ['오전 9시 3분', '아직도 월요일이야?'], [['퇴근하고 나니', 'a', '됐다! 이제 네 번만 더 하면 돼', 'cry', 'happy'], ['그날 밤', 'b', '내일은 화요일이야. 월요일의 동생', 'wow', 'smug'], ['금요일 아침에 일어나 보니', 'a', '꿈이었네. 오늘 월요일이네', 'cry', 'wow']]),
  diet: T('다이어트', 'chicken', ['room', 'field', 'night', 'night'], ['{a}의 큰 결심', '나 오늘부터 진짜 다이어트야'], '저녁은 이제 안 먹을 거야', ['밤 열한 시', '냄새가 먼저 말을 걸었어'], [['다음 날', 'a', '치팅데이가 하루 일찍 왔어', 'smug', 'wow'], ['상자를 열었더니', 'b', '반반이네. 그럼 반만 먹은 거야', 'happy', 'smug'], ['마지막 한 조각', 'a', '내일부터 진짜야. 이건 오늘이고', 'happy', 'mad']]),
  money: T('카드값', 'card', ['field', 'room', 'room', 'dusk'], ['{a}의 월급날', '월급이다! 드디어!'], '이번 달은 진짜 아껴 쓸 거야', ['월급날 오후 2시', '월급이 그냥 지나갔어'], [['통장을 봤더니', 'a', '우리 헤어진 거 아니지? 다음 달에 오지?', 'cry', 'smug'], ['범인을 찾았다', 'b', '다 네가 긁은 거야. 여기 커피 스물세 번', 'wow', 'smug'], ['택배가 왔다', 'a', '이건 아끼려고 산 거야. 할인했거든', 'happy', 'mad']]),
  ghost: T('읽씹', 'unread', ['room', 'room', 'night', 'night'], ['{a}의 휴대폰', '왜 읽고 답이 없지?'], '내가 뭐 잘못 보냈나?', ['세 시간 뒤', '스물일곱 번째 다시 읽는 중이야'], [['답장이 왔다', 'a', 'ㅇㅇ 이래. 무슨 뜻일까?', 'wow', 'smug'], ['다시 보니', 'b', '너 이거 나한테 보낸 건데?', 'wow', 'smug'], ['밤 두 시', 'a', '됐어. 나도 이제 안 봐. 한 번만 더 보고', 'mad', 'sleep']]),
  meeting: T('회의', 'meeting', ['office', 'office', 'office', 'night'], ['회의 시작 5분 전', '이거 톡으로 하면 되는 거 아니야?'], '나는 왜 부른 거야?', ['두 시간 뒤', '아무도 결론을 몰라'], [['드디어 끝났다', 'b', '그럼 정리 회의는 언제 할까?', 'cry', 'happy'], ['회의록을 봤더니', 'a', '내가 다 하기로 돼 있네?', 'wow', 'smug'], ['불이 꺼졌다', 'a', '이제 나가도 되는 거지? 문이 어디야?', 'wow', 'sleep']]),
  alarm: T('아침 알람', 'alarm', ['night', 'room', 'room', 'street'], ['{a}의 밤 열두 시', '내일은 일찍 일어나서 운동하자'], '알람을 열 개 맞췄어. 완벽해', ['아침 8시 50분', '알람이 한 번도 안 울렸어!'], [['사실은', 'b', '열 번 다 네가 끄더라. 자면서', 'wow', 'smug'], ['뛰어나가 보니', 'a', '오늘 토요일이었어', 'cry', 'smug'], ['결국', 'a', '뛰었으니까 운동은 한 거야', 'smug', 'wow']]),
  stock: T('주식', 'paper', ['room', 'field', 'room', 'night'], ['{a}의 첫 주식', '이거 무조건 오른대!'], '나만 아는 정보야. 비밀이야', ['사고 나서 10분 뒤', '왜 내가 사면 떨어져?'], [['한 달 뒤', 'a', '이제 나는 장기 투자자야', 'cry', 'smug'], ['팔고 나서', 'b', '어? 오늘부터 오르네', 'wow', 'smug'], ['계좌를 열었더니', 'a', '파란색이 예쁘긴 해', 'cry', 'happy']]),
  love: T('썸', 'unread', ['field', 'field', 'dusk', 'night'], ['{a}한테 봄이 왔다', '나 보고 웃었어. 이거 썸이지?'], '먼저 연락해 볼까?', ['용기를 내서 보냈다', '"자?" 라고 보냈어. 오후 두 시에'], [['답이 왔다', 'a', '"누구세요?" 래. 밀당인가 봐', 'wow', 'smug'], ['알고 보니', 'b', '너 이에 김 꼈어. 그래서 웃은 거야', 'wow', 'smug'], ['그날 밤', 'a', '그래도 나 오늘 좀 멋있지 않았어?', 'happy', 'sleep']]),
  box: T('택배', 'box', ['room', 'room', 'room', 'dusk'], ['{a} 집 앞', '나 뭐 시켰더라?'], '기억은 안 나는데 설레', ['상자를 열었더니 상자가 나왔다', '이거 상자 정리함이야'], [['그 안에는', 'a', '지난달에 산 거랑 똑같은 게 들었어', 'wow', 'smug'], ['영수증을 보니', 'b', '새벽 세 시 주문이네. 그건 네가 아니야', 'smug', 'smug'], ['다음 날', 'a', '정리함을 넣을 정리함을 시켰어', 'happy', 'mad']]),
  exam: T('시험공부', 'paper', ['room', 'room', 'night', 'street'], ['시험 전날, {a}의 책상', '공부하기 전에 책상부터 치우자'], '책상은 깨끗한데 왜 새벽 두 시지?', ['새벽 네 시', '1단원은 완벽해. 1단원만'], [['시험지를 받았더니', 'a', '1단원은 범위가 아니래', 'cry', 'wow'], ['시험이 끝나고', 'b', '3번 답 뭐라고 썼어? 나는 다른 건데', 'wow', 'smug'], ['집에 와서', 'a', '다음 시험은 진짜 미리 할 거야', 'smug', 'smug']]),
  meet: T('약속', 'bus', ['room', 'street', 'street', 'dusk'], ['약속 시간 10분 전', '거의 다 왔어!'], '사실 아직 집이야. 씻지도 않았어', ['약속 시간 40분 뒤', '차가 너무 막혀. 엘리베이터가 막혀'], [['드디어 도착했다', 'b', '나도 방금 나왔어. 집에서', 'wow', 'smug'], ['도착해 보니', 'a', '약속이 다음 주였네?', 'wow', 'sleep'], ['단톡방에서', 'a', '다들 바쁘구나. 나 혼자 왔구나', 'cry', 'smug']]),
  leave: T('퇴근', 'boss', ['office', 'office', 'office', 'night'], ['{a}의 오후 5시 59분', '가방 다 쌌어. 완벽해'], '딱 1분만 버티면 돼', ['누가 어깨를 톡톡', '"잠깐 시간 되나?"'], [['밤 열한 시', 'a', '그 잠깐이 아직 안 끝났어', 'cry', 'sleep'], ['다음 날 아침', 'a', '출근을 안 해도 돼. 퇴근을 안 했거든', 'cry', 'wow'], ['창문을 보니', 'b', '부장님도 몰래 나가고 계신데?', 'wow', 'smug']]),
};
export const TOPIC_IDS = Object.keys(TOPICS);

const spin = n => { let x = (n * 2654435761 + 12345) >>> 0; return k => { x = (x * 1664525 + 1013904223) >>> 0; return Math.floor(x / 4294967296 * k); }; };
const SIZE = { korong: 330, manse: 400, mungchi: 420, kko: 400, neo: 400, hwik: 380, naengi: 360 };
/** pick: { a, b, topic, n, names: [a, b] } gives [title, cuts]. */
export function pull({ a, b, topic, n = 0, names = [] }) {
  const t = TOPICS[topic], of = spin(n + a.length * 7 + TOPIC_IDS.indexOf(topic) * 31), name = [names[0] || CAST[a].name, names[1] || CAST[b].name], say = s => s.replaceAll('{a}', name[0]).replaceAll('{b}', name[1]), one = l => l[of(l.length)];
  const A = (mood, x = 290) => [a, mood, x, SIZE[a]], B = (mood, x = 800) => [b, mood, x, SIZE[b]], M = ['mob:' + t.mob, one(['happy', 'smug', 'mad']), 820, t.mob === 'boss' ? 450 : 300], [cap, who, words, ma, mb] = one(t.ends);
  return [`${name[0]}의 ${t.name}`, [
    { bg: t.bg[0], cap: say(t.open[0]), who: [A('happy'), M], say: [[0, t.open[1]]] },
    { bg: t.bg[1], cap: '', who: [A('smug'), B('happy')], say: [[0, t.ask], [1, one(TALK[b][0])]] },
    { bg: t.bg[2], cap: t.worse[0], who: [A(one(['wow', 'cry'])), B('smug')], say: [[0, t.worse[1]], [1, one(TALK[b][1])]] },
    { bg: t.bg[3], cap, who: [A(ma), B(mb)], say: [[who === 'a' ? 0 : 1, words]] },
  ]];
}
/** The link: #a.b.topic.n~name~name */
export const write = p => `#${p.a}.${p.b}.${p.topic}.${p.n}${p.names?.some(Boolean) ? '~' + p.names.map(x => encodeURIComponent(x || '').replaceAll('~', '%7E')).join('~') : ''}`;
export function read(hash) {
  try {
    const [head, ...names] = hash.replace(/^#/, '').split('~'), [a, b, topic, n] = head.split('.'); if (!IDS.includes(a) || !IDS.includes(b) || a === b || !TOPIC_IDS.includes(topic) || !/^\d{1,6}$/.test(n)) return null;
    return { a, b, topic, n: Number(n), names: [0, 1].map(i => decodeURIComponent(names[i] || '').trim().slice(0, 8)) };
  } catch { return null; }
}
