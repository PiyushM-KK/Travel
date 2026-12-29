/* Skyline themes: Classic (the site's own colours), Black, Peacock. Colours: theme.css. Load this in <head> before support.js,
   so a dark page never flashes white. The choice is kept in this browser as skyline_theme. ?theme=black (or peacock, classic)
   in a link picks one too. A visitor who has not picked one sees DEFAULT (Black: owner, 2026-12-29). */
(function () {
  'use strict';
  var KEY = 'skyline_theme', DEFAULT = 'black', root = document.documentElement, menu = null, opener = null;
  var THEMES = [
    { id: 'classic', sw: 'linear-gradient(135deg,#fff 50%,#0a5fd7 50%)', en: 'Classic', hi: 'क्लासिक', gu: 'ક્લાસિક' },
    { id: 'black', sw: 'linear-gradient(135deg,#000 50%,#edc77a 50%)', en: 'Black', hi: 'ब्लैक', gu: 'બ્લેક' },
    { id: 'peacock', sw: 'linear-gradient(135deg,#2e1a3c 50%,#f1dfd0 50%)', en: 'Peacock', hi: 'मोरपंखी', gu: 'મોરપીંછ' }
  ];
  function known(t) { return THEMES.some(function (x) { return x.id === t; }) ? t : DEFAULT; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  function apply(t) { t = known(t); if (t === 'classic') root.removeAttribute('data-sky-theme'); else root.setAttribute('data-sky-theme', t); }
  var asked = (/[?&]theme=([a-z]+)(?:&|$)/.exec(location.search) || [])[1];
  if (asked && known(asked) === asked) save(asked); else asked = null;
  apply(asked || get(KEY));

  function close(back) {
    if (!menu) return;
    menu.remove(); menu = null;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); }
    opener = null;
  }
  function open(btn) {
    var lang = get('skyline_lang'), now = root.getAttribute('data-sky-theme') || 'classic', r = btn.getBoundingClientRect();
    menu = document.createElement('div'); menu.className = 'sky-theme-menu'; menu.setAttribute('role', 'menu');
    THEMES.forEach(function (t) {
      var b = document.createElement('button'), dot = document.createElement('i');
      b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(t.id === now)); b.dataset.skyPick = t.id;
      dot.style.background = t.sw; b.appendChild(dot); b.appendChild(document.createTextNode(t[lang] || t.en)); menu.appendChild(b);
    });
    menu.style.top = (r.bottom + 8) + 'px';
    menu.style.left = Math.max(8, Math.min(r.right - 184, root.clientWidth - 192)) + 'px';
    document.body.appendChild(menu);
    opener = btn; btn.setAttribute('aria-expanded', 'true');
    menu.querySelector('[aria-checked="true"]').focus();
  }
  // one listener for the page: the headers are drawn (and redrawn) by React after this file runs
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var pick = t.closest('[data-sky-pick]'), btn = t.closest('.sky-theme-btn');
    if (pick) { save(pick.dataset.skyPick); apply(pick.dataset.skyPick); close(true); }
    else if (btn) { if (menu) close(true); else open(btn); }
    else if (menu && !t.closest('.sky-theme-menu')) close(false);
  });
  document.addEventListener('keydown', function (e) {
    if (!menu) return;
    if (e.key === 'Escape') { close(true); return; }
    if (e.key === 'Tab') { close(false); return; }
    var step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!step) return;
    e.preventDefault();
    var all = [].slice.call(menu.children); all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  });
  window.addEventListener('scroll', function () { close(false); }, { passive: true });
  window.addEventListener('resize', function () { close(false); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue); });   // other open tabs follow
})();
