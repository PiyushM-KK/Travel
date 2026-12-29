// check_public_log.js - what a public job log may show, and whose WhatsApp number counts as the owner's (30 Dec 2026).
//   node social-automation/tests/check_public_log.js
const assert = require("assert"), path = require("path");
const { publicLog } = require(path.join(__dirname, "..", "automation", "run.js"));
const { sameNumber } = require(path.join(__dirname, "..", "automation", "whatsapp.js"));
let n = 0; const ok = (c, m) => { assert.ok(c, m); console.log("  ok -", m); n++; };
const out = JSON.stringify({ ok: true, outcome: "pending", code: "ab12", video: { url: "https://blob.example/reel.mp4", note: "see https://x.example/a b" }, list: ["https://y.example"], count: 3 }, publicLog);
ok(!/ab12|blob\.example|x\.example|y\.example/.test(out), "no approval code and no link in a public log");
ok(/"outcome":"pending"/.test(out) && /"count":3/.test(out) && /"ok":true/.test(out), "the outcome and the counts stay");
ok(sameNumber("+91 88660 50291", "918866050291") && sameNumber("8866050291", "+918866050291") && sameNumber("00918866050291", "918866050291"), "the owner's number in its usual spellings");
ok(!sameNumber("448866050291", "918866050291") && !sameNumber("18866050291", "918866050291"), "the same ten digits in another country are refused");
ok(!sameNumber("", "") && !sameNumber("50291", "918866050291") && !sameNumber(undefined, "918866050291"), "an empty or short number never matches");
console.log(`\nPUBLIC-LOG PASS (${n} checks)`);
