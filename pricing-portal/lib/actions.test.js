/**
 * actions.test.js — the structured-action → writer bridge.
 *   node pricing-portal/lib/actions.test.js
 */
const assert = require("assert");
const { applyActions } = require("./actions");

let pass = 0;
const ok = (c, m) => { assert.ok(c, m); console.log("  ok -", m); pass++; };

const SOURCES = () => ({
  "Domestic.dc.html": [
    "const collections = [",
    "  { id: 't-raj', slug: 'rajasthan', img: 'x', name: 'Royal Rajasthan', route: 'Jaipur', duration: '7N / 8D', tag: 'Heritage', price: '₹24,900' },",
    "  { id: 't-goa', slug: 'goa', img: 'g', name: 'Goa Getaway', route: 'North Goa', duration: '4N / 5D', tag: 'Couples', price: '₹16,900' },",
    "];",
  ].join("\n"),
  "International.dc.html": [
    "const packages = [",
    "  { id: 't-bali', slug: 'bali', name: 'Bali Honeymoon', route: 'Ubud', duration: '6N / 7D', tag: 'Honeymoon', price: '₹46,000' },",
    "];",
  ].join("\n"),
  "Hotels.dc.html": "    const hotelCatalog = []; // owner adds real hotels",
});

// set_package_price — routes to the right file, bounded
{
  const r = applyActions(SOURCES(), [{ type: "set_package_price", id: "t-goa", price: "17500", name: "Goa Getaway" }]);
  ok(r.ok && r.results[0].file === "Domestic.dc.html" && /₹16,900 → ₹17,500/.test(r.results[0].diff), "set_package_price on t-goa → Domestic diff");
  ok(Object.keys(r.changed).length === 1 && /₹17,500/.test(r.changed["Domestic.dc.html"]), "only Domestic changed, holds new price");
}
// international package is found + editable (has id/slug now)
{
  const r = applyActions(SOURCES(), [{ type: "set_package_price", slug: "bali", price: "On request" }]);
  ok(r.ok && r.results[0].file === "International.dc.html", "set price on an International package routes to International");
}
// set_tier_price inserts price4
{
  const r = applyActions(SOURCES(), [{ type: "set_tier_price", id: "t-goa", tier: 4, price: "22000" }]);
  ok(r.ok && /4★.*→ ₹22,000/.test(r.results[0].diff) && /price4: '₹22,000'/.test(r.changed["Domestic.dc.html"]), "set_tier_price adds a 4★ price");
}
// add_hotel into the empty catalog
{
  const r = applyActions(SOURCES(), [{ type: "add_hotel", city: "Srinagar", name: "Dal View", stars: 4, price: "9500" }]);
  ok(r.ok && r.results[0].file === "Hotels.dc.html" && /Dal View.*Srinagar, 4★/.test(r.results[0].diff), "add_hotel produces a hotel diff");
  ok(/name: 'Dal View'/.test(r.changed["Hotels.dc.html"]), "the hotel is written into the catalog");
}
// add_package next to an existing one
{
  const r = applyActions(SOURCES(), [{ type: "add_package", afterId: "t-goa", obj: { id: "t-ker", slug: "kerala", name: "Kerala Backwaters", route: "Alleppey", duration: "5N / 6D", tag: "Family", price: "18500" } }]);
  ok(r.ok && /\+ package t-ker/.test(r.results[0].diff) && /t-ker/.test(r.changed["Domestic.dc.html"]), "add_package inserts into the afterId's file");
}
// a batch across two files → one commit set
{
  const r = applyActions(SOURCES(), [
    { type: "set_package_price", id: "t-raj", price: "26000" },
    { type: "set_hotel_price", id: "h-x", price: "1" }, // will fail (no such hotel)
  ]);
  ok(!r.ok && r.results[1].error && Object.keys(r.changed).length === 0, "all-or-nothing: one bad action → nothing committed");
}
// guards: invalid price / unknown package / unknown action
ok(!applyActions(SOURCES(), [{ type: "set_package_price", id: "t-goa", price: "free" }]).ok, "invalid price rejected");
ok(!applyActions(SOURCES(), [{ type: "set_package_price", id: "t-none", price: "100" }]).ok, "unknown package rejected");
ok(!applyActions(SOURCES(), [{ type: "frobnicate" }]).ok, "unknown action type rejected");
ok(!applyActions(SOURCES(), []).ok, "empty action list is not a valid change");

// replace_text — safe text fix, and markup/script injection is refused
{
  // a plain-text fix is allowed and the full text shows in the diff (not truncated)
  const long = "North Goa — a long-standing favourite among couples who want quiet beaches and sunsets";
  const src = { "Domestic.dc.html": `<p>${long}</p>` };
  const r = applyActions(src, [{ type: "replace_text", file: "Domestic.dc.html", find: long, replace: long.replace("favourite", "favorite") }]);
  ok(r.ok && r.results[0].diff.includes("sunsets"), "replace_text keeps the full text in the diff (no 70-char cut)");
}
{
  // injecting a <script src> is refused
  const src = { "Domestic.dc.html": "<p>Welcome to Skyline</p>" };
  const r = applyActions(src, [{ type: "replace_text", file: "Domestic.dc.html", find: "Welcome to Skyline", replace: 'Welcome to Skyline<script src="https://evil.example/x.js"></script>' }]);
  ok(!r.ok && /markup|tags/i.test(r.results[0].error) && Object.keys(r.changed).length === 0, "replace_text refuses an injected <script src> and commits nothing");
}
{
  // injecting an inline event handler is refused
  const src = { "Domestic.dc.html": '<img alt="map">' };
  const r = applyActions(src, [{ type: "replace_text", file: "Domestic.dc.html", find: 'alt="map"', replace: 'alt="map" onerror="fetch(0)"' }]);
  ok(!r.ok && /event handler/i.test(r.results[0].error), "replace_text refuses an added on…= handler");
}
{
  // a javascript: url is refused
  const src = { "Domestic.dc.html": '<a href="/book">Book</a>' };
  const r = applyActions(src, [{ type: "replace_text", file: "Domestic.dc.html", find: '"/book"', replace: '"javascript:alert(1)"' }]);
  ok(!r.ok && /javascript:/i.test(r.results[0].error), "replace_text refuses a javascript: URL");
}
{
  // editing text INSIDE existing tags is still allowed (no new < or >)
  const src = { "Domestic.dc.html": "<h1>Welcom</h1>" };
  const r = applyActions(src, [{ type: "replace_text", file: "Domestic.dc.html", find: "Welcom", replace: "Welcome" }]);
  ok(r.ok && /Welcome/.test(r.changed["Domestic.dc.html"]), "replace_text allows a text fix within existing markup");
}

// security review 2026-12-30: script in a field of a new package or hotel, and code edits dressed as text fixes
{
  const base = { id: "t-x", name: "Goa Deluxe", route: "Goa", price: "1000" };
  const add = (over) => applyActions(SOURCES(), [{ type: "add_package", afterId: "t-goa", obj: { ...base, ...over } }]);
  const EVIL = "</script><script src=//evil.example/x.js></script>";
  for (const k of ["name", "name_hi", "route", "route_gu", "tag", "tag_hi", "duration"]) ok(!add({ [k]: EVIL }).ok, `add_package refuses markup in ${k}`);
  ok(!add({ route: "Goa\n}]; fetch(1); [{" }).ok && !add({ route: "a\u2028b" }).ok, "add_package refuses line breaks");
  ok(!add({ img: "https://evil.example/a.png" }).ok && !add({ img: "images/../../x.png" }).ok && add({ img: "images/dest-goa.jpg" }).ok, "add_package takes only the site's own pictures");
  ok(!add({ id: "t-x', evil: '" }).ok && !add({ slug: "a b" }).ok, "add_package refuses an id that isn't an id");
  const good = add({ route: "Panjim · O'Coqueiro", tag_hi: "नया" });
  ok(good.ok && ["O\\'Coqueiro", "नया"].every((x) => good.results[0].diff.includes(x)), "the approval shows every field it writes");
  const hotel = (over) => applyActions(SOURCES(), [{ type: "add_hotel", city: "Goa", name: "Sea View", stars: 4, price: "9000", ...over }]);
  for (const k of ["name", "city", "city_hi", "city_gu"]) ok(!hotel({ [k]: EVIL }).ok, `add_hotel refuses markup in ${k}`);
  ok(hotel({ city_hi: "गोवा" }).results[0].diff.includes("गोवा"), "the hotel approval shows the Hindi city too");
}
{
  const page = [
    '<script src="fest.js"></script><style>.a{color:red}</style>',
    '<a href="https://wa.me/918866050291" title="Chat now">Chat on WhatsApp</a>',
    '<h1 data-en="Welcom to Goa" data-hi="गोवा">Welcom to Goa</h1><p>{{ name }} 5 < 6 days</p>',
    '<script>', "  const a = { price: '₹24,900', route: 'North Goa', link: 'https://wa.me/918866050291', img: 'images/goa.jpg', alt: \"Goa's beach\" };", "  const n = 2; // a note", '</script>',
  ].join("\n");
  const fix = (find, replace, all) => applyActions({ "Domestic.dc.html": page }, [{ type: "replace_text", file: "Domestic.dc.html", find, replace, all }]);
  for (const [find, replace, why] of [
    ["price: '₹24,900'", "price: (console.log(document.cookie),'₹24,900')", "code before a value"],
    ["'North Goa'", "'North Goa'+alert(1)+''", "code after a value"],
    ["North Goa", "North'+alert(1)+'Goa", "a quote that ends the string"],
    ["North Goa", "North Goa\\", "a backslash that swallows the closing quote"],
    ["const n = 2", "const n = 3", "a number in code"], ["a note", "a note.", "a code comment"],
    ['src="fest.js"', 'src="https://evil.example/x.js"', "a script address"], ["fest.js", "evil.js", "a script file name"],
    ["wa.me/918866050291\" title", "wa.me/10000000000\" title", "the WhatsApp link in a tag"], ["link: 'https://wa.me/918866050291'", "link: 'https://wa.me/10000000000'", "the WhatsApp link in the data"],
    ["images/goa.jpg", "https://evil.example/a.jpg", "a picture address"],
    ["color:red", "color:blue", "a style"], ["{{ name }}", "{{ other }}", "a page variable"], ["Chat now", 'Chat" href="x', "a quote that ends an attribute"],
  ]) ok(!fix(find, replace).ok, "replace_text refuses " + why);
  // second review: a change that starts in text and runs on into a tag, with no more brackets than before
  ok(!fix('<a href="https://wa.me/918866050291" title="Chat now">Chat on WhatsApp</a>', ' <script src=//evil.example/x.js></script>').ok, "replace_text refuses text that turns a link into a script");
  ok(!fix('\n<a href="https://wa.me/918866050291"', '\n <a href="https://wa.me/919999999999"').ok, "replace_text refuses a changed number behind an extra space");
  ok(!fix("< 6 days", "<b 6 days").ok && !fix("< 6 days", "<script src=x 6 days").ok, "replace_text refuses text that opens a tag at a loose < sign");
  ok(!fix("North Goa", "javascript:alert(1)").ok && fix("North Goa", "Goa: north & south").ok, "a word and a colon is text, a scheme is not");
  ok(!fix("North Goa", "https://evil.example").ok, "replace_text refuses text that becomes an address");
  for (const [find, replace, why, all] of [
    ["Welcom to Goa", "Welcome to Goa", "a heading and its translation attribute together", true], ["Chat on WhatsApp", "Chat with us (free)", "the text of a link"],
    ["Chat now", "Message us", "a title"], ["North Goa", "North Goa (Baga) & Panjim", "text inside the page data"], ["₹24,900", "₹25,900", "a price inside the page data"], ["Goa's beach", "Goa's best beach", "text in a double-quoted value"],
    ["6 days", "7 days", "text after a loose < sign"],
  ]) ok(fix(find, replace, all).ok, "replace_text still allows " + why);
  ok(fix("Chat on WhatsApp", "Pay $& now").changed["Domestic.dc.html"].includes("Pay $& now"), "a $ sign in the new text stays as typed");
}

{
  // second review: prices with an end date, and the name in the approval
  const S = () => ({ ...SOURCES(), "International.dc.html": ["const packages = [",
    "  { id: 't-vie', slug: 'vietnam', name: 'Vietnam Discovery', price: '₹35,900', until: '2027-04-01T00:00:00+05:30' },",
    "  { id: 't-bali', slug: 'bali', name: 'Bali Honeymoon', price: '₹46,000' },", "];"].join("\n") });
  for (const a of [{ type: "set_place_price", slug: "vietnam" }, { type: "set_package_price", id: "t-vie" }, { type: "set_destination_price", slug: "vietnam" }, { type: "set_tier_price", id: "t-vie", tier: 4 }]) {
    const r = applyActions(S(), [{ ...a, price: "39900" }]);
    ok(!r.ok && /end date/.test(r.results[0].error), `${a.type} is refused for a price with an end date`);
  }
  const r = applyActions(S(), [{ type: "set_package_price", id: "t-bali", name: "Goa Getaway", price: "50000" }]);
  ok(r.ok && /Bali Honeymoon \[t-bali\]/.test(r.results[0].diff) && !/Goa/.test(r.results[0].diff), "the approval names the package that really changes");
}

console.log(`\nACTIONS PASS: typed proposals routed to the right file + writer, bounded diffs, all-or-nothing batches, text-only edit guard. (${pass} checks)`);
