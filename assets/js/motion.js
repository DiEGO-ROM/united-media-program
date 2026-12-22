/* ==========================================================================
   UCMP — movimiento
   - Carga: porcentaje gigante abajo a la izquierda; el emblema se arma.
   - Entradas por atributo data-r: goo (el texto cuaja como tinta), fade,
     v / h (filetes que se dibujan), mask (imágenes), rows (tablas), build.
     Son reversibles: se repiten al bajar y al subir.
   - data-sp: progreso de scroll del elemento (variable --sp).
   - Nombre partido en las esquinas que se une al llegar al pie.
   - Menú, inversión de color, transición entre secciones, reloj.
   ========================================================================== */
(function () {
  const root = document.documentElement, body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- Goo: el texto aparece desenfocado y cuaja ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<defs></defs>';
  body.appendChild(defs);
  let gid = 0;
  function goo(el, delay = 0) {
    if (reduce) { el.classList.add('in'); return; }
    const id = 'goo' + (++gid);
    const f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('x', '-20%'); f.setAttribute('y', '-40%'); f.setAttribute('width', '140%'); f.setAttribute('height', '180%');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="0" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9"/>';
    defs.firstChild.appendChild(f);
    const blur = f.firstChild;
    const size = parseFloat(getComputedStyle(el).fontSize) || 14;
    const max = Math.max(2.2, Math.min(18, size * 0.2));
    const dur = 900 + size * 4;
    el._goo = id;
    setTimeout(() => {
      if (el._goo !== id) { f.remove(); return; }
      el.style.filter = `url(#${id})`;
      el.classList.add('in');
      const t0 = performance.now();
      (function step(t) {
        const p = clamp((t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        blur.setAttribute('stdDeviation', (max * (1 - e)).toFixed(2));
        if (p < 1 && el._goo === id) requestAnimationFrame(step);
        else { if (el._goo === id) el.style.filter = ''; f.remove(); }
      })(t0);
    }, delay);
  }

  /* ---------- Entradas ---------- */
  let lastY = scrollY, dir = 1;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    let k = 0;
    entries.forEach((e) => {
      const el = e.target, type = el.dataset.r;
      if (e.isIntersecting) {
        if (el.classList.contains('in') || !body.classList.contains('is-ready')) return;
        el.style.setProperty('--dir', dir);
        if (type === 'goo') goo(el, (k++) * 70);
        else if (type === 'build') { el.classList.add('in', 'go'); }
        else el.classList.add('in');
      } else if (body.classList.contains('is-ready') && type !== 'build') {
        el._goo = 0; el.style.filter = '';
        el.classList.remove('in');
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' }) : null;
  function observe(scope = document) {
    $$('[data-r]', scope).forEach((el) => { if (io) io.observe(el); else el.classList.add('in', 'go'); });
  }
  // Tras la carga, lo que ya está en pantalla entra
  function kick() {
    if (!io) return;
    $$('[data-r]').forEach((el) => { io.unobserve(el); io.observe(el); });
  }
  /* ---------- Letras que ruedan en enlaces ---------- */
  function rolls(scope = document) {
    $$('.roll', scope).forEach((el) => {
      if (el.dataset.rolled || el.children.length) return;
      el.dataset.rolled = 1;
      const text = el.textContent;
      const chars = [...text].map((c, i) => `<span class="ch" style="--i:${i}">${c === ' ' ? '&nbsp;' : c.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))}</span>`).join('');
      el.setAttribute('aria-label', text);
      el.innerHTML = `<span class="ro" aria-hidden="true"><span class="ro__a">${chars}</span><span class="ro__b">${chars}</span></span>`;
    });
  }

  /* ---------- Scroll: --sp por elemento, nombre partido ---------- */
  const sps = $$('[data-sp]');
  const mark = $('[data-mark]'), mL = mark && $('.mark__l', mark), mR = mark && $('.mark__r', mark);
  let ticking = false;
  function onScroll() {
    const y = scrollY, ih = innerHeight;
    if (Math.abs(y - lastY) > 2) { dir = y > lastY ? 1 : -1; lastY = y; }
    sps.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > ih + 200) return;
      const p = el.closest('.intro') ? clamp(y / (ih * 0.9)) : clamp((ih - r.top) / (ih + r.height));
      el.style.setProperty('--sp', p.toFixed(4));
    });
    if (mark) {
      // en el último tramo las dos mitades viajan al centro y se unen
      const max = root.scrollHeight - ih, K = Math.min(ih * 0.7, 620);
      const p = reduce ? (y >= max - 4 ? 1 : 0) : clamp((y - (max - K)) / K);
      const e = p * p * (3 - 2 * p);
      const W = mark.clientWidth, wl = mL.offsetWidth, wr = mR.offsetWidth;
      const tl = W / 2 - wl + wl * 0.03, tr = -(W / 2 - wr);
      mL.style.transform = `translateX(${(tl * e).toFixed(1)}px)`;
      mR.style.transform = `translateX(${(tr * e).toFixed(1)}px)`;
      mark.classList.toggle('is-joined', p > 0.96);
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- Reloj del cierre ---------- */
  const ch = $('[data-clock-h]'), cm = $('[data-clock-m]');
  if (ch && cm) {
    const tick = () => { const d = new Date(); ch.textContent = String(d.getHours()).padStart(2, '0'); cm.textContent = String(d.getMinutes()).padStart(2, '0'); };
    tick(); setInterval(tick, 5000);
  }

  /* ---------- Inversión de color ---------- */
  const tt = $('[data-theme-toggle]');
  if (tt) tt.addEventListener('click', () => {
    const dark = root.dataset.theme === 'dark';
    if (dark) delete root.dataset.theme; else root.dataset.theme = 'dark';
    tt.setAttribute('aria-pressed', String(!dark));
  });

  /* ---------- Menú ---------- */
  const menu = $('[data-menu]'), openBtn = $('[data-menu-open]'), closeBtn = $('[data-menu-close]');
  function setMenu(open) {
    if (open) { menu.hidden = false; void menu.offsetWidth; menu.classList.add('is-open'); closeBtn.focus(); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 720); openBtn.focus(); }
    openBtn.setAttribute('aria-expanded', String(open));
    body.style.overflow = open ? 'hidden' : '';
  }
  openBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------- Transición entre secciones ---------- */
  const wipe = $('[data-wipe]'), wName = $('[data-wipe-name]'), wNo = $('[data-wipe-no]');
  let busy = false;
  function goTo(hash) {
    const dest = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!dest) return false;
    const jump = () => { const y = dest.id === 'top' ? 0 : dest.getBoundingClientRect().top + scrollY; scrollTo(0, y); history.replaceState(null, '', hash); };
    if (reduce || !wipe) { jump(); return true; }
    if (busy) return true;
    busy = true;
    const sec = dest.closest('[data-title]') || dest;
    wName.textContent = sec.dataset.title || 'UCMP'; wNo.textContent = sec.dataset.no || '00';
    wipe.classList.remove('is-out'); wipe.classList.add('is-in');
    setTimeout(() => {
      if (menu.classList.contains('is-open')) { menu.classList.remove('is-open'); menu.hidden = true; body.style.overflow = ''; openBtn.setAttribute('aria-expanded', 'false'); }
      jump();
      setTimeout(() => {
        wipe.classList.remove('is-in'); wipe.classList.add('is-out');
        setTimeout(() => { wipe.classList.remove('is-out'); busy = false; }, 680);
      }, 420);
    }, 760);
    return true;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    if (goTo(a.getAttribute('href'))) e.preventDefault();
  });

  /* ---------- Carga ---------- */
  const pre = $('[data-pre]'), count = $('[data-pre-count]');
  function ready() {
    body.classList.add('is-ready');
    if (pre) { pre.classList.add('is-out'); setTimeout(() => pre.remove(), 1200); }
    const hero = $('[data-hero-emblem]');
    if (hero) { requestAnimationFrame(() => hero.classList.add('go')); setTimeout(() => hero.classList.add('live'), 2600); }
    kick(); onScroll();
  }
  function boot() {
    rolls(); observe(); onScroll();
    const texts = $$('[data-pre-text]'), line = $('[data-pre-line]'), em = $('[data-pre-emblem]');
    if (reduce || !pre) { texts.forEach((t) => t.classList.add('in')); line && line.classList.add('in'); em && em.classList.add('go'); ready(); return; }
    texts.forEach((t, i) => setTimeout(() => t.classList.add('in'), 150 + i * 220));
    line && setTimeout(() => line.classList.add('in'), 250);
    em && setTimeout(() => em.classList.add('go'), 500);
    const t0 = performance.now(), dur = 2300;
    (function step(t) {
      const p = clamp((t - t0) / dur);
      // avanza a saltos, como una carga real
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      count.textContent = Math.round(e * 100);
      if (p < 1) requestAnimationFrame(step); else setTimeout(ready, 380);
    })(t0);
  }

  window.UCMPMotion = { goTo, refresh(scope) { rolls(scope || document); observe(scope || document); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
