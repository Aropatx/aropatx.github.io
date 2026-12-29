/* =========================================================
   Działające próbki aplikacji w oknach na stronie.
   Każda próbka: window.SAT_DEMOS[id](kontener, język) → funkcja sprzątająca.
   Nic nie pobierają i nic nie zapisują. Gry i pliki są zmyślone.
   ========================================================= */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Powtarzalny generator liczb, żeby okładki i statystyki wyglądały zawsze tak samo.
  const rng = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const nav = (tabs, on) => `<nav class="dm__nav">${tabs.map(([id, icon, label, count]) =>
    `<button type="button" data-tab="${id}" aria-pressed="${id === on}">${ic(icon)}<span>${esc(label)}</span>${count == null ? '' : `<em>${count}</em>`}</button>`).join('')}</nav>`;

  /* =========================================================
     Replay: gra, w której bufor naprawdę zapisuje ostatnie sekundy
     ========================================================= */
  function replay(host, lang) {
    const T = lang === 'en' ? {
      live: 'Live', lib: 'Clips', hint: 'Catch the ones, dodge the zeros', save: 'Save last 10 s', shot: 'Screenshot', pause: 'Pause buffer', resume: 'Resume buffer',
      buf: 'In the buffer', off: 'Buffer paused', recent: 'Saved', empty: 'Play for a moment, then press F8. Your last seconds land here.', back: 'Back to the game',
      clip: 'Clip', still: 'Screenshot', start: 'Start the game', seek: 'Position in clip', game: 'Mini game. Move with the mouse, a finger or the arrow keys.', wait: 'Give the buffer a second to fill up.', saved: 'Clip saved', play: 'Play', stop: 'Pause',
      stats: 'Stats', nClips: 'clips', nShots: 'screenshots', nSecs: 'recorded', badge: 'New badge', badges: ['First clip', 'First screenshot', '5 clips', '15 ones in a row'],
    } : {
      live: 'Na żywo', lib: 'Klipy', hint: 'Łap jedynki, omijaj zera', save: 'Zapisz ostatnie 10 s', shot: 'Zrzut ekranu', pause: 'Wstrzymaj bufor', resume: 'Wznów bufor',
      buf: 'W buforze', off: 'Bufor wstrzymany', recent: 'Zapisane', empty: 'Pograj chwilę i naciśnij F8. Tutaj trafią twoje ostatnie sekundy.', back: 'Wróć do gry',
      clip: 'Klip', still: 'Zrzut', start: 'Uruchom grę', seek: 'Pozycja w klipie', game: 'Minigra. Steruj myszą, palcem albo strzałkami.', wait: 'Daj buforowi sekundę, żeby się zapełnił.', saved: 'Klip zapisany', play: 'Odtwórz', stop: 'Zatrzymaj',
      stats: 'Statystyki', nClips: 'klipy', nShots: 'zrzuty ekranu', nSecs: 'nagrane', badge: 'Nowa odznaka', badges: ['Pierwszy klip', 'Pierwszy zrzut', '5 klipów', '15 jedynek z rzędu'],
    };
    const W = 960, H = 440, FPS = 30, KEEP = 10 * FPS;
    host.innerHTML = `<div class="dm rp">
      <div class="rp__stage">
        <canvas width="${W}" height="${H}" tabindex="0" role="img" aria-label="${esc(T.game)}"></canvas>
        <span class="rp__pill"><i></i><b></b></span>
        <span class="rp__flash"></span>
        <span class="rp__toast" role="status"></span>
        <button type="button" class="rp__start" hidden>${ic('replay')}${esc(T.start)}</button>
      </div>
      <div class="rp__player" hidden>
        <button type="button" data-a="toggle"></button>
        <input type="range" min="0" value="0" aria-label="${esc(T.seek)}">
        <button type="button" data-a="back">${ic('back')}<span>${esc(T.back)}</span></button>
      </div>
      <div class="rp__buf"><span></span><div><i></i></div><output></output></div>
      <div class="rp__acts">
        <button type="button" class="is-main" data-a="save">${esc(T.save)} <kbd>F8</kbd></button>
        <button type="button" data-a="shot">${esc(T.shot)} <kbd>F10</kbd></button>
        <button type="button" data-a="pause"></button>
        <button type="button" data-a="stats" aria-pressed="false">${esc(T.stats)}</button>
      </div>
      <div class="rp__clips" aria-label="${esc(T.recent)}"></div>
    </div>`;
    const $ = (s) => host.querySelector(s);
    const cv = $('canvas'), g = cv.getContext('2d');
    const pill = $('.rp__pill b'), bar = $('.rp__buf i'), out = $('.rp__buf output'), bufLbl = $('.rp__buf span');
    const player = $('.rp__player'), range = $('.rp__player input'), clipsEl = $('.rp__clips'), toastEl = $('.rp__toast');

    let px = W / 2, target = W / 2, items = [], score = 0, best = 0, tick = 0, hit = 0, pops = [];
    let human = 0, keys = 0, buf = [], bufOn = true, clips = [], view = null, playing = true;
    let visible = false, running = !reduce, raf = 0, last = 0, acc = 0;

    const snap = () => ({ x: px, s: score, h: hit, t: tick, i: items.map((o) => [o.x, o.y, o.k]), p: pops.map((o) => [o.x, o.y, o.a, o.k]) });
    function step() {
      tick++;
      const speed = 4.2 + Math.min(4, tick / 1200);
      if (tick % 13 === 0) items.push({ x: 50 + Math.random() * (W - 100), y: -30, k: Math.random() < 0.56 ? 1 : 0, v: speed * (0.8 + Math.random() * 0.5) });
      if (keys) { target = clamp(target + keys * 22, 40, W - 40); human = 60; }
      if (human > 0) human--;
      else { // autopilot, dopóki nikt nie gra
        const good = items.filter((o) => o.k && o.y < H - 50 && o.y > 60).sort((a, b) => b.y - a.y)[0];
        if (good) target = good.x;
        const bad = items.find((o) => !o.k && o.y > H - 190 && o.y < H - 20 && Math.abs(o.x - px) < 58);
        if (bad) target = px + (bad.x > px ? -90 : 90);
        target = clamp(target, 40, W - 40);
      }
      px += (target - px) * 0.24;
      if (hit > 0) hit--;
      items = items.filter((o) => {
        o.y += o.v;
        if (o.y > H - 62 && o.y < H - 22 && Math.abs(o.x - px) < 46) {
          pops.push({ x: o.x, y: H - 52, a: 1, k: o.k });
          if (o.k) { score++; best = Math.max(best, score); if (best === 15 && !had[3]) badges(); } else { score = 0; hit = 14; }
          return false;
        }
        return o.y < H + 40;
      });
      pops = pops.filter((o) => (o.a -= 0.06) > 0);
      if (bufOn) { buf.push(snap()); if (buf.length > KEEP) buf.shift(); }
    }
    function draw(c, s, w, h) {
      c.save();
      c.scale(w / W, h / H);
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0d1c'); bg.addColorStop(1, s.h ? '#3a1230' : '#1a1a44');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      if (s.h) c.translate(Math.sin(s.h * 2.3) * s.h * 0.6, 0);
      // podłoga w perspektywie
      c.strokeStyle = '#5b7bff30'; c.lineWidth = 2; c.beginPath();
      for (let i = -9; i <= 9; i++) { c.moveTo(W / 2 + i * 34, H * 0.56); c.lineTo(W / 2 + i * 150, H); }
      for (let i = 0; i < 6; i++) { const q = ((i + (s.t % 24) / 24) / 6) ** 2; const y = H * 0.56 + q * H * 0.44; c.moveTo(0, y); c.lineTo(W, y); }
      c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 44px "Geist Mono", Consolas, monospace';
      for (const [x, y, k] of s.i) {
        c.fillStyle = k ? '#ffd76e33' : '#ff5f8a22'; c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill();
        c.fillStyle = k ? '#ffd76e' : '#ff6f96'; c.fillText(k, x, y + 2);
      }
      for (const [x, y, a, k] of s.p) {
        c.globalAlpha = a; c.strokeStyle = k ? '#ffd76e' : '#ff5f8a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 20 + (1 - a) * 70, 0, 7); c.stroke();
      }
      c.globalAlpha = 1;
      // odbijająca taca
      const y = H - 42;
      const gr = c.createLinearGradient(s.x - 50, 0, s.x + 50, 0); gr.addColorStop(0, '#8b5cf6'); gr.addColorStop(1, '#22d3ee');
      c.fillStyle = gr; c.beginPath(); c.roundRect(s.x - 50, y, 100, 16, 8); c.fill();
      c.fillStyle = '#ffffff22'; c.beginPath(); c.roundRect(s.x - 36, y + 22, 72, 6, 3); c.fill();
      c.textAlign = 'right'; c.fillStyle = '#fff'; c.font = '700 54px "Geist", "Segoe UI", sans-serif'; c.fillText(s.s, W - 30, 48);
      c.restore();
    }
    const secs = (n) => (n / FPS).toLocaleString(lang === 'en' ? 'en-US' : 'pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s';
    let lastUi = '';
    function ui() {
      const key = [bufOn, buf.length, view ? view.id : 0, playing].join();
      if (key === lastUi) return;
      lastUi = key;
      pill.textContent = view ? `${view.still ? T.still : T.clip} ${view.id}` : (human ? T.live : T.hint);
      bar.style.transform = `scaleX(${buf.length / KEEP})`;
      out.textContent = secs(buf.length);
      bufLbl.textContent = bufOn ? T.buf : T.off;
      host.firstElementChild.classList.toggle('is-off', !bufOn);
      $('[data-a="pause"]').textContent = bufOn ? T.pause : T.resume;
      player.hidden = !view;
      $('.rp__buf').hidden = !!view;
      range.hidden = $('[data-a="toggle"]').hidden = !!(view && view.still);
      $('[data-a="toggle"]').textContent = playing ? '❚❚' : '▶';
      $('[data-a="toggle"]').setAttribute('aria-label', playing ? T.stop : T.play);
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      acc = Math.min(acc + (now - last), 200); last = now;
      let moved = false;
      while (acc >= 1000 / FPS) {
        acc -= 1000 / FPS; moved = true;
        if (view) { if (playing && !view.still) view.at = (view.at + 1) % view.f.length; } else if (running) step();
      }
      if (!moved) return;
      paint();
    }
    function paint() {
      draw(g, view ? view.f[view.at] : snap(), W, H);
      if (view) range.value = view.at;
      ui();
    }
    const wake = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    let toastT = 0;
    function toast(m) { toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 1700); }
    function flash() { const f = $('.rp__flash'); f.classList.remove('is-on'); void f.offsetWidth; f.classList.add('is-on'); }
    let n = 0;
    // Statystyki liczą to, co zapisano w tym oknie. Znikają razem z nim.
    const total = { clips: 0, shots: 0, frames: 0 };
    let statsOn = false, earned = 0;
    const won = () => [total.clips > 0, total.shots > 0, total.clips >= 5, best >= 15];
    function badges() {
      const now = won().filter(Boolean).length;
      if (now > earned) { toast(`${T.badge}: ${T.badges[won().findIndex((x, i) => x && !had[i])]}`); had = won(); earned = now; if (statsOn) renderClips(); }
    }
    let had = [];
    function add(c) {
      c.id = ++n; c.at = 0;
      if (c.still) total.shots++; else { total.clips++; total.frames += c.f.length; }
      clips = [c, ...clips].slice(0, 8);
      renderClips();
    }
    function renderClips() {
      $('[data-a="stats"]').setAttribute('aria-pressed', String(statsOn));
      if (statsOn) {
        const w = won();
        clipsEl.innerHTML = `<div class="rp__stats"><span><b>${total.clips}</b>${esc(T.nClips)}</span><span><b>${total.shots}</b>${esc(T.nShots)}</span><span><b>${secs(total.frames)}</b>${esc(T.nSecs)}</span><ul>${T.badges.map((b, i) => `<li class="${w[i] ? 'is-won' : ''}">${ic(w[i] ? 'check' : 'star')}${esc(b)}</li>`).join('')}</ul></div>`;
        return;
      }
      clipsEl.innerHTML = clips.length ? clips.map((c) => `<button type="button" data-clip="${c.id}" aria-label="${esc(c.still ? T.still : T.clip)} ${c.id}"><canvas width="288" height="132"></canvas><b>${esc(c.still ? T.still : T.clip)} ${c.id}</b>${c.still ? '' : `<em>${secs(c.f.length)}</em>`}</button>`).join('') : `<p>${esc(T.empty)}</p>`;
      clipsEl.querySelectorAll('canvas').forEach((el, i) => draw(el.getContext('2d'), clips[i].f[clips[i].f.length >> 1], 288, 132));
    }
    function save() {
      if (view) close();
      if (buf.length < FPS) { toast(T.wait); return; }
      add({ f: buf.slice() });
      flash(); toast(`${T.saved}: ${secs(buf.length)}`);
      setTimeout(badges, 1500);
    }
    function shot() { const s = view ? view.f[view.at] : snap(); add({ f: [s], still: true }); flash(); setTimeout(badges, 500); }
    function close() { view = null; paint(); }

    host.addEventListener('click', onClick);
    function onClick(e) {
      const c = e.target.closest('[data-clip]');
      if (c) { view = clips.find((x) => x.id === Number(c.dataset.clip)); view.at = 0; playing = !reduce; range.max = view.f.length - 1; paint(); wake(); return; }
      const a = e.target.closest('[data-a]');
      if (a) ({ save, shot, back: close, pause: () => { bufOn = !bufOn; if (bufOn) buf = []; }, toggle: () => { playing = !playing; }, stats: () => { statsOn = !statsOn; renderClips(); } })[a.dataset.a]();
      if (e.target.closest('.rp__start')) { running = true; e.target.closest('.rp__start').hidden = true; cv.focus({ preventScroll: true }); }
      ui();
    }
    range.addEventListener('input', () => { playing = false; view.at = Number(range.value); paint(); });
    const steer = (e) => { const r = cv.getBoundingClientRect(); target = clamp((e.clientX - r.left) / r.width * W, 40, W - 40); human = 60; };
    cv.addEventListener('pointermove', steer); cv.addEventListener('pointerdown', steer);
    cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); keys = d; } });
    cv.addEventListener('keyup', () => { keys = 0; });
    cv.addEventListener('blur', () => { keys = 0; });
    // F8 i F10 działają tak jak w aplikacji, ale tylko gdy okno próbki jest na ekranie.
    const onKey = (e) => {
      if (!visible || e.repeat || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || document.querySelector('dialog[open]')) return;
      if (e.key === 'F8') { e.preventDefault(); save(); } else if (e.key === 'F10') { e.preventDefault(); shot(); }
    };
    document.addEventListener('keydown', onKey);
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; wake(); }, { threshold: 0.35 });
    io.observe($('.rp__stage'));
    $('.rp__start').hidden = running;
    for (let i = 0; i < 90; i++) step();
    buf = [];
    renderClips(); paint();
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(toastT); visible = false; document.removeEventListener('keydown', onKey); };
  }

  /* =========================================================
     Downloader Studio: kolejka i biblioteka plików
     ========================================================= */
  function downloader(host, lang) {
    const en = lang === 'en';
    const T = en ? {
      dl: 'Download', lib: 'Library', vid: 'Video', aud: 'Audio', ph: 'Paste links or type a title', fmt: 'Format', q: 'Quality', queue: 'Queue', none: 'The queue is empty. Add something above.',
      wait: 'Waiting', done: 'In the library', all: 'All', find: 'Search, e.g. “mp3 lodz”', nothing: 'No matching files.', from: 'Video from', results: 'Show results', pick: 'Pick a video', hold: 'Pause queue', go: 'Resume queue', held: 'Paused', fav: 'Favorites', star: 'Favorite', play: 'Play', stop: 'Pause',
      alt: ['', ' (live)', ', acoustic version'],
      song: ['Evening turns the windows down', 'The download queue hums along', 'One more song, the last one now', 'Everything else can wait'],
    } : {
      dl: 'Pobierz', lib: 'Biblioteka', vid: 'Wideo', aud: 'Audio', ph: 'Wklej linki albo wpisz tytuł', fmt: 'Format', q: 'Jakość', queue: 'Kolejka', none: 'Kolejka jest pusta. Dodaj coś powyżej.',
      wait: 'Czeka', done: 'W bibliotece', all: 'Wszystko', find: 'Szukaj, np. „mp3 lodz”', nothing: 'Brak pasujących plików.', from: 'Film z', results: 'Pokaż wyniki', pick: 'Wybierz film', hold: 'Wstrzymaj kolejkę', go: 'Wznów kolejkę', held: 'Wstrzymane', fav: 'Ulubione', star: 'Ulubiony', play: 'Odtwórz', stop: 'Zatrzymaj',
      alt: ['', ' (na żywo)', ', wersja akustyczna'],
      song: ['Wieczór gasi światła w oknach', 'Kolejka pobrań cicho mruczy', 'Jeszcze jeden kawałek, ostatni', 'Cała reszta poczeka do jutra'],
    };
    const FM = { video: ['MP4', 'MKV', 'WebM'], audio: ['MP3', 'M4A', 'Opus', 'FLAC', 'WAV'] };
    const QU = { video: ['2160p', '1440p', '1080p', '720p'], audio: ['320 kbps', '256 kbps', '192 kbps'] };
    const SEED = en
      ? [['Łódź at night', 'MP4', '2160p'], ['Łódź, field recording', 'MP3', '320 kbps'], ['Evening lofi', 'FLAC', ''], ['Open-air concert', 'MKV', '1440p'], ['Game podcast, ep. 42', 'M4A', '256 kbps']]
      : [['Łódź nocą', 'MP4', '2160p'], ['Łódź, nagranie terenowe', 'MP3', '320 kbps'], ['Lofi na wieczór', 'FLAC', ''], ['Koncert plenerowy', 'MKV', '1440p'], ['Podcast o grach, odc. 42', 'M4A', '256 kbps']];
    const kindOf = (f) => (FM.audio.includes(f) ? 'audio' : 'video');
    let id = 0;
    const mk = (name, fmt, q, p) => ({ id: ++id, name, fmt, q, p, kind: kindOf(fmt), v: 0.5 + Math.random() * 0.7 });
    let library = SEED.map(([n, f, q]) => mk(n, f, q, 100));
    let queue = en ? [mk('Synthwave mix', 'MP3', '320 kbps', 34), mk('Mountain trail in 4K', 'MP4', '2160p', 8), mk('Guitar lesson', 'MP4', '1080p', 0)]
      : [mk('Synthwave na drogę', 'MP3', '320 kbps', 34), mk('Górski szlak w 4K', 'MP4', '2160p', 8), mk('Lekcja gitary', 'MP4', '1080p', 0)];
    library[2].fav = true;
    let tab = 'dl', kind = 'video', filter = 'all', query = '', visible = false, held = false, found = [], song = null;
    const norm = (s) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const meta = (f) => [f.fmt, f.q].filter(Boolean).join(', ');
    const opts = (a) => a.map((o) => `<option>${o}</option>`).join('');
    const thumb = (f) => `<span class="ds__th" style="--h:${(f.id * 67 + 210) % 360}">${ic(f.kind === 'audio' ? 'music' : 'film')}</span>`;

    host.innerHTML = '<div class="dm ds"><div class="ds__nav"></div><div class="dm__main"></div></div>';
    const navEl = host.querySelector('.ds__nav'), main = host.querySelector('.dm__main');
    const drawNav = () => {
      const had = navEl.contains(document.activeElement);
      navEl.innerHTML = nav([['dl', 'download', T.dl], ['lib', 'folder', T.lib, library.length]], tab);
      if (had) navEl.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true });
    };
    const row = (f) => `<li data-id="${f.id}">${thumb(f)}<div><b>${esc(f.name)}</b><small>${esc(meta(f))}</small><span class="ds__bar"><i></i></span></div><output></output></li>`;
    function drawMain() {
      if (tab === 'dl') {
        main.innerHTML = `<form class="ds__form">
            <div class="ds__seg">${['video', 'audio'].map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${ic(k === 'video' ? 'film' : 'music')}${k === 'video' ? T.vid : T.aud}</button>`).join('')}</div>
            <div class="ds__row"><input type="text" aria-label="${esc(T.ph)}" placeholder="${esc(T.ph)}" autocomplete="off" spellcheck="false" maxlength="400"><button class="is-main">${ic('download')}<span>${T.dl}</span></button><button type="button" data-find>${T.results}</button></div>
            <div class="ds__opts"><label>${T.fmt} <select name="f">${opts(FM[kind])}</select></label><label>${T.q} <select name="q">${opts(QU[kind])}</select></label></div>
          </form><div class="ds__found"></div><div class="ds__head"><h4>${T.queue}</h4><button type="button" data-hold>${held ? T.go : T.hold}</button></div><ul class="ds__list">${queue.map(row).join('')}</ul><p class="ds__none">${T.none}</p>`;
        drawFound(); sync();
      } else {
        main.innerHTML = `<div class="ds__tools"><div class="ds__chips"></div><input type="text" aria-label="${esc(T.find)}" placeholder="${esc(T.find)}" value="${esc(query)}" autocomplete="off" spellcheck="false"></div><ul class="ds__list ds__files"></ul><p class="ds__none">${T.nothing}</p><div class="ds__player" hidden></div>`;
        drawFiles(); drawPlayer();
      }
    }
    function drawFound() {
      main.querySelector('.ds__found').innerHTML = found.length ? `<h4>${T.pick}</h4>${found.map((f, i) => `<button type="button" data-pick="${i}">${thumb({ id: f.id, kind })}<b>${esc(f.name)}</b><small>${f.len}</small></button>`).join('')}` : '';
    }
    /* Odtwarzacz: krótka melodia grana przez przeglądarkę i tekst, który idzie razem z nią. */
    const BEAT = 0.72, LENGTH = BEAT * 32;
    function playSong(f) {
      stopSong();
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx(), out = ctx.createGain(), soft = ctx.createBiquadFilter();
      out.gain.value = 0.16; soft.type = 'lowpass'; soft.frequency.value = 1500;
      soft.connect(out).connect(ctx.destination);
      const t0 = ctx.currentTime + 0.08, root = 196 * 2 ** ((f.id % 5) / 12);
      const tone = (semi, at, len, vol, type) => {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.type = type; o.frequency.value = root * 2 ** (semi / 12);
        a.gain.setValueAtTime(0, t0 + at);
        a.gain.linearRampToValueAtTime(vol, t0 + at + 0.03);
        a.gain.exponentialRampToValueAtTime(0.001, t0 + at + len);
        o.connect(a).connect(soft); o.start(t0 + at); o.stop(t0 + at + len + 0.05);
      };
      const CHORDS = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]];
      const tune = [12, 16, 19, 16, 14, 12, 7, 9, 12, 11, 9, 7, 4, 7, 9, 12];
      for (let bar = 0; bar < 8; bar++) {
        const ch = CHORDS[bar % 4];
        ch.forEach((n, i) => tone(n, bar * 4 * BEAT + i * 0.03, BEAT * 3.9, 0.22, 'triangle'));
        tone(ch[0] - 12, bar * 4 * BEAT, BEAT * 3.5, 0.5, 'sine');
        for (let k = 0; k < 4; k++) if ((bar * 5 + k * 3 + f.id) % 4) tone(tune[(bar * 4 + k + f.id) % 16], (bar * 4 + k + (k % 2 ? 0.08 : 0)) * BEAT, BEAT * 1.4, 0.32, 'triangle');
      }
      song = { f, ctx, t0, raf: 0, line: -1 };
      drawPlayer(); follow();
    }
    function stopSong() { if (!song) return; cancelAnimationFrame(song.raf); song.ctx.close(); song = null; }
    function pauseSong(stop) {
      if (!song) return;
      const s = song;
      s.paused = stop;
      (stop ? s.ctx.suspend() : s.ctx.resume()).then(() => { if (song === s) follow(); });
      drawPlayer();
    }
    function drawPlayer() {
      const el = main.querySelector('.ds__player');
      if (!el) return;
      main.querySelectorAll('.ds__files li').forEach((li) => li.classList.toggle('is-on', !!song && Number(li.dataset.id) === song.f.id));
      el.hidden = !song;
      if (!song) { el.innerHTML = ''; return; }
      const had = el.contains(document.activeElement);
      song.line = -1;
      el.innerHTML = `<button type="button" class="is-main" data-song aria-label="${song.paused ? T.play : T.stop}">${song.paused ? '▶' : '❚❚'}</button><div><b>${esc(song.f.name)}</b><span class="ds__bar"><i></i></span></div><div class="ds__lrc">${T.song.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`;
      if (had) el.querySelector('button').focus({ preventScroll: true });
      follow();
    }
    function follow() {
      if (!song) return;
      cancelAnimationFrame(song.raf);
      const at = Math.max(0, song.ctx.currentTime - song.t0), el = main.querySelector('.ds__player');
      if (at >= LENGTH) { stopSong(); drawPlayer(); return; }
      if (el && el.firstChild) {
        el.querySelector('.ds__bar i').style.transform = `scaleX(${at / LENGTH})`;
        const line = Math.floor((at / LENGTH) * T.song.length);
        if (line !== song.line) {
          song.line = line;
          el.querySelectorAll('.ds__lrc p').forEach((p, i) => { p.classList.toggle('is-now', i === line); p.style.translate = `0 ${-line * 100}%`; });
        }
      }
      if (!song.paused) song.raf = requestAnimationFrame(follow);
    }
    function drawFiles() {
      const words = norm(query).split(/\s+/).filter(Boolean);
      const hits = library.filter((f) => { const hay = norm(`${f.name} ${f.fmt}`); return words.every((w) => hay.includes(w)); });
      const count = { all: hits.length, audio: hits.filter((f) => f.kind === 'audio').length };
      count.video = count.all - count.audio;
      count.fav = hits.filter((f) => f.fav).length;
      main.querySelector('.ds__chips').innerHTML = [['all', T.all], ['audio', T.aud], ['video', T.vid], ['fav', T.fav]].map(([k, l]) => `<button type="button" data-filter="${k}" aria-pressed="${k === filter}">${l} <em>${count[k]}</em></button>`).join('');
      const list = hits.filter((f) => filter === 'all' || (filter === 'fav' ? f.fav : f.kind === filter));
      main.querySelector('.ds__files').innerHTML = list.map((f) => `<li data-id="${f.id}" class="${song && song.f === f ? 'is-on' : ''}">${thumb(f)}<div><b>${esc(f.name)}</b><small>${esc(meta(f))}</small></div>${f.kind === 'audio' ? `<button type="button" class="ds__ib" data-play="${f.id}" aria-label="${T.play}: ${esc(f.name)}">${ic('headphones')}</button>` : ''}<button type="button" class="ds__ib ds__star" data-fav="${f.id}" aria-pressed="${!!f.fav}" aria-label="${T.star}: ${esc(f.name)}">${ic('star')}</button></li>`).join('');
      main.querySelector('.ds__none').hidden = !!list.length;
    }
    function sync() {
      for (const f of queue) {
        const li = main.querySelector(`li[data-id="${f.id}"]`);
        if (!li) continue;
        li.querySelector('i').style.transform = `scaleX(${f.p / 100})`;
        li.querySelector('output').textContent = f.p >= 100 ? T.done : held ? T.held : f.p > 0 ? Math.floor(f.p) + '%' : T.wait;
        li.classList.toggle('is-done', f.p >= 100);
      }
      main.querySelector('.ds__none').hidden = !!queue.length;
    }
    const timer = setInterval(() => {
      if (!visible || !queue.length) return;
      let changed = false;
      if (!held) queue.filter((f) => f.p < 100).slice(0, 2).forEach((f) => { // dwa pliki naraz
        f.p = Math.min(100, f.p + f.v * (0.6 + Math.random()));
        if (f.p >= 100) { library.unshift(f); f.gone = Date.now() + 2600; changed = true; }
      });
      const before = queue.length;
      queue = queue.filter((f) => !f.gone || f.gone > Date.now());
      if (changed) drawNav();
      if (tab === 'dl') {
        if (queue.length !== before) main.querySelectorAll('.ds__list li').forEach((li) => { if (!queue.some((f) => f.id === Number(li.dataset.id))) li.remove(); });
        sync();
      } else if (changed) drawFiles();
    }, 100);

    host.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target, inp = f.querySelector('input'), val = inp.value.trim();
      if (!val) { inp.focus(); return; }
      found = []; drawFound();
      const links = val.match(/https?:\/\/[^\s,]+/g);
      const names = links ? links.map((u) => { try { return `${T.from} ${new URL(u).hostname.replace(/^www\./, '')}`; } catch (err) { return u; } }) : [val.slice(0, 80)];
      const fmt = f.elements.f.value;
      enqueue(names, fmt, f.elements.q.value);
      inp.value = '';
    });
    function enqueue(names, fmt, q) {
      const add = names.slice(0, 5).map((nm) => mk(nm, fmt, /FLAC|WAV/.test(fmt) ? '' : q, 0));
      add.forEach((a) => { a.v = 1.1 + Math.random() * 0.8; });
      // Pokazujemy od razu postęp nowego pliku, więc trafia na początek.
      queue = [...add, ...queue].slice(0, 8);
      main.querySelector('.ds__list').innerHTML = queue.map(row).join('');
      sync();
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; drawNav(); drawMain(); }
      if ('find' in b.dataset) {
        const inp = main.querySelector('.ds__form input'), val = inp.value.trim().slice(0, 60);
        if (!val || /^https?:/.test(val)) { found = []; drawFound(); inp.focus(); return; }
        found = T.alt.map((s, i) => ({ id: i + 3, name: val + s, len: `${3 + i}:${String((val.length * 7 + i * 19) % 60).padStart(2, '0')}` }));
        drawFound(); main.querySelector('[data-pick]').focus({ preventScroll: true });
      }
      if (b.dataset.pick) {
        const form = main.querySelector('.ds__form'), hit = found[b.dataset.pick];
        found = []; drawFound(); form.querySelector('input').value = '';
        enqueue([hit.name], form.elements.f.value, form.elements.q.value);
        form.querySelector('input').focus({ preventScroll: true });
      }
      if ('hold' in b.dataset) { held = !held; b.textContent = held ? T.go : T.hold; sync(); }
      if (b.dataset.play) playSong(library.find((f) => f.id === Number(b.dataset.play)));
      if ('song' in b.dataset) pauseSong(!song.paused);
      if (b.dataset.fav) { const f = library.find((o) => o.id === Number(b.dataset.fav)); f.fav = !f.fav; drawFiles(); (main.querySelector(`[data-fav="${f.id}"]`) || main.querySelector('[data-filter="fav"]')).focus({ preventScroll: true }); }
      if (b.dataset.kind) { kind = b.dataset.kind; const v = main.querySelector('input').value; drawMain(); main.querySelector('input').value = v; main.querySelector(`[data-kind="${kind}"]`).focus({ preventScroll: true }); }
      if (b.dataset.filter) { filter = b.dataset.filter; drawFiles(); main.querySelector(`[data-filter="${filter}"]`).focus({ preventScroll: true }); }
    });
    host.addEventListener('input', (e) => { if (tab === 'lib' && e.target.matches('input')) { query = e.target.value; drawFiles(); } });
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (!visible && song && !song.paused) pauseSong(true); });
    io.observe(host);
    drawNav(); drawMain();
    return () => { stopSong(); clearInterval(timer); io.disconnect(); };
  }

  /* =========================================================
     Xylos: biblioteka gier, losowanie i statystyki
     Sama aplikacja jest po polsku, więc próbka też.
     ========================================================= */
  function xylos(host) {
    const GAMES = [
      ['Neonowa Dolina', 'Steam', 212, 280], ['Kopalnia 13', 'GOG', 96, 28], ['Wyspa Burz', 'Epic', 41, 195], ['Kosmiczny Kurier', 'Steam', 158, 235],
      ['Cichy Las', 'GOG', 23, 140], ['Szklane Miasto', 'Xbox', 67, 320], ['Rajd Północy', 'Steam', 304, 210], ['Mała Planeta', 'Epic', 12, 95],
      ['Żelazny Port', 'Xbox', 54, 12], ['Strażnik Latarni', 'Steam', 8, 48], ['Pikselowa Karczma', 'GOG', 131, 350], ['Ostatni Szlak', 'Epic', 77, 170],
    ].map(([name, store, hours, h], i) => ({ i, name, store, hours, h }));

    // Okładki rysowane kodem: pięć scen, każda w kolorach swojej gry.
    function cover(o) {
      const r = rng(o.i * 97 + 5), h = o.h, c = (d, s, l) => `hsl(${(h + d + 360) % 360} ${s}% ${l}%)`;
      let art = '';
      const kind = o.i % 5;
      if (kind === 0) { // miasto
        for (let x = -4, k = 0; x < 160; k++) { const w = 14 + r() * 16, t = 90 + r() * 70; art += `<rect x="${x}" y="${t}" width="${w}" height="130" fill="${c(k % 2 ? 20 : -10, 45, 14 + r() * 8)}"/>`; for (let y = t + 8; y < 200; y += 12) if (r() > 0.45) art += `<rect x="${x + 4}" y="${y}" width="4" height="5" fill="${c(60, 90, 72)}"/>`; x += w + 1; }
        art = `<circle cx="104" cy="62" r="30" fill="${c(60, 85, 68)}"/>` + art;
      } else if (kind === 1) { // góry
        for (let k = 0; k < 3; k++) { const y = 95 + k * 34; art += `<path d="M-10 210V${y + 30}L${20 + r() * 25} ${y - 18}L${65 + r() * 10} ${y + 26}L${100 + r() * 20} ${y - 6}L170 ${y + 36}V210Z" fill="${c(k * 12, 48, 40 - k * 12)}"/>`; }
        art = `<circle cx="42" cy="52" r="18" fill="${c(30, 90, 80)}"/>` + art;
      } else if (kind === 2) { // fale
        for (let k = 0; k < 6; k++) { const y = 84 + k * 22; art += `<path d="M-20 ${y}q20 ${-16 - k * 2} 40 0t40 0 40 0 40 0 40 0V220H-20Z" transform="translate(${-(k % 2) * 20} 0)" fill="${c(k * 6, 60, 52 - k * 7)}"/>`; }
        art = `<path d="M92 -5 66 44h20L70 92l46-60H94l20-37Z" fill="${c(180, 90, 80)}"/>` + art;
      } else if (kind === 3) { // planeta
        for (let k = 0; k < 26; k++) art += `<circle cx="${r() * 150}" cy="${r() * 200}" r="${0.6 + r() * 1.4}" fill="#fff"/>`;
        art += `<circle cx="75" cy="96" r="40" fill="${c(30, 70, 58)}"/><path d="M39 112a40 40 0 0 0 76-14c-20 16-50 22-76 14Z" fill="${c(10, 60, 34)}"/><ellipse cx="75" cy="98" rx="68" ry="13" fill="none" stroke="${c(70, 85, 76)}" stroke-width="5" transform="rotate(-18 75 98)" stroke-dasharray="150 74 200"/>`;
      } else { // las
        for (let k = 0; k < 14; k++) { const x = (k * 37) % 160 - 5, y = 70 + k * 7, s = 0.7 + k * 0.05; art += `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 20 44H10L26 80H-26L-10 44H-20Z" fill="${c(k * 3, 45, 44 - k * 2.4)}"/>`; }
        art = `<circle cx="110" cy="46" r="14" fill="${c(-90, 80, 84)}"/>` + art;
      }
      return `<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="150" height="200" fill="${c(0, 55, kind === 3 ? 12 : 26)}"/>${art}</svg>`;
    }
    const COVERS = GAMES.map(cover);
    const card = (o) => `<span class="xy__cov">${COVERS[o.i]}<b>${esc(o.name)}</b></span>`;
    // Styl Półka: grzbiet tym grubszy, im więcej godzin w grze.
    const book = (o) => `<button type="button" class="xy__book" data-book="${o.i}" aria-label="${esc(o.name)}, ${o.hours} godz." style="--h:${o.h};--w:${Math.round(30 + o.hours * 0.13)}px;--t:${148 + (o.i * 37) % 34}px"><b>${esc(o.name)}</b><span class="xy__cov">${COVERS[o.i]}</span></button>`;
    const num = (v) => Math.round(v).toLocaleString('pl-PL');
    const byHours = () => [...GAMES].sort((a, b) => b.hours - a.hours);

    let tab = 'start', shelf = true, opening = 0, store = 'Wszystkie', game = GAMES[6], since = 0, pick = null, spinning = null, fpsOn = false;
    host.innerHTML = '<div class="dm xy" lang="pl"><div class="xy__nav"></div><div class="dm__main"></div></div>';
    const navEl = host.querySelector('.xy__nav'), main = host.querySelector('.dm__main');
    const clock = () => { const s = Math.floor((Date.now() - since) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const hero = (o) => `<section class="xy__hero"><div class="xy__art">${COVERS[o.i]}</div><div class="xy__info">
        <h4>${esc(o.name)}</h4><p>${since && game === o ? `W grze od <b data-clock>${clock()}</b>` : `${num(o.hours)} godz. w grze, ${o.store}`}</p>
        <button type="button" class="is-main" data-play="${o.i}">${since && game === o ? 'Zakończ' : 'Graj'}</button>${since && game === o ? ` <button type="button" data-fps aria-pressed="${fpsOn}">Licznik FPS</button>` : ''}</div>${since && game === o && fpsOn ? '<output class="xy__fps">– FPS</output>' : ''}</section>`;
    // Licznik pokazuje prawdziwą liczbę klatek tej strony w przeglądarce.
    let fpsRaf = 0, fpsN = 0, fpsT = 0;
    function fps(now) {
      const el = main.querySelector('.xy__fps');
      fpsRaf = el && host.isConnected ? requestAnimationFrame(fps) : 0;
      if (!el) { fpsT = 0; return; }
      if (!fpsT || now - fpsT > 2000) { fpsT = now; fpsN = 0; return; }
      fpsN++;
      if (now - fpsT >= 500) { el.textContent = `${Math.round(fpsN * 1000 / (now - fpsT))} FPS`; fpsT = now; fpsN = 0; }
    }
    const heat = (() => {
      const r = rng(11); let s = '';
      for (let i = 0; i < 26 * 7; i++) { const wk = i % 7 > 4 ? 0.3 : 0; const v = r() + wk; s += `<i style="--v:${v < 0.45 ? 0 : v < 0.7 ? 0.35 : v < 0.95 ? 0.65 : 1}"></i>`; }
      return s;
    })();

    function draw() {
      const had = navEl.contains(document.activeElement);
      navEl.innerHTML = nav([['start', 'monitor', 'Start'], ['lib', 'grid', 'Biblioteka', GAMES.length], ['roll', 'sparkle', 'Losuj grę'], ['stats', 'star', 'Statystyki']], tab);
      if (had) navEl.querySelector(`[data-tab="${tab}"]`).focus({ preventScroll: true });
      if (spinning) { spinning.cancel(); spinning = null; }
      if (tab === 'start') {
        main.innerHTML = `${hero(game)}<h4>Ostatnio grane</h4><div class="xy__row">${GAMES.filter((o) => o !== game).slice(0, 6).map((o) => `<button type="button" data-game="${o.i}" aria-label="${esc(o.name)}">${card(o)}</button>`).join('')}</div>`;
      } else if (tab === 'lib') {
        const list = GAMES.filter((o) => store === 'Wszystkie' || o.store === store);
        main.innerHTML = `<div class="ds__chips">${['Wszystkie', 'Steam', 'Epic', 'GOG', 'Xbox'].map((s) => `<button type="button" data-store="${s}" aria-pressed="${s === store}">${s}</button>`).join('')}<button type="button" class="xy__style" data-style>Styl: ${shelf ? 'Półka' : 'Okładki'}</button></div>
          ${shelf ? `<div class="xy__shelf">${list.map(book).join('')}</div><p class="xy__tip">Im więcej godzin w grze, tym grubsza książka.</p>`
            : `<div class="xy__grid">${list.map((o) => `<button type="button" data-game="${o.i}" aria-label="${esc(o.name)}">${card(o)}</button>`).join('')}</div>`}`;
      } else if (tab === 'roll') {
        main.innerHTML = `<div class="xy__roll"><h4 aria-live="polite">${pick ? `Dziś gramy w: ${esc(pick.name)}` : 'Co dziś gramy?'}</h4>
          <div class="xy__reel"><div>${GAMES.map(card).join('')}</div></div>
          <div class="xy__btns"><button type="button" class="${pick ? '' : 'is-main'}" data-roll>${pick ? 'Losuj jeszcze raz' : 'Losuj grę'}</button>${pick ? `<button type="button" class="is-main" data-play="${pick.i}">Graj</button>` : ''}</div></div>`;
        if (pick) place(pick.i);
      } else {
        const top = byHours().slice(0, 5), max = top[0].hours;
        main.innerHTML = `<div class="xy__nums"><span><b>${num(GAMES.reduce((a, o) => a + o.hours, 0))}</b>godzin w grach</span><span><b>${GAMES.length}</b>gier w bibliotece</span><span><b>4</b>połączone sklepy</span></div>
          <h4>Kalendarz aktywności</h4><div class="xy__heat" role="img" aria-label="Kalendarz aktywności z ostatnich 26 tygodni">${heat}</div>
          <h4>Najwięcej godzin</h4><ul class="xy__top">${top.map((o) => `<li><span>${esc(o.name)}</span><i style="--w:${o.hours / max};--h:${o.h}"></i><b>${num(o.hours)}</b></li>`).join('')}</ul>`;
      }
    }
    // Ustawia wylosowaną okładkę na środku bębna.
    function place(i) {
      const reel = main.querySelector('.xy__reel'), strip = reel.firstElementChild, el = strip.children[i];
      const x = reel.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
      strip.style.transform = `translateX(${x}px)`;
      el.classList.add('is-pick');
      return x;
    }
    function roll() {
      let i; do { i = Math.floor(Math.random() * GAMES.length); } while (pick && i === pick.i);
      if (reduce) { pick = GAMES[i]; draw(); return; }
      pick = null; draw();
      main.querySelector('[data-roll]').disabled = true;
      const strip = main.querySelector('.xy__reel > div');
      const one = strip.innerHTML;
      const LAPS = 4;
      strip.innerHTML = one.repeat(LAPS + 2);
      const end = place(GAMES.length * LAPS + i);
      strip.children[GAMES.length * LAPS + i].classList.remove('is-pick');
      spinning = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${end}px)` }], { duration: 3400, easing: 'cubic-bezier(.12,.75,.12,1)' });
      spinning.onfinish = () => { spinning = null; pick = GAMES[i]; if (host.isConnected && tab === 'roll') { draw(); main.querySelector('[data-play]').focus({ preventScroll: true }); } };
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      clearTimeout(opening);
      if (d.tab) { tab = d.tab; draw(); }
      else if ('style' in d) { shelf = !shelf; draw(); main.querySelector('[data-style]').focus({ preventScroll: true }); }
      else if (d.book) {
        main.querySelectorAll('.is-out').forEach((x) => x.classList.remove('is-out'));
        b.classList.add('is-out');
        opening = setTimeout(() => { if (game !== GAMES[d.book]) since = 0; game = GAMES[d.book]; tab = 'start'; draw(); main.querySelector('[data-play]').focus({ preventScroll: true }); }, reduce ? 0 : 900);
      }
      else if (d.store) { store = d.store; draw(); main.querySelector(`[data-store="${store}"]`).focus({ preventScroll: true }); }
      else if (d.game) { if (game !== GAMES[d.game]) since = 0; game = GAMES[d.game]; tab = 'start'; draw(); main.querySelector('[data-play]').focus({ preventScroll: true }); }
      else if ('roll' in d) roll();
      else if ('fps' in d) { fpsOn = !fpsOn; draw(); main.querySelector('[data-fps]').focus({ preventScroll: true }); if (fpsOn && !fpsRaf) { fpsT = 0; fpsRaf = requestAnimationFrame(fps); } }
      else if (d.play) { const o = GAMES[d.play]; since = since && game === o ? 0 : Date.now(); game = o; tab = 'start'; draw(); main.querySelector('[data-play]').focus({ preventScroll: true }); }
    });
    const timer = setInterval(() => { const c = main.querySelector('[data-clock]'); if (c) c.textContent = clock(); }, 500);
    draw();
    return () => { clearInterval(timer); clearTimeout(opening); cancelAnimationFrame(fpsRaf); if (spinning) { spinning.onfinish = null; spinning.cancel(); } };
  }

  /* =========================================================
     AutoClicker: klika w pole obok zamiast w prawdziwy ekran
     ========================================================= */
  function autoclicker(host) {
    const seg = (name, list) => `<div class="ac__seg" role="group" aria-label="${name}">${list.map((l, i) => `<button type="button" data-seg="${name}" data-i="${i}" aria-pressed="${!i}">${l}</button>`).join('')}</div>`;
    host.innerHTML = `<div class="dm ac">
      <div class="ac__set">
        <span>Przycisk</span>${seg('Przycisk', ['Lewy', 'Prawy', 'Środkowy'])}
        <label for="acMs">Szybkość</label><div class="ac__ms"><input type="text" id="acMs" inputmode="numeric" maxlength="5" value="100"><span>ms</span><output data-o="rate"></output></div>
        <span>Gdzie</span>${seg('Gdzie', ['Przy kursorze', 'Stałe miejsce'])}
        <p class="ac__hint"></p>
        <span>Ile</span>${seg('Ile', ['Bez końca', '50 razy'])}
        <button type="button" class="is-main"></button>
        <p class="ac__state" role="status"></p>
      </div>
      <div class="ac__pad"><b>0</b><span>kliknięć w polu testowym</span><i class="ac__spot"></i></div>
    </div>`;
    const $ = (s) => host.querySelector(s);
    const pad = $('.ac__pad'), total = $('.ac__pad b'), spotEl = $('.ac__spot'), ms = $('#acMs'), go = $('.is-main'), state = $('.ac__state');
    const opt = { Przycisk: 0, Gdzie: 0, Ile: 0 };
    let on = false, visible = false, raf = 0, last = 0, acc = 0, drawn = 0, count = 0, left = 0;
    let cur = [0.5, 0.72], spot = [0.5, 0.72];
    const delay = () => clamp(parseInt(ms.value, 10) || 100, 10, 60000);

    function ui() {
      host.querySelectorAll('[data-seg]').forEach((b) => b.setAttribute('aria-pressed', String(opt[b.dataset.seg] === Number(b.dataset.i))));
      const r = 1000 / delay();
      $('[data-o="rate"]').textContent = `około ${r.toLocaleString('pl-PL', { maximumFractionDigits: r < 1 ? 2 : 0 })} klik./s`;
      $('.ac__hint').textContent = opt.Gdzie ? 'Kliknij w pole, żeby wybrać miejsce.' : 'Klika tam, gdzie trzymasz kursor nad polem.';
      go.innerHTML = `${on ? 'STOP' : 'START'} <kbd>F6</kbd>`;
      go.classList.toggle('is-on', on);
      spotEl.hidden = !opt.Gdzie;
      spotEl.style.cssText = `left:${spot[0] * 100}%;top:${spot[1] * 100}%`;
    }
    function click([x, y], n, now) {
      count += n;
      total.textContent = count.toLocaleString('pl-PL');
      if (reduce || now - drawn < 70) return; // przy dużej szybkości nie rysuj każdego kliknięcia
      drawn = now;
      const d = document.createElement('i');
      d.className = `ac__dot ac__dot--${opt.Przycisk}`;
      d.style.cssText = `left:${x * 100}%;top:${y * 100}%`;
      d.addEventListener('animationend', () => d.remove());
      pad.append(d);
    }
    function set(next, msg) {
      on = next;
      if (on) { acc = 0; left = opt.Ile ? 50 : Infinity; last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); }
      state.textContent = msg || (on ? 'Klika…' : 'Zatrzymano');
      ui();
    }
    function loop(now) {
      raf = 0;
      if (!on) return;
      acc += now - last; last = now;
      const n = Math.min(Math.floor(acc / delay()), left);
      if (n > 0) { acc %= delay(); left -= n; click(opt.Gdzie ? spot : cur, n, now); }
      if (!left) { set(false, 'Gotowe'); return; }
      raf = requestAnimationFrame(loop);
    }
    const at = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    pad.addEventListener('pointermove', (e) => { cur = at(e); });
    pad.addEventListener('pointerdown', (e) => { cur = at(e); if (opt.Gdzie) { spot = cur; ui(); } else click(cur, 1, performance.now()); });
    ms.addEventListener('input', () => { ms.value = ms.value.replace(/\D/g, ''); ui(); });
    ms.addEventListener('change', () => { ms.value = delay(); ui(); });
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === go) { set(!on); return; }
      opt[b.dataset.seg] = Number(b.dataset.i);
      if (on && b.dataset.seg === 'Ile') left = opt.Ile ? 50 : Infinity;
      ui();
    });
    // F6 i F9 działają tak jak w aplikacji, ale tylko gdy okno próbki jest na ekranie.
    const onKey = (e) => {
      if (!visible || e.repeat || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || document.querySelector('dialog[open]')) return;
      if (e.key === 'F6') { e.preventDefault(); set(!on); } else if (e.key === 'F9' && on) { e.preventDefault(); set(false); }
    };
    document.addEventListener('keydown', onKey);
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (!visible && on) set(false); }, { threshold: 0.2 });
    io.observe(host.firstElementChild);
    state.textContent = 'Gotowy';
    ui();
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('keydown', onKey); };
  }

  window.SAT_DEMOS = { replay, xylos, 'downloader-studio': downloader, autoclicker };
})();
