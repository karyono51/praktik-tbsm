# Lapisan UI/UX (ux.css + ux.js)

Penyempurnaan tampilan lintas layar. Hanya menambah/menimpa gaya dan merapikan DOM setelah `render()`; tidak mengubah logika, data, atau layar ujian (`V.mode==='exam'` dilewati).

## Temuan audit (HP 390 px, mode lokal)
| Masalah | Sebelum | Sesudah |
|---|---|---|
| Tinggi header sub-halaman | 154 px | 85 px |
| Kontrol < 40 px per layar | 10–17 | 3–8 (area ketuk diperluas dengan pseudo-elemen) |
| Kolom tanpa label (Alumni) | 4 | 0 |
| Kembali + breadcrumb | 2 baris, "Beranda" ganda | 1 baris |
| Konteks (sekolah, tahun ajaran) | 2 baris campur, sekolah terpotong | 2 baris tersusun: sekolah dulu, lalu tahun ajaran |
| Font kolom | 15 px (iOS memperbesar layar) | 16 px, tinggi 44 px |

## Isi
- **Header ringkas**: email dan nama sekolah disembunyikan di sub-halaman (sekolah tetap di baris konteks). Basmalah dipertahankan; sembunyikan lewat Tampilan bila perlu.
- **`.bc-row`**: `ux.js` membungkus `.bc` dan `.bc-back` tanpa mengubah `breadcrumb.js`/`back.js`. Layar sempit: Kembali di kiri, nama kelompok di kanan.
- **Beranda**: catatan saat nilai kosong; siswa melihat kartu "Kelas saya" di atas; blok "Terakhir dibuka" (maks 3) dari `tbsm.menu.recent.<id>` dan hanya menu yang ada di laci peran aktif.
- **Formulir**: tombol Lihat/Sembunyikan sandi; `aria-label` otomatis untuk kolom tanpa label.
- **Toast**: satu pesan, `role=status`, durasi 2,2–7 detik sesuai panjang pesan.
- **Layar ≥1024 px**: wadah 1120 px, pintasan 4 kolom, laci menu jadi panel samping.
- **Aksesibilitas**: tautan Lewati ke konten, fokus terlihat, reduced-motion, forced-colors, aksi destruktif di ujung baris.

## Perbaikan dari uji di HP Android (360 px)
- Bar bawah ujian: tombol Lanjut terpotong di tepi kanan; kini Daftar soal selebar isinya dan Sebelumnya/Lanjut berbagi sisa ruang (ikon panah disembunyikan di <400 px).
- Kepala kartu soal: nomor, mapel (maks 2 baris), jenis, dan Ragu-ragu lebih ringkas.
- Saat ujian berjalan (`body.bs-run`), jejak halaman dan baris konteks disembunyikan.
- Formulir admin: jarak antar kolom dan ke tombol (Akses latihan); pesan galat merah menjadi kotak peringatan; lencana "Soal siap" di baris sendiri; jejak tanpa tombol Kembali rata kiri.

## Beranda lebih padat (HP)
Hero lebih rendah, gambar motor dekoratif disembunyikan di layar sempit (menabrak pil dan tombol segarkan), ikon dan padding pintasan dikecilkan, dan baris "Terakhir dibuka" memudar di tepi kanan sebagai petunjuk geser.

## Audit Desember (HP 320/360/390 px, desktop 1280 px, mode terang dan gelap; admin, guru, siswa)
Tidak ada luapan horizontal di 29 layar (320 px), tidak ada galat JS, kontras teks lolos 4,5:1 di mode terang dan gelap. Yang diperbaiki:
- **Bank soal**: tombol aksi berserakan (lebar dan gaya beragam, 5 baris) dikelompokkan `.bs-acts` oleh `ux.js` (`aksiBank`): Tambah soal sendiri selebar layar, sisanya berpasangan tinggi 44 px. Simpul hanya dipindah; `data-bs` tetap.
- **Tab geser** (Administrasi Akademik, PKL): bayangan di tepi yang masih menyimpan isi (`petunjukGeser`, atribut `data-geser`).
- **Rekap nilai**: Unduh Excel/PDF nonaktif bila belum ada data.
- **Alumni**: istilah "Jurusan" menjadi "Prodi" (judul lembar, filter, kolom ekspor/template); impor tetap menerima kolom `jurusan` lama.
- **Area ketuk**: ringkasan lipatan kecil ("8 elemen CP") 40 px, pil bernomor (Tata kelola) diperluas, kotak centang 20 px dengan seluruh baris bisa diketuk.
- **Footer** 10,7 px menjadi 12 px; beranda guru (10 petak) tidak lagi menyisakan "Menu" sendirian.
- **LKPD siswa**: paragraf pengantar dipersingkat (penjelasan mode Latihan/Ujian sudah ada di kartu mode).
- Batasan uji: mode Appwrite dan layar ujian CBT tidak ikut ditelusuri; tombol "Hapus semua" di Rekap nilai hanya tampil di mode lokal (tidak di produksi).

## Belum dikerjakan (saran tahap berikut)
- Layar ujian CBT (pengatur waktu, navigator soal): perlu uji dengan data nyata sebelum diubah.
- Mode Appwrite dan font Google belum diuji di lingkungan ini.
- Pemisahan lebih tegas untuk "Hapus semua" di Rekap nilai.

Uji: `node tools/uji-ux.mjs` (21 pemeriksaan). Regresi penuh: `node tools/regresi.mjs --cepat` bersih.
