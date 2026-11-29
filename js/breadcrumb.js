/* breadcrumb.js: jejak halaman berformat  Beranda | Menu | Menu  di atas judul tiap menu.
   Tidak membuat daftar menu baru: label kelompok (di .akd-crumb) dan nama menu (h2 di sebelahnya) sudah dibuat oleh
   judul-menu.js, akademik.js, dan pkl.js, jadi breadcrumb selalu sama dengan judul yang tampil.
   - Beranda: tombol, kembali ke beranda (memakai data-act="menu" yang sudah ada, termasuk konfirmasi saat ujian/hasil belum disimpan).
   - Kelompok (mis. Ujian dan nilai, Pembelajaran): teks biasa, karena kelompok hanya pengelompokan di laci menu.
   - Menu aktif: teks tebal, aria-current="page".
   - Tombol Kembali tepat di bawah breadcrumb (satu-satunya tombol kembali di halaman): memanggil bkBack() di back.js, jadi perilakunya
     sama dengan tombol back HP (naik satu tingkat, konfirmasi bila ada yang belum disimpan, nonaktif saat ujian). Nama tujuan mengikuti
     tingkat yang aktif (mis. "Daftar LKPD"); di halaman utama menu tujuannya Beranda. Tidak tampil di Beranda, di layar penilaian/hasil
     (punya tombol sendiri), di layar formulir/editor (punya Batal sendiri), dan selama ujian.
   Bila nama kelompok dan nama menu sama atau yang satu diawali yang lain (mis. Alumni dan Tracer), kelompok dilewati
   agar tidak berulang. Dimuat paling akhir (setelah judul-menu.js). */
(function(){
 function polos(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
 function esc2(s){return typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

 function bangun(grup,halaman){
  var a=polos(grup),b=polos(halaman),ulang=!a||a===b||b.indexOf(a)===0||a.indexOf(b)===0;
  var li='<li><button type="button" class="bc-a" data-act="menu" data-v="beranda">Beranda</button></li>';
  if(!ulang)li+='<li class="bc-g"><span>'+esc2(grup)+'</span></li>';
  li+='<li class="bc-now" aria-current="page"><span>'+esc2(halaman)+'</span></li>';
  return '<nav class="bc" data-bc="1" aria-label="Breadcrumb"><ol>'+li+'</ol></nav>'+barisBack(false);
 }

 /* tombol Kembali di bawah breadcrumb; solo=true: halaman dalam yang tidak punya breadcrumb, tombolnya berdiri sendiri di atas halaman */
 function langkahBack(){
  if(typeof bkLangkah!=='function'||typeof bkUjian!=='function')return null;
  try{
   if(bkUjian())return null;
   var s=bkLangkah();
   if(!s||bkFormulir(s))return null;
   return s;
  }catch(e){return null}
 }
 function barisBack(solo){
  var s=langkahBack();if(!s)return '';
  if(solo&&s.top)return '';
  var l=bkLabel(s);
  return '<div class="bc-back'+(solo?' bc-solo':'')+'" data-bcb="1"><button type="button" class="btn small" data-bc-back="1" aria-label="Kembali ke '+esc2(l)+'"><span aria-hidden="true">‹</span> '+esc2(l)+'</button></div>';
 }
 /* jaga nama tujuan tetap sesuai tingkat yang aktif, tanpa menggandakan tombol */
 function segarkanBack(){
  var app=document.getElementById('app');if(!app)return;
  var ada=app.querySelectorAll('[data-bcb]'),s=langkahBack();
  if(!s){for(var i=0;i<ada.length;i++)ada[i].parentNode.removeChild(ada[i]);return}
  for(var j=1;j<ada.length;j++)ada[j].parentNode.removeChild(ada[j]);
  if(ada.length){
   var l=bkLabel(s),b=ada[0].querySelector('[data-bc-back]');
   if(b&&b.lastChild&&b.lastChild.nodeValue!==' '+l){b.lastChild.nodeValue=' '+l;b.setAttribute('aria-label','Kembali ke '+l)}
   if(ada[0].classList.contains('bc-solo')&&s.top&&ada[0].parentNode)ada[0].parentNode.removeChild(ada[0]);
   return;
  }
  /* halaman dalam tanpa breadcrumb (mis. rekap absensi, detail observasi): pasang tombol di paling atas */
  if(!s.top&&!app.querySelector('.bc'))app.insertAdjacentHTML('afterbegin',barisBack(true));
 }

 function pasang(){
  if(!window.S||!S.user)return;
  var daftar=document.querySelectorAll('#app .akd-crumb:not([data-bc])');
  for(var i=0;i<daftar.length;i++){
   var c=daftar[i],h=c.parentNode&&c.parentNode.querySelector('h2');
   var grup=(c.textContent||'').trim(),hal=h?(h.textContent||'').trim():'';
   if(!hal)continue;
   /* taruh di baris sendiri di atas ikon + judul (bukan di sebelah ikon), supaya tidak terpotong dan tetap rata kiri */
   var kepala=c.closest&&c.closest('.sechead');
   if(kepala&&kepala.parentNode){kepala.insertAdjacentHTML('beforebegin',bangun(grup,hal));c.parentNode.removeChild(c)}
   else c.outerHTML=bangun(grup,hal);
  }
  segarkanBack();
 }
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-bc-back]');
  if(b&&typeof bkBack==='function'){e.preventDefault();bkBack()}
 });

 function aman(){try{pasang()}catch(e){if(window.console)console.warn('breadcrumb',e)}}

 /* 1. setelah setiap render */
 if(typeof render==='function'){
  var lama=render;
  render=function(){var r=lama.apply(this,arguments);aman();return r};
 }
 /* 2. cadangan: judul yang disusun ulang tanpa lewat render (mis. pindah tab PKL) */
 if(typeof MutationObserver==='function'){
  var jadwal=0,app=document.getElementById('app');
  if(app)new MutationObserver(function(){
   if(jadwal)return;
   jadwal=window.requestAnimationFrame?window.requestAnimationFrame(function(){jadwal=0;aman()}):setTimeout(function(){jadwal=0;aman()},16);
  }).observe(app,{childList:true,subtree:true});
 }
 aman();
})();
