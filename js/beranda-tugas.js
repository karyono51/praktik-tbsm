/* beranda-tugas.js: kartu "Tugas saya" di beranda Siswa (LKPD berikutnya, yang perlu diulang, kemajuan) dan kartu
   "Sedang berjalan" di beranda Guru/Admin (sesi CBT yang dibuka). Dimuat sesudah bahasa-awam.js, sebelum rute.js.
   Hanya MEMBACA data yang sudah ada (LKPD_MODULES, S.lkpd, bsSesiInfo); tidak menulis data dan tidak menyentuh layar ujian.
   Idempoten dan gagal-diam. Fungsi pembangun HTML murni diekspor (TBSM_TUGAS) agar bisa diuji. */
(function(){
 'use strict';
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function ujian(){try{return typeof V!=='undefined'&&V&&V.mode==='exam'}catch(e){return false}}
 function peran(){try{return typeof actRole==='function'?actRole():''}catch(e){return ''}}
 function kelasToken(k){var t=String(k||'').trim().toUpperCase().split(/\s+/)[0];return /^(XII|XI|X)$/.test(t)?t:''}

 /* murni: kelas, modul terbit, catatan milik siswa -> {html, ada} */
 function bangunSiswa(kelas,mods,recs){
  var k=kelasToken(kelas);if(!k)return '';
  var ms=(mods||[]).filter(function(m){return m&&m.kelas===k&&m.status==='published'&&m.active!==false});
  if(!ms.length)return '';
  var last={};(recs||[]).forEach(function(r){if(!r||!r.moduleId)return;if(!last[r.moduleId]||(r.ts||0)>(last[r.moduleId].ts||0))last[r.moduleId]=r});
  var done=ms.filter(function(m){return last[m.id]}).length,total=ms.length;
  var ulang=ms.filter(function(m){var r=last[m.id];return r&&r.kompeten===false}).slice(0,2);
  var next=ms.filter(function(m){return !last[m.id]})[0];
  var rows='';
  if(next)rows+='<div class="tg-row"><span><b>Berikutnya: '+esc(next.title)+'</b><span class="note">LKPD kelas '+esc(k)+' · belum dikerjakan</span></span><button type="button" class="btn small primary" data-tugas="buka" data-m="'+esc(next.id)+'" data-k="'+esc(k)+'">Mulai</button></div>';
  ulang.forEach(function(m){var r=last[m.id];rows+='<div class="tg-row"><span><b>'+esc(m.title)+'</b><span class="note">Nilai '+Math.round(+r.score||0)+' · belum kompeten, coba ulangi</span></span><button type="button" class="btn small" data-tugas="buka" data-m="'+esc(m.id)+'" data-k="'+esc(k)+'">Ulangi</button></div>'});
  if(!next&&!ulang.length)rows+='<p class="note">Semua LKPD kelas '+esc(k)+' sudah dikerjakan dan kompeten. Kerja bagus.</p>';
  var pct=Math.round(done/total*100);
  var bar='<div class="tg-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+done+'" aria-label="Kemajuan LKPD"><i style="width:'+pct+'%"></i></div><p class="note">'+done+' dari '+total+' LKPD kelas '+esc(k)+' sudah dikerjakan</p>';
  return '<h2 class="sec">Tugas saya</h2>'+rows+bar;
 }
 /* murni: daftar sesi CBT yang dibuka -> html */
 function bangunGuru(sesi){
  var L=(sesi||[]).slice(0,3);if(!L.length)return '';
  return '<h2 class="sec">Sedang berjalan</h2>'+L.map(function(x){return '<div class="tg-row"><span><b>'+esc(x.judul)+'</b><span class="note">CBT dibuka'+(x.durasi?' · '+(+x.durasi)+' menit':'')+'</span></span><button type="button" class="btn small primary" data-act="menu" data-v="cbtonline">Pantau</button></div>'}).join('');
 }
 window.TBSM_TUGAS={siswa:bangunSiswa,guru:bangunGuru,kelasToken:kelasToken};

 function html(){
  var p=peran();
  if(p==='siswa'&&window.S&&S.user){
   try{if(typeof lkRefreshModules==='function')lkRefreshModules()}catch(e){}
   var mods=typeof LKPD_MODULES!=='undefined'?LKPD_MODULES:[];
   var recs=(S.lkpd||[]).filter(function(r){return r&&r.sid===S.user.id});
   return bangunSiswa(S.user.kelas,mods,recs);
  }
  if((p==='guru'||p==='admin')&&typeof bsSesiInfo==='function'){
   try{return bangunGuru(bsSesiInfo())}catch(e){return ''}
  }
  return '';
 }
 function pasang(){
  if(ujian())return;
  var main=document.querySelector('#app main.home');if(!main)return;
  var strip=main.querySelector('.strip');if(!strip)return;
  var h=html(),old=main.querySelector('#tugas-saya');
  if(!h){if(old)old.remove();return}
  if(old&&old._h===h)return;
  if(old)old.remove();
  strip.insertAdjacentHTML('beforebegin','<section class="card tugas" id="tugas-saya" aria-label="Tugas saya">'+h+'</section>');
  var n=main.querySelector('#tugas-saya');if(n)n._h=h;
 }
 /* buka LKPD langsung dari beranda */
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-tugas="buka"]');if(!b)return;
  try{
   var k=b.getAttribute('data-k'),id=b.getAttribute('data-m');
   if(kelasBoleh().indexOf(k)<0){toast('Kelas ini bukan kelas kamu');return}
   S.kelas=k;S.tab='lkpd';LK.module=id;LK.tab='materi';LK.detail=null;LK.editor=null;LK.preview=false;LK.open=true;
   render();window.scrollTo(0,0);
  }catch(x){}
 });
 function aman(){try{pasang()}catch(e){}}
 if(typeof render==='function'){var lama=render;render=function(){var r=lama.apply(this,arguments);aman();return r}}
 if(typeof MutationObserver==='function'){
  var jd=0,app=document.getElementById('app');
  if(app)new MutationObserver(function(){
   if(jd)return;
   jd=window.requestAnimationFrame?window.requestAnimationFrame(function(){jd=0;aman()}):setTimeout(function(){jd=0;aman()},16);
  }).observe(app,{childList:true,subtree:true});
 }
 aman();
})();
