/* =========================================================
   Заставка «Капитал Без Суеты»: 3D-дерево вырастает при открытии сайта.
   Показывается при каждой загрузке главной (решает init.js, добавляя класс .intro).
   Пропустить можно кнопкой, клавишей Esc/Enter/пробел или прокруткой.
   Вернуться к дереву — кнопка «Дерево капитала · 3D» на главной (tree.html).
   ========================================================= */
const root = document.documentElement;
const box = document.getElementById('intro');

if (root.classList.contains('intro') && box) run();
else if (box) box.remove();

function run() {
  const TXT = {
    ru: { brand: 'Капитал Без Суеты', skip: 'Пропустить', yr: 'Год', cap: 'Капитал', M: 'млн сум', loc: 'ru-RU',
      caps: ['Всё начинается с одной монеты', 'Первые годы рост почти не виден', 'Процент начинает работать на процент', 'Самый быстрый рост — в последние годы'],
      t: 'Капитал растёт, когда не торопишься', s: '300 000 сум в месяц за 10 лет при доходности 10% в год превращаются примерно в 61,5 млн. Это пример, а не обещание. Посмотрите, как это работает.',
      go: 'Перейти на сайт', tree: 'История дерева' },
    en: { brand: 'Calm Capital', skip: 'Skip', yr: 'Year', cap: 'Capital', M: 'M UZS', loc: 'en-US',
      caps: ['It all starts with one coin', 'Early on, growth is barely visible', 'Interest starts earning interest', 'The fastest growth comes last'],
      t: 'Capital grows when you don’t rush', s: '300,000 UZS a month for 10 years at a 10% yearly return grows to about 61.5M. An example, not a promise. See how it works.',
      go: 'Go to the site', tree: 'The tree story' },
    uz: { brand: 'Shoshmasdan Kapital', skip: 'O‘tkazib yuborish', yr: 'Yil', cap: 'Kapital', M: 'mln so‘m', loc: 'uz-UZ',
      caps: ['Hammasi bitta tangadan boshlanadi', 'Dastlabki yillarda o‘sish deyarli sezilmaydi', 'Foiz foizga ishlay boshlaydi', 'Eng tez o‘sish — oxirgi yillarda'],
      t: 'Shoshilmasangiz, kapital o‘sadi', s: 'Oyiga 300 000 so‘m yillik 10% daromad bilan 10 yilda taxminan 61,5 mln ga aylanadi. Bu misol, va’da emas. Qanday ishlashini ko‘ring.',
      go: 'Saytga o‘tish', tree: 'Daraxt tarixi' },
  };
  const lang = TXT[root.lang] ? root.lang : 'ru';
  const L = TXT[lang];
  box.querySelectorAll('[data-ii]').forEach(el => { const v = L[el.dataset.ii]; if (typeof v === 'string') el.textContent = v; });

  const $ = id => document.getElementById(id);
  const cap = $('introCap'), yEl = $('inY'), cEl = $('inC'), bar = $('introBar');
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const fv = (P, annual, months) => { const r = annual / 12; return P * ((1 + r) ** months - 1) / r; };
  const num = (v, d = 1) => v.toLocaleString(L.loc, { minimumFractionDigits: d, maximumFractionDigits: d });

  // основной сайт недоступен для фокуса, пока идёт заставка
  const behind = ['hdr', 'main'].map(id => document.getElementById(id)).filter(Boolean);
  behind.forEach(el => el.setAttribute('inert', ''));
  document.querySelector('a.skip')?.setAttribute('tabindex', '-1');
  $('introSkip').focus({ preventScroll: true });

  const DUR = 10500;                 // длительность роста, мс
  let t = 0, last = 0, started = false, closed = false, endTimer = 0, capIdx = -1;
  window.treeProgress = 0;
  window.treeFrame = innerWidth > innerHeight ? 1.1 : 1.28;   // камера чуть дальше: дереву нужен «воздух»

  function setCap(i) {
    if (i === capIdx) return;
    capIdx = i;
    cap.classList.remove('on');
    setTimeout(() => { if (capIdx === i) { cap.textContent = i >= 0 ? L.caps[i] : ''; cap.classList.toggle('on', i >= 0); } }, 260);
  }

  function step(now) {
    if (closed) return;
    const dt = last ? Math.min(250, now - last) : 16;   // идём по реальному времени, даже если кадров мало
    last = now;
    if (!document.hidden) t += dt;
    const k = clamp(t / DUR);
    // почти ровный темп с мягким финишем
    const p = 1 - (1 - k) ** 1.3;
    window.treeProgress = p;
    const yrs = seg(p, 0.08, 0.92) * 10, m = yrs * 12;
    yEl.textContent = num(yrs);
    cEl.textContent = num(fv(300000, 0.1, m) / 1e6) + ' ' + L.M;
    bar.style.transform = `scaleX(${k.toFixed(4)})`;
    setCap(p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : p < 0.86 ? 3 : -1);
    if (k >= 1 && !box.classList.contains('end')) {
      box.classList.add('end');
      $('introGo').focus({ preventScroll: true });
      endTimer = setTimeout(close, 4200);
    }
    requestAnimationFrame(step);
  }

  function start() {
    if (started || closed) return;
    started = true;
    box.classList.add('go');
    requestAnimationFrame(step);
  }

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(endTimer);
    behind.forEach(el => el.removeAttribute('inert'));
    document.querySelector('a.skip')?.removeAttribute('tabindex');
    removeEventListener('wheel', onWheel);
    removeEventListener('keydown', onKey);
    // дерево не исчезает: оно «перелетает» в первый экран сайта и остаётся там
    const stage = document.getElementById('heroStage'), sc = $('sceneBox');
    const move = !!(stage && sc && window.tree3dReady && stage.offsetWidth);
    if (move) fly(stage, sc, !matchMedia('(prefers-reduced-motion: reduce)').matches);
    box.classList.add('out');
    setTimeout(() => {
      root.classList.remove('intro');
      if (!move) { try { window.tree3dStop?.(); } catch (e) {} window.treeProgress = 0; }
      box.remove();
      window.dispatchEvent(new Event('kbs:intro-done'));
    }, 750);
  }

  function fly(stage, sc, animate) {
    scrollTo(0, 0);
    const r0 = sc.getBoundingClientRect();
    $('load')?.remove();
    document.body.appendChild(sc);
    sc.className = 'hs-scene flying';
    stage.classList.add('has3d');
    const css = (r, k, e) => r0[k] + (r[k] - r0[k]) * e + 'px';
    Object.assign(sc.style, { position: 'fixed', zIndex: 1001, margin: 0, left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px' });
    const f0 = window.treeFrame || 1, f1 = innerWidth < 980 ? 1.18 : 1.0, p0 = window.treeProgress || 0;
    const D = animate ? 1150 : 0, t0 = performance.now();
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    (function step(now) {
      const k = D ? Math.min(1, (now - t0) / D) : 1, e = ease(k), r1 = stage.getBoundingClientRect();
      sc.style.left = css(r1, 'left', e); sc.style.top = css(r1, 'top', e);
      sc.style.width = css(r1, 'width', e); sc.style.height = css(r1, 'height', e);
      window.treeFrame = f0 + (f1 - f0) * e;
      window.treeProgress = p0 + (1 - p0) * Math.min(1, k * 1.4);
      window.tree3d?.wake();
      if (k < 1) { requestAnimationFrame(step); return; }
      stage.appendChild(sc);
      sc.removeAttribute('style');
      sc.className = 'hs-scene';
      stage.classList.add('has3d');
      window.tree3d?.wake();
    })(performance.now());
  }

  const onWheel = e => { if (Math.abs(e.deltaY) > 4) close(); };
  const onKey = e => { if (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && e.target === document.body)) { e.preventDefault(); close(); } };
  let ty = null;
  box.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchmove', e => { if (ty !== null && ty - e.touches[0].clientY > 50) { ty = null; close(); } }, { passive: true });
  addEventListener('wheel', onWheel, { passive: true });
  addEventListener('keydown', onKey);
  $('introSkip').addEventListener('click', close);
  $('introGo').addEventListener('click', close);

  setCap(0);                         // первая подпись видна сразу, пока догружается 3D

  // 3D грузим только для заставки; если не вышло за 7 секунд — просто открываем сайт
  const fail = setTimeout(close, 9000);
  import('./tree3d.js?v=13').then(() => {
    const wait = () => { if (window.tree3dReady) { clearTimeout(fail); start(); } else if (!closed) setTimeout(wait, 50); };
    wait();
  }).catch(() => { clearTimeout(fail); close(); });
}
