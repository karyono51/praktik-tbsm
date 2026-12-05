# Peran Penguji Eksternal UKK dan Pengawas Sekolah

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

## Pengawas Sekolah (`pengawassek`)
Hanya-lihat seperti Kepala Sekolah: rekap nilai dan analisis, riwayat latihan, hasil CBT Online, semua observasi (guru, LKPD praktik, UKK), dan Akademik. Satu pengecualian: **boleh mengisi Observasi guru** (supervisi). Ia melihat semua observasi guru, tetapi hanya dapat mengubah atau menghapus yang ia isi sendiri. Observasi LKPD praktik dan Observasi UKK tetap hanya-lihat, begitu pula data lain (`isLihat()` dan `kepsek.js`).

## Cara membuat akun
1. Menu **Akun** > tambah akun, centang peran **Penguji Eksternal UKK** atau **Pengawas Sekolah**, pilih sekolah.
2. Appwrite Console > **Auth** > **Users** > akun tersebut > **Labels**: tambahkan `guru` (agar boleh membaca koleksi, dan untuk penguji agar boleh menambah dokumen observasi).
3. Atur sandi lewat menu Akun. Impor Excel mengenali kata "penguji" dan "pengawas" pada kolom peran.

## Catatan keamanan
Seperti peran Kepala Sekolah, pembatasan dijalankan oleh aplikasi, bukan server: label `guru` di Appwrite tetap memberi izin tingkat database. Cocok untuk pengguna tepercaya. Pembatasan di server butuh label khusus dan izin koleksi baru lewat `tools/setup-appwrite.mjs`. Pengawas yang membina dua sekolah memakai satu akun per sekolah.

## Form masuk di beranda profil utama
Beranda tanpa `?s=` memuat bagian **Masuk** (email dan kata sandi) sebelum profil Kang Nono. Form ini memakai penangan login yang sama dengan layar masuk lama. Tombol **Masuk** di bilah atas menggulir dan memfokuskan form itu. Bila sandi salah, pesan galat tampil di form tanpa berpindah ke layar masuk lama. Tautan `?s=df` dan `?s=medina` tetap memakai layar masuk lama.
