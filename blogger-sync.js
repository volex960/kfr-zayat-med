/* ============================================================
   جسر بيانات بلوجر — دليل كفر الزيات الطبي
   بيخلّي صفحة المدونة تقرا من data.js بتاع الموقع بدل فيد البوستات،
   وبعد كده يظبّط أرقام الهيرو على نفس أرقام الموقع بالحرف.

   ليه: المدونة كانت بتبني الدليل من بوستاتها (١٨٠ بوست) والموقع من
   data.js (١٨٢ إدخال)، فأرقام الصفحتين كانت مختلفة. دلوقتي المصدر واحد.

   بيحمّل نفسه من أداة HTML/JavaScript في التخطيط. لو احتاجنا نرجّع
   السلوك القديم: نشيل سطر السكربت ده من الأداة وخلاص.
   ============================================================ */
(function () {
  "use strict";

  var SITE = "https://volex960.github.io/kfr-zayat-med/";
  var TYPE = {
    doctor: "أطباء",
    pharmacy: "صيدليات",
    lab: "معامل",
    radiology: "أشعة",
    hospital: "مستشفيات",
    center: "عيادات ومراكز"
  };

  var loaded = false, failed = false, waiters = [];
  var s = document.createElement("script");
  s.src = SITE + "data.js";
  s.onload = function () { loaded = true; waiters.splice(0).forEach(function (f) { f(); }); };
  s.onerror = function () { failed = true; waiters.splice(0).forEach(function (f) { f(); }); };
  document.head.appendChild(s);

  function whenData(fn) {
    if (loaded || failed) return fn();
    waiters.push(fn);
  }

  function places() { return (typeof PLACES !== "undefined" && PLACES) ? PLACES : []; }
  function specAr(e) {
    if (typeof SPECIALTIES === "undefined" || !SPECIALTIES[e.s]) return "";
    return SPECIALTIES[e.s].ar || "";
  }

  /* فيد مصنوع من data.js بنفس شكل فيد بلوجر اللي التطبيق بيفهمه */
  function buildFeed() {
    var P = places();
    var now = Date.now();
    var old = Date.UTC(2026, 10, 1); // ١ نوفمبر ٢٠٢٦ — أقدم من ٢١ يوم فمش بيتحسب «جديد»
    var entries = P.map(function (e) {
      var spec = specAr(e);
      var type = TYPE[e.t] || "أطباء";
      var html = '<p class="lead">' + spec + " — " + type + "</p>" +
        "<p><strong>العنوان:</strong> " + (e.a || "") + "</p>" +
        (e.p ? '<p><a href="tel:' + e.p + '">اتصل</a></p>' : "");
      return {
        title: { $t: e.ar },
        content: { $t: html },
        published: { $t: new Date(e.n ? now - 86400000 : old).toISOString() },
        link: [{ rel: "alternate", href: SITE }],
        category: [{ term: type }]
      };
    });
    return { feed: { "openSearch$totalResults": { $t: String(entries.length) }, entry: entries } };
  }

  /* اعتراض فيد البوستات: التطبيق بيقرا من data.js بدل بوستات المدونة */
  var orig = window.fetch;
  window.fetch = function (url) {
    var args = arguments;
    if (String(url || "").indexOf("/feeds/posts/default") >= 0) {
      return new Promise(function (resolve) {
        whenData(function () {
          if (failed || !places().length) { resolve(orig.apply(window, args)); return; }
          var body = buildFeed();
          resolve({ ok: true, json: function () { return Promise.resolve(body); } });
        });
      });
    }
    return orig.apply(window, args);
  };


  /* سطر الهوية — VIZORA Creative Media + رقم النسخة */
  function credit() {
    if (document.getElementById("kzcredit")) return;
    var d = document.createElement("div");
    d.id = "kzcredit";
    d.style.cssText = "text-align:center;font-size:12px;opacity:.75;padding:16px 10px 24px;color:#3b4a44;line-height:1.7";
    d.innerHTML = "تصميم وتطوير VIZORA Creative Media — الإصدار ٢.١<br><span style=\"display:inline-block;margin-top:4px\">كل الحقوق محفوظة © 2026</span><br><a href=\"https://t.me/vizora_markting\" target=\"_blank\" rel=\"noopener\" style=\"display:inline-block;margin-top:6px;color:#0e8a5f;font-weight:700\">كل شغلنا ومشاريعنا على تليجرام</a>";
    document.body.appendChild(d);
  }


  /* رقم النسخة على أزرار التحميل — من version.json نفسه، عشان ميبقاش رقم مكتوب بالإيد */
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function toAr(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function syncVersionLabel() {
    fetch(SITE + "version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (v) {
      if (!v || !v.app) return;
      var els = document.querySelectorAll("a, button, span, div");
      for (var i = 0; i < els.length; i++) {
        var t = (els[i].textContent || "").trim();
        if (t.indexOf("تحميل النسخة") === 0 && els[i].children.length === 0) {
          els[i].textContent = "تحميل النسخة " + toAr(v.app) + " (APK)";
        }
      }
    }).catch(function () {});
  }


  /* روابط نسخة قديمة في قالب المدونة — تتصلّح لآخر إصدار */
  function fixOldApkLinks() {
    var LATEST = "https://github.com/volex960/kfr-zayat-med/releases/latest/download/kafrelzayat-med.apk";
    var as = document.querySelectorAll("a[href]");
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute("href") || "";
      if (/v1\.9|1-kafrelzayat-med-1\.9\.apk/i.test(h)) {
        as[i].setAttribute("href", LATEST);
        as[i].setAttribute("rel", "noopener");
        as[i].setAttribute("target", "_blank");
      }
    }
  }

  /* بعد ما التطبيق يرسم: نطابق أرقام الهيرو مع أرقام الموقع */
  function align() {
    if (document.body.getAttribute("data-loaded") !== "1") { setTimeout(align, 150); return; }
    credit();
    fixOldApkLinks();
    syncVersionLabel();
    var P = places();
    if (!P.length) return;
    var docs = P.filter(function (e) { return e.t === "doctor"; });
    var nums = {
      "s-doc": docs.length,
      "s-ph": P.filter(function (e) { return e.t === "pharmacy"; }).length,
      "s-lab": P.filter(function (e) { return e.t === "lab"; }).length,
      "s-cen": P.filter(function (e) { return e.t === "center" || e.t === "radiology" || e.t === "hospital"; }).length,
      "s-spec": new Set(docs.map(function (e) { return e.s; })).size
    };
    Object.keys(nums).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = nums[id];
    });
    var cen = document.getElementById("s-cen");
    if (cen && cen.nextElementSibling) cen.nextElementSibling.textContent = "مركز وأشعة";
    var nl = document.getElementById("nowline");
    if (nl) nl.textContent = "آخر تحديث: ديسمبر ٢٠٢٦";
    var fu = document.getElementById("footupd");
    if (fu) fu.textContent = "آخر تحديث ديسمبر ٢٠٢٦ · " + P.length + " مدخل";
    window.KZBlogSync = { source: "data.js", entries: P.length, numbers: nums };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", align);
  else align();
  setTimeout(credit, 3000);
  setTimeout(fixOldApkLinks, 2500);
  setTimeout(fixOldApkLinks, 6000);
  syncVersionLabel();
})();
