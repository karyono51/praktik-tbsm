/* Pengganti atribut inline (onload, onclick) di index.html agar Content-Security-Policy tidak perlu 'unsafe-inline' untuk skrip.
   1. Font Google dimuat tidak memblokir tampilan: tautan ber-media="print" dijadikan "all" setelah selesai diunduh.
   2. Tombol "Muat ulang" di layar pembuka (atribut data-muat-ulang). */
(function () {
  var tauts = document.querySelectorAll('link[data-muat-lambat]');
  Array.prototype.forEach.call(tauts, function (l) {
    var pasang = function () { l.media = 'all'; };
    if (l.sheet) pasang(); else l.addEventListener('load', pasang);
  });
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-muat-ulang]') : null;
    if (b) location.reload();
  });
})();
