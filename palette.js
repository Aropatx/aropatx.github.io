/* =========================================================
   Szybkie wyszukiwanie (Ctrl+K / ⌘K): przejdź do aplikacji,
   pobierz ją, zmień język albo otwórz inne strony.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const APPS = Array.isArray(window.APPS) ? window.APPS : [];
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  const L = () => (root.lang === 'en' ? 'en' : 'pl');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n) => `<svg class="ic ic--sm" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const TXT = {
    pl: {
      open: 'Szybkie wyszukiwanie', ph: 'Wpisz nazwę aplikacji lub polecenie…', go: 'Otwórz', dl: 'Pobierz', home: 'Biblioteka',
      priv: 'Prywatność', andr: 'Gry i aplikacje na Androida', lang: 'Switch to English', coffee: 'Kup mi kawę', gh: 'Profil na GitHubie', none: 'Brak wyników.',
      gApps: 'Aplikacje', gDl: 'Pobieranie', gMore: 'Inne', hint: 'Enter, aby wybrać · Esc, aby zamknąć',
    },
    en: {
      open: 'Quick search', ph: 'Type an app name or command…', go: 'Open', dl: 'Download', home: 'Library',
      priv: 'Privacy', andr: 'Games and apps for Android', lang: 'Przełącz na polski', coffee: 'Buy me a coffee', gh: 'GitHub profile', none: 'No results.',
      gApps: 'Apps', gDl: 'Download', gMore: 'More', hint: 'Enter to select · Esc to close',
    },
  };
  const T = (k) => TXT[L()][k];

  /* ---------- Okno ---------- */
  const dlg = document.createElement('dialog');
  dlg.className = 'pal';
  dlg.setAttribute('aria-label', T('open'));
  dlg.innerHTML = `
    <div class="pal__box">
      <label class="pal__search">${ic('search')}<input type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list"><kbd>Esc</kbd></label>
      <div class="pal__list" id="palList" role="listbox"></div>
      <p class="pal__hint"></p>
    </div>`;
  document.body.append(dlg);
  const input = dlg.querySelector('input');
  const list = dlg.querySelector('.pal__list');
  const hint = dlg.querySelector('.pal__hint');
  let items = [], idx = 0;

  function actions() {
    const a = [];
    APPS.forEach((app) => a.push({ g: T('gApps'), icon: window.SAT.iconUrl(app), label: app.name, sub: (app.tagline && (app.tagline[L()] || app.tagline.pl)) || '', run: () => { window.SAT.go(app.id); } }));
    APPS.forEach((app) => a.push({ g: T('gDl'), ic: 'download', label: `${T('dl')} ${app.name}`, sub: '.exe', key: app.name, run: () => {
      const btn = document.querySelector(`[data-download="${CSS.escape(app.id)}"]`);
      if (btn) btn.click();
      else { window.SAT.go(app.id); setTimeout(() => document.querySelector(`.actionbar [data-download="${CSS.escape(app.id)}"]`)?.click(), 700); }
    } }));
    a.push({ g: T('gMore'), ic: 'grid', label: T('home'), run: () => { window.SAT.go(''); } });
    a.push({ g: T('gMore'), ic: 'phone', label: T('andr'), run: () => { window.SAT.go('android'); } });
    a.push({ g: T('gMore'), ic: 'globe', label: T('lang'), run: () => document.querySelector(`.lang__btn[data-lang="${L() === 'pl' ? 'en' : 'pl'}"]`)?.click() });
    a.push({ g: T('gMore'), ic: 'shield', label: T('priv'), run: () => { window.SAT.go('privacy'); } });
    a.push({ g: T('gMore'), ic: 'coffee', label: T('coffee'), run: () => window.open('https://buymeacoffee.com/aropatx', '_blank', 'noopener') });
    a.push({ g: T('gMore'), ic: 'github', label: T('gh'), run: () => window.open('https://github.com/Aropatx', '_blank', 'noopener') });
    return a;
  }

  // Dopasowanie: kolejne litery zapytania w tej kolejności (np. „dst” → Downloader Studio).
  function score(q, text) {
    const s = text.toLowerCase();
    if (!q) return 1;
    const i = s.indexOf(q);
    if (i >= 0) return 100 - i;
    let k = 0, last = -1, gaps = 0;
    for (const ch of q) {
      const j = s.indexOf(ch, last + 1);
      if (j < 0) return 0;
      gaps += j - last - 1; last = j; k++;
    }
    return Math.max(1, 50 - gaps);
  }

  function render() {
    const q = input.value.trim().toLowerCase();
    items = actions()
      .map((a) => ({ a, s: Math.max(score(q, a.label), score(q, a.sub || '') * 0.5) }))
      .filter((x) => x.s > 0)
      .sort((x, y) => (q ? y.s - x.s : 0))
      .map((x) => x.a);
    idx = Math.min(idx, Math.max(0, items.length - 1));
    let g = '';
    list.innerHTML = items.length ? items.map((it, i) => {
      const head = !q && it.g !== g ? `<div class="pal__group">${esc((g = it.g))}</div>` : '';
      const lead = it.icon ? `<img src="${esc(it.icon)}" alt="" width="26" height="26">` : `<span class="pal__ic">${ic(it.ic)}</span>`;
      return `${head}<div class="pal__item${i === idx ? ' is-on' : ''}" role="option" id="pal-${i}" aria-selected="${i === idx}" data-i="${i}">${lead}<span><b>${esc(it.label)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span><kbd>↵</kbd></div>`;
    }).join('') : `<p class="pal__none">${esc(T('none'))}</p>`;
    input.setAttribute('aria-activedescendant', items.length ? 'pal-' + idx : '');
  }

  function move(d) {
    if (!items.length) return;
    idx = (idx + d + items.length) % items.length;
    list.querySelectorAll('.pal__item').forEach((el) => {
      const on = Number(el.dataset.i) === idx;
      el.classList.toggle('is-on', on);
      el.setAttribute('aria-selected', String(on));
      if (on) el.scrollIntoView({ block: 'nearest' });
    });
    input.setAttribute('aria-activedescendant', 'pal-' + idx);
  }
  function pick(i) {
    const it = items[i];
    if (!it) return;
    dlg.close();
    it.run();
  }

  function open() {
    if (dlg.open) return;
    if (document.getElementById('dlModal')?.open) return;
    input.placeholder = T('ph');
    hint.textContent = T('hint');
    input.value = '';
    idx = 0;
    render();
    dlg.showModal();
    input.focus();
  }

  input.addEventListener('input', () => { idx = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(idx); }
  });
  list.addEventListener('click', (e) => { const el = e.target.closest('.pal__item'); if (el) pick(Number(el.dataset.i)); });
  list.addEventListener('pointermove', (e) => {
    const el = e.target.closest('.pal__item');
    if (el && Number(el.dataset.i) !== idx) move(Number(el.dataset.i) - idx);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (dlg.open) dlg.close(); else open();
    }
  });

  /* ---------- Przycisk w nawigacji ---------- */
  const actionsEl = document.querySelector('.nav__actions');
  if (actionsEl) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pal-btn';
    const setLabel = () => { b.setAttribute('aria-label', T('open')); b.title = T('open'); };
    b.innerHTML = `${ic('search')}<kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>`;
    setLabel();
    new MutationObserver(setLabel).observe(root, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', open);
    actionsEl.prepend(b);
  }
})();
