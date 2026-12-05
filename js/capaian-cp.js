/* capaian-cp.js: kartu "Capaian per elemen CP" dan kolom refleksi singkat di layar HASIL (latihan, atau ujian yang pembahasannya
   sudah dibuka). Dimuat sesudah beranda-tugas.js. Hanya MEMBACA hasil yang sudah ada; satu-satunya yang ditulis adalah catatan
   refleksi siswa di localStorage perangkat itu sendiri (tidak ke server, tidak menyentuh layar ujian atau penilaian).
   Pemetaan soal ke elemen: BSCP.info(id).e (bank-cp.js / cp-peta.js). Soal tanpa pemetaan dan uraian yang belum dinilai dilewati.
   Idempoten dan gagal-diam: bila ada galat, layar hasil tampil seperti semula. Fungsi murni diekspor (TBSM_CAPAIAN) untuk uji. */
(function(){
 'use strict';
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 var KEY='tbsm_refleksi_';
 var SKALA=[['paham','Saya sudah paham'],['ragu','Masih ragu-ragu'],['ulang','Perlu belajar lagi']];

 /* murni: urutan id soal, fungsi id->elemen, fungsi id->bagian benar (0..1 atau null), nama elemen -> daftar per elemen */
 function hitung(order,elemenOf,fracOf,nama){
  var m={},urut=[];
  (order||[]).forEach(function(id){
   var e=elemenOf(id);if(!e)return;
   var f=fracOf(id);if(typeof f!=='number'||isNaN(f))return;
   if(!m[e]){m[e]={e:e,nama:(nama&&nama[e])||e,n:0,skor:0};urut.push(e)}
   m[e].n++;m[e].skor+=Math.max(0,Math.min(1,f));
  });
  return urut.map(function(e){var x=m[e];x.pct=Math.round(x.skor/x.n*100);return x});
 }
 function status(pct,kkm){return pct>=kkm?{k:'ok',t:'Sudah baik'}:(pct>=kkm-20?{k:'warn',t:'Hampir, ulangi sebentar'}:{k:'bad',t:'Perlu diulang'})}

 /* murni: daftar hasil hitung() -> html kartu */
 function kartu(daftar,kkm){
  if(!daftar||!daftar.length)return '';
  var rows=daftar.map(function(x){
   var s=status(x.pct,kkm);
   return '<div class="cp-row"><div class="row sb"><b>'+esc(x.nama)+'</b><span class="pill '+s.k+'">'+s.t+'</span></div>'+
    '<div class="tg-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+x.pct+'" aria-label="Capaian '+esc(x.nama)+'"><i style="width:'+x.pct+'%"></i></div>'+
    '<p class="note">'+x.pct+'% dari '+x.n+' soal pada elemen ini</p></div>';
  }).join('');
  var lemah=daftar.filter(function(x){return x.pct<kkm}).map(function(x){return x.nama});
  var saran=lemah.length?'<p class="note">Saran: ulangi latihan untuk '+esc(lemah.slice(0,3).join(', '))+(lemah.length>3?' dan lainnya':'')+', lalu baca pembahasan soal yang salah.</p>':'<p class="note">Semua elemen yang diukur sudah baik. Lanjutkan ke materi berikutnya.</p>';
  return '<div class="card cp-capaian"><h2 class="sec">Capaian per elemen CP</h2>'+rows+saran+'</div>';
 }

 function baca(id){try{return JSON.parse(localStorage.getItem(KEY+id)||'null')||{}}catch(e){return {}}}
 function tulis(id,o){try{localStorage.setItem(KEY+id,JSON.stringify(o));return true}catch(e){return false}}

 /* murni: id hasil + catatan tersimpan -> html refleksi */
 function refleksi(id,cat){
  cat=cat||{};
  var pil=SKALA.map(function(s){
   return '<label class="rf-opt"><input type="radio" name="rf-'+esc(id)+'" value="'+s[0]+'" data-rf="skala" data-rid="'+esc(id)+'"'+(cat.skala===s[0]?' checked':'')+'><span>'+s[1]+'</span></label>';
  }).join('');
  return '<div class="card cp-refleksi"><h2 class="sec">Refleksiku</h2><fieldset class="rf-set"><legend class="note">Setelah latihan ini, saya merasa:</legend>'+pil+'</fieldset>'+
   '<label class="f">Satu hal yang akan saya pelajari lagi<textarea data-rf="teks" data-rid="'+esc(id)+'" rows="2" maxlength="300" placeholder="Contoh: cara membaca manual servis">'+esc(cat.teks||'')+'</textarea></label>'+
   '<p class="note" data-rf="info" aria-live="polite">Catatan ini hanya tersimpan di HP ini dan tidak dilihat guru.</p></div>';
 }

 function pasang(){
  if(typeof window.bsViewResult!=='function'||window.bsViewResult.__cp)return;
  var asli=window.bsViewResult;
  var baru=function(){
   var v=asli.apply(this,arguments);
   try{
    if(typeof v!=='string'||v.indexOf('bs-rv')<0)return v; /* hanya bila pembahasan tampil (latihan, atau ujian yang dibuka) */
    if(typeof isStaff==='function'&&isStaff())return v;
    var h0=BS.D.hasil.filter(function(x){return x.id===BS.res})[0];if(!h0)return v;
    var kkm=+(h0.kkm||(typeof S!=='undefined'&&S.kkm)||75)||75;
    var daftar=hitung(h0.order||[],
     function(id){var i=window.BSCP&&BSCP.info(id);return i?i.e:''},
     function(id){var q=bsSoalById(id);return q?bsFracH(q,(h0.ans||{})[id],h0):null},
     window.BSCP&&BSCP.NM);
    var ekstra=kartu(daftar,kkm)+(h0.mode==='latihan'?refleksi(h0.id,baca(h0.id)):'');
    if(!ekstra)return v;
    var i=v.indexOf('<div class="card"><div class="bs-rv">');
    return i<0?v+ekstra:v.slice(0,i)+ekstra+v.slice(i);
   }catch(e){return v}
  };
  baru.__cp=1;window.bsViewResult=baru;
 }

 function simpan(t){
  var id=t.getAttribute('data-rid'),k=t.getAttribute('data-rf');if(!id)return;
  var o=baca(id);if(k==='skala'){if(t.checked)o.skala=t.value}else o.teks=String(t.value||'').slice(0,300);
  var ok=tulis(id,o),info=document.querySelector('[data-rf="info"]');
  if(info)info.textContent=ok?'Tersimpan di HP ini. Tidak dilihat guru.':'Belum bisa menyimpan di HP ini.';
 }
 try{
  if(typeof document!=='undefined'&&document.addEventListener){
   document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-rf')&&t.getAttribute('data-rid'))simpan(t)});
  }
  pasang();
 }catch(e){}
 window.TBSM_CAPAIAN={hitung:hitung,kartu:kartu,refleksi:refleksi,status:status,pasang:pasang};
})();
