/**
 * apply-text.js — a safe, targeted text fix for "the site says X, it should say Y" reports.
 *
 * The owner (or their customer) reports an error — a typo, wrong wording, a stale fact, a bad line in the
 * on-site chatbot's greeting. The agent locates the exact text and proposes an EXACT find→replace, shown
 * as a diff and approved before commit. Guards keep it bounded: `find` must be present, and unique unless
 * `all` is set; the replacement may not introduce new markup or script (unsafeInsertion); and
 * validateSiteFile refuses any change that would break a page's script (syntax check).
 *
 * Why the markup guard: the `find`/`replace` values can originate from untrusted content the agent read
 * (e.g. a vendor rate sheet fed through the chatbot). Without this guard a crafted sheet could get the
 * model to propose a replacement that adds `<script src=…>` or an inline event handler, which would then
 * ship to the live site on approval. This tool is for correcting TEXT, so a replacement must not add any
 * HTML-significant characters (`<`, `>`), a `javascript:` URL, or an on*= handler that `find` didn't have.
 */

// Reject a replacement that would inject markup or script. Returns an error string, or null if safe.
// Rule: `replace` may not contain more `<` or `>` than `find` did (so it cannot open a new tag), and may
// not add a `javascript:` URL or an inline event handler (on…=) that `find` did not already contain.
function unsafeInsertion(find, replace) {
  const f = String(find), r = String(replace);
  const countChar = (s, c) => s.split(c).length - 1;
  if (countChar(r, "<") > countChar(f, "<") || countChar(r, ">") > countChar(f, ">")) {
    return "the replacement would add HTML tags. This tool changes text only — it can't insert markup. Edit the page in the repo for a markup change.";
  }
  if (/javascript:/i.test(r) && !/javascript:/i.test(f)) {
    return "the replacement contains a 'javascript:' URL, which isn't allowed in a text fix.";
  }
  const handler = /\bon[a-z]+\s*=/i;
  if (handler.test(r) && !handler.test(f)) {
    return "the replacement contains an inline event handler (on…=), which isn't allowed in a text fix.";
  }
  return null;
}

// Exact substring replace. Returns {ok, src, count} or {ok:false, error}.
function replaceTextInSource(src, { find, replace, all = false } = {}) {
  if (find == null || find === "") return { ok: false, error: "the exact text to fix ('find') is required" };
  if (replace == null) return { ok: false, error: "the replacement text is required (use \"\" to delete)" };
  if (find === replace) return { ok: false, error: "find and replace are identical — nothing to change" };
  const unsafe = unsafeInsertion(find, replace);
  if (unsafe) return { ok: false, error: unsafe };
  const count = src.split(find).length - 1;
  if (count === 0) return { ok: false, error: `couldn't find that exact text on the page. Looked for: ${JSON.stringify(find.slice(0, 100))}` };
  if (count > 1 && !all) return { ok: false, error: `that text appears ${count} times — include more surrounding words to pinpoint it, or set all:true to fix every occurrence` };
  const out = all ? src.split(find).join(replace) : src.replace(find, replace);
  return { ok: true, src: out, count: all ? count : 1 };
}

// Every inline <script> (no src=) must still PARSE as JS after the edit — catches a replacement that
// accidentally breaks a widget/quote. new Function only parses (doesn't run), so undefined refs are fine.
function validateSiteFile(file, src) {
  const re = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = re.exec(src))) {
    n++;
    let js = m[1];
    // The Duda widget scripts extend a framework global; stub it so parsing doesn't need it.
    js = js.replace(/class\s+Component\s+extends\s+DCLogic/, "class DCLogic{}\nclass Component extends DCLogic");
    try { new Function(js); } catch (e) { return `script block #${n} would have a syntax error: ${e.message}`; }
  }
  return null; // ok
}

module.exports = { replaceTextInSource, validateSiteFile, unsafeInsertion };
