/* (Changed this file? Raise the ?v= number where index.html links it.)
   Moves the "Window seat" hero (hero-seat.css): one picture as wide as the row, every window shows its own part of it; about
   every 7 seconds the blinds close and open on the next place. index.html draws the markup and calls SkySeat.sync() after it
   draws; the page can be drawn a second time, and the festive homepage can take its place, so sync() always looks for the hero
   that is on the page now and leaves the old one alone.
   The six objects follow the site's theme (theme.js sets data-sky-theme): obj-<name>.webp is Classic, -black and -peacock the
   others; festival days use the black-and-gold set. Only the set on show is downloaded. */
(function () {
  'use strict';
  var BASE = 'images/hero/', V = '?v=1', HOLD = 7000, html = document.documentElement;
  var PLACES = [
    { id: 'kerala', en: 'Kerala', hi: 'केरल', gu: 'કેરળ', y: 50, lit: '#f0ad4e' },
    { id: 'maldives', en: 'Maldives', hi: 'मालदीव', gu: 'માલદીવ્સ', y: 60, lit: '#1fc3dc' },
    { id: 'himachal', en: 'Himachal', hi: 'हिमाचल', gu: 'હિમાચલ', y: 32, lit: '#6ea6f0' },
    { id: 'bali', en: 'Bali', hi: 'बाली', gu: 'બાલી', y: 30, lit: '#ff8f3f' },
    { id: 'kashmir', en: 'Kashmir', hi: 'कश्मीर', gu: 'કાશ્મીર', y: 60, lit: '#6fb1dd' },
    { id: 'rajasthan', en: 'Rajasthan', hi: 'राजस्थान', gu: 'રાજસ્થાન', y: 24, lit: '#f2a53c' }
  ];
  var WORDS = { en: ['Places in the windows', 'Pause the moving view'], hi: ['खिड़कियों में दिखने वाली जगहें', 'चलता दृश्य रोकें'], gu: ['બારીઓમાં દેખાતાં સ્થળો', 'ચાલતું દૃશ્ય રોકો'] };
  function mq(q) { return window.matchMedia ? matchMedia(q) : { matches: false }; }
  var calm = mq('(prefers-reduced-motion: reduce)'), small = mq('(max-width:900px)');
  function view(p) { return BASE + p.id + '.webp' + V; }
  function dress() { if (html.hasAttribute('data-fest')) return '-black'; var t = html.getAttribute('data-sky-theme'); return t === 'black' || t === 'peacock' ? '-' + t : ''; }
  function object(name) { return BASE + 'obj-' + name + dress() + '.webp' + V; }
  function ready(src, then) { var i = new Image(); i.src = src; if (!i.decode) { i.onload = function () { then(true); }; i.onerror = function () { then(false); }; return; } i.decode().then(function () { then(true); }, function () { then(false); }); }

  var S = null;   // the hero on the page now
  function Seat(root) {
    var row = root.querySelector('.ss-row'), links = [].slice.call(row.children), views = [].slice.call(row.querySelectorAll('.ss-gls img')), objs = [].slice.call(row.querySelectorAll('img[data-ob]'));
    var chip = root.querySelector('.ss-place'), name = chip.querySelector('span'), dots = root.querySelector('.ss-dots'), btn = root.querySelector('.ss-pause');
    var k = 0, turn = 0, busy = false, want = -1, dead = false, seen = false, met = false, held = false, hover = false, t = 0, said = '', worn = null, wear = 0, mx = 0, my = 0, tx = 0, ty = 0, run = 0, timers = [];
    var lap = document.createElement('i'); lap.className = 'ss-lap'; lap.setAttribute('aria-hidden', 'true'); lap.appendChild(document.createElement('b'));
    function later(f, ms) { timers.push(setTimeout(function () { if (!dead) f(); }, ms)); if (timers.length > 40) timers.splice(0, 20); }

    dots.textContent = '';
    PLACES.forEach(function (p, i) { var d = document.createElement('button'); d.type = 'button'; d.addEventListener('click', function () { to(i); }); dots.appendChild(d); });

    // each window's part of the picture, measured in the flat layout so the bend of the wall does not break the view apart
    function lay() {
      var W = row.offsetWidth; if (!W) return;
      views.forEach(function (im, i) {
        var g = im.parentNode, x = g.getBoundingClientRect ? links[i].offsetLeft + g.offsetLeft : 0, rows = small.matches ? 2 : 1, second = rows === 2 && i > 2 ? W : 0;
        im.style.width = W * rows * 1.08 + 'px'; im.style.height = g.offsetHeight + 'px'; im.style.left = -x - W * rows * .04 - second + 'px';
      });
    }
    function lang() { var l = root.getAttribute('lang'); return WORDS[l] ? l : 'en'; }
    function words() {
      var l = lang(); said = l; name.textContent = PLACES[k][l];
      dots.setAttribute('aria-label', WORDS[l][0]); btn.setAttribute('aria-label', WORDS[l][1]);
      [].forEach.call(dots.children, function (d, i) { d.setAttribute('aria-label', PLACES[i][l]); d.setAttribute('aria-pressed', String(i === k)); });
    }
    function put() {
      var p = PLACES[k];
      views.forEach(function (im) { im.src = view(p); im.style.setProperty('--y', p.y + '%'); });
      links[k].querySelector('.ss-bez').appendChild(lap); root.style.setProperty('--ss-lit', p.lit);
    }
    function open() { row.classList.remove('shut', 'gleam'); void row.offsetWidth; row.classList.add('gleam'); }
    // the blinds close only when the next picture is ready; a picture that will not load is passed over; a dot pressed meanwhile is next
    function done() { busy = false; t = 0; var n = want; want = -1; if (n >= 0) to(n); }
    function to(n, skipped) {
      if (busy) { want = n; return; } if (n === k) return; busy = true; var mine = ++turn;
      ready(view(PLACES[n]), function (ok) {
        if (dead || mine !== turn) return;
        if (!ok) { if (skipped || want >= 0) done(); else { busy = false; to((n + 1) % PLACES.length, true); if (!busy) t = 0; } return; }
        if (calm.matches) { k = n; put(); words(); done(); return; }
        row.classList.add('shut'); chip.classList.add('up');
        later(function () { k = n; put(); chip.classList.remove('up'); chip.classList.add('dn'); words(); later(function () { open(); chip.classList.remove('dn'); done(); }, 170); }, 1090);
      });
    }
    function drift() { mx += (tx - mx) * .08; my += (ty - my) * .08; row.style.setProperty('--mx', mx.toFixed(2) + 'px'); row.style.setProperty('--my', my.toFixed(2) + 'px'); run = !dead && Math.abs(tx - mx) + Math.abs(ty - my) > .05 ? requestAnimationFrame(drift) : 0; }

    // the objects in the theme's colours: the old picture stays until the new one is ready, then they cross over
    function wearTheme() {
      var d = dress(); if (d === worn) return; var first = worn === null, mine = ++wear; worn = d;
      objs.forEach(function (el) {
        var src = object(el.getAttribute('data-ob'));
        if (first) { el.src = src; return; }
        ready(src, function (ok) {
          if (!ok || dead || mine !== wear) return;
          if (calm.matches || !seen) { el.classList.remove('swap'); el.src = src; return; }
          el.classList.add('swap'); later(function () { if (mine === wear) el.src = src; el.classList.remove('swap'); }, 190);
        });
      });
    }
    function rest() { root.classList.toggle('ss-rest', !seen || held || (html.hasAttribute('data-fest') && html.classList.contains('sky-paused'))); }

    function enter(e) { hover = e.pointerType === 'mouse'; }
    function leave() { hover = false; }
    function move(e) { if (e.pointerType !== 'mouse' || calm.matches || root.classList.contains('ss-rest')) return; tx = (.5 - e.clientX / innerWidth) * 34; ty = (.5 - e.clientY / innerHeight) * 10; if (!run) run = requestAnimationFrame(drift); }
    function press() { held = !held; btn.setAttribute('aria-pressed', String(held)); rest(); }
    row.addEventListener('pointerenter', enter); row.addEventListener('pointerleave', leave); root.addEventListener('pointermove', move); btn.addEventListener('click', press);
    var ro = window.ResizeObserver ? new ResizeObserver(lay) : null; if (ro) ro.observe(row); else addEventListener('resize', lay);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) {
      seen = e[e.length - 1].isIntersecting;
      if (seen && !met && !calm.matches) { met = true; row.classList.add('shut'); later(function () { lay(); open(); }, 420); }
      if (seen) t = 0; rest();
    }) : null; if (io) io.observe(root); else seen = true;

    btn.setAttribute('aria-pressed', 'false'); wearTheme(); put(); words(); lay(); rest();
    this.root = root;
    this.theme = wearTheme;
    this.tick = function (ms) {
      if (lang() !== said) words();
      rest(); if (!root.classList.contains('ss-rest') && !hover && !row.contains(document.activeElement) && !document.hidden && !calm.matches && !busy && (t += ms) >= HOLD) to((k + 1) % PLACES.length);
    };
    this.words = words; this.to = to; this.state = function () { return PLACES[k].id; };
    this.end = function () { dead = true; timers.forEach(clearTimeout); if (ro) ro.disconnect(); else removeEventListener('resize', lay); if (io) io.disconnect(); btn.removeEventListener('click', press); root.removeEventListener('pointermove', move); };
  }

  function sync() {
    var root = document.querySelector('#dc-root .sky-seat');   // never the raw template in <x-dc>: a change there breaks the page's second drawing
    if (S && S.root !== root) { S.end(); S = null; }
    if (!S && root && root.querySelector('.ss-row')) S = new Seat(root);
    if (S) S.tick(0);
  }
  setInterval(function () { sync(); if (S) S.tick(250); }, 250);
  new MutationObserver(function () { if (S) S.theme(); }).observe(html, { attributes: true, attributeFilter: ['data-sky-theme', 'data-fest'] });
  window.SkySeat = { sync: sync, now: function () { return S; } };

  // the page is drawn after React arrives: fetch the first view and the objects meanwhile (not under the festive homepage, which has its own hero)
  if (!html.hasAttribute('data-fest') || /[?&]home=classic(?:&|$)/.test(location.search)) {
    [view(PLACES[0])].concat(['flights', 'trains', 'buses', 'cabs', 'hotels', 'packages'].map(object)).forEach(function (src) { new Image().src = src; });
  }
})();
