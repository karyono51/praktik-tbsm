/* peran-ukk.js: peran Penguji Eksternal UKK dan Pengawas Sekolah. Dimuat setelah pengawas.js.
   - Penguji Eksternal UKK (`penguji`): penguji dari DUDI atau LSP yang hanya mengisi Observasi UKK (lembar skala 1-4) dan
     melihat observasi yang ia isi sendiri. Menu Rekap, Akun, LKPD, kelas UKK, dan observasi guru disembunyikan; tab selain
     Observasi UKK, Nilai akhir UKK, dan Acuan dialihkan kembali ke Observasi UKK.
   - Pengawas Sekolah (`pengawassek`): hanya-lihat seperti Kepala Sekolah (isLihat() di core.js, kepsek.js), kecuali boleh mengisi
     Observasi guru (supervisi). Ia melihat semua observasi tetapi hanya dapat mengubah atau menghapus yang ia isi sendiri.
   - Syarat di Appwrite: akun diberi label `guru` (agar boleh membaca koleksi). Lihat docs-PERAN-UKK.md. */
(function(){
 if(typeof PERAN==='undefined'||typeof PERM==='undefined')return;
 PERAN.penguji='Penguji Eksternal UKK';
 PERAN.pengawassek='Pengawas Sekolah';
 PERM.penguji=['observasi'];
 PERM.pengawassek=['nilai','observasi','observasi-semua','akademik'];
 URUT=URUT.filter(function(r){return r!=='penguji'&&r!=='pengawassek'});
 var k=URUT.indexOf('kepsek');URUT.splice(k<0?1:k+1,0,'pengawassek');
 var g=URUT.indexOf('guru');URUT.splice(g<0?URUT.length:g+1,0,'penguji');

 var ob0=window.obsBoleh;
 if(typeof ob0==='function')window.obsBoleh=function(r){
  try{if(S.user&&actRole()==='pengawassek')return !!r&&r.pengamatId===S.user.id}catch(e){}
  return ob0.apply(this,arguments);
 };

 var OK=/^(observasi-ukk|nilai-akhir-ukk|acuan)$/;
 function pg(){try{return !!S.user&&actRole()==='penguji'}catch(e){return false}}
 if(typeof render!=='function')return;
 var r0=render;
 render=function(){
  if(pg()&&!OK.test(S.tab||''))S.tab='observasi-ukk';
  r0.apply(this,arguments);
  try{
   if(!pg())return;
   var sb=document.querySelector('.sbody');if(!sb)return;
   [].forEach.call(sb.querySelectorAll('.srow[data-act="menu"]'),function(b){if(!OK.test(b.getAttribute('data-v')||''))b.remove()});
   [].forEach.call(sb.querySelectorAll('.chip'),function(c){var n=c.nextElementSibling;if(!n||n.classList.contains('chip'))c.remove()});
  }catch(e){}
 };
})();
