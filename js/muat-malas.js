/* Pemuat modul malas: skrip berat yang jarang dipakai tidak lagi ikut diunduh dan diurai saat aplikasi dibuka, tetapi
   dimuat saat fitur pertama kali dipakai. Daftar modul ada di index.html (<script type="application/json" id="muat-malas">);
   tools/rilis.mjs mengisi hash isinya (alamat berversi ?v=, seperti skrip lain) dan memasukkannya ke cache service worker,
   jadi tetap bisa dipakai offline setelah kunjungan pertama.
   Aturan memilih modul malas: hanya yang dipanggil lewat satu pintu masuk (fungsi yang dipasang stub di sini), tidak menimpa
   fungsi inti (render, viewKatalog), dan tidak dibaca berkas lain saat dimuat. Modul yang tidak memenuhinya tetap berurutan. */
var MALAS_PETA = (function () { try { return JSON.parse(document.getElementById('muat-malas').textContent) || {}; } catch (e) { return {}; } })();
var MALAS_JANJI = {};
function muatMalas(p) {
  if (MALAS_JANJI[p]) return MALAS_JANJI[p];
  var h = MALAS_PETA[p];
  return (MALAS_JANJI[p] = new Promise(function (ok, gagal) {
    var el = document.createElement('script');
    el.src = h ? p + '?v=' + h : p;
    el.onload = function () { ok(); };
    el.onerror = function () { delete MALAS_JANJI[p]; el.remove(); gagal(new Error('Modul gagal dimuat. Periksa koneksi, lalu coba lagi.')); };
    document.head.appendChild(el);
  }));
}
/* js/pindai.js: pkScan (pemindai dokumen). Setelah modul dimuat, deklarasi pkScan miliknya menggantikan stub ini. */
var PK_SCAN_STUB = pkScan;
function pkScan(opt) {
  return muatMalas('js/pindai.js').then(function () {
    if (window.pkScan === PK_SCAN_STUB) throw new Error('Pemindai tidak tersedia.');
    return window.pkScan(opt);
  }).catch(function (e) { if (typeof toast === 'function') toast(e && e.message ? e.message : 'Pemindai gagal dimuat.'); });
}
