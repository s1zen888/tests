/* Запускается до отрисовки: применяет сохранённую тему без «мигания» и включает анимации. */
(function () {
  const d = document.documentElement;
  d.className += " js";
  try {
    const s = JSON.parse(localStorage.getItem("kbs") || "{}") || {};
    const th = s.theme === "dark" || s.theme === "auto" ? s.theme : "light";
    if (th !== "auto") d.setAttribute("data-theme", th);
    if (s.lang === "ru" || s.lang === "en" || s.lang === "uz") d.lang = s.lang;
    // страницу прячем до запуска скрипта только если выбран не русский язык — чтобы не мелькал русский текст
    if (s.lang === "en" || s.lang === "uz") d.className += " lang-wait";
  } catch (e) {}
  // Событие «можно установить приложение» иногда приходит раньше основного скрипта — сохраняем его
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.__bip = e; });
})();
