/* Shared demo store for the Kafr El Zayat medical directory.
   Everything here is browser-local (localStorage). There is no server and no database:
   bookings, logins and admin edits live only in the browser that made them. */
(function (global) {
  "use strict";
  var K = {
    BOOKINGS: "kz.bookings.v1",
    SESSION: "kz.session.v1",
    LISTINGS: "kz.listings.v1",
    AVAIL: "kz.avail.v1",
    PHOTOS: "kz.photos.v1"
  };

  function read(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function code() {
    var n = Math.floor(1000 + Math.random() * 9000);
    return "KZ-" + n;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function addDays(iso, n) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  /* ---------- listings (base data + admin overlay) ---------- */
  function basePlaces() { return typeof PLACES !== "undefined" ? PLACES : []; }
  function overlay() {
    var o = read(K.LISTINGS, null);
    if (!o) return { added: [], edited: {}, deleted: [] };
    return { added: o.added || [], edited: o.edited || {}, deleted: o.deleted || [] };
  }
  function saveOverlay(o) { write(K.LISTINGS, o); }
  function mergedPlaces() {
    var o = overlay();
    var out = [];
    basePlaces().forEach(function (p, i) {
      var id = "b" + i;
      if (o.deleted.indexOf(id) > -1) return;
      var item = Object.assign({ id: id }, p);
      if (o.edited[id]) Object.assign(item, o.edited[id]);
      out.push(item);
    });
    o.added.forEach(function (p, i) {
      out.push(Object.assign({ id: "a" + i, n: 1 }, p));
    });
    return out;
  }
  function addListing(p) {
    var o = overlay();
    o.added.push(p);
    saveOverlay(o);
  }
  function editListing(id, patch) {
    var o = overlay();
    if (id.charAt(0) === "a") {
      var idx = +id.slice(1);
      if (o.added[idx]) Object.assign(o.added[idx], patch);
    } else {
      o.edited[id] = Object.assign(o.edited[id] || {}, patch);
    }
    saveOverlay(o);
  }
  function deleteListing(id) {
    var o = overlay();
    if (id.charAt(0) === "a") {
      o.added.splice(+id.slice(1), 1);
    } else if (o.deleted.indexOf(id) < 0) {
      o.deleted.push(id);
    }
    saveOverlay(o);
  }
  function resetListings() { localStorage.removeItem(K.LISTINGS); }

  /* ---------- bookings ---------- */
  function bookings() { return read(K.BOOKINGS, []); }
  function saveBookings(list) { write(K.BOOKINGS, list); }
  function addBooking(b) {
    var list = bookings();
    var rec = Object.assign({
      id: uid(), code: code(), status: "pending", createdAt: new Date().toISOString()
    }, b);
    list.push(rec);
    saveBookings(list);
    return rec;
  }
  function updateBooking(id, patch) {
    var list = bookings();
    list.forEach(function (b) { if (b.id === id) Object.assign(b, patch); });
    saveBookings(list);
  }
  function removeBooking(id) {
    saveBookings(bookings().filter(function (b) { return b.id !== id; }));
  }
  function seedDemoBookings(places) {
    if (bookings().length) return;
    var docs = places.filter(function (p) { return p.t === "doctor"; }).slice(0, 4);
    var names = ["محمد سيد", "سارة إبراهيم", "أحمد فتحي", "منى عبد الله", "كريم حسن"];
    var demo = [];
    docs.forEach(function (d, i) {
      demo.push({
        id: uid(), code: code(), doctorId: d.id, doctorName: d.ar,
        patient: names[i % names.length], phone: "0100000000" + (i + 1),
        date: i < 2 ? today() : addDays(today(), 1), time: i % 2 ? "17:00" : "19:00",
        note: "كشف جديد", status: i === 0 ? "confirmed" : "pending",
        createdAt: new Date().toISOString()
      });
    });
    saveBookings(demo);
  }

  /* ---------- session ---------- */
  function session() { return read(K.SESSION, null); }
  function signIn(s) { write(K.SESSION, s); }
  function signOut() { localStorage.removeItem(K.SESSION); }
  function requireRole(role, loginPage) {
    var s = session();
    if (!s || s.role !== role) { location.replace(loginPage || "index.html"); return null; }
    return s;
  }

  /* ---------- doctor photos (demo: browser only) ---------- */
  function photos() { return read(K.PHOTOS, {}); }
  function setPhoto(doctorId, dataUrl) {
    var all = photos();
    if (dataUrl) { all[doctorId] = dataUrl; } else { delete all[doctorId]; }
    return write(K.PHOTOS, all);
  }

  /* ---------- availability ---------- */
  function avail() { return read(K.AVAIL, {}); }
  function setAvail(doctorId, conf) {
    var a = avail(); a[doctorId] = conf; write(K.AVAIL, a);
  }
  function doctorAvail(doctorId) {
    var a = avail();
    return a[doctorId] || { days: [0, 1, 2, 3, 4, 6], from: "17:00", to: "22:00" };
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  global.KZ = {
    today: today, addDays: addDays, fmtDate: fmtDate, uid: uid,
    mergedPlaces: mergedPlaces, addListing: addListing, editListing: editListing,
    deleteListing: deleteListing, resetListings: resetListings, overlay: overlay,
    bookings: bookings, addBooking: addBooking, updateBooking: updateBooking,
    removeBooking: removeBooking, seedDemoBookings: seedDemoBookings,
    session: session, signIn: signIn, signOut: signOut, requireRole: requireRole,
    doctorAvail: doctorAvail, setAvail: setAvail,
    photos: photos, setPhoto: setPhoto
  };
})(window);
