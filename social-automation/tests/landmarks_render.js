const fs = require("fs"), path = require("path"), S = require("../automation/reel-styles"), C = require("../engine/card"), { Jimp } = require("jimp");
const A = path.join(__dirname, "..", "assets"), D = path.join(A, "destinations"), LOGO = path.join(A, "Skyline_Logo.png"), out = path.join(__dirname, "..", "out"); fs.mkdirSync(out, { recursive: true });
const places = [["goa", "Goa", "Baga · Panaji · Dudhsagar", "goa-01.jpg"], ["himachal", "Himachal Hills", "Shimla · Manali · Kasol · Dharamshala", "himachal-hills-01.jpg"], ["ladakh", "Ladakh", "Leh · Pangong · Nubra", "kashmir-valley-01.jpg"]];
const save = async (png, bg, f, pc) => { const w = C.POSTCARD_WINDOW; let b = pc ? new Jimp({ width: 1080, height: 1920, color: 0x2a1510ff }) : (await Jimp.read(path.join(D, bg))).cover({ w: 1080, h: 1920 }); if (pc) b.composite((await Jimp.read(path.join(D, bg))).cover({ w: w.w, h: w.h }), w.x, w.y); b.composite(await Jimp.read(png), 0, 0); fs.writeFileSync(path.join(out, f), await b.getBuffer("image/jpeg", { quality: 86 })); };
(async () => {
  for (const st of S.STYLES) for (const [region, headline, subtitle, bg] of places) for (const phase of region === "goa" ? ["main", "close"] : ["main"])
    await save(await C.makeStyledOverlay({ layout: st.layout, phase, accent: st.accent, region, hook: S.hookFor(st, headline), headline, subtitle, cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO }), bg, `${st.layout}-${region}-${phase}.jpg`, st.layout === "postcard");
  await save(await C.makeVideoOverlay({ headline: "Goa", subtitle: "Baga · Panaji", cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO }), "himachal-hills-01.jpg", "classic.jpg");
  for (const [f, headline, subtitle] of [["goa-01.jpg", "Goa", "Baga · Panaji · Dudhsagar"], ["himachal-hills-01.jpg", "Himachal Hills", "Shimla · Manali · Kasol"]])
    fs.writeFileSync(path.join(out, "post-" + f), await (await Jimp.read(await C.renderSatori({ photoPath: path.join(D, f), logoPath: LOGO, headline, subtitle, cta: "WhatsApp us to plan", phone: "+91 88660 50291", credit: "Photo: Wikimedia CC" }))).getBuffer("image/jpeg", { quality: 88 }));
  console.log(fs.readdirSync(out).length, "pictures");
})();
