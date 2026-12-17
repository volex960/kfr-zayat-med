/* ============================================================
   زرار «احجز» — دليل كفر الزيات الطبي
   بيفتح واتساب على رقم المنشأة برسالة جاهزة فيها اسمها وتخصصها.
   منشأة من غير موبايل: مفيش زرار أصلاً (بيتعرض «اتصل» بدله).
   ============================================================ */
(function () {
  "use strict";

  function digits(s) { return String(s || "").replace(/[^\d]/g, ""); }

  /* رقم مصري → صيغة دولية للواتساب. null لو مش موبايل. */
  function waNumber(raw) {
    var d = digits(raw);
    if (d.indexOf("0020") === 0) d = d.slice(4);
    else if (d.indexOf("20") === 0 && d.length > 10) d = d.slice(2);
    else if (d.charAt(0) === "0") d = d.slice(1);
    if (!/^1[0125]\d{8}$/.test(d)) return null;
    return "20" + d;
  }

  function message(name, spec) {
    return "السلام عليكم،\n"
      + "عايز أحجز موعد عند " + name + (spec ? " (" + spec + ")" : "") + ".\n"
      + "جايلكم من دليل كفر الزيات الطبي — ممكن تأكدوا لي أقرب ميعاد متاح؟";
  }

  function go(btn) {
    var phone = btn.getAttribute("data-phone") || "";
    var name = btn.getAttribute("data-name") || "";
    var spec = btn.getAttribute("data-spec") || "";
    var wa = waNumber(phone);
    if (!wa) return;
    var url = "https://wa.me/" + wa + "?text=" + encodeURIComponent(message(name, spec));
    var w = window.open(url, "_blank");
    if (!w) { location.href = url; }        /* لو المتصفح منع النافذة */
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-kz-book]") : null;
    if (!b) return;
    e.preventDefault();
    go(b);
  });

  window.KZBook = { waNumber: waNumber, message: message };
})();
