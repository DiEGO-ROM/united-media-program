/* ==========================================================================
   UCMP — divisiones, carrusel 3D de cartas y contacto
   Todo se genera desde assets/js/divisions.js: sumar una división es sumar
   un registro (carta, detalle, fila de registro y canal de contacto).
   El movimiento general (carga, entradas, nombre partido) vive en motion.js.
   ========================================================================== */
(function () {
  const { org, divisions, vacancies = 0 } = window.UCMP;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const emblem = (cls = 'em') => window.ucmpEmblem({ className: cls, decorative: true });
  const pad2 = (n) => String(n).padStart(2, '0');

  const last = divisions[divisions.length - 1].no;
  $$('[data-count-divisions]').forEach((el) => (el.textContent = last));
  $$('[data-collection-range]').forEach((el) => (el.textContent = `${divisions[0].no}—${last}`));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  const items = divisions.map((d) => ({ type: 'division', id: `division-${d.id}`, no: d.no, name: d.name, d }));
  for (let i = 0; i < vacancies; i++) {
    const no = String(divisions.length + 1 + i).padStart(3, '0');
    items.push({ type: 'vacant', id: `division-${no}`, no, name: 'Pending designation' });
  }

  /* ---------- Contacto por división ---------- */
  function mailto(d, extra = {}) {
    const subject = `Project request — ${d.name}`;
    const body = extra.body || `Hello ${d.name},\n\nI'd like to request a project.\n\n`;
    return `mailto:${d.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  const hrefFor = (d) => (d.contact.email ? mailto(d) : d.contact.url || '#contact');

  /* ---------- Fichas de la portada ---------- */
  const tiles = $('[data-tiles]');
  if (tiles) {
    const t = items.slice(0, 4).map((it, i) => `<a class="tile cap" style="--i:${i}" href="#collection" data-go="${i}"><b>${it.no}</b><span>${esc(it.name)}</span></a>`);
    t.push(`<a class="tile cap" style="--i:4" href="#contact"><b>→</b><span>Request a project</span></a>`.replace('→', 'UCMP'));
    tiles.innerHTML = t.join('');
  }

  /* ==========================================================================
     Cartas: cilindro 3D horizontal
     ========================================================================== */
  const chip = (i) => `
    <svg class="cf__chip" viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="chip${i}" x1="30" y1="8" x2="30" y2="52" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset="1" stop-color="#999"/></linearGradient></defs>
      <path fill="url(#chip${i})" fill-rule="evenodd" d="M20 8h20v6a2 2 0 0 0 2 2h17v8H42a2 2 0 0 0-2 2v26H20V8Zm-2 0H8a7 7 0 0 0-6.9 6H18V8ZM1 16v28h17v-8H1v-2h17v-8H1v-2h17v-8H1Zm.1 30A7 7 0 0 0 8 52h10v-6H1.1ZM42 14V8h10a7 7 0 0 1 6.9 6H42Zm17 12H42v8h17v-8Zm0 10H42v8h17v-8Zm-7 16H42v-6h16.9a7 7 0 0 1-6.9 6Z"/></svg>`;

  function frontHTML(it, i) {
    if (it.type === 'vacant') {
      return `<div class="c3d__f cf cf--vacant">
        <div class="cf__top"><span>UCMP<br>Collectible</span><span>No. ${it.no}</span></div>
        <div class="cf__mid"><span class="cf__role">Pending designation</span></div>
        <div class="cf__bot"><span>Next division</span><span>${it.no}</span></div></div>`;
    }
    const d = it.d;
    const extra = d.id === 'argonauta' ? '<span class="cf__pill"></span>'
      : d.id === 'union-de-libros-libres' ? '<img class="cf__logo" src="assets/img/ull-logo.svg" alt="" style="filter:invert(1)">' : '';
    return `<div class="c3d__f cf cf--${d.id}" style="--cp:${d.theme.paper};--ct:${d.theme.text}">
        <div class="cf__top"><span>${emblem('em')}</span><span>No. ${d.no}</span></div>
        <div class="cf__mid">${chip(i)}${extra}
          <span class="cf__role">${esc(d.role)}</span>
          <span class="cf__name">${esc(d.shortName || d.name)}<sup>${esc(d.mark || '')}</sup></span>
        </div>
        <div class="cf__bot"><span>UCMP Collectible<br>Series 01</span><span class="cf__dots"><i></i><i></i></span></div>
        <span class="c3d__gl"></span></div>`;
  }
  function backHTML(it) {
    const d = it.d;
    const list = d && d.services ? d.services.slice(0, 4).map((s) => `<span>${esc(s.split(' — ')[0])}</span>`).join('') : '<span>Service catalog — pending assignment</span>';
    return `<div class="c3d__f cb">
        <span class="cb__seal">${emblem('em')}</span>
        <span class="cb__stripe"></span>
        ${it.type === 'division' ? `<div class="cb__list">${list}</div>` : ''}
        <div class="cb__data"><b>UCMP ${it.no} 0001 ${new Date().getFullYear()}</b><span>${esc(it.name)} · Series 01 · ${it.no}/${last}</span></div></div>`;
  }

  const deck = $('[data-deck]'), space = $('[data-deck-space]');
  const N = items.length;
  const TH = [-1.5, -0.75, 0, 0.75, 1.5];
  space.innerHTML = items.map((it, i) => `
    <div class="c3d" data-i="${i}">
      ${backHTML(it).replace('class="c3d__f cb"', `class="c3d__f cb" style="transform:translateZ(${TH[0]}px) rotateY(180deg)"`)}
      ${TH.slice(1, 4).map((z) => `<div class="c3d__s" style="transform:translateZ(${z}px)"></div>`).join('')}
      ${frontHTML(it, i).replace('class="c3d__f cf', `data-front class="c3d__f cf`)}
    </div>`).join('');
  const cards = $$('.c3d', space);
  cards.forEach((c) => { const f = $('[data-front]', c); f.style.transform = `translateZ(${TH[4]}px)`; });

  let cw = 280, ch = 392, W = innerWidth;
  function measure() {
    W = deck.clientWidth;
    const H = deck.clientHeight;
    cw = Math.round(Math.min(300, Math.max(180, W * 0.12 + 140), H * 0.5));
    ch = Math.round(cw * 1.4);
    space.style.setProperty('--cw', cw + 'px');
    space.style.setProperty('--chh', ch + 'px');
  }

  let target = 0, progress = 0, active = -1, visible = false, raf = 0;
  let hold = 0;                       // pausa del avance automático tras interactuar
  const flip = items.map(() => ({ v: 0, t: 0 }));
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { on: false, x0: 0, p0: 0, moved: 0 };
  const smooth = (t) => t * t * (3 - 2 * t);
  const mod = (n) => ((n % N) + N) % N;

  function render() {
    const D = 1350, gap = 44, peek = -60;
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    if (!drag.on) progress += (target - progress) * (reduceMotion ? 1 : 0.075);

    // paso magnético: breve pausa al frente antes de acelerar a la siguiente
    const r = Math.round(progress), diff = progress - r;
    const virt = r + (Math.sign(diff) * Math.pow(Math.abs(diff) * 2, 2.2)) / 2;

    for (let i = 0; i < N; i++) {
      const card = cards[i];
      let off = i - virt;
      while (off > N / 2) off -= N;
      while (off < -N / 2) off += N;
      const a = Math.abs(off), sg = Math.sign(off);
      let x, z, rot;
      if (a <= 1) {
        const e = smooth(a);
        x = e * (cw + gap); z = 150 + e * (40 - 150); rot = e * 132;
      } else if (a <= 2) {
        const e = smooth(a - 1), zEnd = -80, s = D / (D - zEnd);
        const xEnd = Math.max(cw + gap, (W / 2 - peek) / s - cw / 2);
        x = cw + gap + e * (xEnd - (cw + gap)); z = 40 + e * (zEnd - 40); rot = 132 + e * (175 - 132);
      } else {
        const e = smooth(Math.min(a - 2, 1)), z0 = -80, z1 = -260;
        const x0 = Math.max(cw + gap, (W / 2 - peek) / (D / (D - z0)) - cw / 2), x1 = (W / 2 + 120) / (D / (D - z1)) + cw / 2;
        x = x0 + e * (x1 - x0); z = z0 + e * (z1 - z0); rot = 175 + e * 20;
      }
      const f = flip[i];
      f.v += (f.t - f.v) * (reduceMotion ? 1 : 0.09);
      const center = Math.max(0, 1 - a);
      const tiltX = -mouse.y * 12 * center, tiltY = mouse.x * 15 * center;
      card.style.zIndex = String(Math.round(z + 400));
      card.style.transform = `translateX(${(sg * x).toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${(sg * rot + tiltY + f.v).toFixed(2)}deg) rotateZ(-3deg)`;
      card.style.setProperty('--gx', (mouse.x * center).toFixed(3));
      card.style.setProperty('--gy', (mouse.y * center).toFixed(3));
    }
    const now = mod(Math.round(progress));
    if (now !== active) setActive(now);
  }
  function loop(t) {
    if (!reduceMotion && !drag.on && visible && t > hold && !document.hidden) {
      if (!loop.next) loop.next = t + 5200;
      if (t > loop.next) { target += 1; loop.next = t + 5200; }
    } else loop.next = 0;
    render();
    raf = visible ? requestAnimationFrame(loop) : 0;
  }
  const pause = (ms = 9000) => { hold = performance.now() + ms; };
  function go(n, user = true) {
    // camino más corto alrededor del cilindro
    let d = mod(n) - mod(Math.round(target));
    if (d > N / 2) d -= N; if (d < -N / 2) d += N;
    target = Math.round(target) + d;
    if (user) pause();
    if (!raf) render();
  }

  /* ---------- Detalle de la división en turno ---------- */
  const host = $('[data-divisions]');
  const lines = (text, cls) => text.map(([c, t]) => `<span class="h l ${c}" data-r="goo" aria-hidden="true">${esc(t)}</span>`).join('');
  // Reparte un enunciado en líneas cortas escalonadas, como el resto de titulares.
  function stagger(text) {
    const words = text.split(' '), out = []; let cur = '';
    words.forEach((w) => { if ((cur + ' ' + w).trim().length > 15 && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) out.push(cur);
    const cols = ['c3', 'c3', 'c4', 'c4', 'c3', 'c4'];
    return out.map((t, i) => [cols[i % cols.length], t]);
  }
  function detailHTML(it) {
    if (it.type === 'vacant') {
      return `<article class="g dv" id="${it.id}" data-dv hidden aria-labelledby="${it.id}-n">
        <p class="cap dv__meta"><span>Division ${it.no}</span><span>Status — Open</span></p>
        <h3 class="h dv__head" id="${it.id}-n" data-r="goo">Pending<br>designation</h3>
        <div class="g dv__body hg--v"><i class="v c4" data-r="v"></i>
          <div class="dv__desc"><p class="p" data-r="goo">The collection is built to grow. Every new unit joins the institution under the same philosophy of cultural intelligence, with its own identity inside its card.</p></div>
        </div></article>`;
    }
    const d = it.d;
    const actions = [];
    if (d.contact.email) actions.push(`<a class="pill pill--l" href="${mailto(d)}">${esc(d.cta)}</a>`);
    if (d.contact.url) actions.push(`<a class="pill pill--l" href="${d.contact.url}" target="_blank" rel="noopener">${esc(d.cta)}</a>`);
    if (!actions.length) actions.push(`<span class="cap pending">Channel pending assignment</span>`);
    actions.push(`<a class="cap roll" href="#contact" data-pick="${d.id}">Contact</a>`);
    return `<article class="g dv" id="${it.id}" data-dv hidden aria-labelledby="${it.id}-n">
        <p class="cap dv__meta"><span>Division ${d.no} / ${last}</span><span>${esc(d.role)}</span><span>${esc(d.field)}</span></p>
        <h3 class="h dv__head" id="${it.id}-n" data-r="goo">${esc(d.name)}${esc(d.mark || '')}</h3>
        <p class="g hg dv__copy" aria-label="${esc(d.copy)}">${lines(stagger(d.copy))}</p>
        <div class="g dv__body hg--v"><i class="v c4" data-r="v"></i>
          <div class="dv__desc">${d.description.map((p) => `<p class="p" data-r="goo">${esc(p)}</p>`).join('')}</div>
          <div class="dv__side">
            <ol class="cap dv__steps" aria-label="Process" data-r="fade">${d.process.map((p, k) => `<li><span>${pad2(k + 1)}</span>${esc(p)}</li>`).join('')}</ol>
            <p class="cap" data-r="fade">${esc(d.manifesto)}<br>${esc(d.slogan)}</p>
            <div class="dv__actions" data-r="fade">${actions.join('')}</div>
          </div>
        </div></article>`;
  }
  host.innerHTML = items.map(detailHTML).join('');
  const details = $$('[data-dv]', host);
  const nowNo = $('[data-deck-no]'), nowName = $('[data-deck-name]');

  function setActive(n) {
    active = n;
    const it = items[n];
    nowNo.textContent = it.no; nowName.textContent = it.name + ((it.d && it.d.mark) || '');
    flip.forEach((f, i) => { if (i !== n) f.t = 0; });
    details.forEach((el, i) => {
      const on = i === n;
      if (on === !el.hidden) return;
      el.hidden = !on;
      if (on) $$('[data-r]', el).forEach((x) => x.classList.remove('in'));
    });
    window.UCMPMotion && window.UCMPMotion.refresh(details[n]);
  }

  /* ---------- Interacción del carrusel ---------- */
  addEventListener('mousemove', (e) => {
    if (reduceMotion) return;
    mouse.tx = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / (innerWidth / 2)));
    mouse.ty = Math.max(-1, Math.min(1, (e.clientY - innerHeight / 2) / (innerHeight / 2)));
  });
  document.addEventListener('mouseleave', () => { mouse.tx = 0; mouse.ty = 0; });

  deck.addEventListener('pointerdown', (e) => {
    drag.on = true; drag.x0 = e.clientX; drag.p0 = progress; drag.moved = 0; drag.el = e.target.closest('.c3d');
    deck.classList.add('is-drag'); deck.setPointerCapture(e.pointerId); pause();
  });
  deck.addEventListener('pointermove', (e) => {
    if (!drag.on) return;
    const dx = e.clientX - drag.x0;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    progress = drag.p0 - dx / (cw + 44);
  });
  const release = () => {
    if (!drag.on) return;
    drag.on = false; deck.classList.remove('is-drag');
    if (drag.moved < 6) {           // fue un clic
      const el = drag.el;
      if (el) { const i = +el.dataset.i; if (i === active) flip[i].t = flip[i].t ? 0 : 180; else go(i); }
      target = Math.round(target);
    } else target = Math.round(progress);
    pause();
  };
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { target = Math.round(target) + 1; pause(); }
    else if (e.key === 'ArrowLeft') { target = Math.round(target) - 1; pause(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip[active].t = flip[active].t ? 0 : 180; pause(); }
  });
  $('[data-deck-prev]').addEventListener('click', () => { target = Math.round(target) - 1; pause(); });
  $('[data-deck-next]').addEventListener('click', () => { target = Math.round(target) + 1; pause(); });
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) go(+g.dataset.go);
    const p = e.target.closest('[data-pick]');
    if (p) pick(p.dataset.pick);
  });

  measure(); setActive(0); render();
  addEventListener('resize', () => { measure(); render(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }), { rootMargin: '20% 0px' }).observe(deck);
  } else { visible = true; raf = requestAnimationFrame(loop); }

  /* ==========================================================================
     Registro: una fila fina por servicio de cada división
     ========================================================================== */
  const reg = $('[data-registry]');
  if (reg) {
    const groups = divisions.map((d) => {
      const rows = d.services || ['Service catalog — pending assignment'];
      const linkTxt = d.contact.email ? 'Write' : d.contact.url ? 'Visit' : '—';
      return `<div class="g tg" data-r="rows">${rows.map((s, k) => `
        <span class="tc t1${k ? ' e' : ''}">${k ? '' : d.no}</span><span class="tc t2${k ? ' e' : ''}">${k ? '' : esc(d.name) + esc(d.mark || '')}</span>
        <span class="tc t3">${esc(s)}</span><span class="tc t4">${k ? pad2(k + 1) : (linkTxt === '—' ? '01' : `<a href="${hrefFor(d)}"${d.contact.url && !d.contact.email ? ' target="_blank" rel="noopener"' : ''}>${linkTxt}</a>`)}</span>`).join('')}</div>`;
    }).join('');
    reg.insertAdjacentHTML('afterbegin', groups);
    $$('.tg', reg).forEach((g) => $$('.tc', g).forEach((c, i) => c.style.setProperty('--row', Math.floor(i / 4))));
  }

  /* ==========================================================================
     Contacto
     ========================================================================== */
  const chips = $('[data-chips]'), channels = $('[data-channels]'), form = $('[data-form]'), note = $('[data-form-note]');
  const generalOpt = org.email ? [{ id: 'ucmp', name: 'UCMP (general)', no: '000', contact: { email: org.email } }] : [];
  const options = [...generalOpt, ...divisions];
  chips.innerHTML = options.map((d, i) => `
    <label class="chip"><input type="radio" name="division" value="${d.id}" ${i === 0 ? 'checked' : ''}><span>${d.no} ${esc(d.shortName || d.name)}</span></label>`).join('');
  channels.innerHTML = divisions.map((d) => {
    const l = d.contact.email ? `<a class="roll" href="mailto:${d.contact.email}">${esc(d.contact.email)}</a>`
      : d.contact.url ? `<a class="roll" href="${d.contact.url}" target="_blank" rel="noopener">${esc(d.contact.urlLabel || d.contact.url)}</a>`
      : `<span class="pending">Channel pending assignment</span>`;
    return `<li class="cap" data-r="fade"><span class="no">${d.no} ${esc(d.name)}</span>${l}</li>`;
  }).join('');
  const circles = $('[data-circles]');
  if (circles) circles.innerHTML = divisions.map((d) => `<a href="#contact" data-pick="${d.id}" aria-label="Request a project to ${esc(d.name)}">${d.no}</a>`).join('');

  function pick(id) { const r = chips.querySelector(`input[value="${id}"]`); if (r) { r.checked = true; updateNote(); } }
  const selected = () => options.find((d) => d.id === form.elements.division.value);
  function updateNote() {
    const d = selected();
    note.classList.remove('is-alert');
    note.textContent = d.contact.email ? `Opens your mail app addressed to ${d.contact.email}.`
      : d.contact.url ? `This division takes requests on ${d.contact.urlLabel || 'its site'}.` : 'This channel is pending assignment.';
  }
  chips.addEventListener('change', updateNote);
  updateNote();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = selected();
    const name = form.elements.name.value.trim(), msg = form.elements.message.value.trim();
    if (!name || !msg) { note.classList.add('is-alert'); note.textContent = `Required — add your ${!name && !msg ? 'name and a short brief' : !name ? 'name' : 'brief'} before sending.`; (name ? form.elements.message : form.elements.name).focus(); return; }
    const company = form.elements.company.value.trim();
    const body = `Name: ${name}\n${company ? `Company: ${company}\n` : ''}\n${msg}\n`;
    if (d.contact.email) location.href = mailto(d, { body });
    else if (d.contact.url) window.open(d.contact.url, '_blank', 'noopener');
    else note.textContent = 'This channel is pending assignment. Please choose another division.';
  });
})();
