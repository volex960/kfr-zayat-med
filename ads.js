/* ============================================================
   إعلانات دليل كفر الزيات الطبي
   ملف واحد بيتحكم في: البانر المتحرك فوق + المساحة الجانبية شمال
   ============================================================

   ⬇️⬇️⬇️  مكان التعديل الوحيد — بيانات المعلنين  ⬇️⬇️⬇️

   كل معلن عبارة عن كائن فيه:
     id     : كود قصير بالإنجليزي، من غير مسافات (بيتسجل بيه العدّاد)
     name   : اسم الدكتور أو المنشأة زي ما هيظهر
     spec   : التخصص أو النشاط (مثال: "أسنان" / "معمل تحاليل")
     img    : لينك الصورة (https://...) أو مسار محلي زي "photos/dr-ahmed.jpg"
     phone  : رقم التليفون للاتصال (اختياري)
     wa     : رقم الواتساب بالكود الدولي من غير + ومن غير 0 في الأول (اختياري)
              مثال: 201018374804
     url    : لينك بديل لو مش عايز زرار اتصال (اختياري)
     active : false يخفي الإعلان من غير ما تمسحه

   عشان توقف معلن مؤقتًا: خلي active:false
   عشان تشيله خالص: امسح الكائن من القايمة
   ============================================================ */

var KZ_ADS = {
  settings: {
    rotateMs: 7000,   // كل كام مللي ثانية يتبدل الإعلان
    bannerMax: 6,     // أقصى عدد معلنين في دورة البانر العلوي
    sideMax: 4        // أقصى عدد معلنين في دورة المساحة الجانبية
  },

  /* البانر العلوي المتحرك */
  banner: [
    // { id:"dr-ahmed", name:"د. أحمد محمود", spec:"أسنان", img:"photos/dr-ahmed.jpg", phone:"0402000000", wa:"201000000000", active:true }
  ],

  /* المساحة الجانبية (شمال) */
  side: [
    // { id:"lab-nour", name:"معمل النور", spec:"تحاليل طبية", img:"photos/lab-nour.jpg", phone:"0402000000", wa:"201000000000", active:true }
  ]
};

/* بيانات وهمية للمعاينة بس — بتظهر فقط لما تفتح الموقع بـ ?ad=demo
   ومش بتظهر لأي زائر عادي. */
var KZ_ADS_DEMO = {
  banner: [
    { id:"demo1", name:"د. نموذج تجريبي", spec:"أسنان — معاينة شكل الإعلان", phone:"01000000000", wa:"201000000000", active:true },
    { id:"demo2", name:"معمل نموذج تجريبي", spec:"تحاليل طبية — معاينة شكل الإعلان", phone:"01000000000", wa:"201000000000", active:true }
  ],
  side: [
    { id:"demo1", name:"د. نموذج تجريبي", spec:"أسنان", phone:"01000000000", wa:"201000000000", active:true },
    { id:"demo2", name:"مركز نموذج تجريبي", spec:"أشعة وتصوير", phone:"01000000000", wa:"201000000000", active:true }
  ]
};

(function () {
  "use strict";

  var DEMO = /[?&]ad=demo\b/.test(location.search);
  var S = (KZ_ADS && KZ_ADS.settings) || {};
  var ROTATE = Math.max(3000, S.rotateMs || 7000);

  function activeList(arr, max) {
    arr = (arr || []).filter(function (a) { return a && a.active !== false && a.name; });
    return max ? arr.slice(0, max) : arr;
  }

  var bannerAds = activeList(DEMO ? KZ_ADS_DEMO.banner : KZ_ADS.banner, S.bannerMax || 6);
  var sideAds   = activeList(DEMO ? KZ_ADS_DEMO.side   : KZ_ADS.side,   S.sideMax   || 4);

  if (!bannerAds.length && !sideAds.length) return; // مفيش معلنين = مفيش أي تغيير في الصفحة

  /* ---------- عدّاد الانطباعات والكليكات (محلي على جهاز الزائر) ---------- */
  var KEY = "kz_ads_v1";
  function today() { return new Date().toISOString().slice(0, 10); }
  function readStats() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function bump(slot, id, field) {
    try {
      var all = readStats(), d = today();
      all[d] = all[d] || {};
      all[d][slot] = all[d][slot] || {};
      all[d][slot][id] = all[d][slot][id] || { imp: 0, clk: 0 };
      all[d][slot][id][field]++;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (e) {}
  }

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) {
    var t = String(name || "").replace(/^د\.?\s*/, "").trim();
    return t ? t.charAt(0) : "؟";
  }
  function photo(a, cls) {
    if (a.img) {
      return '<div class="' + cls + '"><img src="' + esc(a.img) + '" alt="" loading="lazy" ' +
             'onerror="this.parentNode.classList.add(\'kz-ph\');this.remove()"></div>';
    }
    return '<div class="' + cls + ' kz-ph"><span>' + esc(initials(a.name)) + "</span></div>";
  }
  function waLink(a) {
    return "https://wa.me/" + String(a.wa).replace(/\D/g, "") + "?text=" +
      encodeURIComponent("السلام عليكم، وصلتك من دليل كفر الزيات الطبي");
  }

  /* ---------- ستايل ---------- */
  var css = document.createElement("style");
  css.textContent = [
    ".kz-adbar{background:linear-gradient(180deg,#0a3f30,#0e5a44);padding:10px 16px;box-sizing:border-box}",
    ".kz-adbar .kz-in{max-width:1100px;margin:0 auto;position:relative}",
    ".kz-slide{display:none;align-items:center;gap:14px;text-decoration:none;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(201,162,39,.45);border-radius:14px;padding:10px 14px}",
    ".kz-slide.on{display:flex;animation:kzFade .45s ease}",
    "@keyframes kzFade{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
    ".kz-thumb{width:56px;height:56px;flex:0 0 56px;border-radius:12px;overflow:hidden;background:#0a3f30;display:flex;align-items:center;justify-content:center;border:1px solid rgba(201,162,39,.5)}",
    ".kz-thumb img{width:100%;height:100%;object-fit:cover}",
    ".kz-thumb span{font-size:22px;font-weight:700;color:#c9a227}",
    ".kz-txt{flex:1;min-width:0;line-height:1.3}",
    ".kz-txt b{display:block;font-size:16px}",
    ".kz-txt small{display:block;opacity:.85;font-size:12.5px;margin-top:2px}",
    ".kz-tag{display:inline-block;font-size:10.5px;letter-spacing:.3px;background:#c9a227;color:#0a3f30;border-radius:6px;padding:1px 7px;font-weight:700;margin-inline-end:6px;vertical-align:middle}",
    ".kz-cta{flex:0 0 auto;background:#c9a227;color:#0a3f30;font-weight:700;font-size:13.5px;padding:9px 16px;border-radius:10px;white-space:nowrap}",
    ".kz-dots{display:flex;gap:6px;justify-content:center;margin-top:8px}",
    ".kz-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.35);display:block;cursor:pointer}",
    ".kz-dots i.on{background:#c9a227;width:18px;border-radius:4px}",
    ".kz-demo-ribbon{max-width:1100px;margin:0 auto 8px;font-size:12px;color:#0a3f30;background:#f5e6b8;border-radius:8px;padding:4px 10px;text-align:center}",
    /* الشكل بعد إضافة العمود الجانبي */
    "main.kz-grid{display:grid;grid-template-columns:minmax(0,1fr) 290px;column-gap:26px;max-width:1340px;align-items:start}",
    "main.kz-grid > :not(.kz-side){grid-column:1}",
    ".kz-side{grid-column:2;grid-row:1/-1;position:sticky;top:14px;display:flex;flex-direction:column;gap:12px}",
    ".kz-sidecard{background:#fff;border:1px solid var(--line,#e2e9e5);border-radius:16px;box-shadow:var(--shadow,0 8px 24px rgba(14,86,63,.08));padding:14px;text-align:center;text-decoration:none;color:inherit;display:none}",
    ".kz-sidecard.on{display:block;animation:kzFade .45s ease}",
    ".kz-sidephoto{width:92px;height:92px;margin:8px auto 10px;border-radius:50%;overflow:hidden;background:#e7f4ee;display:flex;align-items:center;justify-content:center;border:2px solid #c9a227}",
    ".kz-sidephoto img{width:100%;height:100%;object-fit:cover}",
    ".kz-sidephoto span{font-size:34px;font-weight:700;color:#0a6b49}",
    ".kz-sidecard b{display:block;font-size:16px;color:#14261f}",
    ".kz-sidecard small{display:block;color:#5b6b64;font-size:12.5px;margin:3px 0 12px}",
    ".kz-sidebtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}",
    ".kz-sidebtns a{flex:1;min-width:96px;text-align:center;font-size:13px;font-weight:700;padding:9px 10px;border-radius:10px;text-decoration:none}",
    ".kz-wa{background:#25d366;color:#08331c}",
    ".kz-tel{background:#0e8a5f;color:#fff}",
    "@media (max-width:980px){",
    "  main.kz-grid{display:flex;flex-direction:column;max-width:1100px}",
    "  .kz-side{position:static;order:9;width:100%;margin-top:26px}",
    "  .kz-sidecard.on{display:block}",
    "}",
    "@media (max-width:560px){",
    "  .kz-slide{gap:10px;padding:9px 10px}",
    "  .kz-thumb{width:44px;height:44px;flex-basis:44px}",
    "  .kz-txt b{font-size:14.5px}",
    "  .kz-cta{font-size:12.5px;padding:8px 12px}",
    "}",
    "@media (prefers-reduced-motion:reduce){.kz-slide.on,.kz-sidecard.on{animation:none}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- البانر العلوي ---------- */
  function buildBanner() {
    var host = document.querySelector("header.hero") || document.body.firstElementChild;
    if (!host) return;
    var box = document.createElement("div");
    box.className = "kz-adbar";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "إعلانات معلنين");

    var slides = bannerAds.map(function (a, i) {
      var href = a.url ? a.url : (a.wa ? waLink(a) : (a.phone ? "tel:" + a.phone : "#"));
      var cta = a.url ? "اعرف أكتر" : (a.wa ? "واتساب" : (a.phone ? "اتصل" : "اعرف أكتر"));
      return '<a class="kz-slide' + (i === 0 ? " on" : "") + '" data-ad="' + esc(a.id) + '" href="' +
        esc(href) + '"' + (a.url ? ' target="_blank" rel="noopener"' : "") + ">" +
        photo(a, "kz-thumb") +
        '<div class="kz-txt"><span class="kz-tag">إعلان</span><b>' + esc(a.name) + "</b>" +
        (a.spec ? "<small>" + esc(a.spec) + "</small>" : "") + "</div>" +
        '<span class="kz-cta">' + cta + "</span></a>";
    }).join("");

    var dots = bannerAds.length > 1
      ? '<div class="kz-dots">' + bannerAds.map(function (a, i) {
          return '<i class="' + (i === 0 ? "on" : "") + '" data-i="' + i + '"></i>';
        }).join("") + "</div>"
      : "";

    box.innerHTML =
      (DEMO ? '<div class="kz-demo-ribbon">نموذج تجريبي — بيانات وهمية، الإعلانات الحقيقية بتظهر لما يتمسح وضع المعاينة</div>' : "") +
      '<div class="kz-in">' + slides + dots + "</div>";

    host.parentNode.insertBefore(box, host); // البانر فوق كل حاجة، أول الصفحة
    if (bannerAds.length > 1) rotate(box, ".kz-slide", ".kz-dots i", "banner");
    else bump("banner", bannerAds[0].id, "imp");
    box.addEventListener("click", function (e) {
      var s = e.target.closest(".kz-slide");
      if (s) bump("banner", s.getAttribute("data-ad"), "clk");
    });
  }

  /* ---------- المساحة الجانبية ---------- */
  function buildSide() {
    var main = document.querySelector("main");
    if (!main) return;
    main.classList.add("kz-grid");
    var side = document.createElement("aside");
    side.className = "kz-side";
    side.setAttribute("role", "complementary");
    side.setAttribute("aria-label", "إعلان جانبي");
    side.innerHTML = sideAds.map(function (a, i) {
      var btns = "";
      if (a.wa) btns += '<a class="kz-wa" href="' + esc(waLink(a)) + '" target="_blank" rel="noopener">واتساب</a>';
      if (a.phone) btns += '<a class="kz-tel" href="tel:' + esc(a.phone) + '">اتصال</a>';
      if (!btns && a.url) btns += '<a class="kz-tel" href="' + esc(a.url) + '" target="_blank" rel="noopener">اعرف أكتر</a>';
      return '<div class="kz-sidecard' + (i === 0 ? " on" : "") + '" data-ad="' + esc(a.id) + '">' +
        '<span class="kz-tag">إعلان</span>' +
        photo(a, "kz-sidephoto") +
        "<b>" + esc(a.name) + "</b>" +
        (a.spec ? "<small>" + esc(a.spec) + "</small>" : "") +
        '<div class="kz-sidebtns">' + btns + "</div></div>";
    }).join("");
    main.appendChild(side);
    if (sideAds.length > 1) rotate(side, ".kz-sidecard", null, "side");
    else bump("side", sideAds[0].id, "imp");
    side.addEventListener("click", function (e) {
      var c = e.target.closest(".kz-sidecard");
      if (c && e.target.closest("a")) bump("side", c.getAttribute("data-ad"), "clk");
    });
  }

  /* ---------- التبديل التلقائي ---------- */
  function rotate(root, itemSel, dotSel, slot) {
    var items = [].slice.call(root.querySelectorAll(itemSel));
    var dots = dotSel ? [].slice.call(root.querySelectorAll(dotSel)) : [];
    var i = 0, timer = null, paused = false;

    function show(n) {
      items[i].classList.remove("on");
      if (dots[i]) dots[i].classList.remove("on");
      i = (n + items.length) % items.length;
      items[i].classList.add("on");
      if (dots[i]) dots[i].classList.add("on");
      bump(slot, items[i].getAttribute("data-ad"), "imp");
    }
    function start() {
      if (items.length < 2) return;
      timer = setInterval(function () { if (!paused) show(i + 1); }, ROTATE);
    }
    bump(slot, items[0].getAttribute("data-ad"), "imp");
    start();
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    dots.forEach(function (d) {
      d.addEventListener("click", function () { show(+d.getAttribute("data-i")); });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) start();
    });
  }

  function init() { buildBanner(); buildSide(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* عدّاد تقدر تشوفه من الكونسول: KZAds.stats() */
  window.KZAds = {
    stats: readStats,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    demo: DEMO
  };
})();
