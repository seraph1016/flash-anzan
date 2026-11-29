/* 화면 진행, 저장, 상점 */
const $ = id => document.getElementById(id);
const SCREENS = ['setup', 'shop', 'sudoku', 'stage', 'answer', 'result', 'examResult'];
function show(name) { SCREENS.forEach(s => { $(s).hidden = (s !== name); }); window.scrollTo(0, 0); }

/* ================================================================
   저장 — 각 휴대폰(브라우저)에 자동으로 저장됩니다.
   별, 아이템, 캐릭터, 최고 점수, 설정, 풀던 급수 시험까지 저장되어
   앱을 껐다가 다시 켜도 이어서 할 수 있습니다.
   ================================================================ */
/* ⚠ STORE_KEY 는 절대 바꾸지 마세요. 바꾸면 모든 사람의 기록이 안 보이게 됩니다.
   저장 형식이 바뀌면 SAVE_VERSION 을 올리고 아래 migrateStore() 에 옮기는 방법을 추가합니다. */
const STORE_KEY = 'flashAnzan.v1';
const SAVE_VERSION = 2;
function loadStore() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; }
  catch (e) { return {}; }
}
function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
const store = loadStore();
const isFirstRun = Object.keys(store).length === 0;

/* 예전 버전의 기록을 새 버전 형식으로 옮깁니다. 옮기기 전 기록은 따로 한 벌 보관해 둡니다. */
function migrateStore() {
  const from = Number.isInteger(store.saveVersion) ? store.saveVersion : 1;
  if (from >= SAVE_VERSION) return;
  if (!isFirstRun) { try { localStorage.setItem(STORE_KEY + '.before-v' + SAVE_VERSION, JSON.stringify(store)); } catch (e) {} }
  // v1 → v2: 저장 버전 번호와 앱 버전 기록을 새로 넣습니다. (나머지 기록은 그대로 사용)
  store.saveVersion = SAVE_VERSION;
}
migrateStore();

/* 앱이 새 버전으로 바뀌었는지 확인 → 처음 화면에서 알려 줍니다. */
const upgradedFrom = !isFirstRun && store.appVersion !== APP_VERSION ? (store.appVersion || '이전') : null;
store.appVersion = APP_VERSION;
store.best = store.best || {};
store.stars = Number.isFinite(store.stars) ? store.stars : 0;
store.timestop = Number.isFinite(store.timestop) ? store.timestop : 0;
store.owned = Array.isArray(store.owned) ? store.owned : [];
store.gender = store.gender === 'girl' ? 'girl' : 'boy';
store.equip = Object.assign({}, DEFAULT_EQUIP, GENDER_DEFAULTS[store.gender], store.equip || {});
store.charName = typeof store.charName === 'string' ? store.charName : '';
store.sound = store.sound !== false;
function isOwned(id) { const it = ITEM_BY_ID[id]; return !!it && (it.price === 0 || store.owned.includes(id)); }
for (const cat in DEFAULT_EQUIP) {
  const it = ITEM_BY_ID[store.equip[cat]];
  if (!it || it.cat !== cat || !isOwned(it.id)) store.equip[cat] = DEFAULT_EQUIP[cat];
}
// 지금 성별에 맞지 않는 머리(예: 여자아이 + 뾰족 머리)는 기본 머리로 바꿉니다. 산 아이템은 그대로 가지고 있어요.
if (!hairFits(ITEM_BY_ID[store.equip.hair], store.gender)) store.equip.hair = GENDER_DEFAULTS[store.gender].hair;
if (store.examProg && !(GRADE_LIST[store.examProg.gradeIdx] && Array.isArray(store.examProg.items) &&
    store.examProg.items.length < EXAM_COUNT)) delete store.examProg;
let mode = store.mode === 'free' ? 'free' : 'grade';
let gradeIdx = Number.isInteger(store.gradeIdx) && store.gradeIdx >= 0 && store.gradeIdx < GRADE_LIST.length ? store.gradeIdx : 0;
if (store.free) {
  $('fDigits').value = store.free.digits; $('fCount').value = store.free.count;
  $('fSec').value = store.free.seconds;  $('fOp').value = store.free.op;
}
saveStore();

/* 브라우저가 저장 공간을 정리할 때 이 앱의 기록을 지우지 않도록 요청합니다. */
function askPersist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
document.addEventListener('pointerdown', askPersist, { once: true });

/* 펫마다 준 밥 개수 { pet_shiba: 7, ... } */
store.pets = store.pets && typeof store.pets === 'object' && !Array.isArray(store.pets) ? store.pets : {};
for (const k in store.pets) if (!Number.isFinite(store.pets[k]) || store.pets[k] < 0) store.pets[k] = 0;
function petLv(id) { return petLevel(store.pets[id || store.equip.pet]); }

function charName() { return store.charName.trim() || '내 캐릭터'; }
function myLook(extra) {
  const look = Object.assign({ gender: store.gender }, store.equip, extra || {});
  look.petLv = petLv(look.pet);
  return look;
}

/* ---------- 알림 ---------- */
function toast(msg, ms) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), ms || 2000);
}
function showModal(title, bodyHtml, okText) {
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = bodyHtml;
  $('modalOk').textContent = okText || '알겠어요';
  $('modal').hidden = false;
}
$('modalOk').onclick = () => { $('modal').hidden = true; };

/* ---------- 처음 화면 ---------- */
function clamp(v, a, b, d) { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }
function getFreeCfg() {
  return {
    digits: $('fDigits').value,
    count: Math.round(clamp($('fCount').value, 3, 20, 5)),
    seconds: clamp($('fSec').value, 1, 30, 5),
    op: $('fOp').value,
  };
}
const TILE_COLORS = [
  ['#7fd0ff', '#2f8ff0', '#1d5fb0'], ['#c3a4ff', '#7c4dff', '#4a2a9e'], ['#8ef06a', '#3fb52a', '#2a7d1b'],
  ['#ffcf6e', '#ff9a1a', '#c26a00'], ['#ff9a9a', '#e23b3b', '#a11f1f'],
];
function passedCount() { return GRADE_LIST.filter(g => (store.best[g.name] || 0) >= EXAM_PASS).length; }

function renderHud() {
  $('miniChar').innerHTML = renderCharacter(myLook(), 60);
  $('charNameTxt').textContent = charName();
  $('starCount').textContent = store.stars;
  $('tsCount').textContent = store.timestop;
  const n = passedCount();
  $('lvFill').style.width = (n / GRADE_LIST.length * 100) + '%';
  $('lvTxt').textContent = '합격 ' + n + ' / ' + GRADE_LIST.length;
  $('soundIco').textContent = store.sound ? '🔊' : '🔇';
  $('soundLbl').textContent = store.sound ? '소리 켬' : '소리 끔';
  $('btnInstall').hidden = isStandalone();
}
function renderGrades() {
  const grid = $('gradeGrid');
  grid.innerHTML = '';
  GRADE_LIST.forEach((g, i) => {
    const [c1, c2, c3] = TILE_COLORS[Math.floor(i / 2) % TILE_COLORS.length];
    const best = store.best[g.name];
    const card = document.createElement('div');
    card.className = 'gcard wood' + (i === gradeIdx ? ' sel' : '');
    card.innerHTML =
      `<div class="gtile" style="--c1:${c1};--c2:${c2};--c3:${c3}">${g.name}${best >= EXAM_PASS ? '<span class="stamp">합격</span>' : ''}</div>
       <div class="gspec">${DIGIT_LABEL[g.digits]}</div>
       <div class="gspec2">${g.count}개 · ${fmtSec(g.seconds)}초 · ${OP_LABEL[g.op]}</div>
       <div class="gbest">${best != null ? '🏆 최고 ' + best + '/' + EXAM_COUNT + (best >= EXAM_PASS ? ' · 합격' : '') : '아직 시험 전'}</div>
       <div class="gbtns"><button class="btn green" data-act="practice">▶ 연습</button><button class="btn orange" data-act="exam">📝 시험</button></div>`;
    card.onclick = e => {
      gradeIdx = i; store.gradeIdx = i; saveStore();
      const act = e.target.closest('[data-act]');
      if (act && act.dataset.act === 'practice') startPractice(g);
      else if (act && act.dataset.act === 'exam') startExam();
      else { grid.querySelectorAll('.gcard').forEach((c, j) => c.classList.toggle('sel', j === i)); }
    };
    grid.appendChild(card);
  });
  // 아래 주판알: 합격한 급수는 초록, 지금 보는 급수는 크게
  const dots = $('gradeDots'); dots.innerHTML = '';
  GRADE_LIST.forEach((g, i) => {
    const b = document.createElement('button');
    b.className = (store.best[g.name] || 0) >= EXAM_PASS ? 'pass' : '';
    b.setAttribute('aria-label', g.name);
    b.onclick = () => scrollToGrade(i, true);
    dots.appendChild(b);
  });
  markVisibleGrade();
}
function scrollToGrade(i, smooth) {
  const grid = $('gradeGrid'), card = grid.children[i];
  if (!card) return;
  grid.scrollTo({ left: card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
}
function visibleGradeIdx() {
  const grid = $('gradeGrid'), mid = grid.scrollLeft + grid.clientWidth / 2;
  let best = 0, bestD = Infinity;
  [...grid.children].forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bestD) { bestD = d; best = i; } });
  return best;
}
function markVisibleGrade() {
  const v = visibleGradeIdx();
  [...$('gradeDots').children].forEach((b, i) => b.classList.toggle('on', i === v));
}
function centerSelectedGrade() {
  const grid = $('gradeGrid'), card = grid.children[gradeIdx];
  if (!card) return;
  const prev = grid.style.scrollBehavior;
  grid.style.scrollBehavior = 'auto';
  grid.scrollLeft = card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2;
  grid.style.scrollBehavior = prev;
  markVisibleGrade();
}
$('gradeGrid').addEventListener('scroll', () => requestAnimationFrame(markVisibleGrade), { passive: true });
function renderResume() {
  const ep = store.examProg;
  $('resumeCard').hidden = !ep;
  if (!ep) return;
  $('resumeT1').textContent = '📝 ' + GRADE_LIST[ep.gradeIdx].name + ' 시험 중';
  $('resumeT2').textContent = ep.items.length + ' / ' + EXAM_COUNT + ' 문제 풀었어요';
}
function renderSetup() {
  document.querySelectorAll('[data-mode]').forEach(t => t.classList.toggle('on', t.dataset.mode === mode));
  $('gradePanel').hidden = mode !== 'grade';
  $('freePanel').hidden = mode !== 'free';
  renderHud();
  renderResume();
  renderGrades();
  const c = getFreeCfg();
  $('freeHint').textContent = '숫자 하나당 약 ' + fmtSec(c.seconds / c.count) + '초 · 맞히면 ⭐ ' + STAR_PER_CORRECT;
}
function goSetup() { renderSetup(); show('setup'); if (mode === 'grade') requestAnimationFrame(centerSelectedGrade); }

document.querySelectorAll('[data-mode]').forEach(t => t.onclick = () => {
  mode = t.dataset.mode; store.mode = mode; saveStore(); goSetup();
});
['fDigits', 'fCount', 'fSec', 'fOp'].forEach(id => $(id).addEventListener('change', () => {
  const c = getFreeCfg();
  $('fCount').value = c.count; $('fSec').value = c.seconds;
  store.free = c; saveStore(); renderSetup();
}));
$('arrL').onclick = () => scrollToGrade(Math.max(0, visibleGradeIdx() - 1), true);
$('arrR').onclick = () => scrollToGrade(Math.min(GRADE_LIST.length - 1, visibleGradeIdx() + 1), true);
$('btnStartFree').onclick = () => startPractice(getFreeCfg());
$('btnSound').onclick = () => { store.sound = !store.sound; saveStore(); renderHud(); if (store.sound) { ensureAudio(); beep(880, 0.08); } };

/* ---------- 앱 설치 (홈 화면에 추가) ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
window.addEventListener('appinstalled', () => { deferredPrompt = null; renderHud(); toast('홈 화면에 설치했어요! 🎉'); });
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
$('btnInstall').onclick = async () => {
  if (deferredPrompt) { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) showModal('📲 아이폰에 설치하기',
    '1. <b>Safari</b>로 이 주소를 열어요<br>2. 아래쪽 <b>공유 버튼(□↑)</b>을 눌러요<br>3. <b>홈 화면에 추가</b>를 눌러요<br><br>' +
    '⚠️ 아이폰은 Safari와 홈 화면 앱의 기록이 <b>따로</b> 저장돼요.<br>설치 전에 <b>💾 내 기록 → 복사하기</b>로 코드를 받아 두고,<br>설치한 앱에서 <b>되살리기</b>에 붙여 넣으면 그대로 이어져요.');
  else showModal('📲 휴대폰에 설치하기',
    '1. <b>Chrome</b>으로 이 주소를 열어요<br>2. 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요<br>3. <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요<br><br>홈 화면 아이콘으로 열면 앱처럼 실행되고, 기록도 그대로 이어져요.');
};

/* ---------- 상점 · 꾸미기 ---------- */
let shopCat = 'help', pendingBuy = null, pendingTimer = null;
function openShop(cat) { pendingBuy = null; if (cat) shopCat = cat; show('shop'); $('charName').value = store.charName; renderShop(); }
function setGender(g) {
  if (store.gender === g) return;
  const from = GENDER_DEFAULTS[store.gender], to = GENDER_DEFAULTS[g];
  // 기본(무료) 머리와 옷을 입고 있을 때만 새 성별의 기본 모습으로 바꿉니다. 산 아이템은 그대로 둡니다.
  for (const cat in to) if (store.equip[cat] === from[cat]) store.equip[cat] = to[cat];
  if (!hairFits(ITEM_BY_ID[store.equip.hair], g)) store.equip.hair = to.hair;   // 다른 성별 전용 머리는 기본 머리로
  store.gender = g; saveStore(); renderShop();
}
function askBuy(key, price, doBuy) {
  if (store.stars < price) return;
  if (pendingBuy !== key) {                 // 첫 번째 누름: 확인 요청
    pendingBuy = key; clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pendingBuy = null; renderShop(); }, 3000);
    renderShop(); return;
  }
  pendingBuy = null; clearTimeout(pendingTimer);  // 두 번째 누름: 구매
  store.stars -= price; doBuy(); saveStore(); renderShop();
}
function buyButton(key, price) {
  const b = document.createElement('button');
  if (store.stars < price) { b.className = 'btn gray'; b.disabled = true; b.textContent = '🔒 ⭐ ' + price; }
  else if (pendingBuy === key) { b.className = 'btn red'; b.textContent = '한 번 더 눌러요'; }
  else { b.className = 'btn orange'; b.textContent = '⭐ ' + price + ' 사기'; }
  return b;
}
function renderShop() {
  $('shopStars').textContent = store.stars;
  $('bigChar').innerHTML = renderCharacter(myLook(), 160);
  document.querySelectorAll('[data-gender]').forEach(b => b.classList.toggle('on', b.dataset.gender === store.gender));
  const tabs = $('shopTabs'); tabs.innerHTML = '';
  CATS.forEach(([cat, label]) => {
    const b = document.createElement('button');
    b.className = cat === shopCat ? 'on' : '';
    b.textContent = label;
    b.onclick = () => { shopCat = cat; pendingBuy = null; renderShop(); };
    tabs.appendChild(b);
  });
  const grid = $('itemGrid'); grid.innerHTML = '';
  if (shopCat === 'help') {
    const card = document.createElement('div'); card.className = 'item wood help';
    card.innerHTML = `<div class="ts-icon">⏸</div><div class="iname">타임스톱</div>
      <div class="desc">연습할 때 숫자를 ${TIMESTOP_SECONDS}초 멈춰요.<br>문제마다 1번 쓸 수 있어요.<br>급수 시험에서는 못 써요.</div>
      <div class="desc"><b>가지고 있는 개수: ${store.timestop}개</b></div>`;
    const b = buyButton('timestop', TIMESTOP_PRICE);
    b.onclick = () => askBuy('timestop', TIMESTOP_PRICE, () => { store.timestop++; toast('타임스톱을 샀어요! (' + store.timestop + '개)'); });
    card.appendChild(b); grid.appendChild(card);
    return;
  }
  if (shopCat === 'pet') renderPetCare(grid);
  ITEMS.filter(it => it.cat === shopCat && hairFits(it, store.gender)).forEach(it => {
    const card = document.createElement('div');
    const equipped = store.equip[it.cat] === it.id;
    card.className = 'item wood' + (equipped ? ' equipped' : '');
    if (it.cat === 'pet') {
      card.innerHTML = '<div class="thumb pet-thumb">' + (it.id === 'pet_none' ? '<span class="nopet">🚫</span>' : renderPet(it.id, 96, petLv(it.id))) + '</div>';
    } else card.innerHTML = '<div class="thumb">' + renderCharacter(myLook({ [it.cat]: it.id }), 100) + '</div>';
    const name = document.createElement('div'); name.className = 'iname'; name.textContent = it.name;
    card.appendChild(name);
    let b;
    if (equipped) { b = document.createElement('button'); b.className = 'btn blue'; b.disabled = true; b.textContent = '✔ 착용 중'; }
    else if (isOwned(it.id)) {
      b = document.createElement('button'); b.className = 'btn blue'; b.textContent = '착용하기';
      b.onclick = () => { store.equip[it.cat] = it.id; saveStore(); renderShop(); };
    } else {
      b = buyButton(it.id, it.price);
      b.onclick = () => askBuy(it.id, it.price, () => {
        store.owned.push(it.id); store.equip[it.cat] = it.id; toast(it.name + ' 샀어요!');
      });
    }
    card.appendChild(b); grid.appendChild(card);
  });
}
/* 펫 돌보기 카드: 지금 데리고 다니는 펫, 레벨, 밥 주기 */
function renderPetCare(grid) {
  const id = store.equip.pet, it = ITEM_BY_ID[id];
  const card = document.createElement('div');
  card.className = 'item wood help petcare';
  if (!it || id === 'pet_none') {
    card.innerHTML = '<div class="iname">🐾 펫 친구를 데려와요</div><div class="desc">아래에서 펫을 고르면 캐릭터 옆에 같이 다녀요.<br>밥을 주면 레벨이 올라 목걸이와 이름표가 생겨요.</div>';
    grid.appendChild(card); return;
  }
  const food = store.pets[id] || 0, lv = petLevel(food), max = lv >= PET_MAX_LV;
  const into = food % PET_FOOD_PER_LV;
  const hearts = max ? '💖'.repeat(PET_FOOD_PER_LV) : '❤️'.repeat(into) + '🤍'.repeat(PET_FOOD_PER_LV - into);
  card.innerHTML = `<div class="pet-stage" id="petStage">${renderPet(id, 120, lv)}</div>
    <div class="iname">${it.name} <span class="petlv">Lv ${lv}</span></div>
    <div class="hearts">${hearts}</div>
    <div class="desc">${max ? '최고 레벨이에요! 금색 별 이름표를 받았어요 ⭐' : '밥을 ' + (PET_FOOD_PER_LV - into) + '번 더 주면 Lv ' + (lv + 1) + (lv + 1 === 5 ? ' · 빨간 목걸이!' : lv + 1 === PET_MAX_LV ? ' · 금색 별 이름표!' : '')}</div>`;
  const b = document.createElement('button');
  if (store.stars < PET_FOOD_PRICE) { b.className = 'btn gray'; b.disabled = true; b.textContent = '🦴 밥 주기 (⭐ ' + PET_FOOD_PRICE + ' 필요)'; }
  else { b.className = 'btn orange'; b.textContent = '🦴 밥 주기 ⭐ ' + PET_FOOD_PRICE; }
  b.onclick = () => {
    if (store.stars < PET_FOOD_PRICE) return;
    store.stars -= PET_FOOD_PRICE;
    store.pets[id] = (store.pets[id] || 0) + 1;
    const up = petLevel(store.pets[id]) > lv;
    saveStore(); renderShop();
    const st = $('petStage');
    if (st) { st.classList.add('fed'); const h = document.createElement('span'); h.className = 'float-heart'; h.textContent = up ? '🎉' : '💕'; st.appendChild(h); }
    beep(up ? 988 : 660, 0.08);
    if (up) toast(it.name + ' 레벨 업! Lv ' + petLevel(store.pets[id]));
  };
  card.appendChild(b); grid.appendChild(card);
}
$('btnShop').onclick = () => openShop('help');
$('btnShopBack').onclick = goSetup;
$('btnShopHome').onclick = goSetup;
document.querySelectorAll('[data-gender]').forEach(b => b.onclick = () => setGender(b.dataset.gender));
$('charName').addEventListener('input', () => { store.charName = $('charName').value.slice(0, 12); saveStore(); });

/* ---------- 소리 ---------- */
let actx = null;
function ensureAudio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (actx && actx.state === 'suspended') actx.resume();
}
function beep(freq, dur) {
  if (!store.sound || !actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

/* ---------- 진행 ---------- */
let runToken = 0, rafId = null, timers = [], playCtl = null;
function cancelRun() { runToken++; cancelAnimationFrame(rafId); timers.forEach(clearTimeout); timers = []; playCtl = null; $('freezeBadge').hidden = true; }
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
function setFlash(text, cls) {
  const el = $('flash');
  el.textContent = text; el.className = cls || '';
  el.style.setProperty('--len', Math.max(1, text.length));
}
function numText(x) { return x < 0 ? '−' + Math.abs(x) : String(x); }
function shortName(cfg) { return cfg.name || '자유 모드'; }

function updateTSButton() {
  const b = $('btnTS');
  b.hidden = !!exam;                     // 급수 시험에서는 타임스톱을 쓸 수 없음
  if (exam || !current) return;
  if (current.tsUsed) { b.disabled = true; b.textContent = '⏸ 이번 문제에 썼어요'; }
  else if (store.timestop <= 0) { b.disabled = true; b.textContent = '⏸ 타임스톱 없음'; }
  else { b.disabled = !playCtl; b.textContent = '⏸ 타임스톱 ×' + store.timestop; }
}
function useTimeStop() {
  if (exam || !playCtl || !current || current.tsUsed || store.timestop <= 0) return;
  if (playCtl.pause()) {
    store.timestop--; current.tsUsed = true; saveStore();
    beep(330, 0.15); updateTSButton();
  }
}

function runProblem(problem, cfg, info, onDone) {
  cancelRun();
  const tok = runToken;
  current.tsUsed = false;
  show('stage');
  $('stageInfo').textContent = info;
  setFlash('');
  updateTSButton();
  let c = 3;
  const tick = () => {
    if (tok !== runToken) return;
    if (c > 0) { setFlash(String(c), 'count'); beep(523, 0.08); c--; later(tick, 1000); }
    else { setFlash(''); later(() => play(problem.nums, cfg.seconds, tok, onDone), 400); }
  };
  tick();
}

/* 숫자를 정해진 전체 시간에 맞춰 표시합니다.
   한 칸 = 전체 시간 ÷ 개수. 칸의 앞 75%는 숫자, 뒤 25%는 빈 화면.
   타임스톱을 쓰면 그 시간만큼 시계를 멈췄다가 이어서 진행합니다. */
const SHOW_RATIO = 0.75;
function play(nums, seconds, tok, onDone) {
  const total = seconds * 1000, slot = total / nums.length;
  const beepDur = Math.min(0.06, slot * 0.5 / 1000);
  const timing = { expected: total, shows: [], blanks: [], end: null, paused: 0 };
  window.__flashTiming = timing;
  let last = -1, maxState = -1, pausedTotal = 0, pauseStart = null;
  const t0 = performance.now();
  playCtl = {
    pause() {
      if (pauseStart !== null) return false;
      pauseStart = performance.now();
      const t = pauseStart - t0 - pausedTotal;
      const i = Math.max(0, Math.min(nums.length - 1, Math.floor(t / slot)));
      setFlash(numText(nums[i]), 'frozen');    // 빈 화면이었으면 방금 숫자를 다시 보여줌
      $('freezeBadge').textContent = '⏸ ' + TIMESTOP_SECONDS; $('freezeBadge').hidden = false;
      return true;
    },
  };
  updateTSButton();
  const frame = now => {
    if (tok !== runToken) return;
    if (pauseStart !== null) {
      const left = TIMESTOP_SECONDS * 1000 - (now - pauseStart);
      if (left > 0) { $('freezeBadge').textContent = '⏸ ' + Math.ceil(left / 1000); rafId = requestAnimationFrame(frame); return; }
      pausedTotal += now - pauseStart; timing.paused = pausedTotal;
      pauseStart = null; $('freezeBadge').hidden = true; last = -1;
    }
    const t = now - t0 - pausedTotal;
    if (t >= total) { setFlash(''); timing.end = t; playCtl = null; onDone(); return; }
    const i = Math.floor(t / slot);
    const inShow = (t - i * slot) < slot * SHOW_RATIO;
    const state = i * 2 + (inShow ? 0 : 1);
    if (state !== last) {
      const fresh = state > maxState;   // 타임스톱 뒤 같은 숫자로 돌아올 때는 소리를 다시 내지 않음
      last = state; maxState = Math.max(maxState, state);
      if (inShow) { setFlash(numText(nums[i])); if (fresh) { beep(880, beepDur); timing.shows.push(t); } }
      else { setFlash(''); if (fresh) timing.blanks.push(t); }
    }
    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);
}

let current = null;   // { problem, cfg, replayed, tsUsed }
let exam = null;      // { gradeIdx, cfg, items: [] }
let answering = false;
let ansBuf = '';

function newProblem(cfg) { current = { problem: generateProblem(cfg), cfg, replayed: false, tsUsed: false }; }
function startPractice(cfg) {
  ensureAudio();
  exam = null;
  newProblem(cfg);
  runProblem(current.problem, cfg, shortName(cfg) + ' 연습', showAnswer);
}

/* ---------- 답 입력 (화면 숫자판 + 키보드) ---------- */
function renderAns() { $('ansBox').textContent = ansBuf; $('ansBox').classList.toggle('empty', !ansBuf); }
function keyIn(k) {
  if (!answering) return;
  if (k === 'ok') { submit(); return; }
  if (k === 'del') ansBuf = ansBuf.slice(0, -1);
  else if (ansBuf.length < 6) ansBuf = (ansBuf === '0' ? '' : ansBuf) + k;
  renderAns();
}
['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].forEach(k => {
  const b = document.createElement('button');
  b.className = 'key' + (k === 'del' ? ' del' : k === 'ok' ? ' ok' : '');
  b.textContent = k === 'del' ? '⌫' : k === 'ok' ? '확인' : k;
  b.setAttribute('aria-label', k === 'del' ? '지우기' : k === 'ok' ? '확인' : k);
  b.onclick = () => keyIn(k);
  $('keypad').appendChild(b);
});
function showAnswer() {
  show('answer');
  answering = true; ansBuf = ''; renderAns();
  $('keypad').querySelectorAll('button').forEach(b => { b.disabled = false; });
  $('examFeedback').textContent = ''; $('examFeedback').className = '';
  $('answerInfo').textContent = exam
    ? exam.cfg.name + ' 시험 ' + (exam.items.length + 1) + ' / ' + EXAM_COUNT
    : shortName(current.cfg) + ' 연습' + (current.replayed ? ' · 다시 보기' : '');
}
function submit() {
  if (!answering || ansBuf === '') return;
  answering = false;
  const user = Number(ansBuf), p = current.problem, correct = user === p.answer;
  if (exam) {
    exam.items.push({ nums: p.nums, answer: p.answer, user, correct });
    store.examProg = { gradeIdx: exam.gradeIdx, items: exam.items };   // 한 문제마다 저장 → 꺼도 이어서 가능
    saveStore();
    $('keypad').querySelectorAll('button').forEach(b => { b.disabled = true; });
    $('examFeedback').textContent = correct ? '⭕ 정답!' : '❌ 오답 (정답 ' + p.answer + ')';
    $('examFeedback').className = correct ? 'ok' : 'bad';
    later(nextExamQuestion, 1200);
  } else {
    let earned = 0;
    if (correct && !current.replayed) { earned = STAR_PER_CORRECT; store.stars += earned; saveStore(); }
    showResult(user, correct, earned);
  }
}
function fillChips(el, nums) {
  el.innerHTML = '';
  nums.forEach((x, i) => {
    const s = document.createElement('span');
    s.className = 'chip' + (x < 0 ? ' minus' : '');
    s.textContent = x < 0 ? '−' + Math.abs(x) : (i === 0 ? String(x) : '+' + x);
    el.appendChild(s);
  });
}
function showResult(user, correct, earned) {
  show('result');
  $('resultChar').innerHTML = renderCharacter(myLook(), 96, correct ? 'happy' : '');
  $('verdict').textContent = correct ? '정답이에요!' : '아쉬워요!';
  $('verdict').className = 'verdict ' + (correct ? 'ok' : 'bad');
  const g = $('starGain');
  if (earned > 0) { g.className = 'gain'; g.textContent = '+⭐ ' + earned + ' (모두 ' + store.stars + ')'; }
  else if (correct) { g.className = 'gain none'; g.textContent = '다시 보기는 별이 없어요'; }
  else { g.className = ''; g.textContent = ''; }
  fillChips($('resultNums'), current.problem.nums);
  $('resultAnswer').textContent = current.problem.answer;
  $('resultUser').textContent = '내 답: ' + user;
  setTimeout(() => $('btnNext').focus({ preventScroll: true }), 30);
}

/* ---------- 급수 시험 ---------- */
function startExam() {
  ensureAudio();
  exam = { gradeIdx, cfg: GRADE_LIST[gradeIdx], items: [] };
  store.examProg = { gradeIdx, items: [] }; saveStore();
  nextExamQuestion();
}
function resumeExam() {
  const ep = store.examProg;
  if (!ep) return;
  ensureAudio();
  gradeIdx = ep.gradeIdx; store.gradeIdx = gradeIdx;
  exam = { gradeIdx, cfg: GRADE_LIST[gradeIdx], items: ep.items.slice() };
  nextExamQuestion();
}
function nextExamQuestion() {
  if (!exam) return;
  if (exam.items.length >= EXAM_COUNT) { finishExam(); return; }
  newProblem(exam.cfg);
  runProblem(current.problem, exam.cfg, exam.cfg.name + ' 시험 ' + (exam.items.length + 1) + '/' + EXAM_COUNT, showAnswer);
}
function finishExam() {
  const g = exam.cfg, score = exam.items.filter(it => it.correct).length, passed = score >= EXAM_PASS;
  const prevBest = store.best[g.name];
  if (prevBest == null || score > prevBest) store.best[g.name] = score;
  const earned = score * STAR_PER_EXAM_CORRECT;   // 맞힌 개수만큼 별 (다 맞히면 10개)
  store.stars += earned;
  delete store.examProg;
  saveStore();
  show('examResult');
  $('examTitle').textContent = g.name + ' 시험 결과';
  $('examScore').textContent = score + ' / ' + EXAM_COUNT;
  $('examPass').textContent = passed ? '🎉 합격! 다음 급수에 도전해요' : '불합격 · ' + EXAM_PASS + '개 맞으면 합격';
  $('examPass').className = 'pass ' + (passed ? 'ok' : 'bad');
  $('examGain').className = earned > 0 ? 'gain' : '';
  $('examGain').textContent = earned > 0
    ? (score === EXAM_COUNT ? '💯 다 맞혔어요! ' : '맞힌 ' + score + '개 ') + '+⭐ ' + earned
    : '';
  $('examBest').textContent = '최고 점수 ' + store.best[g.name] + ' / ' + EXAM_COUNT +
    (prevBest == null || score > prevBest ? ' · 새 기록!' : '');
  const tb = $('examRows'); tb.innerHTML = '';
  exam.items.forEach((it, i) => {
    const tr = document.createElement('tr');
    const nums = it.nums.map((x, j) => x < 0 ? '−' + Math.abs(x) : (j === 0 ? x : '+' + x)).join(' ');
    [String(i + 1), nums, String(it.answer), String(it.user), it.correct ? '⭕' : '❌'].forEach((v, k) => {
      const td = document.createElement('td'); td.textContent = v;
      if (k === 1) td.className = 'nums';
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
  const hasNext = exam.gradeIdx < GRADE_LIST.length - 1;
  $('btnNextGrade').hidden = !(passed && hasNext);
  $('btnNextGrade').textContent = hasNext ? '▶ ' + GRADE_LIST[exam.gradeIdx + 1].name + ' 도전' : '';
}

/* ---------- 버튼 연결 ---------- */
function goHome() {
  const wasExam = exam && store.examProg;
  cancelRun(); exam = null; answering = false;
  goSetup();
  if (wasExam && store.examProg.items.length > 0) toast('시험 기록을 저장했어요. 나중에 이어서 해요!');
}
$('btnStop').onclick = goHome;
$('btnTS').onclick = useTimeStop;
$('btnNext').onclick = () => {
  ensureAudio();
  newProblem(current.cfg);
  runProblem(current.problem, current.cfg, shortName(current.cfg) + ' 연습', showAnswer);
};
$('btnReplay').onclick = () => {
  ensureAudio();
  current.replayed = true;
  runProblem(current.problem, current.cfg, shortName(current.cfg) + ' 다시 보기', showAnswer);
};
$('btnHome1').onclick = goHome;
$('btnHome2').onclick = goHome;
$('btnRetryExam').onclick = () => { gradeIdx = exam.gradeIdx; startExam(); };
$('btnNextGrade').onclick = () => { gradeIdx = exam.gradeIdx + 1; store.gradeIdx = gradeIdx; saveStore(); startExam(); };
$('btnResume').onclick = resumeExam;
$('btnResumeDrop').onclick = () => { delete store.examProg; saveStore(); renderResume(); toast('시험을 그만뒀어요'); };
document.addEventListener('keydown', e => {
  if (!$('modal').hidden) { if (e.target.tagName === 'TEXTAREA') return; if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); $('modal').hidden = true; } return; }
  if (!$('stage').hidden) {
    if (e.key === 'Escape') goHome();
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); useTimeStop(); }
    return;
  }
  if (!$('answer').hidden) {
    if (/^[0-9]$/.test(e.key)) keyIn(e.key);
    else if (e.key === 'Backspace') { e.preventDefault(); keyIn('del'); }
    else if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) keyIn('ok'); }
  }
});

/* ---------- 기록 백업 · 불러오기 ----------
   백업 코드를 복사해 두면, 다른 휴대폰이나 기록을 지운 뒤에도 그대로 되살릴 수 있습니다. */
const BACKUP_PREFIX = 'FA1:';
function makeBackupCode() {
  const bytes = new TextEncoder().encode(JSON.stringify(store));
  let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return BACKUP_PREFIX + btoa(bin);
}
function readBackupCode(code) {
  code = (code || '').replace(/\s+/g, '');
  if (!code.startsWith(BACKUP_PREFIX)) return null;
  try {
    const bin = atob(code.slice(BACKUP_PREFIX.length));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
    return data && typeof data === 'object' && !Array.isArray(data) && Number.isFinite(data.stars) ? data : null;
  } catch (e) { return null; }
}
/* 기록 한 줄 요약: ⭐ 27 · 하늘이 · 합격 2급 */
function saveSummary(d) {
  const passed = GRADE_LIST.filter(g => ((d.best || {})[g.name] || 0) >= EXAM_PASS).length;
  const name = (typeof d.charName === 'string' && d.charName.trim()) || '이름 없음';
  return '⭐ ' + d.stars + ' · ' + name + ' · 합격 ' + passed + '급';
}
/* 복사: ① 클립보드 → ② 옛날 방식 복사 → ③ 둘 다 막혀 있으면 코드 전체를 선택해 둠 */
async function copyText(text, area) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  try {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy'); t.remove();
    if (ok) return true;
  } catch (e) {}
  if (area) { area.removeAttribute('readonly'); area.focus(); area.select(); area.setSelectionRange(0, text.length); }
  return false;
}
function bkMsg(id, text, kind) { const el = $(id); el.textContent = text; el.className = 'bk-msg' + (kind ? ' ' + kind : ''); }

function openBackup() {
  const code = makeBackupCode();
  showModal('💾 내 기록', `
    <div class="bk-sum">${saveSummary(store)}</div>
    <div class="bk-note">기록은 이 휴대폰에 자동으로 저장되고,<br>앱이 새 버전으로 바뀌어도 그대로 남아요.</div>
    <div class="bk-h">① 백업 코드 보관하기</div>
    <textarea id="bkCode" class="bk-code" readonly rows="3"></textarea>
    <div class="bk-row">
      <button class="btn blue small" id="bkCopy">📋 복사하기</button>
      <button class="btn green small" id="bkShare">📤 보내기</button>
    </div>
    <div class="bk-msg" id="bkCopyMsg">복사해서 메모장이나 카톡 "나에게 보내기"에 보관해요</div>
    <div class="bk-h">② 백업 코드로 되살리기</div>
    <textarea id="bkIn" class="bk-code" rows="3" placeholder="여기를 길게 눌러 백업 코드를 붙여 넣어요"></textarea>
    <div class="bk-row">
      <button class="btn gray small" id="bkPaste">📥 붙여넣기</button>
      <button class="btn orange small" id="bkLoad" disabled>되살리기</button>
    </div>
    <div class="bk-msg" id="bkLoadMsg">코드를 넣으면 어떤 기록인지 먼저 보여 줘요</div>
    <div class="bk-confirm" id="bkConfirm" hidden>
      <div class="bk-ctext" id="bkCText"></div>
      <div class="bk-row">
        <button class="btn gray small" id="bkNo">취소</button>
        <button class="btn red small" id="bkYes">바꾸기</button>
      </div>
    </div>
    <div class="bk-ver">앱 버전 ${APP_VERSION}</div>`, '닫기');
  $('bkCode').value = code;

  $('bkCopy').onclick = async () => {
    if (await copyText(code, $('bkCode'))) bkMsg('bkCopyMsg', '✔ 복사했어요! 메모장이나 카톡에 붙여 넣어 보관해요', 'ok');
    else bkMsg('bkCopyMsg', '코드를 모두 선택해 두었어요. 파란 부분을 길게 눌러 "복사"를 눌러요', 'warn');
  };
  // 휴대폰 공유 창(카톡, 메시지, 메모 등)으로 바로 보내기
  if (navigator.share) {
    $('bkShare').onclick = async () => {
      try { await navigator.share({ title: '플래시 암산 백업 코드', text: code }); bkMsg('bkCopyMsg', '✔ 보냈어요! 받은 곳에 잘 보관해요', 'ok'); }
      catch (e) { if (e && e.name !== 'AbortError') $('bkCopy').onclick(); }
    };
  } else $('bkShare').hidden = true;

  let pending = null;
  const check = () => {
    const raw = $('bkIn').value.trim();
    $('bkConfirm').hidden = true;
    if (!raw) { pending = null; $('bkLoad').disabled = true; bkMsg('bkLoadMsg', '코드를 넣으면 어떤 기록인지 먼저 보여 줘요'); return; }
    pending = readBackupCode(raw);
    $('bkLoad').disabled = !pending;
    if (pending) bkMsg('bkLoadMsg', '✔ ' + saveSummary(pending) + ' 기록이에요', 'ok');
    else bkMsg('bkLoadMsg', '코드가 맞지 않아요. "FA1:"로 시작하는 코드 전체를 넣어 주세요', 'bad');
  };
  $('bkIn').addEventListener('input', check);
  $('bkPaste').onclick = async () => {
    try { $('bkIn').value = await navigator.clipboard.readText(); check(); }
    catch (e) { $('bkIn').focus(); bkMsg('bkLoadMsg', '위 칸을 길게 눌러 "붙여넣기"를 눌러 주세요', 'warn'); }
  };
  $('bkLoad').onclick = () => {
    if (!pending) return;
    $('bkCText').innerHTML = '지금 기록 <b>' + saveSummary(store).replace(/</g, '&lt;') + '</b><br>⬇<br>백업 기록 <b>' +
      saveSummary(pending).replace(/</g, '&lt;') + '</b><br>으로 바꿀까요?';
    $('bkConfirm').hidden = false;
    $('bkConfirm').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('bkNo').onclick = () => { $('bkConfirm').hidden = true; };
  $('bkYes').onclick = () => {
    try {
      localStorage.setItem(STORE_KEY + '.before-restore', JSON.stringify(store));
      localStorage.setItem(STORE_KEY, JSON.stringify(pending));
      if (localStorage.getItem(STORE_KEY) !== JSON.stringify(pending)) throw new Error('not saved');
    } catch (e) { bkMsg('bkLoadMsg', '저장이 안 돼요. 브라우저의 "비공개(시크릿) 모드"를 끄고 다시 해 주세요', 'bad'); return; }
    try { sessionStorage.setItem('flashAnzan.restored', saveSummary(pending)); } catch (e) {}
    location.reload();
  };
}
$('btnBackup').onclick = openBackup;

/* ---------- 기록이 지워지기 쉬운 곳 알려 주기 ----------
   카카오톡·네이버 같은 앱 안에서 열면 그 앱이 기록을 지울 수 있어요. */
function inAppBrowser() { return /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(navigator.userAgent); }
function storageWorks() { try { localStorage.setItem('flashAnzan.t', '1'); localStorage.removeItem('flashAnzan.t'); return true; } catch (e) { return false; } }
function renderSaveWarn() {
  const w = $('saveWarn');
  if (!storageWorks()) { w.hidden = false; $('saveWarnTxt').textContent = '기록을 저장할 수 없는 상태예요. 비공개(시크릿) 모드를 끄고 열어 주세요.'; return; }
  if (inAppBrowser()) { w.hidden = false; $('saveWarnTxt').textContent = '카톡 같은 앱 안에서는 기록이 지워질 수 있어요. 오른쪽 위 메뉴 → "다른 브라우저로 열기"를 눌러 주세요.'; return; }
  w.hidden = true;
}

/* ---------- 앱처럼 실행 (오프라인 지원) ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    // 앱을 다시 볼 때마다 새 버전이 있는지 확인합니다.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}

saveStore();
goSetup();
renderSaveWarn();
let restored = null;
try { restored = sessionStorage.getItem('flashAnzan.restored'); sessionStorage.removeItem('flashAnzan.restored'); } catch (e) {}
if (restored) showModal('✔ 기록을 되살렸어요', '<b>' + restored.replace(/</g, '&lt;') + '</b><br>이어서 해요!', '좋아요');
else if (upgradedFrom) toast('🎉 새 버전 업데이트! 기록은 그대로예요', 3500);
