# Bahasa awam dan aksesibilitas (Tahap 1 perbaikan UX)

Berkas: `js/bahasa-awam.js`, `css/awam.css`, uji `tools/uji-bahasa-awam.mjs` (16 pemeriksaan).

## Yang berubah
- **Pesan galat**: toast seperti "Gagal menyimpan ke server: Failed to fetch" kini menjadi "Menyimpan belum berhasil. Sinyal sedang lemah. Data aman di HP dan dikirim otomatis saat sinyal kembali." Ada 7 jenis saran (jaringan, sesi habis, izin, data hilang, data ganda, layanan padat, layanan bermasalah) dan satu saran umum.
- **Detail teknis tetap ada** untuk admin: `window.TBSM_GALAT` (30 terakhir) dan `console.warn`.
- **Istilah sistem** (Appwrite, "server mengembalikan N catatan…", "dari Drive") diganti kata awam, hanya untuk Siswa, Guru, Proktor. Admin tetap melihat istilah asli.
- **Aksesibilitas**: nama untuk tombol ikon, `scope` pada judul kolom tabel, `role=alert` pada kotak galat, fokus 3 px yang selalu terlihat, teks kecil (10 dan 11 px) naik ke 12 px, toast tidak tertutup bilah navigasi HP.

## Tidak disentuh
Layar ujian CBT (`V.mode==='exam'`). Itu tahap berikutnya (status simpan jawaban).

## Pasang
Timpa berkas dari zip, lalu push seperti biasa. `node tools/rilis.mjs` sudah dijalankan; `node tools/regresi.mjs --cepat` bersih (78 langkah, 3369 pemeriksaan).

## Tahap 2: layar ujian CBT (`js/cbt.js`)
Status simpan jawaban dan konfirmasi kirim ternyata sudah ada; yang dipoles:
- Status simpan berbahasa awam: "Tidak ada sinyal · jawaban aman di HP, dikirim otomatis nanti" dan "Jawaban belum terkirim · jangan tutup halaman, cek sinyal".
- Konfirmasi kirim menyebut **nomor** soal kosong dan ragu-ragu; tombol "Periksa dulu" langsung membuka soal bermasalah pertama; tombol "Kirim sekarang". Soal terakhir bertombol "Selesai dan kirim".
- Peringatan sisa waktu 5 menit dan 1 menit (sekali tiap ambang, dibacakan pembaca layar).
- Galat teknis saat mulai ujian (mis. Failed to fetch) diganti saran awam; pesan dari guru/pengawas (token salah, dll.) tidak diubah.
Logika penyimpanan, penilaian, dan server tidak berubah.
