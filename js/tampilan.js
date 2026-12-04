/* tampilan.js: PUSAT pengaturan tampilan.
   - Bawaan untuk semua pengguna: ubah TP_BAWAAN lalu push.
   - Pilihan pengguna (menu Pengaturan > Tampilan) disimpan di perangkat itu saja dan mengalahkan bawaan.
   - Gayanya ada di css/tampilan.css. Setelan baru: tambah satu baris di TP_SET (dan keterangan di TP_KET, kelompok di TP_GRUP) dan aturannya di css.
   - Tema warna (ikut perangkat / terang / gelap) memakai atribut data-theme di <html>, yang sudah dikenali app.css, publik.css, dan absensi.js.
     index.html memasang tema ini lebih awal lewat skrip kecil di <head>, supaya halaman tidak berkedip terang dulu.
   Panel: kelompok bernama, penanda "diubah" pada setelan yang beda dari bawaan, tombol Kembalikan aktif hanya bila ada yang diubah,
   perubahan langsung terlihat di balik panel (latar tipis), fokus terkunci di panel, Esc dan tombol Back HP menutup, gulir halaman dikunci. */
var TP_BAWAAN={tema:'ikut',huruf:'normal',sudut:'normal',jarak:'normal',basmalah:'tampil',ringkas:'aktif',label:'tampil'};
var TP_SET=[
 ['tema','Warna aplikasi',[['ikut','Ikut perangkat'],['terang','Terang'],['gelap','Gelap']]],
 ['huruf','Ukuran huruf isi',[['kecil','Kecil'],['normal','Normal'],['besar','Besar']]],
 ['sudut','Bentuk sudut',[['tegas','Tegas'],['normal','Normal'],['bulat','Bulat']]],
 ['jarak','Jarak antarisi',[['rapat','Rapat'],['normal','Normal']]],
 ['basmalah','Basmalah di bar atas',[['tampil','Tampil'],['sembunyi','Sembunyi']]],
 ['ringkas','Header mengecil saat digulir',[['aktif','Aktif'],['mati','Mati']]],
 ['label','Label di bawah judul menu',[['tampil','Tampil'],['sembunyi','Sembunyi']]]];
/* kelompok di panel: [judul, [kunci setelan]]. Setelan yang tidak terdaftar di sini tetap tampil di kelompok terakhir. */
var TP_GRUP=[['Warna',['tema']],['Isi halaman',['huruf','sudut','jarak']],['Bar atas dan judul',['basmalah','ringkas','label']]];
var TP_KET={tema:'Ikut perangkat mengikuti mode gelap atau terang di HP.',huruf:'Berlaku di isi halaman.',sudut:'Bentuk kartu, tombol, dan kolom isian.',jarak:'Rapat memuat lebih banyak isi di layar.',basmalah:'Tulisan di bar atas.',ringkas:'Bar atas menyusut agar ruang baca lebih luas.',label:'Keterangan kecil di bawah judul menu.'};
var TP_KUNCI='tbsm_tampilan';
function tpSimpanan(){try{return JSON.parse(localStorage.getItem(TP_KUNCI))||{}}catch(e){return {}}}
/* hanya nilai yang dikenal yang dipakai; selain itu kembali ke bawaan */
function tpNilai(){
 var s=tpSimpanan(),o={};
 TP_SET.forEach(function(x){var ok=x[2].some(function(p){return p[0]===s[x[0]]});o[x[0]]=ok?s[x[0]]:TP_BAWAAN[x[0]]});
 return o;
}
/* tema: terang -> data-theme="light", gelap -> data-theme="dark", ikut -> atribut dihapus (media query perangkat berlaku) */
function tpTema(t){
 var r=document.documentElement;
 if(t==='terang')r.setAttribute('data-theme','light');else if(t==='gelap')r.setAttribute('data-theme','dark');else r.removeAttribute('data-theme');
 var warna={terang:'#F3F7F4',gelap:'#0B130F'};
 [].forEach.call(document.querySelectorAll('meta[name="theme-color"]'),function(m){
  if(!m.hasAttribute('data-tp-asal'))m.setAttribute('data-tp-asal',m.getAttribute('content')||'');
  m.setAttribute('content',warna[t]||m.getAttribute('data-tp-asal'));
 });
}
function tpTerap(){var o=tpNilai(),r=document.documentElement;Object.keys(o).forEach(function(k){r.setAttribute('data-tp-'+k,o[k])});tpTema(o.tema)}
function tpUbah(k,v){
 var s=tpSimpanan();if(k)s[k]=v;else s={};
 try{localStorage.setItem(TP_KUNCI,JSON.stringify(s))}catch(e){}
 tpTerap();
 if(tpNilai().ringkas==='mati'){var h=document.querySelector('header.top');if(h){h.classList.remove('mini');h.style.marginBottom=''}}
}
function tpBanyakUbah(){var o=tpNilai();return Object.keys(TP_BAWAAN).filter(function(k){return o[k]!==TP_BAWAAN[k]}).length}
function tpSetelan(k){return TP_SET.filter(function(x){return x[0]===k})[0]}
function tpIsi(){
 var o=tpNilai(),dipakai={};
 function satu(x){
  dipakai[x[0]]=1;
  return '<div class="tp-grup" role="group" aria-label="'+x[1]+'"><span>'+x[1]+'<em class="tp-d" data-d="'+x[0]+'"'+(o[x[0]]===TP_BAWAAN[x[0]]?' hidden':'')+'>diubah</em></span><div class="tp-pil">'+
   x[2].map(function(p){return '<button type="button" data-tp="set" data-k="'+x[0]+'" data-v="'+p[0]+'" aria-pressed="'+(o[x[0]]===p[0])+'">'+p[1]+'</button>'}).join('')+'</div>'+(TP_KET[x[0]]?'<small>'+TP_KET[x[0]]+'</small>':'')+'</div>';
 }
 var sek=TP_GRUP.map(function(g,i){
  var isi=g[1].map(tpSetelan).filter(Boolean).map(satu).join('');
  return isi?'<section class="tp-sek" aria-labelledby="tp-g'+i+'"><h3 id="tp-g'+i+'">'+g[0]+'</h3>'+isi+'</section>':'';
 }).join('');
 var sisa=TP_SET.filter(function(x){return !dipakai[x[0]]}).map(satu).join('');
 if(sisa)sek+='<section class="tp-sek"><h3>Lainnya</h3>'+sisa+'</section>';
 var n=tpBanyakUbah();
 return '<div class="tp-box" role="dialog" aria-modal="true" aria-labelledby="tp-jd" tabindex="-1"><i class="tp-grip" aria-hidden="true"></i>'+
  '<div class="tp-atas"><div><b id="tp-jd">Tampilan</b><small>Perubahan langsung terlihat di belakang.</small></div><button type="button" class="btn small primary" data-tp="tutup">Selesai</button></div>'+
  '<div class="tp-isi">'+sek+'</div>'+
  '<div class="tp-kaki"><button type="button" class="btn small" data-tp="reset"'+(n?'':' disabled')+'>Kembalikan ke bawaan</button><p class="note" id="tp-n" role="status">'+(n?n+' pengaturan diubah. ':'')+'Hanya di perangkat ini.</p></div></div>';
}
/* perbarui tanda tekan, penanda "diubah", dan tombol Kembalikan tanpa menyusun ulang panel (fokus dan posisi gulir tetap) */
function tpSegarkan(){
 var p=document.getElementById('tp-panel');if(!p)return;
 var o=tpNilai();
 [].forEach.call(p.querySelectorAll('[data-tp="set"]'),function(b){b.setAttribute('aria-pressed',String(o[b.getAttribute('data-k')]===b.getAttribute('data-v')))});
 [].forEach.call(p.querySelectorAll('.tp-d'),function(d){d.hidden=o[d.getAttribute('data-d')]===TP_BAWAAN[d.getAttribute('data-d')]});
 var n=tpBanyakUbah(),r=p.querySelector('[data-tp="reset"]'),t=document.getElementById('tp-n');
 if(r)r.disabled=!n;
 if(t)t.textContent=(n?n+' pengaturan diubah. ':'')+'Hanya di perangkat ini.';
}
function tpTutup(){
 var el=document.getElementById('tp-panel');if(!el)return;
 el.remove();
 if(document.body.classList)document.body.classList.remove('bp-kunci');
 var g=document.querySelector('.gear');if(g&&g.focus){try{g.focus({preventScroll:true})}catch(e){}}
}
function tpBuka(){
 tpTutup();
 var el=document.createElement('div');el.id='tp-panel';el.innerHTML=tpIsi();document.body.appendChild(el);
 if(document.body.classList)document.body.classList.add('bp-kunci');
 var bx=el.querySelector('.tp-box');if(bx&&bx.focus){try{bx.focus({preventScroll:true})}catch(e){}}
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-tp]');
 if(!b){if(e.target.id==='tp-panel')tpTutup();return}
 var a=b.getAttribute('data-tp');
 if(a==='buka'){var t=document.querySelector('#drawer [data-act="drawerclose"]');if(t)t.click();tpBuka()}
 else if(a==='tutup')tpTutup();
 else if(b.disabled)return;
 else{tpUbah(a==='set'?b.getAttribute('data-k'):'',b.getAttribute('data-v'));tpSegarkan()}
});
document.addEventListener('keydown',function(e){
 var p=document.getElementById('tp-panel');if(!p)return;
 if(e.key==='Escape'){tpTutup();return}
 if(e.key==='Tab'){
  var f=[].filter.call(p.querySelectorAll('button'),function(x){return !x.disabled});
  if(!f.length)return;
  var i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
  else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}
 }
});
tpTerap();
/* baris menu Tampilan. Dipanggil menu-dasbor.js SEBELUM pengelompokan agar jumlah isi kelompok benar. */
function tpMenu(sb){
 if(!sb||sb.querySelector('[data-v="tampilan"]'))return;
 var a=sb.querySelector('.srow[data-v="gantisandi"]')||sb.querySelector('.srow[data-v="keluar"]');
 if(a)a.insertAdjacentHTML('beforebegin','<button type="button" class="srow" data-v="tampilan" data-tp="buka"><span class="ico">'+svg(ICO.gear||ICO.menu,22)+'</span><span class="st"><b>Tampilan</b><small>Tema, huruf, sudut, jarak, header</small></span>'+svg(ICO.chev,18)+'</button>');
}
if(typeof render==='function'){var _tpRender=render;render=function(){var r=_tpRender.apply(this,arguments);
 try{tpMenu(document.querySelector('#drawer .sbody'))}catch(e){}
 return r}}
