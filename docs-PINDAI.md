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
- **Deteksi** (`pdDeteksi`): foto diperkecil ke 200 px (160 px untuk garis langsung di kamera). Tepi Canny; Hough bertanda mencari garis dengan normal searah gradien; segi empat disusun dari dua pasang garis berlawanan yang saling tegak (sisi maya di tepi foto bila kertas terpotong); tiap segi empat dinilai: dukungan tepi di sepanjang sisi, kontras dalam-luar, luas, rasio sisi mendekati A4/F4, letak dekat tengah. Bila belum meyakinkan, kandidat komponen terang/gelap (cara lama) dinilai dengan penilai yang sama dan ambang tepi yang lebih rendah dicoba.
- **Perapian sudut** (`pdRapikanTepi`, hanya saat memotong foto, bukan di kamera): tiap sisi dicocokkan ke gradien terkuat pada foto sekitar 640 px, garis dihitung kuadrat terkecil, sudut = perpotongan garis.
- **Luruskan**: homografi 4 titik dan interpolasi bilinear. Rasio sisi dikoreksi dari perspektif (`pdRasioSejati`, metode Zhang dan He, pusat optik di tengah foto); hampir A4 (1,414) atau F4 (1,571) dibulatkan ke rasio bakunya.
- **Rapikan hasil** (`pdRapikan`): `pdPangkas` membuang pita latar di tepi (gelap, atau berwarna jenuh walau terang, dihitung berurutan dari tepi; maks 8% gelap dan 5% berwarna per sisi, plus sisa 0,5%), `pdMiringTeks` meluruskan baris teks (profil proyeksi) bila yakin; tepi hasil putaran diisi piksel tepi.
- **Filter Dokumen**: perataan latar (peta terang per wilayah dari filter maksimum lalu diburamkan, piksel dibagi peta itu), kurva nada netral (hitam 30, putih 238, gamma 2) dan kurva lembut untuk warna jenuh, penajaman tipis, sisa abu-abu muda jadi putih.
- **Hitam putih**: setelah perataan latar, ambang adaptif Sauvola (jendela sekitar 1/12 lebar, k 0,2) dikurangi Kecerahan.

## Yang diperbaiki dari pemindai lama
- Toast dan dialog konfirmasi tidak terlihat di atas pemindai (lapisannya lebih rendah). Sekarang di atasnya.
- Buat PDF menolak bila plugin autoTable belum termuat padahal hanya jsPDF yang dibutuhkan; sekarang menunggu pustaka dimuat.
- Foto tidak bisa dipotong atau diluruskan; foto asli tidak disimpan sehingga filter/urutan tidak bisa diubah; Batal dan Escape membuang halaman tanpa tanya.
- Satu filter global yang gagal pada bayangan; hasil sering abu-abu muda.

## Uji
`node tools/uji-pindai.mjs`: inti pengolah gambar dengan foto sintetis (kertas miring berperspektif, bayangan, teks, cap merah) dan alur antarmuka dengan DOM tiruan. Yang tidak bisa diuji di sana: kamera sungguhan, EXIF, kecepatan di HP, tampilan. Coba sekali di HP sebelum dipakai siswa.


## Deteksi kertas: cara memilih kandidat
Lihat bagian Algoritma. Benda terang yang menempel (kotak plastik) kalah karena sisinya tidak punya dukungan tepi yang searah, atau kontras dalam-luarnya terbalik. Garis langsung di kamera memakai mode ringan (satu lintasan tepi, tanpa perapian) agar HP lama tidak tersendat. Bila tak ada kandidat yang layak, hasilnya seluruh foto dan titik digeser manual. Tepi yang tidak tampak (mis. kop hijau di atas alas hijau tanpa margin putih) tidak bisa dideteksi: geser titiknya.


## OCR: PDF yang teksnya bisa dicari dan disalin
Pilih **OCR: Teks bisa dicari** di layar kamera, lalu Buat PDF. Tombol menampilkan kemajuan ("Mengenali teks… hal. 1/3 (45%)").
- Mesin: Tesseract.js 5.0.2 (bahasa Indonesia `ind`). Pemakaian pertama mengunduh mesin WebAssembly dan data bahasa (sekitar 10 MB) dari jsdelivr dan tessdata.projectnaptha.com; setelah itu disimpan service worker.
- Hasil: PDF tetap berupa gambar hasil pindai, dengan teks tak terlihat di atasnya, jadi tampilannya sama dan teks bisa dicari/disalin di pembaca PDF. Tulisan tangan dan cap tidak dikenali.
- Mutu OCR mengikuti mutu foto: kertas penuh bingkai, tidak miring, terang merata. Filter Dokumen atau Hitam putih umumnya paling baik.
- Gagal memuat OCR (tanpa internet): PDF tetap dibuat tanpa teks dan ada pesan.
- Teks lengkap ikut ke `onPdf(data, jumlahHalaman, teks)` dan `PK.pksPdf.teks`.

## Filter Dokumen setia ke asli
Levels adaptif (titik hitam dari tinta tergelap halaman, putih 244, gamma 1,4), penajaman ringan, dan kertas dirata jadi putih bersih. Tujuannya mirip dokumen cetak aslinya: tinta tipis tidak menebal, warna kop dan cap tetap.

## Tampilan kamera v3
Layar kamera ditata ulang: video di atas, dock kaca di bawah (miniatur halaman, Galeri, tombol bulat, mode Tinjau/Cepat, pilihan Ukuran PDF dan OCR sebaris, lalu Batal dan Buat PDF). Saat kertas terdeteksi, penanda status, sudut bingkai, dan cincin tombol bulat berubah hijau (kelas `pk-ok`). Perubahan hanya di `js/pindai.js` (markup dock, kelas `pk-ok`, getar singkat saat memotret) dan blok "pemindai v3" di akhir `css/app.css`.

## Pratinjau sebelum simpan
Tombol **Buat PDF** di layar kamera kini membuka layar **Pratinjau PDF**: semua halaman tampil seperti di PDF (A4 atau sesuai halaman), dengan jumlah halaman, perkiraan ukuran, dan catatan bila ukuran melewati batas (gambar dikecilkan otomatis). Ketuk halaman untuk kembali dan mengeditnya; **Kembali** menutup pratinjau; **Simpan PDF** baru membuat PDF (termasuk OCR) lalu memanggil `onPdf`. Escape juga menutup pratinjau. Elemen: `pv`, `pvsub`, `pvnote`, `pvlist`, `pvback`, `pvok`.

## Fitur tambahan kamera
- **Auto** (tombol di bilah atas): memotret otomatis saat kertas terdeteksi dan diam sekitar 1,5 detik. Setelah terpotret, pemindai baru memotret lagi bila kertas berganti atau kamera digeser. Garis hijau dihaluskan (rata-rata bergerak) agar tidak bergetar. Fungsi murni: `pdGeser`, `pdHaluskan`.
- **Zoom** 1x/2x/3x di atas bingkai, hanya muncul bila kamera mendukung zoom perangkat keras.
- **Putar** di bilah halaman (ketuk miniatur dulu): memutar 90 derajat tanpa membuka layar edit.
- **Pilihan diingat**: Ukuran PDF, OCR, mode Tinjau/Cepat, dan Auto tersimpan di perangkat (`localStorage`, kunci `tbsm.pindai.opsi`).
Belum bisa diuji di sini: kamera sungguhan (waktu tunggu Auto dan zoom perlu dicoba di HP).
