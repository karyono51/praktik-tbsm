/* bahasa-awam.js: pesan untuk pengguna ditulis dengan bahasa tindakan, bukan bahasa teknis. Dimuat sesudah ux.js, sebelum rute.js.
   1. toast(): pesan galat mentah ("Gagal menyimpan ke server: Failed to fetch") diubah jadi "apa yang terjadi + apa yang dilakukan".
      Detail asli tidak hilang: disimpan di window.TBSM_GALAT (maks 30) dan console.warn, untuk admin yang perlu menelusuri.
   2. Teks layar untuk Siswa dan Guru: istilah sistem (Appwrite, Neon, "server mengembalikan N catatan") diganti kata awam.
      Admin tetap melihat istilah asli karena memang mengurus sistemnya.
   Layar ujian (V.mode==='exam') tidak disentuh. Semua langkah idempoten dan gagal-diam. */
(function(){
 'use strict';
 var LOG=[];window.TBSM_GALAT=LOG;
 function ujian(){try{return typeof V!=='undefined'&&V&&V.mode==='exam'}catch(e){return false}}
 function peran(){try{return typeof actRole==='function'?actRole():''}catch(e){return ''}}
 function awam(){var p=peran();return p==='siswa'||p==='guru'||p==='proktor'}

 /* jenis galat dari isi pesan teknis */
 var JENIS=[
  [/failed to fetch|networkerror|network request|load failed|timeout|timed out|offline|err_internet|koneksi/i,'jaringan'],
  [/401|unauthori[sz]ed|session|missing scope|user_(?:unauthorized|session)|not authorized|login|sesi/i,'sesi'],
  [/403|forbidden|permission|izin|hak akses/i,'izin'],
  [/404|not found|tidak ditemukan|document_not_found/i,'hilang'],
  [/409|already exists|duplicate|sudah ada|ganda/i,'ganda'],
  [/429|rate limit|too many|quota|kuota|limit/i,'padat'],
  [/5\d\d|internal|server error|unavailable|bad gateway/i,'server']
 ];
 var SARAN={
  jaringan:'Sinyal sedang lemah. Data aman di HP dan dikirim otomatis saat sinyal kembali.',
  sesi:'Sesi masuk Anda habis. Silakan masuk lagi, data yang sudah diisi tidak hilang.',
  izin:'Akun Anda belum diizinkan untuk tindakan ini. Hubungi admin sekolah bila perlu.',
  hilang:'Data yang dimaksud tidak ditemukan, mungkin sudah dihapus. Muat ulang halaman lalu coba lagi.',
  ganda:'Data ini sudah ada, jadi tidak disimpan dua kali.',
  padat:'Layanan sedang padat. Tunggu sebentar lalu coba lagi.',
  server:'Layanan sedang bermasalah. Coba lagi beberapa saat lagi.',
  lain:'Ada kendala. Coba lagi, dan bila berulang, beri tahu guru atau admin.'
 };
 function jenis(tail){for(var i=0;i<JENIS.length;i++)if(JENIS[i][0].test(tail))return JENIS[i][1];return 'lain'}

 /* "Gagal menyimpan ke server: <teknis>" -> "Belum berhasil menyimpan. <saran>" */
 var POLA=/^((?:Gagal|Sinkronisasi gagal|Arsip gagal|Hapus gagal|Impor gagal|Ekspor gagal)[^:]{0,60}):\s*([\s\S]+)$/i;
 function aksi(depan){
  var s=String(depan||'').replace(/\s*(ke|di|dari)\s+server\b/i,'').replace(/^Sinkronisasi gagal$/i,'Menyinkronkan data').replace(/^Arsip gagal$/i,'Mengarsipkan').replace(/^Hapus gagal$/i,'Menghapus');
  s=s.replace(/^Gagal\s+/i,'').replace(/^Impor gagal$/i,'Mengimpor data').replace(/^Ekspor gagal$/i,'Mengekspor data');
  s=s.charAt(0).toUpperCase()+s.slice(1);
  return s;
 }
 function ramah(m){
  var t=String(m==null?'':m);
  var h=t.match(POLA);
  if(h){
   var j=jenis(h[2]);
   try{LOG.push({t:Date.now(),pesan:t});if(LOG.length>30)LOG.shift();console.warn('[galat]',t)}catch(e){}
   return aksi(h[1])+' belum berhasil. '+SARAN[j];
  }
  /* kata sistem di pesan biasa */
  return t.replace(/Data tersinkron ke Appwrite/,'Data tersimpan dan sinkron')
   .replace(/Link report butuh koneksi Appwrite\./,'Tautan laporan butuh koneksi internet.')
   .replace(/Ujian dilanjutkan dari server/,'Ujian dilanjutkan dari terakhir Anda mengerjakan')
   .replace(/Jam server belum terbaca, memakai jam perangkat sementara/,'Jam belum bisa dicocokkan, sementara memakai jam HP')
   .replace(/Offline: tes Drive butuh internet/,'Tidak ada sinyal. Tes ini butuh internet.')
   .replace(/Offline: tidak bisa memeriksa server/,'Tidak ada sinyal, belum bisa memeriksa.')
   .replace(/Terkirim ke server saat online/,'Dikirim otomatis saat sinyal kembali');
 }
 var toastLama=typeof window.toast==='function'?window.toast:null;
 if(toastLama){
  window.toast=function(m){var x=m;try{x=ramah(m)}catch(e){}return toastLama.call(this,x)};
 }

 /* teks layar (hanya Siswa/Guru/Proktor) */
 var GANTI=[
  [/\s*·\s*server mengembalikan\s+\d+\s+catatan tanggal\s+[\d-]+\s*\(\d+\s+masuk,\s*\d+\s+pulang\)/g,''],
  [/Link report butuh koneksi Appwrite\./g,'Tautan laporan butuh koneksi internet.'],
  [/Memuat arsip dari Drive…/g,'Memuat arsip…'],
  [/Arsip gagal dimuat, rekap minggu lama bisa belum lengkap \([^)]*\)\./g,'Arsip belum bisa dimuat, rekap minggu lama bisa belum lengkap. Coba segarkan.'],
  [/Gagal menyimpan ke server/g,'Belum berhasil menyimpan'],
  [/dari server/g,'dari layanan'],
  [/ke server/g,'ke layanan']
 ];
 function teksLayar(){
  if(ujian()||!awam())return;
  var app=document.getElementById('app');if(!app)return;
  var w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT,null),n,ubah=[];
  while((n=w.nextNode())){
   var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName))continue;
   var v=n.nodeValue;if(!v||v.length<8)continue;
   var x=v;for(var i=0;i<GANTI.length;i++)x=x.replace(GANTI[i][0],GANTI[i][1]);
   if(x!==v)ubah.push([n,x]);
  }
  ubah.forEach(function(a){a[0].nodeValue=a[1]});
 }

 /* aksesibilitas tambahan (butir 6): nama untuk tombol ikon, peran dan status untuk widget umum */
 function aksesibel(){
  if(ujian())return;
  var app=document.getElementById('app');if(!app)return;
  Array.prototype.forEach.call(app.querySelectorAll('button:not([aria-label])'),function(b){
   if((b.textContent||'').trim())return;
   var t=b.getAttribute('title')||b.getAttribute('data-act')||'';
   if(t)b.setAttribute('aria-label',String(t).replace(/[-_]+/g,' '));
  });
  Array.prototype.forEach.call(app.querySelectorAll('img:not([alt])'),function(i){i.setAttribute('alt','')});
  Array.prototype.forEach.call(app.querySelectorAll('.note:not([role]),.err:not([role])'),function(e){
   if(e.classList.contains('err')||e.classList.contains('bad'))e.setAttribute('role','alert');
  });
  Array.prototype.forEach.call(app.querySelectorAll('table:not([data-awam])'),function(t){
   t.setAttribute('data-awam','1');
   Array.prototype.forEach.call(t.querySelectorAll('thead th:not([scope])'),function(h){h.setAttribute('scope','col')});
  });
 }

 function aman(){var f=[teksLayar,aksesibel];for(var i=0;i<f.length;i++){try{f[i]()}catch(e){}}}
 if(typeof render==='function'){var lama=render;render=function(){var r=lama.apply(this,arguments);aman();return r}}
 if(typeof MutationObserver==='function'){
  var jd=0,app=document.getElementById('app');
  if(app)new MutationObserver(function(){
   if(jd)return;
   jd=window.requestAnimationFrame?window.requestAnimationFrame(function(){jd=0;aman()}):setTimeout(function(){jd=0;aman()},16);
  }).observe(app,{childList:true,subtree:true});
 }
 aman();
 window.TBSM_RAMAH=ramah;
 /* dipakai layar ujian (cbt.js): apakah pesan ini teknis, dan saran awamnya */
 window.TBSM_TEKNIS=function(m){return /failed to fetch|networkerror|network request|load failed|timed out|timeout|appwriteexception|\bhttp\b|\b[45]\d\d\b|unauthori[sz]ed|user_[a-z_]+|document_[a-z_]+/i.test(String(m||''))};
 window.TBSM_SARAN=function(m){return SARAN[jenis(String(m||''))]};
})();
