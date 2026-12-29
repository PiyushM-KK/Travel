/* Skyline light / black theme (colours: theme.css). Load it in <head> before support.js, so a black page never flashes white.
   The choice is kept in this browser as skyline_theme. ?theme=black or ?theme=light in a link picks one too. */
(function () {
  'use strict';
  var KEY = 'skyline_theme', root = document.documentElement;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  function apply(t) { if (t === 'black') root.setAttribute('data-sky-theme', 'black'); else root.removeAttribute('data-sky-theme'); }
  var asked = (/[?&]theme=(black|light)(?:&|$)/.exec(location.search) || [])[1];
  if (asked) save(asked);
  apply(asked || read());
  // one listener for the page: the headers are drawn (and redrawn) by React after this file runs
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.sky-theme-btn')) return;
    var next = root.getAttribute('data-sky-theme') === 'black' ? 'light' : 'black';
    save(next); apply(next);
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue); });   // other open tabs follow
})();
