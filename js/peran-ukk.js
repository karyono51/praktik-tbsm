/* peran-ukk.js: peran Penguji Eksternal UKK, Penguji Internal UKK, dan Pengawas Sekolah. Dimuat setelah pengawas.js.
   - Penguji Internal UKK (`pengujiin`): guru/asesor internal sekolah; hak dan pembatasan menu sama dengan penguji eksternal
     (lihat `pg()`); bedanya hanya label peran (di PDF: "Penguji 1 (Internal)"). Tanda tangan: js/ttd-ukk.js.
   - Penguji Eksternal UKK (`penguji`): penguji dari DUDI atau LSP yang hanya mengisi Observasi UKK (lembar skala 1-4) dan
     melihat observasi yang ia isi sendiri. Menu Rekap, Akun, LKPD, kelas UKK, dan observasi guru disembunyikan (termasuk kelompok
     kosong, hitungan, dan kotak Cari menu di laci berkelompok); tab selain Beranda, Observasi UKK, Nilai akhir UKK, dan Acuan
     dialihkan kembali ke Observasi UKK. Beranda penguji berisi pintasan saja (tanpa ringkasan nilai). Setelah masuk, penguji
     langsung mendarat di Observasi UKK; Beranda tetap bisa dibuka lewat tombol Beranda. Rombel/Kelas awal di Observasi UKK dan di Rekap Nilai Akhir UKK = Kelas XII.
   - Pengawas Sekolah (`pengawassek`): hanya-lihat seperti Kepala Sekolah (isLihat() di core.js, kepsek.js), kecuali boleh mengisi
     Observasi guru (supervisi). Ia melihat semua observasi tetapi hanya dapat mengubah atau menghapus yang ia isi sendiri.
   - Syarat di Appwrite: akun diberi label `guru` (agar boleh membaca koleksi). Lihat docs-PERAN-UKK.md. */
(function(){
 if(typeof PERAN==='undefined'||typeof PERM==='undefined')return;
 PERAN.penguji='Penguji Eksternal UKK';
 PERAN.pengujiin='Penguji Internal UKK';
 PERAN.pengawassek='Pengawas Sekolah';
 PERM.penguji=['observasi'];
 PERM.pengujiin=['observasi'];
 PERM.pengawassek=['nilai','observasi','observasi-semua','akademik'];
 URUT=URUT.filter(function(r){return r!=='penguji'&&r!=='pengujiin'&&r!=='pengawassek'});
 var k=URUT.indexOf('kepsek');URUT.splice(k<0?1:k+1,0,'pengawassek');
 var g=URUT.indexOf('guru');URUT.splice(g<0?URUT.length:g+1,0,'penguji');
 var gi=URUT.indexOf('penguji');URUT.splice(gi<0?URUT.length:gi,0,'pengujiin');

 var ob0=window.obsBoleh;
 if(typeof ob0==='function')window.obsBoleh=function(r){
  try{if(S.user&&actRole()==='pengawassek')return !!r&&r.pengamatId===S.user.id}catch(e){}
  return ob0.apply(this,arguments);
 };

 var OK=/^(beranda|observasi-ukk|nilai-akhir-ukk|acuan)$/;
 function pg(){try{return !!S.user&&(actRole()==='penguji'||actRole()==='pengujiin')}catch(e){return false}}
 /* Rombel / Kelas awal penguji = Kelas XII (rombel tingkat XII pertama bila ada Administrasi Akademik). Hanya sekali per akun
    per sesi halaman, jadi penguji tetap boleh memilih rombel lain. */
 function rbAwal(){
  try{
   if(typeof OU==='undefined'||typeof obuRbOpsi!=='function'||typeof obuTingkat!=='function'||!S.user)return;
   /* Data rombel (Administrasi Akademik) dimuat belakangan: pada render pertama pilihan masih berupa Kelas (kunci 'kXII'), lalu berganti
      menjadi rombel sungguhan. Pilihan otomatis yang kuncinya hilang itu dipilih ulang; pilihan manual penguji tidak disentuh. */
   var uid=S.user.id,basi=!!OU.rb&&OU.rbAuto===OU.rb&&!obuRbPilih();
   if(!basi&&(OU.rb||OU.rbAwal===uid))return;
   if(basi)OU.rb='';
   var o=obuRbOpsi().filter(function(x){return !x.tanpa&&obuTingkat(x)==='XII'})[0];
   if(o){OU.rb=o.key;OU.rbAuto=o.key;OU.rbAwal=uid}
   else if(typeof AKD==='undefined'||AKD.loaded||typeof akLoad!=='function')OU.rbAwal=uid;
  }catch(e){}
  /* Rekap Nilai Akhir UKK: filter Kelas awal juga Kelas XII (kosong = Semua kelas; tetap bisa diganti) */
  try{
   if(typeof UA!=='undefined'&&typeof KELAS!=='undefined'&&S.user&&!UA.kel&&UA.awal!==S.user.id){
    UA.awal=S.user.id;
    if(KELAS.XII)UA.kel='XII';
   }
  }catch(e){}
 }
 /* Beranda penguji: pintasan saja. Beranda bawaan memuat ringkasan nilai seluruh data dan pintasan ke menu yang tidak boleh dibuka penguji. */
 if(typeof viewBeranda==='function'){
  var vb0=viewBeranda;
  viewBeranda=function(){
   if(!pg())return vb0.apply(this,arguments);
   var tl=[['observasi-ukk','Observasi UKK','g2'],['nilai-akhir-ukk','Nilai akhir UKK','g1'],['acuan','Acuan','g3']];
   return secHead('menu','Pintasan')+'<div class="tiles n'+tl.length+'">'+tl.map(function(t){
    return '<button type="button" class="tile" data-act="menu" data-v="'+t[0]+'"><span class="ico '+t[2]+'">'+svg(ICO[t[0]]||ICO.menu,26)+'</span><span>'+t[1]+'</span></button>'}).join('')+'</div>';
  };
 }
 /* mendarat di Observasi UKK hanya pada render pertama setelah masuk; sesudah itu Beranda boleh dibuka */
 var mendarat='';
 if(typeof enter==='function'){var en0=enter;enter=function(){mendarat='';return en0.apply(this,arguments)}}
 if(typeof render!=='function')return;
 var r0=render;
 render=function(){
  if(pg()){
   if(mendarat!==S.user.id){mendarat=S.user.id;if(S.tab==='beranda')S.tab='observasi-ukk'}
   if(!OK.test(S.tab||''))S.tab='observasi-ukk';
   rbAwal();
  }
  r0.apply(this,arguments);
  try{
   if(!pg())return;
   var sb=document.querySelector('.sbody');if(!sb)return;
   [].forEach.call(sb.querySelectorAll('.srow[data-act="menu"]'),function(b){if(!OK.test(b.getAttribute('data-v')||''))b.remove()});
   [].forEach.call(sb.querySelectorAll('.chip'),function(c){var n=c.nextElementSibling;if(!n||n.classList.contains('chip'))c.remove()});
   /* laci menu berkelompok (menu-dasbor.js) dibentuk SEBELUM penyaringan ini: rapikan kelompok yang jadi kosong,
      hitungan dan ringkasan kelompok yang tersisa, serta kotak Cari menu / Buka semua yang tidak berguna lagi */
   [].forEach.call(sb.querySelectorAll('.grpbox'),function(bx){
    if(bx.classList.contains('mn-hasil')||bx.querySelector('.srow'))return;
    var h=bx.id?sb.querySelector('.chip.grp[aria-controls="'+bx.id+'"]'):null;
    if(h)h.remove();
    bx.remove();
   });
   [].forEach.call(sb.querySelectorAll('.chip.grp.rec'),function(h){var n=h.nextElementSibling;if(!n||!n.querySelector('.srow')){if(n)n.remove();h.remove()}});
   [].forEach.call(sb.querySelectorAll('.chip.grp[aria-controls]'),function(h){
    var bx=document.getElementById(h.getAttribute('aria-controls'));if(!bx)return;
    var rs=[].slice.call(bx.querySelectorAll('.srow')),gn=h.querySelector('.gn'),gl=h.querySelector('.gl'),gs=h.querySelector('.gs');
    if(gn)gn.textContent=String(rs.length);
    h.setAttribute('aria-label',(gl?gl.textContent:'')+', '+rs.length+' menu');
    if(gs)gs.textContent=rs.map(function(r){var b=r.querySelector('b');return b?String(b.textContent||'').trim():''}).filter(Boolean).slice(0,3).join(', ')+(rs.length>3?', ...':'');
   });
   [].forEach.call(sb.querySelectorAll('.mn-cari,.mn-hasil,.mn-semua'),function(x){x.remove()});
  }catch(e){}
 };
})();
