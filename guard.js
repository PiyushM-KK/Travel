/* Pictures on this site are not offered for saving: no "Save image" menu on a right click or a long press, no dragging a
   picture out. The links keep their own menu when the pointer is not on a picture, and text can still be copied.
   This only makes saving harder: a screenshot always works. The originals of the credited photographs stay linked from photo-credits.html. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = 'img,picture,video,canvas{-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(css);
  // the browser offers "Save image" only when the picture itself is under the pointer (also inside an <image-slot>), so links, buttons and
  // words that lie over a picture keep their own menu
  function picture(e) { var t = e.composedPath ? e.composedPath()[0] : e.target; return !!t && /^(IMG|PICTURE|VIDEO|CANVAS)$/.test(t.tagName); }
  document.addEventListener('contextmenu', function (e) { if (picture(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (picture(e)) e.preventDefault(); });
})();
