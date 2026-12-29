/**
 * safe-value.js - what a value written into a site page may look like.
 *
 * Package and hotel lines sit inside a <script> block of a public page, and their values can come from a document the
 * agent read (a vendor's rate sheet). Escaping quotes is not enough there: "</script><script src=...>" ends the block
 * whatever the quotes do. So a value with an angle bracket, a control character or a line break is refused, an id is a
 * plain id and a picture is one of the site's own files. (Security review, 30 December 2026.)
 */
const BAD_TEXT = /[<>\u0000-\u001f\u007f\u2028\u2029]|\{\{|\}\}/;
const ID_OK = /^[A-Za-z0-9][A-Za-z0-9_-]{0,60}$/;
const IMG_OK = /^(?:images|uploads)\/(?!.*\.\.)[A-Za-z0-9_][A-Za-z0-9_ .\/-]*\.(?:webp|jpe?g|png|avif)$/i;

/** @returns {string|null} why this field may not be written, or null when it is fine */
function unsafeField(key, value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" && typeof value !== "number") return `${key} must be plain text`;
  const v = String(value);
  if (key === "id" || key === "slug" || key === "afterId") return ID_OK.test(v) ? null : `${key} may only have letters, numbers and dashes`;
  if (key === "img") return IMG_OK.test(v) ? null : "img must be one of the site's own pictures (images/...)";
  if (BAD_TEXT.test(v)) return `${key} has characters that aren't allowed in page text (< > {{ }} or a line break)`;
  if (v.length > 300) return `${key} is too long (over 300 characters)`;
  return null;
}
function unsafeFields(obj, keys) {
  for (const k of keys) { const why = unsafeField(k, (obj || {})[k]); if (why) return why; }
  return null;
}
module.exports = { unsafeField, unsafeFields };
