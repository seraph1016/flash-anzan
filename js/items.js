/* ================================================================
   캐릭터와 꾸미기 아이템
   price(가격, 별 개수)만 바꾸면 가격이 바뀝니다.
   price가 0인 아이템은 처음부터 가지고 있습니다.
   ================================================================ */
const SKIN = '#ffd9b3', INK = '#1f2937', TIE = '#ec4899';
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
  ['help', '도움 아이템'], ['hair', '머리 모양'], ['hairColor', '머리 색'], ['face', '표정'],
  ['clothes', '옷'], ['hat', '모자'], ['acc', '소품'], ['bg', '배경'],
];
const SHORT_TOP = 'M60 92 Q58 48 100 48 Q142 48 140 92 Q132 66 100 64 Q68 66 60 92 Z';

const ITEMS = [
  // ---------- 머리 모양 (back: 머리 뒤쪽, front: 앞머리) ----------
  { id: 'hair_short', cat: 'hair', name: '짧은 머리', price: 0, front: c => `<path d="${SHORT_TOP}" fill="${c.hair}"/>` },
  { id: 'hair_long', cat: 'hair', name: '긴 생머리', price: 0,
    // 뒷머리: 둥근 정수리 + 목 뒤로 보이는 머리
    back: c => `<path d="M100 42 C66 42 50 64 50 98 C50 130 48 156 47 170 Q48 181 61 178 L139 178 Q152 181 153 170 C152 156 150 130 150 98 C150 64 134 42 100 42 Z" fill="${c.hair}"/>`,
    // 옆으로 넘긴 앞머리 + 어깨 앞으로 내려오는 옆머리 + 윤기
    front: c => `<g fill="${c.hair}">
        <path d="M60 96 C58 62 76 46 100 46 C126 46 144 62 140 96 C136 78 128 68 118 63 C108 72 84 76 60 90 Z"/>
        <path d="M61 86 C54 110 54 140 50 168 C49 177 57 183 65 178 C67 160 68 130 70 104 Z"/>
        <path d="M139 86 C146 110 146 140 150 168 C151 177 143 183 135 178 C133 160 132 130 130 104 Z"/>
      </g>
      <path d="M78 58 Q100 49 122 57" stroke="#fff" stroke-opacity=".28" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  { id: 'hair_bob', cat: 'hair', name: '단발머리', price: 3,
    back: c => `<path d="M56 84 Q54 42 100 42 Q146 42 144 84 L146 126 Q100 134 54 126 Z" fill="${c.hair}"/>`,
    front: c => `<path d="M60 82 Q60 46 100 46 Q140 46 140 82 Z" fill="${c.hair}"/>` },
  { id: 'hair_pigtail', cat: 'hair', name: '양갈래 머리', price: 5,
    back: c => `<ellipse cx="50" cy="112" rx="14" ry="27" fill="${c.hair}"/><ellipse cx="150" cy="112" rx="14" ry="27" fill="${c.hair}"/>`,
    front: c => `<path d="${SHORT_TOP}" fill="${c.hair}"/><circle cx="58" cy="86" r="6" fill="${TIE}"/><circle cx="142" cy="86" r="6" fill="${TIE}"/>` },
  { id: 'hair_pony', cat: 'hair', name: '포니테일', price: 5,
    back: c => `<path d="M126 56 Q178 58 166 142 Q156 118 138 96 Z" fill="${c.hair}"/>`,
    front: c => `<path d="${SHORT_TOP}" fill="${c.hair}"/><circle cx="133" cy="60" r="6" fill="${TIE}"/>` },
  { id: 'hair_spiky', cat: 'hair', name: '뾰족 머리', price: 6,
    front: c => `<polygon points="60,92 56,60 70,62 70,40 86,52 96,30 108,50 122,36 126,56 142,58 140,92 130,68 100,64 70,68" fill="${c.hair}"/>` },
  { id: 'hair_curly', cat: 'hair', name: '곱슬머리', price: 6,
    back: c => `<g fill="${c.hair}"><circle cx="58" cy="100" r="12"/><circle cx="142" cy="100" r="12"/><circle cx="57" cy="118" r="10"/><circle cx="143" cy="118" r="10"/></g>`,
    front: c => `<g fill="${c.hair}"><path d="${SHORT_TOP}"/><circle cx="64" cy="80" r="13"/><circle cx="72" cy="62" r="14"/><circle cx="88" cy="52" r="14"/>
      <circle cx="106" cy="50" r="14"/><circle cx="122" cy="56" r="14"/><circle cx="134" cy="70" r="13"/><circle cx="138" cy="86" r="11"/></g>` },
  { id: 'hair_bun', cat: 'hair', name: '올림머리', price: 8,
    back: c => `<circle cx="100" cy="40" r="17" fill="${c.hair}"/>`,
    front: c => `<path d="M60 90 Q58 50 100 50 Q142 50 140 90 Q130 66 100 62 Q70 66 60 90 Z" fill="${c.hair}"/>
      <path d="M86 55 Q100 49 114 55" stroke="${TIE}" stroke-width="5" fill="none" stroke-linecap="round"/>` },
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
];
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(it => [it.id, it]));
const DEFAULT_EQUIP = {
  hair: 'hair_short', hairColor: 'hc_brown', face: 'fc_smile', clothes: 'cl_blue',
  hat: 'hat_none', acc: 'acc_none', bg: 'bg_basic',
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
  const c = { uid: 'c' + (++svgUid), hair: get('hairColor').color };
  const cl = get('clothes'), hair = get('hair');
  return `<svg class="char ${cls || ''}" viewBox="0 0 200 200" width="${px}" height="${px}" role="img" aria-label="캐릭터">
    ${get('bg').draw(c)}
    <g class="body">
      ${cl.back ? cl.back(c) : ''}
      ${hair.back ? hair.back(c) : ''}
      <rect x="90" y="124" width="20" height="26" fill="${SKIN}"/>
      ${cl.draw(c)}
      <circle cx="100" cy="92" r="40" fill="${SKIN}"/>
      ${hair.front(c)}
      <circle cx="75" cy="108" r="6" fill="#fb7185" opacity=".35"/><circle cx="125" cy="108" r="6" fill="#fb7185" opacity=".35"/>
      ${get('face').draw(c)}
      ${look.gender === 'girl' ? LASHES : ''}
      ${get('hat').draw(c)}
      ${get('acc').draw(c)}
    </g>
  </svg>`;
}
