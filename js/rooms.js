// The building on rooms.html: every room is something that was made, floor by floor from the top.
// [id, name, line under it, address]. A game's picture comes from the arcade, the others are in rooms/.
const game = (id, name, say) => [id, name, say, `../kolong-arcade/#${id}`, `../kolong-arcade/g/${id}-s.webp`];
const money = (id, name, say, file = id) => [id, name, say, `../kolong-money/${file}.html`, `rooms/${id}.webp`];
const desk = (id, name, say, at = `${id}.html`) => [id, name, say, `../kolong-desk/${at}`, `rooms/${id}.webp`];
const rest = (id, name, say) => [id, name, say, `../kolong-meditation/meong.html#${id}`, `rooms/${id}.webp`];
export const FLOORS = [
  ['친구 부르는 층', [
    ['hunt', '코롱이 사냥터', '월요일 때려잡고 부장님까지', 'hunt.html', 'rooms/hunt.webp'], ['toon', '만화 자판기', '고르면 네 컷이 떨어짐', 'toon.html', 'rooms/toon.webp'], ['work', '출근은 했는데', '만화 새 시즌 여덟 편', 'friends.html#9', 'rooms/work.webp'],
    ['office', '탐정 사무소', '기억, 추리, 논증 열여섯 판', '../kolong-brain/', 'rooms/office.webp'], ['case', '오늘의 사건', '매일 하나, 누구나 같은 사건', '../kolong-brain/#case', 'rooms/case.webp'], ['fight', '말싸움 한 판', '고집 센 친구를 이유로 이기기', '../kolong-brain/#fight', 'rooms/fight.webp'],
    ['board', '보드게임방', '혼자 머리 쓰는 스무 판', '../kolong-brain/board.html', 'rooms/board.webp'], ['cards', '카드방', '한 수마다 훈수가 들어옴', '../kolong-brain/cards.html', 'rooms/cards.webp'], ['holdem', '홀덤 열 판', '친구 버릇 읽고 받기, 접기', '../kolong-brain/cards.html#holdem', 'rooms/holdem.webp'], ['indian', '인디언 포커', '내 카드만 못 봄', '../kolong-brain/cards.html#indian', 'rooms/indian.webp'],
    ['omok', '오목 한 판', '휙이, 냉이, 만세가 상대', '../kolong-brain/board.html#omok', 'rooms/omok.webp'],
    ['menu', '오늘 뭐 먹지', '세 번 싫다고 하면 화냄', '../kolong-lunch/menu.html', 'rooms/menu.webp'], ['coffee', '커피 누가 사', '사다리 타기', '../kolong-lunch/menu.html#pay', 'rooms/coffee.webp'],
    ['friends', '평원 사수 대작전', '친구들이 나오는 네 컷 만화', 'friends.html', 'rooms/friends.webp'], ['who', '나는 이 중에 누구', '단톡방 답장 여덟 번', 'who.html', 'rooms/who.webp'],
    ['island', '사주 무인도', '친구 여섯 중 한 명만 남음', '../kolong-saju/island.html', 'rooms/island.webp'], ['quick', '번개 등기부', '도장 찍어? 튀어?', '../kolong-visit/quick.html', 'rooms/quick.webp'],
    ['hall', '코롱 테스트관', '친구랑 할 것만 모음', '../kolong-saju/test.html', 'rooms/hall.webp'], ['card', '사주 카드 뽑기', '전설이 나올 확률 1%', '../kolong-saju/card.html', 'rooms/card.webp'],
    ['balance', '밸런스 저울', '친구가 내 답 맞히기', '../kolong-saju/balance.html', 'rooms/balance.webp'], ['party', '체질 회식', '고깃집에서 들키는 체질', '../kolong-sasang/party.html', 'rooms/party.webp'],
    ['next', '내년의 나한테 문자', '2027년 열두 달 스포', '../kolong-saju/next.html', 'rooms/next.webp'], ['deed', '계약서 탐정', '등기부에서 함정 찾기', '../kolong-visit/deed.html', 'rooms/deed.webp'],
  ]],
  ['웃긴 게임 층', [
    game('pipe', '어디가 막혔지', '관 돌려서 요청 보내기'), game('sniff', '돈 냄새 탐지기', '모래밭에서 지갑 찾기'), game('plate', '까먹기 전에', '떨어지기 직전에 돌리기'), game('boat', '욕심은 바다로', '기능 버리고 출시하기'), game('montage', '코롱이 몽타주', '안 보고 그려서 수배하기'), game('slice', '구독 썰기', '안 쓰는 구독 싹둑'), game('mochi', '떡메 치기', '박자 맞춰 쿵덕'),
    game('bug', '버그 아니고 기능입니다', '코드 갉아 먹는 벌레 잡기'), game('stone', '돌멩이 장사', '돌을 얼마에 팔까'), game('rush', '정신없는 3초', '3초짜리 게임이 계속'),
    game('claw', '인형 뽑기', '코롱이 인형 열두 가지'), game('leave', '마주치면 회식', '들키지 않고 퇴근'), game('gum', '거품 터지기 전에', '언제 팔지가 문제'),
    game('save', '저장 안 했는데', '날아가기 전에 저장'), game('nap', '딱 5분만', '모기와 알람 막기'), game('order', '시킨 대로 했는데요', '또렷하게 시켜야 함'),
    game('can', '깡통 감별사', '도장 찍을까 튈까'), game('bath', '코롱이 목욕탕', '때 밀고 털기'), game('pay', '월급 지키기', '뻗는 손을 찰싹'),
    game('stamp', '묻지 마 결재', 'AI가 올린 명령 심사'), game('subway', '지옥철', '터지기 전에 손 떼기'), game('hair', '코롱 미용실', '주문대로 밀어 주기'),
    game('ramen', '한밤의 라면집', '손님이 화나기 전에'), game('fish', '코롱이 낚시', '뭐가 걸릴지 모름'), game('wrap', '뽁뽁이', '그냥 터뜨리기'), game('run', '명품 오픈런', '문 열리면 뛰기'), game('house', '코롱이 임장', '하자 셋 찾아내기'), game('stock', '어깨 걸어~', '진짜 코스피 맞추기'), game('smash', '다 박살내기', '싫은 것 15초 박살'),
  ]],
  ['돈 세는 층', [
    ['school', '너 사장 시험', '등기부 여덟 문제', '../kolong-money/school.html#exam-home', 'rooms/school.webp'], ['ledger', '꼬대표 시험', '진짜 회사 장부 여덟 문제', '../kolong-money/school.html#exam-stock', 'rooms/ledger.webp'],
    money('clone', '투자 분신술', '내 버릇 배운 분신이 시험'), money('buy', '살까 말까', '진짜 장부 보고 몰빵'), ['rocket', '급등주 찾기', '차트 넷 중 하나는 두 배', '../kolong-money/buy.html#rocket', 'rooms/rocket.webp'],
    money('chart', '차트 점쟁이', '골든크로스면 오를까'), money('lotto', '로또 계산기', '1등까지 몇 년'), money('nag', '잔소리 계산서', '들은 말에 값 매기기'),
    money('jar', '적금 계산기', '이자가 붕어빵 몇 마리'), money('apt', '청약 가점 계산기', '나는 몇 층일까'), money('quit', '사표 계산기', '며칠 버틸 수 있나'),
    money('cancalc', '깡통 계산기', '내 보증금 얼마 남나', 'can'), money('type', '지갑 관상', '질문 아홉 개로 보기'), money('leak', '줄줄 계산기', '월급 욕조 구멍 막기'),
    money('loan', '영끌 계산기', '갚고 나면 치킨 몇 마리'), money('parrot', '껄무새 계산기', '그때 샀으면 지금'), money('rent', '한 달 값', '전세랑 월세 견주기'),
    ['town', '동네 임장', '실제 지도 걸으며 뻥 잡기', '../kolong-visit/town.html', '../kolong-visit/towns/seongsu.webp'], ['visit', '임장노트', '집 볼 때 하나씩 확인', '../kolong-visit/', 'rooms/visit.webp'],
  ]],
  ['공부하고 딴짓하는 층', [
    desk('bluff', '뻥 잡기', '코롱이 거짓말 잡기', '#bluff'), desk('know', '지식 탑', '적은 만큼 책이 쌓임', '#tower'), desk('bingo', '새해 빙고', '쉬운 다짐 열여섯 개'),
    desk('award', '연말 대상', '자수하고 상 받기'), desk('three', '작심삼일 클럽', '사흘만 하면 성공'), desk('news', '코롱 일보', '내 한 주가 1면에'),
    desk('court', '코롱 재판소', '미룬 일 자수하기'), desk('focus', '집중', '인형 눈 붙이는 25분'),
  ]],
  ['드러눕는 층', [
    rest('sea', '바다멍', '모래에 쓰면 지워 줌'), rest('train', '기차멍', '어디서 내리더라'), rest('snow', '눈멍', '머리에 눈 쌓임'),
    rest('rain', '비멍', '김 서린 창에 낙서'), rest('fire', '불멍', '장작 넣어 주기'), ['tank', '물멍', '낚은 물고기가 사는 곳', '../kolong-arcade/#tank', 'rooms/tank.webp'],
  ]],
];
