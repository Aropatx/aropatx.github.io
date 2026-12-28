/* =========================================================
   WebGL: płynne złote tło (shader) i ikony aplikacji
   zbudowane z tysięcy cząsteczek 3D.
   Bez WebGL albo przy „ogranicz ruch” strona wygląda jak wcześniej.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const view = document.getElementById('view');
  const ptr = { x: window.innerWidth * 0.62, y: window.innerHeight * 0.3, sx: window.innerWidth * 0.62, sy: window.innerHeight * 0.3, on: false };
  window.addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.on = false; });

  const hex = (h, fb) => {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}/i.test(h)) return fb;
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };
  function shader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  /* =========================================================
     1. Tło: płynne złoto z kolorami aktywnej aplikacji
     ========================================================= */
  (function background() {
    const bg = document.querySelector('.bg');
    if (!bg) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'bg__gl';
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    let prog;
    try {
      prog = program(gl, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', `
        precision mediump float;
        uniform vec2 r; uniform float t; uniform vec2 m; uniform vec3 a1; uniform vec3 a2; uniform float mi;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);
          for(int i=0;i<4;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
        void main(){
          vec2 uv=gl_FragCoord.xy/r;
          vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
          vec2 mp=(m-.5*r)/r.y;
          float tt=t*.035;
          vec2 dm=p-mp; float md=length(dm);
          p+=dm*.12*exp(-md*md*5.)*mi;
          vec2 q=vec2(fbm(p*1.5+tt),fbm(p*1.5-tt+3.1));
          vec2 w=vec2(fbm(p*1.2+2.*q+vec2(1.7,9.2)+tt*1.4),fbm(p*1.2+2.*q+vec2(8.3,2.8)-tt));
          float f=fbm(p*1.1+2.4*w);
          vec3 col=vec3(.052,.048,.06);
          col=mix(col,a2*.42,smoothstep(.38,.95,f)*.6);
          col=mix(col,a1*.62,smoothstep(.5,.95,w.x*f*1.7)*.5);
          vec3 gold=vec3(.86,.68,.26);
          float vein=smoothstep(.03,0.,abs(f-.56-.04*sin(t*.25)));
          float vein2=smoothstep(.012,0.,abs(w.y-.6+.03*cos(t*.2)));
          col+=gold*(vein*.09+vein2*.04);
          col+=mix(gold,a1,.45)*exp(-md*md*7.)*.1*mi;
          col*=.7+.55*smoothstep(1.5,0.,length(uv-vec2(.68,1.08)));
          col*=1.-.42*length(uv-vec2(.5,.45));
          col+=(h(gl_FragCoord.xy+fract(t*7.)*91.)-.5)*.022;
          gl_FragColor=vec4(col,1.);
        }`);
    } catch (e) { return; }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ['r', 't', 'm', 'a1', 'a2', 'mi'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });

    let SCALE = 0.5, gap = 33; // ~30 kl./s wystarczy na tło
    let W = 0, H = 0;
    function resize() {
      W = Math.max(1, Math.round(window.innerWidth * SCALE));
      H = Math.max(1, Math.round(window.innerHeight * SCALE));
      canvas.width = W; canvas.height = H;
      gl.viewport(0, 0, W, H);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    bg.prepend(canvas);
    root.classList.add('gl-on');

    const c1 = [0.83, 0.69, 0.22], c2 = [0.48, 0.35, 0.11];
    let mi = 0, last = 0;
    const t0 = performance.now();
    function draw(now) {
      const s = root.style;
      const g1 = hex(s.getPropertyValue('--pa1'), [0.83, 0.69, 0.22]);
      const g2 = hex(s.getPropertyValue('--pa2'), [0.48, 0.35, 0.11]);
      for (let i = 0; i < 3; i++) { c1[i] += (g1[i] - c1[i]) * 0.04; c2[i] += (g2[i] - c2[i]) * 0.04; }
      ptr.sx += (ptr.x - ptr.sx) * 0.06; ptr.sy += (ptr.y - ptr.sy) * 0.06;
      mi += ((ptr.on && fine ? 1 : 0) - mi) * 0.05;
      gl.uniform2f(U.r, W, H);
      gl.uniform1f(U.t, (now - t0) / 1000 + 40);
      gl.uniform2f(U.m, ptr.sx * SCALE, H - ptr.sy * SCALE);
      gl.uniform3fv(U.a1, c1);
      gl.uniform3fv(U.a2, c2);
      gl.uniform1f(U.mi, mi);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (reduce) { draw(t0); return; }
    // Gdy komputer nie nadąża (poniżej ~40 kl./s przez 1,5 s po starcie), tło liczy się rzadziej
    // i w niższej rozdzielczości, a klasa .lite zatrzymuje cyfry w effects.js.
    let prev = 0, slow = 0, seen = 0;
    function measure(now) {
      const d = now - prev; prev = now;
      if (root.classList.contains('lite') || now - t0 < 2500 || d > 250) return;
      seen++; if (d > 25) slow++;
      if (seen < 60) return;
      if (slow > 40) { root.classList.add('lite'); SCALE = 0.3; gap = 80; resize(); }
      seen = slow = 0;
    }
    document.addEventListener('visibilitychange', () => { seen = slow = 0; });
    (function loop(now) {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      measure(now);
      if (now - last < gap) return;
      last = now;
      draw(now);
    })(t0);
  })();

  /* =========================================================
     2. Ikony aplikacji z cząsteczek 3D
     ========================================================= */
  if (reduce || !view) return;

  const N = 4200;
  const G = 72; // siatka próbkowania ikony
  const canvas = document.createElement('canvas');
  canvas.className = 'swarm';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, depth: false });
  if (!gl) return;
  let prog;
  try {
    prog = program(gl, `
      attribute vec3 p; attribute vec4 c;
      uniform vec2 res; uniform float ps; uniform vec2 rot;
      varying vec4 vc;
      void main(){
        vec3 q=p;
        float cy=cos(rot.y),sy=sin(rot.y); q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);
        float cx=cos(rot.x),sx=sin(rot.x); q=vec3(q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z);
        float k=700./(700.+q.z);
        vec2 s=q.xy*k;
        gl_Position=vec4(s.x/(res.x*.5),-s.y/(res.y*.5),0.,1.);
        gl_PointSize=ps*k;
        vc=c;
      }`, `
      precision mediump float; varying vec4 vc;
      void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d); if(r>.25) discard; gl_FragColor=vec4(vc.rgb, vc.a*smoothstep(.25,.12,r)); }`);
  } catch (e) { return; }
  const posBuf = gl.createBuffer();
  const colBuf = gl.createBuffer();
  const aP = gl.getAttribLocation(prog, 'p');
  const aC = gl.getAttribLocation(prog, 'c');
  const uRes = gl.getUniformLocation(prog, 'res');
  const uPs = gl.getUniformLocation(prog, 'ps');
  const uRot = gl.getUniformLocation(prog, 'rot');
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const tgt = new Float32Array(N * 3);
  const col = new Float32Array(N * 4);
  const tcol = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 900;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 900;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 900;
  }

  const cache = new Map();
  function sample(src) {
    if (cache.has(src)) return cache.get(src);
    const pr = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = G;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, G, G);
        let d;
        try { d = x.getImageData(0, 0, G, G).data; } catch (e) { resolve(null); return; }
        const pts = [];
        for (let y = 0; y < G; y++) {
          for (let xx = 0; xx < G; xx++) {
            const k = (y * G + xx) * 4;
            if (d[k + 3] < 140) continue;
            const r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255;
            pts.push([xx / (G - 1) - 0.5, y / (G - 1) - 0.5, 0.2126 * r + 0.7152 * g + 0.0722 * b, r, g, b]);
          }
        }
        resolve(pts.length ? pts : null);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    cache.set(src, pr);
    return pr;
  }

  let host = null, img = null, size = 0, W = 0, H = 0, dpr = 1, running = false, visible = true;
  let current = '', settle = 0;
  const rot = { x: 0, y: 0 };

  function layout() {
    if (!host || !img) return;
    const hr = { width: host.offsetWidth, height: host.offsetHeight };
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(hr.width * 1.6); H = Math.round(hr.height * 1.6);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    size = img.offsetWidth || hr.width * 0.56;
  }

  async function morph(src, mode) {
    const pts = await sample(src);
    if (!pts || current !== src) return;
    const s = size;
    const order = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = order[i]; order[i] = order[j]; order[j] = t; }
    for (let n = 0; n < N; n++) {
      const i = order[n];
      const p = pts[n < pts.length ? n : (Math.random() * pts.length) | 0];
      const jit = s / G * 0.35;
      tgt[i * 3] = p[0] * s + (Math.random() - 0.5) * jit;
      tgt[i * 3 + 1] = p[1] * s + (Math.random() - 0.5) * jit;
      tgt[i * 3 + 2] = -(p[2] - 0.45) * s * 0.22;
      tcol[i * 4] = p[3]; tcol[i * 4 + 1] = p[4]; tcol[i * 4 + 2] = p[5]; tcol[i * 4 + 3] = 1;
      if (mode === 'snap') {
        pos[i * 3] = tgt[i * 3]; pos[i * 3 + 1] = tgt[i * 3 + 1]; pos[i * 3 + 2] = tgt[i * 3 + 2];
        vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0;
        col[i * 4] = p[3]; col[i * 4 + 1] = p[4]; col[i * 4 + 2] = p[5]; col[i * 4 + 3] = 1;
      } else if (mode === 'burst') {
        const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI;
        const f = 6 + Math.random() * 14;
        vel[i * 3] += Math.cos(a) * Math.cos(b) * f;
        vel[i * 3 + 1] += Math.sin(a) * Math.cos(b) * f;
        vel[i * 3 + 2] += Math.sin(b) * f;
      }
    }
    settle = mode === 'snap' ? 1 : 0;
    host.classList.add('has-swarm');
    start();
  }

  function frame(now) {
    if (!running) return;
    if (!visible || !host) { running = false; return; } // wraca przez start(), gdy ikona znów jest na ekranie
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const t = now / 1000;
    settle = Math.min(1, settle + 0.006);
    const k = 0.018 + settle * 0.05;
    const damp = 0.86;
    const hr = canvas.getBoundingClientRect();
    const cx = hr.left + hr.width / 2, cy = hr.top + hr.height / 2;
    const near = ptr.on && fine;
    const mx = ptr.x - cx, my = ptr.y - cy;
    const close = near && Math.abs(mx) < hr.width * 1.6 && Math.abs(my) < hr.height * 1.2;
    const tx = close ? Math.max(-1, Math.min(1, mx / hr.width)) : Math.sin(t * 0.5) * 0.4;
    const ty = close ? Math.max(-1, Math.min(1, my / hr.height)) : Math.cos(t * 0.4) * 0.25;
    rot.y += (tx * 0.45 - rot.y) * 0.05;
    rot.x += (-ty * 0.3 - rot.x) * 0.05;
    const R = size * 0.32, R2 = R * R;
    const mouseIn = near && Math.abs(mx) < hr.width && Math.abs(my) < hr.height;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      let ax = (tgt[j] - pos[j]) * k, ay = (tgt[j + 1] - pos[j + 1]) * k, az = (tgt[j + 2] - pos[j + 2]) * k;
      if (mouseIn) {
        const dx = pos[j] - mx, dy = pos[j + 1] - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const f = (1 - d2 / R2) * 3.2 / (Math.sqrt(d2) + 1);
          ax += dx * f; ay += dy * f; az += f * 6;
        }
      }
      vel[j] = (vel[j] + ax) * damp; vel[j + 1] = (vel[j + 1] + ay) * damp; vel[j + 2] = (vel[j + 2] + az) * damp;
      pos[j] += vel[j]; pos[j + 1] += vel[j + 1];
      pos[j + 2] += vel[j + 2] + Math.sin(t * 1.6 + i * 0.37) * 0.05;
      const c = i * 4;
      col[c] += (tcol[c] - col[c]) * 0.05; col[c + 1] += (tcol[c + 1] - col[c + 1]) * 0.05;
      col[c + 2] += (tcol[c + 2] - col[c + 2]) * 0.05; col[c + 3] += (tcol[c + 3] - col[c + 3]) * 0.05;
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aC);
    gl.vertexAttribPointer(aC, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uPs, (size / G) * 1.9 * dpr);
    gl.uniform2f(uRot, rot.x, rot.y);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  function start() { if (!running) { running = true; requestAnimationFrame(frame); } }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && host && current) start(); }, { threshold: 0 });
  io.observe(canvas);

  let firstHome = true;
  function attach() {
    const art = view.querySelector('.spot__slide.is-active .app-art, .banner .app-art');
    if (!art) { if (host) host.classList.remove('has-swarm'); host = null; canvas.remove(); return; }
    const im = art.querySelector('img');
    if (!im || art.getBoundingClientRect().width < 120) { canvas.remove(); host = null; return; }
    const src = im.getAttribute('src');
    const prevHost = host;
    const moved = host !== art;
    if (!moved && src === current) return;
    if (prevHost && prevHost !== art) prevHost.classList.remove('has-swarm');
    host = art; img = im;
    art.append(canvas);
    layout();
    const isBanner = !!art.closest('.banner');
    let mode;
    if (isBanner) mode = 'snap';
    else if (firstHome || !current) mode = 'assemble';
    else mode = 'burst';
    firstHome = false;
    current = src;
    if (isBanner) setTimeout(() => { if (current === src) morph(src, 'snap'); }, 650);
    else morph(src, mode);
  }

  let q = false;
  const schedule = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; attach(); }); };
  new MutationObserver((list) => {
    for (const m of list) {
      if ((m.type === 'childList' && m.target === view) || (m.type === 'attributes' && m.target.classList && m.target.classList.contains('spot__slide'))) { schedule(); return; }
    }
  }).observe(view, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (host && host.isConnected) { layout(); morph(current, 'snap'); } else schedule(); }, 200); });
  schedule();
})();
