// 평원 사수 대작전: eight four-cut comics. A cut = { bg, who: [[id, mood, x, size, flip]], say: [[place in who, words]], cap, prop: [[kind, x, y, words]] }
// The drawing area is 1080 x 760, the ground is at y 700. The last words of a comic can be rewritten by the reader.
export const TOONS = [
  ['평원을 팝니다', [
    { bg: 'field', cap: '평화롭던 평원에 누가 왔다', who: [['neo', 'smug', 330, 400], ['korong', 'happy', 800, 330]], say: [[0, '딱 한 집! 선착순 한 마리!']], prop: [['sign', 560, 700, '특급 분양']] },
    { bg: 'field', who: [['korong', 'happy', 320, 350], ['neo', 'happy', 780, 400, 1]], say: [[0, '한 마리면 서둘러야지!'], [1, '도장은 여기요, 여기']], prop: [['paper', 550, 560, '계약서']] },
    { bg: 'dusk', cap: '십 분 뒤, 나무 뒤에서', who: [['neo', 'smug', 300, 400], ['mungchi', 'happy', 780, 440]], say: [[0, '딱 한 집 남았어요'], [1, '근처에 밥집 있어요?']], prop: [['tree', 540, 700]] },
    { bg: 'night', cap: '이사하는 날 밤', who: [['korong', 'wow', 150, 270], ['mungchi', 'wow', 365, 320], ['hwik', 'wow', 570, 290], ['naengi', 'wow', 760, 280], ['kko', 'wow', 940, 300]], say: [[2, '어? 내가 1번인데?']], prop: [] },
  ]],
  ['집은 하나, 다섯 마리', [
    { bg: 'field', who: [['hwik', 'happy', 300, 380], ['naengi', 'smug', 800, 370]], say: [[0, '내가 제일 먼저 왔어!'], [1, '난 어젯밤부터 여기 있었는데']], prop: [['house', 550, 700]] },
    { bg: 'field', who: [['kko', 'smug', 330, 420], ['korong', 'happy', 800, 320]], say: [[0, '대표인 내가 정리하겠습니다'], [1, '무슨 대표예요?']], prop: [] },
    { bg: 'field', who: [['kko', 'cry', 540, 430]], say: [[0, '...그런 건 묻는 게 아닙니다']], prop: [] },
    { bg: 'field', cap: '그사이 뭉치는', who: [['korong', 'wow', 170, 290], ['mungchi', 'happy', 560, 470], ['hwik', 'mad', 920, 320, 1]], say: [[1, '나 들어왔어. 나가는 건 모르겠어']], prop: [['roof', 560, 330]] },
  ]],
  ['방 정하기 회의', [
    { bg: 'room', who: [['kko', 'happy', 300, 410], ['naengi', 'smug', 800, 350]], say: [[0, '공평하게 회의로 정합시다'], [1, '따뜻한 구석은 내 거야']], prop: [] },
    { bg: 'room', who: [['hwik', 'happy', 290, 380], ['mungchi', 'happy', 780, 430]], say: [[0, '나는 시원한 문 앞!'], [1, '나는 냉장고 앞']], prop: [] },
    { bg: 'room', who: [['korong', 'wow', 330, 350], ['mungchi', 'cry', 780, 430]], say: [[0, '우리 냉장고 없는데?']], prop: [] },
    { bg: 'room', cap: '회의 여섯 시간째', who: [['mungchi', 'sleep', 170, 320], ['hwik', 'sleep', 390, 300], ['naengi', 'sleep', 600, 290], ['kko', 'wow', 880, 380]], say: [[3, '그래서 내 자리는 어디죠?']], prop: [] },
  ]],
  ['등기부 1,100원', [
    { bg: 'room', who: [['hwik', 'wow', 320, 390], ['korong', 'happy', 800, 330]], say: [[0, '등기부 보면 진짜 주인이 나온대! 1,100원!'], [1, '우리 다섯이면 220원씩이네']], prop: [] },
    { bg: 'room', cap: '다 같이 주머니를 털었다', who: [['mungchi', 'happy', 320, 430], ['naengi', 'smug', 800, 350]], say: [[0, '나 쌈 있어'], [1, '넣어 둬']], prop: [] },
    { bg: 'room', who: [['naengi', 'wow', 800, 360]], say: [[0, '1726년이라고?']], prop: [['deed', 350, 400, '소유자 만세\n1726년 등기']] },
    { bg: 'field', who: [['korong', 'smug', 260, 320], ['kko', 'smug', 850, 370]], say: [[0, '300살이면 어디 계시지?'], [1, '일단 이 바위에 앉아서 생각합시다']], prop: [['rock', 560, 700]] },
  ]],
  ['따뜻한 바위', [
    { bg: 'dusk', cap: '만세를 찾아다닌 지 사흘', who: [['hwik', 'cry', 320, 380], ['mungchi', 'happy', 790, 420]], say: [[0, '없어! 온 동네를 다 뛰었어!'], [1, '바위에서 고기나 굽자']], prop: [] },
    { bg: 'dusk', who: [['naengi', 'happy', 270, 350], ['korong', 'happy', 850, 310]], say: [[0, '이 바위 왜 따뜻해?'], [1, '코도 고는데?']], prop: [['rock', 560, 700]] },
    { bg: 'dusk', who: [['manse', 'mad', 560, 470], ['korong', 'wow', 130, 260], ['naengi', 'wow', 960, 270]], say: [[0, '누가 내 등에서 고기를 굽느냐']], prop: [] },
    { bg: 'dusk', who: [['manse', 'smug', 320, 430], ['kko', 'wow', 800, 400]], say: [[0, '월세가 1726년부터 밀렸구나'], [1, '조금만 깎아 주세요']], prop: [] },
  ]],
  ['월세는 당근 하나', [
    { bg: 'field', who: [['manse', 'happy', 330, 430], ['hwik', 'happy', 800, 380]], say: [[0, '월세는 당근 하나다'], [1, '싸다! 계약!']], prop: [] },
    { bg: 'field', who: [['manse', 'smug', 330, 430], ['naengi', 'wow', 800, 360]], say: [[0, '300년 치'], [1, '3,600개...']], prop: [] },
    { bg: 'field', who: [['mungchi', 'smug', 330, 440], ['manse', 'mad', 800, 420]], say: [[0, '제가 먹은 걸로 하면 안 될까요?'], [1, '안 된다']], prop: [] },
    { bg: 'field', cap: '그날부터 농사를 지었다', who: [['korong', 'cry', 180, 270], ['hwik', 'cry', 400, 290], ['mungchi', 'happy', 630, 330], ['kko', 'smug', 890, 380]], say: [[3, '저는 지시를 하겠습니다']], prop: [['carrots', 400, 700]] },
  ]],
  ['범인 검거', [
    { bg: 'night', who: [['hwik', 'mad', 300, 380], ['neo', 'wow', 800, 410]], say: [[0, '잡았다, 너 사장!'], [1, '자, 잠깐만요!']], prop: [] },
    { bg: 'night', who: [['neo', 'cry', 340, 430], ['naengi', 'smug', 820, 350]], say: [[0, '저도 피해자예요! 저도 이 평원 샀어요!'], [1, '누구한테?']], prop: [] },
    { bg: 'night', who: [['neo', 'cry', 540, 460]], say: [[0, '저한테요. 제 말이 너무 그럴듯해서...']], prop: [] },
    { bg: 'field', cap: '다음 날', who: [['manse', 'sleep', 250, 380], ['neo', 'cry', 590, 380], ['kko', 'smug', 900, 370]], say: [[1, '당근은 어디에 심으면 되나요'], [2, '신입이 왔군']], prop: [['carrots', 420, 700]] },
  ]],
  ['첫눈 오는 날', [
    { bg: 'snow', who: [['manse', 'happy', 330, 430], ['korong', 'wow', 800, 320]], say: [[0, '월세 다 받았다. 이제 나가도 된다'], [1, '...나가요?']], prop: [] },
    { bg: 'snow', who: [['naengi', 'mad', 290, 350], ['mungchi', 'cry', 780, 430]], say: [[0, '나가면 춥잖아'], [1, '나가면 밥은 누구랑 먹어']], prop: [] },
    { bg: 'snow', who: [['korong', 'happy', 800, 350]], say: [[0, '내가 특약 넣었어!']], prop: [['deed', 350, 400, '특약\n아무도 안 나간다']] },
    { bg: 'snownight', cap: '집은 하나, 식구는 일곱', who: [['manse', 'sleep', 140, 250], ['korong', 'happy', 310, 250], ['mungchi', 'happy', 480, 290], ['naengi', 'sleep', 640, 250], ['hwik', 'mad', 780, 260], ['neo', 'cry', 910, 260], ['kko', 'smug', 1000, 280]], say: [[6, '그럼 제가 한마디만 하겠습니다']], prop: [['house', 300, 560]] },
  ]],
];

/** The second book: they need carrots for the rent, so everybody goes to work. The monsters are the ones of the hunting ground. */
export const WORK = [
  ['알람 다섯 개', [
    { bg: 'night', cap: '월세가 밀려서 취직했다', who: [['korong', 'happy', 300, 350], ['mob:alarm', 'happy', 800, 250]], say: [[0, '내일은 진짜 일찍 일어난다. 알람 다섯 개!']] },
    { bg: 'room', cap: '아침 7시', who: [['korong', 'sleep', 300, 230], ['mob:alarm', 'mad', 800, 340]], say: [[1, '따르릉!'], [0, '5분만...']] },
    { bg: 'room', cap: '7시 5분, 10분, 15분, 20분', who: [['mob:alarm', 'mad', 150, 210], ['mob:alarm', 'happy', 360, 230], ['mob:alarm', 'smug', 570, 250], ['mob:alarm', 'hurt', 800, 230]], say: [[2, '얘 안 일어나. 우리끼리 먼저 퇴근하자']] },
    { bg: 'room', cap: '11시', who: [['korong', 'wow', 320, 360], ['naengi', 'smug', 800, 360]], say: [[0, '왜 아무도 안 깨웠어?!'], [1, '다섯 명이 깨웠어']] },
  ]],
  ['월요일이 왔다', [
    { bg: 'night', cap: '일요일 밤', who: [['korong', 'wow', 300, 340], ['mob:monday', 'happy', 800, 320]], say: [[0, '벌써 왔어?'], [1, '나 매주 오는데']] },
    { bg: 'night', who: [['hwik', 'mad', 300, 390], ['mob:monday', 'smug', 800, 320]], say: [[0, '돌아가! 이번 주는 안 받아!'], [1, '착불이에요']] },
    { bg: 'room', who: [['mungchi', 'happy', 300, 430], ['mob:monday', 'cry', 800, 320]], say: [[0, '밥은 먹고 다녀?'], [1, '...그런 말은 처음 들어요']] },
    { bg: 'room', cap: '그 주 금요일', who: [['mob:monday', 'happy', 210, 260], ['mungchi', 'happy', 480, 380], ['naengi', 'mad', 850, 350]], say: [[2, '그래서 아직도 월요일이라고?']] },
  ]],
  ['회의를 줄이는 회의', [
    { bg: 'office', who: [['kko', 'mad', 300, 410], ['korong', 'happy', 800, 330]], say: [[0, '회의가 너무 많습니다'], [1, '드디어 아셨어요?']] },
    { bg: 'office', who: [['kko', 'happy', 300, 410], ['mob:meeting', 'happy', 790, 300]], say: [[0, '그래서 회의를 줄이는 회의를 하겠습니다']] },
    { bg: 'office', cap: '네 시간 뒤', who: [['korong', 'cry', 280, 320], ['kko', 'smug', 800, 410]], say: [[0, '그래서 결론이 뭐예요?'], [1, '다음 회의 날짜가 나왔습니다']] },
    { bg: 'night', cap: '밤 열 시', who: [['korong', 'sleep', 230, 210], ['mob:meeting', 'cry', 590, 290], ['kko', 'happy', 900, 360]], say: [[1, '저... 저도 이제 집에 가고 싶어요']] },
  ]],
  ['1이 안 없어져', [
    { bg: 'room', who: [['hwik', 'cry', 300, 390], ['mob:unread', 'happy', 800, 290]], say: [[0, '보냈는데 1이 안 없어져!'], [1, '나 아직 여기 있어']] },
    { bg: 'room', cap: '3분 뒤', who: [['hwik', 'mad', 300, 390], ['korong', 'smug', 800, 330]], say: [[0, '3분이나 지났어! 무슨 일 난 거야!'], [1, '누구한테 보냈는데?']] },
    { bg: 'room', who: [['naengi', 'smug', 560, 400]], say: [[0, '나. 봤어. 추워서 손을 못 꺼내겠어']] },
    { bg: 'room', cap: '둘은 같은 방에 있었다', who: [['hwik', 'wow', 300, 390], ['naengi', 'smug', 800, 360]], say: [[0, '그래서 답은?'], [1, '톡으로 보낼게']] },
  ]],
  ['이번 달 카드값', [
    { bg: 'room', who: [['mob:card', 'happy', 300, 280], ['mungchi', 'wow', 800, 430]], say: [[0, '이번 달 계산서입니다'], [1, '저 별로 안 썼는데요']] },
    { bg: 'room', who: [['mob:card', 'smug', 300, 280], ['mungchi', 'smug', 800, 430]], say: [[0, '치킨, 치킨, 치킨, 반반 치킨'], [1, '반반은 반만 세야죠']] },
    { bg: 'room', who: [['mob:card', 'mad', 300, 280], ['mungchi', 'happy', 800, 430]], say: [[0, '그럼 세 마리 반입니다'], [1, '봐, 벌써 줄었잖아']] },
    { bg: 'room', cap: '문틈으로 누가 들어왔다', who: [['neo', 'happy', 280, 400], ['mungchi', 'wow', 620, 410], ['korong', 'wow', 910, 310]], say: [[0, '제가 대신 내 드릴게요. 이자만 조금...'], [2, '도망쳐!']] },
  ]],
  ['금요일 5시 59분', [
    { bg: 'office', cap: '금요일 오후 5시 59분', who: [['korong', 'happy', 300, 340], ['hwik', 'happy', 800, 380]], say: [[0, '가방 쌌어?'], [1, '나는 벌써 집이야']] },
    { bg: 'office', who: [['korong', 'wow', 200, 300], ['mob:boss', 'happy', 730, 470]], say: [[1, '잠깐 시간 되나? 별건 아니고']] },
    { bg: 'office', cap: '별거였다', who: [['korong', 'cry', 280, 320], ['mob:paper', 'happy', 560, 240], ['mob:paper', 'mad', 830, 290]], say: [[2, '저희도 주말엔 쉬고 싶어요']] },
    { bg: 'night', cap: '밤 열한 시', who: [['mob:boss', 'cry', 330, 450], ['korong', 'cry', 860, 310]], say: [[0, '집에 가면 나 혼자라서...'], [1, '...치킨 시킬까요?']] },
  ]],
  ['전설의 뼈다귀', [
    { bg: 'room', who: [['neo', 'happy', 290, 410], ['korong', 'happy', 810, 340]], say: [[0, '열두 번째 강화! 확률은 25%!'], [1, '딱 한 번만']], prop: [['bone', 550, 640, 12]] },
    { bg: 'room', cap: '뚝', who: [['neo', 'wow', 290, 410], ['korong', 'wow', 810, 340]], say: [[0, '어라'], [1, '방금 뚝이라고 했어?']] },
    { bg: 'room', who: [['neo', 'smug', 290, 410], ['korong', 'mad', 810, 340]], say: [[0, '이번엔 진짜 감이 왔어요'], [1, '아까도 그랬잖아']] },
    { bg: 'field', cap: '한 달 뒤', who: [['korong', 'happy', 290, 340], ['naengi', 'smug', 810, 360]], say: [[0, '이게 그 전설의 뼈다귀야'], [1, '이쑤시개인데']] },
  ]],
  ['퇴근길', [
    { bg: 'dusk', who: [['hwik', 'cry', 300, 380], ['korong', 'cry', 800, 330]], say: [[0, '오늘 어땠어?'], [1, '알람한테 지고, 월요일한테 맞았어']] },
    { bg: 'dusk', who: [['mungchi', 'happy', 300, 430], ['kko', 'cry', 800, 400]], say: [[0, '그래도 점심은 내가 이겼어'], [1, '저는 말할 사람이 없었습니다']] },
    { bg: 'dusk', who: [['manse', 'happy', 310, 430], ['naengi', 'smug', 810, 350]], say: [[0, '나는 1726년에 첫 출근을 했는데 말이다'], [1, '지각했지?']] },
    { bg: 'night', cap: '다들 잠든 뒤', who: [['korong', 'sleep', 160, 190], ['mungchi', 'sleep', 380, 300], ['hwik', 'sleep', 580, 270], ['naengi', 'sleep', 750, 260], ['manse', 'smug', 950, 290]], say: [[4, '다들 고생했다']] },
  ]],
];
/** The books in the order they are read; a comic's number is its place here. */
export const BOOKS = [['평원 사수 대작전', TOONS], ['출근은 했는데', WORK]];
export const ALL = BOOKS.flatMap(([book, l]) => l.map(t => [...t, book]));
