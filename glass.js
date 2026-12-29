/* Fine cards (glass.css): on for everyone, plus the tilt and moving light under a mouse. ?glass=off in a link shows the flat cards for that visit, ?glass=fine brings these back. */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'skyline_glass', q = (/[?&]glass=(fine|off)(?:&|$)/.exec(location.search) || [])[1];
  function get() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  if (q) try { sessionStorage.setItem(KEY, q); } catch (e) {}
  q = q || get() || 'fine';
  if (q !== 'off') root.setAttribute('data-sky-glass', q);
  /* the border beam (glass.css): a card gets its travelling light when it comes on the screen and loses it when it leaves. Cards are drawn late
     and redrawn, so new ones are looked for now and then. Left out: text panels and small tiles. */
  if (window.IntersectionObserver && window.WeakSet && window.matchMedia && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // the turning square is as wide as the card's diagonal, in steps of 100 px; a panel that opens gets a bigger one
    var fit = function (i, w, h) { var d = Math.ceil((Math.sqrt(w * w + h * h) + 8) / 100) * 100; if (i._d !== d) { i._d = d; i.style.setProperty('--sky-dia', d + 'px'); } };
    var ro = window.ResizeObserver ? new ResizeObserver(function (list) { list.forEach(function (e) { if (e.target.offsetWidth) fit(e.target, e.target.offsetWidth, e.target.offsetHeight); }); }) : null;
    var seen = new WeakSet(), n = 0, io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        var c = e.target, r = e.boundingClientRect, on = e.isIntersecting && r.width > 110 && r.height > 90 && !root.hasAttribute('data-fest'), i = c._beam;
        if (on) {
          if (!i) { i = c._beam = document.createElement('i'); i.className = 'sky-beam'; i.setAttribute('aria-hidden', 'true'); i.appendChild(document.createElement('b')); i.style.setProperty('--sky-d', (-(n++ * 1.3) % 7).toFixed(1) + 's'); }
          fit(i, r.width, r.height); if (i.parentNode !== c) { c.appendChild(i); if (ro) ro.observe(i); }
        } else if (i && i.parentNode) { if (ro) ro.unobserve(i); i.parentNode.removeChild(i); }
      });
    }, matchMedia('(max-width: 820px)').matches ? { rootMargin: '-42% 0px -42% 0px' } : { threshold: [0, .5] });   // phones: only the card in the middle of the screen
    var find = function () {
      if (document.hidden || !root.hasAttribute('data-sky-glass')) return;
      document.querySelectorAll('.sky-glass:not(.sky-glass--still):not(.sky-glass--panel):not(.sky-glass--bit):not(.sky-num)').forEach(function (c) { if (!seen.has(c)) { seen.add(c); io.observe(c); } });
    };
    setInterval(find, 1200); document.addEventListener('DOMContentLoaded', find);
  }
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
