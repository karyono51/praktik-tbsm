# Modul Ajar per LKPD (dari Matriks LKPD)

Berkas: `js/modul-ajar.js` (dimuat tepat setelah `js/akademik.js`). Uji: lihat bagian Pasang di server.

## Dasar
- Permendikdasmen 1/2026 (Standar Proses, berlaku 5 Januari 2026): dokumen perencanaan paling sedikit memuat **tujuan, langkah, dan penilaian**; tidak ada format baku dan nama "RPP" atau "modul ajar" tidak diwajibkan.
- Kerangka Pembelajaran Mendalam (Panduan Pembelajaran dan Asesmen 2025): identifikasi, desain, pengalaman belajar (memahami, mengaplikasi, merefleksi), asesmen; prinsip berkesadaran, bermakna, menggembirakan; delapan dimensi profil lulusan. Bagian ini anjuran, bukan kewajiban.

## Cara pakai
Administrasi Akademik, tab **Peta LKPD**: tombol **Modul ajar** di tiap kartu dan di kolom Kode pada tabel. Lembar penuh layar punya 5 langkah:
1. **Identifikasi**: satuan pendidikan, penyusun, kesiapan murid, karakteristik materi, dimensi profil lulusan.
2. **Desain**: capaian (elemen CP), topik, tujuan, praktik pedagogis, kemitraan, lingkungan, pemanfaatan digital.
3. **Pengalaman**: satu kartu per pertemuan; tahap Awal, Memahami, Mengaplikasi, Merefleksi, Penutup, tiap tahap diberi prinsip.
4. **Asesmen**: awal (diagnostik), proses (formatif), akhir (sumatif).
5. **Periksa dan cetak**: daftar kelengkapan (3 wajib, 4 anjuran), pratinjau, Cetak/simpan PDF, Salin teks, Setel ulang.

## Yang diisi otomatis dari matriks
Kode LKPD (kode lama dikenali), judul menjadi topik, kelas dan fase (X = E, XI dan XII = F), semester, elemen CP, kode TP, jenis LKPD, JP, unit SKKNI, dan **jumlah pertemuan**: JP dibagi JP per pertemuan kelas (`AKD_LKPD_TARGET.jpp`: X 4, XI 6, XII 6), sisa menjadi pertemuan terakhir. Contoh: LKPD-DDO-BIS-01 (16 JP, kelas X) = 4 pertemuan x 4 JP.
Jenis LKPD menentukan isi awal yang bisa diubah: praktik (job sheet) memuat K3 dan saksi guru; studi kasus memakai pembelajaran berbasis masalah; projek memakai projek; dan seterusnya. Dimensi profil lulusan bawaan juga mengikuti jenis.

## Penyimpanan dan sinkron (Neon)
- **Perangkat**: isian tersimpan otomatis di `localStorage` (`tbsm.modulajar.v1`) saat mengetik; tetap bisa dipakai tanpa internet.
- **Server**: satu detik setengah setelah berhenti mengetik, isian dikirim ke tabel `modul_ajar` di Neon lewat fungsi `akun-admin` (aksi `maSimpan`, `maBaca`, `maDaftar`, `maHapus`). Saat modul dibuka, aplikasi memeriksa versi server dan mengambilnya bila lebih baru. Status tampil di bilah atas: Tersinkron, Menyimpan, Belum tersinkron, atau Hanya di perangkat ini.
- **Milik pribadi**: id baris = ID login + kode LKPD. Tiap guru atau admin hanya membaca dan menulis modulnya sendiri; siswa ditolak (403).
- **Konflik**: bila modul diubah dari dua perangkat, aplikasi bertanya: OK = pakai versi server, Batal = timpa server dengan versi perangkat ini.
- **Tanpa Neon**: bila `NEON_URL` belum terisi atau jaringan putus, modul tetap tersimpan di perangkat dan status menampilkan "Hanya di perangkat ini". Perubahan terkirim saat modul dibuka lagi.
- **Cadangan berkas**: langkah Periksa dan cetak punya **Ekspor modul ini**, **Ekspor semua**, dan **Impor JSON** (format `tbsm-modul-ajar`). Impor hanya menerima kode LKPD yang ada di matriks, merapikan jenis data yang salah, lalu mengirimnya ke server bila tersedia.
- **Setel ulang** menghapus isian di perangkat dan di server, lalu kembali ke bawaan matriks.
- Bila JP LKPD di matriks berubah sehingga jumlah pertemuan berbeda, kartu pertemuan dibuat ulang dari bawaan; bagian lain tetap.

## Pasang di server (sekali)
1. Berkas fungsi baru: `functions/akun-admin/src/modul-ajar.js` (mandiri, tidak tertimpa `tools/gabung-cbt.mjs`) dan perubahan kecil di `src/main.js`. Paket siap unggah: `functions/akun-admin.tar.gz` (di Termux: `tar czf functions/akun-admin.tar.gz -C functions/akun-admin .` bila ingin membuat ulang).
2. Appwrite, fungsi `akun-admin`: unggah tar.gz sebagai deployment baru (build `npm install`), aktifkan. **Tidak perlu** variabel atau scope baru: `NEON_URL` yang dipakai CBT sudah cukup. `CBT_DB` boleh tetap `neon`.
3. Tabel `modul_ajar` dibuat otomatis saat pertama dipakai (atau jalankan `neon-modul-ajar.sql` di SQL Editor Neon).
4. Push situs seperti biasa, buka Peta LKPD, ketuk Modul ajar. Bilah status harus berubah menjadi Tersinkron.
5. Kembali ke keadaan semula: modul ajar tetap berjalan lokal bila fungsi lama dipasang kembali (status "Hanya di perangkat ini"); tabel `modul_ajar` boleh dibiarkan.

Uji: `node tools/uji-modul-ajar.mjs` (121) dan `node tools/uji-modul-ajar-sinkron.mjs` (33, klien dengan fungsi dan Postgres tiruan: dua perangkat, konflik, offline, tanpa Neon, impor). Catatan: SQL asli baru terbukti di Neon setelah deploy.

## Batas
Isi bawaan adalah kerangka awal, bukan materi final: guru wajib menyesuaikan tujuan, kegiatan, dan asesmen. Tidak mengubah LKPD, nilai, atau observasi yang sudah ada.
