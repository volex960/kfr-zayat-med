/* ============================================================
   مولّد صفحات SEO لدليل كفر الزيات الطبي
   بيقرا data.js ويطلّع:
     sp/*.html      صفحات التخصصات والأقسام
     p/*.html       صفحة لكل مدخل (طبيب/صيدلية/معمل/مركز)
     sitemap.xml    كل الصفحات
     robots.txt
     seo-map.js     خريطة الاسم → لينك الصفحة (بيستخدمها الموقع)
     slugs.json     الروابط الثابتة (متتغيّرش لما البيانات تتحدّث)
   التشغيل: node tools/gen-seo.js
   ============================================================ */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://volex960.github.io/kfr-zayat-med/";
const TODAY = new Date().toISOString().slice(0, 10);
const CSS_V = "3"; // ارفع الرقم ده مع أي تعديل في seo.css

const src = fs.readFileSync(path.join(ROOT, "data.js"), "utf8");
const { PLACES, SPECIALTIES } = vm.runInNewContext(src + ";({PLACES,SPECIALTIES})");

const TYPE_AR = {
  doctor: "أطباء", pharmacy: "صيدليات", lab: "معامل تحاليل",
  radiology: "مراكز أشعة", center: "عيادات ومراكز", hospital: "مستشفيات"
};
const TYPE_SLUG = { doctor: "doctors", pharmacy: "pharmacies", lab: "labs", radiology: "radiology", center: "centers", hospital: "hospitals" };
const SLUG_PREFIX = { doctor: "dr", pharmacy: "ph", lab: "lab", radiology: "rad", center: "ctr", hospital: "hosp" };
const SCHEMA_TYPE = { doctor: "Physician", pharmacy: "Pharmacy", lab: "DiagnosticLab", radiology: "MedicalClinic", center: "MedicalClinic", hospital: "Hospital" };

/* ---------- روابط ثابتة ---------- */
const slugsPath = path.join(ROOT, "slugs.json");
let slugs = {};
if (fs.existsSync(slugsPath)) slugs = JSON.parse(fs.readFileSync(slugsPath, "utf8"));
const used = new Set(Object.values(slugs));
let changed = false;
PLACES.forEach(e => {
  const key = e.t + "|" + e.ar;
  if (slugs[key]) return;
  const pfx = SLUG_PREFIX[e.t] || "x";
  let i = 1;
  while (used.has(`${pfx}-${i}`)) i++;
  slugs[key] = `${pfx}-${i}`;
  used.add(`${pfx}-${i}`);
  changed = true;
});
if (changed) fs.writeFileSync(slugsPath, JSON.stringify(slugs, null, 1), "utf8");
const slugOf = e => slugs[e.t + "|" + e.ar];

/* ---------- أدوات ---------- */
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arNum = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const specAr = e => (SPECIALTIES[e.s] && SPECIALTIES[e.s].ar) || "";
const kindOf = e => (e.t === "doctor" ? "طبيب" : TYPE_AR[e.t]);

function write(rel, html) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
}

/* ---------- قالب ---------- */
function page({ title, desc, canonical, body, jsonld, nav }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="ar_EG">
<link rel="stylesheet" href="/kfr-zayat-med/seo.css?v=${CSS_V}">
<link rel="icon" type="image/png" sizes="32x32" href="/kfr-zayat-med/icons/favicon-32.png">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
<header class="top"><a href="/kfr-zayat-med/">دليل كفر الزيات الطبي</a></header>
<main>
${nav || ""}
${body}
</main>
<footer>
  <p>دليل كفر الزيات الطبي — دليل مستقل لأطباء وصيدليات ومعامل ومراكز كفر الزيات، محافظة الغربية.</p>
  <p><a href="/kfr-zayat-med/">الدليل الكامل والبحث</a> · <a href="/kfr-zayat-med/sp/">كل التخصصات</a> · <a href="/kfr-zayat-med/biz/">دليل الخدمات</a></p>
  <p class="credit">تصميم وتطوير VIZORA Creative Media — الإصدار ٢.١<br><span class="rights">كل الحقوق محفوظة © 2026</span><br><a class="tg" href="https://t.me/vizora_markting" target="_blank" rel="noopener">كل شغلنا ومشاريعنا على تليجرام</a></p>
</footer>
</body>
</html>`;
}


/* رابط واتساب جاهز للحجز — موبايل بس */
function waLink(e) {
  var d = String(e.p || "").replace(/[^\d]/g, "");
  if (d.indexOf("0020") === 0) d = d.slice(4);
  else if (d.indexOf("20") === 0 && d.length > 10) d = d.slice(2);
  else if (d.charAt(0) === "0") d = d.slice(1);
  if (!/^1[0125]\d{8}$/.test(d)) return "";
  var msg = "السلام عليكم،\nعايز أحجز موعد عند " + e.ar + (specAr(e) ? " (" + specAr(e) + ")" : "") +
            ".\nجايلكم من دليل كفر الزيات الطبي — ممكن تأكدوا لي أقرب ميعاد متاح؟";
  return "https://wa.me/20" + d + "?text=" + encodeURIComponent(msg);
}

const HOME_CRUMB = { name: "الرئيسية", url: SITE };
function crumbs(items) {
  const list = [HOME_CRUMB, ...items];
  const nav = `<nav class="crumbs" aria-label="مسار التصفح">` +
    list.map((c, i) => i === list.length - 1 ? `<span>${esc(c.name)}</span>` : `<a href="${c.url}">${esc(c.name)}</a>`).join(" ‹ ") +
    `</nav>`;
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url }))
  };
  return { nav, ld };
}

/* ---------- تجميع ---------- */
const groups = new Map(); // slug -> {title, type, specKey, items}
PLACES.forEach(e => {
  let key, title;
  if (e.t === "doctor") { key = "doc-" + e.s; title = "أطباء " + specAr(e); }
  else { key = TYPE_SLUG[e.t]; title = TYPE_AR[e.t]; }
  if (!groups.has(key)) groups.set(key, { key, title, type: e.t, spec: e.s, items: [] });
  groups.get(key).items.push(e);
});

/* ---------- صفحات التخصصات ---------- */
const specLinks = [];
groups.forEach(g => {
  const url = `${SITE}sp/${g.key}.html`;
  specLinks.push({ title: g.title, url, n: g.items.length });
});

groups.forEach(g => {
  const url = `${SITE}sp/${g.key}.html`;
  const isDoctor = g.type === "doctor";
  const h1 = isDoctor ? `${g.title} في كفر الزيات` : `${g.title} في كفر الزيات`;
  const areas = [...new Set(g.items.map(e => (e.a || "").split(/[-،,]/)[0].trim()).filter(Boolean))].slice(0, 8);
  const withPhone = g.items.filter(e => e.p).length;
  const desc = `${h1}: عدد المداخل ${arNum(g.items.length)}، منها ${arNum(withPhone)} برقم تليفون. عناوين وأرقام ${isDoctor ? "الأطباء" : "الأماكن"} في كفر الزيات، محافظة الغربية.`;
  const intro = `<p class="intro">${esc(h1)} — عدد المداخل ${arNum(g.items.length)} في دليل كفر الزيات الطبي${withPhone ? `، منها ${arNum(withPhone)} بأرقام تليفون منشورة` : ""}.${areas.length ? ` أبرز الشوارع: ${esc(areas.join(" · "))}.` : ""}</p>`;

  const rows = g.items.slice().sort((a, b) => a.ar.localeCompare(b.ar, "ar")).map(e => {
    const href = `p/${slugOf(e)}.html`;
    return `<li><a href="${href}"><b>${esc(e.ar)}</b></a>` +
      (e.s && isDoctor ? ` <span class="sp">${esc(specAr(e))}</span>` : "") +
      `<div class="ad">${esc(e.a || "كفر الزيات")}</div>` +
      (e.p ? `<div class="ph" dir="ltr">${esc(e.p)}</div>` : `<div class="noph">الرقم غير منشور</div>`) + `</li>`;
  }).join("\n");

  const c = crumbs([{ name: "كل التخصصات", url: SITE + "sp/" }, { name: g.title, url }]);
  const others = specLinks.filter(s => s.url !== url).slice(0, 12)
    .map(s => `<a href="${s.url}">${esc(s.title)} (${arNum(s.n)})</a>`).join(" · ");

  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      c.ld,
      {
        "@type": "CollectionPage", name: h1, description: desc, url,
        isPartOf: { "@type": "WebSite", name: "دليل كفر الزيات الطبي", url: SITE },
        mainEntity: {
          "@type": "ItemList", numberOfItems: g.items.length,
          itemListElement: g.items.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.ar, url: `${SITE}p/${slugOf(e)}.html` }))
        }
      }
    ]
  };

  const body = `${c.nav}
<h1>${esc(h1)}</h1>
${intro}
<ul class="list">
${rows}
</ul>
<h2>تخصصات وأقسام تانية في كفر الزيات</h2>
<p class="others">${others}</p>
<p class="cta"><a href="/kfr-zayat-med/">ابحث في الدليل الكامل</a></p>`;

  write(`sp/${g.key}.html`, page({ title: `${h1} | دليل كفر الزيات الطبي`, desc, canonical: url, body, jsonld }));
});

/* ---------- صفحة كل الأطباء ---------- */
(() => {
  const docs = PLACES.filter(e => e.t === "doctor");
  const url = SITE + "sp/doctors.html";
  const bySpec = new Map();
  docs.forEach(e => { if (!bySpec.has(e.s)) bySpec.set(e.s, []); bySpec.get(e.s).push(e); });
  const c = crumbs([{ name: "كل التخصصات", url: SITE + "sp/" }, { name: "أطباء كفر الزيات", url }]);
  const blocks = [...bySpec.entries()].map(([k, arr]) => {
    const items = arr.slice().sort((a, b) => a.ar.localeCompare(b.ar, "ar"))
      .map(e => `<li><a href="p/${slugOf(e)}.html"><b>${esc(e.ar)}</b></a><div class="ad">${esc(e.a || "كفر الزيات")}</div>${e.p ? `<div class="ph" dir="ltr">${esc(e.p)}</div>` : ""}${waLink(e) ? `<a class="wa" target="_blank" rel="noopener" href="${waLink(e)}">احجز واتساب</a>` : ""}</li>`).join("\n");
    return `<h2>${esc(SPECIALTIES[k] ? SPECIALTIES[k].ar : k)} <span class="sp">${arNum(arr.length)}</span></h2>\n<ul class="list">\n${items}\n</ul>`;
  }).join("\n");
  const desc = `أطباء كفر الزيات: ${arNum(docs.length)} طبيب في ${arNum(bySpec.size)} تخصص، بعناوينهم وأرقام تليفوناتهم المنشورة. دليل كفر الزيات الطبي.`;
  const jsonld = { "@context": "https://schema.org", "@type": "CollectionPage", name: "أطباء كفر الزيات", description: desc, url, mainEntity: { "@type": "ItemList", numberOfItems: docs.length, itemListElement: docs.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.ar, url: `${SITE}p/${slugOf(e)}.html` })) } };
  const body = `${c.nav}\n<h1>أطباء كفر الزيات</h1>\n<p class="intro">${arNum(docs.length)} طبيب في ${arNum(bySpec.size)} تخصص في كفر الزيات، محافظة الغربية. الأسماء والعناوين والأرقام زي ما هي منشورة في الدليل.</p>\n${blocks}`;
  write("sp/doctors.html", page({ title: "أطباء كفر الزيات — دليل الأطباء بالتخصص | دليل كفر الزيات الطبي", desc, canonical: url, body, jsonld }));
  groups.set("doctors", { key: "doctors", title: "أطباء كفر الزيات", type: "doctor", items: docs });
})();

/* ---------- صفحة كل التخصصات ---------- */
(() => {
  const url = SITE + "sp/";
  const items = [...groups.values()].map(g => ({ name: g.title, url: `${SITE}sp/${g.key}.html`, n: g.items.length }));
  const c = crumbs([{ name: "كل التخصصات", url }]);
  const jsonld = { "@context": "https://schema.org", "@type": "CollectionPage", name: "كل التخصصات والأقسام", url, mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.url })) } };
  const body = `${c.nav}
<h1>كل التخصصات والأقسام في دليل كفر الزيات الطبي</h1>
<p class="intro">عدد المداخل ${arNum(PLACES.length)} في ${arNum(items.length)} تخصص وقسم. اختار اللي يهمك:</p>
<ul class="list grid2">
${items.map(it => `<li><a href="${it.url}"><b>${esc(it.name)}</b></a> <span class="sp">${arNum(it.n)}</span></li>`).join("\n")}
</ul>`;
  write("sp/index.html", page({ title: "كل التخصصات والأقسام | دليل كفر الزيات الطبي", desc: "كل تخصصات وأقسام دليل كفر الزيات الطبي: أطباء، صيدليات، معامل تحاليل، مراكز أشعة وعيادات.", canonical: url, body, jsonld }));
})();

/* ---------- صفحات المداخل ---------- */
PLACES.forEach(e => {
  const slug = slugOf(e);
  const url = `${SITE}p/${slug}.html`;
  const kind = kindOf(e);
  const title = `${e.ar} — ${kind} في كفر الزيات | دليل كفر الزيات الطبي`;
  const desc = `${e.ar} — ${kind}${e.a ? "، " + e.a : ""}${e.p ? "، تليفون " + e.p : ""}. بيانات من دليل كفر الزيات الطبي.`;
  const groupKey = e.t === "doctor" ? "doc-" + e.s : TYPE_SLUG[e.t];
  const c = crumbs([
    { name: "كل التخصصات", url: SITE + "sp/" },
    { name: groups.get(groupKey).title, url: `${SITE}sp/${groupKey}.html` },
    { name: e.ar, url }
  ]);

  const rows = [];
  rows.push(`<tr><th>النوع</th><td>${esc(e.t === "doctor" ? "طبيب" : TYPE_AR[e.t])}</td></tr>`);
  if ((e.t === "doctor" || e.t === "center") && specAr(e) && e.s !== "center") rows.push(`<tr><th>التخصص</th><td>${esc(specAr(e))}</td></tr>`);
  if (e.a) rows.push(`<tr><th>العنوان</th><td>${esc(e.a)}</td></tr>`);
  if (e.p) rows.push(`<tr><th>التليفون</th><td dir="ltr"><a href="tel:${esc(e.p)}">${esc(e.p)}</a></td></tr>`);
  if (e.src && /^https?:\/\//.test(e.src)) rows.push(`<tr><th>المصدر</th><td><a href="${esc(e.src)}" target="_blank" rel="noopener noreferrer">صفحة المصدر</a></td></tr>`);
  if (e.h && e.h.ar) rows.push(`<tr><th>المواعيد</th><td>${esc(e.h.ar)}</td></tr>`);
  rows.push(`<tr><th>المدينة</th><td>كفر الزيات، الغربية</td></tr>`);

  const mapQ = encodeURIComponent(`${e.ar} ${e.a || ""} كفر الزيات`);
  const related = (groups.get(groupKey).items.filter(x => x.ar !== e.ar))
    .sort((a, b) => (a.a || "").localeCompare(b.a || "", "ar")).slice(0, 8)
    .map(x => `<li><a href="p/${slugOf(x)}.html">${esc(x.ar)}</a>${x.a ? ` <span class="ad">${esc(x.a)}</span>` : ""}</li>`).join("\n");

  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      c.ld,
      {
        "@type": SCHEMA_TYPE[e.t] || "MedicalBusiness",
        name: e.ar,
        url,
        ...(e.en ? { alternateName: e.en } : {}),
        ...(e.p ? { telephone: e.p } : {}),
        ...(e.t === "doctor" && specAr(e) ? { medicalSpecialty: specAr(e) } : {}),
        address: {
          "@type": "PostalAddress",
          ...(e.a ? { streetAddress: e.a } : {}),
          addressLocality: "كفر الزيات",
          addressRegion: "الغربية",
          addressCountry: "EG"
        },
        areaServed: { "@type": "City", name: "كفر الزيات" },
        ...(e.h && e.h.ar ? { openingHours: e.h.ar } : {}),
        isPartOf: { "@type": "WebSite", name: "دليل كفر الزيات الطبي", url: SITE }
      }
    ]
  };

  const body = `${c.nav}
<h1>${esc(e.ar)}</h1>
<p class="lead">${esc(kind)} في كفر الزيات، محافظة الغربية.</p>
<table class="facts">
${rows.join("\n")}
</table>
<p class="acts">
${waLink(e) ? `<a class="btn" target="_blank" rel="noopener" href="${waLink(e)}">احجز على واتساب</a>` : ""}
${e.p ? `<a class="btn ghost" href="tel:${esc(e.p)}">اتصل</a>` : ""}
<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${mapQ}">الخريطة</a>
<a class="btn ghost" href="/kfr-zayat-med/?q=${encodeURIComponent(e.ar)}">شوفه في الدليل</a>
</p>
${related ? `<h2>${esc(groups.get(groupKey).title)} تانية في كفر الزيات</h2>
<ul class="list">
${related}
</ul>` : ""}
${waLink(e) ? `<p>زر واتساب بيفتح رسالة طلب موعد. الموعد يتأكد بعد رد العيادة.</p>` : ""}
<p class="note">البيانات دي من دليل كفر الزيات الطبي، ومصدرها صفحات عامة. اتصل قبل الزيارة لتأكيد العنوان والميعاد.</p>`;

  write(`p/${slug}.html`, page({ title, desc, canonical: url, body, jsonld }));
});

/* ---------- sitemap + robots ---------- */
specLinks.unshift({ title: "أطباء كفر الزيات", url: SITE + "sp/doctors.html", n: PLACES.filter(e => e.t === "doctor").length });
const bizUrlsPath = path.join(ROOT, "biz", "urls.json");
const bizUrls = fs.existsSync(bizUrlsPath) ? JSON.parse(fs.readFileSync(bizUrlsPath, "utf8")) : [];
const urls = [SITE, SITE + "sp/", SITE + "ads.html", ...specLinks.map(s => s.url), ...PLACES.map(e => `${SITE}p/${slugOf(e)}.html`), ...bizUrls];

/* ---------- تحديث بلوك التصفح في الصفحة الرئيسية ---------- */
(() => {
  const idx = path.join(ROOT, "index.html");
  let html = fs.readFileSync(idx, "utf8");
  const a = "<!--SEO-INDEX-->", b = "<!--/SEO-INDEX-->";
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < 0) return;
  const links = specLinks.map(s => `      <a href="${s.url.replace(SITE, "")}">${esc(s.title)} <span class="n">${arNum(s.n)}</span></a>`).join("\n");
  html = html.slice(0, i + a.length) + "\n" + links + "\n      " + html.slice(j);
  fs.writeFileSync(idx, html, "utf8");
})();
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join("\n")}
</urlset>`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`, "utf8");

/* ---------- خريطة الأسماء للينكات الداخلية ---------- */
const map = {};
PLACES.forEach(e => { map[e.ar] = `p/${slugOf(e)}.html`; });
fs.writeFileSync(path.join(ROOT, "seo-map.js"), "window.KZ_SEO=" + JSON.stringify(map) + ";\n", "utf8");


/* ---------- تنظيف الصفحات القديمة (أسماء اتغيّرت أو إدخالات اتدمجت) ---------- */
function pruneStale() {
  const keep = new Set(PLACES.map(e => slugOf(e) + ".html"));
  let removed = 0;
  for (const dir of ["p", "sp"]) {
    const d = path.join(ROOT, dir);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith(".html")) continue;
      if (dir === "p" && !keep.has(f)) { fs.unlinkSync(path.join(d, f)); removed++; }
    }
  }
  return removed;
}
const pruned = pruneStale();

console.log(JSON.stringify({ places: PLACES.length, groups: groups.size, pages: PLACES.length + groups.size + 1, urls: urls.length, pruned }, null, 1));
