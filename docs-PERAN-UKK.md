# Peran Penguji Eksternal UKK dan Pengawas Sekolah

Berkas: `js/peran-ukk.js` (dimuat setelah `pengawas.js`), `isLihat()` di `js/core.js`, dan `js/kepsek.js`. Uji: `node tools/uji-peran-ukk.mjs`.

## Penguji Eksternal UKK (`penguji`)
Untuk penguji dari DUDI atau LSP yang menilai praktik UKK.
- **Bisa**: membuka **Observasi UKK**, memilih siswa, mengisi lembar skala 1-4 dan nilai, menyimpan, dan melihat observasi yang ia isi sendiri. Tab **Nilai akhir UKK** dan **Acuan** tetap terbuka.
- **Tidak bisa**: melihat observasi penguji lain (izin `observasi-semua` tidak diberikan), Rekap nilai, Akun, LKPD, daftar UKK kelas, dan observasi guru. Menunya disembunyikan; tab lain dialihkan ke Observasi UKK.
- Siswa yang dipilih terbatas pada sekolah di akunnya.

## Pengawas Sekolah (`pengawassek`)
Hanya-lihat, sama seperti Kepala Sekolah: rekap nilai dan analisis, riwayat latihan, hasil CBT Online, semua observasi (guru, LKPD praktik, UKK), dan Akademik. Semua penulisan data ditolak selama peran aktifnya Pengawas Sekolah (`isLihat()`).

## Cara membuat akun
1. Menu **Akun** > tambah akun, centang peran **Penguji Eksternal UKK** atau **Pengawas Sekolah**, pilih sekolah.
2. Appwrite Console > **Auth** > **Users** > akun tersebut > **Labels**: tambahkan `guru` (agar boleh membaca koleksi, dan untuk penguji agar boleh menambah dokumen observasi).
3. Atur sandi lewat menu Akun. Impor Excel mengenali kata "penguji" dan "pengawas" pada kolom peran.

## Catatan keamanan
Seperti peran Kepala Sekolah, pembatasan dijalankan oleh aplikasi, bukan server: label `guru` di Appwrite tetap memberi izin tingkat database. Cocok untuk pengguna tepercaya. Pembatasan di server butuh label khusus dan izin koleksi baru lewat `tools/setup-appwrite.mjs`. Pengawas yang membina dua sekolah memakai satu akun per sekolah.
