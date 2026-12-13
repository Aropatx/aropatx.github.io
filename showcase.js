/* =========================================================
   Pokaz aplikacji: żywe makiety okien (HTML) + „lekkie z założenia”.
   Wstawiane po każdym przerysowaniu widoku: na stronie głównej
   jako przełącznik trzech okien, na stronie aplikacji — jej okno.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const view = document.getElementById('view');
  if (!view || !Array.isArray(window.APPS)) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const L = () => (root.lang === 'en' ? 'en' : 'pl');
  const byId = (id) => window.APPS.find((a) => a.id === id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  const TXT = {
    pl: {
      title: 'Zobacz, jak wyglądają',
      sub: 'Podgląd okien aplikacji. Najedź kursorem, żeby obejrzeć je z bliska.',
      detail: 'Wygląd aplikacji',
      lightTitle: 'Lekkie z założenia',
      lightText: 'Każda aplikacja SAT jest budowana jako lekka: szybko się uruchamia, oszczędza zasoby komputera i nie dokłada zbędnych dodatków.',
      lightOne: 'jest budowany jako lekka aplikacja: szybko się uruchamia, oszczędza zasoby komputera i nie dokłada zbędnych dodatków.',
      installer: 'instalator',
      preview: 'Podgląd okna',
    },
    en: {
      title: 'See what they look like',
      sub: 'A preview of each app window. Hover to take a closer look.',
      detail: 'What it looks like',
      lightTitle: 'Lightweight by design',
      lightText: 'Every SAT app is built to be lightweight: it starts quickly, goes easy on your PC and skips unnecessary extras.',
      lightOne: 'is built as a lightweight app: it starts quickly, goes easy on your PC and skips unnecessary extras.',
      installer: 'installer',
      preview: 'Window preview',
    },
  };
  const T = (k) => TXT[L()][k];

  /* ---------- Pasek tytułu okna (Windows) ---------- */
  const chrome = (app, label) => `
    <div class="win__bar">
      <img src="${esc(app.icon)}" alt="" width="16" height="16"><b>${esc(label || app.name)}</b><span class="win__ver" data-ver="${esc(app.id)}"></span>
      <span class="win__ctl" aria-hidden="true"><i class="min"></i><i class="max"></i><i class="cls"></i></span>
    </div>`;

  /* ---------- Makiety ---------- */
  const MOCK = {
    'downloader-studio': (app) => `
      ${chrome(app)}
      <div class="win__body ds">
        <aside class="ds__side">
          <span class="ds__nav is-on">${ic('download')}Pobierz</span>
          <span class="ds__nav">${ic('list')}Biblioteka<em>30</em></span>
          <span class="ds__nav">${ic('notes')}Dziennik</span>
          <span class="ds__coffee">${ic('coffee')}Kup mi kawę</span>
          <span class="ds__nav ds__set">${ic('gear')}Ustawienia</span>
        </aside>
        <main class="ds__main">
          <h4>Pobierz dźwięk</h4>
          <p class="mk-sub">Wklej link lub znajdź film po tytule. Możesz dodać wiele materiałów – pobiorą się w kolejce.</p>
          <div class="mk-card">
            <div class="ds__tabs"><span>${ic('film')}Wideo</span><span class="is-on">${ic('music')}Audio</span></div>
            <div class="ds__row">
              <div class="ds__input">${ic('search')}<span class="ds__type">lofi hip hop mix</span><i class="ds__caret"></i></div>
              <span class="ds__go">${ic('download')}Pobierz</span>
            </div>
            <div class="ds__opts"><span>Format <b>mp3</b></span><span>Jakość <b>320 kbps</b></span><span class="ds__chk">${ic('check')}Okładka i tagi</span><span class="ds__box"></span>Wyrównaj głośność</div>
          </div>
          <h5>Kolejka</h5>
          <div class="ds__q">
            ${[['Lofi hip hop mix', 'mp3 · 320 kbps', 0], ['Koncert na żywo 4K', 'mp4 · 2160p', 1], ['Podcast, odcinek 42', 'm4a · 256 kbps', 2]].map(([n, m, i]) => `
              <div class="ds__item" style="--i:${i}"><span class="ds__th"></span><div><b>${n}</b><small>${m}</small><span class="ds__bar"><i></i></span></div><span class="ds__pct"></span></div>`).join('')}
          </div>
        </main>
      </div>`,

    xylos: (app) => `
      ${chrome(app, 'Xylos')}
      <div class="win__body xy">
        <aside class="xy__side">
          <span class="xy__nav is-on">${ic('monitor')}Start</span>
          <span class="xy__nav">${ic('grid')}Biblioteka<em>497</em></span>
          <span class="xy__nav">${ic('sparkle')}Losuj grę</span>
          <span class="xy__nav">${ic('star')}Statystyki</span>
          <span class="xy__nav">${ic('user')}Znajomi</span>
          <span class="xy__lbl">Gry</span>
          ${[0, 1, 2, 3, 4, 5].map((i) => `<span class="xy__game" style="--h:${(i * 57 + 20) % 360}"><i></i><b></b></span>`).join('')}
        </aside>
        <main class="xy__main">
          <div class="xy__hero">
            <div class="xy__art"><i></i><i></i><i></i></div>
            <small>Ostatnio grane · Wczoraj</small>
            <div class="xy__logo"></div>
            <div class="xy__st"><span><b><span data-count="1979">0</span> godz.</b><small>czasu gry</small></span><span><b>12 / 30</b><small>osiągnięć</small></span><span><b>Steam</b><small>platforma</small></span></div>
            <div class="xy__btns"><span class="xy__play">▶ Graj</span><span class="xy__more">Szczegóły gry</span></div>
          </div>
          <div class="xy__stats">
            <span><b data-count="5871">0</b><small>godzin w grach łącznie</small></span>
            <span><b data-count="497">0</b><small>gier w bibliotece</small></span>
            <span><b data-count="54">0</b><small>zainstalowanych</small></span>
            <span><b data-count="6683">0</b><small>zdobytych osiągnięć</small></span>
          </div>
          <h5>Ostatnio grane</h5>
          <div class="xy__covers">${[0, 1, 2, 3, 4].map((i) => `<i style="--h:${(i * 71 + 190) % 360};--i:${i}"></i>`).join('')}</div>
        </main>
      </div>`,

    replay: (app) => `
      ${chrome(app, 'Replay / Studio')}
      <div class="win__body rp">
        <aside class="rp__side">
          <span class="rp__brand"><img src="${esc(app.icon)}" alt="" width="26" height="26">replay</span>
          <span class="rp__nav is-on">${ic('camera')}Nagrywanie</span>
          <span class="rp__nav">${ic('folder')}Biblioteka</span>
          <span class="rp__nav">${ic('gear')}Ustawienia</span>
        </aside>
        <main class="rp__main">
          <small class="rp__eye">Twoja gra, twoje momenty</small>
          <h4>Zatrzymaj to, co najlepsze</h4>
          <span class="rp__pill"><i></i>Bufor aktywny</span>
          <div class="rp__card">
            <div class="rp__rec"><i></i></div>
            <div class="rp__info"><small><i></i>Nagrywanie</small><b>Twój Replay jest gotowy</b><span>Obraz trafia do bufora także po ukryciu okna. Zapisz moment swoim skrótem.</span></div>
            <div class="rp__wave">${Array.from({ length: 48 }, (_, i) => `<i style="--i:${i};--h:${(Math.sin(i * 0.9) * 0.5 + 0.5) * 0.7 + 0.3}"></i>`).join('')}</div>
            <div class="rp__acts"><span class="rp__save">Zapisz ostatnie 30 s</span><span>Zrzut ekranu</span><span>Wstrzymaj</span></div>
          </div>
          <h5>Ostatnie klipy <em>58</em></h5>
          <div class="rp__clips">${[0, 1, 2, 3].map((i) => `<span style="--h:${(i * 83 + 200) % 360};--i:${i}"><em>00:2${3 - (i % 3)}</em></span>`).join('')}</div>
        </main>
      </div>`,
  };

  const HEIGHT = { 'downloader-studio': 660, xylos: 590, replay: 570 };
  const win = (app) => `
    <div class="win" style="--a1:${esc(app.colors[0])};--a2:${esc(app.colors[1])};--wh:${HEIGHT[app.id] || 640}px" role="img" aria-label="${esc(T('preview'))}: ${esc(app.name)}">
      <div class="win__glare" aria-hidden="true"></div>
      <div class="win__scale" aria-hidden="true"><div class="win__inner">${(MOCK[app.id] || MOCK['downloader-studio'])(app)}</div></div>
    </div>`;

  const sizeOf = (id) => {
    const el = document.querySelector(`[data-size="${CSS.escape(id)}"]:not(:empty)`);
    return el ? el.textContent : '';
  };
  const sizeChip = (app) => `<span class="light__chip"><img src="${esc(app.icon)}" alt="" width="22" height="22"><b>${esc(app.name)}</b><span><span data-size="${esc(app.id)}">${esc(sizeOf(app.id))}</span> ${esc(T('installer'))}</span></span>`;

  /* ---------- Strona główna ---------- */
  let shown = 0;
  function homeSection() {
    const apps = window.APPS.filter((a) => MOCK[a.id]);
    if (!apps.length) return null;
    shown = Math.min(shown, apps.length - 1);
    const s = document.createElement('section');
    s.className = 'show';
    s.setAttribute('aria-labelledby', 'show-title');
    s.innerHTML = `
      <div class="show__head">
        <h2 class="sec-title" id="show-title">${esc(T('title'))}</h2>
        <p>${esc(T('sub'))}</p>
      </div>
      <div class="show__tabs" role="tablist">
        ${apps.map((a, i) => `<button type="button" role="tab" class="show__tab${i === shown ? ' is-on' : ''}" aria-selected="${i === shown}" data-show="${i}" style="--a1:${esc(a.colors[0])}"><img src="${esc(a.icon)}" alt="" width="22" height="22">${esc(a.name)}</button>`).join('')}
      </div>
      <div class="show__stage">
        ${apps.map((a, i) => `<div class="show__slide${i === shown ? ' is-on' : ''}" role="tabpanel"${i === shown ? '' : ' hidden'}>${win(a)}</div>`).join('')}
      </div>
      <div class="light">
        <div class="light__txt"><span class="light__ic">${ic('sparkle')}</span><div><h3>${esc(T('lightTitle'))}</h3><p>${esc(T('lightText'))}</p></div></div>
        <div class="light__chips">${window.APPS.map(sizeChip).join('')}</div>
      </div>`;
    return s;
  }

  /* ---------- Strona aplikacji ---------- */
  function detailSection(app) {
    const s = document.createElement('section');
    s.className = 'show show--one';
    s.innerHTML = `
      <h2 class="sec-title">${esc(T('detail'))}</h2>
      <div class="show__stage"><div class="show__slide is-on">${win(app)}</div></div>
      <div class="light light--one">
        <div class="light__txt"><span class="light__ic">${ic('sparkle')}</span><div><h3>${esc(T('lightTitle'))}</h3><p>${esc(app.name)} ${esc(T('lightOne'))}</p></div></div>
        <div class="light__chips">${sizeChip(app)}</div>
      </div>`;
    return s;
  }

  /* ---------- Skalowanie okna do szerokości ---------- */
  const BASE_W = 1120;
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) e.target.style.setProperty('--s', (e.contentRect.width / BASE_W).toFixed(4));
  });

  /* ---------- Liczniki ---------- */
  const countIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countIO.unobserve(e.target);
      e.target.querySelectorAll('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count);
        const fmt = new Intl.NumberFormat(L() === 'pl' ? 'pl-PL' : 'en-US');
        if (reduce) { el.textContent = fmt.format(end); return; }
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 1600);
          el.textContent = fmt.format(Math.round(end * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      e.target.classList.add('is-live');
    }
  }, { threshold: 0.25 });

  function wire(section) {
    section.querySelectorAll('.win').forEach((w) => { ro.observe(w); countIO.observe(w); });
    // Wersja w pasku tytułu
    section.querySelectorAll('.win__ver[data-ver]').forEach((el) => {
      const src = document.querySelector(`[data-ver="${CSS.escape(el.dataset.ver)}"]:not(.win__ver)`);
      el.textContent = src ? src.textContent.replace(/^v/, '') : '';
    });
  }

  function inject() {
    if (view.querySelector('.show')) return;
    const catalog = view.querySelector('.catalog');
    const home = view.querySelector('.home');
    if (catalog && home && view.querySelector('.spot')) {
      const s = homeSection();
      if (s) { catalog.after(s); wire(s); }
      return;
    }
    const detail = view.querySelector('.detail');
    if (detail) {
      const id = (location.hash.replace(/^#\/?/, '') || '').split('?')[0];
      const app = byId(decodeURIComponent(id));
      if (!app || !MOCK[app.id]) return;
      const anchor = detail.querySelector('.detail__grid');
      if (!anchor) return;
      const s = detailSection(app);
      anchor.after(s);
      wire(s);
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
      if (on) { const w = s.querySelector('.win'); w.classList.remove('is-live'); void w.offsetWidth; countIO.unobserve(w); countIO.observe(w); }
    });
  });

  /* ---------- Okno przechyla się za kursorem ---------- */
  if (fine && !reduce) {
    view.addEventListener('pointermove', (e) => {
      const w = e.target.closest && e.target.closest('.win');
      if (!w) return;
      const r = w.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      w.classList.add('is-tilt');
      w.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg');
      w.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      w.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(1) + '%');
      w.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(1) + '%');
    }, { passive: true });
    view.addEventListener('pointerout', (e) => {
      const w = e.target.closest && e.target.closest('.win');
      if (!w || w.contains(e.relatedTarget)) return;
      w.classList.remove('is-tilt');
      w.style.setProperty('--rx', '0deg'); w.style.setProperty('--ry', '0deg');
    });
  }

  let q = false;
  new MutationObserver((list) => {
    if (!list.some((m) => m.target === view)) return;
    if (q) return;
    q = true;
    requestAnimationFrame(() => { q = false; inject(); });
  }).observe(view, { childList: true });
  inject();
})();
