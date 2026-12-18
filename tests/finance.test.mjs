// Автотесты финансовых формул. Запуск: node --test tests/
// Контрольные значения посчитаны независимо по закрытым формулам (см. комментарии), а не самим кодом.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const FIN = createRequire(import.meta.url)("../finance.js");

const near = (a, b, tol = 0.5, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ""} ожидалось ${b}, получено ${a}`);

test("сложный процент: значения по умолчанию на сайте", () => {
  // FV = S(1+i)^n + M((1+i)^n − 1)/i, i = 0.14/12, n = 120
  const i = 0.14 / 12, g = Math.pow(1 + i, 120);
  const fv = 5e6 * g + 1e6 * (g - 1) / i;
  const r = FIN.compound(5e6, 1e6, 10, 14, 0);
  near(r.total, fv, 1);
  near(r.total, 279_183_000, 2000, "≈279,18 млн");
  assert.equal(r.own, 125e6);
  near(r.interest, fv - 125e6, 1);
  assert.equal(r.points.length, 10);
  assert.equal(r.points[0].year, 1);
});

test("сложный процент: нулевая ставка = просто сумма взносов", () => {
  const r = FIN.compound(1000, 100, 2, 0, 0);
  assert.equal(r.total, 1000 + 100 * 24);
  assert.equal(r.interest, 0);
});

test("сложный процент: только стартовая сумма, 12% на 1 год", () => {
  // 1 000 000 · (1.01)^12 = 1 126 825.03
  near(FIN.compound(1e6, 0, 1, 12, 0).total, 1_126_825.03, 0.01);
});

test("сложный процент: реальная сумма с учётом инфляции", () => {
  const r = FIN.compound(1e6, 0, 2, 0, 10);
  near(r.real, 1e6 / 1.21, 0.01);
});

test("сложный процент: мусорный ввод не даёт NaN", () => {
  const r = FIN.compound(NaN, -5, 0, "abc", undefined);
  assert.ok(Number.isFinite(r.total));
  assert.equal(r.points.length, 1, "срок не меньше 1 года");
  assert.equal(r.total, 0);
});

test("сложный процент: огромная доходность → флаг finite=false, без исключений", () => {
  const r = FIN.compound(1e15, 1e15, 100, 1000, 0);
  assert.equal(r.finite, false);
});

test("цель: значения по умолчанию на сайте", () => {
  // T=24 млн, n=24, P=2 млн, 12% → i=0.01; pmt = (T − P(1+i)^n)·i/((1+i)^n − 1)
  const g = Math.pow(1.01, 24), pmt = (24e6 - 2e6 * g) * 0.01 / (g - 1);
  const r = FIN.goal(24e6, 24, 2e6, 12);
  assert.equal(r.status, "need");
  near(r.pmt, pmt, 0.01);
  near(r.pmt, 795_616, 1);
  near(r.own, 2e6 + pmt * 24, 0.01);
  near(r.interest, 24e6 - (2e6 + pmt * 24), 0.01);
});

test("цель: без доходности делим остаток на срок", () => {
  const r = FIN.goal(12e6, 12, 0, 0);
  assert.equal(r.pmt, 1e6);
  assert.equal(r.interest, 0);
});

test("цель: накопленного уже хватает", () => {
  const r = FIN.goal(1e6, 12, 2e6, 0);
  assert.equal(r.status, "done");
  assert.equal(r.pmt, 0);
});

test("цель: сумма не указана", () => {
  assert.equal(FIN.goal(0, 12, 0, 10).status, "empty");
});

test("кредит: аннуитет 9 млн, 24%, 12 мес.", () => {
  // A = S·i/(1 − (1+i)^−n), i = 0.02
  const A = 9e6 * 0.02 / (1 - Math.pow(1.02, -12));
  const r = FIN.loan(9e6, 24, 12);
  near(r.pmt, A, 0.01);
  near(r.pmt, 851_036.37, 0.01); // 1,02^12 = 1,2682418; 180 000 / (1 − 1/1,2682418)
  near(r.over, A * 12 - 9e6, 0.01);
});

test("кредит: 0% — платёж = сумма / срок, без переплаты", () => {
  const r = FIN.loan(1.2e6, 0, 12);
  assert.equal(r.pmt, 1e5);
  assert.equal(r.over, 0);
});

test("кредит: нулевая сумма и нулевой срок не ломают расчёт", () => {
  assert.equal(FIN.loan(0, 20, 12).pmt, 0);
  assert.ok(Number.isFinite(FIN.loan(1e6, 20, 0).pmt));
});

test("кредит: проверка по таблице погашения — долг гасится в ноль", () => {
  const S = 50e6, rate = 18, n = 36, i = rate / 1200, { pmt } = FIN.loan(S, rate, n);
  let debt = S;
  for (let k = 0; k < n; k++) debt = debt * (1 + i) - pmt;
  near(debt, 0, 0.01);
});

test("долговая нагрузка: пороги 20% и 30%", () => {
  assert.equal(FIN.debtLoad(2e6, 10e6).level, "ok");
  assert.equal(FIN.debtLoad(2.5e6, 10e6).level, "mid");
  assert.equal(FIN.debtLoad(3.1e6, 10e6).level, "bad");
  assert.equal(FIN.debtLoad(1, 0).level, "none");
});

test("бюджет: значения по умолчанию и подушка", () => {
  const b = FIN.budget(6e6, 3.3e6, 20);
  assert.equal(b.goal, 1.2e6);
  near(b.free, 1.5e6, 0.001);
  assert.equal(b.cushion3.target, 9.9e6);
  assert.equal(b.cushion3.months, 9);   // 9,9 / 1,2 = 8,25 → 9
  assert.equal(b.cushion6.months, 17);  // 19,8 / 1,2 = 16,5 → 17
});

test("бюджет: дефицит не скрывается", () => {
  const b = FIN.budget(5e6, 4.5e6, 20);
  near(b.free, -0.5e6, 0.001);
  near(b.deficit, 0.5e6, 0.001);
});

test("бюджет: без отложенных денег срок подушки не определён", () => {
  assert.equal(FIN.budget(5e6, 3e6, 0).cushion3.months, null);
  assert.equal(FIN.budget(0, 0, 0).free, 0);
});

test("реальная доходность (Фишер): 14% при инфляции 9% ≈ 4,59%", () => {
  near(FIN.realRate(14, 9), 4.587, 0.001);
});

test("эффективная ставка: 12% с ежемесячной капитализацией ≈ 12,68%", () => {
  near(FIN.effectiveRate(12), 12.6825, 0.0001);
});

test("дерево: параметры в границах и растут вместе с деньгами", () => {
  const a = FIN.treeParams(0, 0, 1, 0), b = FIN.treeParams(5e6, 1e6, 10, 14), c = FIN.treeParams(1e8, 1e7, 40, 25);
  for (const p of [a, b, c]) for (const [k, v] of Object.entries(p)) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1.3, `${k}=${v}`);
  assert.ok(a.thick < b.thick && b.thick < c.thick);
  assert.ok(a.leaves < b.leaves && b.leaves < c.leaves);
  assert.ok(a.crown < b.crown && b.crown <= c.crown);
  assert.equal(a.fruits, 0);
  near(b.fruits, 154_183_000 / 279_183_000, 0.001);
});

test("дерево: огромная доходность не ломает параметры", () => {
  const p = FIN.treeParams(1e15, 1e15, 100, 1000);
  assert.ok(Object.values(p).every(Number.isFinite));
});

test("сценарии: ставка ниже на 6 п. п. и старт на 3 года позже", () => {
  const s = FIN.scenarios(5e6, 1e6, 10, 14);
  near(s.low.total, FIN.compound(5e6, 1e6, 10, 8, 0).total, 0.01);
  assert.equal(s.low.rate, 8);
  near(s.late.total, FIN.compound(5e6, 1e6, 7, 14, 0).total, 0.01);
  near(s.low.total, 194_040_000, 10_000);
  near(s.late.total, 154_620_000, 10_000);
  assert.equal(FIN.scenarios(1, 1, 1, 3).late, null);
  assert.equal(FIN.scenarios(1, 1, 2, 3).late.delay, 1);
  assert.equal(FIN.scenarios(1, 1, 10, 4).low.rate, 0);
});
