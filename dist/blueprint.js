/* Режим «Под капотом» (Blueprint) для tree.html.
   Подгружается динамическим import() при первом включении (Shift+G или кнопка в подвале).
   Пока панель закрыта, модуль ничего не делает: ни таймеров, ни слушателей, ни узлов в DOM.
   Все строки — из словаря tree.js через ctx.t(key). */

const MODES = ['engraving', 'wireframe', 'heatmap'];
const MODE_KEY = { engraving: 'bp_eng', wireframe: 'bp_wire', heatmap: 'bp_heat' };
const TICK_MS = 200;            // панель обновляется 5 раз в секунду
const FPS_WINDOW = 5;           // скользящее среднее по 5 замерам (~1 с)

export function create(ctx) {
  const doc = document, root = doc.documentElement;
  let open = false, timer = 0, opener = null, mode = 'engraving';
  // замеры FPS: кольцевой буфер фиксированного размера, без аллокаций в тике
  const fpsBuf = new Float64Array(FPS_WINDOW);
  let fpsN = 0, fpsI = 0, lastFrames = -1, lastT = 0;
  const info = {};               // один объект, tree3d.debugInfo заполняет его на каждом тике

  /* ---------- разметка ---------- */
  const el = (tag, cls, attrs) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  const rulerTop = el('div', 'bp-rule bp-rule-x', { 'aria-hidden': 'true' });
  const rulerLeft = el('div', 'bp-rule bp-rule-y', { 'aria-hidden': 'true' });
  const frameBox = el('div', 'bp-frame', { 'aria-hidden': 'true' });
  const frameLbl = el('span', 'bp-frame-l');
  frameBox.append(frameLbl);

  const sheet = el('section', 'sheet', { role: 'region', 'aria-labelledby': 'bpTitle', id: 'bpSheet' });
  const head = el('div', 'sh-head');
  const title = el('h2', 'sh-title', { id: 'bpTitle' });
  const closeBtn = el('button', 'sh-x', { type: 'button' });
  closeBtn.textContent = '×';
  head.append(title, closeBtn);

  const modeLbl = el('p', 'sh-k', { id: 'bpModeL' });
  const modeGroup = el('div', 'sh-modes', { role: 'radiogroup', 'aria-labelledby': 'bpModeL' });
  const modeBtns = MODES.map(m => { const b = el('button', 'sh-mode', { type: 'button', role: 'radio', 'data-m': m }); modeGroup.append(b); return b; });
  const status = el('p', 'sh-status', { role: 'status', 'aria-live': 'polite' });
  const legend = el('div', 'sh-legend', { hidden: '' });
  const legBar = el('span', 'sh-legbar', { 'aria-hidden': 'true' });
  const legLo = el('span', 'sh-leglo'), legHi = el('span', 'sh-leghi');
  legend.append(legBar, legLo, legHi);

  const dl = el('dl', 'sh-dl');
  const row = key => { const dt = el('dt'), dd = el('dd'); dt.dataset.k = key; dl.append(dt, dd); return dd; };
  const vFps = row('bp_fps'), vBuf = row('bp_buf'), vInst = row('bp_inst'), vState = row('bp_state'), vOrbit = row('bp_orbit'), vPrm = row('bp_prm');

  const fHead = el('p', 'sh-k'), fGen = el('p', 'sh-formula'), fNow = el('p', 'sh-formula sh-now');
  const aHead = el('p', 'sh-k'), aText = el('p', 'sh-arch');
  sheet.append(head, modeLbl, modeGroup, status, legend, dl, fHead, fGen, fNow, aHead, aText);

  /* ---------- подписи (и при смене языка) ---------- */
  function relabel() {
    const t = ctx.t;
    title.textContent = t('bp_title');
    closeBtn.setAttribute('aria-label', t('bp_close'));
    modeLbl.textContent = t('bp_mode');
    modeBtns.forEach(b => { b.textContent = t(MODE_KEY[b.dataset.m]); });
    legLo.textContent = t('bp_heat_lo'); legHi.textContent = t('bp_heat_hi');
    dl.querySelectorAll('dt').forEach(dt => { dt.textContent = t(dt.dataset.k); });
    fHead.textContent = t('bp_formula');
    fGen.textContent = 'FV = S·(1+i)ⁿ + M·((1+i)ⁿ − 1) / i';
    aHead.textContent = t('bp_arch');
    aText.textContent = t('bp_arch_t');
    if (open) tick();
  }

  /* ---------- режимы рендера ---------- */
  function paintModes() {
    modeBtns.forEach(b => { const on = b.dataset.m === mode; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.toggle('on', on); });
    legend.hidden = mode !== 'heatmap';
  }
  function setMode(m) {
    const t3 = window.tree3d;
    if (!t3 || typeof t3.setDebugMode !== 'function') { status.textContent = ctx.t(window.tree3dReady === false || document.getElementById('sceneBox')?.classList.contains('nogl') ? 'bp_nogl' : 'bp_wait'); return; }
    const err = t3.setDebugMode(m);
    if (err === 'not-ready') { status.textContent = ctx.t('bp_wait'); return; }
    if (err) { mode = 'engraving'; status.textContent = ctx.t('bp_err'); }
    else { mode = m; status.textContent = ''; }
    paintModes();
  }
  modeGroup.addEventListener('click', e => { const b = e.target.closest('.sh-mode'); if (b) setMode(b.dataset.m); });
  modeGroup.addEventListener('keydown', e => {
    const i = MODES.indexOf(mode);
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % MODES.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i + MODES.length - 1) % MODES.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = MODES.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setMode(MODES[n]);
    modeBtns[MODES.indexOf(mode)].focus();
  });
  closeBtn.addEventListener('click', () => close());

  /* ---------- линейки ---------- */
  function buildRulers() {
    const w = innerWidth, h = innerHeight;
    let x = '', y = '';
    for (let p = 100; p < w; p += 100) x += `<i style="left:${p}px">${p}</i>`;
    for (let p = 100; p < h; p += 100) y += `<i style="top:${p}px">${p}</i>`;
    rulerTop.innerHTML = x; rulerLeft.innerHTML = y;
  }
  let rzT = 0;
  const onResize = () => { clearTimeout(rzT); rzT = setTimeout(buildRulers, 120); };

  /* ---------- диагностика ---------- */
  const fmt = (v, d) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(ctx.loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
  function tick() {
    const t3 = window.tree3d, now = performance.now();
    const box = doc.getElementById('gl');
    if (box) {
      const r = box.getBoundingClientRect();
      frameBox.style.transform = `translate(${Math.round(r.left)}px,${Math.round(r.top)}px)`;
      frameBox.style.width = Math.round(r.width) + 'px';
      frameBox.style.height = Math.round(r.height) + 'px';
    }
    if (!t3 || typeof t3.debugInfo !== 'function') {
      vFps.textContent = vBuf.textContent = vInst.textContent = vState.textContent = vOrbit.textContent = vPrm.textContent = '—';
    } else {
      t3.debugInfo(info);
      if (lastFrames >= 0 && now > lastT) {
        fpsBuf[fpsI] = (info.frames - lastFrames) * 1000 / (now - lastT);
        fpsI = (fpsI + 1) % FPS_WINDOW; if (fpsN < FPS_WINDOW) fpsN++;
      }
      lastFrames = info.frames; lastT = now;
      let sum = 0; for (let i = 0; i < fpsN; i++) sum += fpsBuf[i];
      const fps = fpsN ? sum / fpsN : 0;
      vFps.textContent = fpsN ? fmt(fps, 0) + (fps < 0.5 ? ' · ' + ctx.t('bp_idle') : '') : '…';
      vBuf.textContent = `${info.w} × ${info.h} · DPR ${fmt(info.dpr, 2)} · ${info.quality}`;
      vInst.textContent = ctx.t('bp_inst_v')(info.nSeg, info.nLeaf, info.nFruit);
      vState.textContent = `progress ${fmt(info.progress, 3)} · grow ${fmt(info.grow, 3)} · uTime ${fmt(info.time, 1)}${info.reduce ? ' · reduced motion' : ''}`;
      vOrbit.textContent = `az ${fmt(info.az, 2)} · el ${fmt(info.el, 2)} · zoom ${fmt(info.zoom, 2)}`;
      vPrm.textContent = `thick ${fmt(info.thick, 2)} · leaves ${fmt(info.leaves, 2)} · crown ${fmt(info.crown, 2)} · fruits ${fmt(info.fruits, 2)} · glow ${fmt(info.glow, 2)}`;
      if (info.mode !== mode) { mode = info.mode; paintModes(); }
    }
    const c = ctx.calc();
    fNow.textContent = `S = ${c.S} · M = ${c.M} · i = ${c.r}% / 12 · n = ${c.n} → FV = ${c.fv}`;
  }

  /* ---------- открыть / закрыть ---------- */
  const onKey = e => { if (e.key === 'Escape' && open) { e.preventDefault(); close(); } };

  function show() {
    if (open) return;
    open = true;
    opener = doc.activeElement;
    root.classList.add('blueprint');
    buildRulers();
    relabel();
    doc.body.append(rulerTop, rulerLeft, frameBox, sheet);
    mode = window.tree3d && window.tree3d.debugMode || 'engraving';
    status.textContent = '';
    paintModes();
    fpsN = 0; fpsI = 0; lastFrames = -1;
    tick();
    timer = setInterval(tick, TICK_MS);
    addEventListener('resize', onResize);
    doc.addEventListener('keydown', onKey);
    ctx.onState(true);
    modeBtns[MODES.indexOf(mode)].focus();
  }
  function close() {
    if (!open) return;
    open = false;
    clearInterval(timer); timer = 0;
    clearTimeout(rzT);
    removeEventListener('resize', onResize);
    doc.removeEventListener('keydown', onKey);
    if (window.tree3d && typeof window.tree3d.setDebugMode === 'function' && window.tree3d.debugMode !== 'engraving') window.tree3d.setDebugMode('engraving');
    mode = 'engraving';
    const hadFocus = sheet.contains(doc.activeElement);
    rulerTop.remove(); rulerLeft.remove(); frameBox.remove(); sheet.remove();
    root.classList.remove('blueprint');
    ctx.onState(false);
    if (hadFocus) {
      const back = opener && opener.isConnected && opener !== doc.body ? opener : ctx.button;
      if (back) back.focus();
    }
    opener = null;
  }

  return {
    toggle() { if (open) close(); else show(); },
    close, relabel,
    get open() { return open; }
  };
}
