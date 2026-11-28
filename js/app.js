/* 화면 진행, 저장, 상점 */
const $ = id => document.getElementById(id);
const SCREENS = ['setup', 'shop', 'stage', 'answer', 'result', 'examResult'];
function show(name) { SCREENS.forEach(s => { $(s).hidden = (s !== name); }); window.scrollTo(0, 0); }

/* ---------- 저장 (이 브라우저에만 저장됩니다) ---------- */
const STORE_KEY = 'flashAnzan.v1';
function loadStore() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } }
function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
const store = loadStore();
store.best = store.best || {};
store.stars = Number.isFinite(store.stars) ? store.stars : 0;
store.timestop = Number.isFinite(store.timestop) ? store.timestop : 0;
store.owned = Array.isArray(store.owned) ? store.owned : [];
store.gender = store.gender === 'girl' ? 'girl' : 'boy';
store.equip = Object.assign({}, DEFAULT_EQUIP, GENDER_DEFAULTS[store.gender], store.equip || {});
store.charName = typeof store.charName === 'string' ? store.charName : '';
function isOwned(id) { const it = ITEM_BY_ID[id]; return !!it && (it.price === 0 || store.owned.includes(id)); }
for (const cat in DEFAULT_EQUIP) {
  const it = ITEM_BY_ID[store.equip[cat]];
  if (!it || it.cat !== cat || !isOwned(it.id)) store.equip[cat] = DEFAULT_EQUIP[cat];
}
let mode = store.mode === 'free' ? 'free' : 'grade';
let gradeIdx = Number.isInteger(store.gradeIdx) && store.gradeIdx >= 0 && store.gradeIdx < GRADE_LIST.length ? store.gradeIdx : 0;
if (store.free) {
  $('fDigits').value = store.free.digits; $('fCount').value = store.free.count;
  $('fSec').value = store.free.seconds;  $('fOp').value = store.free.op;
}
if (store.sound === false) $('sound').checked = false;
function charName() { return store.charName.trim() || '내 캐릭터'; }
function myLook(extra) { return Object.assign({ gender: store.gender }, store.equip, extra || {}); }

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
function getCfg() { return mode === 'grade' ? GRADE_LIST[gradeIdx] : getFreeCfg(); }
function cfgTitle(cfg) { return cfg.name ? describe(cfg, cfg.name) : describe(cfg, '자유 모드'); }

function renderGrades() {
  $('gradeGrid').innerHTML = '';
  GRADE_LIST.forEach((g, i) => {
    const b = document.createElement('button');
    b.className = 'grade' + (i === gradeIdx ? ' on' : '');
    const best = store.best[g.name];
    b.innerHTML = g.name + '<small>' + (best != null ? '최고 ' + best + '/' + EXAM_COUNT : '&nbsp;') + '</small>';
    b.onclick = () => { gradeIdx = i; store.gradeIdx = i; saveStore(); renderSetup(); };
    $('gradeGrid').appendChild(b);
  });
}
function renderTopbar() {
  $('miniChar').innerHTML = renderCharacter(myLook(), 64);
  $('charNameTxt').textContent = charName();
  $('starCount').textContent = store.stars;
  $('tsCount').textContent = store.timestop;
}
function renderSetup() {
  document.querySelectorAll('[data-mode]').forEach(t => t.classList.toggle('on', t.dataset.mode === mode));
  $('gradePanel').hidden = mode !== 'grade';
  $('freePanel').hidden = mode !== 'free';
  $('btnExam').hidden = mode !== 'grade';
  $('btnExam').textContent = '시험 보기 (' + EXAM_COUNT + '문제)';
  renderTopbar();
  renderGrades();
  const cfg = getCfg();
  $('summary').innerHTML = '';
  const main = document.createElement('div'); main.textContent = cfgTitle(cfg);
  const sub = document.createElement('div'); sub.className = 'muted';
  sub.textContent = '숫자 하나당 약 ' + fmtSec(cfg.seconds / cfg.count) + '초 · 맞히면 ⭐ ' + STAR_PER_CORRECT + '개';
  $('summary').append(main, sub);
}
document.querySelectorAll('[data-mode]').forEach(t => t.onclick = () => { mode = t.dataset.mode; store.mode = mode; saveStore(); renderSetup(); });
['fDigits', 'fCount', 'fSec', 'fOp'].forEach(id => $(id).addEventListener('change', () => {
  const c = getFreeCfg();
  $('fCount').value = c.count; $('fSec').value = c.seconds;
  store.free = c; saveStore(); renderSetup();
}));
$('sound').onchange = () => { store.sound = $('sound').checked; saveStore(); };

/* ---------- 상점 · 꾸미기 ---------- */
let shopCat = 'help', pendingBuy = null, pendingTimer = null;
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 1800);
}
function openShop() { pendingBuy = null; show('shop'); $('charName').value = store.charName; renderShop(); }
function setGender(g) {
  if (store.gender === g) return;
  const from = GENDER_DEFAULTS[store.gender], to = GENDER_DEFAULTS[g];
  // 기본(무료) 머리와 옷을 입고 있을 때만 새 성별의 기본 모습으로 바꿉니다. 산 아이템은 그대로 둡니다.
  for (const cat in to) if (store.equip[cat] === from[cat]) store.equip[cat] = to[cat];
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
  if (store.stars < price) { b.disabled = true; b.textContent = '⭐ ' + price + ' (별 부족)'; }
  else if (pendingBuy === key) { b.className = 'confirm'; b.textContent = '한 번 더 누르면 구매!'; }
  else b.textContent = '⭐ ' + price + ' 사기';
  return b;
}
function renderShop() {
  $('shopStars').textContent = store.stars;
  $('bigChar').innerHTML = renderCharacter(myLook(), 180);
  document.querySelectorAll('[data-gender]').forEach(b => b.classList.toggle('on', b.dataset.gender === store.gender));
  const tabs = $('shopTabs'); tabs.innerHTML = '';
  CATS.forEach(([cat, label]) => {
    const b = document.createElement('button');
    b.className = 'tab' + (cat === shopCat ? ' on' : '');
    b.textContent = label;
    b.onclick = () => { shopCat = cat; pendingBuy = null; renderShop(); };
    tabs.appendChild(b);
  });
  const grid = $('itemGrid'); grid.innerHTML = '';
  if (shopCat === 'help') {
    const card = document.createElement('div'); card.className = 'item';
    card.innerHTML = `<div class="ts-icon">⏸</div><div class="iname">타임스톱</div>
      <div class="desc">연습할 때 숫자를 ${TIMESTOP_SECONDS}초 멈춰요.<br>문제마다 1번 쓸 수 있어요.<br>(급수 시험에서는 못 써요)</div>
      <div class="desc"><b>가지고 있는 개수: ${store.timestop}개</b></div>`;
    const b = buyButton('timestop', TIMESTOP_PRICE);
    b.onclick = () => askBuy('timestop', TIMESTOP_PRICE, () => { store.timestop++; toast('타임스톱을 샀어요! (' + store.timestop + '개)'); });
    card.appendChild(b); grid.appendChild(card);
    return;
  }
  ITEMS.filter(it => it.cat === shopCat).forEach(it => {
    const card = document.createElement('div');
    const equipped = store.equip[it.cat] === it.id;
    card.className = 'item' + (equipped ? ' equipped' : '');
    card.innerHTML = '<div class="avatar">' + renderCharacter(myLook({ [it.cat]: it.id }), 110) + '</div>';
    const name = document.createElement('div'); name.className = 'iname'; name.textContent = it.name;
    card.appendChild(name);
    let b;
    if (equipped) { b = document.createElement('button'); b.className = 'own'; b.disabled = true; b.textContent = '착용 중'; }
    else if (isOwned(it.id)) {
      b = document.createElement('button'); b.className = 'own'; b.textContent = '착용하기';
      b.onclick = () => { store.equip[it.cat] = it.id; saveStore(); renderShop(); };
    } else {
      b = buyButton(it.id, it.price);
      b.onclick = () => askBuy(it.id, it.price, () => {
        store.owned.push(it.id); store.equip[it.cat] = it.id; toast(it.name + '을(를) 샀어요!');
      });
    }
    card.appendChild(b); grid.appendChild(card);
  });
}
$('btnShop').onclick = openShop;
$('btnShopBack').onclick = () => { renderSetup(); show('setup'); };
document.querySelectorAll('[data-gender]').forEach(b => b.onclick = () => setGender(b.dataset.gender));
$('charName').addEventListener('input', () => { store.charName = $('charName').value.slice(0, 12); saveStore(); });

/* ---------- 소리 ---------- */
let actx = null;
function ensureAudio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (actx && actx.state === 'suspended') actx.resume();
}
function beep(freq, dur) {
  if (!$('sound').checked || !actx) return;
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

function updateTSButton() {
  const b = $('btnTS');
  b.hidden = !!exam;                     // 급수 시험에서는 타임스톱을 쓸 수 없음
  if (exam || !current) return;
  if (current.tsUsed) { b.disabled = true; b.textContent = '⏸ 이번 문제에 사용했어요'; }
  else if (store.timestop <= 0) { b.disabled = true; b.textContent = '⏸ 타임스톱 없음 · 상점에서 살 수 있어요'; }
  else { b.disabled = !playCtl; b.textContent = '⏸ 타임스톱 (' + store.timestop + '개) · Space'; }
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

function newProblem(cfg) { current = { problem: generateProblem(cfg), cfg, replayed: false, tsUsed: false }; }
function startPractice() {
  ensureAudio();
  exam = null;
  newProblem(getCfg());
  runProblem(current.problem, current.cfg, cfgTitle(current.cfg), showAnswer);
}
function showAnswer() {
  show('answer');
  answering = true;
  $('ansInput').value = ''; $('ansInput').disabled = false; $('btnSubmit').disabled = false;
  $('examFeedback').textContent = ''; $('examFeedback').className = '';
  $('answerInfo').textContent = exam
    ? exam.cfg.name + ' 시험 ' + (exam.items.length + 1) + ' / ' + EXAM_COUNT
    : cfgTitle(current.cfg);
  setTimeout(() => $('ansInput').focus(), 30);
}
function submit() {
  if (!answering) return;
  const raw = $('ansInput').value.replace(/[^0-9]/g, '');
  if (raw === '') { $('ansInput').focus(); return; }
  answering = false;
  const user = Number(raw), p = current.problem, correct = user === p.answer;
  if (exam) {
    exam.items.push({ nums: p.nums, answer: p.answer, user, correct });
    $('ansInput').disabled = true; $('btnSubmit').disabled = true;
    $('examFeedback').textContent = correct ? '정답!' : '오답 (정답 ' + p.answer + ')';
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
  $('resultChar').innerHTML = renderCharacter(myLook(), 110, correct ? 'happy' : '');
  $('verdict').textContent = correct ? '정답입니다!' : '아쉬워요, 오답이에요';
  $('verdict').className = 'verdict ' + (correct ? 'ok' : 'bad');
  const g = $('starGain');
  if (earned > 0) { g.className = 'gain'; g.textContent = '+⭐ ' + earned + '  (모두 ' + store.stars + '개)'; }
  else if (correct) { g.className = 'gain none'; g.textContent = '다시 보기 문제는 별이 없어요'; }
  else { g.className = ''; g.textContent = ''; }
  fillChips($('resultNums'), current.problem.nums);
  $('resultAnswer').textContent = current.problem.answer;
  $('resultUser').textContent = '내 답: ' + user;
  setTimeout(() => $('btnNext').focus(), 30);
}

/* ---------- 급수 시험 ---------- */
function startExam() {
  ensureAudio();
  exam = { gradeIdx, cfg: GRADE_LIST[gradeIdx], items: [] };
  nextExamQuestion();
}
function nextExamQuestion() {
  if (!exam) return;
  if (exam.items.length >= EXAM_COUNT) { finishExam(); return; }
  newProblem(exam.cfg);
  runProblem(current.problem, exam.cfg,
    exam.cfg.name + ' 시험 ' + (exam.items.length + 1) + ' / ' + EXAM_COUNT, showAnswer);
}
function finishExam() {
  const g = exam.cfg, score = exam.items.filter(it => it.correct).length, passed = score >= EXAM_PASS;
  const prevBest = store.best[g.name];
  if (prevBest == null || score > prevBest) store.best[g.name] = score;
  if (passed) store.stars += STAR_EXAM_BONUS;
  saveStore();
  show('examResult');
  $('examTitle').textContent = describe(g, g.name) + ' 시험 결과';
  $('examScore').textContent = score + ' / ' + EXAM_COUNT;
  $('examPass').textContent = passed ? '합격! 다음 급수에 도전해 보세요' : '불합격 (' + EXAM_PASS + '문제 이상 맞으면 합격)';
  $('examPass').className = 'pass ' + (passed ? 'ok' : 'bad');
  $('examGain').className = passed ? 'gain' : '';
  $('examGain').textContent = passed ? '합격 보너스 +⭐ ' + STAR_EXAM_BONUS + '  (모두 ' + store.stars + '개)' : '';
  $('examBest').textContent = g.name + ' 최고 점수: ' + store.best[g.name] + ' / ' + EXAM_COUNT +
    (prevBest == null || score > prevBest ? ' (새 기록!)' : '');
  const tb = $('examRows'); tb.innerHTML = '';
  exam.items.forEach((it, i) => {
    const tr = document.createElement('tr');
    const nums = it.nums.map((x, j) => x < 0 ? '−' + Math.abs(x) : (j === 0 ? x : '+' + x)).join(' ');
    [String(i + 1), nums, String(it.answer), String(it.user), it.correct ? '○' : '✕'].forEach((v, k) => {
      const td = document.createElement('td'); td.textContent = v;
      if (k === 1) td.className = 'nums';
      if (k === 4) td.className = it.correct ? 'ok' : 'bad';
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
  const hasNext = exam.gradeIdx < GRADE_LIST.length - 1;
  $('btnNextGrade').hidden = !(passed && hasNext);
  $('btnNextGrade').textContent = hasNext ? GRADE_LIST[exam.gradeIdx + 1].name + ' 도전' : '';
}

/* ---------- 버튼 연결 ---------- */
function goHome() { cancelRun(); exam = null; answering = false; renderSetup(); show('setup'); }
$('btnStart').onclick = startPractice;
$('btnExam').onclick = startExam;
$('btnStop').onclick = goHome;
$('btnTS').onclick = useTimeStop;
$('btnSubmit').onclick = submit;
$('ansInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
$('ansInput').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); });
$('btnNext').onclick = () => {
  ensureAudio();
  newProblem(current.cfg);
  runProblem(current.problem, current.cfg, cfgTitle(current.cfg), showAnswer);
};
$('btnReplay').onclick = () => {
  ensureAudio();
  current.replayed = true;
  runProblem(current.problem, current.cfg, cfgTitle(current.cfg) + ' · 다시 보기', showAnswer);
};
$('btnHome1').onclick = goHome;
$('btnHome2').onclick = goHome;
$('btnRetryExam').onclick = () => { gradeIdx = exam.gradeIdx; startExam(); };
$('btnNextGrade').onclick = () => { gradeIdx = exam.gradeIdx + 1; store.gradeIdx = gradeIdx; saveStore(); startExam(); };
document.addEventListener('keydown', e => {
  if ($('stage').hidden) return;
  if (e.key === 'Escape') goHome();
  if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); useTimeStop(); }
});

renderSetup();
show('setup');
