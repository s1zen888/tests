// Проверка офлайн-кэша: сборщика нет, поэтому список CORE в sw.js ведётся вручную.
// Тест ловит то, что при пересборке отлавливал бы манифест: файл забыли добавить,
// версия в ?v= разошлась со страницей или в списке остался удалённый файл.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = f => readFileSync(join(ROOT, f), "utf8");
const sw = read("sw.js");
const CORE = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1]);

test("каждый файл из CORE существует", () => {
  for (const u of CORE) {
    if (u === "./") continue;
    assert.ok(existsSync(join(ROOT, u.split("?")[0])), `нет файла ${u}`);
  }
});

test("все локальные скрипты и стили страниц лежат в CORE с той же версией", () => {
  const refs = new Set();
  for (const page of ["index.html", "tree.html"]) {
    for (const m of read(page).matchAll(/(?:src|href)="([^"#:]+\.(?:js|css)\?v=\d+)"/g)) refs.add(m[1]);
  }
  // чанки, которые грузятся динамическим import()
  for (const js of ["script.js", "tree.js", "tree-init.js", "init.js"]) {
    for (const m of read(js).matchAll(/import\(\s*['"]\.\/([^'"]+\?v=\d+)['"]\s*\)/g)) refs.add(m[1]);
  }
  assert.ok(refs.has("blueprint.js?v=1") || [...refs].some(r => r.startsWith("blueprint.js")), "динамический чанк blueprint.js не найден");
  for (const r of refs) assert.ok(CORE.includes(r), `${r} подключён на странице, но не попадает в офлайн-кэш`);
});

test("версия кэша задана и старые кэши удаляются", () => {
  assert.match(sw, /const CACHE = "kbs-v\d+";/);
  assert.match(sw, /k\.startsWith\("kbs-"\) && k !== CACHE/);
});
