/* service-worker.js: cache cangkang aplikasi agar bisa dibuka offline. Data Appwrite tidak pernah di-cache. */
/*build:82b43926130e*/
var CACHE='tbsm-v2612052005';
var LOCAL=['./','index.html','tentang.html','teknologi-motor.html','kalkulator-motor.html','cek-gejala-motor.html','siap-berkendara.html','kamus-otomotif.html','cek-aki-motor.html','rasio-gir-motor.html','torsi-tenaga-motor.html','konversi-satuan-motor.html','tips-rawat-motor.html','manifest.json','manifest-df.json','manifest-medina.json','assets/logo.jpg','assets/kang-nono.jpg','assets/icon-192.png','assets/icon-512.png','assets/logo-df.png','assets/logo-medina.png','assets/icon-df-192.png','assets/icon-df-512.png','assets/icon-medina-192.png','assets/icon-medina-512.png','templates/Template_Impor_Bank_Soal.xlsx','templates/Template_Impor_LKPD.xlsx','js/awal.js?v=03294303','css/app.css?v=3c38c96b','css/banksoal.css?v=17864566','css/komponen.css?v=4f608912','css/tampilan.css?v=40cfa3d8','css/ux.css?v=314b9a27','css/ttd.css?v=12315dbf','css/absen-selfie.css?v=6c4a787b','css/publik.css?v=8cf79297','css/awam.css?v=9c7a8973','js/config.js?v=c33c50b1','js/muat-malas.js?v=89842d05','js/pustaka.js?v=34c32766','js/logo.js?v=4fc37542','js/sekolah.js?v=955ff08d','js/data.js?v=c8ae76c4','js/util.js?v=2429e371','js/komponen.js?v=63384c80','js/dialog.js?v=580e3480','js/core.js?v=8ec6f479','js/neon-db.js?v=cdb532f0','js/export.js?v=b438229c','js/views.js?v=141a04ed','js/ukk-aturan.js?v=9e758d22','js/lkpd-modul.js?v=fee9525f','js/lkpd-v2-x06.js?v=567937b2','js/lkpd-v2-xi17.js?v=a7ec0e5c','js/lkpd-v2-xi18.js?v=567d7505','js/lkpd-v2-x12.js?v=3f92be9d','js/lkpd-v2-x18.js?v=dd89a0b7','js/lkpd.js?v=d7628610','js/lkpd-kode.js?v=3030fa75','js/lkpd-v2.js?v=989cbd24','js/ui.js?v=c4cbbb89','js/nilai.js?v=40f03a44','js/pwa.js?v=2b4ae75f','js/lkpd-kelas.js?v=f6084d49','js/lkpd-timer.js?v=a39bdd61','js/nav.js?v=e603224b','js/observasi.js?v=da85f7bf','js/observasi-v2.js?v=9150a5e6','js/akun-sandi.js?v=1d653041','js/lkpd-cetak.js?v=e777164f','js/lkpd-mode.js?v=3a6f04f9','js/lkpd-pandu.js?v=a94e4841','js/lkpd-kunci.js?v=e20533ab','js/lkpd-rekap-mode.js?v=e2b03384','js/kompetensi.js?v=484f45ce','js/cek-sinkron.js?v=154908e5','js/hapus-nilai.js?v=3b3f8a4f','js/alumni.js?v=f0b199b5','js/pkl.js?v=3d6806e9','js/pkl-xls.js?v=47cbbb0a','js/pkl-io.js?v=5d9c4ddb','js/pkl-pdf.js?v=f58f63cd','js/lkpd-drive.js?v=76114f52','js/soal-tka.js?v=54730e7f','js/soal-lkpd/xi3.js?v=181d431b','js/lkpd-soal.js?v=e0c86af1','js/lkpd-v2-soal.js?v=ddb1533c','js/jam.js?v=f16589d1','js/banksoal.js?v=a14a00c7','js/ruang.js?v=2005aba2','js/banksoal-io.js?v=09aa508c','js/soal-gambar.js?v=ed58f3b8','js/ujian-server.js?v=288ddb7f','js/sinkron-cepat.js?v=3d2b3949','js/pantau-db.js?v=3f985103','js/siswa-ui.js?v=e26d27ef','js/cbt.js?v=80e46b47','js/neon-admin.js?v=549a295d','js/pra-unduh.js?v=1a0b84d3','js/cbt-staf.js?v=1d54e6e4','js/akses-latihan.js?v=9e03773c','js/cetak-siswa.js?v=79f10c57','js/label-proktor.js?v=c7c98e87','js/tebak-token.js?v=f0fb5162','js/uraian.js?v=74d03edb','js/back.js?v=2bcdce69','js/lkpd-analisis.js?v=d021663e','js/lkpd-integritas.js?v=efce26df','js/lkpd-editor.js?v=2e5565eb','js/lkpd-io.js?v=44172e36','js/lkpd-gambar.js?v=377c466e','js/lkpd-skala-gambar.js?v=2ee0febe','js/lkpd-format.js?v=1a7578da','js/soal-grup.js?v=c95a49e8','js/butir.js?v=892969d7','js/lkpd-staff.js?v=e7e48396','js/lkpd-rekap-rapi.js?v=d0ba0a10','js/observasi-ukk.js?v=a606ce4b','js/ttd-ukk.js?v=eca7504c','js/qr.js?v=3d6eac52','js/absensi.js?v=d803437a','js/absen-selfie.js?v=4384e079','js/arsip-absen.js?v=175c820e','js/ukk-akhir.js?v=0299525a','js/akademik-data.js?v=d981d7cb','js/akademik.js?v=9da73eac','js/modul-ajar.js?v=128a6d40','js/lkpd-elemen.js?v=7dd8bbe2','js/menu-peta.js?v=5cc7e4f8','js/menu-dasbor.js?v=587a8ca5','js/ukk-observasi.js?v=8a29c47a','js/ukk-kelola.js?v=91caf075','js/lkpd-samakan.js?v=7ec1f740','js/lkpd-v2-editor.js?v=16176fb6','js/lkpd-v2-struktur.js?v=20cc4f8c','js/lkpd-master.js?v=9ef13231','js/ukk-xls.js?v=e7e3b6f3','js/nilai-analisis.js?v=4f9bd0e5','js/actions.js?v=5c422c1a','js/uji-waktu.js?v=ce2ed0da','js/ukk-foto.js?v=db0e35ba','js/ukk-pdf.js?v=ff544f16','js/ukk-butir.js?v=15808c0a','js/ukk-gerbang.js?v=714ce179','js/ukk-gerbang-editor.js?v=76005fcc','js/ukk-prasyarat-pdf.js?v=68b79fdd','js/observasi-editor.js?v=c3717168','js/ukk-io.js?v=0a010076','js/cetak-uji.js?v=cdcd9aa3','js/cetak-soal.js?v=19afb113','js/cetak-riwayat.js?v=d71498bf','js/riwayat-hapus.js?v=afcaf110','js/bank-kelompok.js?v=57c64588','js/cp-peta.js?v=087de5f0','js/bank-cp.js?v=a24ab6b8','js/bank-bertingkat.js?v=ce789135','js/bank-pilihan.js?v=49c16f2f','js/bank-tata.js?v=41d64980','js/bank-filter.js?v=33fba16b','js/kepsek.js?v=9ee074b2','js/pengawas.js?v=75d2b746','js/peran-ukk.js?v=6c5b538f','js/hasil-izin.js?v=78ce1e86','js/lkpd-hapus.js?v=7ee93aa0','js/lkpd-rekap-kelas.js?v=3b97d0c4','js/tampilan.js?v=cf645efd','js/judul-menu.js?v=5edde09c','js/breadcrumb.js?v=41207b6d','js/ux.js?v=439931d5','js/bahasa-awam.js?v=34bcf41b','js/beranda-tugas.js?v=47e0d0a7','js/capaian-cp.js?v=2e8e2fc6','js/publik.js?v=f16b901f','js/rute.js?v=8ab02e36','js/pindai.js?v=1e8a502f'];
var CDN=['https://cdn.jsdelivr.net/npm/appwrite@16.0.2/dist/iife/sdk.js','https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js','https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'];
var VERSIONED=/\.(?:js|css)\?v=[0-9a-f]+$/;
var CDNHOST=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com','tessdata.projectnaptha.com'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){
  return Promise.all(LOCAL.map(function(u){
   /* alamat ?v=<hash> tidak pernah berubah isinya: pakai salinan di cache lama bila ada, unduh hanya yang baru */
   if(VERSIONED.test(u))return caches.match(u).then(function(m){return m?c.put(u,m):c.add(u)}).catch(function(){});
   return c.add(new Request(u,{cache:'reload'})).catch(function(){})}).concat(CDN.map(function(u){return c.add(u).catch(function(){})})))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;
 var u=new URL(r.url);
 if(u.origin===location.origin){
  if(VERSIONED.test(u.pathname+u.search)){
   /* berkas berversi hash: cache dulu, tanpa tanya server tiap dibuka */
   e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
    if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res
   }).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(x){return x||Response.error()})})}));
   return;
  }
  /* jaringan dulu agar versi terbaru cepat sampai, tetapi bila lebih dari 3 detik tanpa jawaban (sinyal sekolah lemah)
     pakai salinan di perangkat; unduhan tetap berjalan dan memperbarui cache untuk pembukaan berikutnya */
  var dariCache=function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})};
  var jar=fetch(r,{cache:'no-cache'}).then(function(res){
   if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res
  });
  var lambat=new Promise(function(ok){setTimeout(function(){caches.match(r,{ignoreSearch:true}).then(function(m){ok(m||null)})},3000)});
  e.respondWith(Promise.race([jar.catch(function(){return null}),lambat]).then(function(res){return res||jar.catch(dariCache)}).then(function(res){return res||dariCache()}));
  e.waitUntil(jar.catch(function(){}));
  return;
 }
 if(CDNHOST.indexOf(u.hostname)>-1){
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
   if(res&&(res.ok||res.type==='opaque')){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res})}));
 }
});
