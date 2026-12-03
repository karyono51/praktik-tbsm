/* bank-pilihan.js: lembar pilihan buatan aplikasi untuk SEMUA dropdown (<select>), dengan huruf seperti menu samping (14px).
   Daftar pilihan bawaan HP (dialog <select> Android) memakai huruf besar dan tidak bisa diatur lewat CSS, jadi ketukan pada <select>
   dialihkan ke lembar pilihan yang mengikuti tema. Nilai tetap ditulis ke <select> aslinya lalu peristiwa input dan change dikirim, jadi
   logika halaman mana pun tidak berubah. Lembar memakai kelas ui-ov, sehingga tombol back HP menutupnya lebih dulu (back.js).
   Dikecualikan: <select multiple>, <select size>, select di dalam tabel (cetak/UKK), dan select yang diberi atribut data-native.
   Atribut yang dikenali (semuanya opsional):
   - select[data-judul="..."]  judul lembar (bila tidak ada: aria-label, teks label, teks tepat di atas, judul kartu, lalu "Pilih").
   - option[data-ket="..."]    keterangan kecil di bawah teks pilihan (mis. nama lengkap jurusan).
   - option[value=""]          dianggap pilihan kosong: tampil redup dan terpisah, memilihnya mengosongkan isian.
   - Pembangun HTML bersama: bpSelect / bpField di js/komponen.js (menulis atribut di atas dengan benar).
   - kotak Cari muncul otomatis bila pilihan 8 atau lebih; select[data-cari] memaksa tampil, select[data-tanpa-cari] menyembunyikan.
   Perilaku UX (satu bentuk untuk lembar select dan lembar mapel):
   - Pilihan terpilih bertanda centang dan langsung terlihat di tengah daftar saat lembar dibuka.
   - Kotak Cari: tiap kata harus cocok (urutan bebas), huruf besar/kecil dan aksen diabaikan, Enter memilih hasil pertama.
     Fokus ke kotak Cari hanya di layar dengan mouse; di HP fokus ke pilihan aktif supaya keyboard layar tidak menutup daftar.
   - Keyboard: panah atas/bawah, Home/End, PageUp/PageDown berpindah pilihan; mengetik huruf melompat ke pilihan berawalan itu;
     Tab terkunci di dalam lembar; Esc menutup; fokus kembali ke select asal saat lembar tertutup.
   - Sentuh: geser kepala lembar ke bawah untuk menutup; gulir halaman di belakang dikunci selama lembar terbuka.
   - Keyboard layar yang naik (visualViewport) mengangkat lembar dan membatasi tingginya, sehingga tidak tertutup. */
(function(){
 var AMBANG_CARI=8;
 function bolehGanti(t){return !!t&&t.tagName==='SELECT'&&!t.disabled&&!t.multiple&&!(t.size>1)&&!t.hasAttribute('data-native')&&!(t.closest&&t.closest('table,#bp-ov'))}
 function cari(e){var t=e.target;return bolehGanti(t)?t:null}
 /* huruf kecil tanpa aksen, supaya "Kendaraan" cocok dengan "kendaraan" dan "Elektrik" dengan "elektrik" */
 function norm(s){s=String(s==null?'':s).toLowerCase();try{if(s.normalize)s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')}catch(x){}return s}
 function tutup(){
  var o=document.getElementById('bp-ov');if(!o)return;
  var d=o._dari,vv=window.visualViewport;
  if(vv&&o._vv&&vv.removeEventListener){vv.removeEventListener('resize',o._vv);vv.removeEventListener('scroll',o._vv)}
  o.remove();
  var b=document.body;if(b&&b.classList)b.classList.remove('bp-kunci');
  if(d&&d.focus){try{d.focus({preventScroll:true})}catch(x){}}
 }
 function judul(s){
  var a=s.getAttribute('data-judul')||s.getAttribute('aria-label');if(a)return a;
  var l=s.closest&&s.closest('label'),n=l&&l.firstChild;
  if(n&&n.nodeType===3&&String(n.nodeValue).trim())return String(n.nodeValue).trim();
  /* label yang teksnya tidak di simpul pertama (mis. didahului ikon): ambil semua teks langsung milik label */
  if(l&&l.childNodes){var tx='';Array.prototype.forEach.call(l.childNodes,function(c){if(c.nodeType===3)tx+=c.nodeValue});tx=tx.replace(/\s+/g,' ').trim();if(tx&&tx.length<=60)return tx}
  var p=s.previousElementSibling,t=p&&String(p.textContent||'').trim();
  if(t&&t.length<=60&&!p.querySelector('select,input'))return t;
  var c=s.closest&&s.closest('.card'),b=c&&c.querySelector('b,h2,h3,.label');
  t=b&&String(b.textContent||'').trim();
  return t&&t.length<=60?t:'Pilih';
 }
 /* satu butir pilihan; tabindex -1 karena fokus berpindah dengan panah (hanya butir aktif ber-tabindex 0) */
 function butir(i,teks,terpilih,o){
  o=o||{};
  return '<button type="button" class="bp-i'+(o.kosong?' bp-kosong':'')+'" role="option" data-i="'+i+'" aria-selected="'+terpilih+'"'+(o.off?' disabled':'')+' tabindex="-1">'+esc(teks)+(o.ket?'<small class="bp-k">'+esc(o.ket)+'</small>':'')+'</button>';
 }
 /* PEMBANGUN LEMBAR BERSAMA. c = {judul, html (isi daftar), n (jumlah pilihan), cari (bool), dari (elemen asal fokus),
    kaki (html tetap di bawah), pilih(indeks), baru(teksCari), onCari(teksCari, ov)} -> elemen lembar */
 function lembar(c){
  tutup();
  var jd=c.judul,ov=document.createElement('div');
  ov.id='bp-ov';ov.className='ui-ov bp-ov';ov._dari=c.dari||null;
  ov.innerHTML='<div class="bp-sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="'+esc(jd)+'"><i class="bp-grip" aria-hidden="true"></i><div class="bp-h"><span>'+esc(jd)+'</span><button type="button" class="bp-x" data-u="x">Tutup</button></div>'+
   (c.cari?'<input type="search" class="bp-q" placeholder="Cari di '+(+c.n||0)+' pilihan" aria-label="Cari pilihan" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">':'')+
   '<div class="bp-l" role="listbox" aria-label="'+esc(jd)+'">'+c.html+'<p class="bp-0" role="status" hidden>Tidak ada yang cocok.</p></div>'+(c.kaki||'')+'</div>';
  function tampak(){return Array.prototype.filter.call(ov.querySelectorAll('.bp-i'),function(x){return !x.hidden&&!x.disabled})}
  /* hanya satu butir yang bisa dicapai Tab (butir aktif); panah memindahkan fokus dan penanda ini */
  function jadikan(x,fokus){
   if(!x)return;
   Array.prototype.forEach.call(ov.querySelectorAll('.bp-i'),function(y){if(y.setAttribute)y.setAttribute('tabindex',y===x?'0':'-1')});
   if(fokus&&x.focus){try{x.focus({preventScroll:true})}catch(e){}if(x.scrollIntoView)x.scrollIntoView({block:'nearest'})}
  }
  ov.addEventListener('click',function(e){
   var t=e.target;
   if(t===ov||(t.closest&&t.closest('.bp-x'))){tutup();return}
   if(c.baru&&t.closest&&t.closest('[data-baru]')){var q=ov.querySelector('.bp-q');c.baru(q?String(q.value||'').trim():'');return}
   var b=t.closest&&t.closest('.bp-i');if(!b||b.disabled)return;
   c.pilih(+b.getAttribute('data-i'));
  });
  /* kotak Cari: semua kata harus ada di teks atau keterangan pilihan; judul kelompok yang kosong ikut disembunyikan */
  ov.addEventListener('input',function(e){
   var t=e.target;if(!t||!t.classList||!t.classList.contains('bp-q'))return;
   var q=norm(t.value).trim(),kata=q?q.split(/\s+/):[],ada=0,grup=null,grupAda=0,pertama=null;
   function tutupGrup(){if(grup)grup.hidden=!grupAda}
   Array.prototype.forEach.call(ov.querySelectorAll('.bp-g,.bp-i'),function(x){
    if(x.classList.contains('bp-g')){tutupGrup();grup=x;grupAda=0;return}
    var tx=norm(x.textContent),cocok=kata.every(function(k){return tx.indexOf(k)>-1});
    x.hidden=!cocok;if(cocok){ada++;grupAda++;if(!pertama&&!x.disabled)pertama=x}
   });
   tutupGrup();
   var kos=ov.querySelector('.bp-0');if(kos)kos.hidden=ada>0;
   if(pertama)jadikan(pertama,false);
   if(c.onCari)c.onCari(String(t.value||'').trim(),ov);
  });
  /* keyboard: panah, Home/End, PageUp/PageDown, Enter di kotak Cari, ketik huruf, kunci Tab */
  var buf='',bufT=0;
  ov.addEventListener('keydown',function(e){
   var k=e.key,tg=e.target,diKotak=!!(tg&&tg.classList&&tg.classList.contains('bp-q'));
   if(k==='Tab'){
    var st=Array.prototype.filter.call(ov.querySelectorAll('.bp-x,.bp-q,.bp-i[tabindex="0"],.bp-baru'),function(x){return !x.hidden&&!x.disabled});
    if(!st.length)return;
    var a=document.activeElement,ix=st.indexOf(a);
    if(e.shiftKey&&(ix<=0)){e.preventDefault();st[st.length-1].focus()}
    else if(!e.shiftKey&&(ix===st.length-1||ix<0)){e.preventDefault();st[0].focus()}
    return;
   }
   if(k==='Enter'&&diKotak){var v0=tampak();if(v0.length){e.preventDefault();v0[0].click()}return}
   var v=tampak();if(!v.length)return;
   var i=v.indexOf(document.activeElement),j=-1;
   if(k==='ArrowDown')j=i<0?0:Math.min(v.length-1,i+1);
   else if(k==='ArrowUp'){if(i<=0){var q=ov.querySelector('.bp-q');if(q){e.preventDefault();q.focus();return}j=0}else j=i-1}
   else if(k==='PageDown')j=Math.min(v.length-1,(i<0?0:i)+6);
   else if(k==='PageUp')j=Math.max(0,(i<0?0:i)-6);
   else if(k==='Home'&&!diKotak)j=0;
   else if(k==='End'&&!diKotak)j=v.length-1;
   else if(k&&k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!diKotak&&k!==' '){
    var qq=ov.querySelector('.bp-q');
    if(qq){qq.focus();return}  /* ada kotak Cari: huruf yang diketik langsung masuk ke sana */
    var now=Date.now();buf=(now-bufT<700?buf:'')+norm(k);bufT=now;
    for(var n=0;n<v.length;n++){if(norm(v[n].textContent).indexOf(buf)===0){j=n;break}}
    if(j<0)return;
   }
   if(j<0)return;
   e.preventDefault();jadikan(v[j],true);
  });
  /* geser kepala lembar ke bawah untuk menutup */
  var y0=null,dy=0,sh=null;
  ov.addEventListener('touchstart',function(e){
   var t=e.target;if(!t||!t.closest||!t.closest('.bp-h,.bp-grip')||t.closest('.bp-x')||!e.touches||!e.touches[0])return;
   sh=ov.querySelector('.bp-sheet');if(!sh||!sh.style)return;
   y0=e.touches[0].clientY;dy=0;sh.style.transition='none';
  },{passive:true});
  ov.addEventListener('touchmove',function(e){
   if(y0==null||!e.touches||!e.touches[0])return;
   dy=Math.max(0,e.touches[0].clientY-y0);sh.style.transform='translateY('+dy+'px)';
  },{passive:true});
  function lepas(){
   if(y0==null)return;
   var s=sh,jauh=dy>90;y0=null;
   if(jauh){tutup();return}
   s.style.transition='transform .18s ease-out';s.style.transform='';
  }
  ov.addEventListener('touchend',lepas);
  ov.addEventListener('touchcancel',lepas);
  document.body.appendChild(ov);
  var bd=document.body;if(bd&&bd.classList)bd.classList.add('bp-kunci');
  /* keyboard layar naik: angkat lembar dan batasi tingginya */
  var vv=window.visualViewport;
  if(vv&&vv.addEventListener&&ov.style&&ov.style.setProperty){
   ov._vv=function(){
    var d=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
    ov.style.setProperty('--bp-kb',d+'px');ov.style.setProperty('--bp-vh',Math.round(vv.height)+'px');
   };
   vv.addEventListener('resize',ov._vv);vv.addEventListener('scroll',ov._vv);ov._vv();
  }
  /* fokus awal: kotak Cari (mouse) atau butir aktif (keyboard fisik); di layar sentuh fokus ke lembar saja, supaya keyboard layar tidak menutup daftar dan tidak ada cincin fokus yang mengganggu */
  var on=ov.querySelector('.bp-i[aria-selected="true"]')||tampak()[0];
  if(on)jadikan(on,false);
  var halus=typeof window.matchMedia==='function'&&window.matchMedia('(pointer:fine)').matches,qk=ov.querySelector('.bp-q');
  if(c.cari&&halus&&qk&&qk.focus)qk.focus();
  else if(halus&&on)jadikan(on,true);
  else{var lb=ov.querySelector('.bp-sheet');if(lb&&lb.focus){try{lb.focus({preventScroll:true})}catch(e){}}}  /* sentuh: fokus ke lembar (pembaca layar masuk ke dialog), tanpa cincin pada butir */
  if(on&&on.scrollIntoView)on.scrollIntoView({block:'center'});
  return ov;
 }
 function buka(s){
  var opts=[],cur=s.value,h='',n=0;
  function ket(o){var k=o.getAttribute&&o.getAttribute('data-ket');return k?String(k):''}
  function it(o){
   opts.push(o);
   var kosong=o.value==='';
   if(!kosong)n++;
   return butir(opts.length-1,o.textContent,o.value===cur,{kosong:kosong,ket:ket(o),off:o.disabled});
  }
  Array.prototype.forEach.call(s.children,function(c){
   if(c.tagName==='OPTGROUP'){h+='<div class="bp-g" role="presentation">'+esc(c.label)+'</div>';Array.prototype.forEach.call(c.children,function(o){h+=it(o)})}
   else if(c.tagName==='OPTION')h+=it(c);
  });
  lembar({judul:judul(s),html:h,n:n,dari:s,
   cari:!s.hasAttribute('data-tanpa-cari')&&(s.hasAttribute('data-cari')||n>=AMBANG_CARI),
   pilih:function(i){
    var o=opts[i];tutup();
    if(o&&s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}
   }});
 }
 /* Mata pelajaran di form soal: kolom ketik bebas + tombol Pilih yang membuka daftar mapel (pengganti datalist bawaan yang sering kosong di Android).
    Bila yang dicari tidak ada, tombol bawah berubah jadi "Pakai ... sebagai mapel baru" dan langsung mengisi kolomnya. */
 function bukaMapel(dari){
  var inp=document.getElementById('bf-mapel');if(!inp)return;
  var list=(window.bsMapelList?bsMapelList():[]),cur=String(inp.value||'').trim(),opts=[],h='';
  function it(m){opts.push(m);return butir(opts.length-1,m,m===cur)}
  if(window.bsMapelGrup)bsMapelGrup(list).forEach(function(g){h+='<div class="bp-g" role="presentation">'+esc(g.judul)+'</div>'+g.items.map(it).join('')});
  else h+=list.map(it).join('');
  if(!list.length)h+='<div class="bp-g" role="presentation">Belum ada mapel. Ketik nama mapel di kolomnya.</div>';
  function isi(v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))}
  lembar({judul:'Mata pelajaran',html:h,n:list.length,dari:dari||null,cari:list.length>=AMBANG_CARI,
   kaki:'<div class="bp-f"><button type="button" class="bp-baru" data-baru="1">+ Ketik mapel baru</button></div>',
   pilih:function(i){var m=opts[i];tutup();if(m!==undefined)isi(m)},
   baru:function(q){tutup();if(q)isi(q);inp.focus()},
   onCari:function(q,ov){var b=ov.querySelector('.bp-baru');if(b)b.textContent=q?'+ Pakai \u201C'+q+'\u201D sebagai mapel baru':'+ Ketik mapel baru'}});
 }
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bs="pilmapel"]');if(!b)return;e.preventDefault();e.stopPropagation();bukaMapel(b)},true);
 /* mencegah dialog bawaan, lalu membuka lembar sendiri */
 document.addEventListener('mousedown',function(e){if(cari(e))e.preventDefault()},true);
 document.addEventListener('click',function(e){var s=cari(e);if(!s)return;e.preventDefault();e.stopPropagation();buka(s)},true);
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){tutup();return}
  var s=cari(e);if(s&&!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();buka(s)}
 },true);
})();
