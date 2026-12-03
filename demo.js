/* Interaktywne ilustracje działania aplikacji (strona szczegółów).
   To schematy pokazujące ideę funkcji, nie zrzuty ekranu programu. */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = () => (document.documentElement.lang === 'en' ? 'en' : 'pl');
  const S = {
    pl: {
      tryIt: 'Wypróbuj', note: 'Schemat poglądowy — nie zrzut ekranu aplikacji.',
      bufTitle: 'Bufor powtórek', bufText: 'Replay stale nagrywa ostatnie sekundy w tle. Gdy coś się wydarzy, naciśnij F8 — zapisze się to, co już minęło.',
      buf: 'Bufor — ostatnie 30 s', save: 'Zapisz klip', shot: 'Zrzut ekranu', clips: 'Zapisane klipy', none: 'Jeszcze nic. Naciśnij F8.', clip: 'Klip', shotLbl: 'Zrzut',
      qTitle: 'Kolejka pobierania', qText: 'Dodawaj kolejne linki — pliki pobierają się równolegle, a Ty nie czekasz na każdy z osobna.',
      add: 'Dodaj do kolejki', clear: 'Wyczyść', empty: 'Kolejka jest pusta.', done: 'Gotowe', fmts: 'Obsługiwane formaty', video: 'Wideo', audio: 'Audio',
      items: ['Wideo 4K · MP4', 'Utwór · FLAC', 'Wideo · MKV', 'Utwór · MP3', 'Wideo · WebM', 'Utwór · Opus'],
    },
    en: {
      tryIt: 'Try it', note: 'Illustration of the idea — not a screenshot of the app.',
      bufTitle: 'Replay buffer', bufText: 'Replay keeps recording the last seconds in the background. When something happens, press F8 and what just passed is saved.',
      buf: 'Buffer — last 30 s', save: 'Save clip', shot: 'Screenshot', clips: 'Saved clips', none: 'Nothing yet. Press F8.', clip: 'Clip', shotLbl: 'Shot',
      qTitle: 'Download queue', qText: 'Keep adding links — files download in parallel, so you never wait on them one by one.',
      add: 'Add to queue', clear: 'Clear', empty: 'The queue is empty.', done: 'Done', fmts: 'Supported formats', video: 'Video', audio: 'Audio',
      items: ['Video 4K · MP4', 'Track · FLAC', 'Video · MKV', 'Track · MP3', 'Video · WebM', 'Track · Opus'],
    },
  };
  const s = (k) => S[L()][k];
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function replayHtml() {
    const bars = Array.from({ length: 60 }, (_, i) => `<i style="--h:${22 + ((i * 37) % 55)}%"></i>`).join('');
    return `
      <div class="demo__copy"><h2 class="sec-title">${esc(s('bufTitle'))}</h2><p>${esc(s('bufText'))}</p></div>
      <div class="demo__stage" data-demo="replay">
        <div class="buf" aria-hidden="true">
          <div class="buf__wave">${bars}</div>
          <div class="buf__clip" hidden></div>
          <div class="buf__head"></div>
        </div>
        <div class="buf__legend"><span>−30 s</span><span>${esc(s('buf'))}</span><span>0</span></div>
        <div class="demo__row">
          <button type="button" class="btn btn--accent btn--sm" data-act="clip"><kbd>F8</kbd>${esc(s('save'))}</button>
          <button type="button" class="btn btn--ghost btn--sm" data-act="shot"><kbd>F10</kbd>${esc(s('shot'))}</button>
        </div>
        <h3 class="demo__sub">${esc(s('clips'))}</h3>
        <ul class="clips" aria-live="polite"><li class="clips__none">${esc(s('none'))}</li></ul>
      </div>`;
  }

  function queueHtml() {
    const chip = (a) => a.map((f) => `<span class="chip">${f}</span>`).join('');
    return `
      <div class="demo__copy"><h2 class="sec-title">${esc(s('qTitle'))}</h2><p>${esc(s('qText'))}</p></div>
      <div class="demo__stage" data-demo="queue">
        <div class="demo__row">
          <button type="button" class="btn btn--accent btn--sm" data-act="add">${esc(s('add'))}</button>
          <button type="button" class="btn btn--ghost btn--sm" data-act="clear">${esc(s('clear'))}</button>
        </div>
        <ul class="queue" aria-live="polite"></ul>
        <h3 class="demo__sub">${esc(s('fmts'))}</h3>
        <div class="chips"><b>${esc(s('video'))}</b>${chip(['MP4', 'MKV', 'WebM'])}<b>${esc(s('audio'))}</b>${chip(['MP3', 'M4A', 'Opus', 'FLAC', 'WAV'])}</div>
      </div>`;
  }

  function mountReplay(root) {
    const list = root.querySelector('.clips'), clip = root.querySelector('.buf__clip');
    const wave = root.querySelector('.buf__wave'), head = root.querySelector('.buf__head');
    let n = 0, shots = 0;
    if (!reduce) {
      let t0 = performance.now();
      const bars = [...wave.children];
      const tick = (t) => {
        if (!root.isConnected) return;
        const p = ((t - t0) / 4000) % 1;
        head.style.setProperty('--p', p);
        bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < p));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else { [...wave.children].forEach((b) => b.classList.add('on')); }
    const add = (label) => {
      list.querySelector('.clips__none')?.remove();
      const li = document.createElement('li');
      li.innerHTML = `<span>${esc(label)}</span><time>${new Date().toLocaleTimeString(L() === 'pl' ? 'pl-PL' : 'en-GB')}</time>`;
      list.prepend(li);
      while (list.children.length > 4) list.lastChild.remove();
    };
    const doClip = () => {
      n++; add(`${s('clip')} ${n} · 30 s`);
      clip.hidden = false; clip.classList.remove('flash'); void clip.offsetWidth; clip.classList.add('flash');
    };
    const doShot = () => { shots++; add(`${s('shotLbl')} ${shots} · PNG`); };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      b.dataset.act === 'clip' ? doClip() : doShot();
    });
    const key = (e) => {
      if (!root.isConnected) return document.removeEventListener('keydown', key);
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'F8') { e.preventDefault(); doClip(); }
      else if (e.key === 'F10') { e.preventDefault(); doShot(); }
    };
    document.addEventListener('keydown', key);
  }

  function mountQueue(root) {
    const ul = root.querySelector('.queue'); let i = 0;
    const empty = () => { if (!ul.children.length) ul.innerHTML = `<li class="queue__none">${esc(s('empty'))}</li>`; };
    const add = () => {
      ul.querySelector('.queue__none')?.remove();
      const name = S[L()].items[i++ % 6];
      const li = document.createElement('li');
      li.innerHTML = `<span class="q__name">${esc(name)}</span><span class="q__bar"><i></i></span><span class="q__pct">0%</span>`;
      ul.append(li);
      while (ul.children.length > 5) ul.firstChild.remove();
      const bar = li.querySelector('i'), pct = li.querySelector('.q__pct');
      const speed = 0.35 + Math.random() * 0.6, t0 = performance.now();
      const step = (t) => {
        if (!li.isConnected) return;
        const p = reduce ? 1 : Math.min(1, ((t - t0) / 1000) * speed / 3);
        bar.style.transform = `scaleX(${p})`;
        pct.textContent = p >= 1 ? s('done') : Math.round(p * 100) + '%';
        li.classList.toggle('is-done', p >= 1);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'add') add(); else { ul.innerHTML = ''; empty(); }
    });
    empty(); add(); add();
  }

  window.SATDemo = {
    html(app) {
      const kind = app.demo; if (!kind) return '';
      return `<section class="demo" aria-label="${esc(s('tryIt'))}">${kind === 'replay' ? replayHtml() : queueHtml()}<p class="demo__note">${esc(s('note'))}</p></section>`;
    },
    mount(scope) {
      const r = scope.querySelector('[data-demo="replay"]'); if (r) mountReplay(r);
      const q = scope.querySelector('[data-demo="queue"]'); if (q) mountQueue(q);
    },
  };
})();
