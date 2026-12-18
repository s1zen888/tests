/* =========================================================
   Капитал Без Суеты — finance.js
   Финансовые формулы без привязки к интерфейсу.
   Используются сайтом (window.FIN) и автотестами (tests/finance.test.mjs).

   Общие допущения для всех расчётов:
   - ставка постоянна весь срок, комиссий и налогов нет;
   - проценты начисляются раз в месяц (годовая ставка / 12) и капитализируются;
   - взносы и платежи делаются в конце каждого месяца.
   ========================================================= */
(function (root) {
  "use strict";

  const num = x => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  const nonNeg = x => Math.max(0, num(x));
  const posInt = (x, min) => Math.max(min, Math.round(num(x)));

  /** Сложный процент: старт S, взнос M в месяц, Y лет, годовая доходность rate% и инфляция inf%.
   *  Возвращает точки по годам { year, own, tot } и итог с реальной (за вычетом инфляции) суммой. */
  function compound(S, M, Y, rate, inf) {
    S = nonNeg(S); M = nonNeg(M); Y = posInt(Y, 1);
    const i = nonNeg(rate) / 100 / 12, f = nonNeg(inf) / 100;
    const points = [];
    let b = S;
    for (let k = 1; k <= Y * 12; k++) {
      b = b * (1 + i) + M;
      if (k % 12 === 0) points.push({ year: k / 12, own: S + M * k, tot: b });
    }
    const last = points[points.length - 1];
    const finite = Number.isFinite(last.tot);
    return {
      points, total: last.tot, own: last.own,
      interest: finite ? last.tot - last.own : Infinity,
      real: finite ? last.tot / Math.pow(1 + f, Y) : Infinity,
      finite
    };
  }

  /** Сколько откладывать в месяц, чтобы за n месяцев накопить target, если уже есть have, при доходности rate% годовых. */
  function goal(target, months, have, rate) {
    const T = nonNeg(target), n = posInt(months, 1), P = nonNeg(have), i = nonNeg(rate) / 100 / 12;
    const g = i > 0 ? Math.pow(1 + i, n) : 1, grown = P * g;
    if (T <= 0) return { status: "empty", pmt: 0, own: P, interest: 0, grown };
    if (grown >= T) return { status: "done", pmt: 0, own: P, interest: Math.max(0, grown - P), grown };
    let pmt = i > 0 ? (T - grown) * i / (g - 1) : (T - P) / n;
    if (!Number.isFinite(pmt) || pmt < 0) pmt = 0;
    const own = P + pmt * n;
    return { status: "need", pmt, own, interest: Math.max(0, T - own), grown };
  }

  /** Аннуитетный кредит: сумма S, ставка rate% годовых, n месяцев. */
  function loan(sum, rate, months) {
    const S = nonNeg(sum), n = posInt(months, 1), i = nonNeg(rate) / 100 / 12;
    let pmt = S <= 0 ? 0 : i > 0 ? S * i / (1 - Math.pow(1 + i, -n)) : S / n;
    if (!Number.isFinite(pmt)) pmt = 0;
    const total = pmt * n;
    return { pmt, total, over: Math.max(0, total - S) };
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


  /** Параметры 3D-дерева из данных калькулятора (все значения ограничены и меняются монотонно).
   *  thick — толщина ствола (стартовая сумма), leaves — густота листвы (взнос в месяц),
   *  crown — размер кроны (итоговый капитал), fruits — доля плодов-монет (доля процентов в итоге),
   *  glow — яркость свечения (ставка). */
  function treeParams(S, M, Y, rate) {
    const c = compound(S, M, Y, rate, 0);
    const lg = (x, top) => Math.min(1, Math.log10(1 + Math.max(0, x)) / Math.log10(1 + top));
    const total = c.finite ? c.total : 1e15;
    return {
      thick: 0.78 + 0.5 * lg(nonNeg(S) / 1e6, 100),
      leaves: 0.4 + 0.6 * lg(nonNeg(M) / 1e5, 100),
      crown: 0.84 + 0.26 * lg(total / 1e6, 1000),
      fruits: !c.finite ? 1 : total > 0 ? Math.max(0, Math.min(1, c.interest / total)) : 0,
      glow: Math.min(1, nonNeg(rate) / 25)
    };
  }

  /** Сценарии для сравнения: тот же план со ставкой ниже на 6 п. п. и тот же план со стартом позже на 3 года. */
  function scenarios(S, M, Y, rate) {
    Y = posInt(Y, 1);
    const base = compound(S, M, Y, rate, 0);
    const lowRate = Math.max(0, nonNeg(rate) - 6);
    const low = compound(S, M, Y, lowRate, 0);
    const delay = Math.min(3, Y - 1);
    const late = delay > 0 ? compound(S, M, Y - delay, rate, 0) : null;
    return { base, low: { rate: lowRate, ...low }, late: late ? { delay, ...late } : null };
  }

  const FIN = { compound, goal, loan, debtLoad, budget, realRate, effectiveRate, treeParams, scenarios };
  if (typeof module === "object" && module.exports) module.exports = FIN;
  else root.FIN = FIN;
})(typeof self !== "undefined" ? self : this);
