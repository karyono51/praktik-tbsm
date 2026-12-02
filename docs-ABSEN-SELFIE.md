# Absen selfie kelas dan link report orangtua

Absen kehadiran harian dengan selfie untuk rombel yang diaktifkan guru (bawaan: **X TSM 1**), mengacu absen selfie PKL, plus halaman laporan untuk orangtua/wali.

## Alur siswa
Beranda siswa: kartu **Kehadiran saya** di bawah ringkasan nilai, berisi status hari ini, tombol **Absen selfie**, dan **Barcode saya**. Kartu hanya muncul bila siswa terdaftar di rombel yang aktif. Pilih Masuk, Pulang, Izin, atau Sakit. Masuk/Pulang wajib selfie dari kamera depan (foto lama dari galeri ditolak), satu kali per hari; Pulang butuh Masuk. Izin/Sakit wajib keterangan, foto surat opsional. Tanpa internet, absen tersimpan di perangkat dan terkirim saat online.

## Alur guru/admin
Menu **Absensi**, kartu **Absen selfie kelas**:
1. **Pengaturan**: pilih rombel, isi batas jam masuk (setelahnya "terlambat"), titik sekolah (tombol *Pilih di peta* untuk menandai sekolah dan menggeser radius dengan lingkaran zona yang terlihat, atau *Pakai lokasi saya* saat di sekolah, atau tempel koordinat Google Maps ke kolom Lintang) dan radius, lalu **Aktifkan**. Menyimpan juga memperbarui daftar siswa dari anggota rombel (ulangi bila ada siswa pindah). Aturan luar zona: tandai atau tolak; zona hanya dicek bila titik sekolah diisi.
2. **Rekap bulanan**: H hadir, T terlambat, I izin, S sakit, A tanpa keterangan. Hari kelas = tanggal yang ada siswa masuk.
3. **Selfie harian**: daftar per siswa dengan miniatur selfie (ketuk untuk memperbesar).
4. **Link report**: *Buat link kelas* (semua siswa) atau *Link ortu* per siswa di tabel rekap. Tombol Salin dan WhatsApp, Cabut untuk mematikan link. Masa berlaku 30/90/180 hari.

## Privasi (penting)
Link bisa dibuka siapa pun yang memegangnya, tanpa login. **Link kelas menampilkan nama, kehadiran, dan foto selfie semua siswa**, jadi semua orangtua di grup melihat anak orang lain. Untuk grup, pertimbangkan hanya menempel link kelas bila sekolah/orangtua sudah menyetujui; pilihan yang lebih aman: kirim **Link ortu** ke orangtua masing-masing. Link kelas tidak memuat keterangan izin/sakit; koordinat GPS tidak pernah ditampilkan.

## Pasang (sekali, tanpa fungsi baru)
Tidak perlu fungsi ketiga: aksi laporan sudah digabung ke fungsi **foto-drive** (`functions/foto-drive/src/laporan.js`).
1. Appwrite, Functions, **foto-drive**: unggah ulang `functions/foto-drive.tar.gz` (kode baru) dan redeploy. Variabel dan scope tidak berubah.
2. Settings fungsi foto-drive, **Execute access: ganti dari Users ke Any**. Aksi lain di fungsi ini tetap menolak tamu (401); hanya `laporan` dan `laporan-foto` yang terbuka, dan keduanya butuh token. Setelah mengganti, uji dari jendela samaran: membuka `laporan.html?t=...` harus berhasil, sedangkan memanggil aksi `upload` tanpa login harus 401.
3. Opsional: di `pkl_catat` tambah indeks `idx_pkc_tgl` (key, atribut `tanggal`) atau jalankan `node tools/setup-appwrite.mjs`. Tanpa indeks laporan tetap jalan, hanya lebih lambat.
4. Push situs seperti biasa (`sh up.sh "absen selfie kelas"`). Link berbentuk `<alamat situs>/laporan.html?t=<token>`.
5. Di aplikasi (guru): Absensi, Absen selfie kelas, pilih X TSM 1, **Aktifkan**, lalu buat link.

## Data
`pkl_catat` jenis `absenkelas` (dibuat siswa; payload: rombel, tanggal, jam, tipe, foto `drive:<id>`, lokasi, telat). `pkl` jenis `selfiekelas` (satu per rombel, dibaca semua pengguna login: id siswa, bukan nama). `pkl_nilai` jenis `tautan` (id = token, hanya guru/admin). Arsip mingguan PKL hanya memproses jenis `absen`, jadi catatan kelas tidak ikut terarsip.

## Batas
Siswa yang bukan anggota teknisnya bisa menulis `absenkelas` ke database (sama seperti absen PKL), tetapi rekap dan laporan hanya menghitung siswa dalam daftar rombel. Foto selfie memakai kuota Drive yang sama dengan PKL (sekitar 40 KB per foto).
Uji: `node tools/uji-absen-selfie.mjs`. Yang belum bisa diuji di sini: kamera dan GPS asli, serta eksekusi fungsi di Appwrite sungguhan.
