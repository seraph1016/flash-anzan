/* ================================================================
   캐릭터와 꾸미기 아이템
   price(가격, 별 개수)만 바꾸면 가격이 바뀝니다.
   price가 0인 아이템은 처음부터 가지고 있습니다.
   ================================================================ */
const SKIN = '#ffd9b3', SKIN_LINE = '#e8a87c', INK = '#1f2937', TIE = '#ec4899';
/* 색을 어둡게(-) 또는 밝게(+) 바꿉니다. 머리카락 테두리 선 색에 씁니다. */
function shadeHex(hex, amt) {
  const n = parseInt(hex.slice(1), 16), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  const ch = s => Math.round(((n >> s) & 255) + (t - ((n >> s) & 255)) * p);
  return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
}
/* 이 머리 모양을 지금 성별로 고를 수 있는지 */
function hairFits(it, gender) { return !it.gender || it.gender === gender; }
const BODY = 'M48 200 Q48 146 100 144 Q152 146 152 200 Z';
function starPts(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
    p.push((cx + d * Math.cos(a)).toFixed(1) + ',' + (cy + d * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
const CATS = [
  ['help', '도움 아이템'], ['pet', '🐶 펫'], ['hair', '머리 모양'], ['hairColor', '머리 색'], ['face', '표정'],
  ['clothes', '옷'], ['hat', '모자'], ['acc', '소품'], ['bg', '배경'],
];
/* 머리카락 그리기 도구 — 테두리 선(진한 색), 머리결 선, 윤기(흰 줄)로 만화 느낌을 냅니다. */
const HP = (c, d) => `<path d="${d}" fill="${c.hair}" stroke="${c.hairD}" stroke-width="2.5" stroke-linejoin="round"/>`;
const HL = (c, d) => `<path d="${d}" stroke="${c.hairD}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".75"/>`;
const SHINE = d => `<path d="${d}" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const SHORT_TOP = 'M58 96 C54 62 72 44 100 44 C130 44 148 62 142 96 C138 80 130 70 118 66 C104 64 80 66 70 74 C64 80 60 88 58 96 Z';
const LONG_BACK = 'M100 42 C66 42 50 64 50 98 C50 130 48 156 47 170 Q48 181 61 178 L139 178 Q152 181 153 170 C152 156 150 130 150 98 C150 64 134 42 100 42 Z';
const LOCK_L = 'M61 86 C54 110 54 140 50 168 C49 177 57 183 65 178 C67 160 68 130 70 104 Z';
const LOCK_R = 'M139 86 C146 110 146 140 150 168 C151 177 143 183 135 178 C133 160 132 130 130 104 Z';

/* ================================================================
   펫 — 60×60 칸 안에 그립니다. 동글동글한 몸, 부드러운 갈색 테두리, 점 눈, 볼터치.
   lv(레벨)이 5 이상이면 빨간 목걸이, 10이면 금색 별 이름표가 생겨요.
   ================================================================ */
const PET_LINE = '#5a3a22';
const PS = (fill, d) => `<path d="${d}" fill="${fill}" stroke="${PET_LINE}" stroke-width="2" stroke-linejoin="round"/>`;
const PE = (fill, cx, cy, rx, ry, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${PET_LINE}" stroke-width="2"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
function petFace(y, wide) {
  const dx = wide || 6;
  return `<ellipse cx="${30 - dx}" cy="${y}" rx="1.9" ry="2.3" fill="${PET_LINE}"/><ellipse cx="${30 + dx}" cy="${y}" rx="1.9" ry="2.3" fill="${PET_LINE}"/>
    <circle cx="${30 - dx - 0.6}" cy="${y - 0.9}" r="0.7" fill="#fff"/><circle cx="${30 + dx - 0.6}" cy="${y - 0.9}" r="0.7" fill="#fff"/>
    <ellipse cx="30" cy="${y + 3.6}" rx="2.2" ry="1.5" fill="${PET_LINE}"/>
    <path d="M27 ${y + 5.6} Q28.5 ${y + 7.6} 30 ${y + 5.6} Q31.5 ${y + 7.6} 33 ${y + 5.6}" stroke="${PET_LINE}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="${30 - dx - 4.5}" cy="${y + 4.5}" rx="3" ry="2" fill="#ff8fa3" opacity=".55"/><ellipse cx="${30 + dx + 4.5}" cy="${y + 4.5}" rx="3" ry="2" fill="#ff8fa3" opacity=".55"/>`;
}
const petFeet = fill => PE(fill, 20, 55, 4.5, 3) + PE(fill, 40, 55, 4.5, 3);
function petBadge(lv) {
  if (lv >= 10) return `<path d="M18 41 Q30 47 42 41" stroke="#e23b3b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <polygon points="${starPts(30, 47, 5, 2.2)}" fill="#facc15" stroke="#b45309" stroke-width="1"/>`;
  if (lv >= 5) return `<path d="M18 41 Q30 47 42 41" stroke="#e23b3b" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="30" cy="46" r="2.4" fill="#fde047" stroke="#b45309" stroke-width="1"/>`;
  return '';
}
const PETS = {
  shiba: lv => PS('#f2b56b', 'M49 40 C58 36 56 26 50 28 C46 30 50 34 47 36 Z') +
    PE('#f2b56b', 30, 45, 17, 11) + petFeet('#fff7ec') +
    PS('#f2b56b', 'M15 21 L17 8 L27 15 Z') + PS('#f2b56b', 'M45 21 L43 8 L33 15 Z') +
    `<path d="M18 18 L19 11 L24 15 Z M42 18 L41 11 L36 15 Z" fill="#ffb3a7"/>` +
    PE('#f2b56b', 30, 28, 16, 14.5) + `<ellipse cx="30" cy="34" rx="10" ry="6.5" fill="#fff7ec"/>` +
    `<ellipse cx="21" cy="24" rx="2.5" ry="1.3" fill="#fff7ec"/><ellipse cx="39" cy="24" rx="2.5" ry="1.3" fill="#fff7ec"/>` + petFace(29) + petBadge(lv),
  spitz: lv => {
    const fluff = [0, 36, 144, 180, 216, 252, 288, 324].map(a => {   // 턱 아래는 비워 깔끔하게
      const r = a * Math.PI / 180; return `<circle cx="${(30 + 15 * Math.cos(r)).toFixed(1)}" cy="${(29 + 14 * Math.sin(r)).toFixed(1)}" r="6"/>`;
    }).join('');
    return PS('#fffdf8', 'M47 38 C58 32 58 22 50 24 C45 26 49 32 45 35 Z') +
      PE('#fffdf8', 30, 45, 17, 11) + petFeet('#fffdf8') +
      PS('#fffdf8', 'M17 20 L18 9 L26 15 Z') + PS('#fffdf8', 'M43 20 L42 9 L34 15 Z') +
      `<g fill="#fffdf8" stroke="${PET_LINE}" stroke-width="2">${fluff}</g><ellipse cx="30" cy="29" rx="15" ry="13.5" fill="#fffdf8"/>` +
      `<path d="M19 17 L20 11 L24 15 Z M41 17 L40 11 L36 15 Z" fill="#ffc2c2"/>` + petFace(29) + petBadge(lv);
  },
  beagle: lv => PS('#fff7ec', 'M47 36 C54 30 56 22 52 21 C49 22 50 29 45 33 Z') + `<path d="M52 21 C54 21 55 24 53 26" fill="#fff" stroke="${PET_LINE}" stroke-width="1.2"/>` +
    PE('#fff7ec', 30, 45, 17, 11) + `<path d="M30 35 C40 35 45 40 46 45 C40 44 34 40 30 35 Z" fill="#c98544"/>` + petFeet('#fff7ec') +
    PE('#fff7ec', 30, 28, 16, 14.5) + `<path d="M17 22 C20 12 40 12 43 22 C38 18 33 17 30 26 C27 17 22 18 17 22 Z" fill="#c98544"/>` +
    PE('#8a5a2b', 15, 30, 5.5, 10, 12) + PE('#8a5a2b', 45, 30, 5.5, 10, -12) + petFace(30) + petBadge(lv),
  corgi: lv => PE('#f5a35c', 30, 45, 18, 11) + `<ellipse cx="30" cy="48" rx="10" ry="7" fill="#fff7ec"/>` + petFeet('#fff7ec') +
    PS('#f5a35c', 'M13 24 L13 4 L27 15 Z') + PS('#f5a35c', 'M47 24 L47 4 L33 15 Z') +
    `<path d="M16 19 L16 9 L23 15 Z M44 19 L44 9 L37 15 Z" fill="#ffb3a7"/>` +
    PE('#f5a35c', 30, 28, 16, 14.5) + `<path d="M30 17 C27 24 22 30 21 36 C25 40 35 40 39 36 C38 30 33 24 30 17 Z" fill="#fff7ec"/>` + petFace(29, 7) + petBadge(lv),
  cat: lv => PS('#f3d7a7', 'M46 46 C58 46 58 30 52 24 C50 23 49 25 51 28 C55 34 52 42 45 41 Z') +
    PE('#f3d7a7', 30, 45, 16, 11) + petFeet('#fff7ec') +
    PS('#f3d7a7', 'M15 22 L16 7 L27 15 Z') + PS('#f3d7a7', 'M45 22 L44 7 L33 15 Z') +
    `<path d="M18 18 L19 11 L24 15 Z M42 18 L41 11 L36 15 Z" fill="#ffb3a7"/>` +
    PE('#f3d7a7', 30, 28, 16, 14.5) +
    `<path d="M30 15 L30 20 M25 16 L26 20 M35 16 L34 20" stroke="#c98544" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M10 31 L18 32 M10 35 L18 34 M50 31 L42 32 M50 35 L42 34" stroke="${PET_LINE}" stroke-width="1" stroke-linecap="round"/>` + petFace(29) + petBadge(lv),
  bunny: lv => PE('#ffffff', 22, 12, 4.5, 11, -8) + PE('#ffffff', 38, 12, 4.5, 11, 8) +
    `<ellipse cx="22" cy="13" rx="2" ry="7.5" fill="#ffc2d1" transform="rotate(-8 22 13)"/><ellipse cx="38" cy="13" rx="2" ry="7.5" fill="#ffc2d1" transform="rotate(8 38 13)"/>` +
    `<circle cx="48" cy="46" r="5" fill="#fff" stroke="${PET_LINE}" stroke-width="2"/>` +
    PE('#ffffff', 30, 45, 16, 11) + petFeet('#ffffff') + PE('#ffffff', 30, 30, 15, 13.5) + petFace(31) + petBadge(lv),
};

/* gender: 'girl' 이면 여자아이만, 'boy' 이면 남자아이만, 없으면 둘 다 고를 수 있어요. */
const ITEMS = [
  // ---------- 남자아이 머리 ----------
  { id: 'hair_short', cat: 'hair', gender: 'boy', name: '짧은 머리', price: 0,
    front: c => HP(c, 'M58 98 C54 62 72 44 100 44 C130 44 148 62 142 98 L138 82 L130 78 L124 66 L114 76 L104 64 L94 76 L84 66 L76 78 L66 76 Z') +
      HL(c, 'M100 48 Q98 56 104 64 M118 50 Q124 58 124 66 M82 52 Q80 60 84 66') + SHINE('M82 54 Q96 48 112 50') },
  { id: 'hair_side', cat: 'hair', gender: 'boy', name: '가르마 머리', price: 3,
    front: c => HP(c, 'M58 98 C54 62 72 44 100 44 C130 44 148 62 142 98 C140 88 136 82 128 80 C112 76 92 70 80 58 C74 68 64 80 58 98 Z') +
      HL(c, 'M80 58 Q104 72 128 80 M90 50 Q112 62 134 70') + SHINE('M96 50 Q112 54 126 62') },
  { id: 'hair_messy', cat: 'hair', gender: 'boy', name: '덥수룩 머리', price: 5,
    front: c => HP(c, 'M56 98 C50 80 52 64 60 56 C58 46 70 40 78 44 C82 34 96 32 102 40 C110 30 126 34 128 44 C138 40 148 50 144 60 C152 68 150 84 144 98 C140 86 134 78 128 76 L122 84 C118 76 112 72 106 74 L100 82 C94 74 86 72 80 76 L72 86 C68 80 62 84 56 98 Z') +
      HL(c, 'M78 48 Q84 58 80 74 M102 42 Q106 58 104 72 M126 48 Q124 62 128 74') + SHINE('M86 46 Q100 40 114 44') },
  { id: 'hair_quiff', cat: 'hair', gender: 'boy', name: '올린 앞머리', price: 6,
    front: c => HP(c, 'M58 98 C56 72 62 58 72 52 C80 34 110 26 134 30 C146 32 152 40 146 46 C150 54 146 64 142 70 L142 98 C138 82 132 72 120 68 C104 64 82 68 70 78 C64 84 60 90 58 98 Z') +
      HL(c, 'M76 54 Q104 38 140 40 M80 64 Q108 50 142 54') + SHINE('M92 40 Q110 32 128 34') },
  { id: 'hair_spiky', cat: 'hair', gender: 'boy', name: '뾰족 머리', price: 6,
    front: c => HP(c, 'M58 98 L54 60 L68 62 L68 38 L86 52 L96 28 L108 50 L124 34 L126 56 L144 56 L142 98 L132 72 L118 68 L100 66 L84 68 L70 74 Z') +
      HL(c, 'M86 52 L90 66 M108 50 L106 66 M126 56 L120 68') + SHINE('M80 52 L88 44') },
  // ---------- 여자아이 머리 ----------
  { id: 'hair_long', cat: 'hair', gender: 'girl', name: '긴 생머리', price: 0,
    back: c => HP(c, LONG_BACK) + HL(c, 'M58 120 Q56 150 58 172 M142 120 Q144 150 142 172'),
    front: c => HP(c, 'M60 96 C58 62 76 46 100 46 C126 46 144 62 140 96 C136 78 128 68 118 63 C108 72 84 76 60 90 Z') +
      HP(c, LOCK_L) + HP(c, LOCK_R) +
      HL(c, 'M118 63 Q124 52 128 50 M100 70 Q90 64 84 56 M60 120 Q58 146 56 168 M140 120 Q142 146 144 168') + SHINE('M78 58 Q100 49 122 57') },
  { id: 'hair_bob', cat: 'hair', gender: 'girl', name: '앞머리 단발', price: 3,
    back: c => HP(c, 'M54 92 C52 56 72 42 100 42 C128 42 148 56 146 92 L148 132 Q146 140 136 136 L64 136 Q54 140 52 132 Z'),
    front: c => HP(c, 'M58 100 C56 62 74 44 100 44 C126 44 144 62 142 100 L140 80 Q100 85 60 80 Z') +
      HP(c, 'M60 80 L56 132 Q62 137 70 134 L69 96 Z') + HP(c, 'M140 80 L144 132 Q138 137 130 134 L131 96 Z') +
      HL(c, 'M80 62 L79 81 M100 56 L100 83 M120 62 L121 81') + SHINE('M76 56 Q100 47 124 56') },
  { id: 'hair_sideswept', cat: 'hair', gender: 'girl', name: '옆머리 단발', price: 4,
    back: c => HP(c, 'M54 90 C52 56 72 42 100 42 C128 42 148 56 146 90 C148 110 150 124 158 134 Q146 141 136 132 L64 132 Q54 141 42 134 C50 124 52 110 54 90 Z'),
    front: c => HP(c, 'M58 100 C56 62 74 44 100 44 C126 44 144 62 142 100 C140 86 134 74 124 66 C110 80 84 88 62 94 Z') +
      HP(c, 'M60 88 C56 106 54 120 50 134 Q58 138 66 131 C66 116 68 102 70 92 Z') +
      HL(c, 'M124 66 Q100 82 66 92 M118 52 Q100 72 72 82') + SHINE('M84 54 Q104 48 122 54') },
  { id: 'hair_hime', cat: 'hair', gender: 'girl', name: '일자 앞머리', price: 5,
    back: c => HP(c, LONG_BACK),
    front: c => HP(c, 'M58 100 C56 62 74 44 100 44 C126 44 144 62 142 100 L140 80 Q100 85 60 80 Z') +
      HP(c, LOCK_L) + HP(c, LOCK_R) +
      HL(c, 'M78 62 L77 81 M92 57 L92 83 M108 57 L108 83 M122 62 L123 81 M60 120 Q58 146 56 168 M140 120 Q142 146 144 168') + SHINE('M76 56 Q100 47 124 56') },
  { id: 'hair_wavy', cat: 'hair', gender: 'girl', name: '웨이브 머리', price: 6,
    back: c => HP(c, 'M100 40 C64 40 48 64 48 98 C42 112 52 124 46 138 C40 152 52 162 46 176 Q54 188 70 180 L130 180 Q146 188 154 176 C148 162 160 152 154 138 C148 124 158 112 152 98 C152 64 136 40 100 40 Z'),
    front: c => HP(c, 'M58 100 C56 62 74 44 100 44 C126 44 144 62 142 100 C138 80 124 62 100 54 C76 62 62 80 58 100 Z') +
      HP(c, 'M60 84 C50 100 62 112 54 126 C46 140 58 150 52 166 C50 176 58 182 66 176 C70 162 62 152 68 140 C74 128 64 116 70 102 Z') +
      HP(c, 'M140 84 C150 100 138 112 146 126 C154 140 142 150 148 166 C150 176 142 182 134 176 C130 162 138 152 132 140 C126 128 136 116 130 102 Z') +
      HL(c, 'M100 54 L100 46 M84 60 Q72 72 66 90 M116 60 Q128 72 134 90') + SHINE('M78 56 Q90 50 98 50 M102 50 Q112 50 122 56') },
  { id: 'hair_pigtail', cat: 'hair', gender: 'girl', name: '양갈래 머리', price: 5,
    back: c => HP(c, 'M50 84 C34 96 32 126 44 146 C50 136 56 118 58 96 Z') + HP(c, 'M150 84 C166 96 168 126 156 146 C150 136 144 118 142 96 Z'),
    front: c => HP(c, SHORT_TOP) + HL(c, 'M100 46 Q96 56 98 64 M84 50 Q80 60 82 68 M116 50 Q120 60 118 66') +
      SHINE('M80 54 Q100 46 120 54') + `<circle cx="57" cy="88" r="6" fill="${TIE}"/><circle cx="143" cy="88" r="6" fill="${TIE}"/>` },
  { id: 'hair_pony', cat: 'hair', gender: 'girl', name: '포니테일', price: 5,
    back: c => HP(c, 'M126 56 C176 54 178 110 162 146 C158 124 150 104 136 94 Z'),
    front: c => HP(c, SHORT_TOP) + HL(c, 'M100 46 Q96 56 98 64 M84 50 Q80 60 82 68 M150 80 Q164 100 160 130') +
      SHINE('M80 54 Q100 46 120 54') + `<circle cx="133" cy="60" r="6" fill="${TIE}"/>` },
  { id: 'hair_bun', cat: 'hair', gender: 'girl', name: '올림머리', price: 8,
    back: c => HP(c, 'M100 23 a17 17 0 1 0 0.1 0 Z') + HL(c, 'M90 34 Q100 26 110 34'),
    front: c => HP(c, 'M60 92 C56 58 76 48 100 48 C124 48 144 58 140 92 C134 74 120 64 100 62 C80 64 66 74 60 92 Z') +
      HL(c, 'M100 50 Q100 56 100 62 M82 54 Q74 64 70 76 M118 54 Q126 64 130 76') +
      `<path d="M86 52 Q100 46 114 52" stroke="${TIE}" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  // ---------- 둘 다 ----------
  { id: 'hair_curly', cat: 'hair', name: '곱슬머리', price: 6,
    back: c => `<g fill="${c.hair}" stroke="${c.hairD}" stroke-width="2.5"><circle cx="58" cy="100" r="12"/><circle cx="142" cy="100" r="12"/><circle cx="57" cy="118" r="10"/><circle cx="143" cy="118" r="10"/></g>`,
    front: c => `<g fill="${c.hair}" stroke="${c.hairD}" stroke-width="2.5"><circle cx="64" cy="82" r="13"/><circle cx="72" cy="62" r="14"/><circle cx="138" cy="84" r="11"/><circle cx="134" cy="68" r="13"/>
      <circle cx="122" cy="56" r="14"/><circle cx="106" cy="50" r="14"/><circle cx="88" cy="52" r="14"/></g>` + SHINE('M84 46 Q96 42 106 44') },
  // ---------- 머리 색 ----------
  { id: 'hc_brown', cat: 'hairColor', name: '갈색', price: 0, color: '#3b2a1a' },
  { id: 'hc_black', cat: 'hairColor', name: '검은색', price: 0, color: '#111827' },
  { id: 'hc_blonde', cat: 'hairColor', name: '금색', price: 4, color: '#eab308' },
  { id: 'hc_red', cat: 'hairColor', name: '빨간색', price: 5, color: '#c2410c' },
  { id: 'hc_pink', cat: 'hairColor', name: '분홍색', price: 6, color: '#f472b6' },
  { id: 'hc_blue', cat: 'hairColor', name: '파란색', price: 8, color: '#3b82f6' },
  { id: 'hc_purple', cat: 'hairColor', name: '보라색', price: 8, color: '#8b5cf6' },
  // ---------- 표정 ----------
  { id: 'fc_smile', cat: 'face', name: '방긋', price: 0, draw: () => `<circle cx="86" cy="95" r="4.5" fill="${INK}"/><circle cx="114" cy="95" r="4.5" fill="${INK}"/>
      <path d="M88 110 Q100 120 112 110" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  { id: 'fc_grin', cat: 'face', name: '활짝', price: 3, draw: () => `<path d="M80 97 Q86 89 92 97 M108 97 Q114 89 120 97" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M86 107 Q100 128 114 107 Z" fill="#b91c1c"/>` },
  { id: 'fc_wink', cat: 'face', name: '윙크', price: 5, draw: () => `<circle cx="86" cy="95" r="4.5" fill="${INK}"/>
      <path d="M108 96 Q114 100 120 96" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M88 110 Q100 120 112 110" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  { id: 'fc_sparkle', cat: 'face', name: '반짝 눈', price: 8, draw: () => `<circle cx="86" cy="95" r="7" fill="${INK}"/><circle cx="114" cy="95" r="7" fill="${INK}"/>
      <circle cx="84" cy="92" r="2.6" fill="#fff"/><circle cx="112" cy="92" r="2.6" fill="#fff"/>
      <path d="M93 112 Q100 118 107 112" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  // ---------- 옷 ----------
  { id: 'cl_blue', cat: 'clothes', name: '파란 티셔츠', price: 0, draw: () => `<path d="${BODY}" fill="#3b82f6"/>` },
  { id: 'cl_pink', cat: 'clothes', name: '분홍 티셔츠', price: 0, draw: () => `<path d="${BODY}" fill="#f9a8d4"/>` },
  { id: 'cl_hoodie', cat: 'clothes', name: '빨간 후드티', price: 5, draw: () => `<path d="${BODY}" fill="#ef4444"/>
      <path d="M78 147 Q100 164 122 147" stroke="#b91c1c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M92 156 L90 178 M108 156 L110 178" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'cl_stripe', cat: 'clothes', name: '줄무늬 티셔츠', price: 6, draw: c => `<defs><clipPath id="${c.uid}s"><path d="${BODY}"/></clipPath></defs>
      <path d="${BODY}" fill="#fff"/><g clip-path="url(#${c.uid}s)" fill="#f59e0b"><rect x="0" y="152" width="200" height="8"/>
      <rect x="0" y="168" width="200" height="8"/><rect x="0" y="184" width="200" height="8"/></g>` },
  { id: 'cl_dress', cat: 'clothes', name: '원피스', price: 8, draw: () => `<path d="M58 200 Q62 150 100 146 Q138 150 142 200 Z" fill="#a855f7"/>
      <path d="M84 148 Q100 160 116 148" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="66" y="172" width="68" height="6" fill="#7e22ce"/><circle cx="100" cy="175" r="5" fill="#fde047"/>` },
  { id: 'cl_hanbok', cat: 'clothes', name: '한복', price: 10, draw: () => `<path d="${BODY}" fill="#fde047"/>
      <path d="M84 146 L100 170 L116 146" stroke="#fff" stroke-width="6" fill="none"/>
      <path d="M104 168 L114 194 M104 168 L96 194" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'cl_suit', cat: 'clothes', name: '멋진 정장', price: 12, draw: () => `<path d="${BODY}" fill="#1f2937"/>
      <polygon points="88,145 100,174 112,145" fill="#fff"/><polygon points="97,150 103,150 106,176 100,184 94,176" fill="#dc2626"/>` },
  { id: 'cl_hero', cat: 'clothes', name: '히어로 망토', price: 15,
    back: () => `<polygon points="58,152 28,200 172,200 142,152" fill="#dc2626"/>`,
    draw: () => `<path d="${BODY}" fill="#2563eb"/><polygon points="${starPts(100, 176, 14, 6)}" fill="#facc15"/>` },
  // ---------- 모자 ----------
  { id: 'hat_none', cat: 'hat', name: '없음', price: 0, draw: () => '' },
  { id: 'hat_bow', cat: 'hat', name: '리본', price: 5, draw: () => `<g fill="${TIE}"><polygon points="128,54 110,42 110,66"/><polygon points="128,54 146,42 146,66"/>
      <circle cx="128" cy="54" r="6"/></g>` },
  { id: 'hat_cat', cat: 'hat', name: '고양이 귀', price: 6, draw: c => `<polygon points="62,72 64,32 92,54" fill="${c.hair}"/><polygon points="138,72 136,32 108,54" fill="${c.hair}"/>
      <polygon points="68,62 69,42 84,54" fill="#f9a8d4"/><polygon points="132,62 131,42 116,54" fill="#f9a8d4"/>` },
  { id: 'hat_flower', cat: 'hat', name: '꽃 머리띠', price: 7, draw: () => `<path d="M62 74 Q100 34 138 74" stroke="#22c55e" stroke-width="5" fill="none"/>
      <g fill="#fb7185"><circle cx="80" cy="50" r="6"/><circle cx="90" cy="46" r="6"/><circle cx="84" cy="58" r="6"/><circle cx="74" cy="58" r="6"/></g>
      <circle cx="82" cy="53" r="4" fill="#fde047"/>` },
  { id: 'hat_cap', cat: 'hat', name: '야구 모자', price: 8, draw: () => `<ellipse cx="130" cy="78" rx="34" ry="7" fill="#b91c1c"/>
      <path d="M60 80 Q60 44 100 44 Q140 44 140 80 Z" fill="#ef4444"/><circle cx="100" cy="45" r="4" fill="#b91c1c"/>` },
  { id: 'hat_tiara', cat: 'hat', name: '티아라', price: 12, draw: () => `<path d="M72 62 L80 50 L90 58 L100 40 L110 58 L120 50 L128 62 Z" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="100" cy="52" r="4.5" fill="#ec4899"/><circle cx="82" cy="57" r="3" fill="#60a5fa"/><circle cx="118" cy="57" r="3" fill="#60a5fa"/>` },
  { id: 'hat_wizard', cat: 'hat', name: '마법사 모자', price: 12, draw: () => `<polygon points="68,68 100,2 132,68" fill="#7c3aed"/>
      <ellipse cx="100" cy="68" rx="46" ry="9" fill="#6d28d9"/><polygon points="${starPts(100, 40, 9, 4)}" fill="#facc15"/>` },
  { id: 'hat_crown', cat: 'hat', name: '왕관', price: 20, draw: () => `<polygon points="62,72 62,38 81,56 100,30 119,56 138,38 138,72" fill="#facc15" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="100" cy="60" r="5" fill="#dc2626"/><circle cx="78" cy="64" r="4" fill="#2563eb"/><circle cx="122" cy="64" r="4" fill="#16a34a"/>` },
  // ---------- 소품 ----------
  { id: 'acc_none', cat: 'acc', name: '없음', price: 0, draw: () => '' },
  { id: 'acc_glasses', cat: 'acc', name: '동그란 안경', price: 4, draw: () => `<g stroke="${INK}" stroke-width="3" fill="none"><circle cx="86" cy="95" r="11"/><circle cx="114" cy="95" r="11"/>
      <path d="M97 95 L103 95 M75 93 L62 89 M125 93 L138 89"/></g>` },
  { id: 'acc_sun', cat: 'acc', name: '선글라스', price: 6, draw: () => `<rect x="73" y="87" width="26" height="16" rx="7" fill="#111827"/><rect x="101" y="87" width="26" height="16" rx="7" fill="#111827"/>
      <path d="M97 92 L103 92 M73 92 L62 88 M127 92 L138 88" stroke="#111827" stroke-width="3"/>` },
  { id: 'acc_abacus', cat: 'acc', name: '주판', price: 8, draw: () => `<rect x="14" y="148" width="62" height="42" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="4"/>
      <path d="M14 162 L76 162" stroke="#92400e" stroke-width="3"/><g stroke="#92400e" stroke-width="2"><path d="M28 150 V188 M45 150 V188 M62 150 V188"/></g>
      <g fill="#b45309"><rect x="22" y="152" width="12" height="7" rx="3"/><rect x="39" y="152" width="12" height="7" rx="3"/><rect x="56" y="152" width="12" height="7" rx="3"/>
      <rect x="22" y="166" width="12" height="7" rx="3"/><rect x="39" y="174" width="12" height="7" rx="3"/><rect x="56" y="166" width="12" height="7" rx="3"/></g>` },
  { id: 'acc_balloon', cat: 'acc', name: '풍선', price: 10, draw: () => `<path d="M160 196 Q172 160 164 124" stroke="#64748b" stroke-width="2" fill="none"/>
      <ellipse cx="164" cy="100" rx="19" ry="23" fill="#f43f5e"/><polygon points="164,122 159,128 169,128" fill="#f43f5e"/>` },
  { id: 'acc_wand', cat: 'acc', name: '별 지팡이', price: 15, draw: () => `<path d="M156 196 L172 142" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
      <polygon points="${starPts(174, 132, 15, 6.5)}" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>` },
  // ---------- 배경 ----------
  { id: 'bg_basic', cat: 'bg', name: '기본', price: 0, draw: () => `<rect width="200" height="200" fill="#f1f5f9"/>` },
  { id: 'bg_sky', cat: 'bg', name: '맑은 하늘', price: 3, draw: () => `<rect width="200" height="200" fill="#bae6fd"/>
      <g fill="#fff"><circle cx="34" cy="40" r="12"/><circle cx="50" cy="34" r="15"/><circle cx="66" cy="42" r="11"/><rect x="34" y="40" width="34" height="13"/></g>` },
  { id: 'bg_sunset', cat: 'bg', name: '노을', price: 5, draw: () => `<rect width="200" height="200" fill="#fdba74"/>
      <rect y="110" width="200" height="90" fill="#fda4af"/><circle cx="160" cy="58" r="22" fill="#fde047"/>` },
  { id: 'bg_night', cat: 'bg', name: '밤하늘', price: 8, draw: () => `<rect width="200" height="200" fill="#1e293b"/>
      <circle cx="160" cy="40" r="15" fill="#fef9c3"/><g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="60" cy="58" r="1.6"/>
      <circle cx="24" cy="96" r="1.8"/><circle cx="178" cy="100" r="2"/><circle cx="130" cy="22" r="1.5"/><circle cx="90" cy="20" r="1.8"/></g>` },
  { id: 'bg_sea', cat: 'bg', name: '바다', price: 8, draw: () => `<rect width="200" height="200" fill="#7dd3fc"/>
      <path d="M0 150 Q25 140 50 150 T100 150 T150 150 T200 150 V200 H0 Z" fill="#0284c7"/>` },
  { id: 'bg_forest', cat: 'bg', name: '숲', price: 10, draw: () => `<rect width="200" height="200" fill="#dcfce7"/>
      <g fill="#16a34a"><polygon points="22,150 6,190 38,190"/><polygon points="22,120 8,160 36,160"/>
      <polygon points="178,150 162,190 194,190"/><polygon points="178,120 164,160 192,160"/></g>` },
  // ---------- 펫 ----------
  { id: 'pet_none', cat: 'pet', name: '없음', price: 0, draw: () => '' },
  { id: 'pet_shiba', cat: 'pet', name: '시바견', price: 5, draw: PETS.shiba },
  { id: 'pet_beagle', cat: 'pet', name: '비글', price: 8, draw: PETS.beagle },
  { id: 'pet_cat', cat: 'pet', name: '고양이', price: 10, draw: PETS.cat },
  { id: 'pet_corgi', cat: 'pet', name: '웰시코기', price: 10, draw: PETS.corgi },
  { id: 'pet_bunny', cat: 'pet', name: '토끼', price: 12, draw: PETS.bunny },
  { id: 'pet_spitz', cat: 'pet', name: '하얀 스피츠', price: 15, draw: PETS.spitz },
];
/* 펫 레벨: 밥을 5번 줄 때마다 1씩 올라 최고 10 */
const PET_FOOD_PER_LV = 5, PET_MAX_LV = 10, PET_FOOD_PRICE = 1;
function petLevel(food) { return Math.min(PET_MAX_LV, 1 + Math.floor((food || 0) / PET_FOOD_PER_LV)); }
function renderPet(id, px, lv, cls) {
  const it = ITEM_BY_ID[id];
  if (!it || it.cat !== 'pet' || id === 'pet_none') return '';
  return `<svg class="petsvg ${cls || ''}" viewBox="-3 -4 66 66" width="${px}" height="${px}" role="img" aria-label="${it.name}"><g class="pet">${it.draw(lv || 1)}</g></svg>`;
}
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(it => [it.id, it]));
const DEFAULT_EQUIP = {
  hair: 'hair_short', hairColor: 'hc_brown', face: 'fc_smile', clothes: 'cl_blue',
  hat: 'hat_none', acc: 'acc_none', bg: 'bg_basic', pet: 'pet_none',
};
/* 남자아이/여자아이를 고르면 바뀌는 기본 모습 (둘 다 무료) */
const GENDER_DEFAULTS = {
  boy:  { hair: 'hair_short', clothes: 'cl_blue' },
  girl: { hair: 'hair_long',  clothes: 'cl_pink' },
};
const LASHES = `<path d="M79 91 L74 87 M82 88 L79 83 M121 91 L126 87 M118 88 L121 83" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;

/* look = { gender, hair, hairColor, face, clothes, hat, acc, bg } */
let svgUid = 0;
function renderCharacter(look, px, cls) {
  const get = cat => {
    const it = ITEM_BY_ID[look[cat]];
    return it && it.cat === cat ? it : ITEM_BY_ID[DEFAULT_EQUIP[cat]];
  };
  const hc = get('hairColor').color;
  const c = { uid: 'c' + (++svgUid), hair: hc, hairD: shadeHex(hc, -0.45) };
  const cl = get('clothes'), hair = get('hair');
  // 펫은 캐릭터 아래쪽 옆에 앉아요. 주판(왼쪽 소품)을 들고 있으면 오른쪽에 앉아요.
  const petLayer = () => {
    const p = get('pet');
    if (!p || p.id === 'pet_none') return '';
    const x = get('acc').id === 'acc_abacus' ? 118 : 8;
    // 바깥 g 는 자리, 안쪽 g 는 깡충 움직임 (움직임이 자리를 덮어쓰지 않도록 나눔)
    return `<g transform="translate(${x} 126) scale(1.24)"><g class="pet">${p.draw(look.petLv || 1)}</g></g>`;
  };
  return `<svg class="char ${cls || ''}" viewBox="0 0 200 200" width="${px}" height="${px}" role="img" aria-label="캐릭터">
    ${get('bg').draw(c)}
    <g class="body">
      ${cl.back ? cl.back(c) : ''}
      ${hair.back ? hair.back(c) : ''}
      <rect x="90" y="124" width="20" height="26" fill="${SKIN}"/>
      ${cl.draw(c)}
      <circle cx="60" cy="99" r="8" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/>
      <circle cx="140" cy="99" r="8" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/>
      <circle cx="100" cy="92" r="40" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/>
      ${look.gender === 'girl' ? LASHES : ''}
      ${hair.front(c)}
      <circle cx="75" cy="108" r="6" fill="#fb7185" opacity=".35"/><circle cx="125" cy="108" r="6" fill="#fb7185" opacity=".35"/>
      ${get('face').draw(c)}
      ${get('hat').draw(c)}
      ${get('acc').draw(c)}
    </g>
    ${petLayer()}
  </svg>`;
}
