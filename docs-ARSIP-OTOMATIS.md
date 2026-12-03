# Arsip mingguan otomatis

Arsip absen ke Drive dijalankan sendiri oleh jadwal (cron) pada fungsi **foto-drive**. Tidak perlu fungsi baru.

## Yang dikerjakan
- Tiap Senin 01.00 WIB: mengarsipkan **dua minggu terakhir yang sudah selesai**, untuk SMKS Darul Fatwa dan SMKS Medina, ke folder Drive yang sama dengan arsip manual.
- Dua minggu supaya absen yang baru tersinkron belakangan tetap masuk. Arsip digabung menurut ID dokumen dan dibaca ulang, jadi aman diulang.
- Bawaan hanya absen selfie kelas (`selfie`). Untuk jenis lain, isi variabel `ARSIP_OTOMATIS_JENIS`, misalnya `selfie,pkl,harian`.
- **Tidak menghapus apa pun dari Appwrite.** Menghapus tetap dengan tombol Hapus dari Appwrite oleh admin setelah arsip diperiksa.

## Manfaat
- Laporan orang tua membaca minggu yang sudah diarsipkan dari Drive, bukan dari database (hemat Database Reads).
- Arsip tidak lagi tergantung admin ingat menekan tombol.

## Memasang (sekali, di Appwrite Console, fungsi foto-drive)
1. Deploy ulang fungsi **foto-drive** dari `foto-drive.tar.gz` (bukan akun-admin).
2. Settings > **Schedule (CRON)**: `0 18 * * 0` (zona waktu Appwrite UTC: Minggu 18.00 UTC = Senin 01.00 WIB). Simpan.
3. Settings > **Timeout**: naikkan ke 120 detik (bawaan 15 detik bisa kurang untuk dua minggu dua sekolah).
4. Settings > Scopes: tetap `users.read` dan `documents.read`.
5. (Opsional) Variables: `ARSIP_OTOMATIS_JENIS`.
6. Uji tanpa menunggu Senin: ubah sementara cron menjadi `*/5 * * * *`, tunggu satu eksekusi dengan pemicu **Schedule** di tab Executions, periksa responsnya, lalu **kembalikan** ke `0 18 * * 0`. Jangan lupa mengembalikannya (cron 5 menit tetap dibatasi sekali per 6 jam, tetapi tetap menambah eksekusi).

## Hasil di Executions
Respons berisi `hasil` per sekolah dan minggu: `jumlah` dokumen, `berkas`, atau `galat`. `ok:false` bila ada yang gagal. Jalankan ulang aman.

## Catatan keamanan
- Hanya eksekusi dengan pemicu jadwal, tanpa pemanggil dan tanpa isi yang masuk jalur ini. Tamu tidak bisa memicunya lewat aksi apa pun.
- Pengaman tambahan: sekali per 6 jam per instans fungsi.
- Jalur ini hanya menulis ke Drive. Kerugian terburuk dari pemicu yang tidak semestinya adalah pekerjaan Drive berulang, bukan kehilangan data.
