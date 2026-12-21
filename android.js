/* =========================================================
   Strona /android/: zapowiedź gier i aplikacji na Androida.
   Telefon ma puste foldery na przyszłe tytuły i jedną minigrę.
   Gdy pojawi się pierwszy tytuł, zmień teksty w TXT poniżej.
   ========================================================= */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TXT = {
    pl: {
      title: 'Gry i aplikacje na Androida', soon: 'Kiedyś tu będą.',
      lead: 'Nie ma jeszcze daty ani listy tytułów. Gdy coś będzie gotowe, znajdziesz to na tej stronie.',
      games: 'Gry', apps: 'Aplikacje', planned: 'W planach',
      win: 'Zobacz aplikacje na Windows', gh: 'Profil na GitHubie',
      try: 'Na razie w tym telefonie działa jedna minigra. Dotknij ikony „Wieża”.',
      phone: 'Interaktywny telefon', tower: 'Wieża', home: 'Ekran główny',
      emptyGames: 'Tu pojawi się pierwsza gra.', emptyApps: 'Tu pojawi się pierwsza aplikacja.',
      tap: 'Dotknij, żeby upuścić klocek', over: 'Koniec', again: 'Dotknij, żeby zagrać jeszcze raz', best: 'Rekord', perfect: 'Idealnie!',
      game: 'Minigra Wieża. Dotknij albo naciśnij spację, żeby upuścić klocek.',
    },
    en: {
      title: 'Games and apps for Android', soon: 'Coming someday.',
      lead: 'There is no date and no list of titles yet. When something is ready, you will find it on this page.',
      games: 'Games', apps: 'Apps', planned: 'Planned',
      win: 'See the Windows apps', gh: 'GitHub profile',
      try: 'For now, this phone has one working mini game. Tap the “Tower” icon.',
      phone: 'Interactive phone', tower: 'Tower', home: 'Home screen',
      emptyGames: 'The first game will show up here.', emptyApps: 'The first app will show up here.',
      tap: 'Tap to drop the block', over: 'Game over', again: 'Tap to play again', best: 'Best', perfect: 'Perfect!',
      game: 'Tower mini game. Tap or press space to drop the block.',
    },
  };

  let stop = null;
  let best = 0;

  /* ---------- Minigra: układanie wieży ---------- */
  function tower(host, T) {
    const W = 300, H = 600, BH = 26, BASE = H - 120, SK = 12;
    host.innerHTML = `<canvas class="tw" tabindex="0" role="img" aria-label="${T.game}"></canvas><p class="tw__say" role="status"></p>`;
    const cv = host.querySelector('canvas'), g = cv.getContext('2d'), say = host.querySelector('.tw__say');
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * 1.2;
    cv.width = W * dpr; cv.height = H * dpr;
    let stack, cur, bits, cam, score, over, glow, raf = 0, last = 0, note = '';
    const hue = (i) => 152 + i * 9;
    const speed = () => 95 + Math.min(150, score * 7);
    function next() {
      const top = stack[stack.length - 1];
      const left = stack.length % 2 === 0;
      cur = { x: left ? -top.w * 0.4 : W - top.w * 0.6, w: top.w, d: left ? 1 : -1 };
    }
    function reset() {
      stack = [{ x: 65, w: 170 }]; bits = []; cam = 0; score = 0; over = false; glow = 0; note = T.tap;
      next();
    }
    function drop() {
      if (over) { reset(); return; }
      const top = stack[stack.length - 1];
      let l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w);
      const y = stack.length;
      if (r - l < 3) {
        bits.push({ x: cur.x, w: cur.w, y, v: 0, h: hue(y) });
        cur = null; over = true; best = Math.max(best, score);
        note = ''; say.textContent = `${T.over}: ${score}`;
        return;
      }
      if (Math.abs(cur.x - top.x) < 5) { // idealne trafienie oddaje trochę szerokości
        l = top.x; r = top.x + top.w;
        const grow = Math.min(8, 170 - top.w);
        l -= grow / 2; r += grow / 2;
        glow = 1; note = T.perfect;
        if (navigator.vibrate) navigator.vibrate(18);
      } else {
        const rightCut = cur.x + cur.w > r + 0.01;
        bits.push({ x: rightCut ? r : cur.x, w: cur.w - (r - l), y, v: 0, h: hue(y) });
        note = '';
      }
      stack.push({ x: l, w: r - l });
      score++; best = Math.max(best, score);
      next();
    }
    function block(x, y, w, h, a = 1) {
      g.globalAlpha = a;
      g.fillStyle = `hsl(${h} 62% 52%)`; g.fillRect(x, y, w, BH);
      g.fillStyle = `hsl(${h} 72% 70%)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + SK, y - SK); g.lineTo(x + w + SK, y - SK); g.lineTo(x + w, y); g.fill();
      g.fillStyle = `hsl(${h} 58% 34%)`; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + SK, y - SK); g.lineTo(x + w + SK, y - SK + BH); g.lineTo(x + w, y + BH); g.fill();
      g.globalAlpha = 1;
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = g.createLinearGradient(0, 0, 0, H), k = 200 + Math.min(70, score * 2);
      s.addColorStop(0, `hsl(${k} 45% 9%)`); s.addColorStop(1, `hsl(${k - 30} 45% 20%)`);
      g.fillStyle = s; g.fillRect(0, 0, W, H);
      const Y = (i) => BASE - i * BH + cam;
      g.fillStyle = `hsl(${hue(0)} 50% 24%)`; g.fillRect(stack[0].x, Y(0) + BH, stack[0].w, H);
      stack.forEach((b, i) => { if (Y(i) < H + BH) block(b.x, Y(i), b.w, hue(i)); });
      if (glow > 0) { const i = stack.length - 1, b = stack[i]; g.strokeStyle = `rgb(255 255 255 / ${glow})`; g.lineWidth = 3; const e = (1 - glow) * 26; g.strokeRect(b.x - e, Y(i) - e / 2, b.w + e * 2, BH + e); }
      bits.forEach((b) => block(b.x, Y(b.y) + b.v * b.v * 0.5, b.w, b.h, Math.max(0, 1 - b.v / 34)));
      if (cur) block(cur.x, Y(stack.length), cur.w, hue(stack.length));
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 64px Geist, sans-serif'; g.fillText(score, W / 2, 128);
      g.font = '500 15px Geist, sans-serif'; g.fillStyle = '#ffffffc0';
      g.fillText(over ? `${T.best}: ${best}` : note, W / 2, 156);
      if (over) { g.font = '600 16px Geist, sans-serif'; g.fillStyle = '#fff'; g.fillText(T.again, W / 2, 186); }
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      if (cur) {
        cur.x += cur.d * speed() * dt;
        if (cur.x + cur.w > W + 34) cur.d = -1; else if (cur.x < -34) cur.d = 1;
      }
      cam += (Math.max(0, stack.length - 7) * BH - cam) * Math.min(1, dt * 7);
      glow = Math.max(0, glow - dt * 2.4);
      bits.forEach((b) => { b.v += dt * 42; });
      bits = bits.filter((b) => b.v < 34);
      draw();
    }
    cv.addEventListener('pointerdown', (e) => { if (!e.button) drop(); });
    cv.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); drop(); } });
    reset(); draw();
    const io = new IntersectionObserver((es) => {
      const on = es[es.length - 1].isIntersecting;
      cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { threshold: 0.2 });
    io.observe(cv);
    cv.focus({ preventScroll: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }

  /* ---------- Telefon ---------- */
  function phone(root, T, lang, ic) {
    const scr = root.querySelector('.ph__app'), desk = root.querySelector('.ph__desk'), bar = root.querySelector('.ph__home');
    const clock = root.querySelectorAll('[data-time]'), date = root.querySelector('[data-date]');
    const loc = lang === 'en' ? 'en-GB' : 'pl-PL';
    const tick = () => {
      const n = new Date();
      clock.forEach((c) => { c.textContent = n.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }); });
      date.textContent = n.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
    };
    tick();
    const timer = setInterval(tick, 5000);
    let quit = null, from = null;
    function open(btn) {
      from = btn;
      const a = btn.getBoundingClientRect(), b = root.querySelector('.ph__screen').getBoundingClientRect();
      scr.style.transformOrigin = `${a.left + a.width / 2 - b.left}px ${a.top + a.width / 2 - b.top}px`;
      scr.hidden = false; desk.inert = true;
      if (!reduce) scr.animate([{ transform: 'scale(.16)', opacity: 0, borderRadius: '90px' }, { opacity: 1, offset: 0.35 }, { transform: 'none', borderRadius: '0' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
      const kind = btn.dataset.open;
      if (kind === 'tower') quit = tower(scr, T);
      else {
        scr.innerHTML = `<div class="ph__empty"><h3>${T[kind]}</h3><div class="ph__slots">${'<i></i>'.repeat(6)}</div><p>${kind === 'games' ? T.emptyGames : T.emptyApps}</p></div>`;
        bar.focus({ preventScroll: true });
      }
    }
    function close() {
      if (scr.hidden) return;
      if (quit) { quit(); quit = null; }
      const end = () => { scr.hidden = true; scr.replaceChildren(); };
      desk.inert = false;
      if (from) from.focus({ preventScroll: true });
      if (reduce) end();
      else scr.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.16)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = end;
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open]');
      if (b && scr.hidden) open(b);
      else if (e.target.closest('.ph__home')) close();
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return () => { clearInterval(timer); if (quit) quit(); };
  }

  function render(view, { lang, ic }) {
    const T = TXT[lang];
    const icon = (kind, inner) => `<button type="button" data-open="${kind}"><span class="ph__ic ph__ic--${kind}">${inner}</span>${T[kind]}</button>`;
    view.innerHTML = `
      <article class="droid" style="--a1:#3ddc84;--a2:#0c6b52">
        <div class="droid__txt">
          <h1>${T.title}</h1>
          <p class="droid__soon">${T.soon}</p>
          <p>${T.lead}</p>
          <ul class="droid__plan">
            <li>${ic('gamepad')}<b>${T.games}</b><span>${T.planned}</span></li>
            <li>${ic('grid')}<b>${T.apps}</b><span>${T.planned}</span></li>
          </ul>
          <p class="droid__try">${T.try}</p>
          <div class="droid__acts">
            <a class="btn btn--accent btn--lg" href="/">${ic('monitor')}${T.win}</a>
            <a class="btn btn--ghost btn--lg" href="https://github.com/Aropatx" target="_blank" rel="noopener noreferrer">${ic('github')}${T.gh}</a>
          </div>
        </div>
        <div class="ph" role="group" aria-label="${T.phone}">
          <div class="ph__screen">
            <div class="ph__desk">
              <div class="ph__clock"><b data-time></b><span data-date></span></div>
              <div class="ph__grid">
                ${icon('games', '<i></i><i></i><i></i><i></i>')}
                ${icon('apps', '<i></i><i></i><i></i><i></i>')}
                ${icon('tower', '<i></i><i></i><i></i>')}
              </div>
            </div>
            <div class="ph__app" hidden></div>
            <div class="ph__status" aria-hidden="true"><span data-time></span><i></i></div>
            <button type="button" class="ph__home" aria-label="${T.home}"></button>
          </div>
        </div>
      </article>`;
    stop = phone(view.querySelector('.ph'), T, lang, ic);
    return `${T.title} — SAT`;
  }

  window.SAT_ANDROID = {
    text: (lang) => TXT[lang],
    render,
    stop: () => { if (stop) { stop(); stop = null; } },
  };
})();
