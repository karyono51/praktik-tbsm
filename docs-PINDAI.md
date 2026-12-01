# Pemindai dokumen (pindai ke PDF)

Berkas: `js/pindai.js` (dimuat setelah `pkl.js`). Dipakai oleh **Surat perjanjian PKL** (tombol Pindai dengan kamera) dan pintasan **Pindai PDF** di dasbor admin.

## Alur
1. **Kamera langsung** (belakang, resolusi tinggi) dengan garis hijau yang mengikuti tepi kertas, atau **Galeri** (boleh banyak foto sekaligus), atau kamera perangkat bila kamera langsung tidak tersedia.
2. **Potong**: empat titik sudut terdeteksi otomatis. Geser titik dengan jari (ada kaca pembesar). Tombol *Deteksi otomatis* dan *Seluruh foto*.
3. **Filter**: *Dokumen* (hapus bayangan dan warna kertas, warna tinta/cap tetap), *Warna asli*, *Abu-abu*, *Hitam putih*; penggeser Kecerahan dan Kontras; Putar 90°.
4. **Daftar halaman**: ketuk halaman untuk Edit ulang (dari foto asli, bukan dari hasil yang sudah diproses), geser kiri/kanan, Hapus. Maks 8 halaman.
5. **Buat PDF**: ukuran **A4** (halaman landscape bila lebar) atau **Sesuai halaman** (lebar 210 mm, tinggi mengikuti foto, cocok untuk nota/KTP). Bila PDF melewati batas ukuran, halaman otomatis dikecilkan (maks 4 kali) sebelum dinyatakan terlalu besar.

Mode **Cepat** (kamera): tiap foto langsung dipotong otomatis dan disimpan sebagai halaman tanpa layar edit. Mode **Tinjau** (bawaan) membuka layar edit tiap foto.

## Batas ukuran
- Per halaman: 260.000 karakter base64 (`PK_SCAN_MAX`), JPEG diturunkan mutunya lalu ukurannya sampai muat.
- Total PDF: 5.000.000 karakter (server `foto-drive`: 6.000.000). Mode lokal (tanpa Appwrite): 690.000, dikecilkan otomatis.

## Algoritma (semua di perangkat, tanpa internet kecuali memuat jsPDF)
- Deteksi: foto diperkecil ke 200 px, ambang Otsu, komponen terhubung terbesar (dua kemungkinan: kertas lebih terang atau lebih gelap dari alas), empat titik ekstrem; ditolak bila luas di luar 12–97% foto, tidak cembung, atau bentuknya kurang menyerupai segi empat.
- Luruskan: homografi 4 titik dan interpolasi bilinear. Rasio hampir A4 (1,414) atau F4 (1,571) dibulatkan ke rasio bakunya.
- Filter Dokumen: perataan latar (peta terang per wilayah dari filter maksimum lalu diburamkan, piksel dibagi peta itu), titik hitam 25 dan putih 240, sisa abu-abu muda jadi putih.
- Hitam putih: setelah perataan latar, ambang 170 dikurangi Kecerahan.

## Yang diperbaiki dari pemindai lama
- Toast dan dialog konfirmasi tidak terlihat di atas pemindai (lapisannya lebih rendah). Sekarang di atasnya.
- Buat PDF menolak bila plugin autoTable belum termuat padahal hanya jsPDF yang dibutuhkan; sekarang menunggu pustaka dimuat.
- Foto tidak bisa dipotong atau diluruskan; foto asli tidak disimpan sehingga filter/urutan tidak bisa diubah; Batal dan Escape membuang halaman tanpa tanya.
- Satu filter global yang gagal pada bayangan; hasil sering abu-abu muda.

## Uji
`node tools/uji-pindai.mjs`: inti pengolah gambar dengan foto sintetis (kertas miring berperspektif, bayangan, teks, cap merah) dan alur antarmuka dengan DOM tiruan. Yang tidak bisa diuji di sana: kamera sungguhan, EXIF, kecepatan di HP, tampilan. Coba sekali di HP sebelum dipakai siswa.


## Deteksi kertas: cara memilih kandidat
`pdDeteksi` memisahkan terang/gelap pada beberapa ambang, memutus benda yang menempel (pembukaan morfologi dan pemotongan di tepi gambar yang kuat), lalu menilai tiap komponen: persegi panjang, dekat tengah, rasio sisi mendekati A4/F4, tidak menempel tepi foto, dan sisi-sisinya jatuh di tepi gambar. Yang nilainya tertinggi jadi empat sudut. Garis langsung di kamera memakai mode ringan agar HP lama tidak tersendat. Bila tak ada kandidat yang layak, hasilnya seluruh foto dan titik digeser manual.
