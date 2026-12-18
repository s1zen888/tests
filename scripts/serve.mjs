// Локальный сервер без зависимостей: `npm start` (исходники) или `npm run serve:dist` (сборка).
// Отдаёт файлы с правильными типами, 404.html на несуществующие адреса и те же
// заголовки безопасности, что рекомендованы для хостинга (см. README, «Деплой»).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = resolve(process.argv[2] || ".");
const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || "127.0.0.1";
// Путь, под которым сайт живёт на хостинге (например /tests/ на GitHub Pages проекта).
// Для dist/ берётся из <base> страницы 404, которую сборка настроила под SITE_URL; можно задать BASE_PATH.
const BASE = (() => {
  let b = process.env.BASE_PATH;
  if (!b) { try { b = (readFileSync(join(ROOT, "404.html"), "utf8").match(/<base href="([^"]+)">/) || [])[1]; } catch {} }
  b = b || "/";
  if (!b.startsWith("/")) b = "/" + b;
  return b.endsWith("/") ? b : b + "/";
})();

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8"
};
const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()"
};

async function file(path) {
  try { const s = await stat(path); return s.isDirectory() ? file(join(path, "index.html")) : path; } catch { return null; }
}

createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
  if (BASE !== "/" && pathname + "/" === BASE) { res.writeHead(301, { Location: BASE }).end(); return; }
  const inside = pathname.startsWith(BASE);
  const target = inside ? normalize(join(ROOT, pathname.slice(BASE.length - 1))) : ROOT + sep + "\0";
  if (target !== ROOT && !target.startsWith(ROOT + sep)) { res.writeHead(403).end(); return; }
  let path = inside ? await file(target) : null, status = 200;
  if (!path) { path = await file(join(ROOT, "404.html")); status = 404; }
  if (!path) { res.writeHead(404, SECURITY).end("Not found"); return; }
  let body = await readFile(path);
  const type = TYPES[extname(path).toLowerCase()] || "application/octet-stream";
  const headers = { ...SECURITY, "Content-Type": type, "Cache-Control": "no-cache", Vary: "Accept-Encoding" };
  // текст сжимаем, как это делает GitHub Pages, — тогда замеры Lighthouse совпадают с продом
  if (/text|javascript|json|xml|svg/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) { body = gzipSync(body); headers["Content-Encoding"] = "gzip"; }
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}).listen(PORT, HOST, () => console.log(`Сайт: http://${HOST}:${PORT}${BASE}  (папка ${ROOT})`));
