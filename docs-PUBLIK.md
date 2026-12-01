# Beranda publik

Tampilan awal aplikasi sebelum login (`js/publik.js`, `css/publik.css`).

## Alur
- Buka situs: beranda publik. Tombol **Masuk aplikasi sekolah** (di kartu utama; header atas dan logo sekolah di kartu utama sudah dihapus; logo sekolah tetap tampil di bagian **Sekolah kami**) mengubah alamat menjadi `#masuk` dan menampilkan layar login lama (`viewLogin` asli, dibungkus). Tombol **Beranda** atau back HP kembali.
- Sesi yang masih aktif tidak melihat beranda: aplikasi langsung masuk seperti biasa. Setelah **Keluar**, beranda publik tampil.
- `tentang.html` menaut ke `./?s=df#masuk` dan `./?s=medina#masuk` agar warga sekolah langsung ke login.

## Kartu utama
- Berisi label prodi, judul, ringkasan, tiga chip (Gratis, Tanpa login, Data tetap di HP), dan dua tombol. Tombol **Pasang di HP** disembunyikan bila aplikasi sudah dibuka sebagai aplikasi terpasang (mode standalone).
- Header halaman panduan statis (`kalkulator-motor.html` dan kawan-kawan) juga tanpa logo; sumbernya `tools/bangun-seo.mjs`.

## Sekolah sesuai link
Berkas `?s=df` atau `?s=medina` menampilkan hanya sekolah itu; tanpa parameter, dua sekolah tampil.

## Alat bantu (semua di perangkat, tanpa server)
1. **Kalkulator mesin**: volume silinder dari bore, stroke, jumlah silinder; rasio kompresi (Vs + Vc) / Vc; konsumsi BBM dan biaya per km; jadwal servis dari odometer.
2. **Siap berkendara**: 10 butir daftar periksa sebelum jalan, dengan bilah kemajuan.
3. **Cek gejala**: 7 gejala dengan langkah periksa berurutan dan ceklis.
4. **Kamus otomotif**: 29 istilah, pencarian langsung.

## Mengubah isi
Semua data ada di bagian atas `js/publik.js`: `TOOLS`, `TIPS` (tips rawat), `SP` (daftar periksa), `SV` (interval servis, acuan umum), `G` (gejala), `KM` (kamus). Tambah baris di larik; tampilan menyesuaikan sendiri.

## Catatan
- Interval servis, tegangan aki, dan urutan gejala adalah acuan umum, bukan angka pabrikan; kalimat itu sudah ditampilkan di aplikasi. Mohon ditinjau guru sebelum dirilis.
- Menambah alat baru: tambah ke `TOOLS`, ikon di `IC`, fungsi `bodyXxx()`, dan cabang di `isi()`.
- Uji: `node tools/uji-publik.mjs`.

## SEO
- Data di `js/publik.js` (TOOLS, PAGES, FAQ, SV, G, KM, SP, TIPS) adalah satu sumber. Setelah mengubahnya jalankan `node tools/bangun-seo.mjs` untuk membuat ulang 5 halaman statis dan `sitemap.xml`, lalu commit hasilnya.
- Setelah deploy, di Search Console: kirim ulang `sitemap.xml`, lalu Inspeksi URL tiap halaman baru dan Minta pengindeksan. Pasang tautan ke halaman panduan dari situs atau media sosial sekolah.
- Data terstruktur FAQ sengaja tidak dipasang: Google hanya menampilkannya untuk situs tertentu. Jawaban FAQ tetap terbaca sebagai teks di beranda.
- Bila alamat situs berganti, ubah juga `BASE` di `tools/bangun-seo.mjs`.
