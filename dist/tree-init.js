/* До первой отрисовки: тема и язык из общего хранилища сайта (ключ kbs). */
(function () {
  const d = document.documentElement;
  d.className = d.className.replace('no-js', 'js');
  try {
    const s = JSON.parse(localStorage.getItem('kbs') || '{}') || {};
    const th = s.theme === "dark" || s.theme === "auto" ? s.theme : "light";
    if (th !== 'auto') d.setAttribute('data-theme', th);
    if (s.lang === 'ru' || s.lang === 'en' || s.lang === 'uz') d.lang = s.lang;
  } catch (e) {}
})();
