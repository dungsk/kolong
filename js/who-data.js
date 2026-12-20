// 나는 이 중에 누구?: eight messages in the group chat. [who writes, words, [[what I answer, whose answer that is, what comes back], ...]]
export const CHAT = [
  ['hwik', '야 지금 나와', [['이미 나왔는데?', 'hwik', '나보다 빠른 사람 처음 봐'], ['밥 먹는 거야?', 'mungchi', '아니... 그럼 밥도 먹자'], ['밖에 추워?', 'naengi', '어 추워. 근데 나와'], ['어디야? 벌써 신난다!', 'korong', '아직 안 정했어!']]],
  ['kko', '내일 아침 9시에 회의합니다', [['그 회의 제가 진행하겠습니다', 'kko', '제 자리인데요'], ['결과만 알려 주세요', 'naengi', '결과가 나온 적은 없습니다'], ['(읽고 잔다)', 'manse', '읽음 표시 다 보입니다'], ['회의 끝나면 뭐 먹어요?', 'mungchi', '그게 첫 번째 안건입니다']]],
  ['neo', '좋은 땅 있는데 딱 하나 남았어요', [['진짜요? 어디요?', 'korong', '역시 우리 고객님'], ['제가 더 좋은 거 있는데 사실래요?', 'neo', '...어디 사무실이세요?'], ['등기부부터 보내요', 'naengi', '갑자기 배가 아프네요'], ['1726년보다 많이 올랐구먼', 'manse', '어르신은 나가 주세요']]],
  ['mungchi', '냉장고에 있던 케이크 누가 먹었어', [['반은 남겨 놨어요 (안 남김)', 'neo', '지금 냉장고 앞인데'], ['범인은 제가 찾겠습니다', 'kko', '대표님 입에 크림'], ['새로 사러 벌써 나왔어', 'hwik', '역시 너밖에 없다'], ['나도 먹고 싶다...', 'mungchi', '우리 둘이 하나 더 사자']]],
  ['naengi', '너 그때 왜 그렇게 말했어?', [['내가 그랬어? 미안해!', 'korong', '...바로 사과하면 할 말이 없잖아'], ['그런 뜻이 아니고, 들어 봐요', 'neo', '들으면 또 넘어가니까 안 들어'], ['지금 갈게. 얼굴 보고 말해', 'hwik', '오지 마. 추워. 문 열기 싫어'], ['옛날 일은 잊는 거다', 'manse', '어제 일인데요']]],
  ['korong', '나 오늘 되게 슬퍼', [['밥 먹자. 나와', 'mungchi', '벌써 조금 괜찮아졌어'], ['누가 그랬어요? 이름 대세요', 'kko', '넘어진 거라서... 땅이요'], ['전기장판 자리 비워 놨어', 'naengi', '냉이야...'], ['문 앞이야. 문 열어', 'hwik', '어떻게 벌써 왔어?']]],
  ['manse', '302살 기념으로 단체 사진 한 장 찍자', [['가운데는 제 자리입니다', 'kko', '그래. 어차피 나는 눈 감고 있다'], ['저도 눈 감은 걸로 나갈게요', 'manse', '편하게 살 줄 아는구나'], ['좋아요! (뒤에서 점프)', 'korong', '흔들린 게 너구나'], ['장당 500원에 뽑아 드려요', 'neo', '당근으로 되겠느냐']]],
  ['hwik', '로또 되면 뭐 할 거야?', [['우리 다 같이 살 큰 집!', 'korong', '야 나 눈물 날 뻔했어'], ['회사 차리고 명함부터', 'kko', '또 대표야?'], ['아무한테도 말 안 하지', 'naengi', '와 너 됐구나'], ['원 없이 잔다', 'manse', '그건 로또 안 돼도 하잖아']]],
];
// when it is me: [title on the poster, one line, what people say about me]
export const ME = {
  korong: ['의심을 안 하는 강아지', '세상에 나쁜 사람은 없다고 믿음', '같이 있으면 사람들이 착해져요. 대신 단톡방 공짜 쿠폰 링크는 혼자 다 눌러요.'],
  mungchi: ['밥으로 다 푸는 곰', '슬퍼도 밥, 기뻐도 밥', '말없이 옆에 앉아서 먹을 걸 내밀어요. 그걸로 풀린 사람이 한둘이 아니에요.'],
  hwik: ['이미 출발한 여우', '답장보다 몸이 먼저 도착', '급할 때 제일 먼저 오는 사람이에요. 와서 왜 왔는지 물어봐요.'],
  naengi: ['할 말 다 하는 고양이', '차가운데 자리는 비워 놓음', '틀린 말을 안 해서 얄미운데, 힘들 때 제일 먼저 전기장판을 켜 주는 쪽이에요.'],
  kko: ['직원 없는 대표', '시킨 적 없는데 이미 진행 중', '다들 놀리면서도 일이 터지면 이 사람만 쳐다봐요. 건배사는 좀 줄여요.'],
  neo: ['말로 다 되는 너구리', '나까지 설득당함', '없는 것도 있어 보이게 말해요. 이 재주를 좋은 데 쓰면 나라를 구해요.'],
  manse: ['300년째 쉬는 거북', '급한 일은 내일도 급함', '단톡방에서 제일 조용한데 한마디 하면 다들 캡처해요.'],
};
// a line for every two people, keys in the order of the cast
export const PAIR = {
  'korong+korong': '둘이 같이 있으면 전단지를 두 장 받아 와요.', 'korong+mungchi': '하나는 길을 잃고 하나는 그 길에서 맛집을 찾아요.', 'korong+hwik': '신나서 출발했는데 둘 다 어디 가는지 몰라요.', 'korong+naengi': '하나가 속기 직전에 하나가 전화를 뺏어요. 꼭 붙어 다녀요.', 'korong+kko': '대표에게 드디어 박수 쳐 주는 사람이 생겼어요.', 'korong+neo': '만나면 안 돼요. 벌써 도장 찍었어요?', 'korong+manse': '옛날이야기를 끝까지 들어 주는 유일한 친구예요.',
  'mungchi+mungchi': '식당에서 사장님이 문밖까지 배웅 나와요.', 'mungchi+hwik': '하나는 줄을 서고 하나는 다 먹어요. 최고의 맛집 팀이에요.', 'mungchi+naengi': '고기 굽는 쪽과 제일 맛있는 조각 가져가는 쪽이에요.', 'mungchi+kko': '건배사 하는 동안 고기가 없어져요. 아무도 안 놀라요.', 'mungchi+neo': '밥만 사 주면 계약서에 사인해요. 밥을 조심해요.', 'mungchi+manse': '같이 누워 있으면 하루가 10분이에요.',
  'hwik+hwik': '약속 시간 한 시간 전에 만나서 이미 헤어졌어요.', 'hwik+naengi': '"나와"와 "추워"로 10년째 대화 중이에요.', 'hwik+kko': '지시가 끝나기 전에 일이 끝나 있어요. 틀린 일이지만요.', 'hwik+neo': '파는 사람과 안 읽고 사는 사람이에요. 환불은 안 돼요.', 'hwik+manse': '토끼와 거북이인데 토끼가 세 바퀴째예요.',
  'naengi+naengi': '서로 맞는 말만 해서 둘 다 삐졌어요.', 'naengi+kko': '"그래서 결론이 뭐예요?" 한마디에 회의가 끝나요.', 'naengi+neo': '유일하게 안 속는 상대라 사기꾼이 존댓말을 써요.', 'naengi+manse': '말 한마디 없이 여섯 시간 있었는데 둘 다 만족했어요.',
  'kko+kko': '대표가 둘이고 직원은 없어요.', 'kko+neo': '회사 이름은 있는데 회사가 없어요.', 'kko+manse': '"옛날에는 말이다"와 "한마디만 하겠습니다"가 만났어요. 도망가요.',
  'neo+neo': '서로 속이다가 원래 자리로 돌아왔어요.', 'neo+manse': '땅을 팔려고 했는데 그 땅 주인이었어요.', 'manse+manse': '만난 지 3년 됐는데 아직 인사 중이에요.',
};

const IDS = Object.keys(ME), chances = Object.fromEntries(IDS.map(id => [id, CHAT.filter(q => q[2].some(a => a[1] === id)).length]));
// picks: the place of the answer in each message. Counted against how often that friend's answer was there; a tie goes to the answer given last
export function whoAmI(picks) {
  const said = CHAT.map((q, i) => q[2][picks[i]][1]), n = id => said.filter(x => x === id).length, order = IDS.slice().sort((a, b) => n(b) / chances[b] - n(a) / chances[a] || said.lastIndexOf(b) - said.lastIndexOf(a));
  return { id: order[0], n: n(order[0]), second: n(order[1]) ? order[1] : null, said };
}
export const pairLine = (a, b) => PAIR[`${a}+${b}`] || PAIR[`${b}+${a}`];
export const readGuest = hash => { const m = /^#w=(.+)~(\w+)$/.exec((() => { try { return decodeURIComponent(hash); } catch { return ''; } })()); return m && Object.hasOwn(ME, m[2]) ? { n: m[1].slice(0, 8), id: m[2] } : null; };
