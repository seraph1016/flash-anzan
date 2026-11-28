/* 문제 출제 로직 — 화면(DOM)을 쓰지 않아서 tests/test.html 에서 그대로 검사할 수 있습니다. */

const GRADE_LIST = GRADES.map(([name, digits, count, seconds, calc]) => ({
  name, digits, count, seconds, op: calc === '덧셈' ? 'add' : 'mix',
}));
const DIGIT_LABEL = { '1': '1자리', '2': '2자리', '3': '3자리', '1-2': '1~2자리 섞기', '2-3': '2~3자리 섞기' };
const OP_LABEL = { add: '덧셈', mix: '덧셈·뺄셈' };

function digitChoices(d) { return String(d).split('-').map(Number); }
function rangeOf(k) { return [Math.pow(10, k - 1), Math.pow(10, k) - 1]; }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function fmtSec(s) { return String(Number(Number(s).toFixed(2))); }
function describe(cfg, name) {
  return (name ? name + ': ' : '') + DIGIT_LABEL[cfg.digits] + ', ' + cfg.count + '개, ' +
    fmtSec(cfg.seconds) + '초, ' + OP_LABEL[cfg.op];
}

function generateOnce(cfg) {
  const choices = digitChoices(cfg.digits);
  const n = cfg.count;
  // 1) 각 숫자의 자릿수 정하기 (섞기면 두 자릿수가 모두 한 번 이상 나오게)
  const ks = Array.from({ length: n }, () => choices[randInt(0, choices.length - 1)]);
  if (choices.length > 1 && n >= 2) {
    for (const c of choices) {
      if (!ks.includes(c)) {
        let idx;
        do { idx = randInt(0, n - 1); } while (ks.filter(x => x === ks[idx]).length < 2);
        ks[idx] = c;
      }
    }
  }
  // 2) 숫자 뽑기 (첫 숫자는 덧셈, 중간 합계 음수 금지, 같은 숫자 연속 금지)
  const nums = [];
  let total = 0, prev = null;
  for (let i = 0; i < n; i++) {
    const [lo, hi] = rangeOf(ks[i]);
    let sign = 1;
    if (cfg.op === 'mix' && i > 0 && Math.random() < 0.5) {
      const max = Math.min(hi, total);
      const candidates = (max - lo + 1) - ((prev !== null && prev >= lo && prev <= max) ? 1 : 0);
      if (candidates > 0) sign = -1;
    }
    const max = sign < 0 ? Math.min(hi, total) : hi;
    let v;
    do { v = randInt(lo, max); } while (v === prev);
    nums.push(sign * v);
    total += sign * v;
    prev = v;
  }
  return { nums, answer: total };
}

function generateProblem(cfg) {
  // 덧셈·뺄셈 모드에서는 뺄셈이 최소 한 번 나오도록 몇 번 다시 뽑습니다.
  let p;
  for (let t = 0; t < 50; t++) {
    p = generateOnce(cfg);
    if (cfg.op !== 'mix' || cfg.count < 3 || p.nums.some(x => x < 0)) break;
  }
  return p;
}

/* 출제 규칙 검사. 문제가 없으면 빈 배열을 돌려줍니다. */
function validateProblem(cfg, p) {
  const errs = [];
  const ks = digitChoices(cfg.digits);
  if (p.nums.length !== cfg.count) errs.push('개수 ' + p.nums.length);
  let total = 0, prev = null;
  const seen = new Set();
  p.nums.forEach((x, i) => {
    const a = Math.abs(x);
    const k = String(a).length;
    seen.add(k);
    if (!ks.includes(k)) errs.push('자릿수(' + x + ')');
    if (i === 0 && x < 0) errs.push('첫 숫자가 뺄셈');
    if (cfg.op === 'add' && x < 0) errs.push('덧셈 모드에 뺄셈');
    if (a === prev) errs.push('같은 숫자 연속(' + a + ')');
    total += x;
    if (total < 0) errs.push('중간 합계 음수');
    prev = a;
  });
  if (ks.length > 1 && cfg.count >= 2 && ks.some(k => !seen.has(k))) errs.push('섞기: 한쪽 자릿수 없음');
  if (total !== p.answer) errs.push('정답 불일치');
  return errs;
}
