// Lighthouse по ключевым страницам: `npm run lighthouse` (после `npm run build`).
// Проверяет сборку dist/ на мобильном и настольном профиле, печатает оценки и сохраняет
// HTML-отчёты в .lighthouse/. Браузер — установленный Chrome/Edge (переменная CHROME, если не найден сам).
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = process.argv[2] || "dist";
if (!existsSync(join(ROOT, DIR, "index.html"))) { console.error(`Нет ${DIR}/index.html — сначала npm run build`); process.exit(2); }
const PORT = 8900 + Math.floor(Math.random() * 90);
const PATH = (readFileSync(join(ROOT, DIR, "404.html"), "utf8").match(/<base href="([^"]+)">/) || [])[1] || "/";
const BASE = `http://127.0.0.1:${PORT}${PATH}`;
const CHROME = [process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"].filter(Boolean).find(p => existsSync(p));

// Порог «можно выпускать». Ниже — выход с кодом 1.
const MIN = { performance: 0.85, accessibility: 0.95, "best-practices": 0.95, seo: 0.95 };
// Исключение: tree.html на мобильном профиле. Lighthouse рисует WebGL программно (SwiftShader) и с 4-кратным
// замедлением процессора, поэтому компиляция шейдеров и карта отражений 3D-сцены дают ~1,5–2 с TBT,
// которых на телефоне с настоящим GPU нет. Порог снижен осознанно; проверять дерево — на реальном устройстве.
const EXCEPT = { "tree.html mobile": { performance: 0.65 } };

const server = spawn(process.execPath, [join(ROOT, "scripts/serve.mjs"), DIR], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch { await new Promise(r => setTimeout(r, 100)); } }

const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ["--headless=new", "--no-first-run"] });
await mkdir(join(ROOT, ".lighthouse"), { recursive: true });
let bad = 0;
try {
  for (const page of ["index.html", "tree.html"]) {
    for (const formFactor of ["mobile", "desktop"]) {
      const flags = { port: chrome.port, output: "html", logLevel: "error", onlyCategories: Object.keys(MIN), formFactor,
        screenEmulation: formFactor === "desktop" ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false } : undefined,
        throttling: formFactor === "desktop" ? { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } : undefined };
      const r = await lighthouse(BASE + page, flags);
      const c = r.lhr.categories;
      const line = Object.keys(MIN).map(k => `${k} ${Math.round(c[k].score * 100)}`).join(" · ");
      const min = { ...MIN, ...EXCEPT[`${page} ${formFactor}`] };
      const fails = Object.keys(min).filter(k => c[k].score < min[k]);
      bad += fails.length;
      console.log(`${fails.length ? "НИЖЕ ПОРОГА" : "ok"}  ${page} ${formFactor}: ${line}`);
      const m = r.lhr.audits;
      console.log(`     LCP ${m["largest-contentful-paint"]?.displayValue} · CLS ${m["cumulative-layout-shift"]?.displayValue} · TBT ${m["total-blocking-time"]?.displayValue}`);
      for (const k of fails) for (const ref of c[k].auditRefs) { const a = m[ref.id]; if (a && a.score !== null && a.score < 0.9 && ref.weight > 0) console.log(`     - ${k}: ${a.title}`); }
      const name = join(ROOT, ".lighthouse", `${page.replace(".html", "")}-${formFactor}`);
      await writeFile(name + ".html", r.report);
      await writeFile(name + ".json", JSON.stringify(r.lhr));
    }
  }
} finally {
  await chrome.kill();
  server.kill();
}
console.log("Отчёты: .lighthouse/*.html");
process.exit(bad ? 1 : 0);
