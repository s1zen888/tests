// Сквозные сценарии в настоящем браузере: `npm run test:e2e`.
// Сам поднимает сервер (scripts/serve.mjs) на свободном порту и запускает установленный
// Chrome / Edge / Chromium через playwright-core — отдельный браузер скачивать не нужно.
// Путь к браузеру можно задать переменной CHROME. Выход с кодом 1, если хоть одна проверка не прошла.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = process.argv[2] || ".";
const PORT = 8800 + Math.floor(Math.random() * 100);
// сборка dist/ может жить не в корне (например /tests/ на GitHub Pages) — берём путь из её 404.html, как и сервер
const BASE = (() => { try { return (readFileSync(join(ROOT, DIR, "404.html"), "utf8").match(/<base href="([^"]+)">/) || [])[1] || "/"; } catch { return "/"; } })();
const URL = `http://127.0.0.1:${PORT}${BASE}`;

const CANDIDATES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"
].filter(Boolean);
const executablePath = CANDIDATES.find(p => existsSync(p));
if (!executablePath) { console.error("Не найден Chrome/Edge/Chromium. Укажите путь: CHROME=/путь/к/chrome npm run test:e2e"); process.exit(2); }

const results = [];
const check = (name, ok, info = "") => { results.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + name + (!ok && info ? ` — ${info}` : "")); };
const digits = s => Number(String(s).replace(/\D/g, "") || 0);
const wait = ms => new Promise(r => setTimeout(r, ms));

const server = spawn(process.execPath, [join(ROOT, "scripts/serve.mjs"), DIR], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
for (let i = 0; i < 50; i++) { try { await fetch(URL); break; } catch { await wait(100); } }

const browser = await chromium.launch({ executablePath });
const axe = readFileSync(join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
const errors = [];
const watch = pg => {
  pg.on("pageerror", e => errors.push(e.message));
  // отзывы ходят в Supabase — без сети это ожидаемо и обрабатывается в интерфейсе
  pg.on("console", m => { if (m.type() === "error" && !/supabase|ERR_|Failed to load resource/i.test(m.text())) errors.push(m.text()); });
};
async function axeCheck(pg, label) {
  await pg.addScriptTag({ content: axe });
  const v = await pg.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] })).violations.map(x => `${x.id} (${x.impact}, ${x.nodes.length}): ${x.nodes.slice(0, 3).map(n => n.html.slice(0, 120)).join(" | ")}`));
  check(`axe WCAG 2.1 AA: ${label}`, !v.length, v.join("; "));
}

try {
  // bypassCSP нужен только для подключения axe-core; сам сайт CSP не меняет
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: "ru-RU", bypassCSP: true });
  const pg = await ctx.newPage(); watch(pg);
  await pg.goto(URL + "#calc", { waitUntil: "load" }); await wait(800);

  const dup = await pg.evaluate(() => { const c = {}; document.querySelectorAll("[id]").forEach(e => { c[e.id] = (c[e.id] || 0) + 1; }); return Object.keys(c).filter(k => c[k] > 1); });
  check("Нет повторяющихся id", !dup.length, dup.join(", "));
  await axeCheck(pg, "главная, светлая тема");

  // 1. Сложный процент
  const val = sel => pg.evaluate(s => { const e = document.querySelector(s); return e._v != null ? Math.round(e._v) : e.textContent; }, sel);
  check("Итог по умолчанию 279,18 млн", (await pg.innerText("#oT")).includes("279,18"), await pg.innerText("#oT"));
  check("Карточка первого экрана показывает тот же итог", (await pg.innerText("#hcT")).includes("279,18"), await pg.innerText("#hcT"));
  check("Плоды на дереве: 13 из 24", (await pg.innerText("#hcF")).includes("13") && (await pg.innerText("#hcF")).includes("24"), await pg.innerText("#hcF"));
  await pg.fill("#s_in", "250 000 000"); await wait(600);
  check("Ввод больше максимума расширяет ползунок", await pg.$eval("#s", e => +e.max >= 250000000));
  await pg.fill("#m_in", "abc"); await wait(300);
  check("Некорректный ввод подсвечен", await pg.$eval("#m_in", e => e.closest(".bad, [aria-invalid=true]") !== null || e.getAttribute("aria-invalid") === "true"));
  const calcTxt = await pg.innerText("#calc");
  check("Нет NaN/Infinity в калькуляторах", !/NaN|Infinity/.test(calcTxt));
  await pg.fill("#s_in", "5000000"); await pg.fill("#m_in", "1000000"); await pg.click("#y_in"); await wait(600);
  await pg.fill("#r_in", "0"); await pg.click("#y_in"); await wait(600);
  check("Доходность 0%: процентов 0", digits(await pg.innerText("#oI")) === 0, await pg.innerText("#oI"));
  await pg.fill("#r_in", "14"); await pg.click("#y_in"); await wait(600);
  check("Капитализация: строка «за счёт капитализации»", (await pg.innerText("#oCap")).length > 5, await pg.innerText("#oCap"));
  const sc = pg.locator("#scn .scn-i");
  check("Сценарии: три варианта", (await sc.count()) === 3);
  check("Сценарий «8%» = 194,04 млн", (await sc.nth(0).innerText()).includes("194,04"), await sc.nth(0).innerText());
  await pg.focus("#chart"); await pg.keyboard.press("Home"); await wait(200);
  check("График: Home выбирает 1-й год", (await pg.innerText("#chartTip")).toLowerCase().includes("1 год"), await pg.innerText("#chartTip"));

  // 2. Вкладки: бюджет, цель, кредит
  await pg.click("#ctBud"); await wait(300);
  check("Вкладка «Бюджет» открылась", await pg.isVisible("#budgetCard") && !(await pg.isVisible("#cpComp")));
  await pg.fill("#ess_in", "5 500 000"); await pg.click("#pct_in"); await wait(600);
  check("Дефицит бюджета отрицательный", (await pg.innerText("#bF")).startsWith("−"), await pg.innerText("#bF"));
  await pg.fill("#ess_in", "3 300 000"); await pg.click("#pct_in");
  await pg.click("#ctGoal"); await wait(300);
  check("Цель: 795 616 в месяц", digits(await val("#gP")) === 795616, String(await val("#gP")));
  await pg.fill("#gF_in", "10"); await pg.click("#gN_in"); await wait(500);
  check("Цель с инфляцией: показана цена к сроку", await pg.isVisible("#gTrRow"));
  await pg.fill("#gF_in", "0"); await pg.click("#gN_in");
  await pg.click("#ctLoan"); await wait(300);
  check("Кредит: 9 млн / 24% / 12 мес. = 851 036", digits(await val("#lP")) === 851036, String(await val("#lP")));
  check("Кредит: ПСК 26,82%", (await pg.innerText("#lApr")).includes("26,82"), await pg.innerText("#lApr"));
  await pg.click("#lType [data-lt=diff]"); await wait(300);
  check("Дифференцированный: диапазон платежей", !(await pg.isHidden("#lPr")) && (await pg.innerText("#lPr")).includes("765"), await pg.innerText("#lPr"));
  await pg.click("#lType [data-lt=ann]");
  await pg.focus("#ctLoan"); await pg.keyboard.press("ArrowLeft"); await wait(200);
  check("Стрелка переключает вкладку", await pg.isVisible("#goalCard"));
  check("Ссылка «Поделиться» содержит вкладку", (await pg.evaluate(() => window.shareURL ? window.shareURL() : "")).includes("tab="));
  await pg.click("#ctComp"); await wait(200);

  // 3. Валюта и курс
  await pg.click("#setBtn"); await wait(200);
  await pg.click("#cur button[data-c=USD]"); await wait(600);
  check("USD: итог в долларах", (await pg.innerText("#oT")).startsWith("$"), await pg.innerText("#oT"));
  check("USD: шаг ползунка взноса 10", await pg.$eval("#m", e => e.step === "10"));
  await pg.fill("#rate", "50"); await wait(200);
  check("Курс вне диапазона отклонён", await pg.$eval("#rate", e => e.getAttribute("aria-invalid") === "true"));
  await pg.fill("#rate", "12800"); await wait(200);
  await pg.click("#cur button[data-c=UZS]"); await wait(500);
  check("Возврат в UZS восстанавливает 1 000 000", digits(await pg.inputValue("#m_in")) === 1000000, await pg.inputValue("#m_in"));
  await pg.keyboard.press("Escape");

  // 4. Квиз
  await pg.click("nav button[data-v=quiz]"); await wait(900);
  let n = 0;
  for (let i = 0; i < 10; i++) {
    try { await pg.waitForSelector("#qbox .q-card:not(.q-out) .opt:not([disabled])", { timeout: 10000 }); } catch { break; }
    await pg.locator("#qbox .q-card:not(.q-out) .opt").first().click();
    if ((await pg.locator("#ex .note").count()) !== 1) break;
    await pg.click("#nx"); await wait(450); n++;
  }
  try { await pg.waitForSelector("#qbox .q-res", { timeout: 4000 }); } catch {}
  check("Квиз: 10 вопросов и результат", n === 10 && (await pg.locator("#qbox .q-res").count()) === 1, `вопросов ${n}`);
  await pg.click("#rs"); await wait(400);
  check("Квиз: повторное прохождение", (await pg.locator("#qbox .opt").count()) === 3);

  // 5. Глоссарий
  await pg.fill("#gs", "инфляц"); await wait(200);
  check("Глоссарий: поиск находит термины", (await pg.locator("#glGrid .gl-card").count()) >= 1);
  await pg.fill("#gs", "zzzzzz"); await wait(200);
  check("Глоссарий: пустой результат с сообщением", (await pg.locator("#glGrid .gl-card").count()) === 0 && (await pg.locator("#glGrid .hint").count()) === 1);
  await pg.fill("#gs", "");
  await pg.click("#glCats button[data-c=all]"); await wait(200);
  check("Глоссарий: 18 терминов", (await pg.locator("#glGrid .gl-card").count()) === 18);
  await pg.locator("#glGrid .gl-card").first().click(); await wait(400);
  check("Окно термина открыто", await pg.$eval("#dlg", d => d.open));
  await axeCheck(pg, "открытое окно термина");
  await pg.keyboard.press("Escape"); await wait(400);
  check("Escape закрывает окно", !(await pg.$eval("#dlg", d => d.open)));

  // 6. Урок
  await pg.click("nav button[data-v=learn]"); await wait(800);
  await pg.locator("#lessons .lesson").first().click(); await wait(400);
  await pg.locator("#dbody input[type=checkbox]").first().check();
  check("Урок: прогресс чек-листа", (await pg.innerText("#chkH")).includes("1"));
  await pg.click("#lcl"); await wait(400);

  // 7. Языки
  await pg.click("#lang button[data-l=en]"); await wait(800);
  check("EN: интерфейс переведён", (await pg.innerText("nav button[data-v=calc]")).trim() === "Calculators" && (await pg.evaluate(() => document.documentElement.lang)) === "en");
  await pg.click("#lang button[data-l=uz]"); await wait(1200);
  check("UZ: язык переключён", (await pg.evaluate(() => document.documentElement.lang)) === "uz");
  await pg.click("#lang button[data-l=ru]"); await wait(800);

  // 8. Отзывы: валидация
  await pg.click("nav button[data-v=reviews]"); await wait(800);
  await pg.click("#rvSubmit"); await wait(300);
  check("Отзыв без оценки не отправляется", await pg.isVisible("#rvMsg"));

  // 9. Тёмная тема
  await pg.click("#setBtn"); await pg.click("#theme button[data-t=dark]"); await wait(900); await pg.keyboard.press("Escape");
  await axeCheck(pg, "главная, тёмная тема");

  // 10. Мобильная ширина
  await pg.setViewportSize({ width: 320, height: 640 }); await wait(500);
  check("320 px: нет горизонтальной прокрутки", await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await pg.evaluate(() => scrollTo(0, 0)); await pg.click("#menuBtn"); await wait(300);
  check("Мобильное меню открыто и блокирует прокрутку", await pg.isVisible("#nav button[data-v=gloss]") && await pg.evaluate(() => document.documentElement.classList.contains("menu-lock")));
  await pg.click("#nav button[data-v=gloss]"); await wait(800);
  check("Пункт меню закрывает меню", (await pg.getAttribute("#menuBtn", "aria-expanded")) === "false");
  await pg.setViewportSize({ width: 1366, height: 900 });

  // 11. Старые и испорченные данные в localStorage не ломают страницу
  await pg.evaluate(() => localStorage.setItem("kbs", JSON.stringify({ v: { m: "abc", s: -5, y: 999 }, cur: "USD", rate: "oops", tab: "gl", lang: "xx" })));
  await pg.goto(URL + "404.html"); await pg.goto(URL, { waitUntil: "load" }); await wait(800);
  check("Испорченные данные: страница работает", !/NaN|Infinity/.test(await pg.innerText("#hcT")) && (await pg.inputValue("#rate")).length > 0);
  // страница сохраняет расчёт при уходе (pagehide), поэтому хранилище чистим со страницы 404, где нет script.js
  const resetStorage = async () => { await pg.goto(URL + "404.html"); await pg.evaluate(() => localStorage.removeItem("kbs")); };
  await resetStorage();

  // 11б. Ссылка сразу в долларах: суммы по умолчанию встают на шаг ползунка
  await pg.goto(URL + "?cur=USD#calc", { waitUntil: "load" }); await wait(800);
  check("Открытие в USD: взнос $80, а не $78,13", (await pg.inputValue("#m_in")).replace(/\s/g, "") === "80", await pg.inputValue("#m_in"));
  await resetStorage();

  // 12. Страница дерева и Blueprint
  await pg.goto(URL + "tree.html", { waitUntil: "load" }); await wait(3000);
  check("Дерево: 6 этапов роста", (await pg.locator("#tline button").count()) === 6);
  await axeCheck(pg, "страница дерева");
  await pg.click("#tparams summary"); await wait(200);
  await pg.fill("#nM", "2 000 000"); await wait(500);
  check("Дерево: панель следует за калькулятором", (await pg.innerText("#tpMv")).includes("2 млн"), await pg.innerText("#tpMv"));
  check("Дерево: расчёт сохранён для главной", (await pg.evaluate(() => JSON.parse(localStorage.getItem("kbs")).v.m)) === 2000000);
  await pg.click("body", { position: { x: 5, y: 300 } });
  await pg.keyboard.press("Shift+KeyG");
  // Модуль загружается по первому нажатию, а программный WebGL на CI замедляет кадры.
  const sheet = pg.locator("#bpSheet");
  await sheet.waitFor({ state: "visible", timeout: 15000 });
  check("Blueprint: Shift+G открывает панель", await pg.isVisible("#bpSheet") && await pg.evaluate(() => document.documentElement.classList.contains("blueprint")));
  await pg.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached", timeout: 15000 });
  check("Blueprint: Escape закрывает без следов", !(await pg.$("#bpSheet")) && !(await pg.evaluate(() => document.documentElement.classList.contains("blueprint"))));

  // 13. 404
  const r404 = await pg.goto(URL + "net-takoy-stranicy", { waitUntil: "load" });
  check("404: статус и страница с выходом на главную", r404.status() === 404 && (await pg.locator("a[href]").count()) > 0);

  check("Нет ошибок JavaScript", !errors.length, errors.slice(0, 5).join(" | "));
} finally {
  await browser.close();
  server.kill();
}
const failed = results.filter(x => !x).length;
console.log(`\nИтого: ${results.length - failed} из ${results.length} проверок пройдено`);
process.exit(failed ? 1 : 0);
