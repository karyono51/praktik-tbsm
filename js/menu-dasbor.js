/* menu-dasbor.js: merapikan menu dasbor (laci menu) untuk semua peran: Siswa, Guru, Admin.
   Tidak membuat baris baru: memakai ulang baris yang sudah dibuat ui.js dan modul lain (Bank soal, Rekap kompetensi,
   Cek sinkronisasi, dan seterusnya), lalu mengelompokkan dan mengurutkannya. Baris yang dibatasi per peran tetap
   mengikuti aturan aslinya; baris yang belum dikenal otomatis masuk kelompok "Lainnya".
   Fitur: judul kelompok selebar laci (tinggi 44 px) dengan jumlah isi dan panah; kelompok default tertutup kecuali yang berisi
   menu aktif; kelompok yang dibuka manual diingat di perangkat; blok "Terakhir dibuka" (maks 3); Keluar selalu terlihat;
   subjudul kelompok (nama menu di dalamnya) saat tertutup; Cari menu mengenali kata lain (MENU_KATA),
   semua kata harus cocok, Enter membuka hasil pertama; tombol Buka semua/Tutup semua; fokus keyboard terkunci di dalam laci saat terbuka. */
(function(){
 var st=document.createElement('style');st.textContent=
  '#drawer .sbody>.chip.grp{margin-top:10px}'+
  '#drawer .srow{padding:9px 12px;gap:12px;border-radius:16px}#drawer .srow .ico{width:38px;height:38px;border-radius:12px}#drawer .srow b{font-size:14.5px}'+
  '#drawer .srow small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '#drawer .srow.compact{padding:8px 12px;border-radius:14px;gap:12px}#drawer .srow.compact .ico{width:34px;height:34px;border-radius:11px}#drawer .srow.compact b{font-size:14px}'+
  '#drawer .grpbox{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}#drawer .srow{min-width:0;max-width:100%}#drawer .grpbox[hidden]{display:none}'+
  '#drawer .chip.grp{display:flex;align-self:stretch;width:100%;min-height:44px;padding:8px 14px;border-radius:14px;gap:8px;align-items:center;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}'+
  '#drawer .chip.grp .gn{margin-left:auto;min-width:22px;padding:1px 7px;border-radius:99px;background:var(--surface);color:var(--accent);font-size:12px;font-weight:700;text-align:center}'+
  '#drawer .chip.grp::after{content:"";flex:none;width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:-3px 0 0 4px;transition:transform .15s}'+
  '#drawer .chip.grp[aria-expanded="true"]::after{transform:rotate(225deg);margin-top:3px}'+
  '#drawer .chip.grp.rec{cursor:default;min-height:30px;padding:4px 6px;background:transparent;margin-top:6px}#drawer .chip.grp.rec::after{display:none}'+
  '#drawer .chip.grp .gt{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25}#drawer .chip.grp .gl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '#drawer .chip.grp .gs{display:block;margin-top:1px;font-size:11.5px;font-weight:500;opacity:.72;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#drawer .chip.grp[aria-expanded="true"] .gs{display:none}'+
  '#drawer .chip.grp .gn{flex:none}#drawer .chip.grp:focus-visible,#drawer .mn-semua:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'+
  '#drawer .mn-cari{display:flex;gap:8px;align-items:center}#drawer .mn-cari input{flex:1;min-width:0;width:100%;box-sizing:border-box;min-height:44px;font-size:16px}'+
  '#drawer .mn-semua{flex:none;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:none;color:var(--accent);font:inherit;font-size:12.5px;font-weight:650;cursor:pointer}'+
  '#drawer .mn-n{margin:2px 4px 0;font-size:12px;color:var(--muted)}'+
  '#drawer .sbody.mencari>.chip,#drawer .sbody.mencari>.grpbox:not(.mn-hasil){display:none}'+
  '@media(prefers-reduced-motion:reduce){#drawer .chip.grp::after{transition:none}}';
 document.head.appendChild(st);

 /* Susunan kelompok ada di menu-peta.js (satu sumber). Label disesuaikan untuk siswa. */
 function groups(siswa){
  return MENU_KELOMPOK.map(function(g){
   var post=(g.post||[]).concat(siswa&&g.postSiswa||[]);
   return {key:g.key,label:menuLabel(g,siswa),ic:g.ic,keys:g.keys,pre:g.pre,post:post,compact:g.compact};
  });
 }
 function icon(n){try{return n&&typeof ICO!=='undefined'&&ICO[n]?svg(ICO[n],16):''}catch(e){return ''}}

 /* Penyimpanan di perangkat (per akun): kelompok yang dibuka manual dan menu terakhir. Gagal simpan diabaikan. */
 function uid(){return (typeof S!=='undefined'&&S.user&&S.user.id)||'x'}
 function load(k,def){try{var v=JSON.parse(localStorage.getItem('tbsm.menu.'+k+'.'+uid())||'null');return v==null?def:v}catch(e){return def}}
 function save(k,v){try{localStorage.setItem('tbsm.menu.'+k+'.'+uid(),JSON.stringify(v))}catch(e){}}

 var sessionClosed={},lastCur='';
 function tidy(){
  var sb=document.querySelector('#drawer .sbody');if(!sb||sb.getAttribute('data-tidy')==='1'||!S.user)return;
  try{if(typeof pkMenu==='function')pkMenu(sb)}catch(e){}
  try{if(typeof tpMenu==='function')tpMenu(sb)}catch(e){}
  var rows=[].slice.call(sb.querySelectorAll('.srow'));if(!rows.length)return;
  var brand=sb.querySelector('.sbrand'),prof=sb.querySelector('.sprofile');
  var siswa=!isStaff(),G=groups(siswa),used=[],out=[];
  G.forEach(function(g){
   var mine=[];
   /* acuan: siswa melihatnya di kelompok nilai (postSiswa), staf di Pengaturan */
   var keys=(g.keys||[]).filter(function(k){return !(siswa&&k==='acuan')});
   /* urutan: baris keys, lalu baris berawalan pre (kelas dalam urutan aslinya), lalu baris post */
   keys.forEach(function(k){rows.forEach(function(r){if(r.dataset.v===k&&used.indexOf(r)<0){mine.push(r);used.push(r)}})});
   [].concat(g.pre||[]).forEach(function(p){rows.forEach(function(r){if(String(r.dataset.v).indexOf(p)===0&&used.indexOf(r)<0){mine.push(r);used.push(r)}})});
   (g.post||[]).forEach(function(k){rows.forEach(function(r){if(r.dataset.v===k&&used.indexOf(r)<0){mine.push(r);used.push(r)}})});
   if(!mine.length)return;
   if(g.compact)mine.forEach(function(r){r.classList.add('compact')});
   out.push({g:g,rows:mine});
  });
  var rest=rows.filter(function(r){return used.indexOf(r)<0});
  if(rest.length)out.push({g:{label:'Lainnya',ic:'menu'},rows:rest});

  /* menu aktif dan daftar terakhir dibuka */
  var curRow=rows.filter(function(r){return r.getAttribute('aria-current')==='page'})[0],curV=(curRow&&curRow.dataset.v)||(typeof S!=='undefined'?S.tab:'')||'';
  if(curV!==lastCur){sessionClosed={};lastCur=curV}
  var recent=load('recent',[]);if(!Array.isArray(recent))recent=[];
  var isMenu=function(v){return rows.some(function(r){return r.dataset.v===v&&r.dataset.act==='menu'})};
  if(curRow&&curRow.dataset.act==='menu'&&curV!=='beranda'&&recent[0]!==curV){recent=[curV].concat(recent.filter(function(v){return v!==curV})).slice(0,6);save('recent',recent)}
  var recRows=recent.filter(function(v){return v!==curV&&isMenu(v)}).slice(0,3).map(function(v){
   var src=rows.filter(function(r){return r.dataset.v===v&&r.dataset.act==='menu'})[0],c=src.cloneNode(true);
   c.removeAttribute('aria-current');c.classList.add('compact');return c});

  var pin=load('pin',{});if(!pin||typeof pin!=='object')pin={};
  /* susun ulang: logo+profil tetap di atas */
  [].slice.call(sb.children).forEach(function(c){if(c!==brand&&c!==prof)sb.removeChild(c)});
  out.forEach(function(o){
   var g=o.g,box=document.createElement('div');box.className='grpbox';
   o.rows.forEach(function(r){box.appendChild(r)});
   if(g.label){
    var tab=typeof S!=='undefined'?S.tab:'',k=g.key||g.label;
    var hasCur=o.rows.some(function(r){return r.getAttribute('aria-current')==='page'})||(!!tab&&((g.keys&&g.keys.indexOf(tab)>-1)||(g.post&&g.post.indexOf(tab)>-1)));
    var open=hasCur?!sessionClosed[k]:!!pin[k];
    /* subjudul: nama menu di dalam kelompok (tampil saat tertutup), supaya orang tahu isinya tanpa membuka */
    var nama=o.rows.map(function(r){var b=r.querySelector('b');return b?String(b.textContent||'').trim():''}).filter(Boolean),
     ringkas=nama.slice(0,3).join(', ')+(nama.length>3?', ...':'');
    var l=document.createElement('div');l.className='chip grp';
    l.innerHTML=icon(g.ic)+'<span class="gt"><span class="gl">'+esc(g.label)+'</span>'+(ringkas?'<small class="gs">'+esc(ringkas)+'</small>':'')+'</span><span class="gn" aria-hidden="true">'+o.rows.length+'</span>';
    box.id='gb-'+String(k).toLowerCase().replace(/[^a-z0-9]+/g,'-');box.setAttribute('role','group');box.setAttribute('aria-label',g.label);
    l.setAttribute('role','button');l.setAttribute('tabindex','0');l.setAttribute('aria-expanded',String(open));l.setAttribute('aria-controls',box.id);
    l.setAttribute('aria-label',g.label+', '+o.rows.length+' menu');box.hidden=!open;
    var flip=function(){
     box.hidden=!box.hidden;var on=!box.hidden;l.setAttribute('aria-expanded',String(on));
     if(hasCur)sessionClosed[k]=!on;
     else{var p2=load('pin',{});if(!p2||typeof p2!=='object')p2={};if(on)p2[k]=true;else delete p2[k];save('pin',p2)}
    };
    l.addEventListener('click',flip);
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
    sb.appendChild(l);
   }
   sb.appendChild(box);
   if(g.key==='home'&&recRows.length){
    var rl=document.createElement('div');rl.className='chip grp rec';rl.innerHTML=icon('menu')+'<span>Terakhir dibuka</span>';
    var rb=document.createElement('div');rb.className='grpbox';recRows.forEach(function(r){rb.appendChild(r)});
    sb.appendChild(rl);sb.appendChild(rb);
   }
  });
  pasangCari(sb);
  sb.setAttribute('data-tidy','1');
 }
 /* Cari menu: menyaring baris yang memang tersedia untuk peran aktif (nama, keterangan, dan nama kelompok). */
 /* kata lain per menu (MENU_KATA di menu-peta.js); menu per kelas dikenali dari awalannya */
 function kata(id){
  id=String(id||'');
  var k=typeof MENU_KATA!=='undefined'&&MENU_KATA[id]||'';
  if(id.indexOf('lkpd:')===0)k+=' lkpd lembar kerja praktik kelas';
  if(id.indexOf('kelas:')===0)k+=' ukk uji kompetensi keahlian kelas';
  return k;
 }
 function saring(sb,q){
  var kt=String(q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
  var asli=sb.querySelector('.mn-hasil');if(!asli)return;
  asli.textContent='';sb.classList.toggle('mencari',kt.length>0);asli.hidden=!kt.length;
  if(!kt.length)return;
  var lihat={},n=0,label='';
  [].forEach.call(sb.children,function(c){
   if(c.classList.contains('grp')){var gl=c.querySelector('.gl');label=gl?gl.textContent:c.textContent}
   if(!c.classList.contains('grpbox')||c===asli)return;
   [].forEach.call(c.querySelectorAll('.srow'),function(r){
    var id=r.dataset.v;
    if(lihat[id])return;
    var tx=(label+' '+r.textContent+' '+kata(id)).toLowerCase();
    if(!kt.every(function(w){return tx.indexOf(w)>-1}))return;
    lihat[id]=1;n++;asli.appendChild(r.cloneNode(true));
   });
  });
  if(!n){var p=document.createElement('p');p.className='note';p.textContent='Menu tidak ditemukan. Coba kata lain, misalnya "nilai", "ujian", atau "sandi".';asli.appendChild(p)}
  else{var c=document.createElement('p');c.className='mn-n';c.textContent=n+' menu ditemukan';asli.insertBefore(c,asli.firstChild)}
 }
 function pasangCari(sb){
  if(sb.querySelectorAll('.srow').length<9)return;
  var w=document.createElement('div');w.className='mn-cari';
  w.innerHTML='<input type="search" placeholder="Cari menu" aria-label="Cari menu" autocomplete="off" enterkeyhint="search">';
  var h=document.createElement('div');h.className='grpbox mn-hasil';h.hidden=true;h.setAttribute('aria-live','polite');
  var first=sb.querySelector('.grpbox');sb.insertBefore(w,first);sb.insertBefore(h,first);
  var inp=w.firstChild;
  inp.addEventListener('input',function(){saring(sb,this.value)});
  inp.addEventListener('keydown',function(e){
   if(e.key==='Enter'){var r=h.querySelector('.srow');if(r){e.preventDefault();r.click()}}
   else if(e.key==='Escape'&&this.value){e.preventDefault();e.stopPropagation();this.value='';saring(sb,'')}
  });
  /* Buka semua / Tutup semua: hanya mengubah tampilan sekarang (tidak disimpan), untuk melihat seluruh isi laci sekali pandang */
  var heads=[].slice.call(sb.querySelectorAll('.chip.grp[aria-controls]'));
  if(heads.length>=4){
   var tb=document.createElement('button');tb.type='button';tb.className='mn-semua';
   var semuaBuka=function(){return heads.every(function(x){return x.getAttribute('aria-expanded')==='true'})};
   var sinkron=function(){tb.textContent=semuaBuka()?'Tutup semua':'Buka semua'};
   tb.addEventListener('click',function(){
    var buka=!semuaBuka();
    heads.forEach(function(x){var bx=document.getElementById(x.getAttribute('aria-controls'));if(bx){bx.hidden=!buka;x.setAttribute('aria-expanded',String(buka))}});
    sinkron();
   });
   sb.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.chip.grp'))setTimeout(sinkron,0)});
   sb.addEventListener('keyup',function(e){if(e.key==='Enter'||e.key===' ')sinkron()});
   sinkron();w.appendChild(tb);
  }
 }
 var _r=render;
 render=function(){_r.apply(this,arguments);try{tidy()}catch(e){}};

 /* Fokus keyboard terkunci di dalam laci saat terbuka; fokus awal ke menu aktif atau elemen pertama yang terlihat. */
 function vis(el){return !!el&&!el.closest('[hidden]')&&el.offsetParent!==null}
 function focusables(){var d=document.getElementById('drawer');return d?[].slice.call(d.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(vis):[]}
 document.addEventListener('keydown',function(e){
  if(e.key!=='Tab'||!document.body.classList.contains('dr-open'))return;
  var f=focusables();if(!f.length)return;
  var first=f[0],last=f[f.length-1],a=document.activeElement,inside=!!(a&&a.closest&&a.closest('#drawer'));
  if(e.shiftKey&&(a===first||!inside)){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&(a===last||!inside)){e.preventDefault();first.focus()}
 });
 if(typeof MutationObserver==='function')new MutationObserver(function(){
  if(!document.body.classList.contains('dr-open'))return;
  setTimeout(function(){
   var a=document.activeElement;if(a&&a.closest&&a.closest('#drawer')&&vis(a))return;
   var f=document.querySelector('#drawer [aria-current="page"]');if(!vis(f)){var all=focusables();f=all[0]}
   if(f)f.focus({preventScroll:true});
  },60);
 }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
