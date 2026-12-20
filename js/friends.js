// Who lives on the meadow. Every Korong page reads the same people from here (../../kolong/js/friends.js from a sibling app).
// Pictures: friends/<id>-<mood>.webp, drawn by tools/friends.mjs. Korong keeps the original pictures in sprites/.
const at = p => new URL('../' + p, import.meta.url).href;
export const MOODS = ['happy', 'wow', 'smug', 'cry', 'mad', 'sleep'];
const KORONG = { happy: 'main', wow: 'surprised', smug: 'curious', cry: 'tired', mad: 'sulky', sleep: 'lying', love: 'love' };
export const pic = (id, mood = 'happy') => (id === 'korong' ? at(`sprites/${KORONG[mood] || 'main'}.webp`) : at(`friends/${id}-${MOODS.includes(mood) ? mood : 'happy'}.webp`));

// name, what it is, one line, what it always says, [likes, hates], colour, birthday (for the saju pages)
export const CAST = {
  korong: { name: '코롱이', kind: '강아지', line: '잘 속고 잘 잊고 잘 웃어요', says: '선착순이면 서둘러야지!', likes: '뼈다귀, 새 친구', hates: '작은 글씨', tint: '#dcebff', born: [2021, 5, 5, 9] },
  mungchi: { name: '뭉치', kind: '곰', line: '먹을 생각으로 하루를 다 써요', says: '밥은 먹고 하자', likes: '볶음밥, 두 번째 볶음밥', hates: '남기는 사람', tint: '#f6dcbf', born: [1991, 10, 12, 18] },
  hwik: { name: '휙이', kind: '여우', line: '벌써 갔어요. 어디로 갔는지는 본인도 몰라요', says: '일단 출발!', likes: '1번 번호표', hates: '빨간불', tint: '#ffd2ae', born: [1998, 7, 23, 13] },
  naengi: { name: '냉이', kind: '고양이', line: '한여름에도 목도리를 해요. 할 말은 다 해요', says: '춥고, 네 말은 틀렸어', likes: '전기장판', hates: '찬물, 단체 사진', tint: '#d7e0f0', born: [1996, 12, 22, 2] },
  kko: { name: '꼬대표', kind: '수탉', line: '직원은 없어요. 그래도 대표예요', says: '한마디만 하겠습니다', likes: '마이크', hates: '마이크 꺼지는 소리', tint: '#ffd9d2', born: [1988, 4, 5, 5] },
  neo: { name: '너 사장', kind: '너구리', line: '열쇠가 많은데 열리는 집은 없어요', says: '딱 한 집 남았어요', likes: '도장 소리', hates: '등기부', tint: '#ddd6d2', born: [1979, 8, 28, 23] },
  manse: { name: '만세', kind: '거북', line: '1726년부터 이 자리에서 자고 있어요', says: '옛날에는 말이다... (잔다)', likes: '당근', hates: '깨우는 사람', tint: '#d3efc8', born: [1930, 1, 30, 7] },
};
export const IDS = Object.keys(CAST);
