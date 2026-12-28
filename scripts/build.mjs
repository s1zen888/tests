// Production-сборка: `npm run build` → папка dist/, которую выкладывают на хостинг.
// Кода не транспилирует (сайт работает в браузере как есть), а делает то, что руками легко забыть:
//   1. копирует только файлы сайта (без тестов, скриптов, node_modules, заметок);
//   2. подставляет настоящий адрес сайта (SITE_URL) в canonical, og:*, robots.txt, sitemap.xml и 404.html;
//   3. по желанию подставляет подключение к отзывам (REVIEWS_URL / REVIEWS_KEY) и не даёт вставить секретный ключ;
//   4. проверяет, что каждый локальный файл, на который ссылаются страницы и service worker, есть в сборке.
// Переменные берутся из окружения или из файла .env (см. .env.example).
import { cp, mkdir, readFile, rm, stat, writeFile, readdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// адрес, под которым сайт сейчас прописан в исходниках; при сборке он заменяется на SITE_URL
const SOURCE_URL = "https://s1zen888.github.io/tests/";

function loadEnv() {
  const env = {};
  const file = join(ROOT, ".env");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !line.trimStart().startsWith("#")) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  return { ...env, ...process.env };
}

const fail = msg => { console.error("Сборка остановлена: " + msg); process.exit(1); };
const env = loadEnv();
// куда собирать: по умолчанию dist/ (BUILD_OUT нужен тестам сборки)
const OUT = env.BUILD_OUT ? env.BUILD_OUT : join(ROOT, "dist");

let SITE_URL = (env.SITE_URL || SOURCE_URL).trim();
if (!/^https:\/\/[^/\s]+(\/[^\s]*)?$/.test(SITE_URL)) fail(`SITE_URL должен начинаться с https:// — сейчас «${SITE_URL}»`);
if (!SITE_URL.endsWith("/")) SITE_URL += "/";
const BASE_PATH = new URL(SITE_URL).pathname;

// Отзывы: если переменные не заданы (или пустые), остаётся то, что прописано в script.js.
// REVIEWS_URL=off — принудительно демо-режим (отзывы только в браузере посетителя).
const hasReviewsEnv = Boolean((env.REVIEWS_URL || "").trim() || (env.REVIEWS_KEY || "").trim());
const DEMO = (env.REVIEWS_URL || "").trim().toLowerCase() === "off";
const REVIEWS_URL = DEMO ? "" : (env.REVIEWS_URL || "").trim();
const REVIEWS_KEY = DEMO ? "" : (env.REVIEWS_KEY || "").trim();
if (hasReviewsEnv && !DEMO && (!REVIEWS_URL || !REVIEWS_KEY)) fail("для отзывов нужны обе переменные: REVIEWS_URL и REVIEWS_KEY (или REVIEWS_URL=off для демо-режима)");
if (hasReviewsEnv && REVIEWS_URL && !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(REVIEWS_URL)) fail("REVIEWS_URL должен иметь вид https://<проект>.supabase.co");
if (REVIEWS_KEY) {
  if (/^sb_secret_/.test(REVIEWS_KEY)) fail("REVIEWS_KEY — секретный ключ (sb_secret_…). На сайт можно ставить только публичный (sb_publishable_… или anon).");
  if (/^eyJ/.test(REVIEWS_KEY)) {
    try {
      const payload = JSON.parse(Buffer.from(REVIEWS_KEY.split(".")[1], "base64url").toString("utf8"));
      if (payload.role !== "anon") fail(`REVIEWS_KEY с ролью «${payload.role}». На сайт можно ставить только ключ anon.`);
    } catch { fail("REVIEWS_KEY похож на JWT, но не читается"); }
  }
}

// Что входит в сайт. Всё остальное (tests/, scripts/, node_modules/, *.md, package.json…) в сборку не попадает.
const FILES = [
  "index.html", "tree.html", "404.html",
  "style.css", "tree.css",
  "init.js", "finance.js", "script.js", "tree-init.js", "tree.js", "tree3d.js", "blueprint.js", "sw.js",
  "manifest.webmanifest", "robots.txt", "sitemap.xml",
  "seed.svg", "og.png", "valley.webp", "valley-small.webp", "orchard.webp",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"
];
const DIRS = ["fonts", "vendor"];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const f of FILES) {
  if (!existsSync(join(ROOT, f))) fail(`нет файла ${f}`);
  await cp(join(ROOT, f), join(OUT, f));
}
for (const d of DIRS) await cp(join(ROOT, d), join(OUT, d), { recursive: true });
// GitHub Pages: не обрабатывать сайт Jekyll'ом
await writeFile(join(OUT, ".nojekyll"), "");

// Подстановки
async function edit(file, fn) {
  const p = join(OUT, file);
  const before = await readFile(p, "utf8");
  const after = fn(before);
  await writeFile(p, after);
}
const swapUrl = s => s.split(SOURCE_URL).join(SITE_URL);
for (const f of ["index.html", "tree.html", "robots.txt"]) await edit(f, swapUrl);
const today = (env.SITE_LASTMOD || new Date().toISOString().slice(0, 10)).trim();
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) fail("SITE_LASTMOD должен быть в формате ГГГГ-ММ-ДД");
await edit("sitemap.xml", s => swapUrl(s).replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`));
await edit("404.html", s => s.replace(/<base href="[^"]*">/, `<base href="${BASE_PATH}">`));
if (hasReviewsEnv) {
  await edit("script.js", s => {
    const re = /const REVIEWS_CFG = \{[^}]*\};/;
    if (!re.test(s)) fail("в script.js не найдена строка REVIEWS_CFG");
    return s.replace(re, `const REVIEWS_CFG = { url: ${JSON.stringify(REVIEWS_URL)}, key: ${JSON.stringify(REVIEWS_KEY)} };`);
  });
}

// Проверка ссылок: всё локальное, на что ссылаются страницы и service worker, должно лежать в dist
const missing = [];
const local = u => u && !/^(https?:|data:|mailto:|tel:|#|\/\/)/.test(u);
const clean = u => u.split("#")[0].split("?")[0];
for (const page of ["index.html", "tree.html", "404.html"]) {
  const html = await readFile(join(OUT, page), "utf8");
  for (const [, u] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (!local(u) || u === "./" || u.startsWith("/")) continue;
    if (!existsSync(join(OUT, clean(u)))) missing.push(`${page}: ${u}`);
  }
}
const sw = await readFile(join(OUT, "sw.js"), "utf8");
const core = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1]);
for (const u of core) if (u !== "./" && !existsSync(join(OUT, clean(u)))) missing.push(`sw.js CORE: ${u}`);
const manifest = JSON.parse(await readFile(join(OUT, "manifest.webmanifest"), "utf8"));
for (const i of manifest.icons || []) if (!existsSync(join(OUT, i.src))) missing.push(`manifest: ${i.src}`);
if (missing.length) fail("нет файлов, на которые ссылается сайт:\n  " + missing.join("\n  "));

// Итог
async function size(p) {
  const s = await stat(p);
  if (!s.isDirectory()) return s.size;
  let t = 0;
  for (const e of await readdir(p)) t += await size(join(p, e));
  return t;
}
const kb = n => (n / 1024).toFixed(0) + " КБ";
console.log(`Готово: dist/ (${kb(await size(OUT))})`);
console.log(`  адрес сайта: ${SITE_URL}`);
console.log(`  отзывы: ${DEMO ? "демо-режим (REVIEWS_URL=off)" : hasReviewsEnv ? "из переменных окружения" : "как в script.js"}`);
