/* back.js: satu sumber kebenaran untuk "kembali satu tingkat". Dipakai oleh tombol back HP dan tombol Kembali di bawah breadcrumb (breadcrumb.js).
   Tiap tingkat didaftarkan sekali di tabel BK_LANGKAH (urutan = prioritas): {l: nama tujuan, a: sedang aktif?, n: cara naik, f: true bila layar itu formulir/editor
   yang sudah punya tombol Batal sendiri, jadi baris Kembali tidak ditampilkan}. Halaman TIDAK lagi membuat tombol Kembali sendiri-sendiri.
   Tombol back HP:
   - Semua peran: back hanya mundur satu tingkat di dalam aplikasi sampai Beranda. Di Beranda back tidak keluar dari aplikasi.
   - Siswa saat mode Ujian (LKPD Ujian terbuka, Unit Ujian berjalan, atau CBT Online Ujian berjalan/mengirim): back dinonaktifkan.
   - Back selalu mundur satu tingkat: sub-halaman Bank soal/CBT Online -> halaman utamanya, hasil penilaian yang belum disimpan meminta konfirmasi dulu.
   Cara kerja: riwayat peramban diberi satu entri penjaga. Setiap back yang jatuh ke entri dasar dipasang penjaga lagi. */
function bkCbtUjian(){
 /* CBT Online mode Ujian milik siswa: sedang dikerjakan (run) atau sedang mengirim jawaban (sending) */
 if(typeof BS==='undefined'||!S.user||isStaff()||(S.tab!=='banksoal'&&S.tab!=='cbtonline'))return false;
 if(BS.sub==='sending')return true;
 return !!(BS.sub==='run'&&BS.run&&BS.run.mode==='ujian'&&!BS.run.done);
}
function bkUjian(){
 if(!S.user||isStaff())return false;
 if(V.mode==='list'&&bkCbtUjian())return true;
 if(V.mode==='exam')return !(V.job&&V.job.ukk&&V.job.cfg&&V.job.cfg.mode==='latihan'); /* Latihan UKK boleh keluar (waktu tetap berjalan, isian tersimpan) */
 if(S.tab!=='lkpd'||!LK.open||LK.detail||LK.editor||['materi','kerja','evaluasi'].indexOf(LK.tab)<0)return false;
 var m=typeof lkmCur==='function'?lkmCur():null;
 return !!(m&&lkmCfg(m).mode==='ujian');
}

/* jalankan aksi yang sama dengan tombol di halaman tanpa harus ada tombolnya (handler lama tetap dipakai, termasuk konfirmasinya) */
function bkKlik(atr,nilai,v){
 var el=document.createElement('span');el.setAttribute(atr,nilai);if(v!=null)el.setAttribute('data-v',v);el.hidden=true;
 (document.getElementById('app')||document.body).appendChild(el);
 try{el.click()}finally{if(el.parentNode)el.parentNode.removeChild(el)}
}
function bkNamaMenu(){var m=typeof MENU_ITEM!=='undefined'&&MENU_ITEM[S.tab];return m?m[1]:'Kembali'}
function bkAda(sel){return !!document.querySelector(sel)}
function bkBS(){return typeof BS!=='undefined'&&(S.tab==='banksoal'||S.tab==='cbtonline')}
function bkTutupForm(sel,kunci){var x=document.querySelector(sel);if(x)x.click();else{BS[kunci]=null;render()}}
var BK_LANGKAH=[
 /* Bank soal / CBT Online */
 {l:'Daftar soal',f:true,a:function(){return bkBS()&&!!BS.form},n:function(){bkTutupForm('[data-bs="batalform"]','form')}},
 {l:'Daftar sesi',f:true,a:function(){return bkBS()&&!!BS.sf},n:function(){bkTutupForm('[data-bs="sesibatal"]','sf')}},
 {l:'Daftar soal',a:function(){return bkBS()&&BS.sub==='uraian'&&typeof UR!=='undefined'&&!!(UR.sesi&&UR.qid)},n:function(){bkKlik('data-ur','back')}},
 {l:'Sesi uraian',a:function(){return bkBS()&&BS.sub==='uraian'&&typeof UR!=='undefined'&&!!UR.sesi},n:function(){bkKlik('data-ur','home')}},
 {l:'Beranda',f:true,top:true,a:function(){return bkBS()&&BS.sub==='run'&&!!BS.run},n:function(){bkBeranda()}},
 {l:bkNamaMenu,a:function(){return bkBS()&&!!BS.sub&&BS.sub!=='home'},n:function(){BS.sub='home';BS.res=null;render()}},
 /* LKPD */
 {l:'Daftar LKPD',a:function(){return S.tab==='lkpd'&&typeof LKS!=='undefined'&&!!LKS.id&&!LK.open&&!LK.detail&&!LK.editor},n:function(){bkKlik('data-act','lks-list')}},
 {l:'Daftar LKPD',a:function(){return S.tab==='lkpd'&&typeof LKA!=='undefined'&&!!LKA.id},n:function(){LKA.id=null;render()}},
 {l:'LKPD',a:function(){return S.tab==='lkpd'&&!!LK.detail},n:function(){bkKlik('data-act','lk-back')}},
 {l:'Daftar LKPD',f:true,a:function(){return S.tab==='lkpd'&&!!LK.editor},n:function(){
   if(!uiOk('bkeditor','Tutup editor?\nPerubahan yang belum disimpan akan hilang.',function(){bkBack()},{ok:'Tutup',danger:true}))return;
   LK.editor=null;LK.open=false;LK.tab='materi'}},
 {l:'Daftar LKPD',a:function(){return S.tab==='lkpd'&&!!LK.open},n:function(){LK.open=false;LK.detail=null;LK.editor=null;LK.preview=false;LK.tab='materi';render()}},
 /* Catatan: beberapa modul (observasi-ukk, ukk-kelola, pkl, cek-sinkron, lkpd-staff, lkpd-samakan, observasi-editor) membungkus bkBack
    untuk keadaan yang butuh pemeriksaan sendiri (draf belum disimpan, dsb). Pembungkus itu berjalan lebih dulu; entri di tabel ini
    tetap perlu agar nama tujuan di tombol Kembali selalu benar dan tombol tidak ditampilkan di layar formulir. */
 {l:'Daftar observasi',f:true,a:function(){return typeof OBE!=='undefined'&&!!OBE.st},n:function(){if(typeof obeTutup==='function')obeTutup()}},
 {l:'PKL',f:true,a:function(){return S.tab==='pkl'&&typeof PK!=='undefined'&&PK.mode!=='list'},n:function(){PK.mode='list';PK.f=null;PK.msg='';render()}},
 /* Observasi guru dan Observasi UKK */
 {l:'Daftar observasi',f:function(){return bkAda('[data-act="ob-cancel"]')},a:function(){return (S.tab==='observasi'||S.tab==='observasi-siswa')&&typeof OB!=='undefined'&&OB.mode!=='list'},
  n:function(){if(bkAda('[data-act="ob-cancel"]'))bkKlik('data-act','ob-cancel');else bkKlik('data-act','ob-back')}},
 {l:'Observasi UKK',f:function(){return bkAda('[data-act="obu-cancel"]')},a:function(){return S.tab==='observasi-ukk'&&typeof OU!=='undefined'&&OU.mode!=='list'},
  n:function(){if(bkAda('[data-act="obu-cancel"]'))bkKlik('data-act','obu-cancel');else bkKlik('data-act','obu-back')}},
 {l:'Katalog UKK',a:function(){return S.tab==='nilai-akhir-ukk'},n:function(){bkKlik('data-act','menu','katalog')}},
 /* UKK: kelola unit */
 {l:'Daftar UKK',f:true,a:function(){return S.tab==='katalog'&&typeof UKS!=='undefined'&&!!UKS.ed},n:function(){bkKlik('data-uke-a','cancel')}},
 {l:'Kelola unit',a:function(){return S.tab==='katalog'&&typeof UKS!=='undefined'&&!!UKS.prev},n:function(){bkKlik('data-act','ukm-prev-close')}},
 {l:'Daftar UKK',a:function(){return S.tab==='katalog'&&typeof UKS!=='undefined'&&!!UKS.id},n:function(){bkKlik('data-act','ukm-list')}},
 /* menu lain yang punya halaman dalam */
 {l:'Absensi',a:function(){return S.tab==='absensi'&&typeof AB!=='undefined'&&AB.tab==='rekap'},n:function(){bkKlik('data-act','abback')}},
 {l:'Daftar alumni',a:function(){return S.tab==='alumni'&&typeof ALM!=='undefined'&&ALM.v!=='list'},n:function(){bkKlik('data-act','al-batal')}},
 {l:'Rekap kompetensi',a:function(){return S.tab==='kompetensi'&&typeof KP!=='undefined'&&!!KP.key},n:function(){bkKlik('data-act','kp-back')}},
 /* paling akhir: dari halaman menu mana pun kembali ke Beranda */
 {l:'Beranda',top:true,a:function(){return S.tab!=='beranda'},n:function(){bkBeranda()}}
];
function bkBeranda(){S.tab='beranda';LK.open=false;LK.detail=null;LK.editor=null;LK.preview=false;render()}
/* langkah yang sedang berlaku (atau null), sama persis untuk tombol back HP dan tombol di bawah breadcrumb */
function bkLangkah(){
 if(!window.S||!S.user||V.mode!=='list')return null;
 for(var i=0;i<BK_LANGKAH.length;i++){var s=BK_LANGKAH[i];try{if(s.a())return s}catch(e){}}
 return null;
}
function bkLabel(s){var l=typeof s.l==='function'?s.l():s.l;return l||'Kembali'}
function bkFormulir(s){try{return typeof s.f==='function'?!!s.f():!!s.f}catch(e){return false}}
function bkBack(){
 if(!S.user)return;
 if(document.getElementById('tp-panel')&&typeof tpTutup==='function'){tpTutup();return}
 if(document.querySelector('.ui-ov')){var x=document.querySelector('.ui-ov [data-u="x"]');if(x)x.click();return}
 if(bkUjian()){toast('Tombol kembali dinonaktifkan selama ujian. Selesaikan dan kirim dulu.');return}
 if(V.mode==='exam'){var bk=document.querySelector('[data-act="back"]');if(leaveExam(bk||null))render();return}
 if(V.mode==='result'&&!V.saved&&V.items&&!uiOk('bkhasil','Hasil penilaian belum disimpan.\nKeluar sekarang akan membuang hasil ini.',function(){bkBack()},{ok:'Buang hasil',danger:true}))return;
 if(V.mode!=='list'){V.mode='list';render();window.scrollTo(0,0);return}
 var s=bkLangkah();
 if(s){s.n();window.scrollTo(0,0)}
}
(function(){
 try{
  if(!(history.state&&history.state.tbsm)){history.replaceState({tbsm:'base'},'');history.pushState({tbsm:'guard'},'')}
 }catch(e){}
 window.addEventListener('popstate',function(e){
  var s=e.state;
  if(s&&(s.tbsm==='guard'||s.sheet))return;
  try{history.pushState({tbsm:'guard'},'')}catch(x){}
  bkBack();
 });
})();
