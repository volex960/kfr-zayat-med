/* يبني خريطة اسم الإدخال → لينك post بلوجر من خلاصة المدونة
   التشغيل: node tools/gen-blogger-map.js   (بيكتب biz-blogger-map.json)
   بعد كده: node tools/gen-biz.js && node tools/gen-seo.js  → الـcanonical يتحوّل لبلوجر */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { execSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const FEED = "https://kafrelzayat-med.blogspot.com/feeds/posts/default?alt=json&max-results=500";
const { BIZ } = vm.runInNewContext(fs.readFileSync(path.join(ROOT, "bizdata.js"), "utf8") + ";({BIZ})");
const CAT = { gym: "جيم ولياقة", hall: "قاعات أفراح", shop: "محلات", food: "مطاعم وكافيهات", service: "خدمات" };
const norm = s => String(s || "").replace(/[\u0640\u200f\u200e]/g, "").replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();

const raw = execSync(`curl -sL --max-time 60 "${FEED}"`, { maxBuffer: 64 * 1024 * 1024 }).toString();
const feed = JSON.parse(raw).feed;
const posts = (feed.entry || []).map(e => ({
  title: e.title.$t,
  url: (e.link.find(l => l.rel === "alternate") || {}).href
}));
console.log("posts in feed:", posts.length);

const map = {};
let matched = 0;
BIZ.forEach(e => {
  const cat = CAT[e.cat] || "";
  const want = norm(`${e.n} — ${cat}`);
  const hit = posts.find(p => norm(p.title) === want) || posts.find(p => norm(p.title).startsWith(norm(e.n) + " "));
  if (hit && hit.url) { map[e.cat + "|" + e.n] = hit.url; matched++; }
});
fs.writeFileSync(path.join(ROOT, "biz-blogger-map.json"), JSON.stringify(map, null, 1), "utf8");
console.log(JSON.stringify({ entries: BIZ.length, matched, unmatched: BIZ.length - matched }));
