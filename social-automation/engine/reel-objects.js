/**
 * reel-objects.js - one well-known local object per region, drawn by us as shaded artwork (owner, 2026-12-29:
 * "use location famous object ... to make banner more realistic"). No photos, no generated pictures, no licence.
 *
 * `base` = how far down the 480 px picture the object touches the ground, so it can stand on a banner.
 *
 * Rules for this list: an everyday or craft object, never a sacred one (no Brahmakamal pin, no perak, no verses on
 * the samovar, no temple umbrellas on the boat), and nothing that belongs to another state. `check: true` means a
 * local person should look at it before that region's Reel is approved. Sources are the pages that were read.
 */
const SIZE = 480;

const OBJECTS = {
  kumaon: { base: 0.7, name: "Kumaoni topi", check: true, variants: ["green", "black"],
    note: "Folded, boat-shaped woollen cap. The pages read call the traditional one black (white at Holi); green ones are sold in Kumaon. The round cap with a green velvet front is Himachal's, so that shape is not used.",
    source: "en.wikipedia.org/wiki/Kumaoni_people; euttaranchal.com pahadi-topi; pahadikala.com cap history; kumaonfoods.com woolen-pahadi-topi" },
  rajasthan: { base: 0.725, name: "Leheriya safa (pagri)", check: false,
    note: "Diagonal-striped leheriya in pink, orange and yellow. Not white, which one source gives as the funeral colour, and not plain red, the groom's colour.",
    source: "artsandculture.google.com leheriya-textiles-from-rajasthan; localsamosa.com turbans-of-rajasthan" },
  himachal: { base: 0.71, name: "Kullu cap", check: true,
    note: "Round grey woollen cap with a many-coloured geometric front. A plain green or plain maroon front is read as a party colour in Himachal, so neither is used.",
    source: "thequint.com cap-colour-decides-political-loyalty; bhuttico.com himachali-topi; indiahandmade.com 21081" },
  meghalaya: { base: 0.93, name: "Knup", check: false, note: "Khasi bamboo and palm-leaf rain shield, used in the paddy fields.",
    source: "indiaculture.gov.in exhibit-week-167" },
  assam: { base: 0.92, name: "Fulam japi", check: false, note: "The decorated japi, used in Bihu dance and hung in homes.", source: "blog.mygov.in ?p=32824" },
  ladakh: { base: 0.75, name: "Tibi", check: true, note: "Brocade top hat with upturned corners. The turquoise perak is left out.",
    source: "ju-lehadventure.com traditional-dresses-of-ladakh; sahapedia.org ladakhi-dress-and-costume" },
  sikkim: { base: 0.77, name: "Lepcha bamboo hat", check: true, note: "Flat-topped woven hat with a slightly upturned brim. The palace-guard badge and feathers are left out.",
    source: "horniman.ac.uk 21.1.65; 30stades.com lepcha-bamboo-hats" },
  kashmir: { base: 0.915, name: "Copper samovar", check: false, note: "For noon chai and kahwa at home. Leaf engraving only, no verses.",
    source: "greaterkashmir.com samovar-and-the-art-of-tea-appreciation; collections.vam.ac.uk O111555" },
  goa: { base: 0.93, name: "Oyster-shell window", check: false, note: "Shell panes in a wooden frame, from old Goan houses.", source: "homegrown.co.in goas-oyster-shell-windows" },
  agra: { base: 0.92, name: "Marble inlay plate", check: false, note: "White marble with inlaid stone flowers (parchin kari).", source: "handicrafts.nic.in Agra Marble Inlay" },
  kerala: { base: 0.86, name: "Snake boat", check: false, note: "Chundan vallam under oars, without the temple umbrellas of the ritual races.",
    source: "en.wikipedia.org/wiki/Vallam_kali; keralatourism.org snake-boats" },
};

// ---------- shared paint ----------
const surface = (id, freq, scale, elev, octaves = 3) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="7" result="n"/>
<feDiffuseLighting in="n" surfaceScale="${scale}" lighting-color="#ffffff" result="l"><feDistantLight azimuth="235" elevation="${elev}"/></feDiffuseLighting>
<feComposite in="l" in2="SourceAlpha" operator="in" result="t"/><feBlend in="SourceGraphic" in2="t" mode="multiply"/></filter>`;
const DEFS = `${surface("wool", "0.55", 2.2, 62)}${surface("cloth", "0.9", 1, 66)}${surface("cane", "0.05 0.6", 1.4, 64)}${surface("stone", "0.02", 0.8, 74, 5)}${surface("wood", "0.012 0.22", 2.4, 60)}
<filter id="b4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="b12" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>
<filter id="b22" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>
<linearGradient id="round" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".22" stop-color="#000" stop-opacity=".08"/><stop offset=".38" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
<radialGradient id="ball" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`;
const ground = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".42" filter="url(#b12)"/>`;
const pts = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1)).join(" ");

const DRAW = {
  kumaon(v) {
    const c = v === "black" ? ["#3a3a3e", "#1d1d20", "#0f0f11"] : ["#2f7a4a", "#1d5a34", "#0f3a20"];
    const side = "M30 306 C44 270 62 226 80 196 C84 188 92 184 100 181 C180 154 316 148 388 170 C396 173 402 178 406 186 C424 218 440 262 454 298 C350 346 130 350 30 306 Z";
    const stripe = (dy, col, w) => `<path d="M28 ${300 + dy} C130 ${345 + dy} 350 ${341 + dy} 456 ${292 + dy}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    return `<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><clipPath id="kc"><path d="${side}"/></clipPath></defs>
${ground(244, 350, 190, 22)}
<path d="M84 192 C150 116 334 108 402 180 C330 150 160 156 84 192 Z" fill="${c[1]}" filter="url(#wool)"/><path d="M104 184 C176 138 316 130 386 172 C316 150 176 156 104 184 Z" fill="#000" opacity=".6" filter="url(#b4)"/>
<path d="${side}" fill="url(#k)" filter="url(#wool)"/>
<g clip-path="url(#kc)"><path d="M84 194 C170 152 324 146 402 182" fill="none" stroke="#fff" stroke-width="9" opacity=".34" filter="url(#b4)"/>
<path d="M322 154 C340 206 350 262 350 336" fill="none" stroke="#000" stroke-width="4" opacity=".45"/><path d="M327 154 C345 206 355 262 355 336" fill="none" stroke="#fff" stroke-width="3" opacity=".18"/>
<path d="M356 150 C392 200 420 270 440 330 L470 330 V150 Z" fill="#000" opacity=".22" filter="url(#b12)"/><path d="M30 300 C60 230 80 200 110 184 L60 170 L10 300 Z" fill="#000" opacity=".4" filter="url(#b12)"/>
<g filter="url(#cloth)">${stripe(-24, "#f2c230", 9)}${stripe(-15, "#c8312b", 9)}${stripe(-6, "#f6efe0", 8)}${stripe(2, "#2a5fa8", 9)}${stripe(11, "#e07a1f", 10)}</g>
</g>`;
  },
  rajasthan() {
    const out = "M62 306 C30 196 104 92 240 84 C378 92 450 196 418 306 C360 352 120 352 62 306 Z";
    const leh = (id, a, b, cc, d, ang) => `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><rect width="44" height="44" fill="${a}"/><rect width="44" height="9" y="4" fill="${b}"/><rect width="44" height="6" y="19" fill="${cc}"/><rect width="44" height="7" y="31" fill="${d}"/></pattern>`;
    const band = (d, p, w = 52) => `<path d="${d}" fill="none" stroke="#2a0614" stroke-width="${w + 8}" opacity=".5" filter="url(#b4)"/><path d="${d}" fill="none" stroke="url(#${p})" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity=".28" transform="translate(-2 ${-w / 3.4})" filter="url(#b4)"/><path d="${d}" fill="none" stroke="#3a0618" stroke-width="7" opacity=".35" transform="translate(1 ${w / 2.7})" filter="url(#b4)"/>`;
    return `<defs>${leh("p1", "#e0237a", "#ffd23c", "#ff7a1c", "#fff0d0", 38)}${leh("p2", "#ee5a1c", "#ffd23c", "#d61c72", "#fff0d0", -38)}${leh("p3", "#e0237a", "#ffd23c", "#ff7a1c", "#fff0d0", 4)}<clipPath id="rc"><path d="${out}"/></clipPath></defs>
${ground(240, 356, 178, 22)}
<path d="M372 250 C432 270 440 340 420 446 L372 452 C384 380 372 320 344 292 Z" fill="url(#p3)" filter="url(#cloth)"/><path d="M394 268 C416 320 412 390 398 448" fill="none" stroke="#000" stroke-width="10" opacity=".28" filter="url(#b4)"/>
${pts(7, (i) => { const t = -62 + i * 15, [x1, y1] = polar(262, 120, 118, t - 98).split(" "), [x2, y2] = polar(262, 120, 118, t - 80).split(" "); return `<path d="M262 128 L${x1} ${y1} L${x2} ${y2} Z" fill="url(#${i % 2 ? "p1" : "p2"})" stroke="#4a0a20" stroke-opacity=".45" stroke-width="2.5" filter="url(#cloth)"/>`; })}
<g clip-path="url(#rc)" ><rect width="480" height="480" fill="#a3124f"/><g filter="url(#cloth)">
${band("M40 150 C130 70 340 60 450 160", "p1", 70)}${band("M20 214 C120 120 300 96 420 110", "p2", 56)}${band("M460 214 C360 120 190 100 60 116", "p1", 54)}
${band("M10 268 C120 190 270 150 440 146", "p1", 54)}${band("M470 268 C360 188 230 150 50 150", "p2", 50)}
${band("M10 316 C120 262 250 222 460 196", "p2", 52)}${band("M476 318 C370 262 252 226 30 200", "p1", 50)}
${band("M20 360 C140 320 240 282 470 250", "p1", 50)}${band("M470 366 C350 330 240 296 20 260", "p2", 48)}${band("M40 344 C140 382 340 382 440 344", "p3", 58)}</g>
<path d="${out}" fill="url(#ball)"/></g>`;
  },
  himachal() {
    const flap = "M84 206 C150 262 330 262 396 206 L404 306 C330 366 150 366 76 306 Z";
    const cols = ["#d8322c", "#f4b41e", "#1e7fb8", "#f3ead8", "#e7731c", "#2f9a5a", "#c22a6e"];
    const dia = pts(11, (i) => { const x = 66 + i * 35, y = 262 + 34 * Math.sin((Math.PI * (i + 0.5)) / 11), a = cols[i % 7], b = cols[(i + 3) % 7];
      return `<path d="M${x} ${y - 30} l18 30 l-18 30 l-18 -30 Z" fill="${a}"/><path d="M${x} ${y - 16} l10 16 l-10 16 l-10 -16 Z" fill="#17151a"/><path d="M${x} ${y - 8} l5 8 l-5 8 l-5 -8 Z" fill="${b}"/>`; });
    const zig = (off, col) => `<path d="${pts(45, (i) => { const x = 72 + i * 7.7; return `${i ? "L" : "M"}${x.toFixed(1)} ${(off + 34 * Math.sin((Math.PI * i) / 44) + (i % 2 ? 7 : 0)).toFixed(1)} `; })}" fill="none" stroke="${col}" stroke-width="5"/>`;
    return `<defs><clipPath id="hc"><path d="${flap}"/></clipPath><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#8d8a86"/><stop offset=".4" stop-color="#c9c5bd"/><stop offset="1" stop-color="#75726e"/></linearGradient></defs>
${ground(240, 352, 176, 22)}
<path d="M84 168 L78 300 C150 356 330 356 402 300 L396 168 Z" fill="url(#hg)" filter="url(#wool)"/>
<ellipse cx="240" cy="168" rx="156" ry="54" fill="#bdb9b1" filter="url(#wool)"/><ellipse cx="226" cy="156" rx="112" ry="30" fill="#fff" opacity=".22" filter="url(#b12)"/>
<ellipse cx="240" cy="168" rx="156" ry="54" fill="none" stroke="#6b6864" stroke-width="5" opacity=".7"/>
<path d="M84 204 C150 260 330 260 396 204" fill="none" stroke="#000" stroke-width="12" opacity=".35" filter="url(#b4)"/>
<g clip-path="url(#hc)"><g filter="url(#cloth)"><rect x="60" y="180" width="360" height="190" fill="#17151a"/>${zig(222, "#f4b41e")}${zig(230, "#d8322c")}${dia}${zig(302, "#1e7fb8")}${zig(310, "#f4b41e")}</g><rect x="70" y="190" width="340" height="180" fill="url(#round)"/></g>
<path d="M84 206 C150 262 330 262 396 206" fill="none" stroke="#e9b63a" stroke-width="5"/><path d="M76 306 C150 366 330 366 404 306" fill="none" stroke="#d8322c" stroke-width="6"/>`;
  },
  meghalaya() {
    const out = "M240 34 C338 52 404 182 396 316 C390 410 318 446 240 448 C162 446 90 410 84 316 C76 182 142 52 240 34 Z";
    return `<defs><clipPath id="mc"><path d="${out}"/></clipPath><linearGradient id="ml" x1="0" x2="1" y2=".4"><stop offset="0" stop-color="#b98a45"/><stop offset=".45" stop-color="#dcb873"/><stop offset="1" stop-color="#8d6229"/></linearGradient>
<pattern id="hex" width="34" height="58" patternUnits="userSpaceOnUse"><g fill="none"><path d="M0 0 L34 58 M34 0 L0 58 M0 29 H34" stroke="#5d3c14" stroke-width="8"/><path d="M0 0 L34 58 M34 0 L0 58 M0 29 H34" stroke="#edd096" stroke-width="5"/></g></pattern></defs>
${ground(244, 446, 140, 18)}
<path d="${out}" fill="url(#ml)" filter="url(#cane)"/>
<g clip-path="url(#mc)">${pts(9, (i) => `<path d="M240 40 C${240 + (i - 4) * 62} 150 ${240 + (i - 4) * 54} 330 240 452" fill="none" stroke="#6f4a1c" stroke-width="3" opacity=".6"/>`)}<rect width="480" height="480" fill="url(#hex)" filter="url(#cloth)"/>
<path d="M240 34 V450" stroke="#4a2e0e" stroke-width="20" opacity=".5" filter="url(#b4)"/><path d="M240 34 V450" stroke="#d9b06a" stroke-width="11"/><path d="M237 34 V450" stroke="#fff3cf" stroke-width="3" opacity=".7"/>
<path d="M240 34 C338 52 404 182 396 316 C390 410 318 446 240 448 Z" fill="#000" opacity=".28"/><path d="${out}" fill="url(#ball)" opacity=".75"/></g>
<path d="${out}" fill="none" stroke="#5d3c14" stroke-width="15"/><path d="${out}" fill="none" stroke="#d6a95c" stroke-width="9" stroke-dasharray="16 3"/>`;
  },
  assam() {
    const C = 240, ring = (r, col, w, x = "") => `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" ${x}/>`;
    const petals = (n, r1, r2, half, col, off = 0) => pts(n, (i) => { const a = (360 / n) * i + off; return `<path d="M${polar(C, C, r1, a)} L${polar(C, C, (r1 + r2) / 2, a - half)} L${polar(C, C, r2, a)} L${polar(C, C, (r1 + r2) / 2, a + half)} Z" fill="${col}"/>`; });
    return `<defs><radialGradient id="ag" cx=".4" cy=".34" r=".8"><stop offset="0" stop-color="#f6dfa6"/><stop offset=".6" stop-color="#dcb465"/><stop offset="1" stop-color="#9c6d28"/></radialGradient><radialGradient id="ac" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a62"/><stop offset=".5" stop-color="#cf231f"/><stop offset="1" stop-color="#6f0d10"/></radialGradient></defs>
${ground(250, 262, 196, 190)}
<circle cx="${C}" cy="${C}" r="204" fill="url(#ag)" filter="url(#cane)"/>
<g opacity=".55">${pts(72, (i) => `<path d="M${polar(C, C, 60, i * 5)} L${polar(C, C, 202, i * 5)}" stroke="#8a5d1e" stroke-width="1.6"/>`)}${pts(11, (i) => ring(76 + i * 12, "#8a5d1e", 1.4))}</g>
<g filter="url(#cloth)">${ring(192, "#c4201e", 16)}${petals(16, 132, 184, 6.4, "#c4201e")}${petals(16, 146, 172, 3.2, "#f7e6b8")}${petals(16, 150, 184, 4, "#1d6b3a", 11.25)}${ring(126, "#17151a", 5)}${ring(118, "#c4201e", 9)}${petals(8, 66, 114, 11, "#1d6b3a")}${petals(8, 78, 104, 6, "#f7c93c")}${petals(8, 74, 112, 7, "#c4201e", 22.5)}</g>
${ring(204, "#7b4f18", 6)}${ring(200, "#f3d28c", 3)}
<circle cx="252" cy="256" r="64" fill="#000" opacity=".45" filter="url(#b12)"/><circle cx="${C}" cy="${C}" r="60" fill="url(#ac)" filter="url(#cloth)"/>${ring(60, "#f7c93c", 6)}${ring(38, "#f7e6b8", 4)}<circle cx="236" cy="234" r="15" fill="#f7c93c"/><circle cx="232" cy="229" r="6" fill="#fff" opacity=".8"/>
<circle cx="${C}" cy="${C}" r="204" fill="url(#ball)" opacity=".6"/>`;
  },
  ladakh() {
    const crown = "M136 118 C130 180 126 226 118 288 C190 324 290 324 362 288 C354 226 350 180 344 118 Z";
    return `<defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#5d1020"/><stop offset=".4" stop-color="#a52038"/><stop offset="1" stop-color="#4a0b18"/></linearGradient><clipPath id="lc"><path d="${crown}"/></clipPath>
<pattern id="br" width="58" height="58" patternUnits="userSpaceOnUse"><g fill="none" stroke="#e8b84a" stroke-width="3.4"><circle cx="29" cy="29" r="15"/><path d="M29 14 V44 M14 29 H44"/><path d="M0 0 q9 9 0 18 M58 0 q-9 9 0 18 M0 58 q9 -9 0 -18 M58 58 q-9 -9 0 -18"/></g><circle cx="29" cy="29" r="5" fill="#f6dc8c"/></pattern>
<linearGradient id="lv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3440"/><stop offset="1" stop-color="#121014"/></linearGradient></defs>
${ground(240, 366, 180, 22)}
<path d="${crown}" fill="url(#lg)" filter="url(#cloth)"/><g clip-path="url(#lc)"><rect x="100" y="100" width="280" height="230" fill="url(#br)" opacity=".85"/><rect x="118" y="100" width="244" height="230" fill="url(#round)"/></g>
<ellipse cx="240" cy="118" rx="104" ry="32" fill="#8c1a2e" filter="url(#cloth)"/><ellipse cx="240" cy="118" rx="104" ry="32" fill="none" stroke="#e8b84a" stroke-width="6"/><ellipse cx="226" cy="110" rx="66" ry="14" fill="#fff" opacity=".22" filter="url(#b4)"/><circle cx="240" cy="108" r="12" fill="#c92a2a"/><circle cx="236" cy="104" r="4" fill="#fff" opacity=".7"/>
<path d="M112 266 C74 250 48 214 34 176 C26 250 44 322 96 352 C180 392 300 392 384 352 C436 322 454 250 446 176 C432 214 406 250 368 266 C290 306 190 306 112 266 Z" fill="url(#lv)" filter="url(#wool)"/>
<path d="M34 176 C48 214 74 250 112 266 C190 306 290 306 368 266 C406 250 432 214 446 176" fill="none" stroke="#e8b84a" stroke-width="8"/><path d="M52 262 C70 312 110 336 150 346 C210 362 280 360 330 346 C372 334 410 312 428 262" fill="none" stroke="#fff" stroke-width="12" opacity=".13" filter="url(#b4)"/>
<path d="M112 282 C190 322 290 322 368 282" fill="none" stroke="#c9403a" stroke-width="4" stroke-dasharray="10 7"/>`;
  },
  sikkim() {
    const crown = "M142 128 L128 286 C190 312 290 312 352 286 L338 128 Z";
    return `<defs><clipPath id="sc"><path d="${crown}"/></clipPath><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#a97833"/><stop offset=".4" stop-color="#e9c67e"/><stop offset="1" stop-color="#8f6124"/></linearGradient>
<pattern id="wv" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="20" height="20" fill="#dcb469"/><rect width="10" height="10" fill="#c1924a"/><rect x="10" y="10" width="10" height="10" fill="#f0d497"/><path d="M0 0 H20 M0 10 H20 M0 0 V20 M10 0 V20" stroke="#6d4717" stroke-width="1.6"/></pattern></defs>
${ground(240, 350, 200, 22)}
<ellipse cx="240" cy="290" rx="206" ry="66" fill="url(#sg)" filter="url(#cane)"/><ellipse cx="240" cy="290" rx="206" ry="66" fill="url(#wv)" opacity=".8" filter="url(#cloth)"/>
<path d="M34 286 C60 336 150 358 240 358 C330 358 420 336 446 286 C440 322 340 374 240 374 C140 374 40 322 34 286 Z" fill="#8f6124" filter="url(#cane)"/><ellipse cx="240" cy="290" rx="206" ry="66" fill="none" stroke="#5d3a10" stroke-width="7"/><ellipse cx="240" cy="288" rx="204" ry="64" fill="none" stroke="#f0d497" stroke-width="3"/>
<ellipse cx="256" cy="302" rx="126" ry="30" fill="#000" opacity=".45" filter="url(#b12)"/>
<path d="${crown}" fill="url(#wv)" filter="url(#cloth)"/><g clip-path="url(#sc)"><path d="M120 236 C190 262 290 262 360 236 L360 276 C290 304 190 304 120 276 Z" fill="#a8261f"/><path d="M120 250 C190 276 290 276 360 250" fill="none" stroke="#256b3c" stroke-width="8"/><path d="M120 262 C190 288 290 288 360 262" fill="none" stroke="#f0d497" stroke-width="4" stroke-dasharray="12 9"/><rect x="120" y="100" width="240" height="220" fill="url(#round)"/></g>
<ellipse cx="240" cy="128" rx="98" ry="30" fill="url(#wv)" filter="url(#cloth)"/><ellipse cx="240" cy="128" rx="98" ry="30" fill="none" stroke="#5d3a10" stroke-width="6"/><ellipse cx="224" cy="120" rx="60" ry="12" fill="#fff" opacity=".28" filter="url(#b4)"/>`;
  },
  kashmir() {
    const body = "M168 176 C120 206 112 290 158 336 C196 366 284 366 322 336 C368 290 360 206 312 176 Z";
    const leaf = (x, y, s, r) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 -22 L6 -9 L18 -14 L13 -2 L24 4 L11 8 L10 18 L0 12 L-10 18 L-11 8 L-24 4 L-13 -2 L-18 -14 L-6 -9 Z M0 12 V26" fill="none" stroke="#5a1f08" stroke-width="2.6"/>`;
    return `<defs><linearGradient id="cu" x1="0" x2="1"><stop offset="0" stop-color="#5e2008"/><stop offset=".16" stop-color="#b4561f"/><stop offset=".34" stop-color="#ffd0a0"/><stop offset=".46" stop-color="#e08a4a"/><stop offset=".72" stop-color="#a3461a"/><stop offset=".9" stop-color="#d9834a"/><stop offset="1" stop-color="#4f1a06"/></linearGradient>
<linearGradient id="bs" x1="0" x2="1"><stop offset="0" stop-color="#7a5510"/><stop offset=".36" stop-color="#ffe9a0"/><stop offset=".7" stop-color="#b98620"/><stop offset="1" stop-color="#5e400a"/></linearGradient><clipPath id="cc"><path d="${body}"/></clipPath></defs>
${ground(240, 442, 130, 18)}
<path d="M330 214 C420 190 446 262 408 312 C392 334 362 338 338 326" fill="none" stroke="#5e400a" stroke-width="19"/><path d="M330 214 C420 190 446 262 408 312 C392 334 362 338 338 326" fill="none" stroke="url(#bs)" stroke-width="14"/>
<path d="M150 300 C92 296 96 226 70 176 C64 164 50 158 38 160 L40 146 C62 142 82 152 92 172 C116 220 112 254 158 250 Z" fill="url(#cu)"/><path d="M40 146 L38 160 L28 158 L30 142 Z" fill="url(#bs)"/>
<path d="M196 394 L176 428 H304 L284 394 Z" fill="url(#cu)"/><rect x="166" y="424" width="148" height="16" rx="7" fill="url(#bs)"/><path d="M190 352 H290 L282 398 H198 Z" fill="url(#cu)"/>${pts(5, (i) => `<ellipse cx="${206 + i * 17}" cy="376" rx="4" ry="10" fill="#3a1204"/>`)}
<path d="${body}" fill="url(#cu)"/><g clip-path="url(#cc)">${leaf(240, 262, 1.7, 0)}${leaf(176, 268, 1.2, -18)}${leaf(304, 268, 1.2, 18)}${[196, 206, 318, 330].map((y) => `<path d="M100 ${y} Q240 ${y + 20} 380 ${y}" fill="none" stroke="#5a1f08" stroke-width="2.6"/>`).join("")}${pts(18, (i) => `<circle cx="${118 + i * 14.5}" cy="${(205 + 9 * Math.sin((Math.PI * i) / 17)).toFixed(1)}" r="3" fill="#5a1f08"/>`)}<path d="M186 180 C160 220 158 290 186 340" fill="none" stroke="#fff" stroke-width="16" opacity=".5" filter="url(#b4)"/></g>
<rect x="160" y="164" width="160" height="16" rx="8" fill="url(#bs)"/><path d="M172 164 C176 128 208 112 214 100 H266 C272 112 304 128 308 164 Z" fill="url(#cu)"/><path d="M212 100 L206 46 H274 L268 100 Z" fill="url(#cu)"/><rect x="198" y="36" width="84" height="13" rx="6" fill="url(#bs)"/><rect x="206" y="94" width="68" height="10" rx="5" fill="url(#bs)"/><ellipse cx="240" cy="38" rx="32" ry="6" fill="#2a0d03"/>`;
  },
  goa() {
    const leaf = (x) => { const w = 112; const cells = pts(3 * 9, (i) => { const c = i % 3, r = Math.floor(i / 3), px = x + 10 + c * 31.5, py = 70 + r * 38; const hue = ["#f3efe2", "#e6ecec", "#f7e9dc", "#dfe8ef", "#efe6f0"][(i * 7 + r) % 5];
      return `<rect x="${px}" y="${py}" width="27" height="33" fill="${hue}"/><path d="M${px} ${py + 33} Q${px + 10} ${py + 8} ${px + 27} ${py}" stroke="#fff" stroke-width="5" opacity=".6" fill="none"/><path d="M${px + 4} ${py + 33} Q${px + 16} ${py + 18} ${px + 27} ${py + 12}" stroke="#c9b9d6" stroke-width="2.4" opacity=".6" fill="none"/>`; });
      return `<rect x="${x}" y="58" width="${w}" height="362" fill="#5b3216" filter="url(#wood)"/><g>${cells}</g>${pts(8, (r) => `<path d="M${x + 6} ${105.500 + r * 38} H${x + w - 6}" stroke="#2c1506" stroke-width="2" opacity=".7"/>`)}`; };
    const arch = "M108 424 V190 C108 96 168 44 240 44 C312 44 372 96 372 190 V424 Z";
    return `<defs><clipPath id="gc"><path d="${arch}"/></clipPath><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0c30" stop-opacity=".3"/></linearGradient></defs>
${ground(248, 440, 170, 16)}
<path d="M76 436 V190 C76 74 156 14 240 14 C324 14 404 74 404 190 V436 Z" fill="#f5f1e6" filter="url(#stone)"/><path d="M92 430 V190 C92 84 162 28 240 28 C318 28 388 84 388 190 V430 Z" fill="#1f5f9a" filter="url(#stone)"/>
<path d="M102 426 V190 C102 92 166 38 240 38 C314 38 378 92 378 190 V426 Z" fill="#4a2710" filter="url(#wood)"/>
<g clip-path="url(#gc)"><rect x="100" y="40" width="280" height="390" fill="#3a1d0a"/>${leaf(122)}${leaf(246)}<rect x="100" y="40" width="280" height="390" fill="url(#gl)"/><path d="M240 40 V430" stroke="#1c0c03" stroke-width="5"/></g>
<circle cx="230" cy="262" r="6" fill="#e0b04a"/><circle cx="251" cy="262" r="6" fill="#e0b04a"/><rect x="62" y="424" width="356" height="24" rx="4" fill="#f5f1e6" filter="url(#stone)"/><rect x="62" y="443" width="356" height="6" fill="#000" opacity=".25"/>`;
  },
  agra() {
    const C = 240, col = ["#b3202a", "#1f5fa8", "#d98a1c"], flower = (r, a, s, c) => { const [x, y] = polar(C, C, r, a).split(" ").map(Number);
      return `<g transform="translate(${x} ${y}) rotate(${a + 90}) scale(${s})">${pts(6, (i) => `<ellipse cx="0" cy="-13" rx="7" ry="12" transform="rotate(${i * 60})" fill="${c}" stroke="#4a1010" stroke-opacity=".35"/>`)}<circle r="6" fill="#f0c04a"/></g>`; };
    const vine = (a) => { const p = (r, d) => polar(C, C, r, a + d); return `<path d="M${p(62, 0)} C${p(96, 14)} ${p(120, -14)} ${p(150, 0)}" fill="none" stroke="#2c6b45" stroke-width="4"/>${[[88, 7], [112, -6], [132, -3]].map(([r, d], i) => { const [x, y] = p(r, d).split(" ").map(Number); return `<ellipse cx="${x}" cy="${y}" rx="5" ry="12" fill="#2f7d4f" transform="rotate(${a + d + (i % 2 ? 40 : 140)} ${x} ${y})"/>`; }).join("")}`; };
    return `<defs><radialGradient id="mb" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1ede6"/><stop offset="1" stop-color="#c6bfb4"/></radialGradient></defs>
${ground(250, 262, 194, 188)}
<circle cx="${C}" cy="${C}" r="204" fill="url(#mb)" filter="url(#stone)"/><circle cx="${C}" cy="${C}" r="172" fill="none" stroke="#a79f93" stroke-width="5" opacity=".55" filter="url(#b4)"/>
<circle cx="${C}" cy="${C}" r="196" fill="none" stroke="#17151a" stroke-width="3"/><circle cx="${C}" cy="${C}" r="176" fill="none" stroke="#17151a" stroke-width="2.4"/>${pts(24, (i) => flower(186, i * 15, 0.34, col[i % 3]))}
${pts(8, (i) => vine(i * 45))}${pts(8, (i) => flower(150, i * 45, 0.92, col[i % 3]))}${pts(8, (i) => flower(106, i * 45 + 22.5, 0.6, col[(i + 1) % 3]))}
<circle cx="${C}" cy="${C}" r="58" fill="none" stroke="#17151a" stroke-width="2.4"/>${pts(12, (i) => `<ellipse cx="${C}" cy="${C - 34}" rx="9" ry="21" fill="${i % 2 ? "#1f5fa8" : "#b3202a"}" transform="rotate(${i * 30} ${C} ${C})"/>`)}<circle cx="${C}" cy="${C}" r="13" fill="#f0c04a" stroke="#6d4a10" stroke-width="2"/>
<path d="M84 150 A178 178 0 0 1 200 66" fill="none" stroke="#fff" stroke-width="15" opacity=".85" filter="url(#b4)"/><circle cx="${C}" cy="${C}" r="204" fill="url(#ball)" opacity=".35"/>`;
  },
  kerala() {
    const hull = "M14 306 C60 334 150 346 250 344 C330 342 372 330 396 286 C420 236 424 160 446 74 C458 78 464 84 466 92 C452 180 452 262 426 318 C404 366 340 384 250 386 C140 386 50 360 6 316 Z";
    const rower = (i) => { const x = 74 + i * 31, y = 314 + 8 * Math.sin((Math.PI * i) / 9) , sk = ["#7a4526", "#8c5230", "#693a1f"][i % 3];
      return `<path d="M${x + 4} ${y - 38} L${x - 30} ${y + 78}" stroke="#7a4a1c" stroke-width="6"/><path d="M${x - 26} ${y + 62} l-10 24 l9 5 l10 -24 Z" fill="#c98b3a"/><path d="M${x - 9} ${y} C${x - 11} ${y - 28} ${x - 4} ${y - 40} ${x + 6} ${y - 40} C${x + 15} ${y - 38} ${x + 15} ${y - 18} ${x + 13} ${y} Z" fill="#fbf7ee"/><path d="M${x + 4} ${y - 34} L${x - 12} ${y - 10}" stroke="${sk}" stroke-width="7" stroke-linecap="round"/><circle cx="${x + 5}" cy="${y - 50}" r="10.500" fill="${sk}"/><path d="M${x - 5} ${y - 53} a10.500 10.500 0 0 1 20 0 Z" fill="#17120f"/>`; };
    return `<defs><linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3a1a"/><stop offset=".5" stop-color="#2f170a"/><stop offset="1" stop-color="#120804"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f88"/><stop offset="1" stop-color="#0f4a4e"/></linearGradient></defs>
<ellipse cx="236" cy="394" rx="230" ry="40" fill="url(#wt)" opacity=".92"/>
<g>${pts(10, rower)}</g><path d="${hull}" fill="url(#hl)" filter="url(#wood)"/><path d="M14 306 C60 334 150 346 250 344 C330 342 372 330 396 286 C420 236 424 160 446 74" fill="none" stroke="#e0ac3c" stroke-width="7"/>
${pts(9, (i) => `<circle cx="${(408 + i * 5.2 + (i > 5 ? 1 : 0)).toFixed(1)}" cy="${290 - i * 24}" r="5" fill="#ffd970" stroke="#7a5510" stroke-width="1.500"/>`)}<path d="M446 74 q-10 -26 8 -40 q22 12 12 58 Z" fill="#e0ac3c" stroke="#7a5510" stroke-width="2"/>
${pts(6, (i) => `<path d="M${24 + i * 74} ${398 + (i % 2) * 12} q18 -9 36 0 t36 0" fill="none" stroke="#d6f2ee" stroke-width="4" opacity=".75"/>`)}<path d="M10 330 q-6 26 22 36 q-34 2 -30 -30 Z" fill="#eafaf7" opacity=".9"/>`;
  },
};

const cache = new Map();
/** Full SVG of one region's object, 480 x 480, transparent. */
function objectSvg(region, variant) {
  if (!DRAW[region]) throw new Error(`no local object for region "${region}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"><defs>${DEFS}</defs>${DRAW[region](variant || (OBJECTS[region].variants || [])[0])}</svg>`;
}
/** The same as a PNG data URI for the overlay (texture and lighting need resvg, so it is drawn once and kept). */
function objectUri(region, variant) {
  const key = `${region}/${variant || ""}`;
  if (!cache.has(key)) {
    const { Resvg } = require("@resvg/resvg-js");
    cache.set(key, "data:image/png;base64," + Buffer.from(new Resvg(objectSvg(region, variant), { background: "rgba(0,0,0,0)" }).render().asPng()).toString("base64"));
  }
  return cache.get(key);
}

module.exports = { OBJECTS, objectSvg, objectUri, surface, SIZE };
