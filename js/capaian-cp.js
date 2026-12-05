/* capaian-cp.js: kartu "Capaian per elemen CP" dan kolom refleksi singkat di layar HASIL (latihan, atau ujian yang pembahasannya
   sudah dibuka). Dimuat sesudah beranda-tugas.js. Hanya MEMBACA hasil yang sudah ada; satu-satunya yang ditulis adalah catatan
   refleksi siswa di localStorage perangkat itu sendiri. Refleksi baru dikirim ke guru bila siswa menekan "Kirim ke guru" (satu kali,
   koleksi pkl_catat jenis 'refleksi' lewat pkPut, tanpa koleksi atau izin baru; siswa memang tidak boleh mengubah dokumen setelah dibuat).
   Guru/admin: kartu "Refleksi siswa" di beranda, dimuat hanya saat tombolnya ditekan (hemat pembacaan Appwrite).
   Tidak menyentuh layar ujian atau penilaian.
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
  var aksi=cat.kirim?'<button type="button" class="btn" disabled>Sudah dikirim ke guru</button>':'<button type="button" class="btn primary" data-rf="kirim" data-rid="'+esc(id)+'">Kirim ke guru</button>';
  return '<div class="card cp-refleksi"><h2 class="sec">Refleksiku</h2><fieldset class="rf-set"><legend class="note">Setelah latihan ini, saya merasa:</legend>'+pil+'</fieldset>'+
   '<label class="f">Satu hal yang akan saya pelajari lagi<textarea data-rf="teks" data-rid="'+esc(id)+'" rows="2" maxlength="300" placeholder="Contoh: cara membaca manual servis">'+esc(cat.teks||'')+'</textarea></label>'+
   aksi+'<p class="note" data-rf="info" aria-live="polite">'+(cat.kirim?'Guru bisa membaca refleksi ini.':'Catatan tersimpan di HP ini. Guru baru bisa membacanya bila kamu menekan Kirim ke guru.')+'</p></div>';
 }
 /* murni: dokumen refleksi yang dikirim siswa (ditulis ke pkl_catat lewat pkPut) */
 function dokumen(hid,user,cat,skor,lemah,tgl){
  var id='rf'+String(hid||'').replace(/[^A-Za-z0-9_]/g,'').slice(-30);
  return {id:id,sid:String(user&&user.id||''),nama:String(user&&user.nama||'').slice(0,200),kelas:String(user&&user.kelas||'').slice(0,20),
   tanggal:tgl||'',skala:cat.skala,teks:String(cat.teks||'').slice(0,300),skor:typeof skor==='number'?skor:null,lemah:(lemah||[]).slice(0,3).map(function(x){return String(x).slice(0,60)})};
 }
 /* murni: daftar dokumen refleksi (data dari siswa: tidak dipercaya) -> html kartu guru. muat: sudah dimuat dari server? */
 function kartuGuru(rows,muat){
  var h='<h2 class="sec">Refleksi siswa</h2>';
  if(!muat)return h+'<p class="note">Refleksi yang dikirim siswa setelah latihan soal.</p><button type="button" class="btn small" data-rf="muat">Lihat refleksi siswa</button>';
  var L=(rows||[]).filter(function(r){return r&&SKALA.some(function(s){return s[0]===r.skala})}).sort(function(a,b){
   return ((b.skala==='ulang')-(a.skala==='ulang'))||((b.ts||0)-(a.ts||0))}).slice(0,6);
  if(!L.length)return h+'<p class="note">Belum ada refleksi dikirim.</p><button type="button" class="btn small" data-rf="muat">Muat ulang</button>';
  var lbl={};SKALA.forEach(function(s){lbl[s[0]]=s[1]});
  var n=(rows||[]).length,u=(rows||[]).filter(function(r){return r&&r.skala==='ulang'}).length;
  return h+'<p class="note">'+n+' refleksi, '+u+' siswa merasa perlu belajar lagi. Menampilkan 6 teratas.</p>'+L.map(function(r){
   var lm=Array.isArray(r.lemah)&&r.lemah.length?' · perlu diulang: '+esc(r.lemah.slice(0,3).join(', ')):'';
   return '<div class="tg-row"><span><b>'+esc(String(r.nama||'').slice(0,60))+'</b> <span class="note">'+esc(String(r.kelas||'').slice(0,20))+' · '+esc(String(r.tanggal||'').slice(0,10))+(typeof r.skor==='number'?' · nilai '+Math.round(r.skor):'')+'</span>'+
    '<span class="pill '+(r.skala==='ulang'?'bad':r.skala==='ragu'?'warn':'ok')+'">'+esc(lbl[r.skala])+'</span>'+
    (r.teks?'<span class="note">"'+esc(String(r.teks).slice(0,300))+'"</span>':'')+(lm?'<span class="note">'+lm.slice(3)+'</span>':'')+'</span></div>';
  }).join('')+'<button type="button" class="btn small" data-rf="muat">Muat ulang</button>';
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
 /* siswa: kirim satu kali ke guru */
 function kirim(b){
  var id=b.getAttribute('data-rid'),o=baca(id),ta=document.querySelector('textarea[data-rf="teks"][data-rid="'+id+'"]');
  if(ta)o.teks=String(ta.value||'').slice(0,300);
  if(!o.skala){toast('Pilih dulu perasaanmu setelah latihan ini.');return}
  if(o.kirim){return}
  if(typeof pkPut!=='function'||typeof PK==='undefined'||!PK.D){toast('Belum bisa dikirim sekarang. Coba lagi nanti.');return}
  var h0=BS.D.hasil.filter(function(x){return x.id===id})[0]||{};
  var lemah=hitung(h0.order||[],function(q){var i=window.BSCP&&BSCP.info(q);return i?i.e:''},function(q){var s=bsSoalById(q);return s?bsFracH(s,(h0.ans||{})[q],h0):null},window.BSCP&&BSCP.NM)
   .filter(function(x){return x.pct<(+h0.kkm||75)}).map(function(x){return x.nama});
  var d=dokumen(id,S.user,o,h0.score,lemah,typeof pkToday==='function'?pkToday():'');
  if(!PK.D.refleksi)PK.D.refleksi=[];
  if(typeof PKC!=='undefined')PKC.refleksi='pkl_catat';
  b.disabled=true;b.textContent='Mengirim...';
  pkPut('refleksi',d).then(function(ok){
   o.kirim=1;tulis(id,o);b.textContent='Sudah dikirim ke guru';
   var info=document.querySelector('[data-rf="info"]');
   if(info)info.textContent=ok?'Terkirim. Guru bisa membaca refleksi ini.':'Tersimpan di HP, dikirim otomatis saat sinyal kembali.';
  },function(){b.disabled=false;b.textContent='Kirim ke guru';toast('Belum terkirim. Coba lagi sebentar lagi.')});
 }
 /* guru/admin: muat dari server hanya saat diminta */
 var GU={muat:0,busy:0};
 function peran(){try{return typeof actRole==='function'?actRole():''}catch(e){return ''}}
 function ujianAktif(){try{return typeof V!=='undefined'&&V&&V.mode==='exam'}catch(e){return false}}
 function htmlGuru(){
  var p=peran();if(p!=='guru'&&p!=='admin')return '';
  if(typeof PK==='undefined'||typeof pkLoad!=='function')return '';
  return kartuGuru((PK.D&&PK.D.refleksi)||[],GU.muat);
 }
 function muatGuru(b){
  if(GU.busy)return;GU.busy=1;if(b){b.disabled=true;b.textContent='Memuat...'}
  if(typeof PKC!=='undefined')PKC.refleksi='pkl_catat';
  if(PK.D&&!PK.D.refleksi)PK.D.refleksi=[];
  pkLoad().then(function(){GU.muat=1},function(){toast('Belum bisa memuat. Coba lagi sebentar lagi.')}).then(function(){GU.busy=0;pasangGuru(true)});
 }
 function pasangGuru(paksa){
  if(ujianAktif())return;
  var main=document.querySelector('#app main.home');if(!main)return;
  var strip=main.querySelector('.strip');if(!strip)return;
  var h=htmlGuru(),old=main.querySelector('#refleksi-guru');
  if(!h){if(old)old.remove();return}
  if(old&&old._h===h&&!paksa)return;
  if(old)old.remove();
  strip.insertAdjacentHTML('beforebegin','<section class="card tugas" id="refleksi-guru" aria-label="Refleksi siswa">'+h+'</section>');
  var n=main.querySelector('#refleksi-guru');if(n)n._h=h;
 }
 function amanGuru(){try{pasangGuru()}catch(e){}}
 try{
  if(typeof render==='function'){var lama=render;render=function(){var r=lama.apply(this,arguments);amanGuru();return r}}
  amanGuru();
 }catch(e){}
 try{
  if(typeof document!=='undefined'&&document.addEventListener){
   document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-rf')&&t.getAttribute('data-rid'))simpan(t)});
   document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-rf="kirim"],[data-rf="muat"]');if(!b)return;
    try{b.getAttribute('data-rf')==='kirim'?kirim(b):muatGuru(b)}catch(x){if(typeof toast==='function')toast('Belum berhasil. Coba lagi sebentar lagi.')}
   });
  }
  pasang();
 }catch(e){}
 window.TBSM_CAPAIAN={hitung:hitung,kartu:kartu,refleksi:refleksi,dokumen:dokumen,kartuGuru:kartuGuru,status:status,pasang:pasang};
})();
