/* =========================================================
   Ruch: kolory tła wg aplikacji, pojawianie się przy przewijaniu,
   litery nagłówka, dekodowanie 0/1 w tytułach, pasek postępu,
   konfetti 0/1 przy pobieraniu.
   Przy „ogranicz ruch” zostają tylko kolory tła (bez animacji).
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const view = document.getElementById('view');
  const nav = document.getElementById('nav');
  if (!view) return;
  if (!reduce) root.classList.add('motion-ok');

  /* ---------- Kolory atmosfery: aktywna aplikacja ---------- */
  let lastAccent = '';
  function syncAccent() {
    const src = view.querySelector('.spot__slide.is-active, .detail');
    let a1 = '', a2 = '';
    if (src) {
      a1 = src.style.getPropertyValue('--a1').trim();
      a2 = src.style.getPropertyValue('--a2').trim();
    }
    if (!a1) { a1 = '#d4af37'; a2 = '#7a5a1c'; }
    const key = a1 + a2;
    if (key === lastAccent) return;
    lastAccent = key;
    root.style.setProperty('--pa1', a1);
    root.style.setProperty('--pa2', a2 || a1);
  }

  /* ---------- Pasek postępu i stan nawigacji ---------- */
  const prog = document.createElement('div');
  prog.className = 'scroll-prog';
  prog.setAttribute('aria-hidden', 'true');
  document.body.append(prog);
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = root.scrollHeight - window.innerHeight;
      prog.style.setProperty('--sp', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
      if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------- Litery nagłówka ---------- */
  function splitLetters(el) {
    if (!el || el.dataset.split) return;
    const text = el.textContent;
    el.dataset.split = '1';
    el.setAttribute('aria-label', text);
    el.innerHTML = Array.from(text).map((c, i) =>
      `<span class="ch" aria-hidden="true" style="--i:${i}">${c === ' ' ? ' ' : c.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))}</span>`).join('');
  }

  /* ---------- Dekodowanie 0/1 ---------- */
  const decodeTimers = new WeakMap();
  function decode(el) {
    if (!el || reduce) return;
    const finalText = el.dataset.text || el.textContent;
    el.dataset.text = finalText;
    cancelAnimationFrame(decodeTimers.get(el));
    el.setAttribute('aria-label', finalText);
    el.classList.add('decoding');
    const chars = Array.from(finalText);
    const start = performance.now();
    const dur = 420 + chars.length * 38;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const done = Math.floor(p * chars.length);
      let html = '';
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (i < done || c === ' ') html += c.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
        else html += `<span class="dc">${Math.random() > 0.5 ? '1' : '0'}</span>`;
      }
      el.innerHTML = html;
      if (p < 1) decodeTimers.set(el, requestAnimationFrame(step));
      else { el.textContent = finalText; el.classList.remove('decoding'); el.removeAttribute('aria-label'); }
    };
    decodeTimers.set(el, requestAnimationFrame(step));
  }

  /* ---------- Pojawianie się przy przewijaniu ---------- */
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;

  const GROUPS = [
    '.catalog > .sec-title', '.tiles > .tile',
    '.actionbar', '.os-note', '.detail__main > .panel', '.detail__main .sec-title', '.feats > .feat',
    '.detail__side > .panel', '.distribution', '.more > .sec-title', '.minis > .mini',
  ];
  function setupReveal() {
    if (!io) return;
    for (const selector of GROUPS) {
      view.querySelectorAll(selector).forEach((el) => {
        if (el.classList.contains('reveal')) return;
        const idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', `${Math.min(idx, 6) * 70}ms`);
        el.classList.add('reveal');
        io.observe(el);
      });
    }
  }

  /* ---------- Po każdym przerysowaniu widoku ---------- */
  let lastSlide = null;
  function afterRender() {
    syncAccent();
    if (reduce) return;
    splitLetters(view.querySelector('.home__head h1'));
    marquee();
    setupReveal();
    const banner = view.querySelector('.banner h1');
    if (banner && !banner.dataset.text) decode(banner);
    const slide = view.querySelector('.spot__slide.is-active');
    if (slide && slide !== lastSlide) {
      lastSlide = slide;
      decode(slide.querySelector('h2'));
    }
    document.querySelectorAll('.sidebar__list > .side-item').forEach((el, i) => el.style.setProperty('--i', i));
    document.querySelectorAll('.modal__steps li').forEach((el, i) => el.style.setProperty('--i', i));
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; afterRender(); });
  };
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'childList' && m.target === view) { lastSlide = null; schedule(); return; }
      if (m.type === 'attributes' && m.target.classList && m.target.classList.contains('spot__slide')) { schedule(); return; }
    }
  }).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  const dlg = document.getElementById('mdSteps');
  if (dlg) new MutationObserver(schedule).observe(dlg, { childList: true });
  const side = document.getElementById('sideList');
  if (side) new MutationObserver(schedule).observe(side, { childList: true });

  afterRender();
  onScroll();
  window.addEventListener('beforeprint', () => view.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in')));

  /* ---------- Pasek z funkcjami aplikacji (marquee) ---------- */
  function marquee() {
    const spot = view.querySelector('.spot');
    if (!spot || view.querySelector('.marquee') || !Array.isArray(window.APPS)) return;
    const lang = root.lang === 'en' ? 'en' : 'pl';
    const words = [];
    window.APPS.forEach((a) => (a.features || []).forEach((f) => {
      const w = f.title && (f.title[lang] || f.title.pl);
      if (w && !words.includes(w)) words.push(w);
    }));
    if (!words.length) return;
    const esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const row = words.map((w, i) => `<span class="marquee__w${i % 2 ? ' is-out' : ''}">${esc(w)}</span><svg class="marquee__s" viewBox="0 0 24 24"><use href="#i-sparkle"/></svg>`).join('');
    const el = document.createElement('div');
    el.className = 'marquee';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="marquee__track"><div class="marquee__row">${row}</div><div class="marquee__row">${row}</div></div>`;
    spot.after(el);
  }

  /* Prędkość przewijania pochyla pasek */
  if (!reduce) {
    let lastY = window.scrollY, skew = 0, raf = 0;
    const tick = () => {
      const y = window.scrollY;
      const v = y - lastY; lastY = y;
      skew += (Math.max(-14, Math.min(14, v * 0.35)) - skew) * 0.15;
      const m = view.querySelector('.marquee');
      if (m) m.style.setProperty('--skew', skew.toFixed(2) + 'deg');
      raf = Math.abs(skew) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  }

  /* ---------- Litery „Biblioteka” podskakują przy kursorze ---------- */
  const fineP = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce && fineP) {
    view.addEventListener('pointermove', (e) => {
      const h = e.target.closest && e.target.closest('.home__head h1');
      if (!h) return;
      h.querySelectorAll('.ch').forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        c.style.setProperty('--lift', Math.max(0, 1 - d / 90).toFixed(3));
      });
    }, { passive: true });
    view.addEventListener('pointerout', (e) => {
      const h = e.target.closest && e.target.closest('.home__head h1');
      if (h && !h.contains(e.relatedTarget)) h.querySelectorAll('.ch').forEach((c) => c.style.setProperty('--lift', 0));
    });
  }

  /* ---------- Magnetyczne przyciski ---------- */
  if (!reduce && fineP) {
    let mg = null;
    document.addEventListener('pointermove', (e) => {
      const b = e.target.closest && e.target.closest('.spot__actions .btn, .tile__dl, .icon-btn, .modal__x, .sticky-dl .btn');
      if (mg && mg !== b) { mg.style.translate = ''; mg = null; }
      if (!b) return;
      mg = b;
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
    }, { passive: true });
  }

  /* ---------- Własny kursor ---------- */
  if (!reduce && fineP) {
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cur-dot'; ring.className = 'cur-ring';
    ring.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-download"/></svg><svg class="ic cur-arrow" aria-hidden="true"><use href="#i-arrow"/></svg>';
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    root.classList.add('has-cursor');
    const c = { x: -100, y: -100, rx: -100, ry: -100 };
    let shown = false;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      c.x = e.clientX; c.y = e.clientY;
      if (!shown) { shown = true; c.rx = c.x; c.ry = c.y; root.classList.add('cur-on'); }
      const t = e.target;
      const dl = t.closest && t.closest('[data-download]');
      const open = !dl && t.closest && t.closest('.tile, .mini, .spot__thumb');
      const link = !dl && !open && t.closest && t.closest('a, button, [role="button"], label, summary, .lang');
      const text = t.closest && t.closest('input, textarea');
      ring.dataset.state = dl ? 'dl' : open ? 'open' : link ? 'link' : text ? 'text' : '';
    }, { passive: true });
    document.addEventListener('pointerleave', () => { root.classList.remove('cur-on'); shown = false; });
    window.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    window.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    (function loop() {
      requestAnimationFrame(loop);
      c.rx += (c.x - c.rx) * 0.2; c.ry += (c.y - c.ry) * 0.2;
      dot.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
      ring.style.transform = `translate3d(${c.rx}px, ${c.ry}px, 0)`;
    })();
  }

  /* ---------- Przejście kołowe od miejsca kliknięcia ---------- */
  document.addEventListener('pointerdown', (e) => {
    root.style.setProperty('--vx', e.clientX + 'px');
    root.style.setProperty('--vy', e.clientY + 'px');
  }, { passive: true, capture: true });
  document.addEventListener('keydown', () => {
    root.style.setProperty('--vx', '50%');
    root.style.setProperty('--vy', '40%');
  }, { capture: true });

  /* ---------- Połysk kafelków ---------- */
  view.addEventListener('pointermove', (e) => {
    const tl = e.target.closest && e.target.closest('.tile');
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    tl.style.setProperty('--mx-p', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
  }, { passive: true });

  /* ---------- Karuzela ze strzałek na klawiaturze ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
    const a = document.activeElement;
    const inSpot = a && a.closest && a.closest('.spot');
    if (!inSpot && a && a !== document.body && a !== view) return;
    if (document.getElementById('dlModal')?.open) return;
    const btn = view.querySelector(`.spot [data-spot-step="${e.key === 'ArrowLeft' ? -1 : 1}"]`);
    if (!btn) return;
    e.preventDefault();
    btn.click();
  });

  /* ---------- Konfetti 0/1 przy pobieraniu ---------- */
  if (!reduce && Element.prototype.animate) {
    let layer = null;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('[data-download]');
      if (!btn) return;
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'bits';
        layer.setAttribute('aria-hidden', 'true');
        if ('popover' in layer) layer.popover = 'manual';
        document.body.append(layer);
      }
      // Warstwa w „top layer”, żeby cyfry leciały też nad oknem pobierania.
      // Okno pobierania otwiera się po ~380 ms, więc warstwa wraca na wierzch jeszcze raz.
      const raise = () => { try { if (layer.matches(':popover-open')) layer.hidePopover(); layer.showPopover(); } catch (err) { /* brak wsparcia */ } };
      if (layer.showPopover) { raise(); setTimeout(raise, 420); }
      const r = btn.getBoundingClientRect();
      const x = e.clientX || r.left + r.width / 2;
      const y = e.clientY || r.top + r.height / 2;
      for (let i = 0; i < 22; i++) {
        const s = document.createElement('span');
        s.textContent = Math.random() > 0.5 ? '1' : '0';
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        layer.append(s);
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
        const dist = 70 + Math.random() * 120;
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist;
        const rot = (Math.random() - 0.5) * 540;
        s.animate([
          { transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot / 2}deg) scale(1.1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 120}px)) rotate(${rot}deg) scale(.8)`, opacity: 0 },
        ], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' })
          .onfinish = () => s.remove();
      }
    });
  }
})();
