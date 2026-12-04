# Susunan menu, alamat per menu, dan SEO

## Susunan menu
Satu sumber: `js/menu-peta.js`. Laci menu, breadcrumb, dan judul memakai peta ini. Memindah menu cukup memindahkan id-nya di `MENU_KELOMPOK`. Menu baru: masukkan id ke kelompok dan ke `MENU_ITEM` (alamat, nama). Peta tidak mengatur hak akses.

Urutan: Beranda, Pembelajaran, Uji Kompetensi (UKK), CBT dan bank soal, Nilai dan laporan, PKL, Supervisi, Administrasi Akademik, Alumni dan Tracer, **Sistem dan acuan**, **Pengaturan**, Keluar. Kelompok tanpa menu untuk peran aktif tidak tampil. Laci dengan 9 menu atau lebih punya kotak **Cari menu**.


### Dua kelompok terakhir
- **Sistem dan acuan** (key `sys`): urusan data sekolah, yaitu Acuan dan aturan, Akun, Hapus nilai, Log audit, Cek sinkronisasi. Guru hanya melihat Acuan dan aturan.
- **Pengaturan** (key `app`): urusan perangkat dan akun sendiri, yaitu Tampilan, Ganti sandi, Segarkan data, Perbarui aplikasi. Semua peran melihatnya.
- Keduanya sebelumnya bernama "Pengaturan" dan "Akun dan aplikasi" sehingga Tampilan (sebuah pengaturan) berada di bawah "Akun dan aplikasi". Key tidak berubah, jadi kelompok yang pernah dibuka di perangkat tetap diingat.

### Laci menu (`js/menu-dasbor.js`)
- Kelompok tertutup memperlihatkan subjudul berisi nama menu di dalamnya (tiga pertama), jadi isinya terbaca tanpa membuka.
- **Buka semua / Tutup semua** (di samping kotak Cari, bila ada 4 kelompok atau lebih) hanya mengubah tampilan sekarang dan tidak disimpan.
- **Cari menu** menyaring nama menu, keterangan, nama kelompok, dan kata lain dari `MENU_KATA` di `js/menu-peta.js` (mis. "password" menemukan Ganti sandi, "tema gelap" menemukan Tampilan). Semua kata harus cocok, urutan bebas. Enter membuka hasil pertama, Esc mengosongkan.
- Header kelompok memakai `aria-controls`, isinya `role="group"`. Menu baru: tambahkan kata lain di `MENU_KATA` bila namanya tidak mudah diingat (`tools/uji-menu.mjs` memastikan kuncinya sah).

### Panel Tampilan (`js/tampilan.js`, `css/tampilan.css`)
- Dibuka dari Pengaturan > Tampilan. Tiga kelompok: **Warna** (Ikut perangkat, Terang, Gelap), **Isi halaman** (huruf, sudut, jarak), **Bar atas dan judul** (basmalah, header mengecil, label).
- Setelan yang beda dari bawaan diberi penanda "diubah"; tombol *Kembalikan ke bawaan* aktif hanya bila ada yang diubah. Perubahan berlaku langsung di balik panel (latar tipis) dan disimpan di perangkat itu saja (`tbsm_tampilan`).
- Tema memakai atribut `data-theme` di `<html>` (`light` atau `dark`; tanpa atribut = ikut perangkat), yang sudah dikenali `app.css`, `publik.css`, dan `absensi.js`. Skrip kecil di `<head>` `index.html` memasangnya sebelum CSS dimuat supaya tidak berkedip. Variabel warna gelap paksa ada di `css/tampilan.css` dan harus sama dengan blok media di `css/app.css`; `tools/uji-tampilan.mjs` memeriksanya.
- Aksesibilitas: dialog bernama, fokus terkunci di panel, Esc dan tombol Back HP menutup, gulir halaman dikunci, target sentuh 44px. Setelan baru: tambah baris di `TP_SET`, kelompoknya di `TP_GRUP`, keterangannya di `TP_KET`, dan aturannya di CSS.

## Alamat per menu (`js/rute.js`)
Contoh `#rekap-nilai`, `#lkpd-kelas-x`, `#ukk-kelas-xi`. Bisa digabung dengan sekolah: `?s=medina#pkl`. Sebelum masuk, tujuan diingat lalu dibuka setelah login, hanya bila menu tersedia untuk peran aktif. Riwayat peramban tidak bertambah, jadi tombol back tetap seperti semula. Di SEB/Exambro alamat tidak diubah. Siswa yang sedang ujian tidak bisa pindah lewat alamat.

## SEO
Yang bisa diindeks hanya halaman publik: `index.html` (beranda), `tentang.html`, dan 10 panduan statis. Menu di balik login tidak diindeks, dan alamat `#...` tidak dihitung sebagai halaman terpisah. `404.html` sengaja `noindex` dan tidak masuk sitemap.

### Satu sumber: `tools/bangun-seo.mjs`
Jalankan `node tools/bangun-seo.mjs` setiap mengubah isi, judul, atau daftar panduan. Alat ini menulis ulang 10 panduan, `tentang.html`, `404.html`, `sitemap.xml`, dan kepala SEO, JSON-LD, serta isi `<noscript>` di `index.html`. Daftar panduan (`PAGES`) dan FAQ diambil dari `js/publik.js`, teknologi dari `TEK`. Panduan baru: tambahkan ke `PAGES`, isi konten di `isi`, isi `SEO`, tambahkan ke `LOCAL` di `service-worker.js`, lalu jalankan alatnya. Alat berhenti dengan pesan bila judul lebih dari 60 huruf (termasuk " | Pakar1501") atau deskripsi di luar 110 sampai 160 huruf.

### Yang dipasang di tiap halaman
- Judul sampai 60 huruf, deskripsi 110 sampai 160 huruf, `canonical`, `hreflang` id dan x-default, `robots` dengan `max-image-preview:large` dan `max-snippet:-1`.
- Open Graph lengkap dengan gambar **1200x630** (`assets/og-pakar1501.jpg`, di bawah 300 KB) beserta teks alternatif, kartu Twitter `summary_large_image`, `article:published_time` dan `modified_time`.
- JSON-LD: `Article` atau `DefinedTermSet` (kamus), `BreadcrumbList`, `FAQPage` pada halaman yang memuat Tanya Jawab (pertanyaannya juga tampil di halaman), `Person` (Kang Nono), `Organization`. Beranda: `WebSite`, `WebApplication`, `WebPage`, `CollectionPage` (10 panduan), `FAQPage` (dari FAQ), dua `HighSchool`. `tentang.html`: `AboutPage` dan dua `HighSchool` dengan NPSN.
- Isi: jejak halaman, byline penulis dengan tanggal pembaruan (`<time>`), daftar isi dengan tautan lompat dan `id` pada tiap h2, tautan ke semua panduan lain, tautan footer ke beranda, tentang, dan peta situs.
- Halaman **Teknologi motor terbaru** memuat 16 topik (injeksi, motor listrik, ABS, fitur pintar) dari data `TEK` yang sama dengan bagian "Bedah teknologinya" di beranda, jadi isi yang tadinya hanya tampil lewat JavaScript kini juga tersedia sebagai teks statis.
- Tanggal pembaruan ada di `TGL` dan `TGL_ID` dalam `tools/bangun-seo.mjs`; ubah saat konten berubah, lalu jalankan alatnya. `tools/uji-publik.mjs` memeriksa semuanya.

### Gambar pratinjau
`assets/og-pakar1501.jpg` dibuat dari foto `assets/kang-nono.jpg` dan teks. Bila judul beranda berubah, buat ulang gambarnya (1200x630, JPEG, di bawah 300 KB) dengan nama yang sama.

Setelah deploy:
1. Google Search Console, tambah properti *URL prefix* `https://karyono51.github.io/praktik-tbsm/`.
2. Kirim `sitemap.xml` (12 alamat). (`robots.txt` tidak dibuat: pada situs proyek GitHub Pages, mesin pencari hanya membaca robots.txt di akar domain.) Bing Webmaster Tools bisa mengimpor properti dari Search Console.
3. Inspeksi URL beranda, tentang, dan panduan baru lalu *Minta pengindeksan*. Setelah itu cek laporan *Hasil kaya* untuk FAQ dan breadcrumb.
4. Uji pratinjau tautan di WhatsApp dan Facebook Sharing Debugger (gambar 1200x630 baru dibaca ulang setelah cache mereka dibersihkan).
5. Pasang tautan ke aplikasi dari situs atau media sosial resmi sekolah dan akun @pakar1501.

Bila alamat situs berganti, ubah `BASE` di `tools/bangun-seo.mjs`, jalankan alatnya, dan sesuaikan pengecualian di `tools/rilis.mjs`.
