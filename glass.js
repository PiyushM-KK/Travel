/* Fine cards (glass.css): on for everyone, plus the tilt and moving light under a mouse. ?glass=off in a link shows the flat cards for that visit, ?glass=fine brings these back. */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'skyline_glass', q = (/[?&]glass=(fine|off)(?:&|$)/.exec(location.search) || [])[1];
  function get() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  if (q) try { sessionStorage.setItem(KEY, q); } catch (e) {}
  q = q || get() || 'fine';
  if (q !== 'off') root.setAttribute('data-sky-glass', q);
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var card = null, x = 0, y = 0, wait = 0;
  function draw() {
    wait = 0; if (!card) return;
    var r = card.getBoundingClientRect(), px = Math.min(1, Math.max(0, (x - r.left) / r.width)), py = Math.min(1, Math.max(0, (y - r.top) / r.height)), k = Math.min(1, 380 / r.width), s = card.style;
    s.setProperty('--sky-ry', ((px - .5) * 3 * k).toFixed(2) + 'deg'); s.setProperty('--sky-rx', ((.5 - py) * 3 * k).toFixed(2) + 'deg');
    s.setProperty('--sky-turn', (215 + (px - .5) * 130 + (py - .5) * 60).toFixed(1) + 'deg'); s.setProperty('--sky-px', (30 + px * 40).toFixed(1) + '%'); s.setProperty('--sky-py', (30 + py * 40).toFixed(1) + '%');
  }
  function leave() { if (card) ['--sky-ry', '--sky-rx', '--sky-turn', '--sky-px', '--sky-py'].forEach(function (p) { card.style.removeProperty(p); }); card = null; }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !root.hasAttribute('data-sky-glass')) return;
    var c = e.target.closest ? e.target.closest('.sky-glass') : null;
    if (c !== card) { leave(); card = c; }
    x = e.clientX; y = e.clientY; if (card && !wait) wait = requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener('pointerleave', leave);
})();
