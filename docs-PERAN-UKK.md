# Peran Penguji Eksternal UKK, Penguji Internal UKK, dan Pengawas Sekolah

Berkas: `js/peran-ukk.js` (dimuat setelah `pengawas.js`), `isLihat()` di `js/core.js`, dan `js/kepsek.js`. Uji: `node tools/uji-peran-ukk.mjs`.

## Penguji Eksternal UKK (`penguji`)
Untuk penguji dari DUDI atau LSP yang menilai praktik UKK.
- **Bisa**: membuka **Observasi UKK**, memilih siswa, mengisi lembar skala 1-4 dan nilai, menyimpan, dan melihat observasi yang ia isi sendiri. Tab **Nilai akhir UKK** dan **Acuan** tetap terbuka.
- **Tidak bisa**: melihat observasi penguji lain (izin `observasi-semua` tidak diberikan), Rekap nilai, Akun, LKPD, daftar UKK kelas, dan observasi guru. Menunya disembunyikan; tab lain dialihkan ke Observasi UKK.
- Siswa yang dipilih terbatas pada sekolah di akunnya.
- **Beranda berfungsi** dan berisi pintasan saja (Observasi UKK, Nilai akhir UKK, Acuan), tanpa ringkasan nilai atau pintasan ke menu terlarang (`viewBeranda` dibungkus di `js/peran-ukk.js`). Setelah masuk, penguji langsung mendarat di Observasi UKK; Beranda dibuka lewat tombol Beranda atau menu.
- **Rombel/Kelas awal = Kelas XII** di Observasi UKK (rombel tingkat XII pertama bila memakai Administrasi Akademik) dan di filter Kelas Rekap Nilai Akhir UKK. Hanya nilai awal: penguji tetap bisa memilih rombel lain atau Semua kelas.
- Laci menu hanya memuat kelompok yang berisi; kelompok kosong dan kotak Cari menu dibuang.
- Uji di browser sungguhan: `python3 tools/uji-peran-ukk-laci.py` (butuh Playwright).

## Penguji Internal UKK (`pengujiin`)
Untuk guru/asesor sekolah yang menjadi penguji UKK. Hak dan pembatasan menu **sama persis** dengan Penguji Eksternal (satu fungsi `pg()` di `js/peran-ukk.js`); bedanya hanya label peran. Di PDF Observasi UKK: penguji eksternal (`payload.pr="eksternal"`) otomatis di kolom **Penguji 2** (label "Penguji 2 (Eksternal)", nama dan tanda tangannya), kolom Penguji 1 dikosongkan untuk penguji internal; penguji internal, guru, admin, dan observasi lama tetap di Penguji 1 (Penguji 2 = acuan Tim AHASS). Impor Excel: kolom peran berisi "penguji internal" menjadi `pengujiin`; "penguji" saja tetap eksternal.
- **Rombel/Kelas awal XII**: berlaku untuk penguji internal dan eksternal (Observasi UKK dan Rekap Nilai Akhir UKK). Bila data rombel (Administrasi Akademik) baru selesai dimuat sesudah render pertama, pilihan otomatis diganti ke rombel XII pertama; pilihan manual tidak ditimpa.
- **Dua observasi bersamaan** (khusus penguji internal): di form Observasi UKK muncul dua tab, "Siswa A" dan "Siswa B". Tiap tab punya siswa, lembar/pekerjaan (dipilih lewat "Lembar / pekerjaan"; lembar B otomatis berbeda dari A), dan isian sendiri, jadi penguji bisa berpindah tab tanpa kehilangan data. Tiap tab disimpan sendiri-sendiri; setelah satu disimpan atau dibatalkan, aplikasi lanjut ke tab satunya (`OU.ds`, `obuSlotBar`, `obuLanjut` di `js/observasi-ukk.js`). Peran lain tetap satu observasi. Uji: `python3 tools/uji-observasi-ganda.py`.

## Tanda tangan penguji (internal dan eksternal)
Berkas `js/ttd-ukk.js`, gaya `css/ttd.css`, uji `python3 tools/uji-ttd.py`. Kartu **Tanda tangan penguji** muncul di form Observasi UKK untuk semua yang mengisi.
- **Gambar di layar** (utama) atau **Unggah foto** (cadangan; latar dibuang, dipotong rapat, hitam transparan, PNG kecil maks. 9.000 karakter).
- Disimpan di perangkat (`localStorage tbsm-ttd-<id akun>`) dan ikut di `payload.ttd` setiap observasi yang disimpan akun itu, sehingga PDF bisa dibuat ulang di perangkat lain; perangkat baru memakai tanda tangan dari observasi terakhir akun itu.
- Observasi milik orang lain yang diubah admin mempertahankan tanda tangan aslinya.
- PDF: gambar di atas nama pada kolom pengisi (Penguji 2 bila eksternal, selain itu Penguji 1) dengan keterangan kecil "TTD elektronik". Tidak ada skema Appwrite baru (muat di payload 20.000 karakter; bila melebihi, tanda tangan dilewati dengan pemberitahuan).
- Hanya tanda tangan visual untuk administrasi internal, bukan tanda tangan elektronik tersertifikasi (PSrE).

## Pengawas Sekolah (`pengawassek`)
Hanya-lihat seperti Kepala Sekolah: rekap nilai dan analisis, riwayat latihan, hasil CBT Online, semua observasi (guru, LKPD praktik, UKK), dan Akademik. Satu pengecualian: **boleh mengisi Observasi guru** (supervisi). Ia melihat semua observasi guru, tetapi hanya dapat mengubah atau menghapus yang ia isi sendiri. Observasi LKPD praktik dan Observasi UKK tetap hanya-lihat, begitu pula data lain (`isLihat()` dan `kepsek.js`).

## Cara membuat akun
1. Menu **Akun** > tambah akun, centang peran **Penguji Eksternal UKK**, **Penguji Internal UKK**, atau **Pengawas Sekolah**, pilih sekolah.
2. Appwrite Console > **Auth** > **Users** > akun tersebut > **Labels**: tambahkan `guru` (agar boleh membaca koleksi, dan untuk penguji agar boleh menambah dokumen observasi).
3. Atur sandi lewat menu Akun. Impor Excel mengenali kata "penguji" dan "pengawas" pada kolom peran.

## Catatan keamanan
Seperti peran Kepala Sekolah, pembatasan dijalankan oleh aplikasi, bukan server: label `guru` di Appwrite tetap memberi izin tingkat database. Cocok untuk pengguna tepercaya. Pembatasan di server butuh label khusus dan izin koleksi baru lewat `tools/setup-appwrite.mjs`. Pengawas yang membina dua sekolah memakai satu akun per sekolah.

## Form masuk di beranda profil utama
Beranda tanpa `?s=` memuat bagian **Masuk** (email dan kata sandi) sebelum profil Kang Nono. Form ini memakai penangan login yang sama dengan layar masuk lama. Tombol **Masuk** di bilah atas menggulir dan memfokuskan form itu. Bila sandi salah, pesan galat tampil di form tanpa berpindah ke layar masuk lama. Tautan `?s=df` dan `?s=medina` tetap memakai layar masuk lama.
