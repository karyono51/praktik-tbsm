/* ux.js: penyempurnaan UI/UX lintas layar. Dimuat sesudah breadcrumb.js dan sebelum rute.js; pasangannya css/ux.css.
   Semua langkah idempoten (aman dijalankan berulang) dan gagal-diam: kegagalan satu langkah tidak mengganggu layar lain.
   Layar ujian (V.mode==='exam') TIDAK disentuh sama sekali.
   1. Baris Kembali + jejak halaman dibungkus jadi satu baris (.bc-row), tanpa mengubah breadcrumb.js/back.js.
   2. Kolom formulir tanpa label diberi aria-label (placeholder, judul, atau pilihan terpilih).
   3. Kolom sandi mendapat tombol Lihat/Sembunyikan.
   4. Beranda: catatan bila belum ada nilai; siswa: kartu kelas sendiri di atas; "Terakhir dibuka" dari daftar yang sudah
      disimpan menu-dasbor.js (hanya menu yang memang ada di laci peran aktif).
   5. Tautan "Lewati ke konten" dan penanda main untuk pembaca layar dan papan ketik.
   6. toast(): satu pesan pada satu waktu, role=status, durasi menyesuaikan panjang pesan. */
(function(){
 'use strict';
 function q(s,r){return (r||document).querySelector(s)}
 function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
 function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function ujian(){try{return typeof V!=='undefined'&&V&&V.mode==='exam'}catch(e){return false}}
 function peran(){try{return typeof actRole==='function'?actRole():''}catch(e){return ''}}

 /* 1. satu baris Kembali + jejak halaman */
 function barisNavigasi(){
  qa('#app .bc').forEach(function(bc){
   if(bc.parentNode&&bc.parentNode.classList.contains('bc-row'))return;
   var back=bc.nextElementSibling;
   if(!(back&&back.hasAttribute&&back.hasAttribute('data-bcb')))back=null;
   var row=document.createElement('div');row.className='bc-row';row.setAttribute('data-ux','row');
   bc.parentNode.insertBefore(row,bc);row.appendChild(bc);if(back)row.appendChild(back);
  });
  qa('#app .bc-row').forEach(function(r){if(!r.children.length&&r.parentNode)r.parentNode.removeChild(r)});
 }

 /* 2. nama untuk kolom tanpa label */
 function namaKolom(el){
  var n=el.getAttribute('placeholder')||el.getAttribute('title')||'';
  if(!n&&el.tagName==='SELECT'){var o=el.options&&el.options[el.selectedIndex];n=o?String(o.textContent||'').trim():''}
  if(!n)n=String(el.name||'').replace(/[-_]+/g,' ').trim();
  return n;
 }
 function labelKolom(){
  qa('#app input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),#app select,#app textarea').forEach(function(el){
   if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.closest('label'))return;
   if(el.id&&q('label[for="'+el.id.replace(/"/g,'\\"')+'"]'))return;
   var n=namaKolom(el);if(n)el.setAttribute('aria-label',n);
  });
 }

 /* 3. tombol lihat/sembunyikan sandi */
 function tombolSandi(){
  qa('input[type=password]').forEach(function(inp){
   if(inp.getAttribute('data-ux-pw'))return;
   var lab=inp.closest('label');if(!lab)return;
   inp.setAttribute('data-ux-pw','1');lab.classList.add('ux-pw');
   var b=document.createElement('button');b.type='button';b.className='ux-pw-btn';b.textContent='Lihat';
   b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Tampilkan sandi');
   b.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    var buka=inp.type==='password';inp.type=buka?'text':'password';
    b.textContent=buka?'Sembunyi':'Lihat';b.setAttribute('aria-pressed',buka?'true':'false');
    b.setAttribute('aria-label',buka?'Sembunyikan sandi':'Tampilkan sandi');
    try{inp.focus()}catch(x){}
   });
   lab.appendChild(b);
  });
 }

 /* 4. beranda */
 function nilaiKosong(main){
  var strip=q('.strip',main);if(!strip||q('.ux-note',main))return;
  var angka=qa('b',strip).map(function(b){return parseFloat(String(b.textContent).replace(',','.'))||0});
  if(!angka.length||angka.some(function(n){return n>0}))return;
  strip.classList.add('ux-kosong');
  var siswa=peran()==='siswa';
  strip.insertAdjacentHTML('afterend','<p class="ux-note">'+(siswa?'Belum ada nilai tercatat. Angka di atas terisi setelah kamu menyelesaikan latihan atau LKPD pertama.':'Belum ada nilai tercatat. Angka di atas terisi setelah ada penilaian, latihan, atau impor nilai.')+'</p>');
 }
 function kelasSaya(main){
  if(peran()!=='siswa')return;
  var box=q('.kcards',main);if(!box||box.classList.contains('ux-mine'))return;
  var k=String((window.S&&S.user&&S.user.kelas)||'').trim().toUpperCase().split(/\s+/)[0];
  if(!/^(XII|XI|X)$/.test(k))return;
  var mine=q('.kcard[data-v="lkpd:'+k+'"]',box);if(!mine||box.children.length<2)return;
  box.classList.add('ux-mine');mine.classList.add('kc-mine');
  if(box.firstElementChild!==mine)box.insertBefore(mine,box.firstElementChild);
 }
 function terakhir(main){
  if(q('.ux-rc-wrap',main))return;
  var anchor=q('.strip',main);if(!anchor)return;
  var id=(window.S&&S.user&&S.user.id)||'x',list=[];
  try{list=JSON.parse(localStorage.getItem('tbsm.menu.recent.'+id)||'[]')}catch(e){list=[]}
  if(!Array.isArray(list))return;
  var out=[];
  for(var i=0;i<list.length&&out.length<3;i++){
   var v=list[i];if(!v||v==='beranda')continue;
   var row=q('#drawer [data-act="menu"][data-v="'+String(v).replace(/"/g,'\\"')+'"]');
   if(!row)continue;
   var t=q('b',row),ic=q('.ico',row);if(!t)continue;
   out.push('<button type="button" data-act="menu" data-v="'+esc2(v)+'"><span class="ico g1" aria-hidden="true">'+(ic?ic.innerHTML:'')+'</span><span>'+esc2(t.textContent.trim())+'</span></button>');
  }
  if(!out.length)return;
  var h='<div class="ux-rc-wrap"><h2 class="sec">Terakhir dibuka</h2><div class="ux-rc">'+out.join('')+'</div></div>';
  var after=q('.ux-note',main);(after||anchor).insertAdjacentHTML('afterend',h);
 }
 function beranda(){
  var main=q('#app main.home');if(!main)return;
  nilaiKosong(main);kelasSaya(main);terakhir(main);
 }


 /* 4b. Bank soal: tombol aksi yang tadinya berserakan (lebar dan gaya beragam) dikelompokkan jadi satu blok:
    "Tambah soal sendiri" utama selebar layar, sisanya berpasangan. Hanya memindahkan simpul; data-bs/data-act tetap sehingga pengendali klik tidak berubah. */
 function aksiBank(){
  var main=q('#app main.stack');if(!main||q('.bs-acts',main))return;
  var baru=q(':scope>[data-bs="baru"]',main);if(!baru)return;
  var dup=q(':scope>[data-bs="dup"]',main),cetak=q(':scope>[data-bs="cetaksoal"]',main),tata=q(':scope>.lks-acts',main),io=null;
  qa(':scope>.row',main).forEach(function(r){if(!io&&q('button',r)&&!q('[data-bs="baru"]',r))io=r});
  var w=document.createElement('div');w.className='bs-acts';w.setAttribute('role','group');w.setAttribute('aria-label','Aksi bank soal');
  main.insertBefore(w,baru);
  [baru,io,dup,cetak,tata].forEach(function(n){if(n)w.appendChild(n)});
 }

 /* 4c. Deretan tab/pil yang bisa digeser: beri petunjuk bayangan di tepi yang masih punya isi tersembunyi */
 function petunjukGeser(){
  qa('.akd-tabs,.ptabs,.pk-sc-strip').forEach(function(el){
   if(el.getAttribute('data-gl'))return;
   el.setAttribute('data-gl','1');
   var up=function(){
    var max=el.scrollWidth-el.clientWidth;
    if(max<4){el.removeAttribute('data-geser');return}
    var x=Math.abs(el.scrollLeft);
    el.setAttribute('data-geser',x<4?'awal':(x>max-4?'akhir':'tengah'));
   };
   el.addEventListener('scroll',up,{passive:true});
   up();setTimeout(up,250);
  });
 }

 /* 5. lewati ke konten */
 function konten(){
  var m=q('#app main');if(m){if(!m.id)m.id='konten';if(!m.hasAttribute('tabindex'))m.setAttribute('tabindex','-1')}
  if(q('.ux-skip'))return;
  var b=document.createElement('button');b.type='button';b.className='ux-skip';b.textContent='Lewati ke konten';
  b.addEventListener('click',function(){var mm=q('#app main');if(mm){try{mm.focus({preventScroll:false});mm.scrollIntoView()}catch(e){}}});
  document.body.insertBefore(b,document.body.firstChild);
 }

 function aman(){
  if(ujian())return;
  var langkah=[barisNavigasi,labelKolom,tombolSandi,beranda,aksiBank,petunjukGeser,konten];
  for(var i=0;i<langkah.length;i++){try{langkah[i]()}catch(e){}}
 }

 /* 6. toast: satu pesan, dibacakan pembaca layar, durasi sesuai panjang pesan */
 var toastAsli=typeof window.toast==='function'?window.toast:null;
 window.toast=function(m){
  try{
   qa('.toast').forEach(function(t){if(t.parentNode)t.parentNode.removeChild(t)});
   var t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');
   t.textContent=m;document.body.appendChild(t);
   var ms=Math.min(7000,Math.max(2200,1600+String(m==null?'':m).length*55));
   setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},ms);
  }catch(e){if(toastAsli)toastAsli(m)}
 };

 /* pasang: bungkus render() agar langkah berjalan sinkron (tanpa kedip), ditambah pengamat sebagai cadangan */
 if(typeof render==='function'){
  var lama=render;
  render=function(){var r=lama.apply(this,arguments);aman();return r};
 }
 if(typeof MutationObserver==='function'){
  var jadwal=0,app=document.getElementById('app');
  if(app)new MutationObserver(function(){
   if(jadwal)return;
   jadwal=window.requestAnimationFrame?window.requestAnimationFrame(function(){jadwal=0;aman()}):setTimeout(function(){jadwal=0;aman()},16);
  }).observe(app,{childList:true,subtree:true});
 }
 /* kolom sandi juga muncul di dialog di luar #app */
 if(typeof MutationObserver==='function'&&document.body)new MutationObserver(function(){try{tombolSandi()}catch(e){}}).observe(document.body,{childList:true});
 aman();
})();
