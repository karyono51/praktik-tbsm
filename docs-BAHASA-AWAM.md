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

## Tahap 3: beranda berbasis tugas (`js/beranda-tugas.js`, uji `tools/uji-beranda-tugas.mjs`)
- **Siswa**: kartu "Tugas saya" di atas ringkasan beranda: LKPD berikutnya yang belum dikerjakan (tombol Mulai membuka LKPD itu langsung), LKPD yang catatan terbarunya belum kompeten beserta nilainya (tombol Ulangi, maksimal 2), dan bilah kemajuan "5 dari 12 LKPD kelas X sudah dikerjakan". Draf dan LKPD kelas lain tidak dihitung. Kartu tidak muncul bila belum ada LKPD terbit untuk kelasnya.
- **Guru/Admin**: kartu "Sedang berjalan" berisi sesi CBT yang sedang dibuka (maks. 3) dengan tombol Pantau.
- Hanya membaca data yang sudah ada; tidak menulis data dan tidak menyentuh layar ujian.
- Pembahasan per soal pada latihan ternyata sudah ada di aplikasi, jadi tidak diubah.

## Tahap 5: capaian per elemen CP dan refleksi (`js/capaian-cp.js`, uji `tools/uji-capaian-cp.mjs`)
- Layar Hasil siswa (latihan, atau ujian yang pembahasannya dibuka) mendapat kartu "Capaian per elemen CP": persen benar per elemen, status (sudah baik / hampir / perlu diulang menurut KKM) dan saran elemen yang diulang. Soal tanpa pemetaan CP dan uraian yang belum dinilai dilewati.
- Khusus latihan: kartu "Refleksiku" (tiga pilihan perasaan + satu hal yang akan dipelajari lagi). Disimpan hanya di localStorage HP siswa (`tbsm_refleksi_<id hasil>`), tidak ke server dan tidak dilihat guru.
- Cara kerja: membungkus `bsViewResult` (seperti cbt.js), hanya menyisipkan HTML sebelum daftar pembahasan. Galat apa pun membuat layar asli tampil. Guru/admin tidak terpengaruh. Layar ujian dan penilaian tidak berubah.
- Deskriptor rubrik skala 1-4 sudah ada sejak sebelumnya (kartu Penilaian kinerja LKPD v2, Kriteria skala di Observasi v2): tidak dikerjakan ulang.

## Tahap 6: refleksi terkirim ke guru (`js/capaian-cp.js`)
- Kartu Refleksiku punya tombol **Kirim ke guru** (satu kali). Dokumen ditulis lewat `pkPut('refleksi')` ke koleksi **pkl_catat** jenis `refleksi` (pola yang sama dengan absen selfie): **tanpa koleksi atau izin baru**, `appwrite.json` tidak berubah. Siswa hanya boleh membuat dokumen (tidak boleh mengubah), karena itu pengiriman hanya sekali dan id dokumen tetap (`rf` + id hasil), sehingga tidak ada penulisan berulang.
- Bila offline, dokumen antre di perangkat dan dikirim otomatis oleh `pkFlush`.
- Guru/admin: kartu **Refleksi siswa** di beranda. Data **dimuat hanya saat tombol "Lihat refleksi siswa" ditekan** (memakai `pkLoad`, pembacaan bertahap), jadi tidak menambah pembacaan Appwrite pada setiap buka beranda. Menampilkan 6 teratas, yang "perlu belajar lagi" lebih dulu, beserta elemen CP yang lemah. Semua teks dari siswa di-escape.
- Catatan kuota: satu pengiriman = 1 tulis; satu muat guru = pembacaan pkl_catat (bertahap setelah pembacaan penuh pertama).
