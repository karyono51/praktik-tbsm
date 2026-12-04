# Beranda publik

Tampilan awal aplikasi sebelum login (`js/publik.js`, `css/publik.css`).

## Alur
- Buka situs: beranda publik. Tombol **Masuk aplikasi sekolah** (satu-satunya tombol login besar, di kartu utama; setelah kartu tergulir muncul bilah atas dengan tombol **Masuk** kecil; tombol di kartu sekolah dan tombol melayang sudah dihapus; header atas dan logo sekolah di kartu utama sudah dihapus; logo sekolah tetap tampil di bagian **Sekolah kami**) mengubah alamat menjadi `#masuk` dan menampilkan layar login lama (`viewLogin` asli, dibungkus). Tombol **Beranda** atau back HP kembali.
- Sesi yang masih aktif tidak melihat beranda: aplikasi langsung masuk seperti biasa. Setelah **Keluar**, beranda publik tampil.
- `tentang.html` menaut ke `./?s=df#masuk` dan `./?s=medina#masuk` agar warga sekolah langsung ke login.

## Kartu utama
- Berisi label prodi, judul, ringkasan, tiga chip (Gratis, Tanpa login, Data tetap di HP), dan satu tombol Masuk dan tautan gulir ke alat. Tombol **Pasang di HP** kini di kaki halaman dan disembunyikan bila aplikasi sudah dibuka sebagai aplikasi terpasang (mode standalone).
- Header halaman panduan statis (`kalkulator-motor.html` dan kawan-kawan) juga tanpa logo; sumbernya `tools/bangun-seo.mjs`.

## Sekolah sesuai link
Berkas `?s=df` atau `?s=medina` menampilkan hanya sekolah itu; tanpa parameter, dua sekolah tampil.

## Alat bantu (semua di perangkat, tanpa server)
1. **Kalkulator mesin**: volume silinder dari bore, stroke, jumlah silinder; rasio kompresi (Vs + Vc) / Vc; konsumsi BBM dan biaya per km; jadwal servis dari odometer.
2. **Siap berkendara**: 10 butir daftar periksa sebelum jalan, dengan bilah kemajuan.
3. **Cek gejala**: 7 gejala dengan langkah periksa berurutan dan ceklis.
4. **Kamus otomotif**: 29 istilah, pencarian langsung.
5. **Cek aki dan pengisian**: tegangan aki mesin mati (penuh 12,6 V ke atas, lemah di bawah 12,4 V), mesin hidup (normal 13,5 sampai 15 V, di atas 15 V curigai kiprok), dan saat starter (di bawah 9,6 V aki lemah). Tiap nilai diberi status berwarna. Batas adalah acuan umum aki motor 12 V.
6. **Gir dan kecepatan**: rasio akhir (gir belakang / depan), keliling ban dari lebar, profil, dan velg, putaran mesin pada 60 km/jam, dan kecepatan pada rpm tertentu. Rasio transmisi total (primer dikali gigi) opsional.
7. **Torsi dan tenaga**: torsi (Nm) dan rpm menjadi kW, PS, HP, dan sebaliknya (tenaga PS dan rpm menjadi Nm). Rumus kW = Nm x rpm / 9.549.
8. **Konversi satuan**: torsi (Nm, kgf·m, kgf·cm, lb·ft), tekanan (kPa, psi, bar, kgf/cm²), panjang (mm, cm, inci), volume. Ketik di kolom mana pun, kolom lain ikut berubah.

## Interaksi
- **Cari cepat**: kolom di atas kartu alat menyaring alat dan menampilkan istilah kamus serta gejala yang cocok (pencocokan di awal kata). Mengetuk istilah membuka Kamus dengan kata itu, mengetuk gejala membuka langkah periksanya.
- **Motor bermasalah?**: deretan gejala yang bisa digeser; satu ketukan membuka lembar Cek gejala pada gejala itu.
- **Salin hasil**: tombol di Kalkulator, Aki, Gir, dan Tenaga menyalin hasil sebagai teks.
- **Bilah atas**: muncul setelah halaman digulir melewati kartu utama, berisi satu tombol Masuk.
- **Saran pencarian**: lima kata contoh di bawah kolom cari.
- **Lembar alat**: bisa ditutup dengan tombol silang, Escape, tombol back HP, atau menggeser gagang ke bawah.
- **Tautan langsung**: `#alat-kalk`, `#alat-siap`, `#alat-gejala`, `#alat-kamus`, `#alat-aki`, `#alat-gear`, `#alat-daya`, `#alat-konv`.

## Mengubah isi
Semua data ada di bagian atas `js/publik.js`: `TOOLS` (nama, deskripsi, kata kunci pencarian), `TIPS` (tips rawat), `SP` (daftar periksa), `SV` (interval servis, acuan umum), `G` (gejala), `KM` (kamus). Tambah baris di larik; tampilan menyesuaikan sendiri.

## Catatan
- Interval servis, tegangan aki, dan urutan gejala adalah acuan umum, bukan angka pabrikan; kalimat itu sudah ditampilkan di aplikasi. Mohon ditinjau guru sebelum dirilis.
- Menambah alat baru: tambah ke `TOOLS` (empat elemen, yang keempat kata kunci), ikon di `IC`, fungsi `bodyXxx()`, cabang di `isi()`, `tabAwal()`, dan `hitung()`, serta tambahkan nama alat ke ekspresi tautan langsung di `viewLogin`. Satuan baru untuk konversi cukup ditambah di `KV`.
- Uji: `node tools/uji-publik.mjs`.

## SEO
- Data di `js/publik.js` (TOOLS, PAGES, FAQ, SV, G, KM, SP, TIPS) adalah satu sumber. Setelah mengubahnya jalankan `node tools/bangun-seo.mjs` untuk membuat ulang 10 halaman statis (termasuk Teknologi motor terbaru dari `TEK`), `tentang.html`, `404.html`, `sitemap.xml`, serta kepala SEO, JSON-LD, dan `<noscript>` di `index.html`, lalu commit hasilnya.
- Setelah deploy, di Search Console: kirim ulang `sitemap.xml`, lalu Inspeksi URL tiap halaman baru dan Minta pengindeksan. Pasang tautan ke halaman panduan dari situs atau media sosial sekolah.
- Data terstruktur FAQ sengaja tidak dipasang: Google hanya menampilkannya untuk situs tertentu. Jawaban FAQ tetap terbaca sebagai teks di beranda.
- Bila alamat situs berganti, ubah juga `BASE` di `tools/bangun-seo.mjs`.
- Sembilan halaman panduan: kalkulator, cek gejala, siap berkendara, kamus, **cek aki, rasio gir, torsi dan tenaga, konversi satuan**, dan tips rawat. Empat halaman baru memuat rumus, contoh hitung yang angkanya dihitung dari rumus yang sama dengan alat (diuji di `uji-publik`), tabel acuan, dan tautan istilah ke anchor di halaman kamus. Tabel konversi diambil dari `KV` di `js/publik.js`.
- Halaman baru wajib didaftarkan di tiga tempat: `PAGES` di `js/publik.js`, daftar `LOCAL` di `service-worker.js`, dan tautan di `index.html` (splash, noscript, ItemList JSON-LD). `uji-publik` memeriksa ketiganya.
- Pengajuan: kirim ulang `sitemap.xml` di Search Console, lalu Inspeksi URL empat alamat baru dan Minta pengindeksan. Tiga tanya jawab baru (tegangan aki, rasio gir, torsi ke tenaga) ada di bagian Pertanyaan umum beranda.

## Beranda pribadi Pakar1501 (tanpa ?s=)
- Alamat tanpa `?s=` memakai tema pribadi (`.pb-pribadi` di `css/publik.css`: porselen, tinta, indigo, huruf Newsreader dan Manrope), berbeda dari tema hijau sekolah. Alamat `?s=df` dan `?s=medina` tetap tampil seperti sebelumnya (nama KBM Praktik TBSM, kartu utama hijau, tombol Masuk aplikasi sekolah).
- Judul utama: "Injeksi, listrik, dan fitur pintar: otaknya motor zaman now." Tombol utama menggulir ke bagian **Bedah teknologinya**, tombol kedua ke alat bantu. Bilah atas selalu tampak dengan tombol Masuk.
- Urutan: judul, Bedah teknologinya (16 topik, filter Semua/Injeksi/Listrik/Keselamatan/Pintar), alat bantu, gejala, tips, panduan, tanya jawab, profil Kang Nono (Karyono, S.T.). Bagian "Anak sekolah? Masuk lewat sini" dan kartu sekolah dihapus dari beranda pribadi; warga sekolah masuk lewat tombol Masuk di bilah atas atau tautan `?s=df` / `?s=medina` (kartu sekolah tetap tampil di tautan itu).
- Profil Kang Nono: foto figur (`assets/kang-nono.jpg`, 1000 px, sekitar 65 KB) di bagian atas, nama dan jabatan, kutipan, dua paragraf, lalu daftar fakta (Panggilan, Bidang, Mengajar di per baris, Fokus berupa chip). Gaya di `.pb-prof` dan turunannya.
- Lipatan Pertanyaan umum (`.pb-faq`): satu butir terbuka sekaligus (`name="pb-faq"`), tanda plus berputar jadi minus, isi turun halus (`::details-content`; tanpa animasi di peramban lama). Kelas `pb-fq` wajib ada agar tidak terkena gaya `details` polos di `komponen.css`. Huruf miring Newsreader dimuat di `index.html`.
- Isi teknologi ada di `TEK` (`js/publik.js`): kategori, judul, isi, dan kotak Buat bengkel. Kategori ganda dipisah spasi. Isinya ringkasan umum, bukan rilis terbaru; tinjau sebelum dipakai mengajar.
- Judul tab, deskripsi, og, JSON-LD, manifest, dan halaman panduan statis (`tools/bangun-seo.mjs`) memakai nama Pakar1501.

## Layar muat (splash) dan offline
- Layar muat di `index.html` memakai nama dan logo sekolah **hanya** bila alamat memuat `?s=df` atau `?s=medina` (termasuk aplikasi sekolah yang dipasang, karena `start_url` manifestnya memuat `?s=`). Alamat polos selalu menampilkan Pakar1501, sama dengan berandanya. Sekolah yang diingat di perangkat (`tbsm-sch`) tidak lagi memengaruhi layar muat; ia tetap dipakai untuk ikon dan manifest pemasangan.
- Foto profil `assets/kang-nono.jpg` dicatat di daftar `LOCAL` `service-worker.js`, jadi tersimpan saat pemasangan service worker dan tampil saat offline.
