// 코롱이 사냥터, the rules: monsters, levels, the bone, errands, the save. No screen, no storage (world.js moves things, app.js shows them).
const rows = (keys, o) => Object.fromEntries(Object.entries(o).map(([id, v]) => [id, { id, ...Object.fromEntries(keys.map((k, i) => [k, v[i]])) }]));

// move: hop, walk, fly, run (runs away), fade (cannot be touched while it ignores you), split (two small ones come out), chase
export const MOBS = rows(['name', 'hp', 'atk', 'exp', 'coin', 'speed', 'move', 'w', 'h', 'says'], {
  alarm: ['알람', 20, 7, 6, 4, 70, 'hop', 46, 48, ['5분 지났어', '따르릉!', '이제 진짜 일어나']],
  monday: ['월요일', 34, 10, 10, 6, 46, 'walk', 54, 56, ['또 나야', '매주 올게', '주말 어땠어?']],
  bus: ['방금 떠난 버스', 46, 9, 26, 18, 190, 'run', 92, 60, ['다음 차 타세요', '17분 뒤에 와요', '문 닫습니다']],
  paper: ['결재 서류', 120, 19, 21, 10, 60, 'fly', 50, 54, ['급한 건데요', '도장만 주세요', '최종_진짜최종']],
  unread: ['읽씹', 140, 22, 26, 12, 50, 'fade', 58, 50, ['...', '아 미안 이제 봤어', 'ㅇㅇ']],
  meeting: ['회의', 210, 25, 30, 15, 34, 'split', 74, 58, ['다음 주에 또 봅시다', '1시간만요', '회의를 위한 회의']],
  card: ['카드값', 420, 40, 48, 24, 74, 'chase', 66, 46, ['저 또 왔어요', '이거 다 본인이 긁은 거예요', '할부 남았어요']],
  box: ['뜯지 않은 택배', 480, 38, 50, 40, 84, 'hop', 58, 50, ['나 뭐게?', '산 거 기억 안 나지', '반품 기한 지났어']],
  chicken: ['밤 열한 시 치킨', 450, 44, 54, 22, 78, 'fly', 56, 58, ['내일부터 해', '냄새 나지?', '반반 무 많이']],
  boss: ['부장님', 8500, 40, 420, 300, 70, 'boss', 150, 176, ['잠깐 시간 되나?', '별건 아니고', '나 때는 말이야']],
});

// worn on the head, each one dropped by the monster it looks like
export const HATS = rows(['name', 'from', 'stat', 'n', 'say'], {
  alarm: ['스누즈 모자', 'alarm', 'hp', 20, '체력 +20'], monday: ['월요병 머리띠', 'monday', 'atk', 4, '공격력 +4'], bus: ['버스 모자', 'bus', 'speed', 12, '발이 빨라짐'],
  paper: ['서류 고깔', 'paper', 'atk', 8, '공격력 +8'], unread: ['1이 안 없어지는 모자', 'unread', 'crit', 10, '치명타 +10%'], meeting: ['회의실 전등갓', 'meeting', 'hp', 70, '체력 +70'],
  card: ['한도 초과 왕관', 'card', 'coin', 40, '동전 +40%'], box: ['택배 상자 모자', 'box', 'hp', 130, '체력 +130'], chicken: ['닭다리 머리핀', 'chicken', 'atk', 18, '공격력 +18'], boss: ['부장님 넥타이', 'boss', 'atk', 26, '공격력 +26'],
});

// plats: [left, right, y], the floor first. y grows downward and the floor is 0
export const MAPS = {
  town: { name: '평원 마을', w: 1720, plats: [[0, 1720, 0], [560, 800, -112], [1130, 1360, -112]], mobs: [], n: 0, doors: [[1640, 0, 'road']],
    folk: [['manse', 150, 0], ['naengi', 370, 0], ['mungchi', 680, -112], ['kko', 610, 0], ['neo', 960, 0], ['hwik', 1460, 0]], start: 470 },
  road: { name: '출근길', w: 2100, lv: 1, plats: [[0, 2100, 0], [220, 560, -112], [700, 1060, -112], [430, 790, -224], [1220, 1600, -112], [1000, 1330, -224], [1480, 1860, -224], [680, 1010, -336]], mobs: ['alarm', 'alarm', 'monday', 'monday', 'bus'], n: 11, doors: [[70, 0, 'town'], [2030, 0, 'office']], start: 170 },
  office: { name: '사무실', w: 2100, lv: 6, plats: [[0, 2100, 0], [180, 520, -112], [620, 960, -112], [1060, 1400, -112], [1500, 1840, -112], [380, 760, -224], [900, 1260, -224], [1360, 1700, -224], [640, 1020, -336], [1180, 1500, -336]], mobs: ['paper', 'paper', 'unread', 'unread', 'meeting'], n: 11, doors: [[70, 0, 'road'], [1600, -224, 'boss'], [2030, 0, 'valley']], start: 170 },
  boss: { name: '부장님 방', w: 960, lv: 10, plats: [[0, 960, 0], [90, 290, -116], [670, 870, -116]], mobs: [], n: 0, doors: [[40, 0, 'office']], start: 130 },
  valley: { name: '카드값 골짜기', w: 2200, lv: 11, plats: [[0, 2200, 0], [260, 640, -112], [800, 1120, -112], [1290, 1660, -112], [520, 900, -224], [1040, 1400, -224], [1580, 1960, -224], [300, 620, -336], [820, 1180, -336]], mobs: ['card', 'card', 'box', 'chicken', 'chicken'], n: 12, doors: [[70, 0, 'office']], start: 170 },
};
export const RIDES = ['road', 'office', 'valley'];
export const canGo = (s, map) => map !== 'valley' || s.boss > 0;

// hits: how many times one swing lands. far: the swing is thrown
export const JOBS = {
  none: { name: '백수', hits: 1, power: 1, every: .4, reach: 78, skill: '구르기', kind: 'roll', mult: 1.6, cool: 4 },
  sword: { name: '칼퇴 검사', line: '여섯 시가 되면 아무도 못 막아', hits: 1, power: 1.3, every: .42, reach: 108, skill: '칼퇴', kind: 'dash', mult: 3.4, cool: 6 },
  mage: { name: '잔소리 마법사', line: '멀리서 한마디만 해도 쓰러져', hits: 1, power: 1.05, every: .44, reach: 0, far: true, skill: '몇 번을 말해', kind: 'nova', mult: 2.7, cool: 6.5 },
  lupin: { name: '월급 루팡', line: '동전을 두 배로 벌고 자리에는 없어', hits: 2, power: .66, every: .34, reach: 80, skill: '자리 비움', kind: 'hide', mult: 2.4, cool: 9, coin: 2 },
};
export const JOB_LV = 8, JOB_FEE = 300, MAX_LV = 60, FOOD_MAX = 9;

export const need = lv => Math.round(12 + 14 * lv ** 1.8);
export const foodPrice = lv => 10 + lv * 2;
export function stats(s) {
  const hat = HATS[s.hat], plus = k => (hat?.stat === k ? hat.n : 0), j = JOBS[s.job];
  return { hp: 70 + s.lv * 16 + plus('hp'), atk: Math.round(9 + s.lv * 3.1 + boneAtk(s.bone) + plus('atk')), def: Math.round(s.lv * 1.1), crit: .12 + plus('crit') / 100, speed: 205 * (1 + plus('speed') / 100), coin: (j.coin || 1) * (1 + plus('coin') / 100) };
}
export const roll = (s, rnd, mult = 1) => { const st = stats(s), crit = rnd() < st.crit; return { n: Math.max(1, Math.round(st.atk * mult * (.85 + rnd() * .3) * (crit ? 1.9 : 1))), crit }; };

/** Experience in. Returns how many levels went up. */
export function learn(s, exp) { let up = 0; s.exp += Math.round(exp); while (s.lv < MAX_LV && s.exp >= need(s.lv)) { s.exp -= need(s.lv); s.lv++; up++; } if (s.lv >= MAX_LV) s.exp = 0; return up; }

/* ---------- the bone ---------- */
export const BONE_MAX = 15, CHANCE = [100, 95, 90, 80, 70, 60, 50, 45, 40, 35, 30, 25, 20, 15, 10], BREAK = 10, BACK = 5;
export const boneAtk = n => Math.round(3 * n + .9 * n ** 1.8);
export const boneCost = n => Math.round(16 * (n + 1) ** 1.55);
export const boneName = n => (n < 3 ? '먹다 남은 뼈다귀' : n < 6 ? '쓸 만한 뼈다귀' : n < 10 ? '번쩍이는 뼈다귀' : n < 13 ? '전설의 뼈다귀' : '공룡 뼈다귀');
/** What a failure does, told before the button is pressed. */
export const boneRisk = n => (n >= BREAK ? `실패하면 한 칸 내려가. 실패 열 번에 세 번은 부러져서 +${BACK}` : n >= 5 ? '실패하면 한 칸 내려가' : '실패해도 그대로야');
export function hammer(s, rnd) {
  const n = s.bone, cost = boneCost(n); if (n >= BONE_MAX || s.coin < cost) return null; s.coin -= cost;
  if (rnd() * 100 < CHANCE[n]) { s.bone++; return 'up'; }
  if (n >= BREAK && rnd() < .3) { s.bone = BACK; return 'broke'; }
  if (n >= 5) { s.bone--; return 'down'; }
  return 'same';
}

/* ---------- errands ---------- */
const kill = (who, mob, n, say, done) => ({ who, kind: 'kill', mob, n, say, done }), other = (who, kind, n, say, done) => ({ who, kind, n, say, done });
export const QUESTS = [
  kill('kko', 'alarm', 5, '대표로서 첫 지시입니다. 아침마다 우는 알람 다섯 마리만 조용히 시키세요.', '조용하군요. 이제 제 목소리만 들립니다.'),
  kill('mungchi', 'monday', 6, '월요일이 오면 밥맛이 없어. 여섯 마리만 잡아 줘.', '밥맛이 돌아왔어. 원래 있었나?'),
  other('neo', 'bone', 2, '뼈다귀를 +2까지 두드려 봐요. 처음엔 거의 다 됩니다. 처음엔.', '거봐요, 되죠? 이 맛에 하는 겁니다.'),
  kill('hwik', 'bus', 2, '버스가 내 앞에서 떠났어! 도망가니까 구석으로 몰아서 잡아!', '잡았어? 나는 벌써 걸어왔어.'),
  kill('kko', 'paper', 8, '결재 서류가 날아다닙니다. 여덟 장만 처리해 주세요. 읽지는 마시고요.', '훌륭합니다. 내용이 뭐였죠?'),
  kill('naengi', 'unread', 8, '읽고 답 안 하는 애들 있지. 여덟 마리. 흐려지면 안 맞으니까 기다렸다 때려.', '나는 답장 안 한 적 없어. 생각만 한 거지.'),
  other('manse', 'quiz', 1, '힘만 세면 못쓴다. 내 문제를 하나 맞혀 보거라.', '허허, 1726년에는 나도 틀렸느니라.'),
  kill('kko', 'meeting', 6, '회의가 너무 많습니다. 때리면 둘로 갈라지니까 조심하세요.', '회의가 줄었으니 축하 회의를 합시다.'),
  other('kko', 'boss', 1, '사무실 3층 문 뒤에 부장님이 계십니다. 저는 바빠서 못 갑니다.', '정말 이겼어요? 저는 믿고 있었습니다. 방금부터.'),
  kill('neo', 'card', 8, '카드값 여덟 장만 막아 줘요. 제 것도 섞여 있을 거예요.', '한 장은 다음 달로 넘길게요.'),
  kill('mungchi', 'chicken', 8, '밤 열한 시 치킨이 날 불러. 네가 먼저 가서 잡아 줘. 먹지는 말고.', '뼈만 있네. 먹었지?'),
  kill('hwik', 'box', 8, '산 기억이 없는 택배가 여덟 개야! 뜯어 줘!', '다 내가 산 거였어!'),
  other('neo', 'bone', 7, '+7까지 가 봅시다. 여기서부터는 실패하면 내려가요. 저는 말했습니다.', '됐네요! 다음은 +8인데...'),
  other('kko', 'boss', 2, '부장님이 승진해서 다시 오셨습니다. 한 번 더 부탁드립니다.', '이제 당신이 대표 하세요. 아니, 그건 안 됩니다.'),
];
const MORE = ['monday', 'bus', 'paper', 'unread', 'meeting', 'card', 'box', 'chicken'], FOLK = ['kko', 'mungchi', 'hwik', 'naengi', 'neo', 'manse'];
/** The errands after the story go on forever: another monster each time. */
export function questAt(i) {
  if (i < QUESTS.length) return QUESTS[i];
  const k = i - QUESTS.length, mob = MORE[k * 5 % MORE.length], n = 10 + k % 4 * 3;
  return kill(FOLK[k % FOLK.length], mob, n, `${MOBS[mob].name}, ${n}마리만 더 부탁해.`, '고마워. 내일 또 생길 것 같아.');
}
export const prize = i => ({ exp: Math.round(need(Math.min(30, 2 + i)) * .55), coin: 30 + i * 22 });
/** Something happened: move the errand on when it was what they asked for. */
export function tell(s, kind, what, n = 1) {
  const q = questAt(s.quest); if (!s.took || q.kind !== kind || (kind === 'kill' && q.mob !== what)) return false;
  const was = s.did, total = kind === 'bone' || kind === 'boss'; s.did = Math.min(q.n, total ? Math.max(was, n) : was + n); return s.did !== was;
}
export const questDone = s => s.took && s.did >= questAt(s.quest).n;
export function take(s) { s.took = true; s.did = 0; tell(s, 'bone', '', s.bone); tell(s, 'boss', '', s.boss); }
export function finish(s) { if (!questDone(s)) return null; const p = prize(s.quest); s.quest++; s.took = false; s.did = 0; s.coin += p.coin; return { ...p, up: learn(s, p.exp) }; }
export function questLine(s) {
  const q = questAt(s.quest); if (!s.took) return '';
  return { kill: () => `${MOBS[q.mob].name} 잡기 ${s.did}/${q.n}`, bone: () => `뼈다귀 +${q.n} 만들기`, quiz: () => '만세 문제 맞히기', boss: () => '부장님 이기기' }[q.kind]();
}

/* ---------- the save ---------- */
export const fresh = () => ({ v: 1, lv: 1, exp: 0, coin: 0, job: 'none', bone: 0, food: 3, hat: '', hats: [], quest: 0, took: false, did: 0, boss: 0, kills: {}, studied: 0, quizzed: 0, log: null });
const int = (v, lo, hi, d = lo) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);
export function tidy(x) {
  const s = fresh(); if (!x || typeof x !== 'object' || x.v !== 1) return s;
  s.lv = int(x.lv, 1, MAX_LV); s.exp = int(x.exp, 0, need(s.lv) - 1);
  for (const [k, hi] of Object.entries({ coin: 1e9, bone: BONE_MAX, food: FOOD_MAX, quest: 1e6, did: 999, boss: 1e4, studied: 1e6, quizzed: 1e6 })) s[k] = int(x[k], 0, hi);
  s.took = x.took === true; if (Object.hasOwn(JOBS, x.job)) s.job = x.job;
  s.hats = Array.isArray(x.hats) ? [...new Set(x.hats.filter(h => Object.hasOwn(HATS, h)))] : []; s.hat = s.hats.includes(x.hat) ? x.hat : '';
  for (const id of Object.keys(MOBS)) if (x.kills?.[id] > 0) s.kills[id] = int(x.kills[id], 0, 1e9);
  if (typeof x.log?.day === 'string') note(s, x.log.day, l => {
    for (const k of Object.keys(l)) if (typeof l[k] === 'number') l[k] = int(x.log[k], 0, 1e9, l[k]);
    for (const k of ['kills', 'fell']) for (const id of Object.keys(MOBS)) if (x.log[k]?.[id] > 0) l[k][id] = int(x.log[k][id], 0, 1e6);
    if (Array.isArray(x.log.hats)) l.hats = x.log.hats.filter(h => Object.hasOwn(HATS, h)); if (Object.hasOwn(JOBS, x.log.job)) l.job = x.log.job;
  });
  return s;
}
/** Write something on today's page of the diary (naengi draws a comic from it, see diary.js). */
export function note(s, day, fn) {
  if (s.log?.day !== day) s.log = { day, from: s.lv, kills: {}, fell: {}, up: 0, broke: 0, down: 0, best: 0, win: 0, right: 0, wrong: 0, ate: 0, hats: [], job: '' };
  fn(s.log); return s.log;
}
