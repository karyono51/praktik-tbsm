## Muat awal lebih ringan: modul malas (pemindai dokumen)
- `js/pindai.js` (75 KB) tidak lagi dimuat saat aplikasi dibuka. `js/muat-malas.js` memasang stub `pkScan` yang memuat modul saat pemindai pertama kali dipakai (menu PKL: surat perjanjian dan Pindai dokumen), lalu meneruskan pemanggilan. Daftar modul malas ada di `index.html` (`id="muat-malas"`); `tools/rilis.mjs` mengisi hash isinya dan memasukkannya ke cache service worker, jadi tetap jalan offline setelah dimuat sekali.
- Muat awal turun dari 135 ke 134 skrip berurutan. Modul lain sengaja tidak diubah: banyak yang saling memanggil atau menimpa `render` dan `viewKatalog`, sehingga urutan muatnya menentukan perilaku.
- Berkas: `js/muat-malas.js`, `tools/uji-malas.mjs`.

## Keamanan penerbitan: dist/, Content-Security-Policy, uji di CI
- GitHub Pages kini menerbitkan folder `dist/`, bukan seluruh repo. `tools/bangun-dist.mjs` hanya menyalin berkas publik (halaman, `js/`, `css/`, `assets/`, manifest, service worker, tiga templat `.xlsx` yang diunduh aplikasi). `appwrite.json`, `functions/`, `tools/`, `*.sql`, `up.sh`, `docs-*.md`, README, dan CHANGELOG tidak lagi terbit.
- Tiap halaman HTML di `dist/` mendapat `<meta http-equiv="Content-Security-Policy">` (`tools/csp.mjs`). Skrip inline diizinkan lewat hash isi, tanpa `unsafe-inline` untuk skrip. Halaman panduan statis tidak boleh memuat skrip luar dan hanya boleh menghubungi server sendiri; `index.html` dan `laporan.html` boleh memuat jsdelivr/cdnjs dan menghubungi Appwrite, Nominatim, dan data bahasa Tesseract.
- Atribut inline yang akan diblokir CSP diganti: `onload`/`onclick` di `index.html` menjadi `js/awal.js`; tiga `onsubmit="return false"` dihapus (penangan submit di `js/ui.js` sudah memanggil `preventDefault`).
- Nama cache service worker kini ikut berganti bila `tools/csp.mjs` berubah, supaya perangkat yang sudah memasang aplikasi mengambil halaman ber-CSP.
- CI menjalankan semua `tools/uji-*.mjs` lewat `tools/uji-semua.mjs` (72 uji, ditambah `tools/uji-csp.mjs`). `tools/uji-pra.mjs` kini keluar tegas karena pewaktu nyata menahan prosesnya.
- `firebase.json`: daftar `ignore` ditambah (docs, SQL, `tools/`, `functions/`); `templates/**` tidak lagi diabaikan karena aplikasi mengunduh templat impor dari sana.

## Login beranda: popup ringkas dengan animasi
- Form login tidak lagi tertanam di halaman beranda (tanpa `?s=`). Tombol **Masuk** di bilah atas membuka popup: sheet dari bawah di HP, kartu di tengah di layar lebar, dengan latar buram, animasi muncul/tutup, dan getar saat gagal.
- Subjudul "Untuk guru, siswa, penguji eksternal UKK, dan pengawas sekolah." dihapus.
- Isi popup hanya Email, Kata sandi (tombol Lihat), dan Masuk. Tutup lewat tombol X, ketuk latar, Esc, atau tombol Kembali. Galat tampil di dalam popup, email tetap terisi, tombol menampilkan indikator saat memproses. Animasi dihormati `prefers-reduced-motion`.
- Berkas: `js/publik.js`, `css/publik.css`, `tools/uji-publik.mjs` (202 uji). Tautan `#masuk` dan mode `?s=` tidak berubah.

## Modul Ajar: sinkron ke Neon, ekspor/impor JSON
- Isian modul ajar kini tersimpan juga di Neon (tabel `modul_ajar`, dibuat otomatis) lewat fungsi `akun-admin`: aksi `maSimpan`, `maBaca`, `maDaftar`, `maHapus`; hanya guru dan admin, tiap pengguna hanya miliknya. Berkas mandiri `functions/akun-admin/src/modul-ajar.js` (tidak tertimpa `gabung-cbt`); `main.js` hanya menambah satu `import` dan satu `if`.
- Klien: ambil dari server saat dibuka, kirim 1,5 detik setelah mengetik, penguncian versi (409) dengan pilihan pakai server atau timpa, status di bilah atas, tetap jalan offline atau tanpa Neon. Data lokal versi sebelumnya (tanpa penanda sinkron) tidak ditimpa diam-diam.
- **Ekspor modul ini / semua** dan **Impor JSON** (`tbsm-modul-ajar`); semua isian dari impor, server, dan penyimpanan dirapikan (`rapikan`) agar jenis data salah tidak merusak tampilan.
- Berkas: `neon-modul-ajar.sql`, `tools/uji-modul-ajar-sinkron.mjs` (33 uji), `functions/akun-admin.tar.gz` dibangun ulang. Tanpa variabel atau scope baru.

## Modul Ajar per LKPD dari Matriks LKPD (Permendikdasmen 1/2026, Pembelajaran Mendalam)
- Tombol **Modul ajar** di Peta LKPD (kartu dan tabel). Lembar 5 langkah: Identifikasi, Desain, Pengalaman (per pertemuan: awal, memahami, mengaplikasi, merefleksi, penutup, dengan prinsip), Asesmen, Periksa dan cetak. Data matriks (kode, TP, elemen CP, kelas, JP, SKKNI, jumlah pertemuan dari JP per pertemuan kelas) terisi otomatis; isi awal mengikuti jenis LKPD.
- Daftar periksa: tiga komponen wajib (tujuan, langkah, penilaian) dan empat anjuran. Cetak/simpan PDF, salin teks, setel ulang. Simpan di `localStorage` per perangkat; belum ke Appwrite.
- Berkas: `js/modul-ajar.js`, `tools/uji-modul-ajar.mjs` (121 uji), `docs-MODUL-AJAR.md`; `index.html` dan `service-worker.js` diperbarui oleh `tools/rilis.mjs`.

## Observasi UKK: edit lembar kelas XII dan kriteria penilaian
- Lembar Observasi 1-4 (kelas XII) kini dapat diedit dan dikembalikan ke bawaan lewat Kelola lembar; lembar baru kelas XII juga bisa dibuat.
- Kartu **Kriteria penilaian** di Kelola lembar: batas Cukup/Kompeten/Sangat Kompeten (bawaan 61/75/91) dapat diatur admin. Observasi baru menyimpan salinan batas (`payload.kr`) sehingga observasi lama tidak bergeser. Berkas: `js/observasi-ukk.js`, `js/observasi-editor.js`, `js/ukk-akhir.js`, `docs-OBSERVASI-UKK.md`.

## Observasi UKK: unduh lembar kosong (PDF)
- Tombol **Lembar kosong** di daftar Observasi UKK: PDF lembar observasi tanpa data (satu lembar atau semua lembar tingkat itu) untuk dicetak dan diisi tangan. Mengikuti sekolah aktif (nama, tahun, kota tanda tangan). `obuPdf` dipecah menjadi `obuPdfLembar` dan `obuPdfFooter`; PDF observasi tersimpan tidak berubah. Berkas: `js/observasi-ukk.js`, `docs-OBSERVASI-UKK.md`.

## Menu dan Pengaturan dirapikan; panel Tampilan memakai tema terang/gelap
- Pengelompokan: "Pengaturan" lama menjadi **Sistem dan acuan** (acuan, akun, hapus nilai, log audit, sinkronisasi), dan "Akun dan aplikasi" menjadi **Pengaturan** (Tampilan, ganti sandi, segarkan, perbarui) berikon roda gigi. Key `sys` dan `app` tidak berubah.
- Laci menu: kelompok tertutup menampilkan subjudul nama menunya, tombol **Buka semua / Tutup semua**, `aria-controls` dan `role="group"`. Cari menu mengenali kata lain (`MENU_KATA`: "password", "tema gelap", "magang"), semua kata harus cocok, Enter membuka hasil pertama, Esc mengosongkan, jumlah hasil ditulis.
- Panel Tampilan: tiga kelompok bernama, setelan baru **Warna aplikasi** (Ikut perangkat / Terang / Gelap, lewat `data-theme`, juga mengganti `theme-color`), penanda "diubah", tombol Kembalikan aktif hanya bila ada yang diubah, perubahan langsung terlihat di belakang panel, tanpa menyusun ulang panel saat memilih. Fokus terkunci, Esc dan tombol Back HP menutup, gulir halaman dikunci, di layar lebar tampil di tengah. `index.html` memasang tema lebih awal agar tidak berkedip.
- Uji: `tools/uji-menu.mjs` (+7), `tools/uji-tampilan.mjs` baru (15). Diuji juga di Chromium (laci dan panel, HP dan desktop): 31 pemeriksaan lulus.

## SEO dimaksimalkan (beranda Pakar1501, 10 panduan, tentang, 404)
- Judul semua halaman paling panjang 60 huruf dan deskripsi 110 sampai 160 huruf (sebelumnya judul sampai 82 huruf dan deskripsi panduan hanya 50 sampai 110). `tools/bangun-seo.mjs` berhenti bila batas dilanggar.
- Gambar pratinjau **1200x630** baru (`assets/og-pakar1501.jpg`, 113 KB, foto Kang Nono) dengan `og:image:width/height/alt` dan kartu Twitter `summary_large_image` + `twitter:image`; sebelumnya ikon 512 persegi dan tanpa gambar Twitter di panduan.
- Data terstruktur: `Person` (Kang Nono) dan `Organization`, `image`, `mainEntityOfPage`, `author` pada tiap artikel; `FAQPage` pada 6 panduan dan beranda (pertanyaannya tampil di halaman); beranda ditambah `WebPage`, `offers` gratis, dan daftar 10 panduan; `tentang.html` kini `AboutPage` dengan NPSN kedua sekolah dan breadcrumb.
- Halaman baru **Teknologi motor terbaru** (`teknologi-motor.html`): 16 topik injeksi, motor listrik, ABS, dan fitur pintar dari data `TEK`, yang sebelumnya hanya tampil lewat JavaScript di beranda.
- Isi halaman: jejak halaman, byline penulis dan tanggal pembaruan, daftar isi dengan `id` pada tiap h2, `hreflang`, `max-snippet`/`max-image-preview`, tautan footer ke beranda dan peta situs. `tentang.html` kini menaut ke semua 10 panduan (sebelumnya 5 dari 9).
- `404.html` baru (`noindex`, tautan absolut) untuk alamat yang tidak ada; `sitemap.xml` 12 alamat dengan tanggal terbaru; `<noscript>` dan JSON-LD beranda disinkronkan dari `PAGES` oleh generator.
- Uji `tools/uji-publik.mjs`: 113 menjadi 195 pemeriksaan (panjang judul dan deskripsi, gambar pratinjau, hreflang, tautan daftar isi, FAQ tampil, sitemap, 404, tentang, beranda).

## Absen selfie: cegah absen ganda, rapikan daftar harian
- `js/absen-selfie.js`, `js/pkl.js`: ketukan Kirim berulang saat pengiriman masih berjalan kini diabaikan (`AKS.kirim`, `PK.kirim`). Sebelumnya satu siswa bisa tercatat Masuk 2-3 kali dalam menit yang sama bila jaringan lambat. Bila pengiriman gagal, muncul pesan dan siswa bisa mengirim lagi.
- `css/absen-selfie.css`: pada daftar selfie harian, kolom nama minimal 150 px; foto turun ke baris berikutnya bila tidak muat (nama tidak lagi terpotong per kata saat ada banyak foto).
- Data ganda yang sudah tercatat sebelumnya tidak diubah.

## Selfie dan foto bukti lewat kamera langsung (tanpa galeri ponsel)
- `js/lkpd-drive.js`: `ldOpenCam(cb, mode)` menerima mode `'user'` untuk kamera depan (selfie, pratinjau dicerminkan); bawaan tetap kamera belakang (foto bukti). Hasil dibungkus File dengan `lastModified` saat dipotret, sehingga cek "selfie harus baru" tetap lolos. Input cadangan (`capture`) mengikuti kamera yang diminta.
- `js/absen-selfie.js` (Absen selfie kelas) dan `js/pkl.js` (Absen PKL): tombol Ambil selfie / Ambil foto kini membuka kamera langsung di aplikasi: masuk/pulang memakai kamera depan, foto surat/bukti memakai kamera belakang. Foto tidak disimpan ke galeri, jadi tetap bisa saat memori ponsel hampir penuh. Bila kamera langsung tidak tersedia (izin ditolak, bukan https), otomatis jatuh ke aplikasi kamera perangkat seperti sebelumnya.
- Absen selfie kelas, izin/sakit: tombol baru **Pilih dari galeri** untuk surat lama (perilaku sebelumnya tetap ada).
- Foto bukti LKPD dan UKK tidak berubah (sudah kamera belakang).

## UKK: Latihan dan Ujian hanya menyimpan hasil terbaik
- `js/ukk-kelola.js`: `ukkTerbaik` kini berlaku untuk mode Latihan maupun Ujian: satu data terbaik per siswa per unit, dihitung terpisah untuk tipe Latihan dan Penilaian (nilai sama: yang terbaru). Daftar hasil, rata-rata, dan ekspor Excel unit memakai data itu.
- `ukkGabungAdmin` (Tata Kelola UKK > Gabungkan nilai terbaik) kini menggabungkan percobaan ganda Latihan dan Ujian; percobaan lain dihapus dan jumlah percobaan dicatat pada data yang tersisa (kesempatan ujian tetap benar).
- `js/ukk-akhir.js`: nilai unit pada Nilai Akhir UKK memakai hasil terbaik (sebelumnya terbaru). Observasi tetap memakai yang terbaru.
- Siswa tetap hanya boleh membuat data hasil (izin server), jadi data ganda baru terhapus fisik saat admin menjalankan Gabungkan nilai terbaik.

## Koreksi guru: lembar kerja dan lembar observasi UKK kelas XII (UKK-1 sampai UKK-4)
- `js/data.js`: aspek dan standar 48 butir diganti sesuai berkas koreksi (Lembar_Kerja_UKK_Kelas_XII_Koreksi.xlsx). Aspek kini berawalan "Memeriksa" (UKK-4: sebagian "Merangkai dan memeriksa"). Nilai antara dua angka ditulis dengan tanda "–".
- `js/ukk-aturan.js`: baterai 12,3-12,8 V; oli mesin 0,8 L dan oli transmisi 0,12 L (tanpa 0,9 L / 0,14 L, kini butir campuran: angka dan kondisi oli); tekanan bahan bakar hanya 294 kPa dan tidak bocor (syarat aliran 98 cm3 dihapus); kampas rem depan (UKK-3-2) kini berangka, batas servis min. 2 mm.
- `js/observasi-ukk.js`: 48 aspek bagian B pada Observasi 1 sampai 4 disamakan dengan aspek dan standar unit (petunjuk memuat standar).
- UKK-1 no. 16 disamakan menjadi "Memeriksa kerja (tekan-lepas) shock belakang". UKK-3 no. 9 kini berbunyi sama dengan no. 7 (jarak main bebas pedal rem belakang 20-30 mm), sesuai koreksi.
- Hasil lama tetap tersimpan; di Analisis butir, hasil yang dibuat sebelum perubahan tampil sebagai "versi lama" karena butir dicocokkan lewat teks judul. Unit yang pernah disimpan dari editor (salinan penimpa) perlu Kembalikan bawaan agar memakai isi baru.

## Butir lembar kerja dan lembar observasi UKK kelas XII ditulis sebagai kalimat kerja
- `js/data.js`: judul 48 butir UKK-1 sampai UKK-4 (16 + 9 + 13 + 10) diubah dari frasa benda ("Baterai", "Puli primer", "Rem depan: ...") menjadi kalimat perintah berawalan kata kerja dasar (Periksa, Ukur, Setel, Ganti, Bersihkan, Lepas, Pasang), mis. "Periksa tegangan baterai". ID butir, urutan, standar, aturan angka (`UKK_ATURAN`), dan butir kritis tidak berubah, sehingga cara menilai tetap sama.
- `js/observasi-ukk.js`: 30 aspek proses kerja (bagian B) pada Observasi 2 (CVT, 7 aspek), Observasi 3 (Rem, 13), dan Observasi 4 (Bodi, 10) diubah dari frasa benda ("V-belt (lebar dan keausan)", "Rem depan: ...", "Lampu sein: ...") menjadi kalimat kerja berawalan Memeriksa, Mengukur, atau Menyetel, mengikuti bentuk Observasi 1 dan bagian A, C, D yang sudah berawalan kata kerja. Nomor aspek (ID `u<nomor>`), petunjuk, jumlah aspek, dan rumus nilai tidak berubah, sehingga observasi yang sudah tersimpan tetap menempel pada aspek yang sama dan PDF/Excel memakai teks baru. Observasi kelas X dan XI tidak diubah.
- Judul kolom tabel tetap "Komponen". Hasil lama tetap tersimpan; di Analisis butir, hasil yang dibuat sebelum perubahan tampil sebagai "versi lama" karena butir dicocokkan lewat teks judul.

## Dialog "Instal" di beranda Pakar1501 tidak lagi berlogo Medina
- Penyebab: sekolah yang diingat di perangkat (`tbsm-sch`) dipakai untuk memilih manifest dan ikon, baik oleh skrip di `<head>` `index.html` maupun oleh `schTerap()` di `js/sekolah.js` (yang juga mengganti judul tab). Kini beranda tanpa `?s=` dan belum masuk selalu memakai `manifest.json`, `assets/icon-192.png`, dan judul Pakar1501. Setelah masuk, atau lewat `?s=df` / `?s=medina`, identitas sekolah tetap dipakai.
- Diuji di Chromium: `/` dengan sekolah tersimpan Medina tetap berikon dan manifest Pakar1501; `?s=` tetap berikon sekolahnya.

## Ikon Pakar1501 menggantikan logo Medina di layar muat dan pemasangan
- `assets/icon-192.png`, `assets/icon-512.png` (layar muat, manifest `manifest.json`, og:image) dan `assets/logo.jpg` (favicon halaman panduan) sebelumnya berisi logo SMKS Medina. Kini ikon Pakar1501: foto figur Kang Nono dalam lingkaran di atas indigo `#2C3E8F`. Ikon sekolah (`*-df-*`, `*-medina-*`) tidak berubah.
- Logo layar muat diberi sudut membulat.

## Layar muat tanpa nama sekolah di beranda Pakar1501; foto profil tersedia offline
- Penyebab: skrip layar muat di `index.html` memakai sekolah yang diingat di perangkat (`tbsm-sch`) bila alamat tanpa `?s=`, sehingga muncul "KBM Praktik TBSM / SMKS Darul Fatwa" lalu berganti ke beranda Pakar1501. Kini hanya `?s=` yang dipakai.
- `assets/kang-nono.jpg` ditambahkan ke `LOCAL` di `service-worker.js` (cache offline). Diuji di Chromium: layar muat benar pada 4 kasus dan foto tampil saat offline.

## Beranda pribadi: profil dirapikan, lipatan FAQ dipoles, bagian sekolah dihapus
- Dihapus dari beranda tanpa `?s=`: judul "Anak sekolah? Masuk lewat sini" dan kartu SMKS Darul Fatwa / SMKS Medina. Tautan `?s=df` dan `?s=medina` tidak berubah.
- Profil Kang Nono ditata ulang (`profilHtml` di `js/publik.js`, `css/publik.css`): monogram bercincin indigo, kutipan serif miring, daftar fakta rapat kiri dengan sekolah per baris dan chip Fokus.
- Lipatan Pertanyaan umum: gaya garis tipis dengan pertanyaan serif, tanda plus berputar, satu terbuka sekaligus, isi turun halus, fokus keyboard jelas, hormati reduced motion. Kotak "Buat bengkel" di Bedah teknologinya bergaris indigo.
- `tools/uji-publik.mjs` disesuaikan (112 pemeriksaan). Regresi penuh bersih.

## Lembar pilihan (bank-pilihan.js): UI/UX dimaksimalkan, satu pembangun untuk select dan mapel
- `js/bank-pilihan.js` ditulis ulang: lembar select dan lembar Mata pelajaran kini memakai satu pembangun (`lembar`), jadi perilakunya sama dan mapel ikut mendapat kotak Cari (8 pilihan atau lebih).
- Tampilan: tanda centang pada pilihan terpilih (bukan hanya warna), pegangan geser di atas lembar, judul lebih jelas, tombol Tutup 40px, hover/tekan/fokus, pilihan nonaktif tampak nonaktif; di layar lebar (720px ke atas) lembar tampil di tengah.
- Pencarian: semua kata harus cocok (urutan bebas), huruf besar dan aksen diabaikan, Enter memilih hasil pertama, kotak Cari menyebut jumlah pilihan. Pada mapel, bila tidak ada yang cocok, tombol bawah menjadi "Pakai ... sebagai mapel baru" dan langsung mengisi kolom.
- Keyboard dan aksesibilitas: panah, Home/End, PageUp/PageDown, ketik huruf untuk melompat, Tab terkunci di dalam lembar, Esc menutup, fokus kembali ke select asal, `role=dialog/listbox/option/status`.
- Sentuh: geser kepala lembar ke bawah untuk menutup; gulir halaman di belakang dikunci; keyboard layar mengangkat lembar dan membatasi tingginya (visualViewport, dvh); di HP fokus tidak langsung ke kotak Cari agar daftar tidak tertutup.
- Perilaku data tidak berubah: nilai tetap ditulis ke `<select>` lalu `input` dan `change` dikirim. `css/banksoal.css` diperbarui, `tools/uji-pilihan.mjs` ditambah 14 pemeriksaan (43). Diuji juga di Chromium (HP dan desktop): 37 pemeriksaan lulus. Regresi penuh bersih.

## Arsip mingguan otomatis (jadwal di fungsi foto-drive; WAJIB deploy ulang foto-drive + pasang jadwal)
- Tidak perlu fungsi ketiga dan tidak perlu menggabung fungsi: jadwal (cron) dipasang pada fungsi `foto-drive` yang sudah ada. Eksekusi terjadwal tidak punya pemanggil dan tidak punya isi, dan hanya jalur itu yang masuk ke `arsipOtomatis` (`functions/foto-drive/src/arsip.js`, cabang di `main.js`).
- Setiap Senin 01.00 WIB, dua minggu terakhir yang sudah selesai (minggu lalu dan sebelumnya) diarsipkan ke Drive untuk SMKS Darul Fatwa dan SMKS Medina. Dua minggu karena absen yang tersinkron terlambat tetap tertangkap. Arsip idempoten: digabung menurut ID dan dibaca ulang.
- Hanya menulis ke Drive. **Tidak menghapus apa pun dari Appwrite**; tombol Hapus dari Appwrite tetap dijalankan admin.
- Jenis yang diarsipkan dari variabel fungsi `ARSIP_OTOMATIS_JENIS` (bawaan `selfie`; contoh `selfie,pkl,harian`).
- Dibatasi sekali per 6 jam per instans fungsi.
- Pemasangan: lihat `docs-ARSIP-OTOMATIS.md`.
- `tools/uji-arsip-otomatis.mjs` (17 pemeriksaan) baru. `functions/foto-drive.tar.gz` dibangun ulang.

## Laporan ortu: cache link di server dan aksi `bulan` (WAJIB deploy ulang foto-drive)
- `functions/foto-drive/src/laporan.js`: dokumen link (`pkl_nilai` jenis `tautan`) disimpan di memori fungsi 60 detik per token, sehingga banyak panggilan dengan token yang sama membaca dokumen itu sekali. Masa berlaku (`exp`) tetap diperiksa tiap pemakaian dan galat tidak disimpan. Konsekuensi: link yang dicabut guru bisa masih terbaca sampai 60 detik.
- Aksi baru `bulan` (`{action:'bulan', t, minggu:[Senin,...]}`, maksimal 6 minggu, bisa tanpa login seperti `laporan`): hasil tiap minggu sama dengan aksi `laporan`. Laporan bulanan jadi 1 panggilan fungsi (sebelumnya sampai 6).
- `laporan.html`: bulanan memakai aksi `bulan` untuk minggu yang belum ada di cache. Bila fungsi belum dideploy ulang atau panggilan gagal, otomatis kembali ke satu-satu (3 sekaligus) dan tidak mencoba `bulan` lagi selama halaman terbuka. Jadi aman memasang halaman dulu sebelum fungsi.
- `functions/foto-drive.tar.gz` dibangun ulang. `tools/uji-laporan-server.mjs` (12 pemeriksaan) baru, `tools/uji-laporan.mjs` disesuaikan.

## Laporan ortu: hemat panggilan fungsi
- `laporan.html`: minggu yang sudah lewat disimpan di `sessionStorage` (berlaku 30 menit) dan foto selfie yang sudah dibuka disimpan selama tab terbuka. Membuka ulang halaman atau berpindah tab tidak memanggil `foto-drive` lagi untuk data yang sama. `sessionStorage` hilang saat tab ditutup, jadi foto anak tidak tertinggal di perangkat orang tua. Minggu berjalan tetap dibaca ulang (jeda 1 menit).
- Bulanan sudah memuat 3 minggu sekaligus (perubahan sebelumnya). Fungsi server tidak berubah, tidak perlu deploy ulang.

## Absen selfie ikut terhitung di layar Absensi (Kehadiran)
- `js/absensi.js`: untuk jenis Kehadiran, `abBaris` menggabungkan sesi Absensi (scan/manual) dengan absen selfie kelas (`pkl_catat`, jenis `absenkelas`) sebagai **data turunan**; tidak ada dokumen baru yang disimpan. Aturan: status scan/manual lebih utama; selfie hanya mengisi siswa yang belum punya status (masuk = Hadir, izin = Izin, sakit = Sakit; hanya pulang tidak dihitung hadir). Praktik tidak terpengaruh.
- Baris siswa menampilkan "selfie 06:50" (dan "terlambat"). Ringkasan, filter Belum/Hadir/Sakit/Izin/Alpa, "Sisanya Hadir/Alpa", dan bilah bawah memakai data gabungan, sehingga siswa yang sudah selfie tidak ikut ditandai massal. Scan siswa yang sudah selfie dijawab "sudah hadir (selfie …)" tanpa catatan ganda. Mengetuk status lain membuat catatan manual yang menggantikan selfie.
- Saat layar dibuka atau tanggal diganti, catatan selfie tanggal itu dibaca dari server (`AKSX.muatHari`, maksimal sekali per menit per tanggal); tombol **Segarkan** di bawah ringkasan memaksa muat ulang.
- Rekap bulanan dan Excel: sesi manual pada hari yang sama diperkaya selfie, dan hari yang hanya punya selfie menjadi sesi tambahan. Selfie bulan itu diambil dari salinan lokal (`pkLoad` bertahap), tanpa bacaan tambahan yang besar.
- `tools/uji-absensi.mjs`: 10 pemeriksaan baru.

## Lembar guru: baca catatan per tanggal langsung dari server
- `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal diganti, semua catatan `absenkelas` pada tanggal itu dibaca langsung dari server (indeks `jenis` + `tanggal`), tanpa bergantung pada penanda pembacaan bertahap. Catatan lokal yang belum terkirim tetap dipertahankan; yang sudah tersinkron tetapi tidak ada di server dibuang.
- Keterangan di atas lembar menampilkan "server mengembalikan N catatan tanggal … (M masuk, P pulang)" supaya selisih dengan laporan ortu mudah dilacak. Bila angka ini jauh lebih kecil dari laporan, akun guru kemungkinan tidak berlabel `guru`/`admin` di Appwrite Auth, atau izin koleksi `pkl_catat` berubah.
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Lembar guru: baca langsung catatan satu tanggal dari server
- `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal Selfie harian diganti, semua catatan absen kelas pada tanggal itu dibaca langsung dari server (saringan `jenis` + `tanggal`, memakai indeks yang ada), tidak bergantung pada penanda pembacaan bertahap. Catatan lokal yang belum terkirim dipertahankan.
- Keterangan di atas lembar menampilkan jumlah yang dikembalikan server, mis. "server mengembalikan 46 catatan tanggal 2026-12-03 (22 masuk, 24 pulang)", untuk melacak selisih dengan laporan. Galat baca ditampilkan sebagai pesan.
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Lembar guru: baca catatan per tanggal langsung dari server
- Temuan dari pemakaian XII TBSM: lembar guru hanya memuat sebagian catatan Masuk (Rekap Desember: hanya 2 siswa hadir) sementara laporan menunjukkan 22 masuk; catatan Pulang siswa lain tampil. `js/absen-selfie.js` (`aksMuatHari`): saat lembar dibuka, saat Segarkan, dan saat tanggal diganti, semua catatan `absenkelas` pada tanggal terpilih dibaca langsung dari server (saringan `jenis` + `tanggal`, indeks yang sudah ada), tanpa bergantung pada penanda pembacaan bertahap, lalu digabung ke salinan lokal (yang belum terkirim tidak disentuh).
- Keterangan di atas lembar menampilkan jumlah yang dikembalikan server, mis. "server mengembalikan 46 catatan tanggal 2026-12-03 (22 masuk, 24 pulang)", sehingga bila angkanya tetap tidak cocok dengan laporan, penyebabnya bisa dipersempit (izin akun, bukan pembacaan bertahap).
- `tools/uji-absen-selfie.mjs`: 4 pemeriksaan baru.

## Perbaikan dari pemakaian nyata (XII TBSM)
- Lembar guru: jarak antar kolom di Pengaturan yang terbuka dipulihkan (hilang setelah pelipatan).
- Lembar guru: kartu "Perlu diperiksa" muncul bila daftar siswa tersimpan berbeda dari anggota rombel saat ini, atau ada siswa rombel ini yang absen pada tanggal yang dipilih tetapi tidak ada di daftar (tidak terhitung di rekap). Tombol "Perbarui daftar siswa" menjalankan Simpan pengaturan. Ini diagnostik atas selisih "3 dari 24" di lembar vs "22 dari 24" di laporan.
- Laporan harian: satu baris per siswa (nama + jam masuk di kanan, pulang di bawah nama) menggantikan nama + kumpulan chip yang tinggi.
- Uji: 4 pemeriksaan baru.

## Laporan bulanan lebih cepat
- `laporan.html`: minggu-minggu dalam satu bulan dimuat 3 sekaligus (sebelumnya satu per satu), jumlah pemanggilan fungsi tetap sama. Progres tampil "minggu 3 dari 6".
- `tools/uji-laporan.mjs`: pemeriksaan batas 3 pemanggilan serentak.

## Lembar guru: tombol Segarkan dan waktu pembaruan
- `js/absen-selfie.js`: tombol **Segarkan** di bilah atas lembar guru dan keterangan "Diperbarui pukul HH:MM". Memakai `pkLoad` (pembacaan bertahap, hanya dokumen yang berubah), jadi ringan. Waktu hanya dicatat bila semua koleksi berhasil dimuat; bila sebagian gagal atau offline, tampil peringatan beserta waktu terakhir yang berhasil. Tombol menahan ketukan berulang (10 detik) dan nonaktif saat memuat.
- `tools/uji-absen-selfie.mjs`: 5 pemeriksaan baru.

## Absen selfie: tanda jam HP tidak cocok dengan server
- Tanggal, jam, dan status terlambat absen selfie berasal dari jam HP siswa. `js/absen-selfie.js` (`aksTandaWaktu`) kini membandingkannya dengan waktu terima server (`$createdAt`, WIB). Beda tanggal, atau beda jam lebih dari 15 menit, diberi tanda "Periksa tanggal/jam" pada baris siswa di Selfie harian lembar guru, dan dihitung "N perlu dicek" di ringkasan. Penyebab yang wajar: HP offline saat absen lalu tersinkron belakangan; yang lain: jam HP diubah.
- Hanya penanda untuk guru. Status terlambat dan laporan ortu tetap memakai jam yang tercatat; belum ada koreksi otomatis.
- `tools/uji-absen-selfie.mjs`: 5 pemeriksaan baru.

## Laporan ortu: harian, mingguan, dan bulanan
- `laporan.html`: tiga tab di atas laporan. **Harian** (bawaan) hanya menampilkan siswa yang masuk pada tanggal itu, urut jam masuk, dengan ringkasan "N dari M siswa masuk" dan jumlah terlambat; chip Masuk/Terlambat dan Pulang, ketuk nama untuk foto. Link per siswa menampilkan jam masuk dan jam pulang anak itu. **Mingguan** seperti sebelumnya. **Bulanan** memuat minggu-minggu bulan itu (maks 6, minggu yang belum tiba tidak dibaca), lalu menghitung H/T/I/S/A dengan aturan yang sama seperti server dan lembar guru (satu status per hari, alpa = hari kelas tanpa status), hanya tanggal dalam bulan itu.
- Hanya `laporan.html` yang berubah. Fungsi `foto-drive` tidak perlu dideploy ulang. Minggu lama disimpan selama halaman terbuka; minggu berjalan dipakai ulang maksimal 1 menit.
- `tools/uji-laporan.mjs` (baru): 20 pemeriksaan untuk ketiga mode dan link per siswa.

## Lembar guru Absen selfie kelas dibuat ringkas
- `js/absen-selfie.js` (`aksRenderStaf`): Pengaturan, Arsip mingguan, dan Link report kini terlipat secara bawaan dengan satu baris ringkasan (ketuk untuk membuka). Terbuka otomatis bila ada perubahan belum disimpan atau pesan galat.
- Selfie harian hanya menampilkan siswa yang sudah absen ("N dari M siswa sudah absen"); yang belum cukup satu baris nama lewat tombol "Belum absen (n)", tidak lagi 31 baris "Belum ada catatan".
- Rekap bulanan: baris lebih rapat dan tombol "Link ortu" disingkat "Link". `css/absen-selfie.css` diperbarui.
- Link ortu: setelah dibuat, tombol Salin dan WA langsung muncul di baris siswa pada tabel rekap (tidak perlu menggulir ke bagian Link report); link kedaluwarsa kembali jadi tombol Link. Daftar link di bagian Link report ditata menurun supaya nama tidak menyempit.
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru untuk lembar ringkas.

## Absensi: daftar siswa lebih ringkas, ringkasan bisa menyaring, tombol pindai selalu terjangkau
- `js/absensi.js`: baris siswa dipadatkan dalam satu kartu berdaftar (sekitar sepertiga lebih pendek), dengan garis penanda warna status di tepi kiri. Tombol status terpilih diberi tanda centang dan kontras yang benar; **Izin kini biru**, tidak lagi sama hijau dengan Hadir.
- Ringkasan baru: bilah kemajuan berwarna dan enam penyaring (Semua, Belum, Hadir, Sakit, Izin, Alpa) yang menampilkan jumlah; ketuk untuk menyaring daftar. Nomor urut siswa tetap sesuai daftar penuh. Penyaring kembali ke Semua saat rombel, tanggal, atau jenis berganti.
- Aksi massal **Sisanya Hadir (n)** (baru, dengan konfirmasi) dan **Sisanya Alpa (n)** pindah ke bawah ringkasan, tidak lagi di dasar daftar.
- **Scan kamera** dan **Scan dari galeri** kini di bilah yang menempel di dasar layar dan memuat hitungan "tercatat". Tombol Hapus sesi dan teks bantuan (dilipat jadi "Cara pakai") tetap di bawah daftar.
- Tanggal: kolom tanggal diberi ruang lebih lebar sehingga tidak terpotong, ditambah nama hari lengkap dan tombol ‹ › untuk pindah satu hari.
- Tidak ada perubahan data, koleksi Appwrite, atau fungsi. Nama tindakan lama (`abst`, `abkode`, `abscan`, `abalpa`, `abhapus`) tetap.
- `tools/uji-absensi.mjs`: 10 pemeriksaan baru (ringkasan, penyaring, hari, aksi massal).

## Beranda publik: UI/UX dirapikan, tombol login dikurangi
- Tombol Masuk dikurangi dari 4 menjadi 1 yang terlihat sekaligus: tombol besar di kartu utama. Tombol "Masuk warga sekolah" di kartu sekolah dan tombol melayang di bawah (menutupi isi) dihapus. Setelah kartu utama tergulir, muncul bilah atas tipis berisi nama aplikasi dan satu tombol Masuk kecil (`.pb-top`); keduanya tidak pernah tampak bersamaan.
- Kartu utama: tombol Masuk selebar kartu, "Coba alat bantu gratis" (gulir halus ke alat), tombol Pasang di HP pindah ke kaki halaman, chip dipadatkan agar muat satu baris, dekorasi tidak menimpa tombol.
- Baru: baris statistik (jumlah alat, gejala, istilah, dihitung dari data), saran pencarian (busi, aki, torsi, CVT, rem), panah di kartu alat, subjudul bagian di baris sendiri.
- Tips rawat jadi karusel geser bernomor (tiga kolom di layar lebar); Panduan lengkap jadi daftar ringkas satu kolom dengan panah; deretan gejala diberi pudar tepi; target sentuh minimal 44 px.
- `js/publik.js`, `css/publik.css`, `tools/uji-publik.mjs` (104 pemeriksaan, termasuk jumlah tombol Masuk).

## Hemat kuota baca Appwrite: absen selfie siswa
- `js/absen-selfie.js` (`aksMuatSiswa`): kartu Kehadiran di Beranda hanya memakai absen hari ini, jadi pembacaan `pkl_catat` kini disaring `sid` + `jenis=absenkelas` + `tanggal=hari ini` (1-3 dokumen, bukan seluruh riwayat yang bertambah tiap hari). Jeda muat ulang dinaikkan dari 60 detik ke 10 menit, tetapi 2 menit di jam padat selfie (masuk 06.30-07.00, pulang 14.00-14.30); ganti hari tetap memuat segera. Memakai indeks yang sudah ada (`idx_pkc_sid`, `idx_pkc_jenis`, `idx_pkc_tgl`), tidak perlu mengubah Appwrite.
- `js/pkl.js` (`pkLoad`): menu PKL siswa membaca `pkl_catat` hanya jenis `absen` dan `jurnal`, jadi absen kelas tidak terbaca ulang lewat jalur PKL. Untuk siswa, `pkLoad` tidak lagi mengosongkan `absenkelas` dan `selfiekelas` (dimuat oleh `absen-selfie.js`), supaya kartu Beranda tidak hilang sampai muat ulang berikutnya.
- Tidak berubah untuk guru/admin: pembacaan bertahap dan penuh tiap 24 jam. Untuk memperkecil pembacaan penuh, jalankan Arsipkan ke Drive lalu Hapus dari Appwrite tiap minggu (fitur sudah ada).
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru (saringan, jeda 10 menit, ganti hari, force, pkLoad siswa).

## Absen selfie kelas: laporan mingguan dan arsip Drive
- `functions/foto-drive/src/laporan.js`: aksi `laporan` kini per **minggu** (`minggu` = Senin). Minggu yang sudah diarsipkan dibaca dari arsip Drive TANPA membaca absen dari Appwrite; hanya minggu tanpa arsip yang dibaca dari Appwrite, satu minggu saja. `laporan-foto` menerima `tgl` dan membuka foto dari arsip bila catatannya sudah dihapus dari Appwrite.
- `functions/foto-drive/src/arsip.js`: jenis arsip baru `selfie` (pkl_catat `absenkelas`) untuk `arsip-absen` dan `hapus-arsip` (pola sama dengan PKL: per sekolah dan rombel, dibaca ulang dan dicocokkan, hapus hanya yang tidak berubah), serta aksi `baca-arsip-selfie` (guru/admin) di `main.js`. `foto-drive.tar.gz` dibuat ulang: **redeploy fungsi foto-drive**.
- `laporan.html`: navigasi minggu (bukan bulan).
- `js/absen-selfie.js`: kartu **Arsip mingguan** (admin): Arsipkan ke Drive, Hapus dari Appwrite, Segarkan arsip; arsip dibaca ke memori dan digabung di rekap guru.
- `tools/uji-absen-selfie.mjs` dan `tools/uji-arsip-absen.mjs`: uji minggu terarsip (tanpa pembacaan Appwrite), foto dari arsip, arsip/hapus selfie, hak akses.

## Absen selfie kelas: pengaturan tidak lagi kembali ke awal saat dibuka
- `js/absen-selfie.js`: lembar guru dirender sebelum data pengaturan selesai dimuat, lalu formnya menempel di nilai bawaan (lintang/bujur kosong, radius 150, \"Terima, tandai\") walau status sudah **Aktif**. Menekan Simpan dalam keadaan itu bahkan menimpa pengaturan tersimpan. Kini form dibangun ulang dari data tersimpan begitu tiba, selama belum diubah pengguna (`aksFormSinkron`).
- Koordinat salinan Google Maps yang ditempel ke kolom Lintang kini benar-benar dipecah ke Lintang dan Bujur (sebelumnya tertulis di catatan rilis peta tetapi belum terpasang).
- `tools/uji-absen-selfie.mjs`: 8 pemeriksaan baru.

## Absen selfie kelas: tombol Bagikan ke grup untuk link kelas
- `js/absen-selfie.js`: baris link kelas (bukan Link ortu) mendapat tombol **Bagikan ke grup**. Memakai menu bagikan perangkat (pilih grup WhatsApp), atau wa.me bila tidak tersedia. Ada konfirmasi privasi karena link kelas menampilkan semua siswa; pesan memuat nama rombel dan tautan.
- `tools/uji-absen-selfie.mjs`: 3 pemeriksaan baru.

## Absen selfie kelas: pilih titik sekolah di peta
- `js/absen-selfie.js`: tombol **Pilih di peta** di Pengaturan, memakai pemuat Leaflet + OpenStreetMap yang sama dengan menu PKL (`pkLeaflet`, dimuat hanya saat diketuk). Di peta: ketuk atau geser pin, cari nama tempat/alamat (atau tempel koordinat), tombol Lokasi saya dengan akurasi GPS, dan **geser radius** dengan lingkaran zona yang langsung berubah. **Gunakan titik ini** mengisi Lintang, Bujur, dan Radius di form; pengaturan baru tersimpan setelah tombol Simpan/Aktifkan ditekan.
- Tambahan: koordinat salinan Google Maps ditempel ke kolom Lintang dipecah otomatis ke Lintang dan Bujur; tombol **Hapus titik** untuk mematikan cek zona; pesan status di bawah tombol lokasi.
- `css/absen-selfie.css`: lapisan peta 3300, di atas lembar absen selfie, lembar pilihan, dan toast.
- `tools/uji-absen-selfie.mjs`: 12 pemeriksaan baru (tempel koordinat, pengisian form dari peta, radius, batal, peta gagal dimuat, urutan lapisan).

## Absen selfie kelas: dropdown Rombel dan Absen di luar zona bisa dipilih
- `css/absen-selfie.css`: lembar pilihan dropdown (`.ui-ov`, z-index 1100) dan toast (40) tampil di belakang lembar absen selfie (3000), sehingga Rombel dan \"Absen di luar zona\" tidak bisa dipilih. Kini `.aks-ov~.ui-ov` 3200 dan `.aks-ov~.toast` 3100 (cara yang sama dengan pemindai PDF).
- `tools/uji-absen-selfie.mjs`: pemeriksaan urutan lapisan.

## Login: pesan galat jelas saat fungsi akun-admin bermasalah
- `js/core.js`: bila fungsi `akun-admin` (aksi `profil`) tidak bisa dipakai lalu koleksi `akun` menolak (401), login berhenti dengan pesan penyebabnya dan sesi keluar, bukan teks mentah Appwrite. Alasan teknis tercatat di konsol (`Cloud.fnAlasan`). Galat selain 401 tidak diubah.

## Absen selfie kelas X TSM 1 dan link report untuk orangtua/wali
- `js/absen-selfie.js`, `css/absen-selfie.css`: kartu **Kehadiran saya** di Beranda siswa, tepat di bawah ringkasan nilai, menyatu dengan tombol **Barcode saya**. Hanya muncul untuk siswa di rombel yang diaktifkan guru (bawaan: X TSM 1). Absen Masuk/Pulang dengan selfie langsung dari kamera (berkas lama >10 menit ditolak), jam perangkat, dan GPS; Izin/Sakit boleh tanpa foto. Alur mengacu absen selfie PKL; zona sekolah dan batas jam masuk (terlambat) opsional.
- Guru/admin: kartu **Absen selfie kelas** di menu Absensi (pengaturan rombel, rekap bulanan H/T/I/S/A, selfie harian, pembuatan link). Tanpa koleksi baru: `pkl_catat` jenis `absenkelas`, `pkl` jenis `selfiekelas`, `pkl_nilai` jenis `tautan`.
- `functions/foto-drive/src/laporan.js` (digabung ke fungsi foto-drive, tanpa fungsi baru karena jatah Appwrite 2 fungsi): aksi `laporan` dan `laporan-foto` untuk halaman `laporan.html` tanpa login; aksi lain di foto-drive tetap wajib login. **Execute access foto-drive diubah dari Users ke Any.** Token = ID dokumen `tautan` (hanya terbaca guru/admin), bisa dicabut dan kedaluwarsa. Link kelas menampilkan semua siswa tanpa keterangan izin/sakit; **Link ortu** per siswa menampilkan satu siswa dengan keterangannya. Koordinat GPS tidak pernah dikirim. Foto hanya milik siswa dalam cakupan token.
- `js/pkl.js`: unggah selfie ke Drive juga untuk `absenkelas`. `appwrite.json`: indeks `idx_pkc_tgl` (tanggal) pada `pkl_catat`; tanpa indeks fungsi tetap jalan, hanya lebih lambat.
- `tools/uji-absen-selfie.mjs`: 56 pemeriksaan (cakupan token, privasi, rekap, paginasi, foto, gerbang rombel). Dokumen: `docs-ABSEN-SELFIE.md`.

## SEO: empat halaman panduan baru dan data terstruktur diperbarui
- `tools/bangun-seo.mjs`, `js/publik.js`: halaman statis **cek-aki-motor**, **rasio-gir-motor**, **torsi-tenaga-motor**, **konversi-satuan-motor** (rumus, contoh hitung, tabel acuan, tautan istilah ke kamus), tiga tanya jawab baru di beranda, tanggal sitemap 2026-12-02.
- `index.html`: deskripsi, Open Graph, dan Twitter memuat alat baru; ItemList JSON-LD menjadi 9 panduan; tautan di splash dan noscript. `service-worker.js`: halaman baru masuk cache offline.
- `tools/uji-publik.mjs`: 70 menjadi 97 pemeriksaan (canonical, h1, panjang judul, JSON-LD, sitemap, contoh hitung sama dengan alat). Dokumen: `docs-PUBLIK.md`.

## Beranda publik: alat bertambah menjadi delapan, pencarian cepat, dan interaksi baru
- `js/publik.js`, `css/publik.css`: empat alat baru untuk teknik sepeda motor: **Cek aki dan pengisian**, **Gir dan kecepatan**, **Torsi dan tenaga**, **Konversi satuan** (kolom saling terhubung). Ditambah kolom **Cari cepat** (alat, istilah kamus, gejala), deretan **Motor bermasalah?** yang langsung membuka langkah periksa, tombol **Salin hasil**, tombol **Masuk** melayang saat menggulir, lembar alat bisa ditutup dengan menggeser gagang, dan tautan langsung `#alat-aki`, `#alat-gear`, `#alat-daya`, `#alat-konv`.
- `index.html`: featureList data terstruktur ditambah empat alat.
- `tools/uji-publik.mjs`: dari 54 menjadi 70 pemeriksaan (rumus aki, gir, tenaga, konversi, pencarian, tab awal). Dokumen: `docs-PUBLIK.md`.

## Beranda publik: logo kartu utama dihapus, kartu utama dilengkapi
- `js/publik.js`, `css/publik.css`: logo sekolah di kartu hijau utama dihapus (logo tetap ada di bagian Sekolah kami). Label prodi diberi titik merah penanda, ditambah tiga chip (Gratis, Tanpa login, Data tetap di HP), kartu diberi `aria-labelledby`, fokus keyboard tombol terlihat, dan tombol **Pasang di HP** disembunyikan bila aplikasi sudah terpasang.
- `tools/bangun-seo.mjs`: header 5 halaman panduan statis tanpa logo (halaman dibangun ulang).
- `tools/uji-publik.mjs`: 4 pemeriksaan baru. Dokumen: `docs-PUBLIK.md`.

## Beranda publik: header dihapus
- `js/publik.js`, `css/publik.css`: bilah atas (logo, judul, tombol Masuk) dihapus. Logo sekolah pindah ke atas kartu utama, jarak atas mengikuti area aman layar (poni/status bar), dan akses login tetap lewat tombol **Masuk aplikasi sekolah** di kartu utama.
- `tools/uji-publik.mjs`: memastikan tidak ada `pb-top`. Dokumen: `docs-PUBLIK.md`.

## Penggabungan dua cabang: beranda publik + UKK terbaru dengan akses latihan tertutup
- Dasar: cabang dengan beranda publik, halaman panduan SEO, Pindai PDF, UKK XI-2/XI-3, nilai UKK terbesar, dan penanganan 401 pada data hasil.
- Dari cabang lain: `js/banksoal.js` (pembacaan sesi 30 menit, tombol Kembali terpusat, akses latihan tertutup), `js/akses-latihan.js` (hapus akses = tutup + hapus), uji dan dokumennya, serta 11 entri riwayat perubahan yang hilang.
- Ditambah perbaikan UI/UX (entri di bawah).

## Audit UI/UX menyeluruh: Bank soal, tab geser, area ketuk, istilah Prodi
- `js/ux.js` + `css/ux.css` (bagian 11): blok aksi Bank soal, petunjuk geser pada tab, area ketuk (ringkasan lipatan, pil, kotak centang), footer 12 px, petak beranda guru, panah pada lipatan kecil, tombol nonaktif jelas.
- `js/ui.js`: Unduh Excel/PDF di Rekap nilai nonaktif saat data kosong. `js/alumni.js`: "Jurusan" menjadi "Prodi". `js/lkpd-mode.js`: pengantar LKPD siswa lebih ringkas, spanduk mode Latihan/Ujian tidak lagi muncul di daftar LKPD (hanya di dalam LKPD).
- Uji: `uji-ux` (bertambah), `uji-alumni` disesuaikan. Rincian: `docs-UX.md`.

## Beranda publik: perapian tampilan HP
- `css/publik.css`: ornamen motor di kartu utama dipindah ke kanan bawah agar tidak menimpa teks (terlihat pada tautan `?s=df`), dan tab Kalkulator mesin dipendekkan (Volume cc, Kompresi, BBM, Servis) agar muat satu baris.

## SEO beranda publik: halaman panduan statis, data terstruktur, dan FAQ
- **Lima halaman statis** yang bisa diindeks (`kalkulator-motor.html`, `cek-gejala-motor.html`, `siap-berkendara.html`, `kamus-otomotif.html`, `tips-rawat-motor.html`), dibangun oleh `tools/bangun-seo.mjs` dari data yang sama dengan alat di `js/publik.js` (satu sumber). Tiap halaman punya judul dan deskripsi unik, canonical, Open Graph, JSON-LD (Article atau DefinedTermSet, BreadcrumbList), dan satu h1. Tombol "Buka alatnya" membuka alat interaktif lewat `#alat-kalk`, `#alat-siap`, `#alat-gejala`, `#alat-kamus`.
- `index.html`: judul dan deskripsi baru berisi kata kunci, twitter card, JSON-LD ditambah WebSite, CollectionPage (ItemList panduan), dan featureList; tautan panduan ada di HTML mentah (splash dan noscript), bukan hanya setelah JavaScript jalan.
- Beranda publik: `<main>`, bagian **Panduan lengkap** (tautan `<a>` sungguhan) dan **Pertanyaan umum** (`<details>`). `js/sekolah.js` memakai judul bawaan yang sama agar tidak menimpa judul baru.
- `sitemap.xml` berisi 7 alamat dengan lastmod; `tentang.html` menaut ke panduan; service worker menyimpan halaman baru untuk offline. Uji: `tools/uji-publik.mjs` (50).

## Beranda publik: sesuai link sekolah, Siap berkendara, dan tips hemat BBM
- `js/publik.js`: tautan `?s=df` atau `?s=medina` kini hanya menampilkan sekolah itu (logo di hero, nama di footer, satu kartu sekolah); tanpa parameter, dua sekolah tampil.
- Alat **Lampu indikator** diganti **Siap berkendara**: 10 butir daftar periksa sebelum jalan dengan bilah kemajuan dan tombol mulai ulang.
- Bagian **Untuk warga sekolah** diganti **Tips rawat dan hemat BBM** (6 tips). Uji: `tools/uji-publik.mjs` diperbarui.

## Beranda publik sebelum login dengan alat bantu otomotif
- `js/publik.js` (baru) dan `css/publik.css` (baru): tampilan awal bukan lagi formulir login. Pengunjung melihat hero, **empat alat bantu otomotif gratis** (kalkulator mesin: volume silinder, rasio kompresi, konsumsi BBM, jadwal servis; arti lampu indikator; cek gejala per langkah dengan ceklis; kamus istilah), ringkasan fitur untuk warga sekolah, serta kartu dua sekolah dengan tautan peta dan tombol masuk.
- Login dibuka lewat tombol **Masuk** (alamat `#masuk`, tombol back kembali ke Beranda). Tautan `tentang.html` ke `?s=df#masuk` dan `?s=medina#masuk` langsung ke login sekolah itu. Pengguna yang sesinya masih aktif tetap langsung masuk.
- Semua alat berjalan di perangkat: tanpa server, tanpa data pengguna, ikut tersimpan di cache offline. Lembar alat memakai state `{sheet:'pb'}` sehingga tombol back HP menutup lembar (back.js mengabaikannya). Mode gelap, reduced-motion, dan tombol Pasang di HP dan Bagikan ikut didukung.
- `viewLogin()` dibungkus; layar login lama tidak berubah selain tombol Beranda. Uji: `tools/uji-publik.mjs` (17). Dokumen: `docs-PUBLIK.md`.

## Hemat database reads: siswa hanya membaca LKPD terbit dan aktif
- `core.js` (`muatData`): untuk siswa, `lkpd_modules` dibaca dengan saringan `status=published` dan `active=true` (memakai indeks `idx_lkpd_modules_status`), jadi draf dan LKPD nonaktif tidak lagi dihitung sebagai reads. Guru/admin tetap membaca semuanya. Bila saringan gagal (indeks hilang), otomatis kembali membaca semua modul seperti semula.
- Uji: `uji-baca-bertahap` bertambah (draf tidak terbaca siswa; cadangan saat saringan gagal).

## Lapisan UI/UX: header ringkas, satu baris Kembali, target sentuh, beranda, layar lebar
- Baru `css/ux.css` dan `js/ux.js` (dimuat terakhir, sebelum `rute.js`); layar ujian tidak disentuh. Rincian dan angka audit: `docs-UX.md`.
- Header sub-halaman 154 menjadi 85 px; Kembali dan breadcrumb satu baris; baris konteks tersusun dua baris (sekolah dulu, lalu tahun ajaran).
- Input 16 px / 44 px, target sentuh diperluas, teks minimal 12 px, label otomatis untuk kolom tanpa label, tombol Lihat sandi.
- Beranda: catatan nilai kosong, Kelas saya (siswa), Terakhir dibuka. Layar 1024 px ke atas: wadah 1120 px, pintasan 4 kolom, laci menu panel samping.
- Dari uji di HP: tombol Lanjut ujian tidak terpotong, kepala kartu soal ringkas, jarak formulir admin, kotak peringatan, lencana Soal siap.
- Beranda lebih padat di HP: hero lebih rendah, motor dekoratif disembunyikan, pintasan lebih ringkas, petunjuk geser di Terakhir dibuka.
- Uji: `tools/uji-ux.mjs` (21). Regresi penuh bersih (2762 pemeriksaan).

## Tombol Kembali terpusat di bawah breadcrumb, tanpa tombol ganda
- `js/back.js`: logika "naik satu tingkat" kini satu tabel (`BK_LANGKAH`) dengan `bkLangkah()`, `bkLabel()`, dan `bkKlik()`; tombol back HP dan tombol baru memakai tabel yang sama, jadi konfirmasi dan nonaktif-saat-ujian selalu sama. Tingkat baru yang kini dikenali: rekap absensi, form alumni, detail kompetensi, hub LKPD guru, kelola unit UKK, pratinjau unit, Observasi UKK, nilai akhir UKK, sesi dan soal uraian, PKL (sebelumnya sebagian jatuh ke Beranda).
- `js/breadcrumb.js` + `css/app.css`: tombol `‹ <tujuan>` tepat di bawah breadcrumb (halaman dalam tanpa breadcrumb dapat tombol yang sama di paling atas). Tidak tampil di Beranda, layar formulir/editor, layar penilaian/hasil, dan saat ujian. Nama tujuan mengikuti tingkat yang aktif.
- Dihapus karena ganda: tombol Kembali/‹ Daftar di LKPD (daftar, hub guru, analisis, detail pengumpulan), kelola dan pratinjau UKK, detail dan rekap observasi (guru, v2, UKK), rekap absensi, form alumni, detail kompetensi, nilai akhir UKK, sesi dan soal uraian, serta Riwayat, Atur latihan, dan Hasil di Bank soal dan CBT. Tombol `Kembali` pada soal berurutan menjadi `Sebelumnya`. Dipertahankan: layar gagal kirim CBT, layar penilaian/hasil, Batal di formulir, tombol reset.
- Perbaikan: `js/lkpd-v2-struktur.js` mendeklarasikan ulang `var LKS={...}` sehingga menimpa status hub LKPD guru dari `js/lkpd-staff.js` (`LKS.tab`, `LKS.f`, `LKS.tata` hilang saat dimuat). Kini objek yang ada diperluas dengan `Object.assign`.
- Uji: `tools/uji-back.mjs` (61). Rincian dan cara menambah halaman dalam baru: `docs-KEMBALI.md`.

## Fungsi akun-admin: aksi CBT tidak lagi memanggil users.get dua kali
- `functions/akun-admin/src/main.js`: aksi CBT dilayani sebelum `users.get`; kode CBT sudah memeriksa login dan mengambil pengguna sendiri (`whoami`, dengan cache). Mengurangi panggilan `/v1/users/{id}` per aksi ujian. Perilaku tidak berubah. Uji: `tools/uji-verifikasi-email.mjs` (11).

## Email akun login wajib terverifikasi (opsional) dan skrip pengisian ulang
- `functions/akun-admin/src/main.js`: `setpw` menandai email terverifikasi (akun baru dan lama). Variabel fungsi `WAJIB_VERIF=1` (bawaan mati) membuat `claim` dan `profil` menolak akun login yang belum terverifikasi; `functions/cbt/src/main.js` (`whoami`) sama, disalin ke `akun-admin/src/cbt.js` lewat `tools/gabung-cbt.mjs`.
- Baru `tools/verifikasi-akun.mjs` (daftar dulu, `--terapkan` untuk menandai) dan `docs-VERIFIKASI-EMAIL.md` (urutan pasang, pemulihan, dan langkah mengisi `SEB_CONFIG_KEYS`).
- Uji: `tools/uji-verifikasi-email.mjs` (9). `functions/akun-admin.tar.gz` dibangun ulang.

## Perbaikan keamanan: sumber gambar foto dan paket fungsi akun-admin
- `js/pkl.js` (`pkFotoSrc`), `js/lkpd-drive.js` (`ldImgHtml`), `js/soal-gambar.js` (`sgIsData`): nilai `foto`/`data` dari database dipakai sebagai `src` gambar tanpa disaring. Siswa boleh menulis dokumen `pkl_catat` dan `lkpd_bukti` sendiri, jadi isian berisi tanda kutip bisa menyisipkan HTML ke tampilan guru (XSS tersimpan). Kini hanya data URL gambar base64 yang diterima; selain itu dibuang.
- `functions/akun-admin.tar.gz` dibangun ulang dari `functions/akun-admin/` (sebelumnya `src/main.js` di arsip belum memuat aksi `profil`).

## Komponen bersama: pilihan, tombol, kartu, lipatan
- Baru `js/komponen.js` (pembangun `bpSelect`, `bpField`, `bpO`, `bpG`, `uiBtn`, `uiBtns`, `uiCard`, `uiLip`) dan `css/komponen.css` (varian tombol `ghost`, `danger.solid`, `block`, `grow`, `btn-row`; kartu `card-h`, `card-f`, `flat`, `tint`, `warn`, `bad`, `ok`; lipatan `details.lip`). Dokumen: `docs-KOMPONEN.md`.
- `js/pkl.js`: semua `<select>` PKL lewat satu pembangun bersama; dua pilihan di tab Pengaturan (zona absen, daftar tempat) yang tadinya manual kini memakai judul lembar dan keterangan pilihan.
- `js/bank-pilihan.js`: judul lembar terbaca juga bila teks label tidak di simpul pertama.
- Lipatan `<details>` polos (Akademik, LKPD, PKL) otomatis seragam; tinggi sentuh tombol 40 px (small 34 px) dan cincin fokus terlihat.
- Temuan audit: 22 tombol `class="btn"` tanpa `type="button"` diperbaiki (di dalam formulir bisa mengirim formulir tanpa sengaja). Tombol Masuk/Daftar tetap `type="submit"`.
- Uji: `tools/uji-komponen.mjs` (22 pemeriksaan); `uji-pkl`, `uji-pkl-xls`, `uji-pkl-io` memuat `komponen.js`.

## Optimalisasi pembacaan database Appwrite (tahap uji, sebelum akses guru dan siswa dibuka)
- `js/core.js`: jeda pembacaan penuh login: siswa 3 jam menjadi **24 jam**, staf 8 jam menjadi **12 jam** (hasil, LKPD, modul LKPD, akun, observasi). Di antaranya hanya dokumen yang berubah yang dibaca.
- `js/banksoal.js`: pembacaan penuh bank soal dan sesi: siswa 6 jam menjadi **24 jam**, staf tetap 6 jam.
- `js/pkl.js`: **PKL staf kini bertahap**. Sebelumnya tiap muat membaca seluruh `pkl`, `pkl_catat` (absen dan jurnal harian), dan `pkl_nilai`. Sekarang setelah pembacaan penuh, hanya dokumen berubah; penuh lagi tiap 24 jam. Dokumen lokal yang belum terkirim tidak ditimpa. Siswa tetap hanya membaca miliknya.
- Akibat: dokumen yang dihapus di perangkat lain baru hilang di perangkat ini pada pembacaan penuh berikutnya (siswa 24 jam, staf 12 jam, PKL 24 jam). Akses latihan sudah memakai penanda hapus, jadi tidak terpengaruh.
- Uji: `tools/uji-pkl-bertahap.mjs` (11 pemeriksaan); `tools/uji-baca-bertahap.mjs` dan `tools/uji-akses-latihan.mjs` disesuaikan. Dokumen: `docs-OPTIMASI-APPWRITE.md`.

## Gerbang latihan ditutup rapat dan sapaan dua kata
- `js/ui.js`: sapaan header menampilkan dua kata pertama nama (mis. "Halo, Budi Santoso"); teks setelah koma tetap dibuang.
- `js/banksoal.js`: layar **Atur latihan** sebelumnya bisa terbuka tanpa akses lewat tiga jalur (pintasan Latihan soal di Beranda, pemulihan draf formulir, sisa tampilan setelah akses ditutup). Semuanya kini memeriksa `bsLatBuka()`. `bsPool('latihan')` kosong untuk siswa tanpa akses, jadi salinan bank soal di perangkat tidak lagi dihitung atau ditampilkan.
- **Hapus akses latihan** tidak lagi menghapus dokumen di server: ditandai tutup + `hapus`. Sebelumnya siswa dengan salinan lama tetap melihat akses terbuka sampai pembacaan penuh (paling lama 6 jam), karena pembacaan bertahap tidak mengetahui dokumen yang terhapus.
- Batas yang tetap ada: gerbang ini mengatur alur di aplikasi. Koleksi `banksoal` tetap terbaca semua pengguna login lewat API (kunci jawaban dipisah di `soal_kunci`).
- Uji: `tools/uji-akses-latihan.mjs` (27).

## Koleksi akun tertutup untuk siswa (profil lewat fungsi)
- `functions/akun-admin/src/main.js`: aksi **`profil`**; `js/core.js`: `Cloud.resolve` memakainya (cadangan ke cara lama bila fungsi belum diperbarui).
- `appwrite.json` (`akun`): create hanya admin, read guru dan admin. **Pasang berurutan: fungsi, aplikasi, baru izin** (lihat `docs-AKUN-TERTUTUP.md`).
- Uji: `tools/uji-profil-fungsi.mjs` (8); `tools/uji-hak-akses.mjs` dan baseline `tools/audit-izin.baseline.json` disesuaikan.

## Administrasi Akademik: pembacaan bertahap
- `js/akademik.js`: `akLoad` tidak lagi membaca seluruh koleksi `akademik` (dan `akademik_sdm` untuk admin) tiap halaman dibuka atau dimuat ulang. Setelah pembacaan penuh, berikutnya hanya dokumen yang berubah sejak cap `$updatedAt` server terbaru (mundur 2 detik) yang diambil dan digabung ke salinan di perangkat. Pembacaan penuh diulang tiap 6 jam (mendeteksi dokumen yang dihapus pengguna lain) dan bila pembacaan bertahap gagal. Perubahan lokal yang belum terkirim tidak ditimpa. `akClear` (keluar) menghapus status bertahap.
- Latar belakang: Cek sinkronisasi menunjukkan `akademik` 360 dokumen dalam 10 permintaan (sekitar 73% pembacaan perangkat admin hari itu), karena tiap pemuatan membaca semua 36 dokumen.
- Uji: `tools/uji-akademik-bertahap.mjs` (14 pemeriksaan). Dokumen: `docs-OPTIMASI-APPWRITE.md`.

## Akses latihan dibuka guru dan pembacaan bank soal lebih hemat (CBT tetap mode aman)
- `js/akses-latihan.js` (baru) dan `js/banksoal.js`: siswa hanya bisa memulai **Latihan** bila guru/admin membuka aksesnya (per tingkat X/XI/XII atau semua, jadwal buka/tutup opsional). Tanpa akses, kartu Latihan menampilkan "Latihan belum dibuka oleh guru" dan aksi Mulai latihan ditolak. Ujian tetap lewat sesi (aktif, jadwal, token).
- Kartu **Akses latihan siswa** ada di CBT Online guru (tab Sesi): Buka akses latihan, Tutup/Buka, Hapus.
- Penyimpanan: dokumen `soal_sesi` dengan `payload.jenis='latihan'` (disimpan di `BS.D.lat`, terpisah dari sesi ujian), tanpa perubahan skema Appwrite.
- **Baca Appwrite lebih hemat**: saat Beranda dibuka, siswa hanya membaca `sesi` dan `hasil` miliknya. Koleksi `soal` (seluruh bank soal) baru dibaca bila ada akses: latihan dibuka, ujian terbuka atau terjadwal yang belum dikerjakan, atau pengerjaan yang belum selesai. Staf tetap membaca semuanya.
- `js/cek-sinkron.js`: hitungan soal_sesi menyertakan akses latihan.
- Batas: gerbang latihan berlaku di aplikasi (klien); fungsi server belum memeriksa akses saat latihan dikirim. Uji: `tools/uji-akses-latihan.mjs` (23). Dokumen: `docs-AKSES-LATIHAN.md`.

## Editor lembar Observasi UKK kelas X dan XI
- `js/observasi-editor.js` (baru): guru dan admin mengubah **nama lembar, judul tugas, alokasi waktu, tipe kendaraan, bagian (judul dan urutan), dan aspek (teks, petunjuk, urutan, tambah, hapus)** untuk Observasi X-1 dan XI-1, membuat **lembar baru** (susunan standar 4 bagian A-D atau salinan lembar setingkat) untuk unit buatan sendiri, **mengembalikan lembar bawaan**, dan menghapus lembar buatan (diarsipkan, observasi lama tetap terbaca; ditolak bila masih dipakai unit). Lembar kelas XII (Observasi 1-4) tidak dapat diubah.
- Batas: 1-8 bagian, 3-60 aspek, teks aspek maks. 200 dan petunjuk maks. 300 karakter; nama lembar unik. Draf otomatis di perangkat dan konfirmasi sebelum menutup.
- Pintu masuk: tombol **Kelola lembar** di daftar Observasi UKK (setelah rombel dipilih) dan, di Edit isi unit tab Observasi, **Edit lembar ini** dan **+ Buat lembar baru** (lembar baru otomatis terpilih untuk unit itu).
- Penyimpanan: dokumen `jenis:'obsukk'` (id `OBSUKK-<kode>`, status draft sehingga siswa tidak membacanya) di koleksi `lkpd_modules`, ikut sinkronisasi, antrean offline, dan penyimpanan lokal tanpa perubahan skema Appwrite. `lkRefreshModules` menyaring dokumen ini dari daftar LKPD.
- **ID aspek tetap**: `js/observasi-ukk.js` memakai `obuBangun` yang membaca ID aspek dari `t[3]` (bawaan tetap `u<nomor>`). Nomor tampil selalu berurutan menurut posisi, jadi mengubah urutan atau menghapus aspek tidak menggeser nilai observasi yang sudah tersimpan. Penghitung `nid` tidak memakai ulang ID aspek yang sudah dihapus.
- Uji: `tools/uji-observasi-editor.mjs` (107 pemeriksaan); `tools/uji-ukk-xi1.mjs` tetap lulus. Dokumen: `docs-OBSERVASI-UKK.md`.

## LKPD v2: istilah gerbang masuk diganti prasyarat masuk, maksimal 20 soal
- Semua teks di layar, pesan, cetak, kunci guru, dan dokumen LKPD: "Gerbang masuk" menjadi **Prasyarat masuk** (nama tab, banner, kartu Lembar Kerja terkunci, detail guru, kunci dan pembahasan, pesan galat, panduan Latihan dan Ujian, master LKPD). Pengenal di kode dan data (`m.v2.gate`, tab `gerbang`, `payload.v2.gerbang`, `lk2KkmGerbang`) tidak diganti agar LKPD, hasil siswa, dan sinkronisasi tetap terbaca.
- `js/lkpd-v2-editor.js`: batas soal prasyarat masuk per LKPD dari 10 menjadi **20** (`LKV.MAXG`); minimal tetap 3. Tombol tambah dan duplikat menolak di soal ke-21 dengan pesan "Maksimal 20 soal prasyarat".
- Uji: `tools/uji-lkpd-gerbang.mjs` (49) kini memeriksa penambahan sampai 20 soal dan penolakan soal ke-21; teks uji lain disesuaikan.

## Kelola prasyarat: cetak PDF soal dan kunci, menu disatukan, istilah gerbang diganti prasyarat
- `js/ukk-prasyarat-pdf.js` (baru): **Cetak soal (PDF)** dan **Cetak kunci jawaban (PDF)** untuk prasyarat praktik UKK kelas X dan XI. PDF soal berisi kop sekolah, identitas isi tangan, petunjuk dan KKM, soal bernomor (PG berhuruf, PG kompleks berkotak, PG kategori berkotak Benar/Salah) tanpa kunci. PDF kunci berisi tabel kunci, pembahasan, aturan penilaian, dan KKM, khusus guru. Memakai soal yang sedang diedit (maks. 20 soal, harus lengkap seperti saat Simpan). Dibuka di tab baru; bila pop-up diblokir, diunduh.
- Menu disatukan: tombol **Kelola prasyarat** di kartu unit dan di halaman Kelola unit menggantikan Pratinjau dan Editor yang terpisah. Di dalamnya: saklar aktif, Pratinjau siswa, Cetak soal (PDF), Cetak kunci jawaban (PDF), daftar soal, dan Simpan prasyarat.
- Istilah di layar, pesan, dan dokumen: gerbang diganti **prasyarat** (UKK saja; "Gerbang masuk" LKPD v2 tidak berubah). Nama berkas dan pengenal di kode, kunci penyimpanan, dan `doc.gerbang` dipertahankan agar jawaban siswa, draf, dan data unit tidak hilang.
- Uji: `tools/uji-ukk-prasyarat-pdf.mjs` (29 pemeriksaan, jsPDF diganti perekam), menu baru di `tools/uji-ukk-gerbang-editor.mjs` (114), `tools/uji-ukk-gerbang.mjs` (78). Dokumen: `docs-UKK-GERBANG.md`.

## Editor gerbang praktik UKK kelas X dan XI (maks. 20 soal)
- `js/ukk-gerbang-editor.js` (baru): guru dan admin menyusun sendiri soal gerbang tiap unit UKK kelas X dan XI (bawaan, buatan sendiri, hasil Duplikat): PG (2-5 pilihan), PG kompleks (3-5 pilihan, satu atau lebih kunci), PG kategori (2-8 pernyataan). **Maksimal 20 soal per unit**, minimal 1 bila gerbang aktif. Tambah, edit, naik, turun, duplikat, hapus, kosongkan, muat soal bawaan, kembalikan ke bawaan, saklar Gerbang aktif, Pratinjau memakai draf (dengan kunci dan pembahasan), draf otomatis di perangkat. Tombol Editor gerbang ada di kartu unit dan di kartu Gerbang praktik pada halaman Kelola unit.
- Soal disimpan di dokumen unit (`doc.gerbang = {on, soal, v}`), sehingga ikut sinkronisasi `lkpd_modules` tanpa perubahan skema Appwrite. `ukkStore` kini menolak gerbang di atas 20 soal atau berisi soal tidak sah; `ukkSimpanDoc` mewariskan gerbang saat unit disimpan dari Edit isi (`gerbang:null` = hapus).
- `js/ukk-gerbang.js`: sumber soal berurutan (pratinjau draf, gerbang buatan guru, bawaan `UKK_GERBANG`); rekaman jawaban siswa membawa tanda tangan soal, jadi perubahan teks, pilihan, kunci, atau urutan soal membuat siswa mengerjakan gerbang lagi (perubahan pembahasan tidak). Rekaman lama tanpa tanda tangan tetap berlaku untuk soal bawaan. Tombol Editor gerbang muncul di kartu staf.
- Terdaftar di `index.html` setelah `ukk-gerbang.js`. Uji: `tools/uji-ukk-gerbang-editor.mjs` (109 pemeriksaan, memakai fungsi simpan unit asli dari `ukk-kelola.js`), `tools/uji-ukk-gerbang.mjs` tetap 78. Dokumen: `docs-UKK-GERBANG.md`.

## Gerbang praktik UKK kelas X dan XI
- `js/ukk-gerbang.js` (baru): siswa harus lulus gerbang praktik (5 soal TKA: 3 PG, 1 PG kompleks, 1 PG kategori; KKM max(75, KKM aplikasi); tanpa batas percobaan) sebelum memulai `UKK-X-1` dan `UKK-XI-1`, di mode Latihan dan Ujian. Gerbang bukan komponen nilai UKK.
- Kartu unit menampilkan status gerbang; guru punya tombol Pratinjau gerbang (dengan kunci dan pembahasan, tidak disimpan). Nilai gerbang ikut di rincian hasil (`payload.gb`) dan tampil di Hasil penilaian.
- Terdaftar di `index.html` setelah `ukk-butir.js`. Uji: `tools/uji-ukk-gerbang.mjs`. Dokumen: `docs-UKK-GERBANG.md`. Tanpa perubahan skema Appwrite.

## Unit UKK kelas XI: Pemeriksaan Komponen Sistem CVT
- `js/data.js`: unit `UKK-XI-1` (kelas XI, Honda Beat Pop, 30 menit, 10 butir: lepas cover dan komponen, V-belt, roller, weight set clutch, puli primer, puli sekunder, mangkok kopling, per CVT, pasang kembali, keputusan Layak pakai atau Ganti).
- `js/ukk-aturan.js`: aturan angka butir V-belt, roller, kanvas dan pegas, mangkok kopling, per CVT (batas servis, sama dengan UKK-2).
- `js/observasi-ukk.js`: lembar **Observasi XI-1** (`cvt11`, tingkat XI, 20 aspek: 4+10+3+3); `js/ukk-observasi.js`: berpasangan otomatis dengan UKK-XI-1.
- Tanpa perubahan skema Appwrite. Uji: unit, aturan nilai, dan lembar (`tools/uji-ukk-xi1.mjs`).

## Skema: payload banksoal dan soal_kunci 20000
- `appwrite.json`: atribut `payload` pada `banksoal` dan `soal_kunci` dari 12000 ke 20000. Project Appwrite baru menolak 12000 ("maximum number or size of attributes") karena kolom varchar sebesar itu melampaui batas ukuran baris; ukuran di atas sekitar 16000 disimpan sebagai teks dan lolos. Tidak ada kode yang membatasi 12000, jadi ini hanya melonggarkan.

## Pindah ke project Appwrite Pakar 1501
- `js/config.js`, `appwrite.json`: project `6b08f9a2001e88fb5ac6` (sgp). Alat `tools/pindah-project.mjs <ID>` mengganti ID di tiga berkas. Panduan: `docs-PINDAH-PROJECT.md`. **Jangan push sebelum langkah 1 sampai 6 di panduan selesai**, karena situs langsung memakai project kosong dan login gagal.

## CBT_LEGACY dimatikan
- `js/config.js`: `CBT_LEGACY:false`. Jalur CBT hanya membaca Neon. Di Console Appwrite, variabel fungsi `akun-admin` harus diisi `CBT_LEGACY=0` lalu fungsi dideploy ulang. Hasil ujian lama yang hanya ada di Appwrite tidak tampil lagi.

## Offline dan monitoring (dipasang di atas hemat baca)
- `js/pwa.js`: catatan belum terkirim yang identik (mis. tombol simpan dua kali) dijadikan satu; ID tidak sah ditandai `bad` dan tidak dikirim; peringatan bila penyimpanan perangkat penuh.
- `js/pantau-db.js` (baru): penghitung dokumen dibaca/ditulis/dihapus per koleksi per hari, tampil di Cek sinkronisasi; batas peringatan opsional `DB_BATAS_BACA` di `config.js`; meminta penyimpanan persisten.
- `js/core.js`: `can()` tidak error untuk peran tanpa daftar izin.
- Pembacaan bertahap (`core.js`, `nav.js`, `hasil-izin.js`, `hapus-nilai.js`) dikembalikan ke versi #456 yang sempat tertimpa.

## Hemat kuota baca Appwrite: login, Segarkan, dan izin nilai bertahap
- **Login dan Segarkan** (`Cloud.muatData` di `js/core.js`, `js/nav.js`): setelah pembacaan penuh pertama, hanya dokumen yang berubah ($updatedAt) yang dibaca, digabung ke salinan di perangkat (snapshot `tbsm-snap`, kini memuat penanda `inc`). Guru/admin: akun, nilai, LKPD, modul LKPD, observasi. Siswa: nilai dan LKPD miliknya, modul LKPD. Pembacaan penuh diulang tiap 8 jam (staf) atau 3 jam (siswa), setelah penghapusan di perangkat ini (`tbsm-hapus-ts`), setelah Hapus nilai (`window.TBSM_PENUH`), dan bila pembacaan bertahap gagal. Dokumen terhapus di perangkat lain baru hilang saat pembacaan penuh berikutnya.
- **Izin nilai** (`js/hasil-izin.js`): sebelumnya tiap login staf (10 detik sesudahnya) dan tiap sinkron (maksimal tiap 2 menit) membaca SELURUH koleksi hasil dan uid_map. Kini daftar uid_map disimpan di perangkat (`tbsm-izin`), hasil yang berubah dibaca bertahap, hasil siswa yang baru mendaftarkan login dibaca per siswa, dan pembacaan penuh hanya tiap 3 hari.
- **up.sh**: zip kecil (berkas langsung di akar) kini dipasang di folder repo; zip penuh (berisi folder `tbsm/`) tetap dipasang di folder induk. Sebelumnya zip kecil jatuh ke folder induk sehingga git melihat "tidak ada perubahan".
- Uji: `tools/uji-baca-bertahap.mjs` (25), `tools/uji-izin-bertahap.mjs` (11).

## PKL: Pengaturan, tolak absen di luar zona, foto jurnal, pindai surat perjanjian
- **Tab Pengaturan (Admin)**: absen di luar zona Tolak atau Tandai, foto wajib per item (masuk, pulang, izin, sakit, jurnal), dan tampilan daftar tempat PKL untuk siswa (bawaan: hanya sebelum ditempatkan). Disimpan sebagai dokumen `setelan` di koleksi `pkl`; tanpa perubahan skema.
- **Absen masuk/pulang ditolak di luar zona tempat PKL** (bawaan). Lokasi dibaca ulang bila usang; GPS tidak terbaca atau akurasi di atas 500 m ditolak; tempat tanpa koordinat tetap diterima dan diberi peringatan di daftar tempat.
- **Jurnal**: kolom Foto kegiatan (wajib menurut Pengaturan), unggah ke Drive, miniatur di daftar jurnal.
- **Surat perjanjian**: Pindai dengan kamera, jadi PDF, diunggah ke Drive, hanya dibuka guru/admin. **Deploy ulang fungsi `foto-drive`** (aksi `upload kind:'pks'` dan `getpks`).
- Pemindai surat memakai kamera langsung (bingkai pemandu, lampu, deretan halaman, mode Dokumen/Warna) dengan cadangan kamera perangkat dan galeri bila kamera tidak terdeteksi atau izin ditolak.
- Uji: `tools/uji-pkl.mjs` 191 lulus (zona, akurasi, pengaturan, foto jurnal, surat, fungsi). Dokumen: `docs-PKL.md`.

## PKL: Excel dan PDF di semua tab
- Tempat PKL: tombol **Impor Excel**, **Template**, **Ekspor Excel**, **Cetak PDF** (`js/pkl-xls.js`, baru).
- Penempatan, Monitoring, Nilai, Kelengkapan: ekspor, template, impor (dengan pratinjau dan alasan penolakan per baris), dan cetak PDF (`js/pkl-io.js`, `js/pkl-pdf.js`, baru). Penempatan menjaga kuota dan satu penempatan aktif per siswa; template Nilai dan Kelengkapan sudah berisi siswa dan kondisi saat ini.
- Absensi (daftar hadir harian per tanggal), Jurnal (semua yang tampil, PDF banyak siswa), dan Rekap (sesuai saringan): ekspor Excel dan cetak PDF. Absensi dan Jurnal sengaja tanpa impor karena dibuat siswa dengan bukti selfie/GPS.
- Ekspor dan PDF mengikuti saringan tab. Kepala Sekolah hanya ekspor dan cetak. PDF jurnal per siswa (Lampiran 2) dipecah per halaman agar bisa dipakai banyak siswa; hasilnya sama.
- Tidak ada perubahan skema Appwrite. Uji baru: `tools/uji-pkl-xls.mjs`, `tools/uji-pkl-io.mjs`.

## Layar muat
- Layar sebelum login kini berisi logo sekolah, penanda memuat, dan tombol Muat ulang bila lebih dari 12 detik.

## Menu sistematis dan SEO
- `js/menu-peta.js`: satu sumber susunan menu untuk laci, breadcrumb, dan judul. LKPD dan UKK dipisah; Observasi UKK masuk UKK; ujian dan nilai dipisah; Absensi masuk Pembelajaran; Cari menu.
- `js/rute.js`: alamat dan judul tab per menu.
- Perbaikan: gambar pertama mendahului modul yang belum dimuat (`boot()` kini setelah semua skrip); baris Tampilan tidak terhitung di jumlah kelompok.
- SEO: deskripsi, canonical, Open Graph, data terstruktur, konten awal, `tentang.html`, `sitemap.xml`. Lihat `docs-MENU-SEO.md`.

## Breadcrumb Beranda | Menu | Menu
- `js/breadcrumb.js` (baru) dan gaya `.bc` di `css/app.css`: jejak halaman di atas judul tiap menu, mis. *Beranda | Ujian dan nilai | Bank soal*, *Beranda | Administrasi Akademik | Guru*, *Beranda | Praktik Kerja Lapangan | Tempat PKL*.
- Memakai label kelompok dan nama menu yang sudah ada (judul-menu.js, akademik.js, pkl.js), jadi tidak ada daftar menu baru. *Beranda* bisa diketuk (kembali ke beranda, tetap meminta konfirmasi bila ada hasil yang belum disimpan). Bila nama kelompok dan menu sama (mis. Alumni dan Tracer), kelompok dilewati.

## Absensi per rombel (bukan tingkat kelas)
- Pilihan kelas pada Absensi dan Rekap diganti **rombel** dari Administrasi Akademik (rombel aktif tahun ajaran aktif; anggota dari daftar anggota rombel). Siswa tanpa rombel masuk pilihan *Belum punya rombel*; tanpa rombel sama sekali, pilihan jatuh ke Kelas X/XI/XII. Scan menolak siswa yang bukan anggota rombel terpilih dan menyebut rombelnya.
- Penyimpanan: `payload.rb` dan `payload.rn` memuat rombel, `kelas` berisi tingkat, nama rombel ikut di `mapel`; id dokumen memakai hash rombel. Tidak ada perubahan skema. `tools/uji-absensi.mjs` ditulis ulang (49 uji).

## Absensi kehadiran dan praktik lewat barcode
- **Siswa**: menu *Barcode saya* dan kartu di beranda siswa menampilkan kartu QR pribadi (nama, kelas, NIS) yang bisa disimpan sebagai gambar.
- **Guru/admin**: menu *Absensi* (kelas, tanggal, jenis Kehadiran atau Praktik). Scan kamera, scan dari galeri (beberapa gambar, beberapa barcode per gambar), status Hadir/Sakit/Izin/Alpa per siswa, ikon barcode di tiap siswa untuk keterangan, tombol Alpa untuk sisa siswa, dan rekap bulanan dengan ekspor Excel. Admin juga mendapat ikon barcode di daftar Akun.
- Penyimpanan di koleksi `observasi` dengan `tipe='absen'` (satu dokumen per guru, kelas, tanggal, jenis): tidak ada koleksi atau atribut Appwrite baru; sinkron dan antrean offline ikut yang ada. Observasi guru/LKPD/UKK tidak menampilkan sesi absensi.
- `js/qr.js` (baru): pembuat QR tanpa pustaka luar; diuji dengan pembaca QR untuk semua versi 1-20. `js/absensi.js` (baru). Uji baru `tools/uji-absensi.mjs`. Dokumen: `docs-ABSENSI.md`.
- Pemindai memakai `BarcodeDetector` peramban (Chrome); di Safari iPhone dipakai jsQR cadangan (`js/vendor/jsqr.js`, dimuat saat Scan; pasang dengan `sh tools/pasang-jsqr.sh`). Tanpa itu guru memakai tombol status manual.

## PKL: Kunjungan menjadi Monitoring
- Nama tab, judul, tombol, ringkasan, dan nama lembar Excel diganti. Kunci data tetap `kunjungan`, jadi data dan Appwrite tidak berubah. Pilihan cara "Kunjungan langsung" dipertahankan.

## Perbaikan label tertinggal di bawah judul
- Label sekolah atau peran dari judul lama (mis. MEDINA di Alumni, Admin di Hapus nilai) tidak lagi muncul sendirian.

## Pusat pengaturan tampilan
- `js/tampilan.js` (bawaan dan panel menu Tampilan) dan `css/tampilan.css` (gaya). Pilihan pengguna tersimpan per perangkat.
- Judul menu tidak lagi muncul untuk menu yang tidak tersedia bagi peran aktif.

## Judul gaya Akademik di semua menu
- `js/judul-menu.js` (baru): label kelompok, nama menu, pil tahun ajaran dan sekolah; judul lama yang kembar disembunyikan.

## PKL: judul dan menu gaya Administrasi Akademik
- Judul: ikon, label PKL, nama tab; pil tahun ajaran dan semester, sekolah, kelas XII.
- Menu: satu baris tab berikon yang bisa digeser, berurutan sesuai tahap.

## Perbaikan header ringkas
- Header tidak mengecil di halaman pendek (syarat panjang gulir 300 px dibuang; tinggi diganti margin bawah).

## Header ringkas dan PKL lebih padat
- Sapaan tidak lagi diakhiri koma dari nama bergelar.
- Header mengecil saat halaman digulir (basmalah, logo, nama) dan kembali penuh di posisi paling atas.
- Kartu judul PKL dan enam kartu ringkasan dipadatkan; label "Tempat" menjadi "Perlu dikunjungi".

## PKL: menu di atas, jadwal per sekolah, basmalah artistik
- Basmalah selebar bar atas, rata tengah, kaligrafi emas (Aref Ruqaa) dengan ornamen kiri-kanan.
- Menu PKL guru/admin pindah ke atas, dikelompokkan Persiapan, Pelaksanaan, Penilaian; ringkasan angka pindah ke bawah.
- Peserta PKL kelas XII: Darul Fatwa semester 6, Medina semester 5 (judul PKL dan PDF nilai). Pilihan siswa hanya kelas XII atau yang sudah ditempatkan.

## Lembar pilihan untuk semua dropdown
- `js/bank-pilihan.js` sekarang berlaku untuk semua `<select>` di aplikasi (sebelumnya hanya daftar filter Bank soal dan Atur latihan siswa), sehingga dialog bawaan Android yang hurufnya besar diganti lembar pilihan bertema. Huruf pilihan 14px seperti menu samping (`css/banksoal.css`).
- Fitur baru lembar pilihan: judul eksplisit (`data-judul`), keterangan kecil per pilihan (`option[data-ket]`, dipakai untuk nama lengkap jurusan), pilihan kosong tampil redup, dan kotak Cari otomatis untuk 8 pilihan atau lebih (`data-cari` memaksa, `data-tanpa-cari` menyembunyikan).
- Dikecualikan: select di dalam tabel (cetak dan UKK), `select multiple`, `select size`, dan select ber-atribut `data-native`. Nilai tetap ditulis ke select aslinya dengan peristiwa input dan change, jadi logika halaman tidak berubah.
- Uji baru: `tools/uji-pilihan.mjs`.

## Alumni: jurusan per sekolah
- Daftar jurusan di form Alumni mengikuti sekolah: Darul Fatwa = TSM, TKJ; Medina = TSM, TKR, TKJ, OTKP (admin lintas sekolah melihat keempatnya). Kode tetap disimpan di kolom `prodi`. Kolom Jurusan berupa pilihan (select), bukan daftar saran, karena daftar saran tidak tampil di sebagian Chrome Android.
- Daftar Alumni punya filter Jurusan (ikut sekolah) di samping tahun dan status; ekspor Excel mengikuti filter itu. Template impor memuat petunjuk kolom Jurusan.
- Semua dropdown modul Alumni (form: Jurusan, Status alumni, Status tautan atasan, pertanyaan tracer berpilihan banyak; daftar dan dasbor: filter Jurusan, Tahun, Status) lewat satu fungsi `alSel` dan registri `AL_PIL` di `js/alumni.js`, dan lembar pilihannya digambar `bank-pilihan.js`. Pilihan tunggal dengan 4 opsi atau lebih menjadi dropdown (`AL_AMBANG_DROPDOWN`); ya/tidak dan skala 1-4 tetap radio. Label isian memakai gaya `label.f`, teks pertanyaan sedikit dikecilkan (`.al-q`).
- Impor Excel menerima nama lengkap jurusan selain kodenya. Alumni baru tidak lagi diisi TSM otomatis di Darul Fatwa.

## Modul Alumni dan Tracer
- `js/alumni.js` (baru, dimuat sebelum `menu-dasbor.js`): menu Alumni dan Tracer untuk admin, guru, dan Kepala Sekolah (hanya lihat). Data alumni, form tracer empat langkah meniru Tracer Vokasi, dasbor (status, kesesuaian, 15 aspek, belum mengisi + WhatsApp), impor/ekspor Excel, template.
- **Appwrite**: koleksi baru `alumni` di `appwrite.json` (baca/buat/ubah label guru dan admin, hapus admin). Jalankan `appwrite push collections` atau `node tools/setup-appwrite.mjs` sebelum memakai menu. Tidak ada perubahan fungsi server, Neon, atau koleksi lain.
- `js/menu-dasbor.js`: kelompok menu "Alumni dan Tracer". Tidak terhubung ke portal resmi; pengisian resmi tetap oleh alumni di portal.
- Uji baru `tools/uji-alumni.mjs` (51). Uji lain tidak berubah (`uji-lkpd-banner` 3 gagal dan `uji-lkpd-struktur` 1 gagal sudah ada sebelum perubahan ini). Dokumen: `docs-ALUMNI.md`.

## Edit LKPD v2 mengikuti form siswa
- `js/lkpd-v2-struktur.js` (baru, dimuat setelah `lkpd-v2-editor.js`): urutan tab editor LKPD v2 mengikuti form siswa (Info; Materi: Tujuan & teori, Rencana pertemuan, Gerbang masuk, Alat & K3; Lembar Kerja: Langkah, Tabel data, Pemeriksaan, Syarat kirim; Evaluasi; Penilaian). Soal gerbang masuk pindah dari tab Soal ke tab Gerbang masuk.
- **Rencana pertemuan** bisa diedit: judul, JP, menit, target praktik, kegiatan tiap pertemuan, kartu Lembar Kerja (judul, pisah per kegiatan), latihan soal, nama kegiatan, serta kegiatan, menit, dan saksi guru tiap langkah. Total JP dan alokasi waktu mengikuti pertemuan.
- **Tabel data**: judul, kegiatan, baris, desimal, catatan, nama kolom, tambah dari dua contoh, hapus. **Pemeriksaan**: kegiatan dan sumber hasil otomatis dari tabel. **K3**: kelompok dan butir APD berparaf. **Syarat kirim**: ringkasan, isian wajib, dan foto wajib.
- Tanpa perubahan, hasil simpan identik dengan modul asli (5 modul v2). Jumlah dan urutan langkah, butir K3, dan komponen tetap dikunci. Tidak ada perubahan server, Appwrite, atau Neon; `CBT_DB:'neon'` di `js/config.js` tidak disentuh; modul dipasang di atas kode LKPD baru (`LKPD-DDO-ALT-02` dan seterusnya).
- Uji baru `tools/uji-lkpd-struktur.mjs` (125; modul bertabel memakai salinan ALT-02 + `fixtur-tabel-x06.js`). Uji lain, `periksa`, dan `audit-izin` tidak berubah. Dokumen: `docs-LKPD-STRUKTUR.md`.

## Pembersihan: modul banner lama dan berkas sisa dibuang
- `js/lkpd-v2-banner.js` (banner gradien lama) dihapus bersama `tools/uji-lkpd-banner.mjs`: modul itu tidak lagi dimuat `index.html` dan tidak dirujuk berkas lain sejak kartu Kegiatan memakai kepala akordeon (`lk2-ph`, `lk2Bn`), sehingga polanya tidak pernah cocok dan ujinya gagal 3 butir sejak lama. Tampilan aplikasi tidak berubah.
- `js/lkpd-v2-x07.js` (sisa penggantian nama X-07 menjadi X-06, tidak dimuat) ikut dihapus. `up.sh` menghapus ketiga berkas ini setelah zip dipasang (zip tidak bisa menghapus).
- Seluruh uji (`periksa`, 32 skrip uji, `audit-izin`) kini lulus tanpa kegagalan.

## Administrasi Akademik: tabel Peta LKPD per prodi, CP, dan kelas
- `js/akademik.js`: tab Peta LKPD punya tampilan **Tabel** (bawaan) dan **Kartu**. Tabel 1: Rekap Prodi, CP, dan Kelas (jumlah LKPD · JP per CP untuk Kelas X, XI, XII, jumlah per prodi dan jumlah semua). Tabel 2: Daftar LKPD berkode (kode, kelas, semester, judul, TP, JP, status, kode lama). Filter dan pencarian berlaku untuk keduanya. Catatan usang "ID modul tidak diubah" diperbarui.
- Unduh Excel analisis: lembar baru **Rekap Prodi-CP-Kelas**. `css/app.css`: gaya `.akd-tbl` (gulir mendatar di HP, kolom kode tetap).
- Uji: `uji-akademik` 159 lulus (butir tabel dan Excel ditambah).

## LKPD: kode berbasis prodi dan CP (tanpa tingkat), kode lama tetap terbaca
- Kode baru `LKPD-<PRODI>-<CP>-<NN>` (mis. `LKPD-DDO-ALT-02`, `LKPD-TSM-PMT-03`); `DDO` = dasar bersama semua prodi otomotif, `TSM`, `TKR` disiapkan. Tingkat (X, XI, XII) tidak lagi ada di kode, hanya isian kelas, sehingga LKPD bisa naik atau turun tingkat tanpa mengubah kode. Rincian: `docs-LKPD-KODE.md`.
- `tools/matriks-lkpd.py`: menurunkan kode baru (`k`), kode lama (`ka`), `pr`, `cp`, dan blok `AKD_LKPD_PRODI`, `AKD_LKPD_CP`, `AKD_LKPD_ALIAS` (54 kode); nomor stabil; mode `--migrasi` mengonversi blok yang ada tanpa xlsx. `js/akademik-data.js`: Peta LKPD 54 baris berkode baru, padanan modul ikut.
- `js/lkpd-kode.js` (baru): `lkKodeBaru`, `lkKodeLama`, `lkKodeSama`, `lkKodeParse`, `lkKodeBerikut`, dan `lkKodeNormalisasi` (hasil, bukti, modul terkelola berkode lama dibaca sebagai kode baru di memori, dijalankan di `lkRefreshModules`).
- Lima modul LKPD v2 memakai id baru dengan `alias` kode lama, `prodi`, dan `cp` (X-06 menjadi DDO-ALT-02, X-12 menjadi DDO-ELK-01, X-18 menjadi DDO-KOM-03, XI-17 menjadi TSM-PMT-02, XI-18 menjadi TSM-PMT-03).
- Peta LKPD (Administrasi Akademik): dikelompokkan Prodi lalu CP (bawaan) atau Kelas saja; kartu memuat pill kelas dan kode lama; pencarian menerima kode lama; Excel menambah kolom Kode lama, Prodi, CP (singkatan).
- Editor LKPD guru, tab Info: pilihan Prodi dan CP, ID LKPD baru terisi otomatis dengan nomor berikutnya.
- Uji: `tools/uji-lkpd-kode.mjs` (baru, 40); `uji-akademik` disesuaikan (150); uji lain memakai kode baru dan tetap lulus.

## Link SEB: alamat tidak diubah di dalam SEB
- `js/nav.js`: `?go=cbt` tidak lagi dihapus dari alamat lewat `history.replaceState` bila dibuka di Safe Exam Browser (objek `SafeExamBrowser` atau UserAgent `SEB/`, `SEB_iOS`). Sebelumnya alamat yang dikirim ke server (`sebUrl`) menjadi `?s=medina&sesi=...` tanpa `go`, berbeda dari `startURL` di file .seb, sehingga hash Config Key bisa tidak cocok bila SEB menghitungnya dari alamat awal. Di luar SEB perilaku tetap (parameter `go` dihapus).
- Uji: `periksa`, `uji-cbt` 160, `audit-izin` tanpa temuan baru.

## CBT: jalur panas ke Neon (Postgres), opsional dan bisa dikembalikan
- `functions/cbt/src/neon.js` (baru), `functions/cbt/src/main.js`: lapisan dokumen memilih Neon untuk `soal_run`, `soal_hasil`, `soal_kunci` bila variabel fungsi `CBT_DB=neon` dan `NEON_URL` terisi; selain itu tetap Appwrite. Dokumen lama di Appwrite tetap terbaca dan terubah selama `CBT_LEGACY` bukan `0`. Kolom `sekolah` dan `prodi` (variabel `PRODI`, bawaan `tsm`) ikut disimpan.
- Aksi baru: `dok` (get, list, create, update, delete untuk klien; siswa hanya baca miliknya, `soal_kunci` hanya guru/admin), `dbUji` (admin: uji sambungan, `siapkan:true` membuat tabel), `dbSalin` (admin: salin data lama Appwrite ke Neon, berhenti di batas waktu dan melaporkan `sisa`). Terdaftar di `CBT_AKSI`.
- `js/neon-db.js` (baru, dimuat setelah core.js): `Cloud.db` dan `Cloud.list` untuk tiga koleksi itu lewat fungsi bila `CBT_DB:'neon'` dan `CBT_AMAN:true`; kode `404` dan `409` dipertahankan. `js/neon-admin.js` (baru): kartu admin di CBT Online (Uji sambungan, Siapkan tabel, Salin data lama). `js/config.js`: `CBT_DB:'appwrite'` (bawaan) dan `CBT_LEGACY:true`.
- `tools/gabung-cbt.mjs` menyalin `neon.js` ke `akun-admin`; `package.json` kedua fungsi menambah `pg` (dimuat hanya di mode Neon). `neon-schema.sql` dan `docs-NEON.md` baru.
- Uji: `tools/uji-neon.mjs` (51), `tools/uji-neon-klien.mjs` (18), `uji-cbt` 160 tetap lulus; `periksa` dan `audit-izin` tanpa temuan baru.

## CBT: jeda simpan jawaban lebih jarang dan bisa diatur (hemat kuota Appwrite gratis)
- `js/cbt.js`, `js/ujian-server.js`, `js/config.js`: simpan berkala 60 detik menjadi **90 detik** (`CBT_DENYUT`, dijepit 30 sampai 120 detik), simpan setelah jawaban berubah 10 sampai 14 detik menjadi **30 sampai 34 detik** (`CBT_SIMPAN`, dijepit 10 sampai 60 detik). Dikunci pengawas tetap 8 detik. Simpan saat aplikasi disembunyikan, online kembali, pindah soal tertentu, dan Selesai tidak berubah.
- Perkiraan: tulis database dan eksekusi fungsi per siswa per ujian turun sekitar separuh. Jawaban terakhir yang belum terkirim tetap ada di perangkat. Batas "tidak aktif" Pantau 2,5 menit tetap di atas 90 detik.
- Uji: `uji-cbt` 160, `periksa`, `audit-izin` tanpa temuan baru.

## CBT Online: ID sesi tampil dan bisa disalin
- `js/banksoal.js`: kartu sesi (guru/admin) menampilkan ID sesi dan tombol **Salin ID**, dipakai untuk `tools/buat-seb.mjs --sesi=ID`. Tidak ada perubahan server.

## SEB: link langsung ke sesi ujian
- `tools/buat-seb.mjs`: opsi baru `--sekolah`, `--go=cbt`, `--sesi=ID`. startURL memuat `?s=..&go=cbt&sesi=ID`; quitURL ikut membawa `?s=`.
- `js/nav.js`: membaca `?sesi=ID` (divalidasi), `navSesiId()`. `js/banksoal.js`: sesi tujuan tampil paling atas dengan tanda di CBT Online. Ujian tidak dimulai otomatis.
- Server tidak berubah: Config Key dihitung atas alamat lengkap yang dikirim SEB. Per-sesi = Config Key sendiri, gabungkan di `SEB_CONFIG_KEYS`.
- `docs-SEB.md`: bagian "Link SEB langsung ke sesi ujian". Uji: `uji-seb-keluar`, `uji-cbt` (160) lulus.

## LKPD v2: modul baru LKPD-X-18 (Membongkar, Memeriksa, dan Memasang Komponen sesuai Manual Servis)
- `js/lkpd-v2-x18.js` (baru, hanya data, Draft, tidak aktif): Kelas X Genap, TP X.6.4, job sheet praktik, **36 JP = 9 pertemuan x 4 JP (180 menit)** sesuai matriks ringkas jam revisi; unit SKKNI 034, 049 (L3), 051 (L3), 052 (L3) sebagai usulan yang perlu diverifikasi.
- Susunan: Pertemuan 1 (pemantik, materi, gerbang, APD, cek alat) dan Pertemuan 9 (penilaian kinerja, refleksi, remedial atau pengayaan) tanpa kegiatan; Pertemuan 2 sampai 8 = Kegiatan 1 sampai 7, satu kartu per pertemuan (tidak disatukan): 1 manual servis dan cover body, 2 pengencangan sesuai torsi dan urutan, 3 kepala silinder, 4 silinder, piston, dan ring, 5 generator section, 6 kopling dan transmisi (bak transmisi tidak dibuka; poros dan gigi tetap di LKPD-XI-17), 7 uji fungsi dan laporan servis. Tiap kegiatan menutup siklus bongkar, periksa, pasang sehingga engine utuh di akhir pertemuan.
- 42 langkah (waktu per kegiatan 100 sampai 135 menit, semua kurang dari 180), 12 komponen Pemeriksaan dan bukti, 12 soal latihan isian (torsi, kerataan, rasio kompresi, volume langkah, celah piston dan ring, hambatan stator, daya, plat kopling, persen waktu), gerbang 5 soal (3 PG, 1 PG kompleks, 1 PG kategori), 10 butir K3, 6 analisis, rubrik 6 aspek berbobot 100 dengan K3 sebagai aspek penghenti. Tanpa tabel F (`tabel:[]`).
- Angka spesifikasi (torsi, batas kerataan, celah, hambatan, tebal plat, oli) dikosongkan untuk diisi guru dari manual servis; angka pada soal hanya contoh hitung.
- `js/akademik-data.js` dan `tools/matriks-lkpd.py`: status Peta LKPD X-18 (dan X-12) menjadi Draft (V2). `index.html` dan `service-worker.js` memuat modul baru.
- Uji: `tools/uji-lkpd-x18.mjs` (baru, 48 lulus); xi18 100, x12 23, v2 280, master 39, format 69, semua 83, gerbang 47, akademik 149 lulus; `periksa` dan `audit-izin` tanpa temuan baru.

## LKPD v2: tombol Kunci kegiatan sesuai jumlah kegiatan
- `js/lkpd-kunci.js`: `lkkIsLockable` tidak lagi membatasi ke pertemuan tengah (`n>1 && n<total`). Setiap kegiatan yang kartunya tampil punya satu tombol kunci. Pada LKPD-XI-17 dan XI-18 (3 pertemuan) tombolnya kini **Kunci Kegiatan 1, 2, 3, 4** (sebelumnya hanya Kegiatan 2 dan 3). Pada modul 5 pertemuan (X-06) tidak berubah: pertemuan awal dan akhir tanpa kegiatan tetap tidak punya kunci. Pilihan "Sampai Kegiatan N" di Pengaturan guru ikut menampilkan semua kegiatan.
- Isian yang ikut terkunci per kegiatan tetap sama (langkah, pemeriksaan, soal latihan, waktu aktual, analisis); gerbang, K3, dan refleksi tetap bebas. Analisis XI-18 ikut Kegiatan 4 karena berada di pertemuan 3.
- Uji: `uji-lkpd-v2` 280 (ditambah 3 butir kunci XI-18), lainnya tetap lulus.

## LKPD: ceklis "Sudah terisi" pada Pemeriksaan dan bukti dihapus
- `js/lkpd.js`: kolom **Terisi** (kartu "Sudah terisi" di HP) pada tabel Hasil pemeriksaan dihapus. `lkRowOk` kini menganggap komponen terisi bila **Hasil aktual berisi dan Status dipilih** (bukan "Belum diperiksa"), sama dengan aturan LKPD v2 (`lk2Simpan` sudah menurunkan `row<i>` dari dua isian itu). Penghitung Periksa, syarat kirim, dan Analisis memakai aturan yang sama; draf lama yang hanya diceklis tanpa Status dihitung belum terisi.
- `js/lkpd-analisis.js`: keterangan "Terisi lengkap (centang dan hasil aktual)" menjadi "(hasil aktual dan status)".
- Uji: xi18 100, v2 277, master 39, format 69, semua 83, cetak 52, gerbang 47, foto 68, akademik 149, pandu-v2 45, pewaktu 40 lulus.

## LKPD v2: tabel F dihapus, hanya Pemeriksaan dan bukti yang dipakai (X-06, XI-17, XI-18)
- Tabel F1-F3 (kolom 1, 2, 3, Rata-rata, Standar, Status) dihapus dari LKPD-X-06, LKPD-XI-17, dan LKPD-XI-18 (`tabel:[]`, `cekAuto` dibuang). Hasil aktual, standar, status, dan foto kini hanya diisi di kartu **Pemeriksaan dan bukti** (Hasil aktual diisi manual, tidak lagi otomatis dari tabel).
- `js/lkpd-v2.js`: `lk2TabelPct` mengembalikan `null` bila modul tanpa tabel; nilai praktik (verifikasi dan skor) memakai Pemeriksaan saja tanpa dibagi dua dengan tabel; chip "Tabel %", catatan "Tabel n%" di Penilaian guru, dan blok "Data hasil pengukuran" di Detail tidak tampil. `v2.tabel` di data kiriman menjadi `null`. Mesin tabel tetap ada untuk modul lain yang memakai tabel.
- `js/lkpd-master.js`: butir "Tabel data" kini berbunyi "bila ada" (modul boleh tanpa tabel; tabel yang ada tetap harus punya kolom dan baris).
- Teks langkah, hint pemeriksaan, analisis (pertanyaan tentang 3 kali ukur diganti), rubrik Hasil kerja dan Prosedur, indikator, dan panduan observasi tidak lagi menyebut tabel F atau pengukuran 3 kali. Materi dan soal gerbang tentang koreksi nol alat tidak diubah.
- Uji: `tools/fixtur-tabel-x06.js` menyimpan tabel F X-06 lama khusus untuk uji mesin tabel (`uji-lkpd-v2`, `uji-lkpd-format`); `uji-lkpd-xi18` memeriksa tidak ada sisa rujukan tabel F. Lulus: xi18 100, v2 277, master 39, format 69, semua 83, akademik 149. `uji-lkpd-banner` gagal 3 butir sejak sebelum perubahan ini.

## Matriks ringkas jam revisi dipasang: LKPD-X-07 menjadi LKPD-X-06, XI-17 dan XI-18 menjadi 3 x 6 JP, Peta LKPD 54 LKPD
- **Kode modul Alat Ukur: LKPD-X-07 menjadi LKPD-X-06** (sesuai penomoran matriks ringkas; X-07 di matriks adalah Alat Diagnosis Dasar, 12 JP, belum ada modul). Berkas `js/lkpd-v2-x07.js` menjadi `js/lkpd-v2-x06.js`; master V2 (`LKMS.ID`), `LK.module`, padanan Peta LKPD, nama PDF (`LKPD X-06 ...`), dokumen, dan semua uji ikut diganti. Entri CHANGELOG di bawah ini yang menyebut X-07 adalah riwayat dan tidak diubah. Catatan: draf, pengumpulan, dan kunci yang sudah tersimpan dengan id lama `LKPD-X-07` tidak otomatis pindah; modul masih Draft, jadi sebaiknya belum ada data siswa.
- **Peta LKPD**: `tools/matriks-lkpd.py` ditulis ulang untuk membaca `Matriks_LKPD_TSM_Kelas_X-XII_ringkas_jam_revisi.xlsx` (sheet Ringkasan, Matriks Ringkas); `AKD_LKPD_MATRIKS` kini 54 LKPD (X 19, XI 23, XII 12), JP per kelas 432, 648, 352. Status aplikasi: X-06 Draft (master V2), XI-17 dan XI-18 Draft (V2). Padanan XI-17 dan XI-18 menjadi `tepat`.
- **JP per pertemuan**: Kelas X 4 JP, Kelas XI 6 JP, Kelas XII 6 JP. Kelas X disesuaikan ke kelipatan 4 JP (10 LKPD berubah 2 JP: X-01 16, X-04 32, X-05 28, X-06 20, X-08 32, X-09 16, X-10 28, X-13 20, X-14 16, X-19 32; total semester tetap 216). Sisa hanya LKPD-XII-10 (22 JP = 3 x 6 + 4).
- **LKPD-XI-17 dan XI-18**: 6 pertemuan x 3 JP diganti 3 pertemuan x 6 JP (270 menit); Pertemuan 2 memuat Kegiatan 2 dan 3 sebagai dua kartu. Karena hanya 3 pertemuan, hanya Pertemuan 2 yang dapat dikunci siswa.
- `js/lkpd-master.js`: butir "awal dan akhir tanpa kegiatan" tidak berlaku untuk modul 3 pertemuan. `js/lkpd-v2.js`: kalimat penilaian guru menyebut rentang pertemuan praktik dari data (`lk2PertPraktik`).
- Uji: `uji-akademik` 149, `uji-lkpd-xi18` 102, `uji-lkpd-v2` 274, `uji-lkpd-master` 39, `uji-lkpd-semua` 83 lulus. `uji-lkpd-banner` gagal sejak sebelum perubahan ini (3 pemeriksaan). Tidak ada perubahan Appwrite.

## LKPD v2: modul LKPD-XI-17 (Transmisi Manual) dan LKPD-XI-18 (Transmisi Otomatis/CVT), Draft, mengikuti matriks ringkas
- Mengikuti `Matriks_LKPD_TSM_Kelas_X-XII_ringkas.xlsx`: LKPD-XI-18 lama (Transmisi termasuk CVT, 36 JP) dipecah menjadi **LKPD-XI-17 Transmisi Manual** (unit SKKNI 051, level 3) dan **LKPD-XI-18 Transmisi Otomatis (CVT)** (unit 027), masing-masing 18 JP, TP XI.3.2, Kelas XI Genap. Pembagian 18 + 18 JP adalah usulan matriks. Berkas data baru `js/lkpd-v2-xi17.js` dan `js/lkpd-v2-xi18.js` (modul XI-18 sebelumnya digabung, kini hanya CVT).
- Tiap modul: 6 pertemuan x 3 JP (135 menit); pertemuan 1 (materi, gerbang masuk, APD) dan 6 (penilaian, refleksi) tanpa praktik; Kegiatan 1 sampai 4 masing-masing satu pertemuan dan satu kartu. XI-17: pembongkaran dan gigi, garpu pemilih dan bearing, keolengan poros (dial gauge), perakitan dan uji fungsi. XI-18: V-belt, puli primer dan roller, puli sekunder dan kopling sentrifugal (SST), perakitan dan uji fungsi.
- Isi tiap modul: gerbang masuk 5 soal (3 PG, 1 PG kompleks, 1 PG kategori), 6 soal latihan isian berkunci, tabel pengukuran 3 kali, K3 10 butir (4 APD), rubrik 6 aspek berbobot 100 (K3 penghenti), 8 indikator.
- Angka spesifikasi (standar, batas pakai, torsi, jenis dan jumlah oli) sengaja kosong: guru mengisinya dari manual servis. Padanan SKKNI hanya usulan dan perlu diverifikasi.
- `js/akademik-data.js`: padanan modul XI-17 dan XI-18 ke baris matriks lama XI-18 ditandai `sebagian`. Peta LKPD di aplikasi masih memakai matriks revisi2 (62 LKPD); penomoran matriks ringkas (54 LKPD) belum dipasang ke aplikasi. `index.html` dan `service-worker.js` dirilis ulang. Tidak ada perubahan Appwrite.
- Uji: `tools/uji-lkpd-xi18.mjs` (kini memeriksa XI-17 dan XI-18: 14 butir master, hitungan kunci, menit langkah, rubrik); `tools/uji-lkpd-semua.mjs` memeriksa cetak dan kunci untuk tiga modul v2.

## LKPD v2: ukuran huruf judul LKPD, Foto tambahan, dan Pembahasan latihan disamakan
- Judul LKPD (mis. "Penggunaan dan Perawatan Alat Ukur ..."), **Foto tambahan**, dan **Pembahasan latihan** kini 17 px, sama dengan judul banner (`.lk-h2s` di `css/app.css`). Tidak ada perubahan Appwrite.

## Perbaikan: kartu Kunci pertemuan kembali paling bawah (di bawah Pembahasan latihan)
- Pada mode Latihan, kartu Pembahasan latihan sempat tampil di bawah kartu Kunci pertemuan dan progres, dengan ruang kosong di antaranya. Kini Pembahasan disisipkan sebelum kartu Kunci (`js/lkpd-mode.js`), jadi kartu Kunci pertemuan dan progres menjadi kartu paling bawah dan ruang kosong hilang. Uji `uji-pandu-v2` 45 (1 baru). Tidak ada perubahan Appwrite.

## LKPD v2: Alat dan bahan lipat, kartu kegiatan seragam, kunci di kartu bawah dengan ikon gembok, overlay disesuaikan
- **Alat dan bahan** kini banner lipat (tertutup bawaan) seperti bagian Materi lainnya.
- **Kartu Kegiatan** memakai gaya banner Identitas praktik: judul 17 px (sebelumnya besar), latar gradasi dan garis hijau di kiri; isi kartu diberi bantalan sendiri (`.card.lk2-p` di `css/app.css`).
- **Kunci pertemuan dan progres dipindah ke kartu paling bawah** (banner lipat, `lk2BawahKartu`), tidak lagi di dalam bilah tombol bawah, sehingga bilah hanya berisi Simpan draf, Kirim LKPD, Cetak.
- **Ikon gembok** di kanan jam pewaktu pada kartu kegiatan yang sudah dikunci (`lk2Terkunci`, `lk2KunciIkon`). Kartu yang terkunci tidak dihitung waktunya (pewaktu tidak jalan walau kartu dibuka).
- **Overlay Materi & Prosedur / Lembar Kerja** lebih kecil dan posisinya tidak lagi bergantung pada skrip: menumpang di atas bilah tombol bawah (`.lk-ov-bar`), atau melayang di dasar layar bila tidak ada bilah menempel (tab Materi siswa, pratinjau). Ruang kosong di akhir halaman agar isi tidak tertutup.
- Uji `uji-pewaktu-pertemuan` 40 (gembok, banner Alat dan bahan, overlay dua mode); `uji-lkpd-v2` 274, `uji-pandu-v2` 44, `uji-lkpd-format` 69, `uji-pandu` 103 tetap lulus; diperiksa di Chromium tanpa galat. Tidak ada perubahan Appwrite.

## LKPD v2: pewaktu otomatis mengikuti kartu, banner lipat, overlay tombol Materi dan Lembar Kerja
- **Pewaktu tanpa tombol.** Tombol Mulai/Jeda/Lanjut/Selesai dihapus; kepala kartu hanya menampilkan jam (titik berdenyut saat berjalan). Kartu Kegiatan **terbuka = pewaktu jalan, tertutup = berhenti** dan waktunya tersimpan; membuka lagi melanjutkan. Berlaku untuk semua kartu Kegiatan (1 sampai 4). Pindah ke kartu lain, pindah tab, keluar dari LKPD, atau muat ulang juga menghentikan pewaktu (`lkcSelaras` di `js/lkpd-timer.js`, dipanggil dari `lk2Buka` dan tiap render). Kirim membekukan waktu; setelah Kirim berhasil kartu ditutup.
  - Ujian tetap berbasis jam dinding dan kolom waktu terkunci, tetapi waktu **bisa berhenti dengan menutup kartu** (sesuai permintaan).
- **Banner lipat** (tertutup secara bawaan, status diingat selama sesi, cetak membuka semua; `lk2Bn` di `js/lkpd-v2.js`): Materi: Tujuan pembelajaran, Rencana pertemuan, **Teori singkat** (sebelumnya "Memahami"), Gerbang masuk praktik, K3. Lembar Kerja: Identitas praktik, Analisis dan keputusan teknis, Refleksi. Gerbang dan K3 menampilkan ringkasan progres di judul. Saat Kirim menemukan isian kurang, banner yang memuatnya dibuka otomatis; tombol "Ke gerbang masuk" membuka banner Gerbang.
- **Overlay tombol** Materi & Prosedur dan Lembar Kerja melayang di bawah layar (di atas bilah tindakan bila menempel); dua tombol itu dipindah dari deretan tombol atas. Evaluasi dan Riwayat/Rekap tetap di atas. Tersembunyi saat cetak.
- Uji `uji-pewaktu-pertemuan` ditulis ulang (36 pemeriksaan); `uji-lkpd-v2` 274, `uji-pandu-v2` 44, `uji-lkpd-format` 69 tetap lulus; diperiksa juga di Chromium tanpa galat. (`uji-lkpd-banner` gagal sejak sebelum perubahan ini karena `lkpd-v2-banner.js` tidak dimuat aplikasi.) Tidak ada perubahan Appwrite.

## LKPD v2 (X-07): kartu Lembar Kerja terbuka otomatis saat dipilih
- Hanya satu kartu Lembar Kerja yang terbuka. Mengetuk judul kartu atau fokus ke isian di dalamnya membuka kartu itu dan menutup kartu sebelumnya; mengetuk judul kartu yang terbuka menutupnya (`lk2Buka`, `.lk2-p.is-open` di `js/lkpd-v2.js` dan `css/app.css`).
- Saat Kirim LKPD menemukan isian kurang, kartu yang memuat isian merah pertama dibuka otomatis. Cetak tetap membuka semua kartu.
- **Pewaktu pindah ke kepala kartu**: di bawah judul, di kanan pill Target (jam dan tombol Mulai/Jeda/Selesai), terlihat juga saat kartu tertutup (`lkcRow(m,c,true)`, `.lk2-pm` di `css/app.css`).
- **Tidak meloncat**: saat kartu lain menutup, judul kartu yang dipilih dijaga di posisi layar semula (`lk2Buka`). Perbaikan juga untuk ketukan judul yang sempat membuka lalu langsung menutup (fokus ke judul diabaikan).
- Uji tetap lulus (`uji-lkpd-v2` 274). Tidak ada perubahan Appwrite.

## LKPD v2: Kegiatan tidak digabung di Rencana pertemuan dan cetak
- Aturan tetap: **Kegiatan tidak boleh disatukan.** Lembar Kerja sudah memisahkan kartu Kegiatan 3 dan 4; kini Rencana pertemuan dan cetak juga memisahkannya.
- **Rencana pertemuan (Materi):** ringkasan menjadi "K1 25 + K2 20 + K3 20 + K4 15" (sebelumnya "K3+4 35"); Pertemuan 4 menyebut "target praktik K3 20 + K4 15 menit" dan menampilkan daftar langkah serta target menit tiap kegiatan sendiri (`lk2PraktikTeks` di `js/lkpd-v2.js`).
- **Cetak (`js/lkpd-format.js`):** tabel rencana dan spanduk pertemuan memakai teks yang sama; judul Kegiatan 3 dan 4 memuat target menit masing-masing.
- Uji `uji-lkpd-v2` 274 (2 baru). Tidak ada perubahan Appwrite.

## Perbaikan: Lembar Kerja tidak bisa dibuka (bentrok nama global LKC)
- **Penyebab:** pewaktu per pertemuan (`js/lkpd-timer.js`) dan `js/lkpd-cetak.js` sama-sama memakai variabel global `LKC`. Di peramban yang terakhir dimuat menimpa yang lain, sehingga membuka tab Lembar Kerja menimbulkan galat ("Cannot read properties of undefined") dan siswa tetap di Materi.
- **Perbaikan:** variabel pewaktu diganti menjadi `LKCT`. Uji pewaktu mendapat pemeriksaan agar nama itu tidak dipakai lagi; diuji juga di Chromium (gerbang dijawab, Lembar Kerja terbuka, pewaktu kartu berjalan, tanpa galat).

## Editor LKPD v2: nilai gambar skala bisa diubah, kunci disamakan; Kompeten Observasi v2 mengikuti KKM
- **Kolom nilai gambar skala di Editor** (soal isian bergambar): jangka sorong (ketelitian, skala utama, garis nonius), mikrometer (selubung, garis 0,5 mm, bidal), dial gauge (putaran, garis jarum besar), keolengan (garis terbesar dan terkecil). Gambar menampilkan bacaan hasil hitungan (`skgHitung` di `js/lkpd-skala-gambar.js`, `lkeGBox` di `js/lkpd-v2-editor.js`).
- **Peringatan bila kunci tidak cocok dengan gambar**, dengan tombol **Samakan kunci** yang mengisi kunci dari gambar. Peringatan tidak menghalangi simpan.
- **Keputusan Kompeten di Observasi v2** kini juga mensyaratkan nilai akhir minimal KKM (`S.kkm`); catatan lama tidak berubah karena menyimpan hasilnya sendiri.
- Uji baru `uji-editor-gambar` (20 pemeriksaan, termasuk 10 kunci X-07 sama dengan hitungan gambar). Uji lain tetap lulus. Tidak ada perubahan Appwrite.

## LKPD v2: pewaktu per pertemuan, bilah bawah ringkas, Detail guru dilipat
- **Pewaktu per kartu pertemuan (LKPD v2).** Pewaktu tunggal di bilah bawah diganti pewaktu di tiap kartu Lembar Kerja (`lkcRow`, `lkc*` di `js/lkpd-timer.js`); LKPD lama tetap memakai pewaktu tunggal. Pewaktu mengisi kolom "Waktu aktual" otomatis (menit, dibulatkan, minimal 1) dan jumlah semua kartu menjadi waktu kiriman (`lktSec`).
  - **Ujian: waktu tidak bisa dijeda.** Mulai lewat tombol atau otomatis saat kartu diisi; berbasis jam dinding sehingga tetap berjalan walau halaman ditutup atau dimuat ulang; hanya satu kartu berjalan; berhenti lewat Selesai (setelah itu tidak bisa dimulai lagi) atau saat Kirim. Kolom waktu terkunci (readonly) agar tidak diketik manual. Pewaktu tiap pertemuan terpisah, jadi jam dinding tidak lagi terus berjalan lintas hari.
  - **Latihan:** Mulai/Jeda/Lanjut bebas, memulai kartu lain menjeda kartu sebelumnya, kolom boleh diedit. Setelah Kirim semua pewaktu kartu dibersihkan.
- **Bilah bawah tab Materi tidak lagi lengket dan tanpa "Kirim LKPD"** (siswa); hanya Simpan draf dan Cetak. Bilah di Lembar Kerja dirapatkan (`.lk-lite`, `.lk-actions` di `css/app.css`).
- **Detail guru dilipat:** Gerbang masuk, Data hasil pengukuran, Hasil pemeriksaan dan foto bukti, Latihan membaca skala, serta Analisis dan refleksi kini bagian lipat (`lk2DetB`). Identitas, APD, Langkah (kontrol verifikasi), Waktu, dan Kartu nilai tetap terbuka. Cetak membuka semua.
- Uji: `uji-lkpd-v2` 272, `uji-pandu-v2` 44, `uji-lkpd-format` 69, `uji-skala-tanpa-label` 14, uji baru `uji-pewaktu-pertemuan` 21. Tidak ada perubahan Appwrite.

## LKPD-X-07: perbaikan dari evaluasi tim (alur siswa, waktu, nilai)
- **Pesan Kirim LKPD menyebut kolomnya.** Bila Status pemeriksaan belum dipilih, pesan kini berbunyi mis. "Pemeriksaan dan bukti: pilih Status pada \u201cPosisi nol jangka sorong\u201d"; siswa dibawa ke tab yang tepat dan kolom yang kurang diberi garis merah (`lk2Kurang`, `LK2.tandai`, kelas `.lk2-need` di `css/app.css`).
- **K3 wajib dicentang semua sebelum kirim** (sebelumnya lupa mencentang diam-diam memotong hingga 20 poin). Pesan menyebut nomor butir yang belum.
- **Latihan membaca skala pindah ke Lembar Kerja**, per pertemuan (J di Pertemuan 2, M di Pertemuan 3, D di Pertemuan 4), kunci jawaban `q0` sampai `q9` tetap sama sehingga tab Evaluasi, Detail guru, dan cetak tidak berubah. Akibatnya nilai teori ikut terhitung pada kiriman pertama dan dialog kirim tidak lagi menyebut 10 soal "belum dijawab" yang memang terkunci.
- **Gambar latihan tanpa label dan soal tanpa angka bacaan.** `skgSvg(g, true)` menggambar skala tanpa penanda jawaban (garis berimpit tidak merah, tanpa "bidal 28", "garis ke-45", "0,32 mm"). Soal latihan hanya menyebut ketelitian alat. Pembahasan, Detail guru, dan Kunci cetak tetap memakai gambar berlabel.
- **Koreksi nol alat di hitungan otomatis.** Rata-rata F1 dan F2 kini = rata-rata bacaan dikurangi nol alat (kosong dianggap 0), dibulatkan 2 desimal (`dec:2` pada data tabel; sebelumnya tiga desimal mentah, mis. 22,417). F1 kini punya kolom Standar dan Status seperti F2 dan F3.
- **Standar waktu pemula 25 / 20 / 20 / 15 menit (total 80 menit)** menggantikan 9 / 4 / 3 / 4 (20 menit). Menit langkah K1 4+15+6, K2 6+14, K3 8+12, K4 10+5; target Pertemuan 2, 3, 4 = 25, 20, 35. Teks rubrik Waktu mengikuti otomatis.
- **Bawaan terbit Latihan lalu Ujian** (`tahap:true`, `mode:'ujian'` pada data X-07). Pengaturan yang sudah disimpan guru lewat Kelola LKPD tetap menang atas bawaan ini.
- **Pembahasan mode Latihan v2 muncul di bagian bawah Lembar Kerja** (sebelumnya spanduk menjanjikan tab Evaluasi yang tidak ada pada tahap Latihan). Spanduk ikut diubah.
- **Alarm palsu "Cek nilai" pada LKPD v2 diperbaiki.** Pemeriksaan integritas menghitung ulang nilai dengan rumus LKPD lama; kini memakai `lk2ScoreFor` (rumus v2) sehingga nilai tersimpan dan hitung ulang sama.
- **Catatan guru tidak bocor ke siswa/kunci:** kalimat "Ubah soal bila dial gauge sekolah berbeda" dihapus dari pembahasan D1, dan tabel "Peta ke soal lama" (artefak migrasi) tidak lagi dicetak di Kunci.
- Uji: `uji-lkpd-v2` 272, `uji-pandu-v2` 44, `uji-lkpd-format` 69, berkas baru `uji-skala-tanpa-label` 14. Tidak ada perubahan Appwrite.

## LKPD-X-07: kartu kegiatan tidak digabung
- Aturan: **kartu kegiatan tidak boleh digabung.** Pertemuan 4 (4 JP) tetap memuat Kegiatan 3 dan 4, tetapi Lembar Kerja kini punya **4 kartu**: Kegiatan 1 jangka sorong (9 menit), Kegiatan 2 mikrometer (4), Kegiatan 3 dial gauge (3), Kegiatan 4 perawatan (4).
- Data: `kartu:{judul, per:{3:'...',4:'...'}}` pada pertemuan yang memuat beberapa kegiatan memisahkan kartunya (`lk2Kartu`, `lk2Pisah` di `js/lkpd-v2.js`).
- Waktu aktual: kartu terpisah memakai `mtk3` dan `mtk4` (bukan `mt4` gabungan). Detail guru dan cetak menampilkan waktu per kegiatan.
- Kunci hasil: satuan kunci kini satu kartu kegiatan. Kegiatan 3 memakai nomor 4 dan Kegiatan 4 nomor **404** (`lkkUnits`, `lkkDibuka` di `js/lkpd-kunci.js`). Tombol: Kunci Kegiatan 1, 2, 3, 4. Pengaturan guru "Sampai Kegiatan N" ikut memisahkan Kegiatan 3 dan 4. Latihan skala dial gauge ikut Kegiatan 3; analisis ikut Kegiatan 4.
- LKPD-X-07 masih Draft, jadi belum ada kunci atau waktu aktual siswa yang terpengaruh. Uji: `uji-lkpd-v2` 252, `uji-lkpd-format` 69. Tidak ada perubahan Appwrite.

## LKPD-X-07: proporsi praktik 20 menit disesuaikan
- Total praktik tetap **20 menit**, kini dibagi menurut beban kerja: jangka sorong **9** (9 pembacaan + cek nol), mikrometer **4** (3 titik + cek nol), dial gauge **3**, perawatan dan penyimpanan **4** (3 alat + 5R). Sebelumnya 10 / 4 / 3 / 3, perawatan terlalu singkat untuk tiga alat.
- Menit langkah: K1 2+5+2, K2 1+3, K3 1+2, K4 3+1. Target kartu Lembar Kerja: P2 9, P3 4, P4 7 (Kegiatan 3 3 + Kegiatan 4 4).
- Kartu Kegiatan 3 dan 4 kini menampilkan target menit tiap kegiatan; teks rubrik Waktu dan efisiensi dihitung dari menit langkah (tidak lagi ditulis manual).
- Uji: `uji-lkpd-v2` kini memeriksa proporsi, rubrik, dan target per kegiatan. Tidak ada perubahan Appwrite.

## LKPD-X-07 disesuaikan ke 5 pertemuan × 4 JP
- Modul LKPD-X-07 (master V2) kini **20 JP = 5 pertemuan × 4 JP (180 menit), total 900 menit**, sebelumnya 18 JP = 6 pertemuan × 3 JP (810 menit). Sesuai Peta LKPD (X-07 20 JP) dan aturan Kelas X 4 JP per pertemuan.
- Susunan: P1 (awal: pemantik, materi, gerbang masuk, APD, cek alat), P2 Kegiatan 1 jangka sorong, P3 Kegiatan 2 mikrometer, **P4 Kegiatan 3 dial gauge dan Kegiatan 4 perawatan (latihan 9–10 dan analisis)**, P5 (akhir: penilaian kinerja, refleksi, remedial atau pengayaan). Target praktik tetap 20 menit (10 + 4 + 6). Soal gerbang, latihan, langkah, tabel, dan rubrik tidak berubah.
- Lembar Kerja kini 3 kartu (Kegiatan 1, Kegiatan 2, Kegiatan 3 dan 4). Kartu yang memuat dua kegiatan memberi judul tiap kegiatan, waktu aktual dicatat per kartu (`mt4` untuk Kegiatan 3 dan 4). Kunci hasil: siswa bisa mengunci P2 sampai P4; Kegiatan 3 dan 4 terkunci bersama. Keterangan penilaian guru mengikuti jumlah pertemuan (Pertemuan 2–4).
- **Perhatian:** kunci waktu aktual `mt5` (Kegiatan 4 lama) dan `mt6` tidak dipakai lagi. LKPD-X-07 masih Draft dan belum aktif, jadi belum ada kiriman siswa yang terpengaruh; kiriman lama (bila ada) tetap terbaca tetapi `mt5` tidak tampil.
- Uji disesuaikan: `uji-lkpd-v2` 248, `uji-lkpd-format` 68, `uji-lkpd-master` 39, `uji-pandu-v2` 42. Tidak ada perubahan Appwrite.

## Peta LKPD: JP per pertemuan
- Satu pertemuan: **Kelas X 4 JP, Kelas XI dan XII 6 JP** (`AKD_LKPD_TARGET.*.jpp`). Peta LKPD dan ekspor Excel kini menampilkan rincian pertemuan tiap LKPD (mis. `6 × 6 JP`, atau `3 × 6 JP + 1 × 4 JP (sisa)`).
- Kelas XI semuanya pas. Kelas XII pas kecuali LKPD-XII-10 (22 JP, ada satu pertemuan 4 JP karena total 352 JP bukan kelipatan 6). Kelas X: 12 LKPD disesuaikan ke kelipatan 4 JP dengan total tetap 432 JP (X-01 16, X-03 20, X-04 16, X-05 32, X-06 20, X-07 20, X-11 16, X-12 16, X-13 28, X-17 20, X-18 8, X-24 8). Catatan penyesuaian ada pada tiap baris. Susunan modul LKPD-X-07 di aplikasi (6 pertemuan × 3 JP) tidak diubah.

## Peta LKPD: estimasi minggu dan status dirapikan
- Estimasi minggu tiap LKPD kini dihitung dari JP dibagi JP per minggu (X 12, XI 18, XII 22) dengan dua desimal. Sebelumnya dibulatkan satu desimal sehingga total Kelas XI tampak 35,8 minggu, bukan 36. Kartu kelas di Peta LKPD kini menampilkan total minggu per kelas.
- `AKD_LKPD_TARGET.mg` diganti `jpm` (JP per minggu) agar tidak tertukar dengan `mg` per baris (jumlah minggu).
- Status LKPD-X-07 pada matriks menjadi "Draft (master V2)" (sebelumnya "Belum dibuat"). `tools/matriks-lkpd.py` ikut diperbarui (`STATUS_APLIKASI`, hitung `mg` dari JP, kunci `jpm`) sehingga hasilnya sama bila matriks dibangun ulang dari xlsx.
- `tools/uji-akademik.mjs` kini 146 uji. Tidak ada perubahan Appwrite.

# Riwayat pembaruan dan rincian fitur per versi

## Kartu Lembar Kerja LKPD-X-07 disederhanakan
- Tab Lembar Kerja: kartu **Pertemuan 1** dan **6** tidak tampil (`sembunyi:true` di `js/lkpd-v2-x07.js`). Kartu 2 sampai 5 berjudul **Kegiatan 1 jangka Sorong**, **Kegiatan 2 mikrometer**, **Kegiatan 3 dial gauge**, **Kegiatan 4 perawatan** (`kartu:{judul}`).
- **Total praktik 20 menit untuk semua kegiatan**, dibagi per kegiatan (`praktik` pada pertemuan): jangka sorong 9, mikrometer 4, dial gauge 3, perawatan 4 (disesuaikan kemudian). Tiap langkah punya alokasi menit (`menit` pada `v2.langkah`): K1 2+5+2, K2 1+3, K3 1+2, K4 3+1; jumlahnya sama dengan target kegiatan (diuji). Menit pertemuan (135) tetap sebagai waktu belajar.
- Kartu Lembar Kerja disusun sistematis: judul kegiatan, target menit, catatan "Alokasi praktik N dari total 20 menit", Langkah kerja (dengan menit tiap langkah), tabel data, Pemeriksaan dan bukti, lalu Waktu aktual per kegiatan. Judul ganda "Kegiatan 1 · Jangka sorong" dihapus.
- Pewaktu bawah memakai total praktik (`lkmPraktik`): "Perkiraan/Target 20 menit praktik (semua kegiatan)". Rencana pertemuan, rekap waktu, rubrik Waktu dan efisiensi, serta cetak ikut menyesuaikan.
- **Nol alat dicek 1 kali di awal:** tabel F1 dan F2 punya satu isian "Nol alat (cek 1 kali di awal, mm)" di atas tabel (`nolSekali:true`), bukan kolom per baris. Kunci data tetap `t_F1_0_nol` dan `t_F2_0_nol`, jadi draf lama tetap terbaca. Kelengkapan tabel, detail guru, dan cetak ikut (cetak: satu baris "Nol alat" di atas tabel).
- **Hasil aktual terisi otomatis dari tabel** (`v2.cekAuto`, `lk2Auto`): posisi nol jangka sorong dan mikrometer dari isian nol; hasil ukur jangka sorong dan mikrometer dari rata-rata tabel; keolengan dari F3. Kolom hanya-baca, berubah langsung saat siswa mengetik di tabel, dan disimpan ke `actual<i>` seperti biasa. Dial gauge terpasang dan alat di kotak tetap diisi manual.
- **Kunci hanya pada mode Latihan:** tombol Kunci tidak muncul di Ujian, dan catatan kunci lama tidak memaksa isian saat Ujian (`lkkLatihan`). Yang bisa dikunci hanya kegiatan yang kartunya tampil; tombol, pesan, status guru, dan panel Pengaturan memakai nama "Kegiatan N" (`lkkLabel`).
- Uji baru: `tools/uji-lkpd-v2.mjs` 248 uji, `tools/uji-pandu.mjs` 103 uji.

## Pembeda LKPD Latihan dan Ujian
- **Latihan berpemandu, Ujian mandiri:** Latihan menampilkan kartu panduan dan membuka angka acuan lewat tombol Bantuan; Ujian menyembunyikan angka acuan, menampilkan kartu aturan "Ujian mandiri", dan (opsional) mewajibkan foto bukti pada semua komponen.
- **Latihan lalu Ujian di satu LKPD (tanpa salinan):** centang "Latihan dulu, baru Ujian" di Pengaturan. Siswa memulai dari Latihan (Tahap 1, tidak masuk rekap); setelah nilai mencapai KKM 1 kali atau 2 kali berturut-turut, LKPD yang sama otomatis menjadi Ujian (Tahap 2). Ujian gagal membawa siswa kembali ke Latihan (remedial) selama masih ada jatah. Tidak ada LKPD kedua, jadi siswa tidak bingung dengan judul ganda.
- **Gerbang masuk hanya di Latihan, Evaluasi hanya di Ujian (LKPD v2):** soal yang sama di dua tahap hanya menguji hafalan. Latihan memuat Gerbang masuk dan Lembar Kerja (tanpa tab Evaluasi, nilai dari praktik saja); Ujian memuat Lembar Kerja tanpa Gerbang masuk lalu Evaluasi. Pratinjau guru menampilkan versi Ujian.
- **Waktu LKPD v2:** alokasi total (810 menit = 18 JP) tidak lagi dipakai sebagai waktu mengerjakan. Kartu menampilkan "18 JP · 6 pertemuan"; pewaktu bertarget menit per pertemuan (135), tidak merah di Latihan; peringatan "terlalu cepat" di pemeriksaan integritas memakai waktu satu pertemuan.
- **Panel Pengaturan disusun ulang:** Ringkasan untuk siswa di atas, lalu bagian bernomor yang mengikuti mode (Aturan Latihan atau Aturan Ujian dan Latihan sebelum Ujian). Mencentang Latihan dulu langsung menampilkan kolom Syarat nilai.
- **Paket cepat:** tombol Paket Latihan dan Paket Ujian di Pengaturan LKPD (tanpa sorotan mode; paket baru tersimpan setelah Simpan pengaturan).
- Berkas baru `js/lkpd-pandu.js`, `docs-LATIHAN-UJIAN.md`, `tools/uji-pandu.mjs` (101 uji), `tools/uji-pandu-v2.mjs` (42 uji, render v2 asli). Tidak ada perubahan Appwrite. Rincian: `docs-LATIHAN-UJIAN.md`.

## Observasi LKPD Praktik: peringatan kelas tidak sesuai
- Bila Kelas daftar siswa berbeda dari kelas LKPD yang dipilih (mis. LKPD-X-07 dengan Kelas XII), muncul catatan merah di bawah pilihan LKPD. Catatan tidak menghalangi penyimpanan dan ikut berubah saat kelas atau LKPD diganti. `tools/uji-lkpd-v2.mjs` kini 224 uji.

## Formulir Observasi LKPD Praktik dirapikan
- Pemilih **LKPD yang diobservasi** dipindah ke bagian atas formulir dan menggantikan kolom "Unit / pekerjaan praktik" (judul LKPD tampil utuh di bawah pilihan, tersimpan otomatis sebagai unit). Blok "Formulir v2" di bawah daftar siswa dihapus.
- **Kompetensi / jobsheet** terisi otomatis dengan kode LKPD (tetap bisa diubah), dan **Kelas** mengikuti kelas LKPD. Mengganti LKPD memperbarui isian itu.
- `tools/uji-lkpd-v2.mjs` kini 223 uji.

## Observasi LKPD Praktik v1 dihapus
- Formulir **Observasi LKPD Praktik** baru kini selalu memakai formulir v2 (rubrik dari LKPD v2, skala 1-4 + nilai). Tombol "Pakai formulir lama" dan "Pakai formulir v2" dihapus; bila belum ada LKPD v2 tampil pesan "Belum ada LKPD v2 untuk diobservasi".
- Catatan v1 yang sudah tersimpan **tidak dihapus** (tetap di Rekap nilai, Excel, PDF, dan bisa dibuka/diubah dengan formulir lama) supaya nilai siswa tidak hilang. Observasi guru (supervisi) tidak berubah.
- `tools/uji-lkpd-v2.mjs` kini 221 uji.

## LKPD v1 dihapus
- 21 modul LKPD v1 bawaan (X-1 sampai X-6, XI-1 sampai XI-8, XII-1 sampai XII-7) dihapus dari aplikasi: data di `js/lkpd.js` (X-1) dan `js/lkpd-modul.js` (20 modul lain) dikosongkan. Yang tersisa hanya **LKPD v2** (LKPD-X-07, `js/lkpd-v2-x07.js`) beserta mesin LKPD, Master LKPD V2, dan editornya.
- Modul LKPD default kini LKPD-X-07. Padanan Peta LKPD hanya LKPD-X-07; modul aplikasi tanpa padanan kini kosong.
- **Tidak dihapus:** data di Appwrite (salinan modul tersimpan, pengumpulan dan riwayat siswa, hasil penilaian). Modul v1 yang pernah disimpan/diedit guru di Appwrite masih akan tampil; hapus lewat menu Hapus LKPD bila perlu. Bank soal bawaan (54 soal XI-3) tidak berubah.
- Tes disesuaikan: `uji-akademik` 144, `uji-lkpd-master` 39, `uji-lkpd-semua` 29 (semua lulus).

## Bank soal bawaan: hanya soal bentuk TKA dan level HOTS
- Dihapus dari bank soal **bawaan**: 1.266 soal (soal-tka.js 60 soal, 20 unit LKPD selain XI-3 masing-masing 60 soal, dan 6 soal level Pengetahuan dan Pemahaman di XI-3). Alasan: bukan bentuk TKA (PG 4 opsi, kompleks/kategori di luar aturan) atau tidak berlevel HOTS (Aplikasi atau Penalaran).
- Tersisa **54 soal** di `js/soal-lkpd/xi3.js` (LKPD XI-3 Pembongkaran dan Pemasangan Komponen CVT): 34 PG, 10 PG kompleks, 10 PG kategori, semuanya level Aplikasi atau Penalaran.
- `js/cp-peta.js` dipangkas ke 54 soal; `functions/cbt/src/bawaan.json` dan salinannya di `functions/akun-admin/src` dibangun ulang (54 soal). **Deploy ulang fungsi akun-admin** agar penilaian server memakai daftar baru.
- Soal buatan guru di Appwrite tidak disentuh. LKPD bawaan yang soal banknya habis memakai soal evaluasi bawaan modul sendiri; salinan LKPD tersimpan yang sudah bertanda quizV tidak berubah.
- Berkas lama `js/soal-lkpd/*.js` selain `xi3.js` ikut dihapus dari paket; hapus juga di folder proyek (lihat catatan pemasangan).

## Peta LKPD: dikelompokkan per Elemen CP
- Di tab **Peta LKPD**, di dalam tiap kelas (X, XI, XII), LKPD kini dikelompokkan lagi per **Elemen CP** (mis. Kelas X: Wawasan Dunia Otomotif, Kecakapan Kerja Dasar K3 dan Budaya Kerja, dst., 7 elemen; XI 7 elemen; XII 7 elemen). Tiap kelompok elemen menampilkan jumlah LKPD dan total JP, dan bisa dilipat.
- Chip baru **Kelompokkan: Elemen CP / Kelas saja** (bawaan Elemen CP). Filter kelas, Ada di aplikasi, dan pencarian tetap berfungsi; jumlah LKPD (62) dan JP per kelas tidak berubah. Tidak ada perubahan Appwrite.
- `tools/uji-akademik.mjs` kini 144 uji.

## Peta LKPD: daftar dan JP diselaraskan dengan Matriks LKPD revisi2
- Tab baru **Peta LKPD** di Administrasi Akademik (di antara Mata pelajaran dan Tata kelola; juga di laci menu). Hanya lihat, memuat **62 LKPD** dari `Matriks_LKPD_TSM_Kelas_X-XII_SKKNI_revisi2.xlsx`: kode, judul, jenis, semester, elemen CP, TP, JP, estimasi minggu, unit SKKNI, status matriks, serta catatan dan usulan revisi.
- Kartu JP per kelas dihitung dari data dan dibandingkan dengan target: X 24 LKPD = 432 JP, XI 25 LKPD = 648 JP, XII 13 LKPD = 352 JP (semuanya sesuai target). Filter Semua, Kelas X, XI, XII, dan Ada di aplikasi; pencarian judul, kode, TP, elemen CP; kelompok per kelas bisa dilipat.
- **Padanan modul**: 15 kode matriks diberi padanan awal ke modul aplikasi (tepat, sebagian, atau kelas beda), misalnya LKPD-X-07 dengan LKPD-X-07 (v2) dan X-2, LKPD-XI-04 dengan XI-5. Tujuh modul aplikasi tanpa padanan (XI-1, XI-4, XII-1, XII-3, XII-4, XII-5, XII-7) didaftar di bawah daftar. ID modul **tidak diubah** karena pengumpulan siswa tersimpan menurut ID.
- Durasi modul di aplikasi (menit) tidak diubah: itu waktu satu sesi praktik atau ujian, bukan alokasi JP matriks.
- Catatan PKL dari matriks ikut ditampilkan: PKL kelas XII 736 JP, paling sedikit 16 minggu (Permendikdasmen 13/2025 Tabel 13); angka 792 dan 828 JP berasal dari struktur lama. Belum ada menu PKL.
- Lembar baru **Peta LKPD** pada ekspor Excel Administrasi Akademik. Data dibangun oleh `tools/matriks-lkpd.py <berkas.xlsx>` ke blok `AKD_LKPD_*` di `js/akademik-data.js`; padanan modul (`AKD_LKPD_PADAN`) diubah manual. `tools/uji-akademik.mjs` kini 141 uji. Tidak ada perubahan Appwrite.

## Daftar mapel kembali lengkap per kelompok kurikulum SMK
- Halaman **Mata pelajaran** menampilkan lagi **semua mapel SMK** menurut struktur kurikulum: **Kelompok Umum** (PABP, Pendidikan Pancasila, Bahasa Indonesia, PJOK, Sejarah, Seni dan Budaya, Muatan Lokal), **Kelompok Kejuruan** (Matematika, Bahasa Inggris, Informatika, Projek IPAS, Dasar-Dasar Teknik Otomotif, Teknik Sepeda Motor, Kreativitas/Inovasi/Kewirausahaan, PKL), dan **Mata Pelajaran Pilihan**. Tiap kelompok bisa disembunyikan.
- Kelompok **Dasar-Dasar Program Keahlian Teknik Otomotif** dan **Kompetensi Keahlian Teknik Sepeda Motor** dihapus. Dasar-Dasar Teknik Otomotif dan Teknik Sepeda Motor beserta elemen CP-nya kini berada di Kelompok Kejuruan (`akGrupTampil` di `js/akademik.js`).
- Chip filter: Semua (bawaan), Umum, Kejuruan, Pilihan, Produktif. Chip Non-produktif dan tombol "Arsipkan n mapel non-produktif" dihapus supaya mapel umum tidak ikut terarsip.
- Angka Mata pelajaran dan Elemen CP menghitung semua mapel aktif; Tanpa pengampu tetap hanya menghitung mapel produktif. Bawaan kurikulum memuat 31 baris (14 mapel, DDTO dan TSM beserta elemen). Sinkronkan kurikulum melengkapi yang belum ada.
- Pilihan mapel di tugas mengajar dan form bank soal tetap hanya mapel produktif. Pengelompokan di Bank soal tidak berubah. `tools/uji-akademik.mjs` kini 123 uji. Tidak ada perubahan Appwrite.

## UKK bukan mata pelajaran (daftar mapel Administrasi Akademik)
- **UKK Teknik Sepeda Motor (TB-02)** tidak lagi tampil sebagai mata pelajaran. UKK (Uji Kompetensi Keahlian) adalah asesmen kompetensi, bukan baris mapel di struktur kurikulum SMK maupun e-Rapor SMK. Judul yang diawali "UKK" atau "Uji Kompetensi Keahlian" kini disaring seperti judul "LKPD": disembunyikan dari daftar, pilihan mapel, statistik, dan tidak diimpor lagi oleh Sinkronkan kurikulum (`akBukanMapel` di `js/akademik.js`).
- Data lama di Appwrite tidak dihapus; barisnya hanya disembunyikan. Soal bank soal yang mapelnya "UKK ..." tidak berubah. `tools/uji-akademik.mjs` kini 120 uji. Tidak ada perubahan Appwrite.

## Editor soal gerbang masuk LKPD v2
- Tab Soal Editor LKPD v2 kini bisa mengedit penuh **soal gerbang masuk**: teks, pilihan, kunci, bentuk (PG, kompleks, kategori), level Aplikasi/Penalaran, pembahasan wajib, foto, tambah, hapus, urut, dan duplikat (3 sampai 10 soal). Pemeriksaan dan penyimpanan otomatis ke `v2.gate.qs`.
- Turunan Master LKPD V2 dengan topik berbeda kini bisa memakai soal gerbang sendiri. Uji baru `tools/uji-lkpd-gerbang.mjs` (47 uji). Tidak ada perubahan Appwrite.

## Katalog SKKNI selaras dengan matriks LKPD (v105)
- Lima judul unit SKKNI di Administrasi Akademik memakai judul resmi Kepmenaker 147/2019 seperti pada `Matriks_LKPD_TSM_Kelas_X-XII_SKKNI.xlsx`: 035, 036 (ABS), 037, 038 (CBS/UBS), dan 042 (ACG/SMG) tidak lagi disingkat. Selebihnya (50 unit) sudah sama. Pemetaan unit ke elemen CP tidak diubah.
- `tools/uji-akademik.mjs` kini 116 uji. Berkas: `js/akademik-data.js`. Tidak ada perubahan Appwrite.

## Administrasi Akademik: tampilan dan submenu (v104)
- Laci menu: **Administrasi Akademik** menjadi kelompok dengan submenu Guru, Kelas, Daftar siswa, Mata pelajaran, Tata kelola (`js/menu-dasbor.js` dan `js/akademik.js`); baris tunggal lama di kelompok Beranda dihapus.
- Halaman: kepala dengan judul kecil, pil tahun ajaran dan sekolah, bilah tab berikon yang bisa digeser, jarak kartu seragam, avatar inisial pada kartu guru, garis pemisah pada tahun ajaran dan pemeriksaan, tombol hitungan tanpa garis tebal, satu kartu Acuan dan referensi. Gaya baru di `css/app.css` (awalan `.akd`), mengikuti mode terang dan gelap.
- `tools/uji-akademik.mjs` kini 111 uji (tab, bungkus halaman, submenu laci, grup menu). Tidak ada perubahan Appwrite.

## Administrasi Akademik: perapian dan validasi (v103)
- Validasi simpan: rombel ganda (sekolah + tahun ajaran), kode mapel kembar, JP mapel 1-40, mapel berelemen tidak bisa jadi elemen, tahun ajaran harus berurutan (2026/2027), tanggal selesai tidak lebih awal dari mulai.
- Atur anggota rombel membuang id ganda dan siswa rombel lain saat disimpan.
- Pencocokan kata kunci LKPD terkait: kata pendek (ev, ban, rem, ems, ecu, cvt, k3) harus kata utuh; kata panjang cocok di awal kata.
- Keluar akun mereset status tampilan (pilihan anggota, filter, pencarian, kelompok terbuka); daftar guru aman untuk kode sekolah huruf kecil; input JP tugas mengajar min 1; atribut style ganda pada kartu mapel dirapikan.
- Excel Tugas mengajar: kolom Tahun ajaran dan Status. `tools/uji-akademik.mjs` kini 87 uji. Perubahan: `js/akademik.js`, `tools/uji-akademik.mjs`, `docs-AKADEMIK.md`. Tidak ada perubahan Appwrite.

## Administrasi Akademik fokus mapel produktif (v102)
- Bawaan kurikulum dipersempit ke Dasar-Dasar Teknik Otomotif, Teknik Sepeda Motor (dengan elemen CP), dan PKL. Penanda `produktif` pada mapel, kotak **Mapel produktif** di formulir.
- Pemeriksaan pengampu, pilihan tugas mengajar, mapel pada bank soal, dan statistik hanya menghitung mapel produktif; tugas pada mapel non-produktif ditolak.
- Daftar mapel: chip Produktif dan Non-produktif, kelompok produktif lebih dulu. Tombol **Arsipkan mapel non-produktif** di Tata kelola (data tidak dihapus). Kolom Produktif di Excel.
- Perbaikan kecil: teks formulir profil guru tidak lagi menyebut guru dapat membaca profil SDM. `tools/uji-akademik.mjs` kini 61 uji. Tidak ada perubahan Appwrite.

## Administrasi Akademik: perbaikan tata kelola (v101)
- **Profil SDM hanya admin**: izin baca `label:guru` dicabut dari `akademik_sdm` (NIP/NUPTK sebelumnya terbaca semua guru). Aplikasi tidak lagi memuat atau menampilkan profil SDM untuk guru. **Koleksi yang sudah terpasang perlu dijalankan ulang**: `node tools/setup-appwrite.mjs --only=akademik_sdm` (memperbarui izin).
- **JP guru** dihitung dari tugas yang berlaku saja (rombel aktif, tahun ajaran sama dengan yang aktif). Pemeriksaan "guru belum bertugas" dan "mapel belum punya pengampu" memakai aturan yang sama; tugas yang tidak berlaku diberi keterangan di daftar.
- **Jumlah siswa rombel** seragam di kartu Kelas, daftar siswa, dan Excel (hanya akun siswa aktif).
- **Tiga pemeriksaan baru** di Tata kelola: siswa di lebih dari satu rombel, tingkat rombel berbeda dengan kelas akun, anggota nonaktif atau akunnya hilang.
- **Tugas mengajar divalidasi**: tingkat mapel harus cocok dengan rombel, JP bilangan bulat 1 sampai 40, mapel+rombel yang sudah diampu guru lain meminta konfirmasi.
- **Kode `TB-xx`** tidak lagi kembar; **tahun ajaran bawaan** berid tetap; tahun ajaran+semester ganda ditolak; hanya satu tahun ajaran aktif; urutan semester Genap di atas Ganjil.
- Berkas baru `tools/uji-akademik.mjs` (40 uji). Perubahan: `js/akademik.js`, `appwrite.json` (izin `akademik_sdm`), `docs-AKADEMIK.md`.

## LKPD-X-07 menjadi Master LKPD V2
- Halaman Kelola LKPD memuat kartu **Master LKPD V2** pada LKPD-X-07 dan **Kelengkapan sesuai master V2** pada LKPD v2 lain (14 butir daftar periksa).
- Tombol **Buat LKPD v2 dari master** membuka Editor LKPD dengan salinan master (draf, tidak aktif, mencatat `v2.dari`). Master tidak berubah.
- Berkas baru `js/lkpd-master.js` dan `tools/uji-lkpd-master.mjs` (39 uji). Rincian di `docs-LKPD-V2.md`. Tidak ada perubahan Appwrite.

## Cetak LKPD dan Cetak kunci berlaku untuk semua LKPD
- Format cetak PDF dan tombol **Cetak kunci** kini untuk semua LKPD: v2 (gerbang masuk) dan 21 LKPD v1 serta buatan guru (kunci dan pembahasan soal evaluasi). Hanya Guru dan Admin yang melihat tombol; LKPD tanpa soal tidak menampilkannya.
- Rincian di `docs-LKPD-V2.md`; uji baru `tools/uji-lkpd-semua.mjs` (848 pemeriksaan atas 22 LKPD). Tidak ada perubahan Appwrite.

## Kunci pertemuan: urutan bebas, kecuali pertemuan awal dan akhir
- Siswa boleh mengunci pertemuan mana saja yang sudah dibuka guru. Pertemuan awal (P1) dan akhir (terakhir) tidak bisa dikunci siswa. Pada LKPD-X-07: P2-P5.
- Kunci Pertemuan N hanya mengunci isian pertemuan N (dipetakan lewat kegiatan, latihan, dan analisis); gerbang, K3, dan refleksi tetap bebas. Bilah bawah menampilkan satu tombol per pertemuan yang belum terkunci.
- Catatan kunci tidak lagi berantai, jadi guru dapat membuka kunci pertemuan mana pun (tombol "Buka kunci PN" per pertemuan). Batas buka guru (`pertBuka`) tetap berlaku.
- Rincian di `docs-LKPD-V2.md` bagian 4C; uji kunci ditulis ulang (221 uji LKPD v2). Tidak ada perubahan Appwrite.

## Evaluasi LKPD v2 terbuka setelah praktik terverifikasi guru (KKM 75), nilai analisis oleh guru
- **Nilai analisis oleh guru:** Detail guru punya kolom "Nilai analisis (0-100)"; tidak lagi dihitung dari panjang jawaban. Wajib diisi saat "Simpan verifikasi guru" (tombol dipindah ke kartu "Penilaian praktik oleh guru" di akhir Detail).
- **Praktik terverifikasi:** langkah bersaksi hanya dihitung bila disaksikan guru, butir APD hanya bila berparaf, analisis dari nilai guru. Disimpan di `payload.v2.verif` (`n`, `praktik`, `kkm`, `lulus`).
- **Evaluasi terkunci** (hanya kartu soal latihan) sampai nilai praktik terverifikasi >= KKM (minimal 75). Pesan jelas untuk belum kirim, menunggu verifikasi, atau di bawah KKM. Guru dan pratinjau tidak terkunci.
- **Kirim Evaluasi:** kiriman terpisah, nilai = praktik terverifikasi x 85% + teori x 15%, dicatat di `lkpd` dan `hasil`; Detail guru menampilkan jawaban dan kunci.
- Rincian di `docs-LKPD-V2.md` bagian 4B. 36 uji baru di `tools/uji-lkpd-v2.mjs`. Tidak ada perubahan Appwrite.

## Foto pada Materi dan Soal evaluasi, Edit LKPD aman untuk v2
- **Materi**: Edit LKPD, tab Tujuan & teori, tiap topik teori punya tombol **Tambah foto / Ganti / Hapus foto**. Foto tampil di Materi siswa (Memahami / Teori ringkas) dan di cetak. Penanda disimpan sebagai elemen ketiga baris teori `[topik, uraian, 'drive:<id>']`.
- **Soal evaluasi**: tombol foto soal sudah ada untuk PG, PG kompleks, dan PG kategori. Soal **isian angka** (10 soal latihan membaca skala LKPD-X-07) kini punya editor sendiri (pertanyaan, foto, kunci, toleransi, satuan, pembahasan) dan fotonya tampil di soal siswa, detail guru, dan cetak. Tombol **+ Isian angka** tersedia di LKPD v2.
- **Edit LKPD v2 diperbaiki**: sebelumnya "Edit isi" pada LKPD-X-07 menampilkan 21 masalah palsu (alokasi 810 menit, menit langkah 0, soal isian), soal isian berlabel `undefined` dan dipaksa menjadi PG, serta objek `v2` hilang bila disimpan. Kini objek `v2` dan kolom lain dipertahankan, pemeriksaan menit tidak berlaku untuk v2, dan jumlah/urutan langkah, butir K3, dan komponen pemeriksaan dikunci (teks tetap bisa diubah) karena terhubung ke indeks v2.
- Foto diunggah ke Google Drive saat modul disinkronkan, lewat fungsi `foto-drive` yang sama dengan gambar soal; tidak ada perubahan Appwrite. Foto tidak ikut diekspor ke Excel.
- Berkas baru: `js/lkpd-v2-editor.js` (dimuat setelah `lkpd-samakan.js`), `tools/uji-lkpd-foto.mjs` (59 uji). Perubahan kecil pada `lkpd.js`, `lkpd-v2.js`, `lkpd-format.js` (memanggil `lkvMateriImg`).
- **Soal gerbang masuk v2**: tab Soal memuat bagian "Soal gerbang masuk" dengan tombol foto untuk soal dan pilihan (teks dan kunci tidak diubah). Foto disimpan di `v2.gate.qs[].qi/oi` dan diunggah ke Drive seperti foto lain.

## Latihan membaca skala: 10 soal, kode disembunyikan, bergambar
Latihan membaca skala LKPD X-07 menjadi 10 soal (tambahan J4 jangka sorong 45,55 mm dan M4 mikrometer 9,41 mm). Kode soal (J1, M1, D1, dst.) tidak lagi tampil; `id` tetap ada di data. Tiap soal bergambar SVG yang digambar otomatis dari angka soal (parameter `q.g`): skala jangka sorong, mikrometer, dial gauge, dan keolengan. Berkas baru: `js/lkpd-skala-gambar.js`; gaya `.skg` di `css/app.css`. Tidak ada perubahan Appwrite.

**Cetak dirapikan**: cetak LKPD kini benar-benar memakai format acuan (`js/lkpd-format.js` sebelumnya tidak dimuat `index.html`, sehingga cetak jatuh ke format lama). Lembar latihan memuat 10 soal bernomor tanpa kode, tiap soal dengan gambar skala; J4 dan M4 masuk daftar pertemuan 2 dan 3; judul pertemuan dan bukti indikator memakai "latihan soal 1–4, 5–8, 9–10". Tombol **Cetak kunci** (Guru dan Admin) dipasang kembali di `js/lkpd-v2.js`; kunci cetak bernomor 1–10. Uji diperbarui: `uji-lkpd-format.mjs` (10 soal, gambar, tanpa kode), `uji-lkpd-v2.mjs` (formulir observasi skala 1–4 + nilai untuk 6 aspek dan 8 indikator, Excel 21 kolom, draf ubah catatan).

## Gerbang masuk LKPD v2 dinilai otomatis dengan acuan TKA
Nilai gerbang = jumlah poin soal TKA / jumlah soal x 100 (PG 1/0; PG kompleks dan PG kategori nilai sebagian). Lembar Kerja terbuka bila nilai gerbang >= KKM (minimal 75). Kriteria 4 dari 5 soal benar dihapus. Gerbang adalah syarat kelayakan masuk praktik, bukan komponen nilai akhir. Detail guru menampilkan poin per soal; payload menambah `v2.gerbang`. Rincian dan skenario di `docs-LKPD-V2.md` bagian 4A. Tidak ada perubahan Appwrite.

## Format cetak PDF LKPD sesuai acuan
Cetak LKPD kini disusun dari data modul (`js/lkpd-format.js`) mengikuti format PDF LKPD SMKS Medina Bandung: banner pertemuan hijau, tabel isian, kotak centang, paraf, nomor halaman, untuk modul v2 dan semua versi lain. Rincian di `docs-LKPD-V2.md`. Tidak ada perubahan Appwrite.

Tombol **Cetak kunci** (Guru dan Admin) di samping Cetak mencetak Kunci dan Pembahasan Gerbang Masuk berformat PDF acuan; rincian di `docs-LKPD-V2.md`.

Dipindahkan dari README.md tanpa mengubah isi, agar README fokus pada panduan. Bagian di sini disusun menurut urutan versi lama ke baru; fitur yang masih dipakai juga dijelaskan di berkas `docs-*.md` (lihat indeks di README).

## Rekap kompetensi, label Latihan, dan cek sinkronisasi (v40)
- **Rekap kompetensi** (menu, Admin dan Guru): satu halaman per siswa berisi status Kompeten atau Belum kompeten tiap unit, nilai uji praktik, nilai LKPD, dan observasi praktik. Unduh PDF per siswa dan Excel (sheet Ringkasan, Per unit, Observasi). Aturan: nilai terbaru dari tiap sumber; unit Kompeten bila semua sumber yang ada Kompeten; nilai Latihan tidak dihitung; observasi hanya bukti pendukung. Guru hanya melihat observasi yang ia isi sendiri.
- **Rekap LKPD**: tiap pengumpulan berlabel Latihan atau Ujian, dengan filter Semua, Ujian, Latihan (muncul bila ada data Latihan).
- **Cek sinkronisasi** (menu, Admin dan Guru): menampilkan data yang menunggu terkirim, galat sinkron terakhir, dan tombol Bandingkan dengan server untuk observasi, hasil, dan LKPD (hanya membaca). Mendeteksi data yang belum terkirim, data yang hilang di server, dan observasi tanpa izin pemilik.
- Berkas baru: `js/kompetensi.js`, `js/lkpd-rekap-mode.js`, `js/cek-sinkron.js`. Tidak ada perubahan pada Appwrite.

## Bank soal (v41, bentuk soal mengikuti acuan TKA)
Menu **Bank soal** (terpisah dari LKPD): 60 soal TKA SMK bawaan (40 PG, 10 PG kompleks, 10 PG kategori), latihan dengan pembahasan, ujian bertimer dari sesi guru, riwayat siswa, serta pengelolaan bank soal, sesi, dan hasil (ekspor Excel) untuk Guru dan Admin. Koleksi baru: `banksoal`, `soal_sesi`, `soal_hasil` (`node tools/setup-appwrite.mjs --only=banksoal,soal_sesi,soal_hasil`). Berkas baru: `js/soal-tka.js`, `js/banksoal.js`, `css/banksoal.css`. Panduan di `docs-BANK-SOAL.md`.

**Impor dan ekspor soal (v47, Admin dan Guru)**: tab Bank soal punya tombol Impor soal, Template, dan Ekspor Excel. Impor memakai pratinjau, melewati soal ganda, dan hanya mengatur peruntukan, kelas, dan status untuk soal bawaan. Berkas baru: `js/banksoal-io.js`. Detail di `docs-BANK-SOAL.md`.

## Foto bukti per item dan Google Drive (v50)
LKPD punya tombol kamera di tiap komponen pada tabel Hasil pemeriksaan (satu foto per item) dan bagian Foto tambahan (maksimal 3). Foto diunggah ke Google Drive lewat Appwrite Function `foto-drive` (folder `functions/foto-drive`), database hanya menyimpan penanda `drive:<fileId>`. Kunci Google disimpan di environment variable fungsi, bukan di repo. Pemasangan dan uji di `docs-FOTO-DRIVE.md`. Berkas baru: `js/lkpd-drive.js`.

## Pembaruan v51: soal LKPD bentuk TKA, foto per item, dialog dalam aplikasi
- **Soal evaluasi LKPD**: tiap modul bawaan (21 modul) memakai 10 soal dari bank soal unitnya (`js/soal-lkpd/*.js`): 6 PG, 2 PG kompleks, 2 PG kategori (Benar/Salah). Komposisi diatur di `LKQ.MIX` pada `js/lkpd-soal.js`. Penilaian sama dengan Bank soal (nilai sebagian untuk kompleks dan kategori). Berkas baru: `js/lkpd-soal.js`.
- **Foto bukti**: foto tampil langsung di baris item pada tabel Hasil pemeriksaan (miniatur, ketuk untuk memperbesar). Bagian bawah hanya memuat foto tambahan. Foto dikecilkan (sisi 800 px, sekitar 60 KB). Tombol kamera memakai ikon.
- **Dialog dalam aplikasi**: `confirm()` dan `prompt()` bawaan peramban (yang menampilkan alamat situs) diganti dialog aplikasi, `js/dialog.js`.
- Cache service worker: `tbsm-v51`. Fungsi `foto-drive` tidak berubah, tidak perlu deploy ulang.

## Pembaruan v59: Editor LKPD terstruktur dan impor/ekspor modul
- **Editor Guru baru** (`js/lkpd-editor.js`): tab Info, Tujuan & teori, Alat & K3, Langkah, Pemeriksaan, Soal, Penilaian. Isi diedit sebagai baris terpisah (tanpa pemisah `|`), dengan tombol naik, turun, hapus, dan *Tempel banyak*. Soal diedit visual (PG, PG kompleks, PG kategori; ketuk huruf untuk menandai kunci), mode JSON tetap ada. Lencana per tab menunjukkan jumlah masalah, penghitung langsung untuk total menit langkah dan jumlah bobot, serta simpan otomatis ke perangkat dengan tombol Pulihkan. Pengaturan dari panel Pengaturan (mode, kesempatan, jadwal, foto wajib) tidak hilang saat modul disimpan.
- **Impor dan ekspor modul LKPD** (`js/lkpd-io.js`, Admin dan Guru): di daftar LKPD per kelas ada tombol Impor modul, Template, Ekspor kelas, Ekspor semua, dan Ekspor per modul. Satu berkas Excel dapat memuat banyak modul; detail di `docs-LKPD-MODULAR.md`.
- Tidak ada perubahan koleksi Appwrite. Cache service worker: `tbsm-v59`.

## Pembaruan v71: Rekap pengumpulan LKPD lebih rapi
Di halaman Rekap pengumpulan LKPD, deretan tombol Editor Guru, Materi & Prosedur, Lembar Kerja, Evaluasi, dan Rekap LKPD disembunyikan; chip kelas hanya muncul bila ada lebih dari satu kelas; chip Semua/Perlu dicek hanya muncul bila ada data yang perlu dicek; label Ujian di kartu hanya muncul bila ada data Latihan. Berkas baru: `js/lkpd-rekap-rapi.js`. Tidak ada perubahan Appwrite. Cache service worker: `tbsm-v71`.

## Pembaruan v72: pengamanan
Aksi `claim` pada fungsi `akun-admin` (pemetaan ID login tidak lagi bisa dipalsukan siswa), durasi ujian dipulihkan dari sesi guru, skrip `tools/hitung-sri.mjs` untuk SRI CDN. Urutan pemasangan wajib dibaca di `docs-PENGAMANAN-V72.md`. Cache service worker: `tbsm-v72`.

## Pembaruan v73: antrean modul LKPD tidak dikirim akun siswa
Antrean sinkron tersimpan per perangkat, bukan per akun. Perubahan modul LKPD sisa sesi guru/admin yang belum terkirim ikut dicoba dikirim saat siswa login di perangkat yang sama dan ditolak Appwrite (izin label lkpdeditor). Kini antrean modul hanya dihitung dan dikirim untuk guru/admin; untuk siswa tetap disimpan sampai guru/admin masuk. Cache service worker: `tbsm-v73`.

## Unit UKK 2026/2027 (v74)
Katalog uji praktik kini berisi 4 unit UKK (Kelas XII, 20 menit, kode KM25.2.2.2): UKK-1 Engine injeksi Vario KZR (16 item), UKK-2 CVT Beat Pop (9), UKK-3 Rem Supra X 125 karburator (13), UKK-4 Kelistrikan bodi Supra Fit (10). Tiap item lembar UKK menjadi butir proses kerja beserta standarnya; kolom Hasil Pemeriksaan dan Kesimpulan menjadi dua butir aspek Hasil. Butir wajib (penentu Kompeten): UKK-2 butir 9 (pemasangan CVT) dan UKK-3 butir 6 (kebocoran rem). Unit lama tetap di `JOBS_ARSIP` sehingga nilai lama tetap terbaca. Perubahan: `js/data.js`, versi `?v=74`, `CACHE=tbsm-v74`.

### Tampilan form UKK (v75)
Unit UKK ditampilkan seperti lembar UKK: identitas (satuan pendidikan, konsentrasi, kode, alokasi waktu, judul tugas, nama siswa, NIS/kelas, tanggal, penguji) dan tabel No, Nama item pekerjaan, Standar/Spesifikasi, Hasil Pemeriksaan (isian teks), Kesimpulan (Sesuai / Tidak sesuai). Di layar sempit tiap baris menjadi kartu. Skor = persentase butir Sesuai; butir Wajib tetap menentukan Kompeten. PDF per siswa (`UKK_nama_UKK-n.pdf`) memakai tata letak yang sama beserta catatan dan tanda tangan penguji. Isian Hasil Pemeriksaan ikut tersimpan di kolom catatan hasil. Berkas berubah: `js/data.js`, `js/views.js`, `js/actions.js`, `js/export.js`, `css/app.css`.

## Pembaruan v76: Form UKK mengikuti Lembar Kerja LKPD
Form UKK Perawatan Berkala (UKK-1 sampai UKK-4) kini memakai tampilan tab Lembar Kerja LKPD: kartu **Identitas praktik** (sekolah, konsentrasi, nama siswa, NIS, kelas, tanggal, tipe kendaraan, penguji) dan kartu **Hasil pemeriksaan** dengan kolom Komponen, Hasil aktual, Standar manual, Status (Belum diperiksa, Sesuai, Tidak sesuai), dan Catatan per item. Status Sesuai tetap menjadi butir terpenuhi pada skor. Catatan per item ikut tersimpan di rekap dan di PDF UKK. Berkas berubah: `js/views.js`, `js/actions.js`, `js/export.js`, `css/app.css`. Cache service worker: `tbsm-v76`.

## Pembaruan v80: Tata kelola UKK disamakan dengan modul LKPD
Berkas utama: `js/ukk-kelola.js` (ditulis ulang), dengan penyesuaian kecil di `js/ui.js`, `js/menu-dasbor.js`, `js/views.js`. Ekspor dan impor UKK sengaja belum dibuat.

**Alur menu (dua tingkat, seperti LKPD Praktik)**
- Dasbor punya kelompok **UKK** dengan satu baris per kelas (siswa hanya melihat kelasnya).
- Tingkat 1, daftar unit: kartu ringkas dengan **Kelola unit** dan **Tampilkan/Sembunyikan**; di atas ada **+ UKK baru**, **Tampilkan semua**, **Sembunyikan semua**.
- Tingkat 2, **Kelola unit**: tombol Pratinjau, Edit isi, Duplikat, Tampilkan/Sembunyikan, Kembalikan bawaan (unit bawaan yang sudah diedit), Hapus (unit buatan sendiri); tab **Hasil penilaian** (tombol Nilai siswa, statistik, daftar hasil, filter Penilaian atau Penilaian + Latihan) dan **Pengaturan** (tampil, kesempatan, jadwal buka/tutup, terapkan ke semua UKK kelas).
- Tombol back HP mundur satu tingkat: editor (konfirmasi bila ada perubahan), pratinjau, Kelola unit, daftar. Pindah menu atau kelas selalu kembali ke daftar.
- Ceklis Tampilkan di Pengaturan dan tombol Tampilkan/Sembunyikan selalu sinkron.

**Teknis**
- Dokumen UKK tetap di koleksi `lkpd_modules` (`jenis:'ukk'`), jadi sinkronisasi Appwrite, antrean offline, dan izin label `lkpdeditor` sama dengan modul LKPD. Tidak ada koleksi atau atribut baru.
- Semua penyimpanan lewat satu pintu `ukkStore`, yang memanggil `ukkValidateDoc`: ID 2–32 karakter (huruf, angka, _ atau -), judul maks. 180, tipe kendaraan wajib, kelas valid, status draft/published, waktu 1–600 menit, 1–60 butir (komponen maks. 200, standar maks. 300 karakter), identitas lembar maks. 120 karakter, kesempatan 0–9, jadwal tutup setelah buka, ukuran dokumen maks. sekitar 450 KB.
- ID unit baru tidak boleh bentrok dengan unit atau modul LKPD lain (koleksi dipakai bersama).
- Unit bawaan (UKK-1 sampai UKK-4) tidak dapat dihapus, hanya disembunyikan. Dokumen lama yang bertanda hapus pada unit bawaan dibaca sebagai disembunyikan. Unit buatan sendiri yang dihapus diarsipkan, nilai lama tetap terbaca di rekap.
- Unit baru dan hasil duplikat dimulai sebagai Draft, seperti modul LKPD. Jadwal dan kesempatan dipertahankan saat isi unit diedit.

**Pengeditan**
- Editor terstruktur bertab: **Info** (ID, kelas, judul, tipe kendaraan, waktu, SKKNI, status Draft/Terbit, aktif), **Identitas lembar** (sekolah, konsentrasi, kode, tahun, bentuk), **Butir pemeriksaan**.
- Butir diedit sebagai baris terpisah (komponen, standar, ceklis Butir wajib) dengan tombol naik, turun, hapus, tambah, dan **Tempel banyak** (`Komponen | Standar | wajib`).
- Lencana masalah per tab dan ringkasan tiga masalah pertama; penghitung butir dan butir wajib langsung.
- Draf otomatis di perangkat (`localStorage`, kunci `tbsm-ukk-ed-draft`, berlaku 14 hari) dengan tombol Pulihkan.
- **Simpan unit** atau **Simpan dan pratinjau**. Pratinjau menampilkan lembar versi siswa tanpa pengisian dan menyebut apa yang saat ini dilihat siswa (belum dibuka, ditutup, atau terbuka).
- Cache service worker `tbsm-v80`, skrip `?v=76`.

## Pembaruan v81: analisis nilai, mode Latihan/Ujian UKK, dan pelengkap UKK
- **Analisis nilai** (Rekap nilai > tab **Analisis**, Admin dan Guru): distribusi nilai (0–59, 60–69, 70–79, 80–89, 90–100), daftar siswa remedial (status pengumpulan terakhir belum kompeten), rekap per unit, per kelas, per siswa (diurutkan dari rata-rata terendah), dan tren bulanan. Filter kelas mengikuti Rekap nilai. Pilihan **Penilaian** (default) atau **Penilaian + Latihan**.
- **Unduh Excel analisis** menghasilkan tujuh lembar: Ringkasan, Distribusi, Per unit, Per kelas, Per siswa, Tren bulanan, dan Remedial. Tombol Unduh Excel rekap pada tab Data tidak berubah. Berkas baru: `js/nilai-analisis.js`.
- **Mode Latihan dan Ujian per unit UKK** (Kelola unit > Pengaturan): Latihan boleh diulang tanpa batas dan hasilnya tercatat sebagai Latihan (tidak masuk rekap). Ujian mencatat hasil siswa sebagai Penilaian sehingga masuk rekap dan kompetensi. Pengaturan kesempatan hanya tampil pada mode Ujian.
- **Kesempatan ujian** hanya dihitung dari pengerjaan Ujian siswa sendiri (dikenali dari akun pengirim), bukan dari penilaian yang dibuat guru. Unit yang sudah ada tetap berstatus Latihan agar perilakunya tidak berubah sampai guru memilih Ujian.
- **Label mode** tampil di kartu unit untuk guru dan siswa. Tombol siswa berbunyi Mulai ujian atau Mulai latihan sesuai mode.
- **Pelengkap UKK**: Kelola unit > Hasil penilaian kini punya tombol **Unduh Excel** (sheet Ringkasan, Hasil, Distribusi, dan Belum dinilai) serta panel **Analisis unit** dan daftar **Belum dinilai** untuk siswa kelas unit yang belum punya penilaian. Berkas baru: `js/ukk-xls.js`.
- Tidak ada perubahan koleksi Appwrite. Mode unit disimpan di dokumen `lkpd_modules` (`jenis:'ukk'`) bersama pengaturan lain.
- Analisis per butir UKK (persentase Sesuai per item) belum tersedia: status tiap butir belum disimpan di catatan hasil.
- Cache service worker: `tbsm-v81`. Skrip `?v=81`.

## Pembaruan v82: foto wajib terlihat di pengaturan guru dan admin
- Kartu modul LKPD menampilkan lencana **Foto wajib N item** bila ada komponen yang wajib difoto (guru dan admin).
- Panel Pengaturan modul menampilkan daftar komponen yang wajib foto (sesuai yang tersimpan) di bagian atas bagian Foto bukti wajib, atau pesan bahwa belum ada item yang diwajibkan.
- Cache service worker: `tbsm-v82`. Skrip `?v=82`.

## Pembaruan v83: tahap 1 foto wajib UKK
- Editor butir UKK punya ceklis **Wajib foto** (satu foto per butir). Pengaturan unit menampilkan daftar butir yang wajib foto, dan pratinjau memberi lencana **Foto**.
- Di form siswa, butir wajib foto punya tombol kamera. Foto diambil lewat kamera yang sama dengan LKPD, dikompres, dan disimpan di draft perangkat per peserta (atau per kelompok di mode Latihan). Foto belum dikirim ke Drive; itu tahap 2.
- Tombol Hitung hasil tidak bisa dijalankan sebelum semua foto wajib terisi. Kekurangannya ditampilkan di bilah bawah.
- Mengambil foto pertama juga memulai waktu, sama seperti mengisi butir pertama.
- Cache service worker: `tbsm-v83`. Skrip `?v=83`.

## Pembaruan v84: tahap 2 foto wajib UKK (unggah dan penyimpanan)
- Saat Simpan, foto per butir UKK dicatat ke koleksi `lkpd_bukti` memakai jalur yang sama dengan LKPD: label `c<nomor>|<nama komponen>`, ID hasil sebagai `lkpdId`, ID unit sebagai `moduleId`. Unggah ke Google Drive dilakukan oleh fungsi `foto-drive` yang sama dan dengan pengaturan folder dan ukuran yang sama.
- Pada mode Latihan kelompok, foto kini dicatat untuk setiap anggota (berkas di Drive hanya diunggah sekali, lalu dipakai bersama). Hasil kelompok yang disimpan sebelum perubahan ini tetap hanya punya foto pada anggota pertama.
- Hasil yang punya foto bukti mendapat catatan "Foto bukti: n butir" dan tombol **Lihat foto** di Hasil penilaian.
- Cache service worker: `tbsm-v84`. Skrip `?v=84`.

## Pembaruan v85: perbaikan urutan muat dan UKK ujian individu
- Perbaikan: `ukk-foto.js` kini dimuat setelah `uji-waktu.js`. Pada v83 dan v84, file itu dimuat terlalu awal sehingga penjaga Hitung hasil (foto wajib belum lengkap) tidak terpasang.
- UKK mode Ujian dinilai per siswa. Tombol Kelompok dinonaktifkan dan pemulihan kelompok dari draft atau dari Ulangi dibatalkan untuk unit Ujian. Mode Latihan tetap boleh kelompok.
- Cache service worker: `tbsm-v85`. Skrip `?v=85`.

## Pembaruan v86: tahap 3 PDF UKK sesuai lembar kerja
- PDF UKK memakai tata letak lembar kerja UKK: kotak RAHASIA dan Paket di kop, judul UJI KOMPETENSI KEAHLIAN, LEMBAR KERJA SISWA, dan UJIAN PRAKTIK KEJURUAN.
- Identitas memuat satuan, kompetensi keahlian, kode, alokasi waktu, bentuk soal, tipe kendaraan, judul tugas, nama, kelas, dan tanggal. Nomor peserta ditampilkan dalam 13 kotak yang diisi dari NIS.
- Tabel pemeriksaan memakai kolom No urut, Jenis pekerjaan, Standar/batas servis, Hasil pengukuran/analisis, dan Kesimpulan (Sesuai atau Tidak sesuai). Catatan per butir ikut ditampilkan di kolom hasil.
- Lampiran foto bukti pada halaman tersendiri, satu foto per butir.
- Pengesahan: kotak NILAI (skor, status, KKM) dan kotak PENGUJI dengan baris Penguji Internal dan Penguji Eksternal. Tempat dan tanggal diambil dari pengaturan unit.
- Editor identitas unit punya kolom baru **Nomor paket** (default 1) dan **Tempat pengesahan** (default Sumedang).
- Cache service worker: `tbsm-v86`. Skrip `?v=86`.

## Pembaruan v87: Cetak UKK memakai PDF baru, latihan bisa selesai lebih awal
- Tombol **Cetak** pada UKK membuat PDF yang sama dengan **Unduh PDF** (kop, identitas, nomor peserta, tabel, lampiran foto, dan pengesahan), lalu membukanya di tab baru untuk dicetak. Sebelumnya Cetak memakai tampilan HTML lama.
- PDF bisa dibuat saat ujian masih berjalan. Nilai dan status ditulis "Belum selesai" sampai Hitung hasil ditekan.
- Mode Latihan boleh menekan Hitung hasil ketika setiap peserta sudah mengisi minimal satu butir dan foto wajib lengkap. Butir yang kosong dihitung belum sesuai. Mode Ujian tetap mensyaratkan semua butir terisi.
- Cache service worker: `tbsm-v87`. Skrip `?v=87`.

## Pembaruan v88: lampiran foto, penguji, dan label Latihan UKK
- Lampiran foto di PDF UKK mempertahankan rasio asli (foto potret dari HP tidak lagi dipaksa menjadi lanskap). Tiga foto per baris, enam per halaman, ukuran lebih kecil.
- Kotak PENGUJI membagi dua kolom, kiri Penguji Internal dan kanan Penguji Eksternal, masing-masing dengan garis tanda tangan.
- Hasil latihan UKK ditampilkan sebagai **Latihan UKK** di Rekap nilai, Hasil penilaian UKK, Excel, dan PDF rekap. Nilai yang tersimpan tetap "Latihan", jadi filter dan rekap kompetensi tidak berubah.
- Cache service worker: `tbsm-v88`. Skrip `?v=88`.

## Pembaruan v89: PDF UKK bisa diunduh ulang dari Rekap
- Saat **Simpan**, rincian setiap butir UKK (status, hasil ukur, catatan, standar, dan identitas lembar) disimpan di kolom `payload` pada koleksi `hasil`. Identitas dan standar disimpan sebagai salinan saat ujian, jadi PDF lama tidak berubah walaupun unitnya diedit kemudian.
- Kartu hasil UKK di **Rekap nilai** (siswa dan guru) dan di **Hasil penilaian** (guru) punya tombol **Unduh PDF**. PDF memakai tata letak yang sama dengan Unduh PDF di layar hasil, termasuk foto bukti. Foto diambil dari perangkat, atau dari Google Drive bila belum ada di perangkat.
- Kelompok: PDF setiap anggota menampilkan nama seluruh anggota. Foto kini tersimpan untuk setiap anggota, sehingga PDF semua anggota memuat lampiran foto (hasil kelompok lama hanya punya foto pada anggota pertama).
- Hasil yang disimpan sebelum v89 tidak punya rincian, sehingga tombol Unduh PDF tidak muncul untuk hasil tersebut.
- **Perlu `appwrite push collections`** agar atribut `payload` (100.000 karakter) ditambahkan ke koleksi `hasil`.
- Cache service worker: `tbsm-v89`. Skrip `?v=89`.

**CBT online (Bank soal)**: token ujian, layar ujian ala CBT (navigasi nomor, ragu-ragu, layar penuh, kunci saat pindah tab), pemantauan langsung oleh guru (tambah waktu, akhiri, buka kunci), penilaian di server, daftar hadir cetak, dan analisis butir soal. Berkas baru: `js/cbt.js`, `js/cbt-staf.js`, `functions/cbt`, `tools/gabung-cbt.mjs`. Pemasangan di `docs-CBT.md`.

## Pembaruan UKK v90
- **Ujian siswa (mode Ujian)**: hasil tersimpan otomatis saat dihitung; tombol Ulangi dan catatan dikunci, siswa menekan Selesai. Mode Latihan boleh keluar saat berjalan (waktu tetap jalan, isian tersimpan).
- **Ekspor Excel UKK**: tombol Ekspor nilai kelas, sheet rincian butir (`js/ukk-butir.js`) dan impor/ekspor UKK (`js/ukk-io.js`).
- **Hapus satu pengumpulan LKPD (v91)**: Admin kini bisa menghapus satu pengumpulan dari halaman Detail (tombol "Hapus pengumpulan ini", ikut menghapus foto buktinya). Berkas: `js/lkpd-hapus.js`. Hapus nilai massal tetap di Administrasi > Hapus nilai.
- **Rekap LKPD per kelas (v93)**: Admin/Guru melihat semua kelas sekaligus, dikelompokkan per kelas dengan jumlah data dan rata-ratanya; tidak ada chip pilihan kelas. Berkas: `js/lkpd-rekap-kelas.js`.
- **Hapus nilai per baris (v94)**: di Rekap nilai, Admin punya tombol "Hapus nilai ini" di tiap kartu. Menghapus satu pengumpulan LKPD dari Detail kini ikut menghapus barisnya di Rekap nilai.
- **Kroscek navigasi (v95)**: (1) Tombol back HP kini nonaktif juga saat siswa mengerjakan atau mengirim CBT Online mode Ujian (sebelumnya hanya LKPD Ujian dan Unit Ujian). (2) Back dari sub-halaman Bank soal/CBT Online (Riwayat, Detail, Hasil, Atur latihan, form soal/sesi) kembali ke halaman utamanya dulu, bukan langsung ke Beranda. (3) Hasil penilaian yang belum disimpan meminta konfirmasi sebelum dibuang, baik lewat tombol back, menu laci, ganti peran, maupun keluar akun. (4) Pemulihan posisi setelah reload kini memeriksa izin peran aktif untuk tiap tab (`NAVPERM` di `js/nav.js`). (5) Menu Nilai Akhir UKK kini ikut kelompok UKK di laci (`js/ukk-akhir.js` dimuat sebelum `js/menu-dasbor.js`). Pemetaan back per tingkat: LKPD (editor, detail, modul), Observasi (form), Observasi UKK, Rekap kompetensi (detail), Bank soal/CBT (sub-halaman), Unit uji (ujian, hasil); tab lain langsung ke Beranda.

## Soal grup
Satu stimulus (teks atau gambar) untuk beberapa soal, di Bank soal dan kuis Editor LKPD, termasuk ujian dan cetak soal. Berkas baru: `js/soal-grup.js`, uji `tools/uji-grup.mjs`. Tidak ada perubahan Appwrite. Panduan di `docs-SOAL-GRUP.md`. Excel Bank soal dan LKPD punya kolom Grup dan Stimulus. Analisis butir lintas sesi di `js/butir.js`.

## Pra-unduh soal
Siswa menyiapkan gambar soal sesi sebelum token dirilis. Berkas baru: `js/pra-unduh.js`, uji `tools/uji-pra.mjs`. Tidak ada perubahan Appwrite atau fungsi. Panduan di `docs-PRA-UNDUH.md`.

## Format cetak PDF LKPD v2 dan gerbang PG
Nama berkas PDF `LKPD <id> <judul> <sekolah>`, tabel hanya untuk rencana pertemuan, F1 sampai F3, dan tanda tangan, soal PG/kompleks/kategori dan status tercetak sebagai kotak pilihan, unsur khusus aplikasi dibuang, nomor halaman. Gerbang masuk LKPD-X-07 berbentuk 5 soal PG (HOTS, bentuk TKA). Kolom `peran` akun jadi 64 karakter (`tools/perbesar-peran.mjs`). Rincian di `docs-LKPD-V2.md` dan `docs-PERAN-GANDA.md`.

## CP PKL di Peta LKPD
Prodi `PKL` dengan empat elemen CP (SFT, HSP, HSG, WIR) ditambahkan ke matriks (`tools/matriks-lkpd.py`, `AKD_LKPD_PRODI`, `AKD_LKPD_CP`), data `AKD_PKL_ELEMEN`/`AKD_PKL_TP` di `js/akademik-data.js`, mapel turunan `m_pkl_1..4`, pilihan Elemen CP kelas XII di Editor LKPD, kartu **CP PKL** di Peta LKPD, dan lembar Excel **CP PKL**. Total 54 LKPD dan 1432 JP tidak berubah. Uji: `tools/uji-akademik.mjs`, `tools/uji-lkpd-kode.mjs`. Panduan di `docs-LKPD-KODE.md`.

## Menu PKL: absensi selfie, tempat PKL, penempatan, jurnal, kunjungan, nilai, kelengkapan
- `js/pkl.js` (baru), menu **PKL** (kelompok Praktik Kerja Lapangan). Siswa: absen Masuk/Pulang/Izin/Sakit dengan selfie dan lokasi GPS, jurnal kegiatan, tempat dan pembimbing. Guru/Admin: Tempat PKL (perjanjian kerja sama, instruktur, kuota, koordinat), Penempatan, Absensi, Jurnal, Kunjungan monitoring, Nilai 4 TP, Kelengkapan 11 butir, Rekap, dan Excel. Kepala Sekolah hanya melihat. Panduan: `docs-PKL.md`.
- `appwrite.json`: koleksi baru `pkl`, `pkl_catat`, `pkl_nilai` (jalankan `node tools/setup-appwrite.mjs --only=pkl,pkl_catat,pkl_nilai`). Penempatan di `pkl` tanpa nama siswa; temuan audit `BACA-USERS:pkl` diterima di `tools/audit-izin.baseline.json`.
- `tools/uji-pkl.mjs` (68 butir). `tools/uji-lkpd-struktur.mjs`: dua butir lama menguji penanda `lks-grp` yang sudah diganti bilah berkelompok (`lke-gt`); ujinya disesuaikan, aplikasi tidak berubah.

## PKL: selfie ke Google Drive dan cetak PDF nilai dan jurnal
- **Selfie ke Drive**: `js/pkl.js` mengunggah selfie lewat fungsi `foto-drive` (nama `PKL_<Kelas>_<Nama>_<jenis>_<tanggal-jam>`), payload absen hanya `drive:<fileId>`; ditampilkan lewat aksi baru `getpkl` (izin dokumen `pkl_catat`), maksimal 3 pengambilan sekaligus. Fungsi belum dipasang: selfie tetap di payload. `functions/foto-drive` v1.2.0 dan arsip `functions/foto-drive.tar.gz`.
- **PDF**: Daftar Nilai PKL per siswa atau semua (Lampiran 5) dan Jurnal PKL (Lampiran 2); siswa dapat mencetak jurnalnya sendiri.
- `tools/uji-pkl.mjs` kini 99 butir (Drive, PDF, dan fungsi `getpkl`).


## PKL: semua pilihan (select) memakai lembar pilihan secara penuh dan sistematis
- `js/pkl.js`: semua `<select>` PKL (isian formulir dan saringan tab) kini dibuat oleh satu pembangun, `pkSelectHtml`, dari satu bentuk data (opsi `{v,l,ket,off}`, kelompok `{g,o}`). Lembar pilihan `js/bank-pilihan.js` terpakai penuh: judul (`data-judul`), keterangan kecil (`data-ket`), kelompok (`optgroup`), pilihan kosong terpisah, pilihan nonaktif, dan kotak Cari.
- **Formulir**: Siswa dikelompokkan (Belum ditempatkan / Sudah punya penempatan aktif, yang kedua nonaktif); Tempat dikelompokkan menurut kuota (yang penuh nonaktif) dengan keterangan kota, isi/kuota, dan status perjanjian; di Kunjungan dikelompokkan menurut kebutuhan monitoring (lebih dari 30 hari). Nilai: Belum dinilai / Sudah dinilai (dengan nilai akhir) / Belum ditempatkan. Guru: jumlah siswa bimbingan aktif. Status dan Cara punya keterangan.
- Keterangan pilihan terpilih tampil di bawah kolom. Nilai yang tersimpan tetapi sudah tidak ada di daftar (akun nonaktif, tempat dihapus) tetap tampil, tidak dikosongkan diam-diam. Pilihan nonaktif yang sedang terpilih tetap bisa dipertahankan saat ubah data.
- Pemicu terpusat (`PK_HOOK`): tempat di Penempatan mengisi instruktur; tempat di Kunjungan mengisi guru pembimbing bila masih kosong.
- **Saringan per tab** (tabel `PK_SARING`): Tempat (kota, bidang, perjanjian, monitoring), Penempatan (tempat, kelas, guru, status), Absensi (tempat, kelas, siswa, jenis), Jurnal (tempat, kelas, siswa, catatan), Kunjungan (tempat, guru, cara), Nilai, Kelengkapan, Rekap, dan daftar tempat di tampilan siswa (kota, bidang). Jumlah data tampil di keterangan, saringan yang nilainya sudah hilang otomatis dikosongkan, ada tombol Setel ulang. Tombol PDF nilai di tab Nilai mencetak yang sedang tampil.
- Tidak ada perubahan di `js/bank-pilihan.js`, data, atau Appwrite. `tools/uji-pkl.mjs` kini 130 butir.

## Judul PKL, tombol Simpan di atas, basmalah di bar atas
- **Judul**: semua layar PKL diawali kartu "Praktik Kerja Lapangan (PKL)" beserta nama sekolah aktif (`pkJudulHtml`). Kartu siswa yang lama berjudul "Penempatan saya".
- **Simpan di atas**: tombol Simpan (Kirim absen pada form absen) dan Batal kini tepat di bawah judul formulir, dengan pesan galat langsung di bawahnya. Tombol di bagian bawah dihapus.
- **Basmalah**: bar atas aplikasi (semua halaman dan semua peran) memuat lafaz basmalah di atas sapaan "Halo" (`.bsm` di `css/app.css`, `js/ui.js`).
- `tools/uji-pkl.mjs` kini 134 butir.
