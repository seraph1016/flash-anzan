/* 스도쿠 — 퍼즐 만들기, 풀기, 저장, 별 받기
   난이도와 별은 js/config.js 의 SUDOKU_LEVELS 에서 바꿉니다. */

/* ================================================================
   퍼즐 만들기
   1) 규칙에 맞게 81칸을 모두 채운 정답판을 무작위로 만듭니다.
   2) 칸을 하나씩 비우면서, 답이 딱 하나로 정해질 때만 비운 채로 둡니다.
   3) 정해진 '처음 칸' 수가 될 때까지 반복합니다.
   ================================================================ */
function sdShuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function sdCandidates(g, i) {
  const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3, used = new Array(10).fill(false);
  for (let k = 0; k < 9; k++) {
    used[g[r * 9 + k]] = true;
    used[g[k * 9 + c]] = true;
    used[g[(br + Math.floor(k / 3)) * 9 + bc + k % 3]] = true;
  }
  const out = [];
  for (let v = 1; v <= 9; v++) if (!used[v]) out.push(v);
  return out;
}
function sdFill(g) {
  const i = g.indexOf(0);
  if (i < 0) return true;
  for (const v of sdShuffle(sdCandidates(g, i))) {
    g[i] = v;
    if (sdFill(g)) return true;
  }
  g[i] = 0;
  return false;
}
/* 답의 개수를 limit 개까지만 셉니다 (2개 이상이면 "답이 하나가 아님"). */
function sdCount(g, limit) {
  let best = -1, bestC = null;
  for (let i = 0; i < 81; i++) {
    if (g[i] !== 0) continue;
    const c = sdCandidates(g, i);
    if (c.length === 0) return 0;
    if (!bestC || c.length < bestC.length) { best = i; bestC = c; if (c.length === 1) break; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const v of bestC) {
    g[best] = v;
    n += sdCount(g, limit - n);
    if (n >= limit) break;
  }
  g[best] = 0;
  return n;
}
function sdGenerate(givensTarget) {
  const sol = new Array(81).fill(0);
  sdFill(sol);
  const p = sol.slice();
  let filled = 81;
  for (const pos of sdShuffle([...Array(81).keys()])) {
    if (filled <= givensTarget) break;
    const keep = p[pos];
    p[pos] = 0;
    if (sdCount(p.slice(), 2) === 1) filled--;
    else p[pos] = keep;
  }
  return { givens: p.join(''), sol: sol.join('') };
}

/* ================================================================
   화면
   ================================================================ */
const SD_LEVEL = {};
SUDOKU_LEVELS.forEach(([key, name, givens, stars]) => { SD_LEVEL[key] = { key, name, givens, stars }; });
const SD_ICON = { easy: '🟢', medium: '🟡', hard: '🔴' };
const SD_COLOR = { easy: 'green', medium: 'orange', hard: 'red' };

/* 저장된 퍼즐 확인 — 잘못된 기록은 버립니다. */
const sdOk = s => typeof s === 'string' && /^[0-9]{81}$/.test(s);
if (store.sudoku && !(SD_LEVEL[store.sudoku.level] && sdOk(store.sudoku.givens) && sdOk(store.sudoku.cur) &&
    /^[1-9]{81}$/.test(store.sudoku.sol || ''))) delete store.sudoku;
store.sudokuWins = Object.assign({ easy: 0, medium: 0, hard: 0 }, store.sudokuWins || {});
saveStore();

let sd = null;      // { level, givens, sol, cur } — 지금 푸는 퍼즐
let sdSel = -1;     // 고른 칸

function sdLeftCount() { let n = 0; for (const ch of sd.cur) if (ch === '0') n++; return n; }

function openSudoku() { show('sudoku'); $('sdStars').textContent = store.stars; sdShowPick(); }

function sdShowPick() {
  $('sdPick').hidden = false; $('sdPlay').hidden = true;
  const s = store.sudoku;
  $('sdResume').hidden = !s;
  if (s) {
    sd = s;
    $('sdResumeT1').textContent = '🧩 ' + SD_LEVEL[s.level].name + ' 퍼즐 푸는 중';
    $('sdResumeT2').textContent = sdLeftCount() + '칸 남았어요';
  }
  const box = $('sdLevels'); box.innerHTML = '';
  SUDOKU_LEVELS.forEach(([key]) => {
    const L = SD_LEVEL[key], wins = store.sudokuWins[key];
    const b = document.createElement('button');
    b.className = 'btn ' + SD_COLOR[key];
    b.innerHTML = `<span>${SD_ICON[key]} ${L.name}</span><small>${wins ? '완성 ' + wins + '번 · ' : ''}⭐ ${L.stars}</small>`;
    b.onclick = () => sdStart(key);
    box.appendChild(b);
  });
}

function sdStart(level) {
  const L = SD_LEVEL[level];
  const p = sdGenerate(L.givens);
  sd = { level, givens: p.givens, sol: p.sol, cur: p.givens };
  store.sudoku = sd; saveStore();
  sdSel = -1;
  sdShowPlay();
}

function sdShowPlay() {
  $('sdPick').hidden = true; $('sdPlay').hidden = false;
  $('sdWin').hidden = true; $('sdPad').hidden = false; $('sdActions').hidden = false;
  const L = SD_LEVEL[sd.level];
  $('sdInfo').textContent = SD_ICON[sd.level] + ' ' + L.name + ' · 다 풀면 ⭐ ' + L.stars;
  const board = $('sdBoard'); board.innerHTML = '';
  for (let i = 0; i < 81; i++) {
    const b = document.createElement('button');
    b.className = 'sd-cell r' + Math.floor(i / 9) + ' c' + (i % 9);
    b.setAttribute('aria-label', (Math.floor(i / 9) + 1) + '행 ' + (i % 9 + 1) + '열');
    b.onclick = () => { sdSel = i; sdRender(); };
    board.appendChild(b);
  }
  sdRender();
}

function sdPeers(i, j) {
  const ri = Math.floor(i / 9), ci = i % 9, rj = Math.floor(j / 9), cj = j % 9;
  return ri === rj || ci === cj || (Math.floor(ri / 3) === Math.floor(rj / 3) && Math.floor(ci / 3) === Math.floor(cj / 3));
}

function sdRender() {
  const cells = $('sdBoard').children, cur = sd.cur;
  const selVal = sdSel >= 0 ? cur[sdSel] : '0';
  const counts = new Array(10).fill(0);
  for (const ch of cur) counts[ch]++;
  for (let i = 0; i < 81; i++) {
    const v = cur[i], given = sd.givens[i] !== '0';
    let bad = false;
    if (v !== '0' && !given) {
      for (let j = 0; j < 81 && !bad; j++) if (j !== i && cur[j] === v && sdPeers(i, j)) bad = true;
    }
    const el = cells[i];
    el.textContent = v === '0' ? '' : v;
    el.classList.toggle('given', given);
    el.classList.toggle('sel', i === sdSel);
    el.classList.toggle('peer', sdSel >= 0 && i !== sdSel && sdPeers(i, sdSel));
    el.classList.toggle('same', selVal !== '0' && i !== sdSel && v === selVal);
    el.classList.toggle('bad', bad);
  }
  $('sdPad').querySelectorAll('[data-v]').forEach(b => b.classList.toggle('done', counts[b.dataset.v] >= 9));
  $('sdLeft').textContent = sdLeftCount() + '칸 남음';
}

function sdInput(v) {           // v: '1'~'9' 또는 '0'(지우기)
  if (!sd || $('sdPlay').hidden || !$('sdWin').hidden) return;
  if (sdSel < 0) { toast('먼저 빈칸을 눌러요'); return; }
  if (sd.givens[sdSel] !== '0') return;   // 처음부터 있던 숫자는 못 바꿔요
  if (v !== '0' && sd.cur[sdSel] === v) v = '0';   // 같은 숫자를 또 누르면 지우기
  sd.cur = sd.cur.slice(0, sdSel) + v + sd.cur.slice(sdSel + 1);
  store.sudoku = sd; saveStore();
  sdRender();
  if (sd.cur === sd.sol) sdWin();
}

function sdWin() {
  const L = SD_LEVEL[sd.level];
  store.stars += L.stars;
  store.sudokuWins[sd.level]++;
  delete store.sudoku;
  saveStore();
  sdSel = -1; sdRender();
  $('sdStars').textContent = store.stars;
  $('sdGain').textContent = '+⭐ ' + L.stars + ' (모두 ' + store.stars + ')';
  $('sdPad').hidden = true; $('sdActions').hidden = true; $('sdWin').hidden = false;
  $('sdLeft').textContent = '완성!';
  beep(880, 0.12);
}

/* 숫자판: 1~9 와 지우기 */
['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach(v => {
  const b = document.createElement('button');
  b.className = 'key' + (v === '0' ? ' del' : '');
  b.textContent = v === '0' ? '⌫' : v;
  if (v !== '0') b.dataset.v = v;
  b.setAttribute('aria-label', v === '0' ? '지우기' : v);
  b.onclick = () => sdInput(v);
  $('sdPad').appendChild(b);
});

$('btnSudoku').onclick = () => { ensureAudio(); openSudoku(); };
$('btnSdHome').onclick = goSetup;
$('btnSdHome2').onclick = goSetup;
$('btnSdResume').onclick = () => { if (store.sudoku) { sd = store.sudoku; sdSel = -1; sdShowPlay(); } };
$('btnSdBack').onclick = sdShowPick;
$('btnSdLevels').onclick = sdShowPick;
$('btnSdAgain').onclick = () => sdStart(sd.level);

/* 키보드: 숫자 입력, 화살표로 칸 이동, 지우기 */
document.addEventListener('keydown', e => {
  if ($('sudoku').hidden || $('sdPlay').hidden || !$('modal').hidden) return;
  if (/^[1-9]$/.test(e.key)) { sdInput(e.key); return; }
  if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { e.preventDefault(); sdInput('0'); return; }
  const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (mv) {
    e.preventDefault();
    if (sdSel < 0) sdSel = 0;
    else {
      const r = Math.floor(sdSel / 9), c = sdSel % 9;
      if ((mv === -1 && c > 0) || (mv === 1 && c < 8) || (mv === -9 && r > 0) || (mv === 9 && r < 8)) sdSel += mv;
    }
    sdRender();
  }
});
