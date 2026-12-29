const fs = require("fs"), path = require("path"), S = require("../automation/reel-styles"), C = require("../engine/card");
const A = path.join(__dirname, "..", "assets"), LOGO = path.join(A, "Skyline_Logo.png"), out = path.join(__dirname, "..", "out"); fs.mkdirSync(out, { recursive: true });
const places = [["goa", "Goa", "Baga · Panaji · Dudhsagar"], ["himachal", "Himachal Hills", "Shimla · Manali · Kasol · Dharamshala"], ["ladakh", "Ladakh", "Leh · Pangong · Nubra"]];
(async () => {
  for (const st of S.STYLES) for (const [region, headline, subtitle] of places) for (const phase of ["hook", "main", "close"])
    fs.writeFileSync(path.join(out, `${st.layout}-${region}-${phase}.png`), await C.makeStyledOverlay({ layout: st.layout, phase, accent: st.accent, region, hook: S.hookFor(st, headline), headline, subtitle, cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO }));
  fs.writeFileSync(path.join(out, "classic.png"), await C.makeVideoOverlay({ headline: "Goa", subtitle: "Baga · Panaji", cta: "WhatsApp us to plan", phone: "+91 88660 50291", logoPath: LOGO }));
  const D = path.join(A, "destinations");
  for (const [f, headline, subtitle] of [["goa-01.jpg", "Goa", "Baga · Panaji · Dudhsagar"], ["himachal-hills-01.jpg", "Himachal Hills", "Shimla · Manali · Kasol"], ["kerala-backwaters-01.jpg", "Kerala Backwaters", "Kochi · Munnar · Alleppey"]])
    fs.writeFileSync(path.join(out, `post-${f.replace(".jpg", "")}.png`), await C.renderSatori({ photoPath: path.join(D, f), logoPath: LOGO, headline, subtitle, cta: "WhatsApp us to plan", phone: "+91 88660 50291", credit: "Photo: Wikimedia CC" }));
  console.log(fs.readdirSync(out).length, "pictures");
})();
