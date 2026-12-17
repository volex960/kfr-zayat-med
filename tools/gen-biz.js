/* ============================================================
   مولّد صفحات دليل الخدمات (جيم + قاعات أفراح)
   بيقرا bizdata.js ويطلّع:
     biz/index.html          صفحة الدليل
     biz/gyms.html           كل الجيم
     biz/halls.html          كل القاعات
     biz/<slug>.html         صفحة لكل إدخال
     biz/urls.json           كل روابط القسم (gen-seo بيضيفها للـsitemap)
   التشغيل: node tools/gen-biz.js
   ============================================================ */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://volex960.github.io/kfr-zayat-med/";
const TODAY = new Date().toISOString().slice(0, 10);
const CSS_V = "3";

const { BIZ } = vm.runInNewContext(fs.readFileSync(path.join(ROOT, "bizdata.js"), "utf8") + ";({BIZ})");

const CAT = {
  gym: { ar: "جيم ولياقة", slug: "gyms", title: "جيم ولياقة في كفر الزيات", prefix: "gym" },
  hall: { ar: "قاعات أفراح", slug: "halls", title: "قاعات أفراح في كفر الزيات", prefix: "hall" },
  shop: { ar: "محلات", slug: "shops", title: "محلات كفر الزيات", prefix: "shop" },
  food: { ar: "مطاعم وكافيهات", slug: "food", title: "مطاعم وكافيهات كفر الزيات", prefix: "food" },
  service: { ar: "خدمات", slug: "services", title: "خدمات كفر الزيات", prefix: "svc" }
};

const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arNum = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

/* ---------- روابط ثابتة ---------- */
const BLOG_MAP_PATH = path.join(ROOT, "biz-blogger-map.json");
const blogMap = fs.existsSync(BLOG_MAP_PATH) ? JSON.parse(fs.readFileSync(BLOG_MAP_PATH, "utf8")) : {};
const canonicalOf = (e, fallback) => blogMap[e.cat + "|" + e.n] || fallback;
const slugsPath = path.join(ROOT, "biz-slugs.json");
let slugs = fs.existsSync(slugsPath) ? JSON.parse(fs.readFileSync(slugsPath, "utf8")) : {};
const used = new Set(Object.values(slugs));
let changed = false;
BIZ.forEach(e => {
  const key = e.cat + "|" + e.n;
  if (slugs[key]) return;
  const pfx = CAT[e.cat].prefix;
  let i = 1;
  while (used.has(`${pfx}-${i}`)) i++;
  slugs[key] = `${pfx}-${i}`;
  used.add(`${pfx}-${i}`);
  changed = true;
});
if (changed) fs.writeFileSync(slugsPath, JSON.stringify(slugs, null, 1), "utf8");
const slugOf = e => slugs[e.cat + "|" + e.n];

function write(rel, html) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
}

/* ---------- واتساب ---------- */
function waLink(e) {
  let d = String(e.p || "").replace(/[^\d]/g, "");
  if (d.indexOf("0020") === 0) d = d.slice(4);
  else if (d.indexOf("20") === 0 && d.length > 10) d = d.slice(2);
  else if (d.charAt(0) === "0") d = d.slice(1);
  if (!/^1[0125]\d{8}$/.test(d)) return "";
  const msg = "السلام عليكم،\nجايلكم من دليل كفر الزيات — عايز أستفسر عن " + e.n + ".";
  return "https://wa.me/20" + d + "?text=" + encodeURIComponent(msg);
}

/* ---------- القالب ---------- */
function page({ title, desc, canonical, body, jsonld }) {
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
<header class="top"><a href="/kfr-zayat-med/biz/">دليل خدمات كفر الزيات</a></header>
<main>
${body}
</main>
<footer>
  <p>دليل خدمات كفر الزيات — جيم وقاعات أفراح في كفر الزيات، محافظة الغربية.</p>
  <p><a href="/kfr-zayat-med/">الدليل الطبي الكامل</a> · <a href="/kfr-zayat-med/biz/">كل الخدمات</a> · <a href="/kfr-zayat-med/biz/gyms.html">جيم</a> · <a href="/kfr-zayat-med/biz/halls.html">قاعات أفراح</a></p>
  <p class="credit">تصميم وتطوير VIZORA Creative Media — الإصدار ٢.١<br><span class="rights">كل الحقوق محفوظة © 2026</span><br><a class="tg" href="https://t.me/vizora_markting" target="_blank" rel="noopener">كل شغلنا ومشاريعنا على تليجرام</a></p>
</footer>
</body>
</html>`;
}

const HOME = { name: "الرئيسية", url: SITE };
function crumbs(items) {
  const list = [HOME, { name: "دليل الخدمات", url: SITE + "biz/" }, ...items];
  const nav = `<nav class="crumbs" aria-label="مسار التصفح">` +
    list.map((c, i) => i === list.length - 1 ? `<span>${esc(c.name)}</span>` : `<a href="${c.url}">${esc(c.name)}</a>`).join(" ‹ ") +
    `</nav>`;
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url }))
  };
  return { nav, ld };
}

const SCHEMA = { gym: "HealthClub", hall: ["LocalBusiness", "EventVenue"], shop: "Store", food: "Restaurant", service: "LocalBusiness" };
const urls = [SITE + "biz/", SITE + "biz/gyms.html", SITE + "biz/halls.html"];

/* ---------- صفحات الأقسام ---------- */
Object.keys(CAT).forEach(k => {
  const cat = CAT[k];
  const items = BIZ.filter(e => e.cat === k);
  const withPhone = items.filter(e => e.p).length;
  const url = `${SITE}biz/${cat.slug}.html`;
  const c = crumbs([{ name: cat.ar, url }]);
  const rows = items.slice().sort((a, b) => a.n.localeCompare(b.n, "ar")).map(e =>
    `<li><a href="${slugOf(e)}.html"><b>${esc(e.n)}</b></a>${e.k ? ` <span class="sp">${esc(e.k)}</span>` : ""}` +
    `<div class="ad">${esc(e.a || "كفر الزيات")}</div>` +
    (e.p ? `<div class="ph" dir="ltr">${esc(e.p)}</div>` : `<div class="noph">الرقم غير متاح</div>`) +
    (waLink(e) ? `<a class="wa" target="_blank" rel="noopener" href="${waLink(e)}">واتساب</a>` : "") +
    `</li>`).join("\n");
  const desc = `${cat.title}: ${arNum(items.length)} مكان${withPhone ? `، ${arNum(withPhone)} منهم بأرقام تليفون` : ""}. عناوين وأرقام من صفحات عامة، في دليل خدمات كفر الزيات.`;
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [c.ld, {
      "@type": "CollectionPage", name: cat.title, description: desc, url,
      isPartOf: { "@type": "WebSite", name: "دليل خدمات كفر الزيات", url: SITE + "biz/" },
      mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.n, url: `${SITE}biz/${slugOf(e)}.html` })) }
    }]
  };
  const body = `${c.nav}
<h1>${esc(cat.title)}</h1>
<p class="intro">${arNum(items.length)} مكان${withPhone ? `، ${arNum(withPhone)} منهم بأرقام منشورة` : ""}. الأسماء والعناوين والأرقام زي ما هي منشورة في صفحات عامة.</p>
<ul class="list">
${rows}
</ul>
<p class="note">البيانات دي من مصدر عام، لو فيه تصحيح كلّمنا.</p>
<p class="cta"><a class="btn" href="add.html">أضف نشاطك للدليل</a> <a href="./">كل خدمات كفر الزيات</a></p>`;
  write(`biz/${cat.slug}.html`, page({ title: `${cat.title} | دليل خدمات كفر الزيات`, desc, canonical: url, body, jsonld }));
  if (!urls.includes(url)) urls.push(url);
  items.forEach(e => urls.push(`${SITE}biz/${slugOf(e)}.html`));
});

/* ---------- صفحة القسم الرئيسية ---------- */
(() => {
  const url = SITE + "biz/";
  const c = crumbs([]);
  const cards = Object.keys(CAT).map(k => {
    const cat = CAT[k], items = BIZ.filter(e => e.cat === k);
    return `<li><a href="${cat.slug}.html"><b>${esc(cat.ar)}</b></a> <span class="sp">${arNum(items.length)}</span><div class="ad">${arNum(items.filter(e => e.p).length)} منهم برقم تليفون</div></li>`;
  }).join("\n");
  const jsonld = { "@context": "https://schema.org", "@graph": [c.ld, { "@type": "CollectionPage", name: "دليل خدمات كفر الزيات", url, isPartOf: { "@type": "WebSite", name: "دليل كفر الزيات", url: SITE } }] };
  const body = `${c.nav}
<h1>دليل خدمات كفر الزيات</h1>
<p class="intro">جيم وقاعات أفراح في كفر الزيات، محافظة الغربية — أسماء وعناوين وأرقام منشورة، من غير أي رقم متخمّن.</p>
<ul class="list">
${cards}
</ul>
<p class="note">البيانات دي من مصادر عامة، لو فيه تصحيح كلّمنا.</p>
<p class="cta"><a class="btn" href="add.html">أضف نشاطك للدليل</a> <a href="/kfr-zayat-med/">الدليل الطبي الكامل</a></p>`;
  write("biz/index.html", page({ title: "دليل خدمات كفر الزيات — جيم وقاعات أفراح", desc: "جيم وقاعات أفراح كفر الزيات: أسماء وعناوين وأرقام تليفون منشورة، في دليل خدمات كفر الزيات.", canonical: url, body, jsonld }));
})();

/* ---------- صفحة كل إدخال ---------- */
BIZ.forEach(e => {
  const cat = CAT[e.cat];
  const url = `${SITE}biz/${slugOf(e)}.html`;
  const canon = canonicalOf(e, url);
  const c = crumbs([{ name: cat.ar, url: `${SITE}biz/${cat.slug}.html` }, { name: e.n, url }]);
  const title = `${e.n} — ${cat.ar} في كفر الزيات`;
  const desc = `${e.n}${e.a ? "، " + e.a : ""}${e.p ? "، تليفون " + e.p : ""}. ${cat.ar} في كفر الزيات، الغربية.`;
  const rows = [];
  rows.push(`<tr><th>النشاط</th><td>${esc(cat.ar + (e.k ? " — " + e.k : ""))}</td></tr>`);
  if (e.a) rows.push(`<tr><th>العنوان</th><td>${esc(e.a)}</td></tr>`);
  rows.push(`<tr><th>التليفون</th><td>${e.p ? `<a href="tel:${esc(e.p)}" dir="ltr">${esc(e.p)}</a>` : "الرقم غير متاح"}</td></tr>`);
  rows.push(`<tr><th>المدينة</th><td>كفر الزيات، الغربية</td></tr>`);
  if (e.fb) rows.push(`<tr><th>فيسبوك</th><td><a href="${esc(e.fb)}" target="_blank" rel="noopener">صفحة المكان</a></td></tr>`);
  if (e.src) rows.push(`<tr><th>المصدر</th><td><a href="${esc(e.src)}" target="_blank" rel="noopener">صفحة البيانات</a></td></tr>`);
  if (e.note) rows.push(`<tr><th>ملاحظات</th><td>${esc(e.note)}</td></tr>`);

  const mapQ = encodeURIComponent(`${e.n} ${e.a || ""} كفر الزيات`);
  const related = BIZ.filter(x => x.cat === e.cat && x.n !== e.n).slice(0, 8)
    .map(x => `<li><a href="${slugOf(x)}.html">${esc(x.n)}</a>${x.a ? ` <span class="ad">${esc(x.a)}</span>` : ""}</li>`).join("\n");

  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [c.ld, {
      "@type": SCHEMA[e.cat] || "LocalBusiness",
      name: e.n, url: canon,
      ...(e.p ? { telephone: e.p } : {}),
      address: { "@type": "PostalAddress", ...(e.a ? { streetAddress: e.a } : {}), addressLocality: "كفر الزيات", addressRegion: "الغربية", addressCountry: "EG" },
      areaServed: { "@type": "City", name: "كفر الزيات" },
      ...(e.fb ? { sameAs: [e.fb] } : {}),
      isPartOf: { "@type": "WebSite", name: "دليل خدمات كفر الزيات", url: SITE + "biz/" }
    }]
  };

  const body = `${c.nav}
<h1>${esc(e.n)}</h1>
<p class="lead">${esc(cat.ar + (e.k ? " — " + e.k : ""))} في كفر الزيات، محافظة الغربية.</p>
<table class="facts">
${rows.join("\n")}
</table>
<p class="acts">
${e.p ? `<a class="btn" href="tel:${esc(e.p)}">اتصل</a>` : ""}
${waLink(e) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${waLink(e)}">واتساب</a>` : ""}
<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${mapQ}">الخريطة</a>
</p>
${e.warn ? `<p class="note">البيانات من مصدر عام، لو فيه تصحيح كلّمنا.</p>` : `<p class="note">البيانات دي من صفحات عامة. اتصل قبل الزيارة لتأكيد التفاصيل.</p>`}
<p class="cta"><a class="btn ghost" href="${cat.slug}.html">← رجوع لقسم ${esc(cat.ar)}</a></p>
<h2>${esc(cat.ar)} تانية في كفر الزيات</h2>
<ul class="list">
${related}
</ul>`;
  write(`biz/${slugOf(e)}.html`, page({ title: `${title} | دليل خدمات كفر الزيات`, desc, canonical: canon, body, jsonld }));
});


/* ---------- صفحة أضف نشاطك ---------- */
(() => {
  const url = SITE + "biz/add.html";
  const c = crumbs([{ name: "أضف نشاطك", url }]);
  const waMsg = "السلام عليكم، عايز أضيف نشاطي في دليل خدمات كفر الزيات.\nاسم النشاط: \nالنشاط: \nالعنوان: \nالتليفون: ";
  const wa = "https://wa.me/201060616148?text=" + encodeURIComponent(waMsg);
  const jsonld = { "@context": "https://schema.org", "@graph": [c.ld, { "@type": "WebPage", name: "أضف نشاطك في دليل خدمات كفر الزيات", url, isPartOf: { "@type": "WebSite", name: "دليل خدمات كفر الزيات", url: SITE + "biz/" } }] };
  const body = `${c.nav}
<h1>أضف نشاطك في دليل كفر الزيات</h1>
<p class="intro">الدليل بيوصل للي بيدوّر على خدمة في كفر الزيات. لو عندك محل أو جيم أو قاعة أو ورشة أو أي نشاط، تقدر تكون في الدليل.</p>

<h2>إدخال مجاني</h2>
<ul class="list">
  <li><b>الاسم والعنوان والتليفون</b><div class="ad">بيظهروا في قسم نشاطك جوه الدليل.</div></li>
  <li><b>لينك صفحة النشاط</b><div class="ad">لو عندك صفحة فيسبوك، بنحطها في الإدخال.</div></li>
  <li><b>ظهور في البحث على جوجل</b><div class="ad">كل إدخال له صفحة خاصة بتظهر في نتائج البحث.</div></li>
</ul>

<h2>إدخال مميّز</h2>
<ul class="list">
  <li><b>يظهر أول القسم</b><div class="ad">قبل الإدخالات العادية في قسم نشاطك.</div></li>
  <li><b>صورة ووصف</b><div class="ad">صورة للنشاط ووصف قصير باللي بتقدمه.</div></li>
  <li><b>زرار واتساب مباشر</b><div class="ad">العميل يفتح واتساب على رقمك برسالة جاهزة.</div></li>
</ul>

<h2>إزاي تضيف نشاطك</h2>
<ul class="list">
  <li><b>١. ابعت البيانات</b><div class="ad">اضغط زرار واتساب تحت وابعت اسم النشاط والنشاط والعنوان والتليفون.</div></li>
  <li><b>٢. نراجعها</b><div class="ad">بنتأكد إن الرقم بيخص النشاط فعلًا وإن العنوان مظبوط.</div></li>
  <li><b>٣. ننشرها</b><div class="ad">الإدخال بيظهر في القسم بتاعه، وبنبعتلك اللينك.</div></li>
</ul>

<p class="acts"><a class="btn" target="_blank" rel="noopener" href="${wa}">اطلب إضافة نشاطك على واتساب</a></p>

<p class="note">الأسعار وتفاصيل الإدخال المميّز على واتساب. بننشر بس البيانات اللي بتيجي من صاحب النشاط أو من صفحة رسمية للنشاط — مفيش أرقام من إعلانات أو أرقام مش متأكدة.</p>
<p class="cta"><a href="./">كل خدمات كفر الزيات</a></p>`;
  write("biz/add.html", page({ title: "أضف نشاطك في دليل كفر الزيات — إدخال مجاني وإدخال مميّز", desc: "أضف نشاطك في دليل خدمات كفر الزيات: إدخال مجاني بالاسم والعنوان والتليفون، وإدخال مميّز بصورة ووصف وزرار واتساب.", canonical: url, body, jsonld }));
  urls.push(url);
})();

fs.writeFileSync(path.join(ROOT, "biz", "urls.json"), JSON.stringify(urls, null, 1), "utf8");
console.log(JSON.stringify({ entries: BIZ.length, pages: urls.length }, null, 1));
