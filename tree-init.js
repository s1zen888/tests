/* До первой отрисовки: тема и язык из общего хранилища сайта (ключ kbs). */
(function () {
  var d = document.documentElement;
  d.className = d.className.replace('no-js', 'js');
  try {
    var s = JSON.parse(localStorage.getItem('kbs') || '{}') || {};
    var th = s.theme === "dark" || s.theme === "auto" ? s.theme : "light";
    if (th !== 'auto') d.setAttribute('data-theme', th);
    if (s.lang === 'ru' || s.lang === 'en' || s.lang === 'uz') d.lang = s.lang;
  } catch (e) {}
})();
