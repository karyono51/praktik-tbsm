# Beranda publik

Tampilan awal aplikasi sebelum login (`js/publik.js`, `css/publik.css`).

## Alur
- Buka situs: beranda publik. Tombol **Masuk** mengubah alamat menjadi `#masuk` dan menampilkan layar login lama (`viewLogin` asli, dibungkus). Tombol **Beranda** atau back HP kembali.
- Sesi yang masih aktif tidak melihat beranda: aplikasi langsung masuk seperti biasa. Setelah **Keluar**, beranda publik tampil.
- `tentang.html` menaut ke `./?s=df#masuk` dan `./?s=medina#masuk` agar warga sekolah langsung ke login.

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
