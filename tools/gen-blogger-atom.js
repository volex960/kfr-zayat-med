/* يولّد ملف Atom لاستيراد إدخالات دليل الخدمات على بلوجر
   التشغيل: node tools/gen-blogger-atom.js  →  /downloads/blogger-import-services.xml */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const BLOG_ID = "2495136955281243329";
const SITE = "https://volex960.github.io/kfr-zayat-med/";
const { BIZ } = vm.runInNewContext(fs.readFileSync(path.join(ROOT, "bizdata.js"), "utf8") + ";({BIZ})");
const CAT = { gym: "جيم ولياقة", hall: "قاعات أفراح", shop: "محلات", food: "مطاعم وكافيهات", service: "خدمات" };
const slugs = JSON.parse(fs.readFileSync(path.join(ROOT, "biz-slugs.json"), "utf8"));

const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugOf = e => slugs[e.cat + "|" + e.n];

let n = 0;
const base = new Date("2026-12-17T18:00:00+02:00").getTime();
const entries = [];

function entry({ title, html, label, published, id }) {
  entries.push(`  <entry>
    <id>tag:blogger.com,1999:blog-${BLOG_ID}.post-${id}</id>
    <published>${published}</published>
    <updated>${published}</updated>
    <app:control xmlns:app="http://www.w3.org/2007/app"><app:draft>no</app:draft></app:control>
    <title type="text">${esc(title)}</title>
    <content type="html">${esc(html)}</content>
    <link rel="alternate" type="text/html" href="https://kafrelzayat-med.blogspot.com/"/>
    <author><name>دليل كفر الزيات</name></author>
    <category scheme="http://schemas.google.com/g/2005#kind" term="http://schemas.google.com/blogger/2008/kind#post"/>
    <category scheme="http://www.blogger.com/atom/ns#" term="${esc(label)}"/>
  </entry>`);
}

function stamp(i) {
  const d = new Date(base + i * 60000);
  const p = x => String(x).padStart(2, "0");
  const off = "+02:00";
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}T${p(d.getUTCHours() + 2)}:${p(d.getUTCMinutes())}:00${off}`;
}

/* الإدخالات */
BIZ.forEach(e => {
  const cat = CAT[e.cat] || "خدمات";
  const sub = e.k ? ` — ${e.k}` : "";
  const gh = `${SITE}biz/${slugOf(e)}.html`;
  const rows = [];
  rows.push(`<p><b>النشاط:</b> ${esc(cat + sub)}</p>`);
  if (e.a) rows.push(`<p><b>العنوان:</b> ${esc(e.a)}</p>`);
  rows.push(`<p><b>التليفون:</b> ${e.p ? `<a href="tel:${esc(e.p)}">${esc(e.p)}</a>` : "الرقم غير متاح"}</p>`);
  if (e.fb) rows.push(`<p><b>فيسبوك:</b> <a href="${esc(e.fb)}" rel="noopener" target="_blank">صفحة النشاط</a></p>`);
  if (e.src) rows.push(`<p><b>المصدر:</b> <a href="${esc(e.src)}" rel="noopener" target="_blank">صفحة البيانات</a></p>`);
  if (e.note) rows.push(`<p><b>ملاحظات:</b> ${esc(e.note)}</p>`);
  rows.push(`<p>كفر الزيات، محافظة الغربية.</p>`);
  if (e.warn) rows.push(`<p><i>البيانات من مصدر عام، لو فيه تصحيح كلّمنا.</i></p>`);
  rows.push(`<p><a href="${gh}">شوف الإدخال على دليل كفر الزيات</a> · <a href="${SITE}biz/add.html">أضف نشاطك</a></p>`);
  entry({ title: `${e.n} — ${cat}${sub} في كفر الزيات`, html: rows.join("\n"), label: cat, published: stamp(n), id: `biz${String(++n).padStart(4, "0")}001` });
});

/* صفحة أضف نشاطك */
entry({
  title: "أضف نشاطك في دليل كفر الزيات",
  label: "أضف نشاطك",
  published: stamp(n),
  id: `biz${String(++n).padStart(4, "0")}002`,
  html: `<p>الدليل بيوصل للي بيدوّر على خدمة في كفر الزيات. لو عندك محل أو جيم أو قاعة أو ورشة أو أي نشاط، تقدر تكون في الدليل.</p>
<h3>إدخال مجاني</h3>
<ul><li>الاسم والعنوان والتليفون في قسم نشاطك.</li><li>لينك صفحة النشاط (فيسبوك) لو موجودة.</li><li>صفحة خاصة تظهر في البحث على جوجل.</li></ul>
<h3>إدخال مميّز</h3>
<ul><li>يظهر أول القسم قبل الإدخالات العادية.</li><li>صورة ووصف قصير.</li><li>زرار واتساب مباشر على رقمك.</li></ul>
<h3>إزاي تضيف نشاطك</h3>
<p>ابعت على واتساب: <a href="https://wa.me/201060616148?text=${encodeURIComponent("السلام عليكم، عايز أضيف نشاطي في دليل خدمات كفر الزيات.\nاسم النشاط: \nالنشاط: \nالعنوان: \nالتليفون: ")}" rel="noopener">اطلب إضافة نشاطك</a> — وابعت اسم النشاط والنشاط والعنوان والتليفون.</p>
<p>بنراجع البيانات ونتأكد إن الرقم بيخص النشاط، وبعدها بننشر ونبعتلك اللينك.</p>
<p>الأسعار وتفاصيل الإدخال المميّز على واتساب. بننشر بس البيانات اللي بتيجي من صاحب النشاط أو من صفحة رسمية للنشاط.</p>`
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:app="http://www.w3.org/2007/app" xmlns:thr="http://purl.org/syndication/thread/1.0">
  <title type="text">دليل كفر الزيات الطبي</title>
  <id>tag:blogger.com,1999:blog-${BLOG_ID}</id>
  <updated>${stamp(0)}</updated>
  <author><name>دليل كفر الزيات</name></author>
${entries.join("\n")}
</feed>
`;
fs.writeFileSync("/downloads/blogger-import-services.xml", xml, "utf8");
console.log(JSON.stringify({ entries: entries.length, bytes: Buffer.byteLength(xml, "utf8") }));
