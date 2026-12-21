// check_gmail_auth.js — Gmail intake trusts only allow-listed AND sender-authenticated mail.
//   node social-automation/tests/check_gmail_auth.js
const assert = require("assert");
const path = require("path");
const { makeGmailReader, senderAuthenticated, allowedSender } = require(path.join(__dirname, "..", "automation", "gmail-reader.js"));

let pass = 0;
const ok = (c, m) => { assert.ok(c, m); console.log("  ok -", m); pass++; };

// A raw MIME message with a chosen top Authentication-Results header.
function mime({ from, ar }) {
  const hdrs = [];
  if (ar !== null) hdrs.push("Authentication-Results: " + ar);
  hdrs.push("From: " + from, "Subject: Offer", "To: inbox@skyline.example", "", "See the attached poster.");
  return hdrs.join("\r\n");
}

const VENDOR = "deals@vendor.com";
process.env.GMAIL_ALLOWED_SENDERS = VENDOR;

// ---- unit: senderAuthenticated ----
ok(senderAuthenticated(VENDOR, mime({ from: VENDOR, ar: "mx.google.com; dmarc=pass; spf=pass; dkim=pass header.d=vendor.com" })), "dmarc=pass -> authenticated");
ok(senderAuthenticated(VENDOR, mime({ from: VENDOR, ar: "mx.google.com; dkim=pass header.d=vendor.com; spf=pass" })), "aligned dkim=pass -> authenticated");
ok(!senderAuthenticated(VENDOR, mime({ from: VENDOR, ar: "mx.google.com; dkim=pass header.d=evil.com; spf=pass" })), "dkim pass but UNaligned domain -> not authenticated");
ok(!senderAuthenticated(VENDOR, mime({ from: VENDOR, ar: "mx.google.com; dmarc=fail; dkim=fail; spf=softfail" })), "all fail -> not authenticated");
ok(!senderAuthenticated(VENDOR, mime({ from: VENDOR, ar: null })), "no Authentication-Results header -> not authenticated (fail closed)");

// A forged A-R line placed in the BODY (below the real headers) must not count.
const spoof = [
  "Authentication-Results: mx.google.com; dmarc=fail; dkim=fail",
  "From: " + VENDOR, "Subject: Offer", "",
  "Authentication-Results: mx.google.com; dmarc=pass; dkim=pass header.d=vendor.com",
  "body",
].join("\r\n");
ok(!senderAuthenticated(VENDOR, spoof), "a pass line forged in the body is ignored; only the top header counts");

// ---- allowedSender fails closed when the list is unset ----
const saved = process.env.GMAIL_ALLOWED_SENDERS;
delete process.env.GMAIL_ALLOWED_SENDERS;
ok(allowedSender(VENDOR) === false, "no GMAIL_ALLOWED_SENDERS -> reject all (fail closed)");
process.env.GMAIL_ALLOWED_SENDERS = saved;

// ---- integration through the reader: only the genuine vendor mail is accepted ----
(async () => {
  const unseen = [
    { uid: 1, from: VENDOR, subject: "real", date: null, source: mime({ from: VENDOR, ar: "mx.google.com; dmarc=pass; dkim=pass header.d=vendor.com" }) + "\r\nhttps://cdn.vendor.com/poster.jpg" },
    { uid: 2, from: VENDOR, subject: "spoofed", date: null, source: mime({ from: VENDOR, ar: "mx.google.com; dmarc=fail; dkim=fail" }) + "\r\nhttps://cdn.vendor.com/poster.jpg" },
    { uid: 3, from: "stranger@random.com", subject: "stranger", date: null, source: mime({ from: "stranger@random.com", ar: "mx.google.com; dmarc=pass; dkim=pass header.d=random.com" }) + "\r\nhttps://cdn.vendor.com/poster.jpg" },
  ];
  const seen = [];
  const fakeImap = { unseen: async () => unseen, markSeen: async (u) => seen.push(u) };
  // parseEmail stub: pull the body link through; no attachments.
  const parseEmail = async (src) => ({ text: String(src).split(/\r?\n\r?\n/).slice(1).join("\n"), attachments: [] });
  // allow the vendor CDN host so a link becomes an imageSource
  process.env.SOCIAL_IMAGE_HOSTS = "cdn.vendor.com";
  const reader = makeGmailReader({ imap: fakeImap, parseEmail });
  const posts = await reader.fetchNewImagePosts();
  ok(posts.length === 1 && posts[0].messageId === 1, "only the DMARC-passing allow-listed vendor mail is accepted (spoof + stranger dropped)");

  console.log(`\nGMAIL-AUTH PASS: allow-list required + sender authentication (DMARC / aligned DKIM, top header only). (${pass} checks)`);
})();
