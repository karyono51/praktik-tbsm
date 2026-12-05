# Anggaran muat (Tahap 4 perbaikan UX)

Ukuran kunjungan pertama (gzip, seperti yang diunduh dari GitHub Pages), 5 Des 2026: JS 137 berkas sekitar 803 KB, CSS 9 berkas sekitar 39 KB. Kunjungan berikutnya hampir tanpa unduhan: service worker menyimpan berkas ber-hash `?v=` dan hanya berkas yang berubah diunduh saat ada pembaruan. Font Google sudah dimuat tidak memblokir tampilan (`js/awal.js`).

## Keputusan: tidak memecah paket per peran
- Satu bundel gabungan membuat tiap rilis kecil mengunduh ulang seluruh bundel; sekarang hanya berkas yang berubah.
- Skrip aplikasi saling menimpa fungsi global (mis. `viewBeranda`, `render`), sehingga urutan dan kelengkapannya memengaruhi perilaku. Memuat sebagian per peran berisiko merusak layar yang dipakai saat ujian.
- Modul yang bisa dimuat malas dengan aman sedikit dan kecil (hitungan awal: sekitar 10% dari ukuran), tidak sebanding dengan risikonya.
Pemuatan malas tetap dipakai untuk modul yang memenuhi aturan `js/muat-malas.js` (sekarang: `pindai.js`).

## Yang ditambahkan
`tools/uji-anggaran-muat.mjs` (ikut `tools/regresi.mjs`): melapor ukuran dan lima berkas terbesar, dan gagal bila JS gzip lebih dari 900 KB, CSS gzip lebih dari 60 KB, atau skrip lebih dari 150 berkas. Tujuannya mencegah aplikasi makin berat tanpa disadari. Naikkan angka di berkas itu hanya dengan sengaja.

## Bila nanti perlu lebih ringan
Kandidat paling aman untuk dimuat malas (staf saja, sedikit dirujuk berkas lain): `cbt-staf.js`, `absen-selfie.js`, `observasi-editor.js`, `alumni.js`, `banksoal-io.js`. Tiap kandidat perlu stub pintu masuk dan uji khusus; jangan dilakukan sekaligus.
