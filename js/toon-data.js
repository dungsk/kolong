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
