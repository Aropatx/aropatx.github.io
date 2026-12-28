/* =========================================================
   Scena w banerze aplikacji (STAGES w script.js, wygląd w detail.css).
   Kursor lub palec ustawia --at (0..1): wysuwa książki, dopełnia kolejkę,
   przewija nagranie albo klika kolejne punkty.
   ========================================================= */
(() => {
  'use strict';

  const view = document.getElementById('view');
  if (!view) return;
  let stage = null;

  // Każdy element zna swoje miejsce na scenie: lewa krawędź --x i szerokość --s jako ułamek całości.
  function measure() {
    stage = view.querySelector('.stage');
    if (!stage || !stage.clientWidth) return;
    const W = stage.clientWidth;
    const at = [...stage.querySelectorAll(':scope > i')].map((el) => [el, el.offsetLeft / W, el.offsetWidth / W]);
    at.forEach(([el, x, s]) => { el.style.setProperty('--x', x.toFixed(4)); el.style.setProperty('--s', Math.max(s, 0.001).toFixed(4)); });
  }

  let next = null;
  function move(e) {
    if (!stage || !stage.isConnected || !(e.target.closest && e.target.closest('.banner'))) return;
    const first = next === null;
    next = e.clientX;
    if (first) requestAnimationFrame(() => {
      const r = stage.getBoundingClientRect();
      stage.classList.add('is-live');
      stage.style.setProperty('--at', Math.min(1, Math.max(0, (next - r.left) / r.width)).toFixed(4));
      next = null;
    });
  }
  view.addEventListener('pointermove', move, { passive: true });
  view.addEventListener('pointerdown', move, { passive: true });

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 150); });
  new MutationObserver(measure).observe(view, { childList: true });
  measure();
})();
