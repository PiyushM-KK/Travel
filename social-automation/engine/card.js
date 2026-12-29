/**
 * card.js — the Skyline BRANDED CARD renderer (v4, satori + resvg).
 *
 * We NEVER post a vendor's poster. We build OUR OWN image from a real destination photo +
 * Skyline branding + the repriced offer, as a DESIGNED template: proper fonts (Poppins), a
 * price badge, trust-badge icons, gradient overlay, tagline. satori renders an HTML/flexbox
 * template to SVG and resvg rasterises it to PNG — both pure/prebuilt, so it runs in the
 * Vercel serverless function with NO headless Chromium. English text only (no AI, no garbling).
 *
 * makeCard(opts) keeps the same interface the pipeline already uses. Any failure degrades to a
 * simple jimp card (renderFallback) so a post is never blocked.
 */

const fs = require("fs");
const path = require("path");

const W = 1080, H = 1350;
const ASSETS = path.join(__dirname, "..", "assets");
const FONTS = path.join(ASSETS, "fonts");

// Skyline brand (from CLAUDE.md / the poster): chili red + saffron accents, warm cream.
const RED = "#E0451F", SAFFRON = "#F4A21E", CREAM = "#FFF7EC";

let _fonts = null;
function loadFonts() {
  if (_fonts) return _fonts;
  const rd = (f) => fs.readFileSync(path.join(FONTS, f));
  _fonts = [
    { name: "Poppins", data: rd("Poppins-Bold.ttf"), weight: 700, style: "normal" },
    { name: "Poppins", data: rd("Poppins-SemiBold.ttf"), weight: 600, style: "normal" },
    { name: "Poppins", data: rd("Poppins-Regular.ttf"), weight: 400, style: "normal" },
  ];
  return _fonts;
}

function dataUri(file, mime) {
  try { return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`; }
  catch (e) { return ""; }
}

// Sniff an image buffer's MIME from its magic bytes so a data: URI is labelled correctly
// (satori/resvg won't decode a JPEG mislabelled as PNG → a blank background).
function bytesMime(buf) {
  if (!buf || buf.length < 4) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
  if (buf[0] === 0x47 && buf[1] === 0x49) return "image/gif";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf.length > 11 && buf[8] === 0x57 && buf[9] === 0x45) return "image/webp";
  return "image/png";
}

// Line-icons (SVG data URIs). Colour is a param so we can tint per use (white on the photo,
// dark on the saffron CTA). Each icon MATCHES its label (owner: symbols per meaning).
function icon(svgInner, stroke) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="${stroke || "white"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgInner}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
// The real WhatsApp glyph (filled), so the CTA shows the actual WhatsApp symbol.
function whatsappIcon(fill) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="${fill || "#25D366"}"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885zM20.463 3.488A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
/**
 * A BRANDED DECORATIVE background (data URI) for the "no real photo" card variant. It is a
 * DESIGNED graphic in Skyline's warm palette (brown → chili red → saffron) with a sun/compass
 * travel motif — NOT a depiction of any real place, so it never AI-fakes a destination. The
 * headline + branding still name the real package; only the backdrop is decorative. If the owner
 * later prefers an AI abstract texture, it can be dropped into the same variant.
 */
function decorBackgroundUri() {
  const cx = 864, cy = 243; // sun anchor, upper-right
  let rays = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rays += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * 1500).toFixed(0)}" y2="${(cy + Math.sin(a) * 1500).toFixed(0)}"/>`;
  }
  let arcs = "";
  for (const r of [150, 300, 470, 650, 850]) arcs += `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#3D1810"/><stop offset="0.5" stop-color="#E0451F"/><stop offset="1" stop-color="#F4A21E"/>` +
    `</linearGradient>` +
    `<radialGradient id="sun" cx="0.8" cy="0.18" r="0.55">` +
    `<stop offset="0" stop-color="#F7C645" stop-opacity="0.6"/><stop offset="1" stop-color="#F7C645" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="${W}" height="${H}" fill="url(#g)"/>` +
    `<rect width="${W}" height="${H}" fill="url(#sun)"/>` +
    `<g stroke="#FFF7EC" stroke-opacity="0.07" stroke-width="2" fill="none">${rays}</g>` +
    `<g stroke="#FFF7EC" stroke-opacity="0.10" stroke-width="3" fill="none">${arcs}</g>` +
    `</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

// Icons for the capability badges. Each matches its label; badges describe SKYLINE'S SERVICES
// (grounded in Skyline's own marketing), NOT the inclusions of a specific resold package.
const ICONS = {
  hotel: icon('<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01"/>'),   // hotel building
  transport: icon('<path d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M5 17H3v-6l2-5h9l4 5h1a2 2 0 0 1 2 2v4h-2M9 17h6"/>'),  // car
  sightseeing: icon('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),  // camera
  meals: icon('<path d="M4 3v6a3 3 0 0 0 6 0V3M7 9v12M18 3c-1.5 0-2.5 1.8-2.5 4s1 4 2.5 4v6"/>'),  // fork + knife
  custom: icon('<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'),  // compass — custom trips
  support: icon('<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-3v-6h5z"/><path d="M3 19a2 2 0 0 0 2 2h3v-6H3z"/>'),  // headset — 24/7 support
  help: icon('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.94.36 1.85.7 2.73a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.35-1.35a2 2 0 0 1 2.11-.45c.88.34 1.79.57 2.73.7A2 2 0 0 1 22 16.92z"/>'),  // phone
};

// Default capability badges = GROUNDED Skyline services (Skyline's own posters: hotels, custom
// itineraries, sightseeing, 24/7 support). We deliberately DON'T print "Meals" or "Transport": a
// RESOLD package's inclusions are unverified, and flights/transport refer out (referralOnly). A
// caller with verified inclusions can override via opts.badges = [{ icon, label }, …].
const DEFAULT_BADGES = [
  { icon: ICONS.hotel, label: "Hotels" },
  { icon: ICONS.sightseeing, label: "Sightseeing" },
  { icon: ICONS.custom, label: "Custom Trips" },
  { icon: ICONS.support, label: "24/7 Support" },
];

// The Reel overlay's badges (owner, 2026-12-29): the video says "WhatsApp Support" instead of
// "24/7 Support". The feed cards above are unchanged.
const VIDEO_BADGES = DEFAULT_BADGES.map((b) => (b.icon === ICONS.support ? { icon: b.icon, label: "WhatsApp Support" } : b));

/** div helper for the satori element tree. */
function box(style, children) { return { type: "div", props: { style: { display: "flex", ...style }, ...(children != null ? { children } : {}) } }; }
function txt(style, text) { return { type: "div", props: { style: { display: "flex", ...style }, children: String(text) } }; }
function img(src, style) { return { type: "img", props: { src, style } }; }

function badge(iconSrc, label) {
  return box({ alignItems: "center", marginRight: "26px" }, [
    img(iconSrc, { width: "28px", height: "28px", marginRight: "9px" }),
    txt({ fontSize: "23px", fontWeight: 600, color: "white" }, label),
  ]);
}

async function renderSatori(opts) {
  const satori = require("satori").default || require("satori");
  const { Resvg } = require("@resvg/resvg-js");
  // background: decor gradient, else in-memory photo bytes (a generated scene), else a photo file.
  const photo = opts.decor
    ? decorBackgroundUri()
    : (opts.photoBytes ? `data:${bytesMime(opts.photoBytes)};base64,${Buffer.from(opts.photoBytes).toString("base64")}` : dataUri(opts.photoPath, "image/jpeg"));
  const logo = dataUri(opts.logoPath, "image/jpeg");

  const tree = box({ position: "relative", width: `${W}px`, height: `${H}px`, fontFamily: "Poppins" }, [
    // background photo
    photo ? img(photo, { position: "absolute", top: 0, left: 0, width: `${W}px`, height: `${H}px`, objectFit: "cover" }) : box({ position: "absolute", top: 0, left: 0, width: `${W}px`, height: `${H}px`, backgroundColor: "#1b2a4a" }),
    // legibility gradient
    box({ position: "absolute", top: 0, left: 0, width: `${W}px`, height: `${H}px`, background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 26%, rgba(0,0,0,0.15) 52%, rgba(0,0,0,0.86) 100%)" }),
    // logo chip (top-left)
    logo ? box({ position: "absolute", top: "44px", left: "48px", background: "white", borderRadius: "16px", padding: "12px 18px" }, [img(logo, { width: "230px", height: "78px", objectFit: "contain" })]) : box({}),
    // price badge (top-right)
    opts.priceShort ? box({ position: "absolute", top: "60px", right: "48px", backgroundColor: RED, borderRadius: "44px", padding: "16px 30px", alignItems: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }, [txt({ fontSize: "34px", fontWeight: 700, color: "white" }, opts.priceShort)]) : box({}),
    // bottom content
    box({ position: "absolute", left: "60px", right: "60px", bottom: "56px", flexDirection: "column" }, [
      txt({ fontSize: "76px", fontWeight: 700, color: "white", lineHeight: 1.05, marginBottom: "6px" }, opts.headline || ""),
      opts.subtitle ? txt({ fontSize: "30px", fontWeight: 400, color: CREAM, marginBottom: "18px" }, opts.subtitle) : box({}),
      opts.price ? box({ alignItems: "flex-end", marginBottom: "22px" }, [
        txt({ fontSize: "56px", fontWeight: 700, color: SAFFRON, lineHeight: 1 }, opts.price),
        opts.priceSuffix ? txt({ fontSize: "26px", fontWeight: 400, color: CREAM, marginLeft: "10px", marginBottom: "8px" }, opts.priceSuffix) : box({}),
      ]) : box({}),
      // capability badges — Skyline's services (grounded, not per-package inclusions). Override
      // per-card with opts.badges = [{ icon, label }, …]; default = DEFAULT_BADGES.
      box({ marginBottom: "22px", flexWrap: "wrap" }, (opts.badges && opts.badges.length ? opts.badges : DEFAULT_BADGES).map((b) => badge(b.icon, b.label))),
      // WhatsApp CTA button (real WhatsApp green + logo)
      opts.cta ? box({ backgroundColor: "#25D366", borderRadius: "40px", padding: "16px 30px 16px 24px", alignSelf: "flex-start", alignItems: "center", marginBottom: "20px" }, [
        img(whatsappIcon("white"), { width: "34px", height: "34px", marginRight: "12px" }),
        txt({ fontSize: "28px", fontWeight: 600, color: "white" }, opts.cta),
      ]) : box({}),
      // footer — handle + slogan, then the real contact line
      box({ alignItems: "center", marginBottom: "6px" }, [
        txt({ fontSize: "24px", fontWeight: 600, color: "white" }, opts.handle || "@skylinetravelplanner"),
        txt({ fontSize: "24px", fontWeight: 400, color: CREAM, marginLeft: "14px" }, "| " + (opts.tagline || "Your Journey, Our Passion")),
      ]),
      opts.phone ? box({ alignItems: "center" }, [
        img(whatsappIcon("#25D366"), { width: "22px", height: "22px", marginRight: "8px" }),
        txt({ fontSize: "22px", fontWeight: 600, color: CREAM }, opts.phone),
      ]) : box({}),
    ]),
    opts.credit ? txt({ position: "absolute", right: "16px", bottom: "10px", fontSize: "14px", color: "rgba(255,255,255,0.6)" }, String(opts.credit).slice(0, 40)) : box({}),
  ]);

  const svg = await satori(tree, { width: W, height: H, fonts: loadFonts() });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
  return png;
}

// ---------------------------------------------------------------- VIDEO OVERLAY (Reels)
const VW = 1080, VH = 1920;

/**
 * makeVideoOverlay — the SAME branded furniture as the image card, rendered as a TRANSPARENT
 * 1080x1920 PNG to composite over a Reel.
 *
 * Why a PNG and not ffmpeg drawtext: drawtext needs fontconfig (absent/crashy on Windows), escapes
 * every comma and colon by hand, and cannot draw a rounded pill at all - the logo chip and the green
 * WhatsApp button in the card design are impossible with drawbox. Rendering through satori reuses the
 * card's exact fonts, icons, radii and colours, so a Reel and a feed post look like the same brand.
 *
 * NO PRICE by design (owner, 2026-09-10): neither the top-right badge nor the bottom price line.
 */
async function makeVideoOverlay(opts = {}) {
  const satori = require("satori").default || require("satori");
  const { Resvg } = require("@resvg/resvg-js");
  const logo = opts.logoPath ? dataUri(opts.logoPath, "image/jpeg") : "";
  const badges = opts.badges && opts.badges.length ? opts.badges : VIDEO_BADGES;

  const tree = box({ position: "relative", width: `${VW}px`, height: `${VH}px`, fontFamily: "Poppins" }, [
    // Legibility scrims only - the middle stays fully transparent so the footage shows through.
    box({ position: "absolute", top: 0, left: 0, width: `${VW}px`, height: "300px", background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 100%)" }),
    box({ position: "absolute", left: 0, bottom: 0, width: `${VW}px`, height: "820px", background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 42%, rgba(0,0,0,0) 100%)" }),
    // logo chip (top-left) - same white rounded chip as the card
    logo ? box({ position: "absolute", top: "48px", left: "48px", background: "white", borderRadius: "16px", padding: "12px 18px" }, [img(logo, { width: "230px", height: "78px", objectFit: "contain" })]) : box({}),
    // bottom content block
    box({ position: "absolute", left: "60px", right: "60px", bottom: "70px", flexDirection: "column" }, [
      txt({ fontSize: "82px", fontWeight: 700, color: "white", lineHeight: 1.05, marginBottom: "8px" }, opts.headline || ""),
      opts.subtitle ? txt({ fontSize: "30px", fontWeight: 400, color: CREAM, marginBottom: "26px" }, opts.subtitle) : box({ marginBottom: "10px" }),
      box({ marginBottom: "26px", flexWrap: "wrap" }, badges.map((b) => badge(b.icon, b.label))),
      opts.cta ? box({ backgroundColor: "#25D366", borderRadius: "40px", padding: "16px 30px 16px 24px", alignSelf: "flex-start", alignItems: "center", marginBottom: "22px" }, [
        img(whatsappIcon("white"), { width: "34px", height: "34px", marginRight: "12px" }),
        txt({ fontSize: "28px", fontWeight: 600, color: "white" }, opts.cta),
      ]) : box({}),
      box({ alignItems: "center", marginBottom: "8px" }, [
        txt({ fontSize: "24px", fontWeight: 600, color: "white" }, opts.handle || "@skylinetravelplanner"),
        txt({ fontSize: "24px", fontWeight: 400, color: CREAM, marginLeft: "14px" }, "| " + (opts.tagline || "Your Journey, Our Passion")),
      ]),
      opts.phone ? box({ alignItems: "center" }, [
        img(whatsappIcon("#25D366"), { width: "22px", height: "22px", marginRight: "8px" }),
        txt({ fontSize: "22px", fontWeight: 600, color: CREAM }, opts.phone),
      ]) : box({}),
    ]),
    // AI disclosure stays - it is a compliance requirement, not decoration.
    txt({ position: "absolute", right: "18px", bottom: "12px", fontSize: "15px", color: "rgba(255,255,255,0.62)" }, String(opts.credit || "AI-generated · illustrative")),
  ]);

  const svg = await satori(tree, { width: VW, height: VH, fonts: loadFonts() });
  // background:"rgba(0,0,0,0)" keeps the alpha channel - without it resvg fills the canvas white and
  // the overlay would hide the video completely.
  return new Resvg(svg, { fitTo: { mode: "width", value: VW }, background: "rgba(0,0,0,0)" }).render().asPng();
}

/* ------------------------------------------------------------------------------------------------------
 * STYLED REEL OVERLAYS (2026-12-29) - five layouts so neighbouring Reels do not look the same.
 *
 * A single-place Reel shows three overlays in turn: "hook" (the opening line), "main" (the place) and
 * "close" (how to book). Everything a viewer must read stays inside SAFE: Meta's ads guide asks for about
 * 14% of the top, 35% of the bottom and 6% of each side free of text and logos, because the app's own
 * buttons and caption sit there. The classic overlay above puts its whole text block in that bottom 35%.
 * ---------------------------------------------------------------------------------------------------- */
const SAFE = { top: 270, bottom: 1248, side: 66 };
const DARK = "#2A1510";
const SHADOW = "0 2px 10px rgba(0,0,0,0.65)"; // white words must stay readable over a bright sky
// The postcard layout shows the footage in this window instead of full screen (video-branding scales it in).
const POSTCARD_WINDOW = { x: 90, y: 500, w: 900, h: 1080 };
const { shapeUri, PAD } = require("./reel-banners");
const { OBJECTS, objectUri } = require("./reel-objects");
const LAYOUTS = ["corner", "route", "headline", "postcard", "ticket"];

const abs = (style, children) => box({ position: "absolute", ...style }, children);
const shade = (top, height, stops) => abs({ top: `${top}px`, left: 0, width: `${VW}px`, height: `${height}px`, background: `linear-gradient(to bottom, ${stops})` });
const fit = (text, max, perChar, min) => `${Math.max(min, Math.min(max, Math.floor(perChar / Math.max(1, String(text).length))))}px`;
const logoChip = (logo, style) => (logo ? abs({ background: "white", borderRadius: "16px", padding: "10px 16px", ...style }, [img(logo, { width: "190px", height: "64px", objectFit: "contain" })]) : box({}));
const badgeRow = (badges, color, justify) => box({ flexWrap: "wrap", justifyContent: justify || "flex-start" }, badges.map((b) => badge(b.icon, b.label)));
const pill = (text, extra) => box({ backgroundColor: "#25D366", borderRadius: "44px", padding: "18px 34px 18px 28px", alignItems: "center", ...extra }, [
  img(whatsappIcon("white"), { width: "40px", height: "40px", marginRight: "14px" }),
  txt({ fontSize: "34px", fontWeight: 600, color: "white" }, text),
]);

// Each look's banner is a different physical thing (reel-banners.js) carrying the region's own object (reel-objects.js).
const shape = (kind, x, y, w, h, opts) => abs({ left: `${x - PAD}px`, top: `${y - PAD}px` }, [img(shapeUri(kind, w, h, opts), { width: `${w + 2 * PAD}px`, height: `${h + 2 * PAD}px` })]);
const thing = (o, x, y, size) => (o.object ? abs({ left: `${x}px`, top: `${y}px` }, [img(o.object, { width: `${size}px`, height: `${size}px` })]) : box({}));
/** Stand the object on a line (the top edge of a plank or tag). */
const sit = (o, x, line, size) => thing(o, x, Math.round(line - size * (o.base || 0.9)), size);
const words = (x, y, w, h, extra, children) => abs({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, flexDirection: "column", justifyContent: "center", ...extra }, children);
const RIBBON = "#b3201f", KRAFT = "#ffe9c4";

/** The opening line, on a small version of the look's own shape. */
function hookBlock(o) {
  const line = (max, per, min, extra) => txt({ fontSize: fit(o.hook, max, per, min), fontWeight: 700, lineHeight: 1.12, ...extra }, o.hook);
  if (o.layout === "postcard") return [
    words(96, 300, 500, 190, {}, [line(62, 1380, 40, { color: DARK })]),
    shape("postmark", 610, 310, 260, 120), shape("stamp", 790, 298, 184, 190, { accent: o.accent }), thing(o, 802, 313, 160),
  ];
  if (o.layout === "headline") return [
    shade(300, 900, "rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0) 100%"),
    thing(o, 360, 380, 360), shape("ribbon", 66, 740, 948, 168, { color: RIBBON }),
    words(160, 740, 760, 142, { alignItems: "center" }, [line(62, 1330, 38, { color: "white", textAlign: "center" })]),
  ];
  if (o.layout === "ticket") return [
    shape("pass", 66, 850, 948, 290, { accent: o.accent, cut: 668 }),
    words(108, 908, 530, 232, {}, [line(66, 1750, 46, { color: DARK })]), thing(o, 712, 896, 256),
  ];
  if (o.layout === "route") return [
    shape("pole", 176, 600, 44, 620), sit(o, 76, 598, 310),
    shape("plank", 66, 590, 940, 190, { dir: "right" }),
    words(104, 590, 820, 184, {}, [line(74, 1560, 46, { color: "#fff6e2", textShadow: "0 3px 5px rgba(40,16,0,0.85)" })]),
  ];
  return [ // corner: the luggage tag
    shape("tag", 66, 640, 948, 210), words(160, 640, 820, 206, {}, [line(70, 1560, 44, { color: KRAFT, textShadow: "0 3px 5px rgba(30,10,0,0.8)" })]),
    sit(o, 690, 650, 320),
  ];
}

/** The place: name, real route (blank when the catalogue has none), the region's object and the logo. */
function mainBlock(o) {
  const stops = String(o.subtitle || "").split("·").map((x) => x.trim()).filter(Boolean).slice(0, 4);
  const name = o.headline, carved = { color: "#fff6e2", textShadow: "0 3px 5px rgba(40,16,0,0.85)" };
  if (o.layout === "postcard") return [
    words(96, 292, 510, 204, {}, [
      txt({ fontSize: fit(name, 92, 800, 56), fontWeight: 700, color: DARK, lineHeight: 1.05 }, name),
      stops.length ? txt({ fontSize: "26px", fontWeight: 600, color: "#5A3A30", marginTop: "6px", lineHeight: 1.25 }, stops.join(" · ")) : box({}),
    ]),
    shape("postmark", 600, 310, 260, 120), shape("stamp", 790, 298, 184, 190, { accent: o.accent }), thing(o, 802, 313, 160),
    logoChip(o.logo, { left: "114px", top: "1138px" }),
  ];
  if (o.layout === "headline") return [
    shape("medallion", 336, 276, 408, 408, { accent: o.accent }), thing(o, 402, 340, 276),
    shape("ribbon", 66, 652, 948, 168, { color: RIBBON }),
    words(160, 652, 760, 142, { alignItems: "center" }, [txt({ fontSize: fit(name, 104, 1000, 64), fontWeight: 700, color: "white", letterSpacing: "4px", lineHeight: 1 }, name.toUpperCase())]),
    abs({ left: "66px", right: "66px", top: "842px", flexDirection: "column", alignItems: "center" }, [
      stops.length ? txt({ fontSize: "30px", fontWeight: 600, color: "white", backgroundColor: "rgba(0,0,0,0.5)", borderRadius: "30px", padding: "10px 28px", textAlign: "center" }, stops.join(" · ")) : box({}),
      o.logo ? box({ background: "white", borderRadius: "16px", padding: "10px 16px", marginTop: "22px" }, [img(o.logo, { width: "190px", height: "64px", objectFit: "contain" })]) : box({}),
    ]),
  ];
  if (o.layout === "ticket") return [
    shape("pass", 66, 838, 948, 340, { accent: o.accent, cut: 668 }),
    words(108, 838, 540, 58, {}, [txt({ fontSize: "25px", fontWeight: 700, color: DARK, letterSpacing: "4px" }, "YOUR NEXT TRIP")]),
    words(108, 900, 540, 278, {}, [
      txt({ fontSize: fit(name, 104, 800, 62), fontWeight: 700, color: DARK, lineHeight: 1.05 }, name),
      stops.length ? txt({ fontSize: "27px", fontWeight: 600, color: "#5A3A30", marginTop: "10px", lineHeight: 1.3 }, stops.join(" · ")) : box({}),
    ]),
    thing(o, 740, 900, 196), o.logo ? abs({ left: "752px", top: "1102px" }, [img(o.logo, { width: "176px", height: "58px", objectFit: "contain" })]) : box({}),
  ];
  if (o.layout === "route") return [
    logoChip(o.logo, { right: "66px", top: "290px" }),
    shape("pole", 176, 520, 44, 700), sit(o, 76, 523, 262),
    shape("plank", 66, 516, 900, 158, { dir: "right" }),
    words(108, 516, 780, 152, {}, [txt({ fontSize: fit(name, 112, 1050, 72), fontWeight: 700, lineHeight: 1.05, ...carved }, name)]),
    ...stops.flatMap((s, i) => { const left = i % 2 === 1, x = left ? 66 : 120, y = 700 + i * 112, w = Math.max(360, Math.min(700, 150 + s.length * 24));
      return [shape("plank", x, y, w, 92, { dir: left ? "left" : "right", tone: left ? "#8f5a2b" : "#b67c42" }), words(x + (left ? 66 : 34), y, w - 100, 88, {}, [txt({ fontSize: "40px", fontWeight: 600, ...carved }, s)])]; }),
  ];
  return [ // corner: the luggage tag, low, with the footage above it untouched
    shade(1000, 920, "rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 20%, rgba(0,0,0,0.6) 100%"),
    logoChip(o.logo, { left: "66px", top: "290px" }),
    shape("tag", 66, 800, 948, 266),
    words(166, 800, 540, 262, {}, [
      txt({ fontSize: fit(name, 108, 840, 62), fontWeight: 700, color: KRAFT, textShadow: "0 3px 5px rgba(30,10,0,0.8)", lineHeight: 1.05 }, name),
      stops.length ? txt({ fontSize: "27px", fontWeight: 600, color: "white", marginTop: "8px", lineHeight: 1.3 }, stops.join(" · ")) : box({}),
    ]),
    thing(o, 706, 766, 296),
    abs({ left: "66px", right: "40px", top: "1108px" }, [badgeRow(o.badges)]),
  ];
}

/** The last seconds: how to book. The same words on every Reel, on the look's own shape. */
function closeBlock(o) {
  const L = o.layout, light = L === "postcard" || L === "ticket", soft = light ? "#5A3A30" : CREAM;
  const ink = light ? DARK : L === "corner" ? KRAFT : "white";
  const [y, h] = { corner: [300, 880], route: [490, 700], headline: [300, 880], postcard: [500, 700], ticket: [290, 900] }[L];
  const back = {
    corner: () => [shape("tag", 126, y, 828, h, { up: true })],
    route: () => [shape("pole", 176, 400, 44, 820), shape("pole", 860, 400, 44, 820), shape("plank", 66, y, 948, h, { dir: "none" })],
    headline: () => [shade(0, VH, "rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.45) 100%"), shape("medallion", 410, 290, 260, 260, { accent: o.accent }), shape("ribbon", 66, 580, 948, 150, { color: RIBBON })],
    postcard: () => [abs({ left: "90px", top: "500px", width: "900px", height: "700px", backgroundColor: CREAM }), shape("postmark", 610, 310, 260, 120), shape("stamp", 790, 298, 184, 190, { accent: o.accent })],
    ticket: () => [shape("pass", 126, y, 828, h, { accent: o.accent, cut: 280, down: true })],
  }[L]();
  const obj = { corner: [430, 368, 220], headline: [448, 328, 184], postcard: [802, 313, 160], ticket: [440, 355, 200] }[L];
  const title = `Plan your ${o.headline} trip`;
  const top = { corner: 600, route: 566, headline: 604, postcard: 540, ticket: 610 }[L];
  return [
    ...(L === "headline" || L === "postcard" ? [] : [shade(0, VH, "rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.35) 100%")]), ...back, L === "route" ? sit(o, 410, y + 5, 230) : thing(o, ...obj),
    ...(L === "postcard" ? [words(96, 300, 500, 190, {}, [txt({ fontSize: fit(title, 58, 1300, 40), fontWeight: 700, color: DARK, lineHeight: 1.12 }, title)])] : []),
    abs({ left: "150px", right: "150px", top: `${top}px`, flexDirection: "column", alignItems: "center" }, [
      ...(L === "postcard" ? [] : [txt({ fontSize: fit(title, 56, 1330, 36), fontWeight: 700, color: ink, textAlign: "center", marginBottom: L === "headline" ? "70px" : "22px" }, title)]),
      o.logo ? box({ background: "white", borderRadius: "18px", padding: "12px 20px", marginBottom: "22px" }, [img(o.logo, { width: "240px", height: "80px", objectFit: "contain" })]) : box({}),
      pill(o.cta || "WhatsApp us to plan"),
      txt({ fontSize: "42px", fontWeight: 700, color: ink, marginTop: "18px" }, o.phone || ""),
      txt({ fontSize: "27px", fontWeight: 600, color: soft, marginTop: "2px", marginBottom: "18px" }, o.handle || "@skylinetravelplanner"),
      box({ justifyContent: "center", backgroundColor: L === "headline" ? "rgba(0,0,0,0)" : "rgba(42,21,16,0.92)", borderRadius: "18px", padding: "14px 0 14px 26px" }, [badgeRow(o.badges, "white", "center")]),
    ]),
  ];
}

/**
 * One transparent 1080x1920 PNG for one phase of a styled Reel.
 * @param opts { layout, phase: "hook"|"main"|"close", accent, hook, headline, subtitle, cta, phone, handle,
 *               logoPath, badges, credit, region (whose object to show), objectVariant }
 */
async function makeStyledOverlay(opts = {}) {
  if (!LAYOUTS.includes(opts.layout)) throw new Error(`unknown Reel layout "${opts.layout}"`);
  const satori = require("satori").default || require("satori");
  const { Resvg } = require("@resvg/resvg-js");
  const o = { accent: SAFFRON, ...opts, headline: String(opts.headline || ""), hook: String(opts.hook || ""),
    logo: opts.logoPath ? dataUri(opts.logoPath, "image/jpeg") : "", badges: opts.badges && opts.badges.length ? opts.badges : VIDEO_BADGES,
    object: OBJECTS[opts.region] ? objectUri(opts.region, opts.objectVariant) : "", base: (OBJECTS[opts.region] || {}).base };
  const block = { hook: hookBlock, main: mainBlock, close: closeBlock }[o.phase];
  if (!block) throw new Error(`unknown Reel phase "${o.phase}"`);
  const w = POSTCARD_WINDOW, pc = o.layout === "postcard";
  const tree = box({ position: "relative", width: `${VW}px`, height: `${VH}px`, fontFamily: "Poppins" }, [
    // postcard: the footage sits inside one big perforated stamp. The words are above the picture, because the
    // lower part of the screen belongs to the app's caption and buttons.
    ...(pc ? [shape("stampFrame", SAFE.side, SAFE.top, VW - 2 * SAFE.side, w.y + w.h + 24 - SAFE.top, { win: { x: w.x - SAFE.side, y: w.y - SAFE.top, w: w.w, h: w.h } })] : []),
    ...block(o),
    // AI disclosure on every phase, inside the safe area and at the 24 px STYLE-TRENDS.md asks for.
    abs({ right: `${SAFE.side}px`, top: `${SAFE.bottom - 40}px`, ...(pc ? { right: "106px" } : {}) }, [
      txt({ fontSize: "24px", fontWeight: 600, color: "white", backgroundColor: "rgba(0,0,0,0.45)", borderRadius: "8px", padding: "2px 12px" }, String(o.credit || "AI-generated · illustrative"))]),
  ]);
  const svg = await satori(tree, { width: VW, height: VH, fonts: loadFonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: VW }, background: "rgba(0,0,0,0)" }).render().asPng();
}

/** jimp fallback so a render failure never blocks a post. */
async function renderFallback(opts) {
  const { Jimp, loadFont } = require("jimp");
  const F = require("jimp/fonts");
  let bg;
  if (opts.decor) { bg = new Jimp({ width: W, height: H, color: 0xe0451fff }); } // warm brand fill (rare fallback path)
  else {
    const src = opts.photoBytes || opts.photoPath;
    try { bg = (await Jimp.read(src)).cover({ w: W, h: H }); } catch (e) { bg = new Jimp({ width: W, height: H, color: 0x1b2a4aff }); }
  }
  bg.composite(new Jimp({ width: W, height: 600, color: 0x000000b0 }), 0, H - 600);
  const fBig = await loadFont(F.SANS_64_WHITE), fMed = await loadFont(F.SANS_32_WHITE);
  if (opts.headline) bg.print({ font: fBig, x: 60, y: H - 480, text: opts.headline });
  if (opts.subtitle) bg.print({ font: fMed, x: 60, y: H - 400, text: opts.subtitle });
  if (opts.price) bg.print({ font: fBig, x: 60, y: H - 340, text: (opts.price + " " + (opts.priceSuffix || "")).trim() });
  bg.print({ font: fMed, x: 60, y: H - 90, text: opts.handle || "@skylinetravelplanner" });
  return await bg.getBuffer("image/jpeg", { quality: 88 });
}

/**
 * @param opts { photoPath, logoPath, headline, subtitle, price, priceSuffix, priceShort,
 *               cta, handle, tagline, credit }
 * @returns Promise<Buffer> (PNG from satori, or JPEG from the jimp fallback)
 */
async function makeCard(opts = {}) {
  try { return await renderSatori(opts); }
  catch (e) {
    try { return await renderFallback(opts); }
    catch (e2) { throw new Error("card render failed: " + String((e2 && e2.message) || e2)); }
  }
}

/** Resolve a destination photo file for a slug (random pick), falling back to generic. */
function pickPhoto(fsMod, dir, slug) {
  let files = [];
  try { files = fsMod.readdirSync(dir).filter((f) => /\.jpe?g$/i.test(f)); } catch (e) { return null; }
  const forSlug = (s) => files.filter((f) => f.toLowerCase().startsWith(s + "-"));
  let pool = forSlug(slug);
  if (!pool.length) pool = forSlug("generic");
  if (!pool.length) pool = files;
  if (!pool.length) return null;
  return path.join(dir, pool[Math.floor(Math.random() * pool.length)]);
}

module.exports = { makeCard, makeVideoOverlay, makeStyledOverlay, LAYOUTS, SAFE, POSTCARD_WINDOW, pickPhoto, renderSatori, renderFallback, decorBackgroundUri, W, H, VW, VH };
