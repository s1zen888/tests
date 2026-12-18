/* ===== «Капитал Без Суеты» — слой движения =====
   Lenis (плавная прокрутка) + GSAP (ScrollTrigger, ScrambleText) + Tempus (один общий цикл кадров).
   Работает поверх script.js и ничего в нём не ломает: если библиотеки не загрузились
   или включено «уменьшение движения», сайт остаётся прежним. Идеи эффектов — из React Bits
   (ScrollVelocity, ScrollReveal, DecryptedText, CountUp, TiltedCard, ShinyText), переписаны без React. */
import Tempus from "./vendor/tempus/tempus.mjs";

const root = document.documentElement;
const gsap = window.gsap, ST = window.ScrollTrigger, Lenis = window.Lenis;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = id => document.getElementById(id);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

if (gsap && ST && Lenis && !RM) {
  try { init(); } catch (e) { root.classList.remove("km"); console.warn("motion:", e); }
}

function init() {
  gsap.registerPlugin(ST);
  if (window.ScrambleTextPlugin) gsap.registerPlugin(window.ScrambleTextPlugin);
  ST.config({ ignoreMobileResize: true });
  root.classList.add("km");

  /* ---------- 1. Один цикл кадров: Tempus ведёт Lenis, затем GSAP ---------- */
  const lenis = new Lenis({
    autoRaf: false, lerp: 0.085, smoothWheel: true, syncTouch: false, anchors: false,
    // внутри окон, меню и раскрытых блоков прокрутка остаётся обычной
    prevent: n => !!(n && n.closest && n.closest("dialog,#nav,.src-body,[data-lenis-prevent]"))
  });
  window.kbsLenis = lenis;
  gsap.ticker.remove(gsap.updateRoot);
  Tempus.add(({ time }) => lenis.raf(time), { order: -1 });
  Tempus.add(({ time }) => gsap.updateRoot(time / 1000));
  lenis.on("scroll", ST.update);

  // script.js прокручивает к разделам через эту функцию, если она есть
  const ease = t => 1 - Math.pow(1 - t, 4);
  window.kbsScrollTo = (y, smooth) => lenis.scrollTo(y, smooth ? { duration: 1.3, easing: ease, force: true } : { immediate: true, force: true });

  // Пока открыта заставка или окно урока — страница стоит на месте
  const dlg = $("dlg");
  let stopped = null;
  const sync = () => {
    const s = root.classList.contains("intro") || !!(dlg && dlg.open);
    if (s === stopped) return;
    stopped = s; s ? lenis.stop() : lenis.start();
  };
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });
  if (dlg) new MutationObserver(sync).observe(dlg, { attributes: true, attributeFilter: ["open"] });
  sync();

  // Когда меняется высота страницы (уроки, вкладки, отзывы) — пересчитываем точки срабатывания
  let rT = 0;
  new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(() => ST.refresh(), 180); }).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());

  const introDone = new Promise(r => {
    if (!root.classList.contains("intro")) r();
    else addEventListener("kbs:intro-done", () => r(), { once: true });
  });

  header(lenis);
  hero(introDone);
  marquee(lenis);
  sections();
  wordmark();
  if (FINE) { tilt(); cursor(); }
  grain();
}

/* ---------- 2. Шапка прячется при прокрутке вниз и возвращается при прокрутке вверх ---------- */
function header(lenis) {
  const hdr = $("hdr"), bar = hdr && hdr.querySelector(".bar");
  if (!hdr) return;
  let hid = false;
  const set = h => { if (h !== hid) { hid = h; hdr.classList.toggle("k-hide", h); } };
  lenis.on("scroll", ({ scroll, direction }) => {
    if (scroll < innerHeight * 0.7 || direction < 0 || (bar && bar.classList.contains("open")) || hdr.contains(document.activeElement)) set(false);
    else if (direction > 0) set(true);
  });
  hdr.addEventListener("focusin", () => set(false));
}

/* ---------- 3. Первый экран: цифры «считаются», при прокрутке текст уходит вверх, дерево — вглубь ---------- */
function hero(introDone) {
  const home = $("home"), copy = home && home.querySelector(".hero-copy"), stage = $("heroStage");
  if (!home) return;
  introDone.then(() => {
    // CountUp: 4 · 8 · 3
    $$(".hero-stats dt", home).forEach((dt, i) => {
      const n = parseInt(dt.textContent, 10);
      if (!Number.isFinite(n) || dt.hasAttribute("data-i18n")) return;
      const o = { v: 0 };
      dt.textContent = "0";
      gsap.to(o, { v: n, duration: 1.6, delay: 0.7 + i * 0.12, ease: "power3.out", onUpdate: () => { dt.textContent = String(Math.round(o.v)); } });
    });
    if (copy) {
      gsap.timeline({ scrollTrigger: { trigger: home, start: "top top", end: "bottom 15%", scrub: 0.6 } })
        .fromTo(copy, { "--k-y": "0px", "--k-o": 1, "--k-b": "0px" }, { "--k-y": "-140px", "--k-o": 0, "--k-b": "8px", ease: "none" }, 0);
    }
    if (stage) {
      gsap.fromTo(stage, { "--k-s": 1, "--k-so": 1 }, { "--k-s": 0.84, "--k-so": 0.25, ease: "none",
        scrollTrigger: { trigger: home, start: "top top", end: "bottom top", scrub: 0.6 } });
    }
  });
}

/* ---------- 4. Бегущие строки, которые ускоряются и наклоняются от скорости прокрутки (React Bits · ScrollVelocity) ---------- */
function marquee(lenis) {
  const box = document.querySelector(".k-marq");
  if (!box) return;
  const rows = $$(".k-row", box).map(row => {
    const track = row.querySelector(".k-track"), item = track.querySelector(".k-item");
    for (let i = 0; i < 3; i++) track.appendChild(item.cloneNode(true));
    const r = { row, track, item, w: item.offsetWidth || 1, x: 0, dir: +row.dataset.dir || 1 };
    new ResizeObserver(() => { r.w = item.offsetWidth || 1; }).observe(item);
    return r;
  });
  let visible = false, skew = 0, boost = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: "120px 0px" }).observe(box);
  Tempus.add(({ deltaTime }) => {
    if (!visible) return;
    const dt = Math.min(deltaTime || 16, 50) / 1000;
    const v = lenis.velocity || 0;
    boost += (clamp(Math.abs(v) * 0.9, 0, 14) - boost) * 0.08;
    skew += (clamp(-v * 0.45, -10, 10) - skew) * 0.1;
    rows.forEach(r => {
      const sp = (60 + boost * 60) * (v < 0 ? -1 : 1);
      r.x -= sp * r.dir * dt;
      r.x = ((r.x % r.w) + r.w) % r.w;
      r.track.style.transform = `translate3d(${-r.x}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    });
  });
}

/* ---------- 5. Разделы: подзаголовки «расшифровываются», крупные номера плывут, текст проявляется словами ---------- */
const CHARS = "0123456789%+$";
function sections() {
  // DecryptedText: надпись над заголовком раздела собирается из цифр и знаков
  $$(".view:not(#home) .sec-head .eyebrow span[data-i18n]").forEach(el => {
    ST.create({ trigger: el, start: "top 92%", once: true, onEnter: () => {
      if (!window.ScrambleTextPlugin) return;
      const text = el.textContent;
      gsap.to(el, { duration: 1.1, delay: 0.1, ease: "none", scrambleText: { text, chars: CHARS, speed: 0.55, revealDelay: 0.25 } });
    } });
  });

  // Крупные номера разделов «01…06» плывут медленнее страницы
  $$(".sec-num").forEach(n => {
    gsap.fromTo(n, { "--k-ny": "60px" }, { "--k-ny": "-70px", ease: "none",
      scrollTrigger: { trigger: n.closest(".view") || n, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // Главные блоки разделов «вырастают» навстречу
  $$(".calc-grid, #qbox, .team-art").forEach(el => {
    gsap.fromTo(el, { "--k-cs": 0.93, "--k-cy": "50px" }, { "--k-cs": 1, "--k-cy": "0px", ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "top 50%", scrub: 0.5 } });
  });

  // ScrollReveal: вводный текст раздела проявляется слово за словом по мере прокрутки
  $$(".view:not(#home) .sec-head .lead[data-i18n]").forEach(lead => {
    let st = null, busy = false;
    const build = () => {
      if (st) { st.kill(); st = null; }
      const text = lead.textContent;
      if (!text.trim()) return;
      busy = true;
      lead.textContent = "";
      const ws = text.split(/(\s+)/).map(w => {
        if (/^\s+$/.test(w) || !w) return document.createTextNode(w);
        const s = document.createElement("span"); s.className = "k-w"; s.textContent = w; return s;
      });
      ws.forEach(n => lead.appendChild(n));
      busy = false;
      const spans = $$(".k-w", lead);
      st = gsap.fromTo(spans, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.06,
        scrollTrigger: { trigger: lead, start: "top 88%", end: "top 52%", scrub: true } }).scrollTrigger;
    };
    // язык сменился → script.js заменил текст → разбиваем заново
    new MutationObserver(() => { if (!busy && !lead.querySelector(".k-w")) build(); }).observe(lead, { childList: true });
    build();
  });
}

/* ---------- 6. Огромное название внизу страницы заполняется цветом при прокрутке ---------- */
function wordmark() {
  const box = document.querySelector(".k-mark"), t = box && box.querySelector(".k-mark-t");
  if (!t) return;
  const fit = () => {
    t.style.fontSize = "100px";
    const cs = getComputedStyle(box), w = t.scrollWidth || 1;
    const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    t.style.fontSize = clamp(100 * avail / w, 14, 260).toFixed(1) + "px";
  };
  fit();
  new ResizeObserver(fit).observe(box);
  new MutationObserver(fit).observe(t, { childList: true, characterData: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  gsap.fromTo(box, { "--k-f": "0%", "--k-my": "60px", "--k-sk": 1 }, { "--k-f": "100%", "--k-my": "0px", "--k-sk": 0, ease: "none",
    scrollTrigger: { trigger: box, start: "top bottom", end: "max", scrub: 0.6 } });
}

/* ---------- 7. Карточки наклоняются за курсором (React Bits · TiltedCard) ---------- */
function tilt() {
  const SEL = ".principle,.lesson,.member-card,.gl-card,.scn > *";
  const S = new WeakMap();
  let cur = null;
  const set = (el, x, y) => {
    let s = S.get(el);
    if (!s) { s = { x: 0, y: 0 }; S.set(el, s); }
    gsap.to(s, { x: x * 9, y: y * 9, duration: 0.7, ease: "power3.out", overwrite: true, onUpdate: () => {
      const a = Math.hypot(s.x, s.y);
      el.style.rotate = a < 0.05 ? "" : `${(-s.y).toFixed(3)} ${s.x.toFixed(3)} 0 ${a.toFixed(2)}deg`;
    } });
  };
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const c = e.target.closest ? e.target.closest(SEL) : null;
    if (c !== cur) { if (cur) set(cur, 0, 0); cur = c; }
    if (!c) return;
    const r = c.getBoundingClientRect();
    set(c, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (cur) { set(cur, 0, 0); cur = null; } });
}

/* ---------- 8. Мягкий кружок-курсор, который растёт над кнопками ---------- */
function cursor() {
  const c = document.createElement("div");
  c.className = "k-cur"; c.setAttribute("aria-hidden", "true");
  c.innerHTML = "<i></i>";
  document.body.appendChild(c);
  const xTo = gsap.quickTo(c, "x", { duration: 0.45, ease: "power3" }), yTo = gsap.quickTo(c, "y", { duration: 0.45, ease: "power3" });
  const HOT = "a,button,summary,label,select,[role=button],[role=tab],[role=radio],input[type=range],input[type=radio],input[type=checkbox],.lesson,.gl-card";
  const TXT = "input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,[contenteditable]";
  let shown = false;
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (!shown) { shown = true; gsap.set(c, { x: e.clientX, y: e.clientY }); c.classList.add("on"); }
    xTo(e.clientX); yTo(e.clientY);
    const t = e.target;
    c.classList.toggle("hot", !!(t.closest && t.closest(HOT)));
    c.classList.toggle("txt", !!(t.closest && t.closest(TXT)));
  }, { passive: true });
  document.addEventListener("pointerdown", () => c.classList.add("down"), { passive: true });
  document.addEventListener("pointerup", () => c.classList.remove("down"), { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { c.classList.remove("on"); shown = false; });
}

/* ---------- 9. Лёгкое плёночное зерно поверх фона ---------- */
function grain() {
  const g = document.createElement("div");
  g.className = "k-grain"; g.setAttribute("aria-hidden", "true");
  document.body.appendChild(g);
}
