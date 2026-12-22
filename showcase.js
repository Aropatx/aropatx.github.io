/* =========================================================
   Sekcja z próbkami aplikacji (demos.js) i „lekkie z założenia”.
   Wstawiane po każdym przerysowaniu widoku: na stronie głównej
   jako przełącznik okien, na stronie aplikacji jako jej okno.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const view = document.getElementById('view');
  if (!view || !Array.isArray(window.APPS)) return;
  const L = () => (root.lang === 'en' ? 'en' : 'pl');
  const byId = (id) => window.APPS.find((a) => a.id === id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iconUrl = window.SAT.iconUrl;
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  const TXT = {
    pl: {
      title: 'Wypróbuj w przeglądarce',
      sub: 'Uproszczone próbki aplikacji. Możesz klikać, nic nie zostanie pobrane ani zapisane.',
      detail: 'Wypróbuj w przeglądarce',
      sub1: 'Uproszczona próbka. Możesz klikać, nic nie zostanie pobrane ani zapisane.',
      lightTitle: 'Lekkie z założenia',
      lightText: 'Każda aplikacja SAT jest budowana jako lekka: szybko się uruchamia, oszczędza zasoby komputera i nie dokłada zbędnych dodatków.',
      lightOne: 'jest budowany jako lekka aplikacja: szybko się uruchamia, oszczędza zasoby komputera i nie dokłada zbędnych dodatków.',
      bits: 'Jedna cyfra to 0,1 MB instalatora.',
      installer: 'instalator',
      preview: 'Próbka aplikacji',
    },
    en: {
      title: 'Try them in your browser',
      sub: 'Simplified samples of the apps. Click around, nothing gets downloaded or saved. The Xylos and AutoClicker samples are in Polish, just like the apps.',
      detail: 'Try it in your browser',
      sub1: 'A simplified sample. Click around, nothing gets downloaded or saved.',
      lightTitle: 'Lightweight by design',
      lightText: 'Every SAT app is built to be lightweight: it starts quickly, goes easy on your PC and skips unnecessary extras.',
      lightOne: 'is built as a lightweight app: it starts quickly, goes easy on your PC and skips unnecessary extras.',
      bits: 'One digit is 0.1 MB of the installer.',
      installer: 'installer',
      preview: 'App sample',
    },
  };
  const T = (k) => TXT[L()][k];

  const DEMOS = window.SAT_DEMOS || {};

  /* ---------- Okno z działającą próbką ---------- */
  const win = (app) => `
    <div class="win win--${esc(app.id)}" data-demo="${esc(app.id)}" style="--a1:${esc(app.colors[0])};--a2:${esc(app.colors[1])}" role="group" aria-label="${esc(T('preview'))}: ${esc(app.name)}">
      <div class="win__bar">
        <img src="${esc(iconUrl(app))}" alt="" width="16" height="16"><b>${esc(app.name)}</b><span class="win__ver" data-ver="${esc(app.id)}"></span>
        <span class="win__ctl" aria-hidden="true"><i class="min"></i><i class="max"></i><i class="cls"></i></span>
      </div>
      <div class="win__body"></div>
    </div>`;
  // Naraz działa tylko jedna próbka.
  let stopDemo = null;
  function mount(section) {
    if (stopDemo) { stopDemo(); stopDemo = null; }
    const w = section && section.querySelector('.show__slide.is-on .win');
    if (!w) return;
    const body = document.createElement('div');
    body.className = 'win__body';
    w.querySelector('.win__body').replaceWith(body);
    const stop = DEMOS[w.dataset.demo](body, L());
    stopDemo = () => { stop(); body.replaceChildren(); };
  }

  const sizeOf = (id) => {
    const el = document.querySelector(`[data-size="${CSS.escape(id)}"]:not(:empty)`);
    return el ? el.textContent : '';
  };
  const sizeChip = (app) => `<span class="light__chip"><img src="${esc(iconUrl(app))}" alt="" width="22" height="22"><b>${esc(app.name)}</b><span><span data-size="${esc(app.id)}">${esc(sizeOf(app.id))}</span> ${esc(T('installer'))}</span></span>`;

  // Kolumna z cyfr 0 i 1 (wypełnia ją fillMeta w script.js), wysoka jak rozmiar instalatora.
  const weight = (app) => `<li style="--a1:${esc(app.colors[0])}"><a href="${esc(window.SAT.pathOf(app.id))}">
      <span class="weigh__bits" data-bits="${esc(app.id)}" aria-hidden="true"></span>
      <img src="${esc(iconUrl(app))}" alt="" width="28" height="28"><b>${esc(app.name)}</b><span data-size="${esc(app.id)}">${esc(sizeOf(app.id))}</span></a></li>`;

  /* ---------- Strona główna ---------- */
  let shown = 0;
  function homeSection() {
    const apps = window.APPS.filter((a) => DEMOS[a.id]);
    if (!apps.length) return null;
    shown = Math.min(shown, apps.length - 1);
    const s = document.createElement('section');
    s.className = 'show';
    s.id = 'try';
    s.setAttribute('aria-labelledby', 'show-title');
    s.innerHTML = `
      <div class="show__head">
        <h2 class="sec-title" id="show-title">${esc(T('title'))}</h2>
        <p>${esc(T('sub'))}</p>
      </div>
      <div class="show__tabs" role="tablist">
        ${apps.map((a, i) => `<button type="button" role="tab" class="show__tab${i === shown ? ' is-on' : ''}" aria-selected="${i === shown}" data-show="${i}" style="--a1:${esc(a.colors[0])}"><img src="${esc(iconUrl(a))}" alt="" width="22" height="22">${esc(a.name)}</button>`).join('')}
      </div>
      <div class="show__stage">
        ${apps.map((a, i) => `<div class="show__slide${i === shown ? ' is-on' : ''}" role="tabpanel"${i === shown ? '' : ' hidden'}>${win(a)}</div>`).join('')}
      </div>
      <div class="weigh">
        <h2 class="sec-title">${esc(T('lightTitle'))}</h2>
        <p>${esc(T('lightText'))} ${esc(T('bits'))}</p>
        <ul>${window.APPS.map(weight).join('')}</ul>
      </div>`;
    return s;
  }

  /* ---------- Strona aplikacji ---------- */
  function detailSection(app) {
    const s = document.createElement('section');
    s.className = 'show show--one';
    s.innerHTML = `
      <div class="show__head"><h2 class="sec-title">${esc(T('detail'))}</h2><p>${esc(T('sub1'))}${['xylos', 'autoclicker'].includes(app.id) && L() === 'en' ? ' It is in Polish, just like the app.' : ''}</p></div>
      <div class="show__stage"><div class="show__slide is-on">${win(app)}</div></div>
      <div class="light light--one">
        <div class="light__txt"><span class="light__ic">${ic('sparkle')}</span><div><h3>${esc(T('lightTitle'))}</h3><p>${esc(app.name)} ${esc(T('lightOne'))}</p></div></div>
        <div class="light__chips">${sizeChip(app)}</div>
      </div>`;
    return s;
  }

  function wire(section) {
    // Wersja w pasku tytułu
    section.querySelectorAll('.win__ver[data-ver]').forEach((el) => {
      const src = document.querySelector(`[data-ver="${CSS.escape(el.dataset.ver)}"]:not(.win__ver)`);
      el.textContent = src ? src.textContent : '';
    });
    mount(section);
  }

  function inject() {
    if (view.querySelector('.show')) return;
    if (stopDemo) { stopDemo(); stopDemo = null; }
    const catalog = view.querySelector('.catalog');
    const home = view.querySelector('.home');
    if (catalog && home && view.querySelector('.spot')) {
      const s = homeSection();
      if (s) {
        catalog.before(s);
        wire(s);
        home.append(s.querySelector('.weigh'));
        window.SAT.fillMeta();
      }
      return;
    }
    const detail = view.querySelector('.detail');
    if (detail) {
      const app = byId(detail.dataset.app);
      if (!app || !DEMOS[app.id]) return;
      const anchor = detail.querySelector('.detail__grid');
      if (!anchor) return;
      const s = detailSection(app);
      anchor.before(s);
      wire(s);
      detail.querySelector('.more, .distribution')?.before(s.querySelector('.light'));
      return;
    }
  }

  /* ---------- Przełącznik okien ---------- */
  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-show]');
    if (!b) return;
    const i = Number(b.dataset.show);
    shown = i;
    const sec = b.closest('.show');
    sec.querySelectorAll('.show__tab').forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', String(k === i)); });
    sec.querySelectorAll('.show__slide').forEach((s, k) => {
      const on = k === i;
      s.hidden = !on;
      s.classList.toggle('is-on', on);
    });
    mount(sec);
  });

  let q = false;
  new MutationObserver((list) => {
    if (!list.some((m) => m.target === view)) return;
    if (q) return;
    q = true;
    requestAnimationFrame(() => { q = false; inject(); });
  }).observe(view, { childList: true });
  inject();
})();
