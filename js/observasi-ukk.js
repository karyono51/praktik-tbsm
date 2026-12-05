/* observasi-ukk.js: Lembar Observasi UKK, 4 lembar: Engine Injeksi (Vario KZR), Sistem CVT (Beat Pop), Sistem Rem (Supra X 125), Kelistrikan Bodi (Supra Fit).
   Untuk Admin dan Guru (penguji). Menu terpisah dari Observasi guru dan Observasi LKPD Praktik; berkas observasi.js tidak diubah.
   Penyimpanan: koleksi dan kunci yang sama dengan observasi lain (S.observasi, koleksi `observasi`) dengan tipe = 'ukk',
   sehingga sinkron Appwrite, antrean offline, hak akses (Admin semua, Guru miliknya), dan Cek sinkronisasi ikut berlaku. */
var OBU={
 meta:{tahun:'2026/2027',get satuan(){return schNama()},konsentrasi:'Teknik Bisnis Sepeda Motor',kode:'KM25.2.2.2',waktu:'20 Menit',penguji2:'Tim AHASS',unit:{vario:'Honda Vario KZR',cvt:'Honda Beat Pop',rem:'Honda Supra X 125 Karburator',bodi:'Honda Supra Fit',tegangan:'Baterai sepeda motor / mobil',cvt11:'Honda Beat Pop'}},
 lembar:[{"k": "vario", "nama": "Observasi 1 · Engine Injeksi (Vario KZR)", "judul": "Perawatan Berkala Engine Injeksi 4 Tak (Honda Vario KZR)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", ""], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", ""], [3, "Memeriksa kondisi alat ukur sebelum dipakai", ""], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", ""]]}, {"g": "B. Proses kerja (16 item)", "t": [[5, "Memeriksa tegangan baterai", "Siswa memeriksa tegangan baterai; standar: 12,3–12,8 V."], [6, "Memeriksa kuantitas dan kualitas oli mesin", "Siswa memeriksa kuantitas dan kualitas oli mesin; standar: 0,8 L (level diantara Empty dan Full); Bersih; Kental."], [7, "Memeriksa dan ganti oli transmisi matic (final drive) sesuai takaran", "Siswa memeriksa dan ganti oli transmisi matic (final drive) sesuai takaran; standar: 0,12 L, bersih dan kental."], [8, "Memeriksa saringan oli (kasa dan sentrifugal)", "Siswa memeriksa saringan oli (kasa dan sentrifugal); standar: Bersih; Tidak tersumbat."], [9, "Memeriksa level dan kondisi air radiator/coolant", "Siswa memeriksa level dan kondisi air radiator/coolant; standar: 0,51 L (level di antara batas atas dan bawah)."], [10, "Memeriksa celah klep", "Siswa memeriksa celah klep; standar: IN 0,10 ± 0,02 mm; EX 0,24 ± 0,02 mm."], [11, "Memeriksa filter udara", "Siswa memeriksa filter udara; standar: Bersih; Tidak sobek."], [12, "Memeriksa kondisi dan celah busi", "Siswa memeriksa kondisi dan celah busi; standar: 0,8–0,9 mm."], [13, "Memeriksa putaran idle speed", "Siswa memeriksa putaran idle speed; standar: 1.700 ± 100 rpm."], [14, "Memeriksa jarak main bebas handel gas (throttle)", "Siswa memeriksa jarak main bebas handel gas (throttle); standar: Jarak main bebas handel gas 2–6 mm."], [15, "Memeriksa saluran dan tekanan bahan bakar", "Siswa memeriksa saluran dan tekanan bahan bakar; standar: Tekanan 294 kPa; tidak bocor."], [16, "Memeriksa kode kerusakan sistem injeksi, lalu reset kerusakan", "Siswa memeriksa kode kerusakan sistem injeksi, lalu reset kerusakan; standar: Tidak ada kode kerusakan setelah reset."], [17, "Memeriksa kebocoran oli shock depan", "Siswa memeriksa kebocoran oli shock depan; standar: Tidak bocor."], [18, "Memeriksa kerja (tekan-lepas) shock depan", "Siswa memeriksa kerja (tekan-lepas) shock depan; standar: Bekerja halus; Tidak macet."], [19, "Memeriksa kebocoran shock belakang", "Siswa memeriksa kebocoran shock belakang; standar: Tidak bocor."], [20, "Memeriksa kerja (tekan-lepas) shock belakang", "Siswa memeriksa kerja (tekan-lepas) shock belakang; standar: Bekerja halus; Tidak macet."]]}, {"g": "C. K3 dan lingkungan", "t": [[21, "Menerapkan K3 selama bekerja", ""], [22, "Menangani oli bekas dan limbah dengan benar", ""], [23, "Merapikan dan membersihkan area kerja serta alat setelah selesai", ""]]}, {"g": "D. Hasil dan waktu", "t": [[24, "Menyelesaikan pekerjaan dalam 20 menit", ""], [25, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", ""], [26, "Menarik kesimpulan sesuai standar/spesifikasi", ""]]}]}, {"k": "cvt", "nama": "Observasi 2 · Sistem CVT (Beat Pop)", "judul": "Perawatan Berkala Sistem CVT (Honda Beat Pop)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", ""], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", ""], [3, "Memeriksa kondisi alat ukur sebelum dipakai", ""], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", ""]]}, {"g": "B. Proses kerja (9 item)", "t": [[5, "Melepas komponen CVT", "Siswa melepas komponen CVT; standar: Sesuai prosedur, komponen tidak rusak."], [6, "Memeriksa lebar dan keausan V-belt", "Siswa memeriksa lebar dan keausan V-belt; standar: Batas servis 17,5 mm."], [7, "Memeriksa diameter dan keausan roller weight", "Siswa memeriksa diameter dan keausan roller weight; standar: Batas servis 17,3 mm."], [8, "Memeriksa kampas weight set clutch (kopling otomatis)", "Siswa memeriksa kampas weight set clutch (kopling otomatis); standar: Batas servis 2,0 mm."], [9, "Memeriksa kerataan permukaan puli primer", "Siswa memeriksa kerataan permukaan puli primer; standar: Rata; Tidak aus."], [10, "Memeriksa kerataan permukaan puli sekunder", "Siswa memeriksa kerataan permukaan puli sekunder; standar: Rata; Tidak aus."], [11, "Memeriksa diameter dalam dan keausan mangkok kopling CVT", "Siswa memeriksa diameter dalam dan keausan mangkok kopling CVT; standar: Batas servis 112,5 mm."], [12, "Memeriksa panjang bebas dan kekenduran per CVT", "Siswa memeriksa panjang bebas dan kekenduran per CVT; standar: Batas servis 124,7 mm."], [13, "Memasang komponen CVT", "Siswa memasang komponen CVT; standar: Sesuai prosedur, torsi baut sesuai buku manual."]]}, {"g": "C. K3 dan lingkungan", "t": [[14, "Menerapkan K3 selama bekerja", ""], [15, "Menangani oli bekas dan limbah dengan benar", ""], [16, "Merapikan dan membersihkan area kerja serta alat setelah selesai", ""]]}, {"g": "D. Hasil dan waktu", "t": [[17, "Menyelesaikan pekerjaan dalam 20 menit", ""], [18, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", ""], [19, "Menarik kesimpulan sesuai standar/spesifikasi", ""]]}]}, {"k": "rem", "nama": "Observasi 3 · Sistem Rem (Supra X 125)", "judul": "Perawatan Berkala Sistem Rem (Honda Supra X 125 Karburator)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", ""], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", ""], [3, "Memeriksa kondisi alat ukur sebelum dipakai", ""], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", ""]]}, {"g": "B. Proses kerja (13 item)", "t": [[5, "Memeriksa kekenduran drive chain dan periksa kondisi sprocket", "Siswa memeriksa kekenduran drive chain dan periksa kondisi sprocket; standar: 25–35 mm."], [6, "Memeriksa jarak main bebas handel rem depan", "Siswa memeriksa jarak main bebas handel rem depan; standar: 10–20 mm."], [7, "Memeriksa ketebalan kampas rem depan (pad)", "Siswa memeriksa ketebalan kampas rem depan (pad); standar: Batas servis 2 mm."], [8, "Memeriksa kondisi serta ukur ketebalan dan keolengan piringan rem depan (disc)", "Siswa memeriksa kondisi serta ukur ketebalan dan keolengan piringan rem depan (disc); standar: Batas servis 3,0 mm; keolengan maks. 0,30 mm."], [9, "Memeriksa level dan kondisi minyak rem depan", "Siswa memeriksa level dan kondisi minyak rem depan; standar: Level di antara batas, tidak keruh."], [10, "Memeriksa kebocoran selang, kaliper, dan master rem depan", "Siswa memeriksa kebocoran selang, kaliper, dan master rem depan; standar: Tidak bocor."], [11, "Memeriksa jarak main bebas pedal rem belakang", "Siswa memeriksa jarak main bebas pedal rem belakang; standar: 20–30 mm."], [12, "Memeriksa indikator keausan kampas rem belakang", "Siswa memeriksa indikator keausan kampas rem belakang; standar: Tanda indikator belum mencapai batas."], [13, "Memeriksa jarak main bebas pedal rem belakang", "Siswa memeriksa jarak main bebas pedal rem belakang; standar: 20–30 mm."], [14, "Memeriksa diameter dalam tromol rem belakang (jangka sorong)", "Siswa memeriksa diameter dalam tromol rem belakang (jangka sorong); standar: Batas servis 111,0 mm."], [15, "Memeriksa kebebasan putaran stang kemudi", "Siswa memeriksa kebebasan putaran stang kemudi; standar: Berputar halus kiri-kanan, tidak seret."], [16, "Memeriksa kelonggaran bantalan kemudi", "Siswa memeriksa kelonggaran bantalan kemudi; standar: Tidak longgar, tidak berbunyi."], [17, "Memeriksa keolengan roda", "Siswa memeriksa keolengan roda; standar: Dalam batas servis (sesuai buku manual)."]]}, {"g": "C. K3 dan lingkungan", "t": [[18, "Menerapkan K3 selama bekerja", ""], [19, "Menangani oli bekas dan limbah dengan benar", ""], [20, "Merapikan dan membersihkan area kerja serta alat setelah selesai", ""]]}, {"g": "D. Hasil dan waktu", "t": [[21, "Menyelesaikan pekerjaan dalam 20 menit", ""], [22, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", ""], [23, "Menarik kesimpulan sesuai standar/spesifikasi", ""]]}]}, {"k": "bodi", "nama": "Observasi 4 · Kelistrikan Bodi (Supra Fit)", "judul": "Perawatan Berkala Sistem Kelistrikan Bodi (Honda Supra Fit)", "g": [{"g": "A. Persiapan", "t": [[1, "Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", ""], [2, "Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", ""], [3, "Memeriksa kondisi alat ukur sebelum dipakai", ""], [4, "Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", ""]]}, {"g": "B. Proses kerja (10 item)", "t": [[5, "Merangkai dan memeriksa nyala lampu jauh", "Siswa merangkai dan memeriksa nyala lampu jauh; standar: Menyala normal."], [6, "Merangkai dan memeriksa nyala lampu dekat", "Siswa merangkai dan memeriksa nyala lampu dekat; standar: Menyala normal."], [7, "Memeriksa kondisi bohlam dan soket lampu kepala", "Siswa memeriksa kondisi bohlam dan soket lampu kepala; standar: Daya bohlam sesuai buku manual; soket tidak meleleh/kotor."], [8, "Merangkai dan memeriksa nyala dan kedipan lampu sein kanan", "Siswa merangkai dan memeriksa nyala dan kedipan lampu sein kanan; standar: Menyala dan berkedip normal."], [9, "Merangkai dan memeriksa nyala dan kedipan lampu sein kiri", "Siswa merangkai dan memeriksa nyala dan kedipan lampu sein kiri; standar: Menyala dan berkedip normal."], [10, "Memeriksa kondisi flasher", "Siswa memeriksa kondisi flasher; standar: Berkedip teratur."], [11, "Memeriksa kondisi sakelar sein", "Siswa memeriksa kondisi sakelar sein; standar: Berfungsi kanan, kiri, dan netral."], [12, "Memeriksa sakelar starter", "Siswa memeriksa sakelar starter; standar: Ada kontinuitas saat ditekan."], [13, "Memeriksa relay starter", "Siswa memeriksa relay starter; standar: Kerja relay sesuai buku manual."], [14, "Merangkai dan memeriksa kerja motor starter", "Siswa merangkai dan memeriksa kerja motor starter; standar: Berputar normal, tidak lemah."]]}, {"g": "C. K3 dan lingkungan", "t": [[15, "Menerapkan K3 selama bekerja", ""], [16, "Menangani oli bekas dan limbah dengan benar", ""], [17, "Merapikan dan membersihkan area kerja serta alat setelah selesai", ""]]}, {"g": "D. Hasil dan waktu", "t": [[18, "Menyelesaikan pekerjaan dalam 20 menit", ""], [19, "Mengisi hasil pemeriksaan dengan jujur dan lengkap", ""], [20, "Menarik kesimpulan sesuai standar/spesifikasi", ""]]}]}],lb:{}
};
/* Lembar kelas X: Kegiatan 1 LKPD Arus, Tegangan, dan Hambatan (pengukuran tegangan baterai tanpa beban), tingkat X, 10 menit */
OBU.lembar.push({k:'tegangan',tk:'X',waktu:'10 Menit',nama:'Observasi X-1 · Tegangan Baterai (Kelas X)',judul:'Pengukuran Tegangan Baterai Tanpa Beban',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung); perhiasan dilepas',''],
  [2,'Memastikan kontak kunci OFF, mesin mati, dan tidak ada benda logam di atas baterai',''],
  [3,'Memeriksa multimeter dan kabel ukur; selector VDC pada rentang di atas 12 V; probe merah di jack V, hitam di COM','Kabel utuh, selector dan jack benar sebelum probe disentuhkan.']]},
 {g:'B. Proses kerja',t:[
  [4,'Memasang probe merah ke kutub positif dan probe hitam ke kutub negatif baterai','Voltmeter dipasang paralel; tidak ada probe yang menyentuh kedua kutub sekaligus.'],
  [5,'Mengukur tegangan baterai tanpa beban sebanyak 3 kali','Bacaan diambil apa adanya pada tiga pengukuran.'],
  [6,'Mencatat bacaan dan menghitung rata-rata (2 desimal)','Satuan volt dicantumkan.'],
  [7,'Membandingkan rata-rata dengan standar manual servis atau penguji, lalu memutuskan Sesuai atau Tidak sesuai','Standar dari manual servis, bukan dugaan.']]},
 {g:'C. Penutup',t:[
  [8,'Mengembalikan selector multimeter ke OFF, menggulung kabel, dan merapikan area kerja (5R)',''],
  [9,'Melaporkan hasil dan tindak lanjut (mis. baterai lemah perlu diisi atau diganti)','']]}
]});
/* Lembar kelas XI: Pemeriksaan Komponen Sistem CVT (Honda Beat Pop), tingkat XI, 30 menit. Angka acuan sama dengan UKK-2 dan LKPD XI-3. */
OBU.lembar.push({k:'cvt11',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-1 · Komponen Sistem CVT (Kelas XI)',judul:'Pemeriksaan Komponen Sistem CVT',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (SST, jangka sorong, timbangan, kunci torsi)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Jangka sorong menunjuk nol saat rahang menutup; timbangan menunjuk nol.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah/dudukan), engine mati dan dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Melepas cover dan komponen CVT','Siswa melepas cover dan komponen CVT sesuai urutan buku manual, memakai SST untuk pegas puli sekunder, tanpa merusak komponen.'],
  [6,'V-belt (lebar dan keausan)','Siswa memeriksa kondisi V-belt (retak, gosong, berminyak), mengukur lebarnya di beberapa titik, dan memakai nilai terkecil terhadap batas servis 17,5 mm (standar 18,5 mm).'],
  [7,'Roller weight (diameter dan keausan)','Siswa mengukur diameter roller 17,92–18,08 mm (batas servis 17,3 mm), menimbang bobot 15 g, dan membandingkan keenam roller.'],
  [8,'Weight set clutch (kanvas dan pegas)','Siswa mengukur tebal kanvas terhadap batas servis 2,0 mm dan memastikan pegas tidak patah atau lemah.'],
  [9,'Puli primer','Siswa memeriksa bidang puli tidak bergelombang atau tergores, serta boss dan bushing dalam batas servis sesuai buku manual.'],
  [10,'Puli sekunder','Siswa memeriksa bidang puli tidak bergelombang atau tergores, serta boss, bushing, dan alur luncur dalam batas servis sesuai buku manual.'],
  [11,'Mangkok kopling CVT (diameter dalam dan keausan)','Siswa mengukur diameter dalam mangkok kopling 112,0–112,2 mm dan memastikannya di bawah batas servis 112,5 mm.'],
  [12,'Per CVT (panjang bebas dan kekenduran)','Siswa mengukur panjang bebas per CVT 127,5 mm dan memastikannya di atas batas servis 124,7 mm.'],
  [13,'Memasang komponen CVT','Siswa memasang kembali komponen CVT sesuai urutan buku manual dan mengencangkan mur dengan kunci torsi sesuai manual.'],
  [14,'Memutuskan kondisi komponen dan tindak lanjut','Siswa memutuskan Layak pakai atau Ganti untuk tiap komponen menurut batas servis, menyebut alasannya, dan menyarankan penggantian roller dan kanvas satu set bila perlu.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (SST dipakai, tangan jauh dari bagian berputar)',''],
  [16,'Menangani oli bekas dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Lembar kelas XI: Pemeriksaan Celah Klep (Honda Supra Fit), tingkat XI, 30 menit. Angka acuan sama dengan UKK-XI-2. */
OBU.lembar.push({k:'klep11a',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-2 · Celah Klep Honda Supra Fit (Kelas XI)',judul:'Pemeriksaan Celah Klep',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (feeler gauge, kunci penyetel, kunci torsi, paking/O-ring cadangan)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Bilah feeler gauge lurus, tidak berkarat, dan ukuran terbaca jelas.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah), kontak OFF, transmisi netral, mesin dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Persiapan pemeriksaan: memastikan mesin dingin dan mengidentifikasi tipe motor','Siswa memastikan mesin dingin (sama dengan suhu ruang) dan mengacu ke buku manual Honda Supra Fit.'],
  [6,'Membuka tutup kepala silinder dan tutup lubang pemeriksaan','Siswa membuka tutup dengan urutan yang benar, mengelompokkan baut, dan memeriksa paking atau O-ring.'],
  [7,'Menempatkan piston di TMA langkah kompresi','Siswa memutar rotor sampai tanda T segaris tanda index dan tanda noken as sesuai buku manual, dan memastikan kedua rocker arm longgar (langkah kompresi).'],
  [8,'Mengukur celah klep IN','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,05 ± 0,02 mm (batas 0,03–0,07 mm).'],
  [9,'Mengukur celah klep EX','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,05 ± 0,02 mm (batas 0,03–0,07 mm).'],
  [10,'Menyetel celah klep bila di luar standar','Siswa mengendurkan locknut, memutar adjuster hingga feeler gauge sedikit tertahan, menahan adjuster saat locknut dikencangkan.'],
  [11,'Memeriksa ulang celah klep setelah locknut dikencangkan','Siswa mengukur ulang IN dan EX dan memastikan keduanya 0,03–0,07 mm.'],
  [12,'Memeriksa kondisi rocker arm, adjuster, dan ujung batang klep','Siswa memeriksa keausan, goresan, ulir adjuster, dan kebocoran oli.'],
  [13,'Memasang kembali tutup dan komponen','Siswa memasang paking atau O-ring, mengencangkan baut bersilang sesuai torsi buku manual, dan tidak ada komponen tertinggal.'],
  [14,'Memutuskan kondisi celah klep dan tindak lanjut','Siswa memutuskan Sesuai atau Tidak sesuai untuk tiap klep, menyebut tindakan dan alasannya.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (mesin dingin, tangan jauh dari bagian panas dan berputar)',''],
  [16,'Menangani oli bekas, kain kotor, dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Lembar kelas XI: Pemeriksaan Celah Klep (Suzuki Smash), tingkat XI, 30 menit. Angka acuan sama dengan UKK-XI-3. */
OBU.lembar.push({k:'klep11b',tk:'XI',waktu:'30 Menit',nama:'Observasi XI-3 · Celah Klep Suzuki Smash (Kelas XI)',judul:'Pemeriksaan Celah Klep',g:[
 {g:'A. Persiapan',t:[
  [1,'Memakai pakaian kerja dan APD (wearpack, sepatu tertutup, kacamata pelindung)',''],
  [2,'Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan (feeler gauge, kunci penyetel, kunci torsi, paking/O-ring cadangan)',''],
  [3,'Memeriksa kondisi alat ukur sebelum dipakai','Bilah feeler gauge lurus, tidak berkarat, dan ukuran terbaca jelas.'],
  [4,'Memposisikan sepeda motor dengan aman (standar tengah), kontak OFF, transmisi netral, mesin dingin','']]},
 {g:'B. Proses kerja (10 item)',t:[
  [5,'Persiapan pemeriksaan: memastikan mesin dingin dan mengidentifikasi tipe motor','Siswa memastikan mesin dingin (sama dengan suhu ruang) dan mengacu ke buku manual Suzuki Smash.'],
  [6,'Membuka tutup kepala silinder dan tutup lubang pemeriksaan','Siswa membuka tutup dengan urutan yang benar, mengelompokkan baut, dan memeriksa paking atau O-ring.'],
  [7,'Menempatkan piston di TMA langkah kompresi','Siswa memutar rotor sampai tanda T segaris tanda index dan tanda noken as sesuai buku manual, dan memastikan kedua rocker arm longgar (langkah kompresi).'],
  [8,'Mengukur celah klep IN','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,07 mm ± 0,02 mm (verifikasi buku manual Suzuki) (batas 0,05–0,09 mm).'],
  [9,'Mengukur celah klep EX','Siswa mengukur dengan feeler gauge dan membandingkan hasil dengan standar IN dan EX 0,07 mm ± 0,02 mm (verifikasi buku manual Suzuki) (batas 0,05–0,09 mm).'],
  [10,'Menyetel celah klep bila di luar standar','Siswa mengendurkan locknut, memutar adjuster hingga feeler gauge sedikit tertahan, menahan adjuster saat locknut dikencangkan.'],
  [11,'Memeriksa ulang celah klep setelah locknut dikencangkan','Siswa mengukur ulang IN dan EX dan memastikan keduanya 0,05–0,09 mm.'],
  [12,'Memeriksa kondisi rocker arm, adjuster, dan ujung batang klep','Siswa memeriksa keausan, goresan, ulir adjuster, dan kebocoran oli.'],
  [13,'Memasang kembali tutup dan komponen','Siswa memasang paking atau O-ring, mengencangkan baut bersilang sesuai torsi buku manual, dan tidak ada komponen tertinggal.'],
  [14,'Memutuskan kondisi celah klep dan tindak lanjut','Siswa memutuskan Sesuai atau Tidak sesuai untuk tiap klep, menyebut tindakan dan alasannya.']]},
 {g:'C. K3 dan lingkungan',t:[
  [15,'Menerapkan K3 selama bekerja (mesin dingin, tangan jauh dari bagian panas dan berputar)',''],
  [16,'Menangani oli bekas, kain kotor, dan limbah dengan benar',''],
  [17,'Merapikan dan membersihkan area kerja serta alat setelah selesai (5R)','']]},
 {g:'D. Hasil dan waktu',t:[
  [18,'Menyelesaikan pekerjaan dalam 30 menit',''],
  [19,'Mengisi hasil pemeriksaan dengan jujur dan lengkap',''],
  [20,'Menarik kesimpulan sesuai standar/spesifikasi','']]}
]});
/* Registri lembar: tiap lembar punya judul tugas, grup butir, dan daftar datar sendiri. Lembar lama (tanpa payload.lembar) = 'vario'. */
/* Aspek punya ID tetap (t[3], bila ada; bawaan = 'u'+nomor) supaya nilai observasi lama tidak bergeser saat urutan atau nomor aspek diubah di editor (js/observasi-editor.js). */
function obuBangun(L){
 L.tk=L.tk||'XII';
 L.grup=L.g.map(function(g){return {g:g.g,items:g.t.map(function(t){return {id:t[3]||'u'+t[0],no:t[0],t:t[1],d:t[2]}})}});
 L.flat=[];L.grup.forEach(function(g){g.items.forEach(function(i){i.g=g.g;L.flat.push(i)})});
 OBU.lb[L.k]=L;return L;
}
OBU.lembar.forEach(function(L){
 obuBangun(L);
});
function obuLb(k){return OBU.lb[k]||OBU.lb.vario}
function obuKey(r){var p=obsPay(r);return p.lembar&&OBU.lb[p.lembar]?p.lembar:'vario'}
var OU={mode:'list',d:null,ds:null,view:null,q:'',lembar:'vario',kel:'',rb:''};
ICO['observasi-ukk']=ICO.observasi;

/* Observasi bertipe 'ukk' tidak boleh muncul di daftar Observasi guru (obsTipe lama menganggap semua selain 'siswa' sebagai guru) */
obsTipe=function(r){return r&&r.tipe==='ukk'?'ukk':(r&&r.tipe==='siswa'?'siswa':'guru')};

/* Kriteria kesimpulan akhir dan nilai konversi: 91-100 Sangat Kompeten, 75-90 Kompeten, 61-74 Cukup Kompeten, di bawah 61 Belum Kompeten. */
/* Batas bawah Cukup Kompeten, Kompeten, dan Sangat Kompeten. Bawaan 61, 75, 91; admin dapat mengubahnya di Kelola lembar > Kriteria penilaian (js/observasi-editor.js). */
var OBU_KRI0=[61,75,91],OBU_KRI=OBU_KRI0.slice();
function obuKat(n,kr){n=+n||0;kr=kr||OBU_KRI;return n>=kr[2]?'Sangat Kompeten':n>=kr[1]?'Kompeten':n>=kr[0]?'Cukup Kompeten':'Belum Kompeten'}
function obuPill(k){return k==='Sangat Kompeten'?'ok sk':k==='Kompeten'?'ok':k==='Cukup Kompeten'?'warn':'bad'}
/* Skala per aspek: 1 Belum Kompeten (<61), 2 Cukup Kompeten (61-74), 3 Kompeten (75-90), 4 Sangat Kompeten (91-100).
   Penguji memilih skala lalu mengisi nilai dalam rentangnya. Nilai akhir = jumlah nilai semua aspek / N. Payload v:2 (nilai + lvl). Data lama (tanpa v) = Kompeten/Belum Kompeten. */
var OBU_LVL=[null,{k:'Belum Kompeten',min:0,max:60,ket:'<61'},{k:'Cukup Kompeten',min:61,max:74,ket:'61-74'},{k:'Kompeten',min:75,max:90,ket:'75-90'},{k:'Sangat Kompeten',min:91,max:100,ket:'91-100'}];
function obuRange(l,kr){if(!kr)return OBU_LVL[l];var r=[null,{min:0,max:kr[0]-1},{min:kr[0],max:kr[1]-1},{min:kr[1],max:kr[2]-1},{min:kr[2],max:100}];return r[l]||null}
/* Mengembalikan pesan galat, atau '' bila tiga batas sah (bilangan bulat, 1 <= a < b < c <= 100). */
function obuKriOk(b){
 if(!Array.isArray(b)||b.length!==3)return 'Isi ketiga batas.';
 for(var i=0;i<3;i++)if(typeof b[i]!=='number'||!isFinite(b[i])||b[i]!==Math.floor(b[i]))return 'Batas harus bilangan bulat.';
 if(b[0]<1)return 'Batas Cukup Kompeten minimal 1.';
 if(!(b[0]<b[1]&&b[1]<b[2]))return 'Urutan batas harus naik: Cukup < Kompeten < Sangat Kompeten.';
 if(b[2]>100)return 'Batas Sangat Kompeten maksimal 100.';
 return '';
}
/* Pasang batas ke OBU_LVL (diubah di tempat agar semua rujukan ikut). */
function obuKriSet(b){
 if(obuKriOk(b))b=OBU_KRI0;
 OBU_KRI=b.slice();
 OBU_LVL[1]={k:'Belum Kompeten',min:0,max:b[0]-1,ket:'<'+b[0]};
 OBU_LVL[2]={k:'Cukup Kompeten',min:b[0],max:b[1]-1,ket:b[0]+'-'+(b[1]-1)};
 OBU_LVL[3]={k:'Kompeten',min:b[1],max:b[2]-1,ket:b[1]+'-'+(b[2]-1)};
 OBU_LVL[4]={k:'Sangat Kompeten',min:b[2],max:100,ket:b[2]+'-100'};
}
/* mode 0: "Belum Kompeten (<61) | Cukup ..."; mode 1: bernomor skala untuk layar (HTML). */
function obuKriTeks(mode){
 return [1,2,3,4].map(function(i){var L=OBU_LVL[i];return (mode?i+' ':'')+L.k+' ('+(i===1&&mode?'&lt;'+OBU_KRI[0]:L.ket)+')'}).join(mode?', ':' | ');
}
function obuKriKes(){return OBU_KRI[2]+'-100 Sangat Kompeten, '+OBU_KRI[1]+'-'+(OBU_KRI[2]-1)+' Kompeten, '+OBU_KRI[0]+'-'+(OBU_KRI[1]-1)+' Cukup Kompeten, di bawah '+OBU_KRI[0]+' Belum Kompeten'}
function obuValid(l,v,kr){var L=obuRange(l,kr);return !!L&&typeof v==='number'&&isFinite(v)&&v===Math.floor(v)&&v>=L.min&&v<=L.max}
function obuKet(l){var L=OBU_LVL[l];return L?L.k+': '+L.ket:'Pilih 1-4 sesuai kriteria'}
function obuHitung(src,lk){
 var F=obuLb(lk).flat,n=F.length,done=0,sum=0,kom=0,nl=(src&&src.nilai)||{},lv=(src&&src.lvl)||{},v2=!!src&&src.v===2;
 /* Rentang aspek memakai kriteria saat observasi disimpan (payload.kr; tanpa kr = bawaan 61/75/91). Draf form (punya `sel`) memakai kriteria berlaku. */
 var kr=v2?(src.kr||(src.sel!==undefined?null:OBU_KRI0)):null;
 F.forEach(function(i){var v=nl[i.id];
  if(v2){if(obuValid(lv[i.id],v,kr)){done++;sum+=v}}
  else if(v===1||v===0){done++;if(v===1)kom++}
 });
 var nilai=v2?(done?Math.round(sum/n):0):Math.round(kom/n*100),hasil=obuKat(nilai);
 return {n:n,done:done,sum:sum,kom:kom,belum:done-kom,nilai:nilai,ok:nilai>=75,hasil:hasil,v2:v2};
}
function obuVisible(){
 var L=schObsList(S.observasi||[]).filter(function(r){return r.tipe==='ukk'&&(can('observasi-semua')||(!!S.user&&r.pengamatId===S.user.id))});
 return L.sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))||b.ts-a.ts});
}
/* Rombel/Kelas: memakai rombel aktif dari Administrasi Akademik (abPilihan); tanpa rombel, jatuh ke Kelas X, XI, XII */
function obuRbOpsi(){
 try{if(typeof abPilihan==='function'){var o=abPilihan();if(o&&o.length)return o}}catch(e){}
 return Object.keys(KELAS).map(function(t){return {key:'k'+t,nama:'Kelas '+t,tingkat:t,kelas:t}})}
function obuRbPilih(){var o=obuRbOpsi().filter(function(x){return x.key===OU.rb})[0];return o||null}
function obuTingkat(op){var t=op&&(op.kelas||op.tingkat);return t&&KELAS[t]?t:''}
function obuDalamRb(r,op){
 if(!op)return true;
 var t=obuTingkat(op);
 if(op.ids)return op.ids.indexOf(r.guruId)>-1&&(!t||r.kelas===t);
 if(op.tanpa)return !(op.used&&op.used[r.guruId]);
 return !t||r.kelas===t}
function obuLembarTampil(){
 var t=obuTingkat(obuRbPilih()),a=t?OBU.lembar.filter(function(L){return L.tk===t}):OBU.lembar;
 a=a.length?a:OBU.lembar;
 var b=a.filter(function(L){return !!uoUnit(L.k,'')||obuVisible().some(function(r){return obuKey(r)===L.k})});
 return b.length?b:a}
function obuBaru(){return {id:'',lembar:OU.lembar,sel:'',nama:'',nis:'',kelas:obuTingkat(obuRbPilih())||(KELAS.XII?'XII':Object.keys(KELAS)[0]),tanggal:ymd(Date.now()),penguji:(S.user&&S.user.nama)||'',v:2,nilai:{},lvl:{},cat:{},catatan:'',ttd:''}}
function obuDraftDari(r){
 var p=obsPay(r),sel=(r.guruId&&S.users.some(function(u){return u.id===r.guruId}))?r.guruId:'__lain';
 return {id:r.id,lembar:obuKey(r),sel:sel,nama:sel==='__lain'?r.guru:'',nis:p.nis||'',kelas:r.kelas||Object.keys(KELAS)[0],tanggal:r.tanggal||ymd(Date.now()),penguji:p.penguji||r.pengamat||'',v:2,lama:p.v!==2,krLama:p.v===2&&(p.kr||OBU_KRI0).join()!==OBU_KRI.join(),nilai:p.v===2?p.nilai:{},lvl:p.v===2?(p.lvl||{}):{},cat:p.cat,catatan:p.catatan||'',ttd:p.ttd||''};
}

/* ---- Tampilan ---- */
function viewObservasiUkk(){
 if(OU.mode==='form'&&OU.d)return obuFormView();
 if(OU.mode==='view'&&OU.view)return obuDetailView();
 if(OU.mode==='rekap')return obuRekapView();
 return obuListView();
}
function obuInfoCard(lk){
 var m=uoMeta(lk,'');
 return '<div class="card"><span class="label">Judul tugas</span><b>'+esc(m.judul)+'</b><div class="note">'+esc(m.satuan)+' · '+esc(m.konsentrasi)+' · Kode '+esc(m.kode)+' · Alokasi waktu '+esc(m.waktu)+' · Tahun pelajaran '+esc(m.tahun)+'</div><div class="note">'+esc(uoKet(m.job))+'</div></div>';
}
function obuListView(){
 if(typeof akLoad==='function'&&typeof AKD!=='undefined'&&!AKD.loaded&&!OU._ak){OU._ak=1;try{akLoad().then(function(){if(S.tab==='observasi-ukk'&&OU.mode==='list')render()})}catch(e){}}
 var lbTampil=obuLembarTampil(),rbOp=obuRbPilih();if(!lbTampil.some(function(x){return x.k===OU.lembar}))OU.lembar=lbTampil[0].k;
 var L=obuVisible().filter(function(r){return obuDalamRb(r,rbOp)}),q=OU.q.toLowerCase(),admin=can('observasi-semua');
 var F=L.filter(function(r){return !q||(r.guru+' '+r.kelas+' '+(r.pengamat||'')).toLowerCase().indexOf(q)>-1});
 var kom=L.filter(function(r){return (+r.skor||0)>=75}).length;
 var avg=L.length?Math.round(L.reduce(function(t,r){return t+(+r.skor||0)},0)/L.length):0;
 var cards=F.map(function(r){
  var kt=obuKat(r.skor);
  return '<article class="card job"><div class="row sb"><h3 class="grow">'+esc(r.guru)+'</h3><span class="pill '+obuPill(kt)+'">'+esc(kt)+'</span></div>'+
   '<div class="meta"><span>Kelas '+esc(r.kelas)+'</span><span>'+esc(obsTgl(r.tanggal))+'</span></div><div class="note">'+esc(obuLb(obuKey(r)).nama)+'</div>'+
   '<div class="row sb"><span class="note">'+(admin?'Penguji: '+esc(r.pengamat||'-'):'Observasi saya')+'</span><span class="mono" style="font-weight:600">Nilai '+(+r.skor||0)+'</span></div>'+
   '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obu-view" data-v="'+esc(r.id)+'">Lihat</button><button type="button" class="btn small" data-act="obu-pdf" data-v="'+esc(r.id)+'">PDF</button>'+
   (obsBoleh(r)?'<button type="button" class="btn small" data-act="obu-edit" data-v="'+esc(r.id)+'">Ubah</button><button type="button" class="btn small danger" data-act="obu-del" data-v="'+esc(r.id)+'">Hapus</button>':'')+'</div></article>';
 }).join('');
 return '<div class="row sb"><div><h2>Observasi UKK</h2><p class="note">Lembar observasi praktik uji kompetensi keahlian. Hanya untuk Admin dan Guru.</p></div></div>'+  '<label class="f">Rombel / Kelas<select id="oburb"><option value="">Pilih rombel / kelas dulu</option>'+obuRbOpsi().map(function(o){return '<option value="'+esc(o.key)+'"'+(OU.rb===o.key?' selected':'')+'>'+esc(o.nama)+(o.tingkat&&o.tingkat!=='-'&&o.nama!=='Kelas '+o.tingkat?' · Kelas '+esc(o.tingkat):'')+'</option>'}).join('')+'</select></label>'+(!rbOp?'<p class="note">Pilih rombel / kelas terlebih dahulu untuk melihat lembar dan membuat observasi.</p>':'<label class="f">Lembar observasi<select id="obulb">'+lbTampil.map(function(L){return '<option value="'+L.k+'"'+(OU.lembar===L.k?' selected':'')+'>'+esc(L.nama)+'</option>'}).join('')+'</select></label>')+
  (rbOp&&obuTingkat(rbOp)&&!OBU.lembar.some(function(x){return x.tk===obuTingkat(rbOp)})?'<p class="note">Belum ada lembar observasi khusus tingkat '+esc(obuTingkat(rbOp))+'; semua lembar ditampilkan.</p>':'')+(rbOp?'<p class="note">Menampilkan observasi UKK '+esc(rbOp.nama)+(obuTingkat(rbOp)?' (tingkat '+esc(obuTingkat(rbOp))+')':'')+'.</p>':'')+(rbOp?obuInfoCard(OU.lembar)+
  '<div class="stats"><div class="card"><span class="label">Observasi</span><b class="mono">'+L.length+'</b></div><div class="card"><span class="label">Kompeten ke atas</span><b class="mono">'+kom+'</b></div><div class="card"><span class="label">Rata-rata</span><b class="mono">'+avg+'</b></div></div>'+
  '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obu-new">+ Observasi baru</button><details class="obu-exp"><summary class="btn small">Lembar kosong</summary><div class="obu-exp-menu"><button type="button" class="btn small" data-act="obu-kosong" data-v="satu">Lembar ini (PDF)</button>'+(lbTampil.length>1?'<button type="button" class="btn small" data-act="obu-kosong" data-v="semua">Semua lembar tingkat ini (PDF)</button>':'')+'</div></details>'+(L.length?'<button type="button" class="btn small" data-act="obu-rekap">Rekap nilai</button><details class="obu-exp"><summary class="btn small">Ekspor</summary><div class="obu-exp-menu"><button type="button" class="btn small" data-act="obu-rekapxls">Rekap nilai (Excel)</button><button type="button" class="btn small" data-act="obu-xls">Rincian aspek (Excel)</button></div></details>':'')+'</div>'+
  (L.length>3?'<label class="f">Cari<input id="obuq" type="search" value="'+esc(OU.q)+'" placeholder="Nama siswa, kelas, penguji"></label>':'')+
  '<div class="jobs">'+(cards||'<div class="card"><p class="muted">'+(L.length?'Tidak ada observasi yang cocok.':'Belum ada observasi. Ketuk <b>+ Observasi baru</b> untuk mulai.')+'</p></div>')+'</div>':'')+
  '<p class="note">'+(admin?'Admin melihat semua observasi.':'Anda hanya melihat observasi yang Anda isi sendiri.')+' '+(Cloud.on?'Data tersinkron ke Appwrite.':'Data tersimpan di peramban ini.')+'</p>';
}
function obuItemHtml(it,d){
 var l=d.lvl[it.id]||0,v=d.nilai[it.id],L=OBU_LVL[l],bad=!!l&&v!==undefined&&!obuValid(l,v);
 return '<div class="item obu-item" id="obi-'+it.id+'" data-s="'+(l||'')+'"><div class="t" style="display:block"><b>'+it.no+'. '+esc(it.t)+'</b>'+(it.d?'<div class="note" style="font-style:italic;margin-top:3px">'+esc(it.d)+'</div>':'')+'</div>'+
  '<div class="seg rate" role="group" aria-label="Skor butir '+it.no+'">'+[1,2,3,4].map(function(k){return '<button type="button" data-act="obu-set" data-id="'+it.id+'" data-v="'+k+'" aria-pressed="'+(l===k)+'" title="'+OBU_LVL[k].k+'">'+k+'</button>'}).join('')+'</div>'+
  '<div class="note obu-ket'+(bad?' bad':'')+'">'+esc(obuKet(l))+'</div>'+
  '<input class="obu-nil" type="number" inputmode="numeric" step="1" data-id="'+it.id+'" '+(l?'min="'+L.min+'" max="'+L.max+'" placeholder="Nilai '+L.min+'-'+L.max+'"':'placeholder="Nilai" disabled')+' value="'+(v===undefined?'':esc(v))+'" aria-invalid="'+bad+'">'+
  '<input class="obu-cat" data-id="'+it.id+'" maxlength="300" placeholder="Keterangan (opsional)" value="'+esc(d.cat[it.id]||'')+'"></div>';
}
/* ---- Dua observasi bersamaan (khusus Penguji Internal UKK): dua siswa, dua lembar/pekerjaan ----
   OU.ds = [draf A, draf B]; OU.slot = indeks draf aktif; OU.d selalu menunjuk draf aktif. Tiap draf punya siswa, lembar, dan isian sendiri
   dan disimpan sendiri-sendiri. Peran lain tetap satu draf. */
function obuGanda(){try{return actRole()==='pengujiin'}catch(e){return false}}
function obuSlotAktif(){return OU.ds?OU.ds.indexOf(OU.d):0}
function obuNamaSlot(d,i){
 var n='';if(d.sel==='__lain')n=String(d.nama||'').trim();else if(d.sel){var u=S.users.find(function(x){return x.id===d.sel});if(u)n=u.nama}
 return n||('Siswa '+'AB'.charAt(i))}
function obuSlotBar(){
 if(!obuGanda()||!OU.ds)return '';
 return '<div class="seg obu-slot" role="tablist" aria-label="Dua observasi bersamaan">'+[0,1].map(function(i){
  var d=OU.ds[i],on=OU.d===d;
  if(!d)return '<button type="button" role="tab" aria-selected="false" data-act="obu-slot" data-v="'+i+'"><b>+ Siswa '+'AB'.charAt(i)+'</b><span class="note">Tambah observasi kedua</span></button>';
  var h=obuHitung(d,d.lembar);
  return '<button type="button" role="tab" aria-selected="'+on+'" aria-pressed="'+on+'" data-act="obu-slot" data-v="'+i+'"><b>'+esc(obuNamaSlot(d,i))+'</b><span class="note">'+esc(obuLb(d.lembar).nama.split(' · ')[0])+' · '+h.done+'/'+h.n+'</span></button>'}).join('')+'</div>';
}
function obuLembarPilih(d){
 if(!obuGanda()||d.id)return '';
 return '<label class="f">Lembar / pekerjaan<select data-obu="lembar">'+obuLembarTampil().map(function(x){return '<option value="'+esc(x.k)+'"'+(d.lembar===x.k?' selected':'')+'>'+esc(x.nama)+'</option>'}).join('')+'</select></label>';
}
/* setelah simpan atau batal: lanjut ke draf lain bila ada isinya, selain itu ke daftar */
function obuLanjut(){
 var i=OU.ds?OU.ds.indexOf(OU.d):-1;
 if(OU.ds&&i>-1)OU.ds[i]=null;
 var o=OU.ds?OU.ds.filter(function(x){return !!x})[0]:null;
 if(o){OU.d=o;OU.mode='form'}else{OU.d=null;OU.ds=null;OU.mode='list'}
 return !!o;
}
function obuFormView(){
 var d=OU.d,h=obuHitung(d,d.lembar),LB=obuLb(d.lembar);
 /* NIS yang masih kosong diisi dari akun siswa terpilih (juga untuk observasi lama atau pilihan yang dipulihkan) */
 if(!d.nis&&d.sel){var su=S.users.find(function(x){return x.id===d.sel});if(su&&typeof akNis==='function')d.nis=akNis(su)}
 var sis=obsOrang('siswa').filter(function(u){return u.kelas===d.kelas||u.id===d.sel});
 var gopt='<option value="">'+(sis.length?'Pilih siswa Kelas '+esc(d.kelas):'Belum ada siswa Kelas '+esc(d.kelas))+'</option>'+sis.map(function(u){return '<option value="'+esc(u.id)+'"'+(d.sel===u.id?' selected':'')+'>'+esc(u.nama)+(u.kelas&&u.kelas!==d.kelas?' ('+esc(u.kelas)+')':'')+'</option>'}).join('')+'<option value="__lain"'+(d.sel==='__lain'?' selected':'')+'>Lainnya (ketik nama)</option>';
 var kopt=Object.keys(KELAS).map(function(k){return '<option value="'+k+'"'+(d.kelas===k?' selected':'')+'>Kelas '+k+'</option>'}).join('');
 var items=LB.grup.map(function(g){return '<h3 class="obs-group">'+esc(g.g)+'</h3>'+g.items.map(function(it){return obuItemHtml(it,d)}).join('')}).join('');
 return '<div class="row sb"><h2>'+(d.id?'Ubah: ':'Baru: ')+'Observasi UKK</h2><button type="button" class="btn small" data-act="obu-cancel">Batal</button></div>'+obuSlotBar()+obuInfoCard(d.lembar)+
  '<form class="card" data-form="obs-noop" onsubmit="return false">'+obuLembarPilih(d)+
  '<label class="f">Nama siswa<select data-obu="sel">'+gopt+'</select></label>'+
  (d.sel==='__lain'?'<label class="f">Nama siswa (manual)<input data-obu="nama" maxlength="120" value="'+esc(d.nama)+'"></label>':'')+
  '<div class="two"><label class="f">NIS<input data-obu="nis" maxlength="30" value="'+esc(d.nis)+'"></label><label class="f">Kelas<select data-obu="kelas">'+kopt+'</select></label></div>'+
  '<div class="two"><label class="f">Tanggal<input type="date" data-obu="tanggal" value="'+esc(d.tanggal)+'"></label><label class="f">Penguji<input data-obu="penguji" maxlength="120" value="'+esc(d.penguji)+'"></label></div></form>'+
  (d.krLama?'<p class="note">Kriteria penilaian berubah sejak observasi ini dibuat. Nilai aspek di luar rentang baru perlu diisi ulang sebelum menyimpan.</p>':'')+(d.lama?'<p class="note">Observasi ini dibuat dengan format lama (Kompeten / Belum Kompeten). Isi ulang setiap aspek dengan skala 1-4 sebelum menyimpan.</p>':'')+'<p class="note">Pilih skala 1-4 untuk setiap aspek, lalu isi nilai sesuai rentangnya: '+obuKriTeks(1)+'. Isi keterangan bila perlu.</p>'+items+
  '<div class="card"><div class="row sb"><span class="note">Terisi</span><b class="mono"><span id="obuprog">'+h.done+'</span> / '+h.n+'</b></div><div class="row sb"><span class="note">Jumlah / N · nilai</span><b class="mono" id="obunilai">'+obuRingkas(h)+'</b></div>'+
  '<p class="note">Nilai akhir = jumlah nilai semua aspek dibagi '+h.n+' (dibulatkan). Kesimpulan: '+obuKriKes()+'.</p></div>'+
  '<div class="card"><label class="f">Catatan penguji<textarea data-obu="catatan" maxlength="800">'+esc(d.catatan)+'</textarea></label></div>'+(typeof ttdKartu==='function'?ttdKartu():'')+
  '<div class="obu-bar" role="region" aria-label="Ringkasan dan simpan"><div class="obu-bar-in"><div class="obu-stat"><b class="mono"><span id="obuprog2">'+h.done+'</span> / '+h.n+' terisi</b><span class="note" id="obunilai2">'+esc(obuBarTxt(h))+'</span></div>'+
   '<div class="obu-bar-btns"><button type="button" class="btn" id="obunext" data-act="obu-next"'+(h.done>=h.n?' hidden':'')+'>Belum diisi</button><button type="button" class="btn primary" data-act="obu-save">Simpan</button></div></div></div>';
}
function obuBarTxt(h){return h.done?'Nilai '+h.nilai+(h.done>=h.n?' · '+h.hasil:' (sementara)'):'Nilai -'}
/* Gulir ke aspek pertama yang belum lengkap dan beri sorotan singkat. Mengembalikan aspek itu, atau null bila lengkap. */
function obuKeBelum(){
 var d=OU.d;if(!d)return null;
 var ms=obuLb(d.lembar).flat.filter(function(i){return !obuValid(d.lvl[i.id],d.nilai[i.id])})[0];
 if(!ms)return null;
 var el=document.getElementById('obi-'+ms.id);if(!el)return ms;
 var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 el.scrollIntoView({block:'center',behavior:rm?'auto':'smooth'});
 el.classList.remove('obu-flash');void el.offsetWidth;el.classList.add('obu-flash');
 setTimeout(function(){el.classList.remove('obu-flash')},1600);
 return ms;
}
/* Umpan balik tombol ekspor: nonaktif dan berlabel Menyiapkan sampai selesai. */
function obuBusy(b,fn){
 if(!b||b.disabled){fn();return}
 var t=b.textContent;b.disabled=true;b.setAttribute('aria-busy','true');b.textContent='Menyiapkan…';
 setTimeout(function(){try{fn()}catch(e){toast('Gagal menyiapkan berkas')}finally{b.disabled=false;b.removeAttribute('aria-busy');b.textContent=t}},50);
}
function obuRingkas(h){return h.done?h.sum+' / '+h.n+' = '+h.nilai+(h.done>=h.n?' · '+h.hasil:''):'-'}
function obuSync(){if(!OU.d)return;var h=obuHitung(OU.d,OU.d.lembar),a=$('#obuprog'),b=$('#obunilai'),a2=$('#obuprog2'),b2=$('#obunilai2'),nx=$('#obunext');if(a)a.textContent=h.done;if(b)b.textContent=obuRingkas(h);if(a2)a2.textContent=h.done;if(b2)b2.textContent=obuBarTxt(h);if(nx){if(h.done>=h.n)nx.setAttribute('hidden','');else nx.removeAttribute('hidden')}}
function obuDetailView(){
 var r=OU.view,p=obsPay(r),lk=obuKey(r),LB=obuLb(lk),h=obuHitung(p,lk),kt=obuKat(r.skor),m=uoMeta(lk,uoSek(r.guruId));
 var rows=LB.grup.map(function(g){return '<h3 class="obs-group">'+esc(g.g)+'</h3>'+g.items.map(function(it){
  var v=p.nilai[it.id],l=h.v2?((p.lvl||{})[it.id]||0):0,pill=h.v2?(l?'<span class="pill '+obuPill(OBU_LVL[l].k)+'">'+l+' · '+esc(OBU_LVL[l].k)+' · '+esc(v)+'</span>':'<span class="pill plain">-</span>'):'<span class="pill '+(v===1?'ok':v===0?'bad':'plain')+'">'+(v===1?'Kompeten':v===0?'Belum Kompeten':'-')+'</span>';
  return '<div class="card" style="gap:4px"><div class="row sb"><span>'+it.no+'. '+esc(it.t)+'</span>'+pill+'</div>'+(it.d?'<div class="note" style="font-style:italic">'+esc(it.d)+'</div>':'')+(p.cat[it.id]?'<div class="note">'+esc(p.cat[it.id])+'</div>':'')+'</div>'}).join('')}).join('');
 return '<div class="row sb"><h2>Detail observasi UKK</h2></div>'+
  '<div class="card"><h3>'+esc(r.guru)+'</h3><div class="meta"><span>NIS '+esc(p.nis||'-')+'</span><span>Kelas '+esc(r.kelas)+'</span><span>'+esc(obsTgl(r.tanggal))+'</span></div>'+
  '<div class="note">'+esc(m.judul)+' · Kode '+esc(m.kode)+'</div><div class="note">Penguji: '+esc(p.penguji||r.pengamat||'-')+'</div>'+
  '<div class="row sb"><span class="pill '+obuPill(kt)+'">'+esc(kt)+'</span><b class="mono">Nilai '+(+r.skor||0)+(h.v2?' · jumlah '+h.sum+' / '+h.n:' · '+h.kom+'/'+h.n+' kompeten')+'</b></div></div>'+uoPaketCard(r)+rows+
  (p.catatan?'<div class="card"><b>Catatan penguji</b><p>'+esc(p.catatan).replace(/\n/g,'<br>')+'</p></div>':'')+
  '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn primary" data-act="obu-pdf" data-v="'+esc(r.id)+'">Unduh PDF</button>'+(obsBoleh(r)?'<button type="button" class="btn" data-act="obu-edit" data-v="'+esc(r.id)+'">Ubah</button>':'')+'</div>';
}

/* ---- Simpan, hapus ---- */
function obuSave(){
 var d=OU.d,h=obuHitung(d,d.lembar),LB=obuLb(d.lembar),nama='',gid='',kelas=d.kelas;
 if(d.sel==='__lain')nama=String(d.nama||'').trim();
 else if(d.sel){var u=S.users.find(function(x){return x.id===d.sel});if(u){nama=u.nama;gid=u.id}}
 if(!nama){toast('Pilih atau isi nama siswa');return}
 if(!d.tanggal){toast('Isi tanggal observasi');return}
 if(h.done<h.n){var ms=LB.flat.filter(function(i){return !obuValid(d.lvl[i.id],d.nilai[i.id])})[0];toast('Aspek '+(ms?ms.no:'')+' belum lengkap: pilih skala 1-4 dan isi nilai sesuai rentang ('+h.done+' dari '+h.n+' terisi)');obuKeBelum();return}
 var penguji=String(d.penguji||'').trim()||S.user.nama;
 /* tanda tangan: milik akun yang menyimpan bila observasi baru atau miliknya sendiri; observasi orang lain mempertahankan tanda tangannya */
 var rec0=d.id?(S.observasi||[]).find(function(x){return x.id===d.id}):null,milik=!rec0||rec0.pengamatId===S.user.id,ttd=(milik&&typeof ttdSaya==='function'?ttdSaya():'')||d.ttd||'';
 var pr=actRole()==='pengujiin'?'internal':(actRole()==='penguji'?'eksternal':'');
 var payload=JSON.stringify({v:2,nis:String(d.nis||'').trim(),penguji:penguji,pr:pr||(d.pr||''),ttd:ttd,nilai:d.nilai,lvl:d.lvl,kr:OBU_KRI.slice(),cat:d.cat,catatan:String(d.catatan||'').trim(),kode:uoMeta(LB.k,uoSek(gid)).kode,lembar:LB.k});
 if(payload.length>19500&&ttd){payload=JSON.stringify(Object.assign(JSON.parse(payload),{ttd:''}));toast('Tanda tangan dilewati: data observasi terlalu besar')}
 var f={tipe:'ukk',guruId:gid,guru:nama.slice(0,120),mapel:uoMeta(LB.k,uoSek(gid)).judul.slice(0,120),kelas:(KELAS[kelas]?kelas:Object.keys(KELAS)[0]),tanggal:d.tanggal,skor:h.nilai,kategori:h.hasil,payload:payload,pengamat:penguji.slice(0,120)};
 S.observasi=S.observasi||[];
 var rec=d.id?S.observasi.find(function(x){return x.id===d.id}):null;
 if(rec){Object.assign(rec,f);if(rec.r)rec.d=1}
 else S.observasi.push(Object.assign({id:uid(),ts:Date.now(),pengamatId:S.user.id},f));
 persist();var lain=obuLanjut();render();window.scrollTo(0,0);toast(lain?'Observasi '+nama+' tersimpan. Lanjut ke observasi satunya.':'Observasi tersimpan');
}
async function obuDelete(id){
 var r=(S.observasi||[]).find(function(x){return x.id===id});if(!r||!obsBoleh(r))return;
 if(!(await uiConfirm('Hapus observasi UKK '+r.guru+' ('+obsTgl(r.tanggal)+')?\nTindakan ini tidak dapat dibatalkan.',{ok:'Hapus',danger:true})))return;
 if(Cloud.on&&r.r){if(navigator.onLine===false){toast('Hapus hanya bisa saat online');return}if(!(await Cloud.remove('observasi',id)))return}
 S.observasi=S.observasi.filter(function(x){return x.id!==id});persist();OU.mode='list';OU.view=null;render();toast('Observasi dihapus');
}

/* ---- Ekspor ---- */
function obuTglPanjang(t){
 try{var d=new Date(String(t)+'T00:00:00');if(isNaN(d))throw 0;return d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}catch(e){return obsTgl(t)}
}
/* PDF mengikuti lembar UKK: kotak RAHASIA (kiri atas) dan Paket (kanan atas; acuan FORM_UKK.paket, semua lembar = P1), judul UKK, identitas, 13 kotak nomor peserta (NIS), tabel, pengesahan NILAI dan PENGUJI.
   Penguji 1 = nama akun yang mengisi (login), Penguji 2 = Tim AHASS; penguji eksternal otomatis di Penguji 2. */
function obuPdf(id){
 var r=(S.observasi||[]).find(function(x){return x.id===id});if(!r||r.tipe!=='ukk'||!needP())return;
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),lk=obuKey(r),m=obuPdfLembar(doc,r,false,lk);
 obuPdfFooter(doc,m);
 doc.save('Observasi_UKK_'+lk+'_'+slug(r.guru||'siswa')+'_'+r.tanggal+'.pdf');
}
/* Lembar kosong untuk dicetak (tanpa data tersimpan): satu atau beberapa lembar dalam satu PDF, tiap lembar mulai di halaman baru. */
function obuPdfKosong(ks){
 if(!needP())return;
 ks=(ks||[]).filter(function(k){return OBU.lb[k]});if(!ks.length)return;
 var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),m;
 ks.forEach(function(k,i){if(i)doc.addPage();m=obuPdfLembar(doc,{id:'',guru:'',kelas:'',tanggal:'',skor:0,tipe:'ukk'},true,k)});
 obuPdfFooter(doc,m);
 doc.save('Lembar_Observasi_UKK_Kosong_'+(ks.length>1?'semua_lembar':ks[0])+'.pdf');
}
function obuPdfFooter(doc,m){
 var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),paket='P'+String(m.paket),np=doc.getNumberOfPages();
 for(var pg=1;pg<=np;pg++){doc.setPage(pg);doc.setFont('helvetica','normal').setFontSize(8).setTextColor(0);
  doc.text(paket+'-'+m.tahun,14,H-8);doc.text('Hak Cipta pada Kemendikdasmen',W/2,H-8,{align:'center'});doc.text('PP. '+pg+'/'+np,W-14,H-8,{align:'right'})}
}
function obuPdfLembar(doc,r,kosong,lk){
 var p=kosong?{v:2,nilai:{},lvl:{},cat:{},nis:'',catatan:'',penguji:''}:obsPay(r),LB=obuLb(lk),h=obuHitung(p,lk),m=uoMeta(lk,kosong?'':uoSek(r.guruId)),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
 var DOT='……………………………';
 var tempat=m.tempat,tgl=kosong?'……………………… 20….':obuTglPanjang(r.tanggal),paket='P'+String(m.paket),pg1=p.penguji||r.pengamat||'',pg2=m.penguji2,kat=obuKat(r.skor);
 /* Kop */
 doc.setLineWidth(.3).rect(14,10,44,9);
 doc.setFont('helvetica','normal').setFontSize(9).text('RAHASIA',36,16,{align:'center'});
 doc.rect(W-38,10,24,17);
 doc.setFontSize(8).text('Paket',W-26,16,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(13).text(paket,W-26,23,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(13).text('UJI KOMPETENSI KEAHLIAN',W/2,38,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(10).text('TAHUN PELAJARAN '+m.tahun,W/2,45,{align:'center'});
 doc.setFont('helvetica','bold').setFontSize(11).text('LEMBAR OBSERVASI PRAKTIK',W/2,57,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(10).text('UJIAN PRAKTIK KEJURUAN',W/2,63,{align:'center'});
 /* Identitas */
 doc.autoTable({startY:70,theme:'plain',styles:{fontSize:10,cellPadding:1,textColor:0},columnStyles:{0:{cellWidth:48}},body:[
  ['Satuan Pendidikan',': '+m.satuan],['Kompetensi Keahlian',': '+m.konsentrasi],['Kode',': '+m.kode],['Alokasi Waktu',': '+m.waktu],['Bentuk',': '+m.bentuk],
  ['Tipe kendaraan',': '+m.kendaraan],['Judul tugas',': '+m.judul],['Nama Peserta',': '+(r.guru||DOT)],['Kelas',': '+(r.kelas||(kosong?'………………':''))],['Tanggal',': '+tgl]]});
 var y=doc.lastAutoTable.finalY+4;
 doc.setFontSize(10).text('Nomor Peserta (NIS)',14,y+4);
 var nis=String(p.nis||'').toUpperCase().replace(/\s/g,''),bx=62,bw=6.5;
 for(var k=0;k<13;k++){doc.rect(bx+k*bw,y,bw,bw);if(nis[k])doc.setFontSize(10).text(nis[k],bx+k*bw+bw/2,y+4.6,{align:'center'})}
 y+=bw+6;
 /* Tabel aspek */
 var body=[];
 LB.grup.forEach(function(g){
  body.push([{content:g.g,colSpan:5,styles:{fontStyle:'bold',fillColor:235,halign:'left'}}]);
  g.items.forEach(function(it){var v=p.nilai[it.id],l=h.v2?((p.lvl||{})[it.id]||0):0;
   body.push([String(it.no),it.t+(it.d?'\n'+it.d:''),h.v2?(l?OBU_LVL[l].k:''):(v===1?'Kompeten':v===0?'Belum Kompeten':''),h.v2&&l?String(v):'',p.cat[it.id]||'']);
  });
 });
 doc.autoTable({startY:y,theme:'grid',styles:{fontSize:9,cellPadding:1.8,lineColor:60,lineWidth:.2,textColor:0,valign:'top'},
  headStyles:{fillColor:235,textColor:0,fontStyle:'bold',halign:'center',valign:'middle'},
  columnStyles:{0:{cellWidth:12,halign:'center'},2:{cellWidth:34,halign:'center'},3:{cellWidth:14,halign:'center'},4:{cellWidth:38}},
  head:[['No urut','Aspek yang diamati','Capaian','Nilai','Keterangan']],body:body});
 y=doc.lastAutoTable.finalY+5;
 /* Ringkasan dan catatan */
 if(y>H-30){doc.addPage();y=20}
 if(h.v2){doc.setFont('helvetica','normal').setFontSize(8).setTextColor(90).text('Rentang nilai: '+obuKriTeks(0),14,y+2);y+=6}
 doc.setFont('helvetica','normal').setFontSize(9).setTextColor(0).text(kosong?'Jumlah nilai ………… / '+h.n+' aspek = …………. Kesimpulan: ………………………………….':(h.v2?'Jumlah nilai '+h.sum+' / '+h.n+' aspek = '+r.skor:'Kompeten '+h.kom+' dari '+h.n+' aspek = '+r.skor)+'. Kesimpulan: '+kat.toUpperCase()+'.',14,y+3);
 if(p.catatan){var lines=doc.splitTextToSize('Catatan: '+p.catatan,W-28);doc.text(lines,14,y+9);y+=lines.length*4.5}
 y+=14;
 /* Pengesahan: NILAI kiri, PENGUJI kanan (Penguji 1 dan Penguji 2 berdampingan) */
 if(y+62>H-16){doc.addPage();y=20}
 var bh=52,lx=14,lw=78,rx=W-14-86,rw=86,mid=rx+rw/2;
 doc.setFont('helvetica','bold').setFontSize(10).text('NILAI',lx+lw/2,y+6,{align:'center'});
 doc.rect(lx,y,lw,bh).line(lx,y+10,lx+lw,y+10);
 var pk=kosong?null:uoPaket(r);
 if(kosong){
  doc.setFont('helvetica','normal').setFontSize(8).text('Nilai akhir = jumlah nilai semua aspek / '+h.n,lx+lw/2,y+20,{align:'center'});
  doc.setFontSize(10).text('Nilai : …………………',lx+lw/2,y+30,{align:'center'});
  doc.text('Kesimpulan : ……………………………',lx+lw/2,y+40,{align:'center'});
 }else if(pk&&pk.nilai!=null){
  doc.setFont('helvetica','bold').setFontSize(16).text(String(pk.nilai),lx+lw/2,y+22,{align:'center'});
  doc.setFont('helvetica','normal').setFontSize(10).text(obuKat(pk.nilai),lx+lw/2,y+30,{align:'center'});
  doc.setFontSize(8).text('Nilai paket',lx+lw/2,y+39,{align:'center'});
  doc.text('Unit '+pk.unit+' x '+pk.wU+'% + Observasi '+pk.obs+' x '+(100-pk.wU)+'%',lx+lw/2,y+45,{align:'center'});
 }else{
  doc.setFont('helvetica','bold').setFontSize(16).text(String(r.skor),lx+lw/2,y+26,{align:'center'});
  doc.setFont('helvetica','normal').setFontSize(10).text(kat,lx+lw/2,y+36,{align:'center'});
  if(pk)doc.setFontSize(8).text('Nilai observasi (nilai unit belum ada)',lx+lw/2,y+45,{align:'center'});
 }
 doc.setFontSize(9).text(tempat+', '+tgl,rx+rw,y-3,{align:'right'});
 doc.setFont('helvetica','bold').setFontSize(10).text('PENGUJI',rx+rw/2,y+6,{align:'center'});
 doc.setFont('helvetica','normal').setFontSize(9);
 /* Penguji eksternal (payload.pr='eksternal') otomatis di kolom Penguji 2 (nama dan tanda tangannya); kolom Penguji 1 dibiarkan kosong untuk
    penguji internal. Selain itu (internal, guru, admin, observasi lama): pengisi di Penguji 1, Penguji 2 tetap acuan (Tim AHASS). */
 var eks=!kosong&&p.pr==='eksternal',lb1='Penguji 1'+(p.pr==='internal'?' (Internal)':''),lb2='Penguji 2'+(eks?' (Eksternal)':'');
 doc.text(lb1,rx+rw/4,y+17,{align:'center'});doc.line(rx+4,y+38,mid-4,y+38);
 doc.text(lb2,mid+rw/4,y+17,{align:'center'});doc.line(mid+4,y+38,rx+rw-4,y+38);
 doc.setFontSize(8.5);
 /* nama penguji tepat di atas garis tanda tangan; baris kedua (nama panjang) naik ke atas */
 var t1=eks?'(……………………………)':(pg1||(kosong?'(……………………………)':'-')),t2=eks?(pg1||'-'):pg2;
 var n1=doc.splitTextToSize(t1,rw/2-8).slice(0,2),n2=doc.splitTextToSize(t2,rw/2-8).slice(0,2);
 doc.text(n1,rx+rw/4,y+36.5-(n1.length-1)*4,{align:'center'});
 doc.text(n2,mid+rw/4,y+36.5-(n2.length-1)*4,{align:'center'});
 /* tanda tangan elektronik visual pengisi: di atas nama, di dalam kolomnya (Penguji 2 bila eksternal, selain itu Penguji 1) */
 if(!kosong&&p.ttd&&/^data:image\/png;base64,/.test(p.ttd)){
  try{
   var nn=eks?n2:n1,cx=eks?mid+rw/4:rx+rw/4,ip=doc.getImageProperties(p.ttd),bw0=rw/2-16,by0=y+19,bh0=Math.max(8,(y+36.5-(nn.length-1)*4-3.5)-by0),sc=Math.min(bw0/ip.width,bh0/ip.height),iw=ip.width*sc,ih=ip.height*sc;
   doc.addImage(p.ttd,'PNG',cx-iw/2,by0+(bh0-ih)/2,iw,ih);
   doc.setFont('helvetica','normal').setFontSize(6).setTextColor(110).text('TTD elektronik',cx,y+41.5,{align:'center'});doc.setTextColor(0);
  }catch(e){}
 }
 return m;
}
function obuXls(){
 if(!needX())return;var all=obuVisible().slice().sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts});
 var sheets=[];
 OBU.lembar.forEach(function(LB){
  var L=all.filter(function(r){return obuKey(r)===LB.k});if(!L.length)return;
  var F=LB.flat,head=['No','Tanggal','Nama siswa','NIS','Kelas','Penguji'].concat(F.map(function(i){return i.no+'. '+i.t})).concat(['Jumlah nilai','Nilai','Hasil','Catatan']);
  var aoa=[head].concat(L.map(function(r,i){var p=obsPay(r),h=obuHitung(p,LB.k);
   return [i+1,r.tanggal,r.guru,p.nis||'',r.kelas,p.penguji||r.pengamat||''].concat(F.map(function(it){var v=p.nilai[it.id];return h.v2?(obuValid((p.lvl||{})[it.id],v,p.kr||OBU_KRI0)?v:''):(v===1?'K':v===0?'BK':'')})).concat([h.v2?h.sum:'',r.skor,obuKat(r.skor),p.catatan||''])}));
  sheets.push([LB.nama.replace(/[\\\/?*\[\]:\u00b7]/g,'').replace(/\s+/g,' ').slice(0,31),aoa,head.map(function(x,i){return i===2?24:i<6?14:i<6+F.length?10:i===6+F.length+3?36:14})]);
 });
 if(!sheets.length)return;
 book(sheets,'Rekap_Observasi_UKK');
}

/* ---- Rekap nilai ---- */
/* Satu baris per siswa; nilai tiap lembar diambil dari observasi terbaru pada lembar itu. Rata-rata dari lembar yang sudah dinilai. */
function obuRekapSumber(kel){return obuVisible().filter(function(r){return !kel||r.kelas===kel})}
function obuRekapData(kel){
 var M={},arr=[];
 obuRekapSumber(kel).sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts}).forEach(function(r){
  var key=r.guruId||(String(r.guru).trim().toLowerCase()+'|'+r.kelas),p=obsPay(r),lk=obuKey(r),o=M[key];
  if(!o){o=M[key]={key:key,nama:r.guru,nis:'',kelas:r.kelas,per:{}};arr.push(o)}
  if(p.nis)o.nis=p.nis;o.kelas=r.kelas;o.per[lk]={r:r,nilai:+r.skor||0,kat:obuKat(r.skor)};
 });
 arr.forEach(function(o){var ks=Object.keys(o.per);o.n=ks.length;o.avg=o.n?Math.round(ks.reduce(function(t,k){return t+o.per[k].nilai},0)/o.n):0;o.kat=obuKat(o.avg)});
 return arr.sort(function(a,b){return String(a.kelas).localeCompare(String(b.kelas))||String(a.nama).localeCompare(String(b.nama))});
}
function obuRekapView(){
 var R=obuRekapData(OU.kel),n=R.length,obs=R.reduce(function(t,o){return t+o.n},0),avg=n?Math.round(R.reduce(function(t,o){return t+o.avg},0)/n):0;
 var kopt='<option value="">Semua kelas</option>'+Object.keys(KELAS).map(function(k){return '<option value="'+k+'"'+(OU.kel===k?' selected':'')+'>Kelas '+k+'</option>'}).join('');
 var per=OBU.lembar.map(function(LB){var xs=R.filter(function(o){return o.per[LB.k]});
  return '<div class="row sb"><span class="note">'+esc(LB.nama)+'</span><span class="mono">'+(xs.length?Math.round(xs.reduce(function(t,o){return t+o.per[LB.k].nilai},0)/xs.length)+' · '+xs.length+' siswa':'-')+'</span></div>'}).join('');
 var cards=R.map(function(o){
  var rows=OBU.lembar.map(function(LB){var x=o.per[LB.k];
   return '<div class="row sb"><span class="note">'+esc(LB.nama)+'</span>'+(x?'<span><b class="mono">'+x.nilai+'</b> <span class="pill '+obuPill(x.kat)+'">'+esc(x.kat)+'</span></span>':'<span class="muted">-</span>')+'</div>'}).join('');
  return '<article class="card job"><div class="row sb"><h3 class="grow">'+esc(o.nama)+'</h3>'+(o.n?'<span class="pill '+obuPill(o.kat)+'">'+esc(o.kat)+'</span>':'')+'</div>'+
   '<div class="meta"><span>Kelas '+esc(o.kelas)+'</span><span>NIS '+esc(o.nis||'-')+'</span></div>'+rows+
   '<div class="row sb"><span class="note">Rata-rata ('+o.n+' dari '+OBU.lembar.length+' lembar)</span><b class="mono">'+(o.n?o.avg:'-')+'</b></div></article>';
 }).join('');
 return '<div class="row sb"><div><h2>Rekap nilai Observasi UKK</h2><p class="note">Nilai terbaru tiap lembar per siswa. Rata-rata dihitung dari lembar yang sudah dinilai.</p></div></div>'+
  '<label class="f">Kelas<select id="obukel">'+kopt+'</select></label>'+
  '<div class="stats"><div class="card"><span class="label">Siswa</span><b class="mono">'+n+'</b></div><div class="card"><span class="label">Observasi</span><b class="mono">'+obs+'</b></div><div class="card"><span class="label">Rata-rata</span><b class="mono">'+(n?avg:'-')+'</b></div></div>'+
  '<div class="card"><span class="label">Rata-rata per lembar</span>'+per+'</div>'+
  '<div class="row obu-act" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obu-rekapxls"'+(n?'':' disabled')+'>Unduh rekap nilai (Excel)</button></div>'+
  '<div class="jobs">'+(cards||'<div class="card"><p class="muted">Belum ada observasi'+(OU.kel?' untuk kelas ini':'')+'.</p></div>')+'</div>';
}
function obuRekapXls(){
 if(!needX())return;var kel=OU.kel,R=obuRekapData(kel),L=obuRekapSumber(kel).sort(function(a,b){return String(a.tanggal).localeCompare(String(b.tanggal))||a.ts-b.ts});
 if(!L.length){toast('Belum ada data untuk diunduh');return}
 var m=uoMetaRekap(),nm=OBU.lembar.map(function(x){return x.nama.replace(' · ',' - ')});
 var rek=[['No','Nama siswa','NIS','Kelas'].concat(nm).concat(['Lembar dinilai','Rata-rata','Kesimpulan'])].concat(R.map(function(o,i){
  return [i+1,o.nama,o.nis,o.kelas].concat(OBU.lembar.map(function(x){return o.per[x.k]?o.per[x.k].nilai:''})).concat([o.n,o.n?o.avg:'',o.n?o.kat:''])}));
 var dft=[['No','Tanggal','Nama siswa','NIS','Kelas','Lembar','Judul tugas','Penguji 1','Penguji 2','Jumlah nilai','Jumlah aspek (N)','Nilai','Kesimpulan','Catatan']].concat(L.map(function(r,i){
  var p=obsPay(r),lk=obuKey(r),h=obuHitung(p,lk);
  return [i+1,r.tanggal,r.guru,p.nis||'',r.kelas,obuLb(lk).nama.replace(' · ',' - '),uoMeta(lk,uoSek(r.guruId)).judul,p.penguji||r.pengamat||'',m.penguji2,h.v2?h.sum:'',h.n,r.skor,obuKat(r.skor),p.catatan||'']}));
 var dist={};R.forEach(function(o){if(o.n)dist[o.kat]=(dist[o.kat]||0)+1});
 var n=R.length,avg=n?Math.round(R.reduce(function(t,o){return t+o.avg},0)/n):0;
 var info=[['Rekap Nilai Observasi UKK'],['Tahun pelajaran',m.tahun],['Satuan pendidikan',m.satuan],['Kompetensi keahlian',m.konsentrasi],['Kode',m.kode],['Kelas',kel||'Semua kelas'],['Jumlah siswa',n],['Jumlah observasi',L.length],['Rata-rata nilai siswa',n?avg:''],[],
  ['Kesimpulan (berdasarkan rata-rata siswa)','Jumlah siswa'],['Sangat Kompeten ('+OBU_LVL[4].ket+')',dist['Sangat Kompeten']||0],['Kompeten ('+OBU_LVL[3].ket+')',dist['Kompeten']||0],['Cukup Kompeten ('+OBU_LVL[2].ket+')',dist['Cukup Kompeten']||0],['Belum Kompeten ('+OBU_LVL[1].ket+')',dist['Belum Kompeten']||0],[],
  ['Rata-rata per lembar','Rata-rata','Jumlah siswa']].concat(OBU.lembar.map(function(x,i){var xs=R.filter(function(o){return o.per[x.k]});return [nm[i],xs.length?Math.round(xs.reduce(function(t,o){return t+o.per[x.k].nilai},0)/xs.length):'',xs.length]}))
  .concat([[],['Catatan','Nilai akhir tiap observasi = jumlah nilai semua aspek / N. Rata-rata siswa = rata-rata nilai lembar yang sudah dinilai (observasi terbaru per lembar).'],['Penguji 1','Nama akun yang mengisi observasi'],['Penguji 2',m.penguji2]]);
 book([['Rekap Nilai',rek,[5,26,14,10,24,24,24,24,12,11,16]],['Daftar Observasi',dft,[5,12,26,14,10,24,44,22,14,12,14,8,16,36]],['Ringkasan',info,[40,22,14]]],'Rekap_Nilai_Observasi_UKK'+(kel?'_'+slug(kel):''));
}

/* ---- Aksi ---- */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,v=b.dataset.v;if(a.indexOf('obu-')!==0)return;
 if(!can('observasi'))return;
 if(a==='obu-new'){if(!obuRbPilih()){toast('Pilih rombel / kelas dulu');return}OU.d=obuBaru();OU.ds=[OU.d,null];OU.mode='form';render();window.scrollTo(0,0)}
 else if(a==='obu-edit'){var r=(S.observasi||[]).find(function(x){return x.id===v});if(!r||r.tipe!=='ukk'||!obsBoleh(r))return;OU.d=obuDraftDari(r);OU.ds=[OU.d,null];OU.mode='form';render();window.scrollTo(0,0)}
 else if(a==='obu-view'){var r2=(S.observasi||[]).find(function(x){return x.id===v});if(!r2)return;OU.view=r2;OU.mode='view';render();window.scrollTo(0,0)}
 else if(a==='obu-back'){OU.mode='list';OU.view=null;render();window.scrollTo(0,0)}
 else if(a==='obu-cancel'){if(OU.d&&obuHitung(OU.d,OU.d.lembar).done&&!uiOk('obucancel','Batalkan observasi?\nIsian yang belum disimpan akan hilang.',b,{ok:'Batalkan',cancel:'Kembali',danger:true}))return;obuLanjut();render();window.scrollTo(0,0)}
 else if(a==='obu-set'&&OU.d){
  var sk=parseInt(v,10),id=b.dataset.id,card=b.closest('.item'),LV=OBU_LVL[sk],cur=OU.d.nilai[id];
  OU.d.lvl[id]=sk;if(!obuValid(sk,cur))delete OU.d.nilai[id];
  card.dataset.s=sk;$$('.seg button',card).forEach(function(x){x.setAttribute('aria-pressed',String(parseInt(x.dataset.v,10)===sk))});
  var ket=card.querySelector('.obu-ket'),inp=card.querySelector('.obu-nil');
  if(ket){ket.textContent=obuKet(sk);ket.classList.remove('bad')}
  if(inp){inp.disabled=false;inp.min=LV.min;inp.max=LV.max;inp.placeholder='Nilai '+LV.min+'-'+LV.max;if(!obuValid(sk,cur))inp.value='';inp.setAttribute('aria-invalid','false');inp.focus()}
  obuSync()}
 else if(a==='obu-slot'&&OU.d&&OU.ds&&obuGanda()){
  var si=parseInt(v,10);if(si!==0&&si!==1)return;
  if(!OU.ds[si]){
   var d2=obuBaru(),lk=obuLembarTampil().map(function(x){return x.k}),cur=OU.d.lembar;d2.lembar=lk.filter(function(k){return k!==cur})[0]||cur;d2.kelas=OU.d.kelas;d2.tanggal=OU.d.tanggal;OU.ds[si]=d2}
  OU.d=OU.ds[si];render();window.scrollTo(0,0)}
 else if(a==='obu-save'&&OU.d)obuSave();
 else if(a==='obu-del')obuDelete(v);
 else if(a==='obu-pdf')obuBusy(b,function(){obuPdf(v)});
 else if(a==='obu-kosong'){var d3=b.closest('details.obu-exp');if(d3)d3.removeAttribute('open');obuBusy(b,function(){obuPdfKosong(v==='semua'?obuLembarTampil().map(function(x){return x.k}):[OU.lembar])})}
 else if(a==='obu-xls'){var d1=b.closest('details.obu-exp');if(d1)d1.removeAttribute('open');obuBusy(b,obuXls)}
 else if(a==='obu-next')obuKeBelum();
 else if(a==='obu-rekap'){OU.mode='rekap';render();window.scrollTo(0,0)}
 else if(a==='obu-rekapxls'){var d2=b.closest('details.obu-exp');if(d2)d2.removeAttribute('open');obuBusy(b,obuRekapXls)}
});
document.addEventListener('click',function(e){var o=document.querySelector('details.obu-exp[open]');if(o&&!o.contains(e.target))o.removeAttribute('open')});
document.addEventListener('input',function(e){
 var t=e.target;if(!OU.d||OU.mode!=='form')return;
 if(t.dataset&&t.dataset.obu&&t.tagName!=='SELECT')OU.d[t.dataset.obu]=t.value;
 else if(t.classList&&t.classList.contains('obu-cat'))OU.d.cat[t.dataset.id]=t.value;
 else if(t.classList&&t.classList.contains('obu-nil')){
  var nid=t.dataset.id,nl=OU.d.lvl[nid],raw=t.value;
  if(raw==='')delete OU.d.nilai[nid];else OU.d.nilai[nid]=Number(raw);
  var bd=raw!==''&&!obuValid(nl,OU.d.nilai[nid]),kt=t.closest('.item').querySelector('.obu-ket'),LN=OBU_LVL[nl];
  t.setAttribute('aria-invalid',String(bd));
  if(kt){kt.textContent=bd&&LN?'Nilai harus '+LN.min+'-'+LN.max+' ('+obuKet(nl)+')':obuKet(nl);kt.classList.toggle('bad',bd)}
  obuSync();
 }
});
document.addEventListener('change',function(e){
 var t=e.target;
 if(t.id==='obuq'){OU.q=t.value;render();return}
 if(t.id==='obukel'){OU.kel=t.value;render();return}
 if(t.id==='oburb'){OU.rb=t.value;OU.q='';render();return}
 if(t.id==='obulb'){OU.lembar=OBU.lb[t.value]?t.value:'vario';render();return}
 if(!OU.d||OU.mode!=='form'||!t.dataset||!t.dataset.obu)return;
 if(t.dataset.obu==='lembar'){if(OBU.lb[t.value]&&t.value!==OU.d.lembar&&obuGanda()&&!OU.d.id){OU.d.lembar=t.value;OU.d.nilai={};OU.d.lvl={};OU.d.cat={};render()}return}
 OU.d[t.dataset.obu]=t.value;
 if(t.dataset.obu==='nis'&&typeof nisFormat==='function'){OU.d.nis=nisFormat(t.value)||t.value.trim();t.value=OU.d.nis}
 if(t.dataset.obu==='sel'){var u=S.users.find(function(x){return x.id===t.value});if(u&&u.kelas&&KELAS[u.kelas])OU.d.kelas=u.kelas;if(u){var nn='';try{nn=typeof akNis==='function'?akNis(u):''}catch(er){}OU.d.nis=nn||''}else if(!t.value)OU.d.nis='';render()}
 else if(t.dataset.obu==='kelas'){var cu=S.users.find(function(x){return x.id===OU.d.sel});if(cu&&cu.kelas!==OU.d.kelas){OU.d.sel='';OU.d.nis=''}render()}
});

/* ---- Menu, tab, dan tombol kembali ---- */
var _viewKatU=viewKatalog;
viewKatalog=function(){
 if(S.tab==='observasi-ukk'&&can('observasi'))return viewObservasiUkk();
 return _viewKatU.apply(this,arguments);
};
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('observasi-ukk')<0)NAVTABS.push('observasi-ukk');
var _renderU=render;
render=function(){
 _renderU.apply(this,arguments);
 try{
  if(!S.user||!can('observasi'))return;
  var sb=document.querySelector('.sbody');if(!sb||sb.querySelector('[data-v="observasi-ukk"]'))return;
  var cur=V.mode==='list'?S.tab:'';
  var html='<button type="button" class="srow" data-act="menu" data-v="observasi-ukk"'+(cur==='observasi-ukk'?' aria-current="page"':'')+'><span class="ico">'+svg(ICO['observasi-ukk'],22)+'</span><span class="st"><b>Observasi UKK</b><small>Lembar skala 1-4 dan rekap nilai</small></span>'+svg(ICO.chev,18)+'</button>';
  var ks=sb.querySelectorAll('[data-v^="kelas:"]'),ref=ks.length?ks[ks.length-1]:null;
  if(ref)ref.insertAdjacentHTML('afterend',html);
  else{var chips=[].slice.call(sb.querySelectorAll('.chip')),sesi=chips.filter(function(c){return /Sesi/.test(c.textContent)})[0];if(sesi)sesi.insertAdjacentHTML('beforebegin',html);else sb.insertAdjacentHTML('beforeend',html)}
 }catch(err){}
};
window.addEventListener('load',function(){
 if(typeof bkBack!=='function')return;
 var b0=bkBack;
 bkBack=function(){
  if(S.user&&S.tab==='observasi-ukk'&&OU.mode!=='list'&&!document.querySelector('.ui-ov')){
   var c=document.querySelector('[data-act="obu-cancel"]');
   if(c){c.click();return}
   OU.mode='list';OU.d=null;OU.ds=null;OU.view=null;render();return;
  }
  return b0.apply(this,arguments);
 };
});
