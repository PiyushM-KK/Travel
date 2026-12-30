/* Pictures on this site are not offered for saving: no "Save image" menu on a right click or a long press, no dragging a
   picture out. The links keep their own menu when the pointer is not on a picture, and text can still be copied.
   This only makes saving harder: a screenshot always works. The originals of the credited photographs stay linked from photo-credits.html. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = 'img,picture,video,canvas{-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(css);
  function picture(e) {
    var t = e.target, list = document.elementsFromPoint && typeof e.clientX === 'number' ? document.elementsFromPoint(e.clientX, e.clientY).slice(0, 8) : [t];
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return false;
    return list.some(function (n) { return /^(IMG|PICTURE|VIDEO|CANVAS)$/.test(n.tagName); });
  }
  document.addEventListener('contextmenu', function (e) { if (picture(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (e.target && /^(IMG|PICTURE|VIDEO|CANVAS)$/.test(e.target.tagName)) e.preventDefault(); });
})();
