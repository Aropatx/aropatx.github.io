/* =========================================================
   Nagłówek, który robi to, co aplikacje. Kliknięte słowo:
   Graj       kropka staje się piłką, a litery klockami,
   Pobieraj   litery pobierają się jedna po drugiej do przycisku „Pobierz”,
   Nagrywaj   strona odtwarza ostatnie 10 s ruchów kursora (tylko z pamięci),
   Klikaj     autoclicker klika litery pod kursorem.
   Klucze w ACTS to id aplikacji z apps.js. Przy „ogranicz ruch” wyłączone.
   ========================================================= */
(() => {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const view = document.getElementById('view');
  if (!view) return;

  const TXT = {
    pl: {
      stop: 'Zakończ',
      play: 'Odbijaj piłkę kursorem, palcem lub strzałkami.',
      playLeft: (n, b) => `Litery: ${n}, piłki: ${b}`,
      won: (s) => `Wszystkie litery zbite w ${s} s.`,
      lost: (n, all) => `Koniec piłek. Zbite litery: ${n} z ${all}.`,
      get: 'Wskaż literę, żeby pobrać ją poza kolejką.',
      got: 'Pobrane. Nagłówek jest w komplecie.',
      rec: 'To twoje ostatnie sekundy na tej stronie. Nagranie jest tylko w pamięci karty.',
      recNone: 'Porusz kursorem lub palcem po stronie i kliknij jeszcze raz.',
      recEnd: 'Koniec powtórki.',
      now: 'teraz',
      click: 'Prowadź kursor lub palec po literach. Klika 20 razy na sekundę.',
      clicked: (s) => `100 kliknięć w ${s} s.`,
    },
    en: {
      stop: 'Stop',
      play: 'Bounce the ball with your cursor, finger or arrow keys.',
      playLeft: (n, b) => `Letters: ${n}, balls: ${b}`,
      won: (s) => `All letters cleared in ${s} s.`,
      lost: (n, all) => `Out of balls. Letters cleared: ${n} of ${all}.`,
      get: 'Point at a letter to download it ahead of the queue.',
      got: 'Downloaded. The headline is complete again.',
      rec: 'These are your last seconds on this site. The recording only exists in this tab’s memory.',
      recNone: 'Move your cursor or finger around the page, then click again.',
      recEnd: 'End of replay.',
      now: 'now',
      click: 'Move your cursor or finger over the letters. It clicks 20 times a second.',
      clicked: (s) => `100 clicks in ${s} s.`,
    },
  };
  const T = (k) => TXT[root.lang === 'en' ? 'en' : 'pl'][k];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, p) => a + (b - a) * p;

  /* ---------- Bufor ostatnich 10 s ruchów (jak w Replay) ---------- */
  const KEEP = 10000;
  let track = [];
  const note = (x, y, down) => {
    const t = performance.now();
    track.push({ x, y, down, t });
    if (track.length > 1500 || track[0].t < t - KEEP * 1.5) track = track.filter((p) => p.t > t - KEEP);
  };
  const passive = { passive: true, capture: true };
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') note(e.clientX, e.clientY, false); }, passive);
  window.addEventListener('pointerdown', (e) => note(e.clientX, e.clientY, true), passive);
  window.addEventListener('touchmove', (e) => note(e.touches[0].clientX, e.touches[0].clientY, false), passive);

  /* ---------- Scena: płótno nad nagłówkiem i banerem ---------- */
  let S = null; // trwający pokaz

  function open(id) {
    const hero = view.querySelector('.hero');
    const verbs = hero && hero.querySelector('.verbs');
    if (!verbs) return null;
    const cv = document.createElement('canvas');
    cv.className = 'act';
    cv.setAttribute('aria-hidden', 'true');
    const hud = document.createElement('div');
    hud.className = 'act-hud';
    hud.innerHTML = `<p role="status"></p><b aria-hidden="true"></b><button type="button" class="btn btn--ghost">${T('stop')} <kbd aria-hidden="true">Esc</kbd></button>`;
    hero.querySelector('.home__head').append(hud);
    hero.append(cv);
    hero.dataset.act = id;
    const s = {
      id, hero, verbs, cv, hud, g: cv.getContext('2d'), letters: [], raf: 0, timer: 0, last: 0,
      ptr: null, keys: 0, ended: false,
      say: (m) => { hud.firstChild.textContent = m; },
      count: (m) => { hud.children[1].textContent = m; },
    };
    hud.lastChild.addEventListener('click', () => finish(''));
    return s;
  }
  function size(s, w, h) {
    const d = Math.min(2, window.devicePixelRatio || 1);
    s.W = w; s.H = h;
    s.cv.width = Math.round(w * d); s.cv.height = Math.round(h * d);
    s.cv.style.width = `${w}px`; s.cv.style.height = `${h}px`;
    s.g.setTransform(d, 0, 0, d, 0, 0);
  }
  // Każda litera dostaje swoje miejsce z układu strony, więc płótno zaczyna dokładnie tam, gdzie był tekst.
  function measure(s) {
    s.hero.classList.add('is-measuring');
    const o = s.hero.getBoundingClientRect();
    size(s, o.width, o.height);
    const cs = getComputedStyle(s.verbs);
    s.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    s.color = cs.color;
    s.g.font = s.font;
    s.g.textAlign = 'center';
    s.verbs.querySelectorAll('.verb').forEach((v, word) => {
      const alpha = Number(getComputedStyle(v).opacity);
      const a1 = v.style.getPropertyValue('--a1').trim();
      v.querySelectorAll('.ch').forEach((el) => {
        const c = el.textContent;
        const r = el.getBoundingClientRect();
        const m = s.g.measureText(c);
        const up = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent;
        const base = r.top - o.top + (r.height - up - dn) / 2 + up;
        const top = base - m.actualBoundingBoxAscent, bot = base + m.actualBoundingBoxDescent;
        const hx = r.left - o.left + r.width / 2, hy = (top + bot) / 2;
        s.letters.push({
          c, word, a1, dot: c === '.', on: v.classList.contains('is-on'), hx, hy, x: hx, y: hy, dy: base - hy,
          w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h: bot - top,
          vx: 0, vy: 0, r: 0, vr: 0, k: 1, alpha, tint: 0, state: 0,
        });
      });
    });
    s.hero.classList.remove('is-measuring');
  }
  function glyph(s, l) {
    if (l.alpha <= 0.01 || l.k <= 0.01) return;
    const g = s.g;
    g.save();
    g.translate(l.x, l.y);
    if (l.r) g.rotate(l.r);
    if (l.k !== 1) g.scale(l.k, l.k);
    g.globalAlpha = clamp(l.alpha, 0, 1);
    g.fillStyle = s.color;
    g.fillText(l.c, 0, l.dy);
    if (l.tint > 0.01) { g.globalAlpha *= clamp(l.tint, 0, 1); g.fillStyle = `color-mix(in srgb, ${l.a1} 65%, #fff)`; g.fillText(l.c, 0, l.dy); }
    g.restore();
  }

  // Jasność wybranego i pozostałych słów, tak jak w zwykłym nagłówku.
  const settle = (l, dt) => { l.alpha += ((l.on ? 1 : 0.5) - l.alpha) * Math.min(1, dt * 7); };

  function begin(s, act) {
    s.act = act;
    s.hero.classList.add('is-acting');
    s.last = performance.now();
    s.raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    if (!S) return;
    const s = S;
    if (!s.hero.isConnected) { close(); return; }
    const dt = Math.min(0.034, Math.max(0, (now - s.last) / 1000));
    s.last = now;
    s.g.clearRect(0, 0, s.W, s.H);
    s.act(dt, now);
    if (S === s && s.act) s.raf = requestAnimationFrame(loop);
  }
  function close() {
    const s = S;
    if (!s) return;
    S = null;
    cancelAnimationFrame(s.raf);
    clearTimeout(s.timer);
    if (s.hud.contains(document.activeElement)) s.verbs.querySelector('.verb.is-on')?.focus({ preventScroll: true });
    s.cv.remove(); s.hud.remove();
    s.hero.classList.remove('is-acting');
    delete s.hero.dataset.act;
    const spot = s.hero.querySelector('.spot');
    if (spot) spot.inert = false;
    lift(null);
  }
  // Koniec pokazu: litery wracają na miejsce, a wynik zostaje jeszcze chwilę.
  function finish(msg) {
    const s = S;
    if (!s || s.ended) return;
    s.ended = true;
    s.say(msg); s.count('');
    lift(null);
    const rest = () => {
      if (S !== s) return;
      s.act = null;
      s.g.clearRect(0, 0, s.W, s.H);
      s.hero.classList.remove('is-acting');
      s.hero.dataset.act = 'done';
      const spot = s.hero.querySelector('.spot');
      if (spot) spot.inert = false;
      if (msg) s.timer = setTimeout(close, 3200); else close();
    };
    if (!s.letters.length) { rest(); return; }
    s.letters.forEach((l, i) => {
      l.from = { x: l.x, y: l.y, r: Math.atan2(Math.sin(l.r), Math.cos(l.r)), k: l.k, a: l.alpha };
      l.wait = i * 0.014;
    });
    let t = 0;
    s.act = (dt) => {
      t += dt;
      let busy = false;
      for (const l of s.letters) {
        const p = clamp((t - l.wait) / 0.6, 0, 1);
        const q = 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2; // z lekkim przeskokiem
        if (p < 1) busy = true;
        l.x = lerp(l.from.x, l.hx, q); l.y = lerp(l.from.y, l.hy, q);
        l.r = lerp(l.from.r, 0, q); l.k = Math.max(0, lerp(l.from.k, 1, q));
        l.alpha = lerp(l.from.a, l.on ? 1 : 0.5, p); l.tint *= 0.92;
        glyph(s, l);
      }
      if (!busy) rest();
    };
  }

  /* ---------- Graj: litery to klocki, kropka to piłka ---------- */
  function play(s) {
    const o = s.hero.getBoundingClientRect();
    // Paletka musi być widoczna: na niskim ekranie podłoga jest wyżej niż dół banera.
    const low = Math.max(...s.letters.map((l) => l.hy + l.h / 2));
    const floor = clamp(window.innerHeight - o.top - 12, low + 150, s.H - 6);
    const small = s.W < 600;
    const pad = { x: s.W / 2, w: small ? 92 : 140, y: floor - 12 };
    const dot = s.letters.find((l) => l.dot && l.on) || s.letters.find((l) => l.dot);
    const bricks = s.letters.filter((l) => !l.dot);
    const R = small ? 7 : 10;
    const ball = { x: dot.hx, y: dot.hy, vx: 0, vy: 0, hold: 0 };
    dot.alpha = 0;
    s.hero.querySelector('.spot').inert = true;
    let balls = 3, left = bricks.length, time = 0, speed = small ? 330 : 520;
    const show = () => s.count(T('playLeft')(left, balls));
    // Piłka leci najpierw spokojnie w stronę paletki, żeby zdążyć się ustawić.
    const serve = () => { const a = Math.atan2(pad.y - ball.y, clamp(pad.x, 40, s.W - 40) - ball.x); ball.vx = Math.cos(a) * speed * 0.55; ball.vy = Math.sin(a) * speed * 0.55; };
    s.say(T('play')); show(); serve();

    const knock = (l) => {
      l.state = 1; l.tint = 1;
      l.vx = ball.vx * 0.25 + rnd(-60, 60); l.vy = -rnd(120, 260); l.vr = rnd(-5, 5);
    };
    begin(s, (dt) => {
      time += dt;
      if (s.keys) { pad.x += s.keys * dt * 900; s.ptr = null; } else if (s.ptr) pad.x += (s.ptr.x - pad.x) * Math.min(1, dt * 22);
      pad.x = clamp(pad.x, pad.w / 2, s.W - pad.w / 2);

      const steps = Math.ceil((Math.hypot(ball.vx, ball.vy) * dt) / 5) || 1;
      for (let n = 0; n < steps && !s.ended; n++) {
        ball.x += (ball.vx * dt) / steps; ball.y += (ball.vy * dt) / steps;
        if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); }
        if (ball.x > s.W - R) { ball.x = s.W - R; ball.vx = -Math.abs(ball.vx); }
        if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
        if (ball.vy > 0 && ball.y > pad.y - R - 5 && ball.y < pad.y + 10 && Math.abs(ball.x - pad.x) < pad.w / 2 + R) {
          const a = clamp((ball.x - pad.x) / (pad.w / 2), -1, 1) * 1.05;
          speed = Math.min(speed * 1.015, small ? 470 : 760);
          ball.vx = Math.sin(a) * speed; ball.vy = -Math.cos(a) * speed; ball.y = pad.y - R - 5;
        }
        for (const l of bricks) {
          if (l.state) continue;
          const hw = Math.max(l.w / 2, 7) + R, hh = l.h / 2 + R;
          const dx = ball.x - l.hx, dy = ball.y - l.hy;
          if (Math.abs(dx) >= hw || Math.abs(dy) >= hh) continue;
          if (hw - Math.abs(dx) < hh - Math.abs(dy)) ball.vx = Math.abs(ball.vx) * (Math.sign(dx) || 1);
          else ball.vy = Math.abs(ball.vy) * (Math.sign(dy) || 1);
          // Zbyt płaski lot trwałby w nieskończoność.
          const v = Math.hypot(ball.vx, ball.vy);
          if (Math.abs(ball.vy) < v * 0.22) { ball.vy = (Math.sign(ball.vy) || 1) * v * 0.22; ball.vx = Math.sign(ball.vx) * v * 0.975; }
          knock(l); left--; show();
          if (!bricks.some((b) => b.word === l.word && !b.state)) s.letters.forEach((d) => { if (d.dot && d !== dot && d.word === l.word) knock(d); });
          break;
        }
        if (ball.y > floor + 30) {
          balls--; show();
          if (!balls) { finish(T('lost')(bricks.length - left, bricks.length)); return; }
          ball.x = pad.x; ball.y = low + 20; ball.vx = 0; ball.vy = 0; ball.hold = 0.6;
        }
        if (ball.hold > 0) { ball.hold -= dt; if (ball.hold <= 0) serve(); break; }
      }
      for (const l of s.letters) {
        if (l === dot) continue;
        if (l.state) {
          l.vy += 1500 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.r += l.vr * dt;
          l.alpha = Math.max(0, l.alpha - dt * 0.9);
        } else l.alpha = Math.min(1, l.alpha + dt * 2);
        glyph(s, l);
      }
      const g = s.g;
      g.fillStyle = s.color;
      g.beginPath(); g.arc(ball.x, ball.y, R, 0, 7); g.fill();
      g.fillStyle = `color-mix(in srgb, ${dot.a1} 70%, #fff)`;
      g.beginPath(); g.roundRect(pad.x - pad.w / 2, pad.y - 5, pad.w, 10, 5); g.fill();
      if (!left) { dot.x = ball.x; dot.y = ball.y; finish(T('won')(Math.round(time))); }
    });
  }

  /* ---------- Pobieraj: litery wpadają do przycisku „Pobierz” ---------- */
  function fetchAll(s) {
    const btn = s.hero.querySelector('.spot__slide.is-active [data-download]');
    const queue = s.letters.slice();
    const all = queue.length;
    let fly = [], done = 0, wait = 0.25;
    s.say(T('get'));
    begin(s, (dt) => {
      const o = s.hero.getBoundingClientRect(), r = btn.getBoundingClientRect();
      const bx = r.left - o.left, by = r.top - o.top;
      const start = (l) => { queue.splice(queue.indexOf(l), 1); l.t = 0; l.sx = l.x; l.sy = l.y; l.spin = rnd(-1.6, 1.6); fly.push(l); };
      if (s.ptr) queue.filter((l) => Math.abs(l.x - s.ptr.x) < l.w / 2 + 4 && Math.abs(l.y - s.ptr.y) < l.h / 2 + 8).forEach(start);
      wait -= dt;
      if (wait <= 0 && queue.length) { wait = 0.1; start(queue[0]); }
      for (const l of queue) { settle(l, dt); glyph(s, l); }
      for (const l of fly) {
        l.t = Math.min(1, l.t + dt / 0.85);
        const p = l.t * l.t * (3 - 2 * l.t), q = l.t ** 3;
        l.x = lerp(l.sx, bx + r.width / 2, p);
        l.y = lerp(l.sy, by + r.height / 2, q);
        l.r = l.spin * p; l.k = lerp(1, 0.1, q); l.tint = p; l.alpha = Math.min(1, l.alpha + dt * 4);
        if (l.t < 1) glyph(s, l); else done++;
      }
      fly = fly.filter((l) => l.t < 1);
      s.count(`${done} / ${all}`);
      // Postęp biegnie po krawędzi przycisku.
      const g = s.g, w = r.width + 8, h = r.height + 8, rad = Math.min(h / 2, 15);
      const len = 2 * (w + h) - 8 * rad + 2 * Math.PI * rad;
      g.save();
      g.lineWidth = 3; g.lineCap = 'round';
      g.strokeStyle = '#ffffff24';
      g.beginPath(); g.roundRect(bx - 4, by - 4, w, h, rad); g.stroke();
      if (done) { g.strokeStyle = '#fff'; g.setLineDash([(len * done) / all, len]); g.stroke(); }
      g.restore();
      if (done === all) finish(T('got'));
    });
  }

  /* ---------- Nagrywaj: powtórka ostatnich 10 s ---------- */
  // Litery nagłówka unoszą się także pod odtwarzanym kursorem.
  function lift(p) {
    view.querySelectorAll('.verbs .ch').forEach((c) => {
      if (!p) { c.style.setProperty('--lift', 0); return; }
      const r = c.getBoundingClientRect();
      c.style.setProperty('--lift', Math.max(0, 1 - Math.hypot(p.x - r.left - r.width / 2, p.y - r.top - r.height / 2) / 90).toFixed(3));
    });
  }
  const ARROW = new Path2D('M0 0v19l5-4.6 3.4 7.6 3.3-1.5L8.4 13H15z');
  function arrow(g, x, y, k, fill) {
    g.save();
    g.translate(x, y); g.scale(k, k);
    g.fillStyle = fill; g.strokeStyle = '#0e0d10'; g.lineWidth = 1.5; g.lineJoin = 'round';
    g.fill(ARROW); g.stroke(ARROW);
    g.restore();
  }
  function rewind(s) {
    const t1 = performance.now();
    const pts = track.filter((p) => p.t > t1 - KEEP);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (pts.length < 4 || len < 120) {
      s.say(T('recNone'));
      s.hero.dataset.act = 'done';
      s.timer = setTimeout(close, 4000);
      return;
    }
    s.cv.classList.add('act--page');
    size(s, root.clientWidth, window.innerHeight);
    const a1 = getComputedStyle(s.verbs.querySelector('.verb.is-on')).getPropertyValue('--a1').trim();
    const tint = `color-mix(in srgb, ${a1} 60%, #fff)`;
    // Bezruch dłuższy niż 0,35 s jest skracany.
    let at = 0;
    const tl = pts.map((p, i) => { if (i) at += Math.min(350, p.t - pts[i - 1].t); return { x: p.x, y: p.y, down: p.down, at }; });
    const back = Math.round((t1 - pts[0].t) / 1000);
    const total = Math.max(at, 1), BACK = 0.9;
    let time = 0;
    s.say(T('rec'));
    begin(s, (dt) => {
      time += dt;
      const rew = time < BACK;
      const now = rew ? total * (1 - time / BACK) ** 2 : Math.min(total, (time - BACK) * 1000 * 1.25);
      let i = tl.findIndex((p) => p.at >= now);
      if (i < 0) i = tl.length - 1;
      const b = tl[i], a = tl[Math.max(0, i - 1)];
      const f = b.at > a.at ? (now - a.at) / (b.at - a.at) : 1;
      const cur = { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
      if (!rew) lift(cur);
      const g = s.g;
      g.lineCap = 'round'; g.lineJoin = 'round';
      // Ślad: cała trasa ledwo widoczna, ostatni odcinek mocno.
      const path = (from, to, end) => { g.beginPath(); for (let k = from; k < to; k++) g.lineTo(tl[k].x, tl[k].y); if (end) g.lineTo(end.x, end.y); g.stroke(); };
      g.strokeStyle = tint; g.lineWidth = 1.5; g.globalAlpha = 0.28; path(0, tl.length);
      for (let k = 0; k < 4; k++) { g.lineWidth = 2 + k; g.globalAlpha = 0.22; path(Math.max(0, i - 28 + k * 7), i, cur); }
      g.globalAlpha = 1;
      for (const p of tl) {
        const age = now - p.at;
        if (!p.down || rew || age < 0 || age > 500) continue;
        g.globalAlpha = 1 - age / 500; g.lineWidth = 3;
        g.beginPath(); g.arc(p.x, p.y, 6 + age * 0.07, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
      arrow(g, cur.x, cur.y, 1.35, tint);
      // Oś czasu na dole okna
      const w = Math.min(520, s.W - 32), x = (s.W - w) / 2, y = s.H - 76;
      g.fillStyle = '#16151af2'; g.strokeStyle = '#ffffff24'; g.lineWidth = 1;
      g.beginPath(); g.roundRect(x, y, w, 52, 14); g.fill(); g.stroke();
      g.font = `600 14px ${getComputedStyle(document.body).fontFamily}`;
      g.fillStyle = s.color; g.textBaseline = 'middle';
      g.textAlign = 'left'; g.fillText(`−${back} s`, x + 18, y + 27);
      g.textAlign = 'right'; g.fillText(T('now'), x + w - 18, y + 27);
      const bx = x + 70, bw = w - 146;
      g.fillStyle = '#ffffff24'; g.beginPath(); g.roundRect(bx, y + 24, bw, 4, 2); g.fill();
      g.fillStyle = tint; g.beginPath(); g.roundRect(bx, y + 24, (bw * now) / total, 4, 2); g.fill();
      g.beginPath(); g.arc(bx + (bw * now) / total, y + 26, 7, 0, 7); g.fill();
      if (!rew && now >= total) finish(T('recEnd'));
    });
    s.color = getComputedStyle(s.verbs).color;
  }

  /* ---------- Klikaj: 20 kliknięć na sekundę pod kursorem ---------- */
  function clicker(s) {
    const LIMIT = 100;
    const rings = [], t0 = performance.now();
    let n = 0, acc = 0, time = 0;
    s.ptr = null;
    s.say(T('click'));
    const a1 = s.letters.find((l) => l.on).a1;
    begin(s, (dt) => {
      time += dt; acc += dt;
      // Dopóki nikt nie rusza kursorem, klika sam wzdłuż słów.
      const seq = s.letters[Math.floor(time * 7) % s.letters.length], nxt = s.letters[(Math.floor(time * 7) + 1) % s.letters.length];
      const c = s.ptr || { x: lerp(seq.hx, nxt.hx, (time * 7) % 1), y: lerp(seq.hy, nxt.hy, (time * 7) % 1) };
      while (acc >= 0.05 && n < LIMIT) {
        acc -= 0.05; n++;
        rings.push({ x: c.x, y: c.y, t: 0 });
        for (const l of s.letters) {
          const dx = l.x - c.x, dy = l.y - c.y, d = Math.hypot(dx, dy), reach = s.W < 600 ? 60 : 110;
          if (d > reach) continue;
          const f = (1 - d / reach) * (s.W < 600 ? 260 : 460);
          l.vx += (dx / (d || 1)) * f + rnd(-30, 30); l.vy += (dy / (d || 1)) * f + rnd(-30, 30);
          l.vr += rnd(-5, 5); l.tint = Math.max(l.tint, 1.15 - d / reach);
        }
      }
      s.count(`${n} / ${LIMIT}`);
      for (const l of s.letters) {
        l.vx += ((l.hx - l.x) * 190 - l.vx * 9) * dt; l.vy += ((l.hy - l.y) * 190 - l.vy * 9) * dt;
        l.vr += (-l.r * 160 - l.vr * 9) * dt;
        l.x += l.vx * dt; l.y += l.vy * dt; l.r += l.vr * dt; l.tint *= 1 - dt * 3; settle(l, dt);
        glyph(s, l);
      }
      const g = s.g;
      g.strokeStyle = `color-mix(in srgb, ${a1} 65%, #fff)`; g.lineWidth = 2.5;
      for (const r of rings) {
        r.t += dt / 0.4;
        if (r.t >= 1) continue;
        g.globalAlpha = 1 - r.t; g.beginPath(); g.arc(r.x, r.y, 6 + r.t * 30, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
      while (rings.length && rings[0].t >= 1) rings.shift();
      arrow(g, c.x, c.y, 1.5, `color-mix(in srgb, ${a1} 65%, #fff)`);
      if (n >= LIMIT && !rings.length) finish(T('clicked')(Math.round((performance.now() - t0) / 1000)));
    });
  }

  /* ---------- Sterowanie ---------- */
  const ACTS = { xylos: play, 'downloader-studio': fetchAll, replay: rewind, autoclicker: clicker };

  view.addEventListener('click', (e) => {
    const v = e.target.closest('.verb');
    if (!v) return;
    const id = window.APPS[Number(v.dataset.spot)].id;
    close();
    if (!ACTS[id]) return;
    const hero = view.querySelector('.hero');
    // W grze potrzebne jest miejsce pod literami.
    if (id === 'xylos' && window.innerHeight - v.closest('.verbs').getBoundingClientRect().bottom < 260) {
      const nav = document.getElementById('nav');
      window.scrollTo({ top: window.scrollY + hero.getBoundingClientRect().top - (nav ? nav.offsetHeight : 0) - 12, behavior: 'instant' });
    }
    S = open(id);
    if (!S) return;
    if (id !== 'replay') measure(S);
    ACTS[id](S);
  });

  const aim = (e) => {
    if (!S || !S.act || !e.target.closest || !e.target.closest('.hero')) return;
    const o = S.hero.getBoundingClientRect();
    S.ptr = { x: e.clientX - o.left, y: e.clientY - o.top };
  };
  window.addEventListener('pointermove', aim, { passive: true });
  window.addEventListener('pointerdown', aim, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (!S || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); if (S.act) finish(''); else close(); return; }
    if (S.id === 'xylos' && S.act && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopImmediatePropagation(); S.keys = e.key === 'ArrowLeft' ? -1 : 1; }
  }, true);
  document.addEventListener('keyup', (e) => { if (S && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) S.keys = 0; });
  let width = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; close(); } });
  // Zmiana strony lub języka przerysowuje widok i kończy pokaz.
  new MutationObserver(() => { if (S && !S.hero.isConnected) close(); }).observe(view, { childList: true });
})();
