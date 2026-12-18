// Проверки production-сборки: адрес сайта подставляется везде, секретный ключ не проходит.
// Запуск вместе с остальными: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
function build(env) {
  const out = mkdtempSync(join(tmpdir(), "kbs-build-"));
  // переменные из локального .env не должны влиять на тест: передаём всё явно
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/build.mjs")], { cwd: ROOT, encoding: "utf8", env: { PATH: process.env.PATH, BUILD_OUT: out, SITE_URL: "", ...env } });
  return { ...r, out, read: f => readFileSync(join(out, f), "utf8"), done: () => rmSync(out, { recursive: true, force: true }) };
}

test("SITE_URL подставляется в canonical, og, robots, sitemap и 404", () => {
  const b = build({ SITE_URL: "https://example.org/kbs", SITE_LASTMOD: "2027-01-02" });
  try {
    assert.equal(b.status, 0, b.stderr);
    assert.match(b.read("index.html"), /<link rel="canonical" href="https:\/\/example\.org\/kbs\/">/);
    assert.match(b.read("tree.html"), /og:url" content="https:\/\/example\.org\/kbs\/tree\.html"/);
    assert.match(b.read("robots.txt"), /Sitemap: https:\/\/example\.org\/kbs\/sitemap\.xml/);
    assert.match(b.read("sitemap.xml"), /<loc>https:\/\/example\.org\/kbs\/tree\.html<\/loc><lastmod>2027-01-02<\/lastmod>/);
    assert.match(b.read("404.html"), /<base href="\/kbs\/">/);
    for (const f of ["index.html", "tree.html", "robots.txt", "sitemap.xml"]) assert.doesNotMatch(b.read(f), /s1zen888\.github\.io\/tests/, f);
    assert.ok(existsSync(join(b.out, ".nojekyll")));
    assert.ok(!existsSync(join(b.out, "tests")) && !existsSync(join(b.out, "package.json")) && !existsSync(join(b.out, "README.md")), "в сборку попали служебные файлы");
  } finally { b.done(); }
});

test("секретный ключ Supabase останавливает сборку", () => {
  const b = build({ REVIEWS_URL: "https://abc.supabase.co", REVIEWS_KEY: "sb_secret_0123456789abcdefghij" });
  try { assert.notEqual(b.status, 0); assert.match(b.stderr, /секретный ключ/); } finally { b.done(); }
  const jwt = ["eyJhbGciOiJIUzI1NiJ9", Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url"), "sig"].join(".");
  const c = build({ REVIEWS_URL: "https://abc.supabase.co", REVIEWS_KEY: jwt });
  try { assert.notEqual(c.status, 0); assert.match(c.stderr, /service_role/); } finally { c.done(); }
});

test("публичный ключ отзывов попадает в script.js, REVIEWS_URL=off включает демо-режим", () => {
  const b = build({ REVIEWS_URL: "https://abc.supabase.co", REVIEWS_KEY: "sb_publishable_0123456789abcdefghij" });
  try {
    assert.equal(b.status, 0, b.stderr);
    assert.match(b.read("script.js"), /const REVIEWS_CFG = \{ url: "https:\/\/abc\.supabase\.co", key: "sb_publishable_0123456789abcdefghij" \};/);
  } finally { b.done(); }
  const d = build({ REVIEWS_URL: "off" });
  try { assert.equal(d.status, 0, d.stderr); assert.match(d.read("script.js"), /const REVIEWS_CFG = \{ url: "", key: "" \};/); } finally { d.done(); }
  // пустые переменные (так их отдаёт GitHub Actions, если они не заведены) ничего не меняют
  const src = readFileSync(join(ROOT, "script.js"), "utf8").match(/const REVIEWS_CFG = \{[^}]*\};/)[0];
  const e = build({ REVIEWS_URL: "", REVIEWS_KEY: "" });
  try { assert.equal(e.status, 0, e.stderr); assert.ok(e.read("script.js").includes(src)); } finally { e.done(); }
});

test("неверный SITE_URL останавливает сборку", () => {
  const b = build({ SITE_URL: "http://example.org/" });
  try { assert.notEqual(b.status, 0); assert.match(b.stderr, /https:\/\//); } finally { b.done(); }
});
