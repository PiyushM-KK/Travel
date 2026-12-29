/* Destination card pictures, cut to the size a card is drawn at.
   A browser shrinking a picture many times over (a 4672 px picture in a 300 px card) can draw it soft, most of all on a
   Windows screen at 125%. So every picture named here has four sizes in images/cards/ (<name>-640, -800, -960, -1280.webp)
   and each screen gets the one nearest its own pixels. <name> is the picture's file name without "dest-" and its ending;
   a picture that is not named here is used as it is. The big pictures stay in images/ for the page headers. */
(function () {
  'use strict';
  var HAS = ' rajasthan-4k rajasthan-dunes-4k mysuru-4k singapore-4k vietnam-4k dubai-4k hongkong-4k himachal-4k himachal kashmir kerala goa lakshadweep ooty agra sikkim sikkim-tsomgo darjeeling meghalaya assam arunachal nagaland manipur mizoram thailand bali maldives t-kaus ';
  var SAME = { 't-arun': 'arunachal', 't-assam': 'assam', 't-mani': 'manipur', 't-megh': 'meghalaya', 't-mizo': 'mizoram', 't-naga': 'nagaland' };
  var sets = !!(window.CSS && CSS.supports && CSS.supports('background-image', 'image-set(url("a.webp") 1x)'));
  function name(path) {
    var m = /^images\/(?:dest-)?([\w-]+)\.\w+$/.exec(path || ''), n = m && (SAME[m[1]] || m[1]);
    return n && HAS.indexOf(' ' + n + ' ') >= 0 ? n : '';
  }
  function file(n, w) { return 'images/cards/' + n + '-' + w + '.webp'; }
  function best(dpr) { return dpr <= 1 ? 640 : dpr <= 1.25 ? 800 : dpr <= 1.5 ? 960 : 1280; }
  function src(path) { var n = name(path); return n ? file(n, best(window.devicePixelRatio || 1)) : path; }
  function bg(path) {
    var n = name(path);
    if (!n || !sets) return 'url("' + src(path) + '")';
    return 'image-set(url("' + file(n, 640) + '") 1x, url("' + file(n, 800) + '") 1.25x, url("' + file(n, 960) + '") 1.5x, url("' + file(n, 1280) + '") 2x)';
  }
  window.SkyCards = { bg: bg, src: src };
})();
