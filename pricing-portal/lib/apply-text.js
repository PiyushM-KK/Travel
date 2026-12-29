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

// Where the changed characters sit decides what may change there (security review, 30 December 2026: the rules above still
// let "price: '...'" become "price: (anything(),'...')", and a script address or a WhatsApp link be swapped).
//   page text            any text without < > {{ }}
//   inside a tag         only the wording attributes (the translations, alt, title, placeholder ...), never href / src / style
//   inside a script      only within one quoted string, no quotes, backslashes or line breaks, and never a link or file name
//   styles and comments  nothing
const TEXT_ATTR = /(?:^|\s)(?:data-(?:en|hi|gu)(?:-ph)?|alt|title|placeholder|aria-label|content)\s*=\s*$/i;
const ADDRESS = /^\s*(?:(?:https?|mailto|tel|sms|javascript|data|vbscript|blob|file|whatsapp|intent):|\/|\.{1,2}\/|#)|^\S*\.(?:js|mjs|css|html?|json|webp|jpe?g|png|avif|svg)(?:[?#]\S*)?$|:\/\/|\bwa\.me\b/i;
const NOT_HERE = "that spot is part of the page's code, not its text. Edit the page in the repo for that change.";
function unsafePlace(src, at, before, after) {
  // An angle bracket among the changed characters means the change runs from text into a tag, or out of one.
  if (/\{\{|\}\}|[<>]/.test(before + after)) return NOT_HERE;
  const head = src.slice(0, at), low = head.toLowerCase();
  for (const [open, close] of [["<!--", "-->"], ["<style", "</style"]]) if (low.lastIndexOf(open) > low.lastIndexOf(close)) return NOT_HERE;
  if (low.lastIndexOf("<script") > low.lastIndexOf("</script")) {
    if (/['"`\\\r\n]|\$\{/.test(before + after)) return NOT_HERE;
    const from = head.lastIndexOf("\n") + 1;
    let q = "", start = 0;
    for (let i = from; i < at; i++) {
      const c = src[i];
      if (q) { if (c === "\\") i++; else if (c === q) q = ""; }
      else if (c === "`" || (c === "/" && src[i + 1] === "/")) return NOT_HERE;
      else if (c === "'" || c === '"') { q = c; start = i + 1; }
    }
    if (!q) return NOT_HERE;
    let end = at + before.length;
    while (end < src.length && src[end] !== q && src[end] !== "\n") end += src[end] === "\\" ? 2 : 1;
    if (src[end] !== q) return NOT_HERE;
    const was = src.slice(start, end), now = src.slice(start, at) + after + src.slice(at + before.length, end);
    return ADDRESS.test(was) || ADDRESS.test(now) ? "that would change a link or a file name, not text. Edit the page in the repo for that change." : null;
  }
  if (head.lastIndexOf("{{") > head.lastIndexOf("}}")) return NOT_HERE; // inside a {{ page variable }}
  const lt = head.lastIndexOf("<");
  if (lt < 0 || !/^<(?:[a-z\/!]|$)/i.test(head.slice(lt))) return null; // no tag before it
  let q = "", name = "";
  for (let i = lt; i < at; i++) {
    const c = src[i];
    if (q) { if (c === q) q = ""; }
    else if (c === '"' || c === "'") { q = c; name = src.slice(lt, i); }
    else if (c === ">") return null; // the tag has closed: page text
  }
  if (!q || !TEXT_ATTR.test(name) || (before + after).includes(q)) return NOT_HERE;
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
  // Judge only the characters that really change, at every place they change.
  let p = 0; while (p < find.length && p < replace.length && find[p] === replace[p]) p++;
  let e = 0; while (e < find.length - p && e < replace.length - p && find[find.length - 1 - e] === replace[replace.length - 1 - e]) e++;
  for (let at = src.indexOf(find); at >= 0; at = all ? src.indexOf(find, at + find.length) : -1) {
    const why = unsafePlace(src, at + p, find.slice(p, find.length - e), replace.slice(p, replace.length - e));
    if (why) return { ok: false, error: why };
  }
  const out = all ? src.split(find).join(replace) : src.replace(find, () => replace); // a function: "$&" in the text stays "$&"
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
