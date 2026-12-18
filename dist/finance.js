/* =========================================================
   Капитал Без Суеты — finance.js
   Все финансовые формулы и перевод валют. Интерфейс только вызывает их и форматирует результат.
   Используются обеими страницами (window.FIN) и автотестами (tests/finance.test.mjs).

   Общие допущения:
   - ставка постоянна весь срок, налогов нет;
   - месячная ставка = годовая / 12;
   - взносы и платежи делаются в конце каждого месяца;
   - деньги внутри расчётов всегда в сумах, доллары — только для показа (через курс).
   ========================================================= */
(function (root) {
  "use strict";

  const num = x => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  const nonNeg = x => Math.max(0, num(x));
  const posInt = (x, min) => Math.max(min, Math.round(num(x)));
  const clamp01 = x => Math.max(0, Math.min(1, num(x)));

  /* ---------- Валюта ---------- */

  /** Курс по умолчанию, сум за $1. Ориентир на конец 2026 года, не проверен по ЦБ Узбекистана: при необходимости поменяйте здесь. */
  const DEFAULT_RATE = 12800;
  /** Разумные границы курса, который можно ввести вручную. */
  const RATE_MIN = 1000, RATE_MAX = 100000;

  /** Курс из сохранённого значения (строка или число). Вне границ — курс по умолчанию. */
  function parseRate(v) {
    const x = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/[^\d.]/g, ""));
    return Number.isFinite(x) && x >= RATE_MIN && x <= RATE_MAX ? x : DEFAULT_RATE;
  }
  /** Сумы → единицы показа (сумы или доллары). */
  const toDisplay = (uzs, cur, rate) => (cur === "USD" ? num(uzs) / parseRate(rate) : num(uzs));
  /** Единицы показа → сумы. */
  const fromDisplay = (x, cur, rate) => (cur === "USD" ? num(x) * parseRate(rate) : num(x));

  /** Шкалы денежных ползунков обеих страниц: [минимум, максимум, шаг] в сумах и в долларах.
   *  Ключи совпадают с полями калькуляторов; gm — взнос на первом экране. */
  const SCALES = {
    s:   { UZS: [0, 100e6, 500e3], USD: [0, 10000, 100] },
    m:   { UZS: [0, 10e6, 100e3],  USD: [0, 1000, 10] },
    gm:  { UZS: [0, 5e6, 50e3],    USD: [0, 400, 10] },
    inc: { UZS: [0, 30e6, 100e3],  USD: [0, 3000, 50] },
    ess: { UZS: [0, 20e6, 100e3],  USD: [0, 2000, 50] },
    gT:  { UZS: [0, 200e6, 1e6],   USD: [0, 20000, 500] },
    gS:  { UZS: [0, 100e6, 500e3], USD: [0, 10000, 100] },
    lS:  { UZS: [0, 200e6, 500e3], USD: [0, 20000, 500] },
    lF:  { UZS: [0, 10e6, 50e3],   USD: [0, 1000, 10] },
    lM:  { UZS: [0, 1e6, 10e3],    USD: [0, 100, 1] },
    lX:  { UZS: [0, 10e6, 100e3],  USD: [0, 1000, 10] }
  };
  /** Шкала поля в единицах показа: { min, max, step } или null для не денежных полей. */
  function scale(key, cur) {
    const s = SCALES[key];
    if (!s) return null;
    const [min, max, step] = s[cur === "USD" ? "USD" : "UZS"];
    return { min, max, step };
  }
  /** Округление к шагу без хвостов вроде 0.30000000000000004. */
  function snap(x, step) {
    if (!(step > 0)) return num(x);
    return Number((Math.round(num(x) / step) * step).toFixed(6));
  }

  /** Деньги строкой. o: { cur, rate, loc, sum, sep, mln, bln, trn } — подписи единиц берутся из переводов страницы. */
  function formatMoney(u, o) {
    if (!Number.isFinite(u)) return "∞";
    const usd = o.cur === "USD", sign = u < 0 ? "−" : "";
    let v = Math.abs(u);
    if (usd) v /= parseRate(o.rate);
    const nf = (x, d) => x.toLocaleString(o.loc, { maximumFractionDigits: d });
    const sep = o.sep == null ? " " : o.sep;
    const big = v >= 1e12 ? [1e12, o.trn] : v >= 1e9 ? [1e9, o.bln] : v >= 1e6 ? [1e6, o.mln] : null;
    const body = big ? nf(v / big[0], 2) + sep + big[1] : nf(v, usd ? (v < 10 ? 2 : v < 100 ? 1 : 0) : 0);
    return usd ? sign + "$" + body : sign + body + " " + o.sum;
  }

  /* ---------- Накопления ---------- */

  /** Сложный процент: старт S, взнос M в месяц, Y лет, годовая доходность rate% и инфляция inf%.
   *  freq — как часто доход прибавляется к вкладу: "month" (по умолчанию), "year" или "end" (только в конце срока, без капитализации).
   *  Доход начисляется каждый месяц на уже капитализированную сумму; при "year" он причисляется раз в 12 месяцев.
   *  capGain — сколько дала капитализация по сравнению с вариантом без неё. */
  function compound(S, M, Y, rate, inf, freq) {
    S = nonNeg(S); M = nonNeg(M); Y = posInt(Y, 1);
    const i = nonNeg(rate) / 100 / 12, f = nonNeg(inf) / 100, n = Y * 12;
    const every = freq === "year" ? 12 : freq === "end" ? 0 : 1;
    const points = [];
    let base = S, acc = 0; // base — капитализированная сумма, acc — начисленный, но ещё не причисленный доход
    for (let k = 1; k <= n; k++) {
      acc += base * i;
      base += M;
      if (every && k % every === 0) { base += acc; acc = 0; }
      if (k % 12 === 0) points.push({ year: k / 12, own: S + M * k, tot: base + acc });
    }
    const last = points[points.length - 1];
    const finite = Number.isFinite(last.tot);
    // без капитализации: старт приносит S·i·n, взнос месяца k — M·i·(n − k)
    const simple = S + S * i * n + M * n + M * i * n * (n - 1) / 2;
    return {
      points, total: last.tot, own: last.own,
      interest: finite ? last.tot - last.own : Infinity,
      real: finite ? last.tot / Math.pow(1 + f, Y) : Infinity,
      capGain: finite ? Math.max(0, last.tot - simple) : Infinity,
      finite
    };
  }

  /** Цель: сколько откладывать в месяц, чтобы за n месяцев накопить target, если уже есть have, при доходности rate% годовых.
   *  inf — инфляция % в год: цена к моменту покупки = target · (1 + inf)^(n / 12).
   *  Дробные годы считаются той же формулой со степенью n/12 (это равно ежемесячному росту цен по эквивалентной ставке). */
  function goal(target, months, have, rate, inf) {
    const T0 = nonNeg(target), n = posInt(months, 1), P = nonNeg(have), i = nonNeg(rate) / 100 / 12;
    const T = T0 * Math.pow(1 + nonNeg(inf) / 100, n / 12);
    const g = i > 0 ? Math.pow(1 + i, n) : 1, grown = P * g;
    const base = { target: T, today: T0, infAdd: T - T0, grown };
    if (T0 <= 0) return { ...base, status: "empty", pmt: 0, own: P, interest: 0 };
    if (grown >= T) return { ...base, status: "done", pmt: 0, own: P, interest: Math.max(0, grown - P) };
    let pmt = i > 0 ? (T - grown) * i / (g - 1) : (T - P) / n;
    if (!Number.isFinite(pmt) || pmt < 0) pmt = 0;
    const own = P + pmt * n;
    return { ...base, status: "need", pmt, own, interest: Math.max(0, T - own) };
  }

  /* ---------- Кредит ---------- */

  /** График погашения. diff — дифференцированные платежи (тело равными долями), иначе аннуитет.
   *  extra — сколько сверх графика вносится каждый месяц (идёт в тело, срок сокращается). */
  function schedule(S, i, n, diff, extra) {
    const ann = S <= 0 ? 0 : i > 0 ? S * i / (1 - Math.pow(1 + i, -n)) : S / n;
    const pays = [];
    let bal = S, interest = 0;
    for (let k = 0; k < n && bal > 1e-6; k++) {
      const int = bal * i;
      const princ = Math.min(bal, (diff ? S / n : ann - int) + extra);
      pays.push(princ + int);
      bal -= princ; interest += int;
    }
    return { ann: Number.isFinite(ann) ? ann : 0, pays, interest: Number.isFinite(interest) ? interest : 0, months: pays.length };
  }

  /** Внутренняя доходность потока платежей за период (метод деления пополам).
   *  flows[0] — что получено на руки (плюс), дальше платежи (минус). Возвращает null, если корень не найден. */
  function irr(flows) {
    const npv = r => { let s = 0, d = 1; for (let t = 0; t < flows.length; t++) { s += flows[t] / d; d *= 1 + r; } return s; };
    const scale0 = Math.abs(flows[0]) || 1;
    if (npv(0) >= -1e-9 * scale0) return 0;   // заплачено не больше, чем получено: удорожания нет
    let lo = 0, hi = 0.01;
    while (npv(hi) < 0) { lo = hi; hi *= 2; if (hi > 100) return null; }
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2;
      if (npv(mid) < 0) lo = mid; else hi = mid;
      if (hi - lo < 1e-12) break;
    }
    const r = (lo + hi) / 2;
    return Number.isFinite(r) ? r : null;
  }

  /** Кредит: сумма S, ставка rate% годовых, n месяцев.
   *  opt.type — "ann" (по умолчанию) или "diff"; opt.feeOnce — разовая комиссия или страховка при выдаче;
   *  opt.feeMonthly — ежемесячная комиссия; opt.extra — досрочный взнос сверх графика каждый месяц.
   *  apr — полная стоимость кредита, % годовых: месячная внутренняя доходность r по графику с комиссиями,
   *  пересчитанная в эффективную годовую (1 + r)^12 − 1. Досрочные взносы в неё не входят. */
  function loan(sum, rate, months, opt) {
    opt = opt || {};
    const S = nonNeg(sum), n = posInt(months, 1), i = nonNeg(rate) / 100 / 12;
    const diff = opt.type === "diff", feeOnce = nonNeg(opt.feeOnce), feeMonthly = nonNeg(opt.feeMonthly), extra = nonNeg(opt.extra);
    const sc = schedule(S, i, n, diff, 0);
    const paid = diff ? sc.pays.reduce((a, b) => a + b, 0) : sc.ann * sc.months;
    const fees = S > 0 ? feeOnce + feeMonthly * sc.months : 0;
    const first = diff ? sc.pays[0] || 0 : sc.ann, last = diff ? sc.pays[sc.pays.length - 1] || 0 : sc.ann;
    let apr = null;
    if (S > 0 && S - feeOnce > 0) {
      const flows = [S - feeOnce].concat(sc.pays.map(p => -(p + feeMonthly)));
      const r = irr(flows);
      if (r !== null) { const a = (Math.pow(1 + r, 12) - 1) * 100; apr = Number.isFinite(a) ? a : null; }
    }
    let early = null;
    if (extra > 0 && S > 0) {
      const ex = schedule(S, i, n, diff, extra);
      early = {
        months: ex.months, monthsSaved: Math.max(0, sc.months - ex.months),
        interest: ex.interest, interestSaved: Math.max(0, sc.interest - ex.interest),
        feesSaved: feeMonthly * Math.max(0, sc.months - ex.months)
      };
    }
    return {
      type: diff ? "diff" : "ann",
      pmt: first, first, last, feeMonthly: S > 0 ? feeMonthly : 0,
      interest: sc.interest, fees,
      total: paid + fees, over: Math.max(0, paid - S) + fees,
      apr, early
    };
  }

  /** Доля дохода на платёж, %, и уровень нагрузки: ok ≤ 20%, mid ≤ 30%, bad > 30%. */
  function debtLoad(payment, income) {
    const inc = num(income);
    if (inc <= 0) return { pct: NaN, level: "none" };
    const pct = nonNeg(payment) / inc * 100;
    return { pct, level: pct <= 20 ? "ok" : pct <= 30 ? "mid" : "bad" };
  }

  /** Бюджет: доход, обязательные траты и доля на цели (%). free может быть отрицательным — это дефицит. */
  function budget(income, essentials, savePct) {
    const inc = nonNeg(income), ess = nonNeg(essentials), p = Math.min(100, nonNeg(savePct)) / 100;
    const goalAmt = inc * p, free = inc - ess - goalAmt;
    const cushion = k => {
      const t = ess * k;
      return { target: t, months: goalAmt > 0 ? Math.ceil(t / goalAmt) : null };
    };
    return { income: inc, essentials: ess, goal: goalAmt, free, deficit: free < 0 ? -free : 0, cushion3: cushion(3), cushion6: cushion(6) };
  }

  /** Реальная доходность по формуле Фишера: (1+r)/(1+π) − 1, в процентах. */
  function realRate(nominal, inflation) {
    return ((1 + num(nominal) / 100) / (1 + num(inflation) / 100) - 1) * 100;
  }

  /** Эффективная годовая ставка при ежемесячной капитализации, в процентах. */
  function effectiveRate(nominal) {
    return (Math.pow(1 + nonNeg(nominal) / 100 / 12, 12) - 1) * 100;
  }

  /* ---------- Сад и дерево ---------- */

  /** Сколько плодов из count созрело: доля процентов в итоге, округлённая до целого плода. */
  function ripeFruits(interestShare, count) {
    const c = posInt(count, 0);
    return Math.round(clamp01(interestShare) * c);
  }

  /** Параметры 3D-дерева из данных калькулятора (все значения ограничены и меняются монотонно).
   *  thick — толщина ствола (стартовая сумма), leaves — густота листвы (взнос в месяц),
   *  crown — размер кроны (итоговый капитал), fruits — доля плодов (доля процентов в итоге),
   *  glow — яркость свечения (ставка). */
  function treeParams(S, M, Y, rate) {
    const c = compound(S, M, Y, rate, 0);
    const lg = (x, top) => Math.min(1, Math.log10(1 + Math.max(0, x)) / Math.log10(1 + top));
    const total = c.finite ? c.total : 1e15;
    return {
      thick: 0.78 + 0.5 * lg(nonNeg(S) / 1e6, 100),
      leaves: 0.4 + 0.6 * lg(nonNeg(M) / 1e5, 100),
      crown: 0.84 + 0.26 * lg(total / 1e6, 1000),
      fruits: !c.finite ? 1 : total > 0 ? clamp01(c.interest / total) : 0,
      glow: Math.min(1, nonNeg(rate) / 25)
    };
  }

  /** Сценарии для сравнения: тот же план со ставкой ниже на 6 п. п. и тот же план со стартом позже на 3 года. */
  function scenarios(S, M, Y, rate, freq) {
    Y = posInt(Y, 1);
    const base = compound(S, M, Y, rate, 0, freq);
    const lowRate = Math.max(0, nonNeg(rate) - 6);
    const low = compound(S, M, Y, lowRate, 0, freq);
    const delay = Math.min(3, Y - 1);
    const late = delay > 0 ? compound(S, M, Y - delay, rate, 0, freq) : null;
    return { base, low: { rate: lowRate, ...low }, late: late ? { delay, ...late } : null };
  }

  const FIN = {
    DEFAULT_RATE, RATE_MIN, RATE_MAX, SCALES, parseRate, toDisplay, fromDisplay, scale, snap, formatMoney,
    compound, goal, loan, irr, debtLoad, budget, realRate, effectiveRate, ripeFruits, treeParams, scenarios
  };
  if (typeof module === "object" && module.exports) module.exports = FIN;
  else root.FIN = FIN;
})(typeof self !== "undefined" ? self : this);
