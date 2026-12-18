// Линтер ловит ошибки, а не спорит о стиле: в проекте нет форматтера,
// чтобы не переформатировать весь код ради одного инструмента (см. README, «Качество кода»).
import js from "@eslint/js";
import globals from "globals";

export default [
  // assets/ — минифицированная сборка другой версии сайта в репозитории tests, не исходники
  { ignores: ["vendor/**", "dist/**", "assets/**", "node_modules/**", ".lighthouse/**"] },
  js.configs.recommended,
  {
    rules: {
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "smart"],
      "no-var": "error",
      "prefer-const": ["error", { destructuring: "all" }]
    }
  },
  {
    // обычные скрипты страниц: общие имена приходят через window (FIN и т. п.)
    files: ["script.js", "init.js", "finance.js", "tree.js", "tree-init.js"],
    languageOptions: { sourceType: "script", globals: { ...globals.browser, FIN: "readonly" } }
  },
  {
    files: ["tree3d.js", "blueprint.js"],
    languageOptions: { sourceType: "module", globals: globals.browser }
  },
  {
    files: ["sw.js"],
    languageOptions: { sourceType: "script", globals: globals.serviceworker }
  },
  {
    files: ["finance.js"],
    languageOptions: { globals: { module: "readonly" } }
  },
  {
    files: ["tests/**/*.mjs", "scripts/**/*.mjs", "eslint.config.mjs"],
    languageOptions: { sourceType: "module", globals: globals.node },
    rules: { "no-console": "off" }
  },
  {
    // код внутри page.evaluate выполняется в браузере
    files: ["tests/e2e.mjs", "scripts/lighthouse.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } }
  }
];
