/* ============================================================
   حجز موعد حقيقي — دليل كفر الزيات الطبي
   الزائر يختار يوم وفترة ويكتب اسمه ورقمه، والطلب بيتبعت
   على واتساب لرقم المنشأة نفسه. مفيش تخزين على سيرفر،
   ومفيش زرار حجز على منشأة من غير موبايل.
   ============================================================ */
(function () {
  "use strict";

  var CSS = ''
    + '#kzBookMask{position:fixed;inset:0;background:rgba(9,32,25,.55);z-index:10000;display:none;align-items:center;justify-content:center;padding:14px}'
    + '#kzBookMask.on{display:flex}'
    + '#kzBookCard{background:#fff;border-radius:18px;max-width:440px;width:100%;padding:20px;font-family:Tajawal,Tahoma,Arial,sans-serif;color:#173d2f;direction:rtl;max-height:92vh;overflow:auto}'
    + '#kzBookCard h2{margin:0 0 2px;font-size:19px}'
    + '#kzBookCard .sub{margin:0 0 14px;color:#5b7469;font-size:13px}'
    + '#kzBookCard label{display:block;font-size:12.5px;font-weight:700;margin:10px 0 5px;color:#2c5747}'
    + '#kzBookCard input,#kzBookCard select,#kzBookCard textarea{width:100%;padding:11px 12px;border:1px solid #dbe7e1;border-radius:11px;font:inherit;box-sizing:border-box;background:#fff;color:#173d2f}'
    + '#kzBookCard .row{display:flex;gap:10px}#kzBookCard .row>div{flex:1}'
    + '#kzBookErr{color:#8a2b2b;font-size:12.5px;min-height:16px;margin:8px 0 0}'
    + '#kzBookCard .acts{display:flex;gap:10px;margin-top:14px}'
    + '#kzBookCard button{flex:1;padding:12px;border-radius:11px;border:1px solid #dbe7e1;background:#fff;color:#173d2f;font:700 14px Tajawal,Tahoma,Arial,sans-serif;cursor:pointer}'
    + '#kzBookCard button.primary{background:#0e8a5f;border-color:#0e8a5f;color:#fff}'
    + '#kzBookCard .note{background:#f3f8f5;border:1px solid #e0ece5;border-radius:11px;padding:11px 12px;font-size:12.5px;color:#3d5a4e;line-height:1.7;margin-top:12px}'
    + '#kzBookCard .code{font-weight:800;color:#0e8a5f;letter-spacing:.5px}'
    + '#kzBookCard .msg{white-space:pre-wrap;background:#fbfdfc;border:1px dashed #cfe0d7;border-radius:11px;padding:11px 12px;font-size:12.5px;color:#2c5747;margin-top:10px;max-height:150px;overflow:auto}';

  var MASK = null, CTX = null;

  function injectCSS() {
    if (document.getElementById("kzBookCss")) return;
    var st = document.createElement("style");
    st.id = "kzBookCss";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function digits(s) { return String(s || "").replace(/[^\d]/g, ""); }

  /* رقم مصري → صيغة دولية للواتساب. بيرجّع null لو الرقم أرضي (مش على واتساب). */
  function waNumber(raw) {
    var d = digits(raw);
    if (d.indexOf("0020") === 0) d = d.slice(4);
    else if (d.indexOf("20") === 0 && d.length > 10) d = d.slice(2);
    else if (d.charAt(0) === "0") d = d.slice(1);
    if (!/^1[0125]\d{8}$/.test(d)) return null;      /* موبايل مصري بس */
    return "20" + d;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function plusDaysISO(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function arDate(iso) {
    try {
      var p = iso.split("-");
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
      return days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
    } catch (e) { return iso; }
  }
  function code() {
    return "KZ-" + String(Date.now()).slice(-6);
  }

  function buildMask() {
    injectCSS();
    var m = document.createElement("div");
    m.id = "kzBookMask";
    m.innerHTML = '<div id="kzBookCard" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    return m;
  }

  function close() { if (MASK) MASK.classList.remove("on"); }

  function form() {
    var periods = [
      ["صباحًا (٩ص - ١٢م)", "صباحًا ٩-١٢"],
      ["ظهرًا (١٢م - ٤م)", "ظهرًا ١٢-٤"],
      ["مساءً (٤م - ٩م)", "مساءً ٤-٩"]
    ];
    var opts = periods.map(function (p) { return '<option value="' + p[1] + '">' + p[0] + "</option>"; }).join("");
    var card = document.getElementById("kzBookCard");
    card.innerHTML = '<h2>حجز موعد</h2>'
      + '<p class="sub">' + CTX.name + " — الطلب بيتبعت على واتساب لرقم المنشأة.</p>"
      + '<div class="row"><div><label>اليوم</label><input id="kzBDate" type="date" min="' + todayISO() + '" max="' + plusDaysISO(30) + '" value="' + todayISO() + '"></div>'
      + '<div><label>الفترة</label><select id="kzBPeriod">' + opts + "</select></div></div>"
      + '<label>الاسم</label><input id="kzBName" type="text" placeholder="اسمك" autocomplete="name">'
      + '<label>رقم الموبايل</label><input id="kzBPhone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="tel" dir="ltr">'
      + '<label>ملاحظات (اختياري)</label><input id="kzBNote" type="text" placeholder="مثال: كشف أول مرة">'
      + '<div id="kzBookErr"></div>'
      + '<div class="acts"><button type="button" id="kzBCancel">إلغاء</button><button type="button" class="primary" id="kzBSend">أرسل الطلب</button></div>'
      + '<div class="note">الطلب بيروح للمنشأة على واتساب، والتأكيد النهائي للميعاد بيجي من العيادة نفسها مش من الدليل.</div>';
    document.getElementById("kzBCancel").addEventListener("click", close);
    document.getElementById("kzBSend").addEventListener("click", submit);
  }

  function submit() {
    var err = document.getElementById("kzBookErr");
    err.textContent = "";
    var date = document.getElementById("kzBDate").value;
    var period = document.getElementById("kzBPeriod").value;
    var name = document.getElementById("kzBName").value.trim();
    var phone = digits(document.getElementById("kzBPhone").value);
    var note = document.getElementById("kzBNote").value.trim();

    if (!date || date < todayISO()) { err.textContent = "اختار يوم من النهاردة ورايح."; return; }
    if (name.length < 3) { err.textContent = "اكتب اسمك (٣ حروف على الأقل)."; return; }
    if (!/^01[0125]\d{8}$/.test(phone)) { err.textContent = "رقم الموبايل لازم يبقى ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015."; return; }

    var msg = "طلب حجز من دليل كفر الزيات الطبي\n"
      + "المنشأة: " + CTX.name + "\n"
      + "الاسم: " + name + "\n"
      + "الموبايل: " + phone + "\n"
      + "اليوم: " + arDate(date) + "\n"
      + "الفترة: " + period + "\n"
      + (note ? "ملاحظات: " + note + "\n" : "")
      + "الكود: " + CTX.code;

    var url = "https://wa.me/" + CTX.wa + "?text=" + encodeURIComponent(msg);

    try {
      if (window.KZ && KZ.store && KZ.store.addBooking) {
        KZ.store.addBooking({
          placeId: CTX.id || "", placeName: CTX.name, phoneTo: CTX.phone,
          name: name, phone: phone, date: date, period: period, note: note,
          code: CTX.code, channel: "whatsapp"
        });
      }
    } catch (e) {}

    var card = document.getElementById("kzBookCard");
    card.innerHTML = '<h2>خطوة واحدة فاضلة</h2>'
      + '<p class="sub">فتحنا لك واتساب على رقم ' + CTX.name + '. <b>اضغط «إرسال» جوه واتساب</b> عشان الطلب يوصل فعلًا.</p>'
      + '<div class="msg">' + msg.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</div>"
      + '<div class="note">كود طلبك <span class="code">' + CTX.code + '</span> — احتفظ بيه. التأكيد النهائي للميعاد من العيادة، ولو الميعاد مش مناسب هيكلموك.</div>'
      + '<div class="acts"><button type="button" id="kzBClose">تم</button><button type="button" class="primary" id="kzBOpen">افتح واتساب تاني</button></div>';
    document.getElementById("kzBClose").addEventListener("click", close);
    document.getElementById("kzBOpen").addEventListener("click", function () { window.open(url, "_blank"); });
    window.open(url, "_blank");
  }

  function open(opts) {
    var wa = waNumber(opts.phone);
    if (!wa) return false;
    if (!MASK) MASK = buildMask();
    CTX = { id: opts.id, name: opts.name, phone: opts.phone, wa: wa, code: code() };
    form();
    MASK.classList.add("on");
    var n = document.getElementById("kzBName");
    if (n) n.focus();
    return true;
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-kz-book]") : null;
    if (!b) return;
    e.preventDefault();
    open({ id: b.getAttribute("data-id") || "", name: b.getAttribute("data-name") || "", phone: b.getAttribute("data-phone") || "" });
  });

  window.KZBook = { open: open, waNumber: waNumber };
})();
