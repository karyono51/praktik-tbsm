# Modul Ajar per LKPD (dari Matriks LKPD)

Berkas: `js/modul-ajar.js` (dimuat tepat setelah `js/akademik.js`). Uji: `node tools/uji-modul-ajar.mjs` (121 uji).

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

## Penyimpanan
Per perangkat di `localStorage` (`tbsm.modulajar.v1`), tersimpan otomatis saat mengetik; penanda **Tersimpan** muncul di Peta LKPD. Belum disinkronkan ke Appwrite, jadi pindah perangkat tidak membawa isian (pakai Salin teks atau Cetak PDF). Bila JP LKPD di matriks berubah sehingga jumlah pertemuan berbeda, kartu pertemuan dibuat ulang dari bawaan; bagian lain tetap.

## Batas
Isi bawaan adalah kerangka awal, bukan materi final: guru wajib menyesuaikan tujuan, kegiatan, dan asesmen. Tidak mengubah LKPD, nilai, atau observasi yang sudah ada.
