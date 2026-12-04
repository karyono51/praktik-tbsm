# Observasi UKK

Menu **Observasi UKK** (Admin dan Guru) berisi **4 lembar** observasi praktik Uji Kompetensi Keahlian, kode KM25.2.2.2, alokasi 20 menit, tahun pelajaran 2026/2027. Siswa tidak melihat menu ini. Di laci menu, **Observasi UKK** berada di kelompok **UKK** (setelah daftar UKK kelas), dan **Observasi LKPD Praktik** berada di kelompok **LKPD Praktik** (setelah daftar kelas).

| Lembar | Judul tugas | Aspek |
|---|---|---|
| Observasi 1 | Perawatan Berkala Engine Injeksi 4 Tak (Honda Vario KZR) | 26 (4+16+3+3) |
| Observasi 2 | Perawatan Berkala Sistem CVT (Honda Beat Pop) | 19 (4+9+3+3) |
| Observasi 3 | Perawatan Berkala Sistem Rem (Honda Supra X 125 Karburator) | 23 (4+13+3+3) |
| Observasi 4 | Perawatan Berkala Sistem Kelistrikan Bodi (Honda Supra Fit) | 20 (4+10+3+3) |

Lembar kelas lain (muncul bila rombel tingkat itu dipilih):

| Lembar | Tingkat | Judul tugas | Aspek |
|---|---|---|---|
| Observasi X-1 | X | Pengukuran Tegangan Baterai Tanpa Beban | 9 |
| Observasi XI-1 | XI | Pemeriksaan Komponen Sistem CVT (Honda Beat Pop), 30 menit | 20 (4+10+3+3) |

Pilih lembar lewat kolom **Lembar observasi** di atas daftar, lalu ketuk **+ Observasi baru**. Setiap kartu di daftar menampilkan nama lembarnya.

## Isi lembar
- Identitas: nama siswa (pilih dari akun Siswa atau ketik manual), NIS, kelas, tanggal, penguji.
- Tiap lembar terdiri dari 4 bagian (A Persiapan 4, B Proses kerja sesuai lembar, C K3 dan lingkungan 3, D Hasil dan waktu 3). Tiap aspek dinilai dengan skala **1-4** (lihat bagian Penilaian), dengan keterangan opsional. Spesifikasi (mis. 12,3-12,8 V, idle 1.700 ± 100 rpm) tampil sebagai petunjuk di bawah aspek.
## Penilaian (skala 1-4)
Untuk setiap aspek penguji memilih tombol **1-4**, lalu mengisi **nilai** sesuai rentang skala yang dipilih. Di bawah tombol tampil keterangan rentang, dan kolom nilai menolak angka di luar rentang.

| Tombol | Kesimpulan | Rentang nilai yang boleh diisi |
|---|---|---|
| 1 | Belum Kompeten | 0-60 (<61) |
| 2 | Cukup Kompeten | 61-74 |
| 3 | Kompeten | 75-90 |
| 4 | Sangat Kompeten | 91-100 |

- **Nilai akhir = jumlah nilai semua aspek / N** (N = jumlah aspek lembar, dibulatkan ke bilangan bulat).
- Kesimpulan akhir memakai rentang yang sama pada nilai akhir: 91-100 Sangat Kompeten, 75-90 Kompeten, 61-74 Cukup Kompeten, di bawah 61 Belum Kompeten.
- Observasi hanya bisa disimpan bila semua aspek sudah punya skala dan nilai yang valid.
- Payload baru: `v:2`, `nilai` (angka per aspek), `lvl` (skala 1-4 per aspek).
- Observasi lama (tanpa `v`, format Kompeten/Belum Kompeten) tetap bisa dilihat dan diunduh sebagaimana tersimpan. Bila diubah, aspeknya harus diisi ulang dengan skala 1-4.
- Kesimpulan selalu dihitung dari nilai, sehingga observasi lama (yang dulu memakai KKM) otomatis tampil sesuai kriteria baru.

## Hak akses dan penyimpanan
- Admin melihat dan mengelola semua observasi UKK; Guru hanya miliknya sendiri.
- Memakai koleksi `observasi` yang sama dengan observasi lain, dengan `tipe` = `ukk`. Lembar yang dipakai disimpan di dalam `payload` (kunci `lembar`: `vario`, `cvt`, `rem`, `bodi`); data lama tanpa kunci ini otomatis dibaca sebagai `vario`. Tidak ada perubahan skema Appwrite. Sinkron, antrean offline, dan Cek sinkronisasi ikut berlaku.
- Observasi UKK tidak muncul di Observasi guru maupun Observasi LKPD Praktik.

## Ekspor
- **PDF** per observasi, mengikuti lembar UKK: kotak RAHASIA dan Paket (Paket mengacu pada pengaturan paket UKK (FORM_UKK.paket), semua lembar = P1), judul *Uji Kompetensi Keahlian*, identitas (termasuk tipe kendaraan), 13 kotak Nomor Peserta (NIS), tabel aspek (No urut, Aspek, Capaian berisi langsung Belum Kompeten / Cukup Kompeten / Kompeten / Sangat Kompeten tanpa angka skala, Nilai, Keterangan), lalu pengesahan:
  - **NILAI** (nilai akhir dan kesimpulan) di kiri.
  - **PENGUJI** di kanan, tanpa border (hanya garis tanda tangan); nama penguji dicetak tepat di atas garis: **Penguji 1** = nama akun yang mengisi observasi (akun login, otomatis terisi di kolom Penguji), **Penguji 2** = **Tim AHASS**. Tempat dan tanggal mengikuti pengaturan UKK (Sumedang).
- **Excel rincian aspek**: satu sheet per lembar yang sudah berisi data, nilai tiap aspek.
- **Rekap nilai** (tombol *Rekap nilai* di daftar): satu kartu per siswa dengan nilai tiap lembar (observasi terbaru per lembar), rata-rata dari lembar yang sudah dinilai, dan kesimpulan. Bisa difilter per kelas.
- **Excel rekap nilai** (tombol *Unduh rekap nilai (Excel)* di halaman Rekap): sheet **Rekap Nilai** (siswa x lembar, rata-rata, kesimpulan), **Daftar Observasi** (semua observasi lengkap dengan Penguji 1 dan 2, jumlah nilai, N, nilai), dan **Ringkasan** (jumlah siswa per kesimpulan, rata-rata per lembar). Mengikuti filter kelas.
- **Footer** tiap halaman: kiri `paket-tahun pelajaran` (contoh P1-2026/2027), tengah `Hak Cipta pada Kemendikdasmen`, kanan `PP. halaman/jumlah halaman`.
- Admin merekap semua observasi; Guru hanya miliknya sendiri.

## Berkas
- Baru: `js/observasi-ukk.js`, `docs-OBSERVASI-UKK.md`.
- Terdaftar di `index.html` (satu baris script) dan `service-worker.js` (daftar cache, versi `tbsm-v90`).

## Pembaruan: 4 lembar
- `js/observasi-ukk.js` diubah menjadi registri lembar (`OBU.lembar`, `obuLb`, `obuKey`). Lembar 2-4 diambil dari berkas Observasi_2, _3, _4.
- `service-worker.js` naik ke `tbsm-v97`; `index.html` memuat `observasi-ukk.js?v=96` dan `css/app.css?v=90`.

## Nilai unit UKK (v100): aturan angka
`js/ukk-aturan.js` memuat aturan angka per butir (`UKK_ATURAN`, kunci = ID butir, mis. `UKK-1-0`) dan menggantikan hitungan `calc()` untuk unit UKK bila Hasil aktual dan Catatan ikut dikirim.
- Butir berangka: sistem membaca angka dari Hasil aktual (koma = desimal, 1.700 = 1700) dan menentukan status yang benar. Dapat nilai bila status pilihan siswa sama dengan yang benar; bila Tidak sesuai, Catatan wajib terisi. Nilai tepat di batas = Sesuai.
- Butir tanpa angka: dapat nilai bila Hasil aktual, Status, dan Catatan terisi. Butir tanpa aturan di `UKK_ATURAN` otomatis tanpa angka.
- Butir campuran (`tk:1`): Hasil aktual harus memuat teks selain angka dan satuan.
- Nilai unit = persentase butir yang dapat nilai; Kompeten bila >= KKM (butir kritis tidak dipakai).
- Aturan terikat ID butir (`UKK-n-k`): bila urutan butir unit diedit di editor UKK, aturan harus disesuaikan.
- Form menampilkan petunjuk isian pada kolom Hasil aktual dan keterangan "Perlu: ..." di bawah Catatan.

## Pembaruan: menu dan penamaan
- Menu **Observasi UKK** dipindah ke kelompok UKK; menu **Observasi LKPD Praktik** (sebelumnya Observasi praktik siswa) dipindah ke kelompok LKPD Praktik. Pengelompokan diatur di `js/menu-dasbor.js` (opsi `post`).
- Penamaan lama diganti di menu, kartu beranda, ubin, judul halaman, PDF, sheet dan nama berkas Excel (`Rekap_Observasi_LKPD_Praktik`), README dan dokumen. Nama internal (`observasi-siswa`, `tipe` = `siswa`) tidak diubah agar data lama tetap terbaca.
- `service-worker.js` naik ke `tbsm-v101`.
- Kelompok menu di laci (LKPD Praktik, UKK, Soal dan ujian, Penilaian dan acuan, Administrasi, Akun dan aplikasi) kini dapat dibuka/ditutup dengan mengetuk judulnya. Default tertutup, kecuali kelompok yang berisi menu yang sedang dibuka. Buka/tutup manual diingat selama menu aktif sama (`js/menu-dasbor.js`); Tombol **Keluar** dipisah dari kelompok Akun dan aplikasi sehingga selalu terlihat. `service-worker.js` naik ke `tbsm-v103`.

## Pembaruan: menu dan tombol
- **Judul kelompok menu** selebar laci, tinggi 44 px, dengan jumlah isi dan panah. Default tertutup kecuali kelompok yang berisi menu aktif. Kelompok yang dibuka manual diingat di perangkat (per akun); kelompok menu aktif selalu terbuka saat menu itu dibuka.
- **Terakhir dibuka**: sampai 3 menu terakhir tampil di bawah Beranda (disimpan di perangkat, per akun).
- **Baris menu** lebih padat (ikon 38 px) dan subjudul satu baris. **Keluar** tetap terlihat. Fokus keyboard terkunci di dalam laci saat terbuka.
- **Beranda**: ubin **Observasi UKK** untuk Admin dan Guru. Untuk 7 ubin (Admin), ubin Menu melebar satu baris penuh.
- **Form Observasi UKK**: bar tetap di bawah layar berisi jumlah terisi, nilai sementara, tombol **Belum diisi** (gulir ke aspek yang belum lengkap, disorot) dan **Simpan**. Simpan yang gagal karena belum lengkap juga menggulir ke aspek itu.
- **Warna skala 1-4**: 1 merah, 2 kuning, 3 hijau, 4 hijau dengan cincin; label Sangat Kompeten di rekap dan daftar berwarna hijau penuh.
- **Daftar**: tombol utama Observasi baru, lalu Rekap nilai dan menu **Ekspor** (Rekap nilai Excel, Rincian aspek Excel). Tombol PDF dan Excel menampilkan "Menyiapkan..." selama diproses. Tombol aksi tingginya minimal 42 px.
- Urutan skrip: `observasi-ukk.js` dimuat sebelum `menu-dasbor.js` agar baris menunya ikut dikelompokkan. `service-worker.js` naik ke `tbsm-v104`.

## Nilai Akhir UKK (menu "Nilai Akhir UKK")
`js/ukk-akhir.js`: rekap per siswa dari nilai unit UKK (hasil Penilaian terbaik tiap unit; Latihan tidak dihitung) dan nilai Observasi UKK terbaru tiap lembar.
- Pasangan: UKK-1 + Observasi 1 (Engine), UKK-2 + Observasi 2 (CVT), UKK-3 + Observasi 3 (Rem), UKK-4 + Observasi 4 (Bodi).
- Nilai pasangan = bobot unit x nilai unit + bobot observasi x nilai observasi (bawaan 40 : 60). Bobot unit diubah admin di halaman ini (observasi = 100 dikurangi bobot unit), tersimpan di perangkat (`tbsm-ukk-bobot`).
- Nilai akhir = rata-rata nilai pasangan yang lengkap; "lengkap" bila keempat pasangan lengkap, selain itu "sementara". Kesimpulan mengikuti tabel konversi 91-100 / 75-90 / 61-74 / <61.
- Remedial: pasangan di bawah 61 mengulang unit dan observasinya; nilai unit memakai hasil terbaik, jadi hasil remedial yang lebih tinggi otomatis menggantikan yang lama.
- Siswa dicocokkan lewat akun (ID), bila tidak ada lewat nama. Guru hanya melihat observasi miliknya, jadi rekap lengkap paling cocok dilihat admin. Unduhan Excel tersedia.

Layar hasil unit UKK kini menampilkan alasan tiap butir yang belum dapat nilai ("Belum lengkap: ..." atau "Status tidak cocok dengan hasil aktual dan standar"), termasuk butir yang bertanda Wajib.

## Pilih rombel dulu
- Kolom **Rombel / Kelas** kini di paling atas dan awalnya kosong (*Pilih rombel / kelas dulu*).
- Sebelum rombel dipilih, lembar observasi, info tugas, statistik, daftar, dan tombol **+ Observasi baru** disembunyikan; tampil petunjuk singkat.
- Setelah rombel dipilih, daftar lembar menyesuaikan tingkat kelas, lalu observasi bisa dibuat.

## Tata kelola observasi per unit
- Edit isi unit, tab **Observasi**: **Satu paket**, **Berpasangan**, atau **Tanpa observasi**, lalu pilih lembar setingkat. Satu lembar hanya untuk satu unit pada sekolah yang sama.
- Bawaan: UKK-1..4, UKK-X-1, dan UKK-XI-1 Berpasangan dengan lembar masing-masing. Unit buatan sendiri dan duplikat: Tanpa observasi.
- Identitas lembar observasi (layar dan PDF) mengikuti unit, termasuk alokasi waktu dan tempat. Perubahan unit juga berlaku pada observasi lama.
- Satu paket: nilai gabungan tampil di detail dan PDF observasi (bobot dari halaman Nilai Akhir UKK).
- Nilai Akhir UKK memakai daftar unit menurut kelas dan sekolah siswa, termasuk kelas X.
- Berkas: `js/ukk-observasi.js`.

## Unit UKK kelas XI: Pemeriksaan Komponen Sistem CVT (UKK-XI-1)
- Unit `UKK-XI-1` (kelas XI, Honda Beat Pop, 30 menit, 10 butir) di `js/data.js`, berpasangan dengan lembar **Observasi XI-1** (`cvt11`, 20 aspek, `js/observasi-ukk.js`; pasangan bawaan di `UO_BAWAAN`, `js/ukk-observasi.js`). Muncul di menu UKK Kelas XI; Nilai Akhir UKK kelas XI memakai pasangan ini (bobot unit:observasi bawaan 40:60).
- Beda dengan UKK-2 (kelas XII, perawatan berkala): fokus pemeriksaan dan pengukuran tiap komponen CVT, lalu butir terakhir **Keputusan kondisi komponen dan tindak lanjut** (Layak pakai atau Ganti menurut batas servis, roller dan kanvas satu set).
- Acuan angka sama dengan UKK-2 dan LKPD XI-3 (`docs-SOAL-HOTS-CVT.md`): V-belt 18,5 mm (batas servis 17,5), roller 17,92-18,08 mm (batas 17,3) bobot 15 g, kanvas batas 2,0 mm, mangkok kopling 112,0-112,2 mm (batas 112,5), per CVT 127,5 mm (batas 124,7). **Bila manual unit di sekolah berbeda, sesuaikan angka di `UKK_ATURAN`, `data.js`, dan `observasi-ukk.js`.**
- Aturan angka (`js/ukk-aturan.js`): butir 2, 3, 4, 7, 8 berangka (`UKK-XI-1-1`, `-2`, `-3`, `-6`, `-7`); butir 3 dan 8 campuran (angka dan kondisi pegas). Keputusan memakai batas servis, bukan rentang standar. Butir 1, 5, 6, 9, 10 tanpa angka (Hasil aktual, Status, dan Catatan terisi).
- Kode SKKNI unit 027 ditandai usulan (perlu verifikasi), seperti UKK-X-1.

## Prasyarat praktik
Unit UKK-X-1 dan UKK-XI-1 memiliki prasyarat praktik sebelum siswa memulai unit (bukan bagian nilai pasangan unit dan observasi). Lihat `docs-UKK-GERBANG.md`.

## Editor lembar observasi (kelas X dan XI)
`js/observasi-editor.js`. Admin dan Guru (izin `observasi`) dapat menyusun sendiri lembar observasi kelas X dan XI. Lembar kelas XII (Observasi 1-4) tetap bawaan dan tidak dapat diubah.

**Membuka**
- Daftar Observasi UKK, setelah rombel dipilih: tombol **Kelola lembar** (daftar lembar X dan XI, status Bawaan, Diubah, atau Buatan guru, unit yang memakai, jumlah observasi tersimpan).
- Edit isi unit, tab **Observasi** (unit kelas X dan XI): **Edit lembar ini** dan **+ Buat lembar baru**. Lembar baru dari sini otomatis terpilih untuk unit itu (mode Tanpa observasi menjadi Berpasangan).

**Yang dapat diubah**: nama lembar, judul tugas, alokasi waktu (menit), tipe kendaraan atau alat, judul dan urutan bagian, tambah atau hapus bagian, serta teks, petunjuk, urutan (antar bagian juga), tambah, dan hapus aspek. Nomor aspek selalu berurutan menurut posisi.

**Batas**: 1-8 bagian, 3-60 aspek, nama dan judul bagian maks. 80 karakter, judul tugas maks. 180, teks aspek maks. 200, petunjuk maks. 300, waktu 1-600 menit, nama lembar tidak boleh sama dengan lembar lain.

**Lembar baru**: susunan standar (A Persiapan 4 aspek, B Proses kerja 1 aspek kosong, C K3 dan lingkungan 3, D Hasil dan waktu 3) atau salinan lembar setingkat. Belum tersimpan sampai **Simpan lembar**. Satu lembar hanya boleh dipakai satu unit pada sekolah yang sama (aturan Observasi per unit tidak berubah). Lembar yang belum dihubungkan ke unit belum muncul di pilihan lembar pada daftar Observasi UKK.

**Kembalikan bawaan** (khusus Observasi X-1 dan XI-1 yang pernah diubah): isi kembali ke aslinya. **Hapus lembar** (khusus lembar buatan): ditolak bila masih dipakai unit; bila lolos, lembar diarsipkan sehingga observasi lama tetap terbaca dan tercetak.

**Nilai lama aman**: tiap aspek punya ID tetap. Mengubah teks, urutan, atau nomor tidak menggeser nilai observasi yang sudah diisi. Menambah atau menghapus aspek mengubah N (pembagi nilai akhir); observasi lama dihitung ulang saat dibuka (nilai tersimpan di daftar baru berubah setelah observasi itu disimpan ulang). Editor memberi peringatan dan meminta konfirmasi bila sudah ada observasi tersimpan.

**Penyimpanan**: dokumen `jenis:'obsukk'` di koleksi `lkpd_modules` (id `OBSUKK-<kode lembar>`, status draft, sehingga siswa tidak membacanya), ikut sinkronisasi dan antrean offline, tanpa perubahan skema Appwrite. `reset:true` = kembali ke bawaan, `dihapus:true` = lembar buatan diarsipkan. Draf otomatis di perangkat: `tbsm-obs-editor-draft:<kode>`.

**Catatan**: lembar dipakai bersama semua sekolah (judul, waktu, dan kendaraan di layar dan PDF tetap mengikuti unit yang terhubung). Excel rekap memuat satu kolom per lembar yang terdaftar, termasuk lembar buatan.

## Unit UKK kelas XI: Pemeriksaan Celah Klep (UKK-XI-2 Honda Supra Fit, UKK-XI-3 Suzuki Smash)
- Dua unit baru di `js/data.js` (kelas XI, 30 menit, 10 butir, butir 9 kritis): `UKK-XI-2` **Honda Supra Fit** dan `UKK-XI-3` **Suzuki Smash**. Urutan butir: persiapan (mesin dingin), membuka tutup, piston TMA langkah kompresi, celah IN, celah EX, penyetelan, ukur ulang setelah locknut dikencangkan, kondisi rocker arm dan adjuster, pemasangan, keputusan dan tindak lanjut.
- Berpasangan dengan lembar **Observasi XI-2** (`klep11a`) dan **Observasi XI-3** (`klep11b`), masing-masing 20 aspek (4+10+3+3) di `js/observasi-ukk.js`; pasangan bawaan di `UO_BAWAAN` (`js/ukk-observasi.js`).
- Aturan angka (`js/ukk-aturan.js`): butir 4 (IN), 5 (EX), dan 7 (IN; EX setelah disetel) berangka dengan rentang. Celah di luar rentang (terlalu rapat atau terlalu longgar) harus diputuskan Tidak sesuai dan Catatan tindakan wajib terisi.
- Prasyarat praktik: 5 soal tiap unit (3 PG, 1 PG kompleks, 1 PG kategori) di `UKK_GERBANG` (`js/ukk-gerbang.js`); dapat diganti lewat Editor prasyarat.

| Unit | Motor | Celah IN dan EX (mesin dingin) | Rentang dalam aturan |
|---|---|---|---|
| UKK-XI-2 | Honda Supra Fit | 0,05 ± 0,02 mm | 0,03 sampai 0,07 mm |
| UKK-XI-3 | Suzuki Smash | 0,07 mm (toleransi ± 0,02 mm dipakai sebagai acuan) | 0,05 sampai 0,09 mm |

**Verifikasi angka.** Supra Fit 0,05 ± 0,02 mm mengacu ke tabel setelan klep Honda (Buku Pedoman Reparasi AHASS, dikutip situs dealer). Smash 0,07 mm bersumber dari daftar sekunder (Moladin); toleransi ± 0,02 mm adalah asumsi. **Cocokkan ke buku manual Suzuki Smash sebelum dipakai untuk UKK.** Untuk mengubah angka: `js/ukk-aturan.js` (kunci `UKK-XI-3-3`, `-4`, `-6`), teks standar di `js/data.js` (unit `UKK-XI-3`), soal di `js/ukk-gerbang.js` (kunci `UKK-XI-3`), dan keterangan lembar `klep11b` di `js/observasi-ukk.js`. Standar tiap butir juga dapat diubah dari editor unit.
- Uji: `tools/uji-ukk-xi2-xi3.mjs` (38). Uji `uji-ukk-xi1.mjs` dan `uji-observasi-editor.mjs` disesuaikan (8 unit UKK, 8 lembar bawaan).

## Lembar kosong (PDF)
- Di daftar Observasi UKK (setelah rombel dipilih), tombol **Lembar kosong** di samping **+ Observasi baru**: **Lembar ini (PDF)** atau **Semua lembar tingkat ini (PDF)** (satu PDF, tiap lembar mulai di halaman baru).
- Format sama dengan PDF observasi (kotak RAHASIA dan Paket, 13 kotak NIS, tabel aspek, kotak NILAI dan PENGUJI, footer), tetapi nama, kelas, tanggal, nilai, kesimpulan, dan tanda tangan dikosongkan untuk diisi tangan. Tidak ada data yang disimpan.
- Nama sekolah, kode, tahun pelajaran, dan kota tanda tangan mengikuti sekolah aktif (Darul Fatwa: Sumedang, Medina: Bandung). Penguji 2 tetap Tim AHASS.
- Kode: `obuPdfKosong` di `js/observasi-ukk.js`; `obuPdf` dipecah menjadi `obuPdfLembar` dan `obuPdfFooter` (isi PDF observasi tersimpan tidak berubah).

## Edit lembar kelas XII dan kriteria penilaian
- **Lembar XII (Observasi 1-4)** kini dapat diedit di **Kelola lembar** (tombol di daftar Observasi UKK) dan dari Edit isi unit, tab Observasi, seperti lembar X dan XI: nama, judul, bagian, aspek, petunjuk, urutan, tambah dan hapus aspek, **Kembalikan bawaan**. ID aspek tetap (`u1`...), jadi nilai observasi lama tidak bergeser. Lembar baru juga bisa dibuat untuk kelas XII (`OBE.TK = X, XI, XII`).
- Judul tugas, alokasi waktu, dan tipe kendaraan di layar dan PDF tetap mengikuti **unit UKK** yang terhubung (aturan lama); yang berubah lewat editor adalah susunan bagian dan aspek.
- **Kriteria penilaian**: kartu di atas daftar Kelola lembar, tombol **Atur kriteria** (admin, izin `kkm`; yang lain **Lihat kriteria**). Tiga batas bawah: Cukup Kompeten (bawaan 61), Kompeten (75), Sangat Kompeten (91). Aturan: bilangan bulat, 1 <= Cukup < Kompeten < Sangat <= 100. Pratinjau rentang tampil langsung; **Kembalikan bawaan** tersedia.
- Berlaku untuk: rentang skala 1-4 di form, kesimpulan akhir observasi, rekap, PDF dan Excel, Nilai Akhir UKK (batas remedial = batas Cukup Kompeten). Disimpan di dokumen `OBSUKK-kriteria` (`jenis:'obsukk'`, `k:'kriteria'`, `kri:[a,b,c]`) pada koleksi `lkpd_modules`; tanpa perubahan skema Appwrite dan tidak tampil di daftar LKPD.
- **Observasi lama aman**: observasi baru menyimpan salinan batas (`payload.kr`). Rentang nilai aspek observasi lama tetap memakai batas saat dibuat (tanpa `kr` = 61/75/91), sehingga nilai akhirnya tidak bergeser. Kesimpulan akhir ditampilkan dengan kriteria yang berlaku sekarang. Bila observasi lama diubah setelah kriteria berganti, aspek di luar rentang baru perlu diisi ulang (ada catatan di form).
- Berkas: `js/observasi-ukk.js` (`OBU_KRI`, `obuKriSet`, `obuKriOk`, `obuKriTeks`), `js/observasi-editor.js`, `js/ukk-akhir.js`, `tools/uji-observasi-editor.mjs` (127 pemeriksaan).
