# Verifikasi email akun login dan kunci SEB

## Masalah
Fungsi `akun-admin` (aksi `claim`, `profil`, dan semua aksi CBT) mencari dokumen akun aplikasi lewat **email akun login**. Pendaftaran di Appwrite biasanya masih bisa dilakukan langsung lewat API, walau aplikasi menutupnya (`PENDAFTARAN_TERBUKA:false`). Orang luar bisa mendaftar dengan email guru atau siswa yang belum pernah login, lalu fungsi menganggapnya pemilik dokumen akun itu. Izin data tetap dijaga label server, jadi yang terbuka adalah identitas dan tampilan di aplikasi.

## Yang berubah
- `setpw` (admin atur sandi, impor akun) kini menandai email akun login **terverifikasi**. Admin sendiri yang menyerahkan sandi ke pemilik email.
- Variabel fungsi **`WAJIB_VERIF=1`** (bawaan mati): `claim`, `profil`, dan CBT menolak akun login yang emailnya belum terverifikasi (403). Login Google otomatis terverifikasi.
- `tools/verifikasi-akun.mjs`: menandai terverifikasi akun yang sudah ada di daftar aplikasi.

## Urutan pasang (jangan dibalik, supaya tidak ada yang terkunci)
1. Pasang ulang fungsi `akun-admin` (`functions/akun-admin.tar.gz`). Scope tetap. `WAJIB_VERIF` belum diisi.
2. Push aplikasi (`sh up.sh`).
3. Daftar akun yang belum terverifikasi (tidak mengubah apa pun):
   `APPWRITE_API_KEY=... node tools/verifikasi-akun.mjs`
   API key sementara dengan scope `users.read`, `users.write`, `documents.read`; hapus setelah selesai.
4. **Periksa daftarnya.** Email yang tidak dikenal, atau tanggal dibuat yang tidak cocok dengan impor akun, bisa jadi akun yang didaftarkan orang luar. Jangan diverifikasi: hapus di Console > Auth > Users.
5. Terapkan: `APPWRITE_API_KEY=... node tools/verifikasi-akun.mjs --terapkan`.
6. Tambahkan variabel `WAJIB_VERIF` = `1` di fungsi `akun-admin`, Deploy ulang (atau Activate), lalu uji login siswa, guru, admin.
7. Pemulihan cepat bila ada yang terkunci: hapus variabel `WAJIB_VERIF` (atau isi `0`).

Akun baru yang dibuat admin lewat aplikasi sesudah langkah 1 sudah terverifikasi otomatis, jadi tidak perlu diproses lagi.

## Kunci SEB (`SEB_CONFIG_KEYS`)
Tanpa variabel ini server hanya memeriksa UserAgent yang dikirim klien, dan siswa bisa memalsukannya. Cara mengisinya ada di `docs-SEB.md`, ringkasnya:
1. `node tools/buat-seb.mjs https://ALAMAT --sekolah=medina --go=cbt`
2. Buka `Ujian-TBSM.seb` di SEB Config Tool, Simpan, salin **Config Key** (64 heksadesimal) dari tab Exam.
3. Fungsi `akun-admin` > Variables > `SEB_CONFIG_KEYS` = key itu (beberapa key dipisah koma), lalu deploy ulang.
4. Setiap kali file `.seb` diubah, key berubah. Perbarui variabelnya.

Uji: `tools/uji-verifikasi-email.mjs` (9).
