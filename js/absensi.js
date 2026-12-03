/* absensi.js: absensi kehadiran dan absensi praktik lewat barcode (QR).
   Siswa: kartu barcode pribadi (menu "Barcode saya" dan kartu di beranda siswa), dapat disimpan sebagai gambar.
   Guru/admin: menu Absensi (rombel, tanggal, jenis Kehadiran atau Praktik), scan kamera, scan dari galeri,
   status Hadir/Sakit/Izin/Alpa per siswa, ikon barcode di tiap siswa untuk keterangan, rekap per bulan dan Excel.
   Admin juga mendapat ikon barcode di daftar Akun (baris siswa).
   Penyimpanan: koleksi `observasi` yang sama (S.observasi) dengan tipe = 'absen', satu dokumen per guru, rombel, tanggal, dan jenis;
   isi (payload) memuat status semua siswa pada sesi itu. Jadi tidak ada koleksi atau atribut Appwrite baru, dan sinkron,
   antrean offline, serta hak akses (admin semua, guru miliknya) ikut berlaku. Pemindai memakai BarcodeDetector bawaan peramban
   (Chrome Android); QR dibuat sendiri oleh qr.js. Lihat docs-ABSENSI.md. */
var AB={rb:'',tgl:'',j:'h',ket:'',f:'all',tab:'sesi',sheet:null,log:[],rk:{bulan:'',rb:'',j:'h'},_last:{},_t:null,_ak:0};
var AB_ST={H:['Hadir','ok'],S:['Sakit','warn'],I:['Izin','plain'],A:['Alpa','bad']};
var AB_J={h:'Kehadiran',p:'Praktik'};
ICO.barcode='<path d="M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14"/>';
ICO.absensi='<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M8 9v6M11 9v6M14 9v6M16 9v6"/>';

/* ---- isi barcode: TBSM|id|cek ; cek mencegah QR sembarang terbaca sebagai siswa ---- */
function abCek(id){var s='tbsm:'+id,h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36).slice(-4)}
function abIsi(u){return 'TBSM|'+u.id+'|'+abCek(u.id)}
function abUrai(t){var p=String(t||'').trim().split('|');return(p.length===3&&p[0]==='TBSM'&&p[1]&&abCek(p[1])===p[2])?p[1]:null}

/* ---- rombel: rombongan belajar dari Administrasi Akademik (AKD.D.kelas); tanpa rombel, pilihan jatuh ke tingkat (Kelas X/XI/XII) ---- */
function abTahunOk(k){
 try{var ta=typeof akTahunAktif==='function'?akTahunAktif():null;if(!ta)return true;var n=typeof akTahunNama==='function'?akTahunNama(k.tahunId):'';return !n||n===String(ta.nama||'')}catch(e){return true}
}
function abSiswaAll(){return S.users.filter(function(u){return hasRole(u,'siswa')&&u.aktif!==false&&schAkunOk(u)})}
function abUrut(a,b){return (typeof akUrutNis==='function')?akUrutNis(a,b):String(a.nama).localeCompare(String(b.nama),'id')}
function abPilihan(){
 var kl=[],op=[],used={};
 try{if(typeof akKelasAll==='function'&&typeof AKD!=='undefined')kl=akKelasAll().filter(function(k){return k.aktif!==false&&abTahunOk(k)})}catch(e){kl=[]}
 if(kl.length){
  kl.forEach(function(k){(k.anggota||[]).forEach(function(id){if(!used[id])used[id]=k.nama});op.push({key:k.id,nama:k.nama,tingkat:k.tingkat||'-',ids:k.anggota||[]})});
  if(abSiswaAll().some(function(u){return !used[u.id]}))op.push({key:'tanpa',nama:'Belum punya rombel',tingkat:'-',tanpa:true,used:used});
 }else KLS.forEach(function(t){op.push({key:'k'+t,nama:'Kelas '+t,tingkat:t,kelas:t})});
 return op;
}
function abOp(rb){return abPilihan().filter(function(o){return o.key===rb})[0]||{key:rb,nama:String(rb||'-'),tingkat:'-',ids:[]}}
function abSiswa(rb){
 var op=abOp(rb),all=abSiswaAll(),L;
 if(op.ids){var m={};op.ids.forEach(function(id){m[id]=1});L=all.filter(function(u){return m[u.id]})}
 else if(op.tanpa)L=all.filter(function(u){return !op.used[u.id]});
 else L=all.filter(function(u){return u.kelas===op.kelas});
 return L.sort(abUrut);
}
/* rombel (kunci pilihan) tempat siswa berada */
function abRbSiswa(u){
 var op=abPilihan(),i;
 for(i=0;i<op.length;i++){if(op[i].ids&&op[i].ids.indexOf(u.id)>-1)return op[i].key}
 for(i=0;i<op.length;i++){if(op[i].tanpa)return op[i].key}
 for(i=0;i<op.length;i++){if(op[i].kelas===u.kelas)return op[i].key}
 return op.length?op[0].key:'';
}
function abNamaRombel(u){var k=abRbSiswa(u),o=abPilihan().filter(function(x){return x.key===k})[0];return o?o.nama:''}
/* nama rombel untuk kartu: rombel Administrasi Akademik, lalu rombel absen selfie (yang dibaca siswa saat login), lalu tingkat */
function abRombelCari(u){
 var i,o,L;
 try{if(window.AKSX&&AKSX.state.rnSaya&&S.user&&u.id===S.user.id)return AKSX.state.rnSaya}catch(e){}
 try{L=abPilihan();for(i=0;i<L.length;i++){o=L[i];if(o.ids&&!o.tanpa&&o.ids.indexOf(u.id)>-1&&o.nama)return o.nama}}catch(e){}
 try{if(window.AKSX&&AKSX.sets){L=AKSX.sets();for(i=0;i<L.length;i++){if((L[i].ids||[]).some(function(m){return (m&&m.id!==undefined?m.id:m)===u.id})&&L[i].rn)return L[i].rn}}}catch(e){}
 return '';
}
/* nama rombel yang sudah pernah ketemu disimpan di perangkat agar kartu langsung benar saat dibuka berikutnya */
function abRombelNama(u){
 var n=abRombelCari(u),k='tbsm_rn_'+u.id;
 try{if(n){localStorage.setItem(k,n);return n}n=localStorage.getItem(k)||''}catch(e){}
 return n||u.kelas||'-';
}
function abInit(){
 if(typeof akLoad==='function'&&typeof AKD!=='undefined'&&!AKD.loaded&&!AB._ak){AB._ak=1;try{akLoad().then(function(){if(S.tab==='absensi'||S.tab==='akun')render()})}catch(e){}}
 var op=abPilihan();
 if(!AB.rb||!op.some(function(o){return o.key===AB.rb}))AB.rb=op.length?op[0].key:'';
 if(!AB.rk.rb||!op.some(function(o){return o.key===AB.rk.rb}))AB.rk.rb=AB.rb;
 if(!AB.tgl)AB.tgl=ymd(Date.now());
 if(!AB.rk.bulan)AB.rk.bulan=ymd(Date.now()).slice(0,7);
}
function abHash(t){var h=5381,i;t=String(t);for(i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h.toString(36)}
function abDocId(rb,t,j){return 'ab-'+String(t).replace(/-/g,'').slice(2)+'-'+j+'-'+abHash(rb)+'-'+abHash((S.user&&S.user.id)||'')}
function abRec(rb,t,j){var id=abDocId(rb,t,j);return (S.observasi||[]).filter(function(r){return r.tipe==='absen'&&r.id===id})[0]||null}
function abPay(r){try{var p=JSON.parse(r.payload||'{}');if(!p.rows)p.rows={};return p}catch(e){return {v:2,rows:{}}}}
/* Absen selfie (koleksi pkl_catat, jenis absenkelas) ikut terhitung di Kehadiran sebagai data turunan: tidak disimpan ke sesi.
   Prioritas: status dari scan/manual lebih utama; selfie hanya mengisi siswa yang belum punya status (masuk=Hadir, izin=Izin, sakit=Sakit; pulang saja tidak dihitung hadir). */
var AB_RANK={masuk:3,izin:2,sakit:1};
function abSelfiePerSiswa(t){
 var out={};
 if(typeof pkList!=='function')return out;
 pkList('absenkelas').forEach(function(x){
  if(String(x.tanggal)!==t||!AB_RANK[x.tipe])return;
  var c=out[x.sid];
  if(c&&!(AB_RANK[x.tipe]>AB_RANK[c.tipe]||(x.tipe===c.tipe&&String(x.jam||'')<String(c.jam||''))))return;
  out[x.sid]={tipe:x.tipe,jam:x.jam||'',tl:!!x.telat,c:x.cat||''};
 });
 return out;
}
function abSelfiePakai(rows,L,t){
 var sf=abSelfiePerSiswa(t),out=Object.assign({},rows);
 L.forEach(function(u){var f=sf[u.id];if(out[u.id]||!f)return;out[u.id]={s:f.tipe==='masuk'?'H':f.tipe==='izin'?'I':'S',m:'f',jam:f.jam,tl:f.tl};if(f.c)out[u.id].c=f.c});
 return out;
}
function abBaris(rb,t,j){var r=abRec(rb,t,j),rows=r?abPay(r).rows:{};return j==='h'?abSelfiePakai(rows,abSiswa(rb),t):rows}
/* muat catatan selfie tanggal terpilih dari server (maks sekali per menit per tanggal; tombol Segarkan memaksa) */
var AB_SF={k:'',t:0,busy:0,rk:0}; /* rk = waktu terakhir pkLoad dari rekap */
function abMuatSelfie(paksa){
 var k=AB.tgl;
 if(AB_SF.busy||!(window.AKSX&&window.AKSX.muatHari))return;
 if(!paksa&&AB_SF.k===k&&Date.now()-AB_SF.t<60000)return;
 AB_SF.busy=1;
 Promise.resolve(window.AKSX.muatHari(k)).catch(function(){}).then(function(){AB_SF.busy=0;AB_SF.k=k;AB_SF.t=Date.now();if(S.tab==='absensi'&&AB.tab!=='rekap'&&AB.j==='h')render()});
}
/* kunci rombel sebuah dokumen: payload.rb; dokumen lama (hanya tingkat) = 'k'+kelas */
function abKunci(r){var p=abPay(r);return p.rb||('k'+r.kelas)}
function abMapel(op,j,ket){return ((j==='p'?'Praktik'+(ket?': '+ket:''):'Kehadiran')+' · '+op.nama).slice(0,120)}
function abJam(t){var d=new Date(t);return ('0'+d.getHours()).slice(-2)+'.'+('0'+d.getMinutes()).slice(-2)}
function abTglIndo(t){var b=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],p=String(t).split('-');return p.length===3?(+p[2])+' '+b[+p[1]-1]+' '+p[0]:t}
function abSimpan(){try{save()}catch(e){}clearTimeout(AB._t);AB._t=setTimeout(function(){try{persist()}catch(e){}},1200)}

/* st null = hapus status siswa dari sesi. ex: {m:'s'|'m', c:'catatan'} */
function abSet(rb,t,j,sid,st,ex){
 ex=ex||{};
 var op=abOp(rb),rec=abRec(rb,t,j),p=rec?abPay(rec):{v:2,j:j,rb:rb,rn:op.nama,ket:'',rows:{}},old=p.rows[sid]||{};
 if(st==null)delete p.rows[sid];
 else{
  var c=ex.c!=null?String(ex.c).trim().slice(0,200):(old.c||'');
  p.rows[sid]={s:st,t:Date.now(),m:ex.m||'m'};if(c)p.rows[sid].c=c;
 }
 p.rb=rb;p.rn=op.nama;
 if(j==='p'&&AB.ket&&!p.ket)p.ket=AB.ket.slice(0,120);
 var h=0,key;for(key in p.rows)if(p.rows[key].s==='H')h++;
 var payload=JSON.stringify(p);
 if(payload.length>19000){toast('Sesi terlalu besar untuk disimpan');return false}
 var mapel=abMapel(op,j,p.ket);
 if(rec){rec.payload=payload;rec.skor=h;rec.mapel=mapel;rec.ts=Date.now();if(rec.r)rec.d=1}
 else if(Object.keys(p.rows).length){
  S.observasi=S.observasi||[];
  S.observasi.push({id:abDocId(rb,t,j),ts:Date.now(),tipe:'absen',guruId:S.user.id,guru:String(S.user.nama).slice(0,120),mapel:mapel,kelas:String(op.tingkat||'-').slice(0,8),tanggal:t,pengamat:String(S.user.nama).slice(0,120),pengamatId:S.user.id,skor:h,kategori:j==='p'?'praktik':'hadir',payload:payload});
 }
 abSimpan();return true;
}

/* ---- catatan Observasi lain tidak boleh menampilkan sesi absensi ---- */
if(typeof obsTipe==='function'){var _obsTipeAb=obsTipe;obsTipe=function(r){return r&&r.tipe==='absen'?'absen':_obsTipeAb(r)}}

/* ---- kartu barcode siswa (canvas) ---- */
function abKartu(u){
 var isi=abIsi(u),nm=QR.buat(isi).n,sc=Math.max(6,Math.floor(400/nm)),q=QR.gambar(isi,sc,0),qs=q.width,
  W=640,y0=150,H=y0+qs+48+64+46+90,c=document.createElement('canvas'),g;
 c.width=W;c.height=H;g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);
 g.fillStyle='#0d6b3a';g.fillRect(0,0,W,120);
 g.fillStyle='#fff';g.textAlign='center';g.font='bold 30px sans-serif';g.fillText('KARTU BARCODE ABSENSI',W/2,58);
 g.font='22px sans-serif';g.fillText(String(typeof schNama==='function'?schNama():'').slice(0,48),W/2,94);
 g.imageSmoothingEnabled=false;g.drawImage(q,Math.round(W/2-qs/2),y0+24,qs,qs);
 g.fillStyle='#111';g.font='bold 36px sans-serif';
 var nama=String(u.nama||''),y=y0+qs+48+64;
 while(g.measureText(nama).width>W-60&&nama.length>3)nama=nama.slice(0,-2);
 g.fillText(nama,W/2,y);
 g.font='28px sans-serif';g.fillStyle='#444';
 var rmb=String(abRombelNama(u)),sub;
 while(rmb.length>3&&g.measureText(rmb).width>W-60)rmb=rmb.slice(0,-2);
 sub=rmb;
 g.fillText(sub,W/2,y+46);
 g.font='20px sans-serif';g.fillStyle='#777';
 g.fillText('Tunjukkan ke guru saat absensi. Jangan dibagikan.',W/2,H-30);
 g.strokeStyle='#cfd8d2';g.lineWidth=3;g.strokeRect(6,6,W-12,H-12);
 /* logo sekolah di tengah QR: ~20% lebar (sekitar 4% luas), di bawah batas koreksi galat M; dibuat setelah gambar logo termuat */
 try{
  var lg=new Image(),cx=W/2,cy=y0+24+qs/2,r=Math.round(qs*0.105),pad=Math.max(4,Math.round(r*0.16));
  lg.onload=function(){
   g.save();
   g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,r+pad,0,Math.PI*2);g.fill();
   g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.clip();
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   var iw=lg.naturalWidth||1,ih=lg.naturalHeight||1,sk=Math.max(2*r/iw,2*r/ih);
   g.drawImage(lg,cx-iw*sk/2,cy-ih*sk/2,iw*sk,ih*sk);
   g.restore();
  };
  lg.src=LOGO;
 }catch(e){}
 return c;
}
function abTampil(u){
 if(!u)return;
 var old=document.getElementById('abkartu');if(old)old.remove();
 var ov=document.createElement('div');ov.id='abkartu';ov.className='ui-ov bp-ov';
 ov.innerHTML='<div class="bp-sheet abs-sheet" role="dialog" aria-modal="true" aria-label="Barcode absensi"><div class="bp-h"><span>Barcode absensi</span><button type="button" class="bp-x" data-ab2="x">Tutup</button></div><div class="abs-body"><div class="abs-img"></div><p class="note">Naikkan kecerahan layar lalu tunjukkan ke guru. Guru juga bisa memindai gambar kartu yang disimpan di galeri.</p><div class="row"><button type="button" class="btn primary grow" data-ab2="simpan">Simpan gambar</button></div></div></div>';
 document.body.appendChild(ov);
 var cv,CSS='width:auto;max-width:100%;max-height:52vh;height:auto;border-radius:14px;border:1px solid var(--line)';
 function gambarKartu(){
  var c=abKartu(u),host=ov.querySelector('.abs-img');c.style.cssText=CSS;
  if(cv&&cv.parentNode)cv.parentNode.replaceChild(c,cv);else host.appendChild(c);
  cv=c;
 }
 gambarKartu();
 /* siswa membuka kartu dari menu tanpa melewati Beranda: muat dulu data rombel absen selfie, lalu gambar ulang kartu */
 try{
  if(S.user&&u.id===S.user.id&&window.AKSX&&AKSX.muat){
   var ulang=function(){if(document.body.contains(ov)){gambarKartu()}};
   Promise.resolve(AKSX.muat(true)).then(ulang,ulang);
   setTimeout(ulang,2500);
  }
 }catch(e){}
 ov.addEventListener('click',function(e){
  var b=e.target.closest('[data-ab2]');if(!b&&e.target!==ov)return;
  var a=b&&b.dataset.ab2;
  if(!b||a==='x'){ov.remove();return}
  if(a==='simpan')cv.toBlob(function(bl){
   if(!bl){toast('Gagal membuat gambar');return}
   var url=URL.createObjectURL(bl),el=document.createElement('a');
   el.href=url;el.download='barcode-'+String(u.nama).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.png';
   document.body.appendChild(el);el.click();el.remove();setTimeout(function(){URL.revokeObjectURL(url)},4000);toast('Gambar disimpan');
  },'image/png');
 });
}

/* ---- pemindai ---- */
function abBip(ok){
 try{
  var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  var x=abBip.c||(abBip.c=new A()),o=x.createOscillator(),g=x.createGain();
  o.frequency.value=ok?880:220;g.gain.value=.08;o.connect(g);g.connect(x.destination);o.start();o.stop(x.currentTime+(ok?.12:.25));
 }catch(e){}
 try{if(navigator.vibrate)navigator.vibrate(ok?60:[80,60,80])}catch(e){}
}
/* satu kode -> {ok,dup,msg}; mencatat Hadir untuk sesi yang sedang dibuka */
function abProses(raw){
 var sid=abUrai(raw);
 if(!sid)return {ok:false,msg:'Bukan barcode siswa TBSM'};
 var u=S.users.filter(function(x){return x.id===sid})[0];
 if(!u)return {ok:false,msg:'Siswa tidak ada di daftar akun'};
 if(!hasRole(u,'siswa')||!schAkunOk(u))return {ok:false,msg:u.nama+': bukan siswa sekolah ini'};
 if(u.aktif===false)return {ok:false,msg:u.nama+': akun nonaktif'};
 var L=abSiswa(AB.rb);
 if(!L.some(function(x){return x.id===sid})){var rn=abNamaRombel(u);return {ok:false,msg:u.nama+' bukan anggota '+abOp(AB.rb).nama+(rn?' (rombelnya '+rn+')':'')}}
 var cur=abBaris(AB.rb,AB.tgl,AB.j)[sid];
 if(cur&&cur.s==='H')return {ok:true,dup:true,msg:u.nama+' sudah hadir '+(cur.m==='f'?'(selfie '+cur.jam+')':abJam(cur.t))};
 if(!abSet(AB.rb,AB.tgl,AB.j,sid,'H',{m:'s'}))return {ok:false,msg:'Gagal menyimpan'};
 return {ok:true,msg:u.nama+' hadir'+(cur?' (sebelumnya '+AB_ST[cur.s][0]+')':'')};
}
function abCatat(h){AB.log.unshift(h);AB.log=AB.log.slice(0,12)}

var abCam={stream:null,det:null,on:false,tm:null};
/* Pemindai: BarcodeDetector bawaan (Chrome Android/desktop). Tanpa itu (Safari iPhone), pakai jsQR cadangan di js/vendor/jsqr.js,
   dimuat hanya saat Scan ditekan lalu disimpan service worker. */
function abNative(){return typeof window.BarcodeDetector==='function'}
function abJsqr(){return typeof window.jsQR==='function'}
function abAda(){return abNative()||abJsqr()}
function abMuat(){
 return new Promise(function(ok){
  if(abAda()){ok(true);return}
  var el=document.createElement('script');el.src='js/vendor/jsqr.js';
  el.onload=function(){ok(abJsqr())};el.onerror=function(){ok(false)};
  document.head.appendChild(el);
 });
}
function abBuatDet(){
 if(abNative()){try{return new BarcodeDetector({formats:['qr_code']})}catch(e){}}
 if(abJsqr()){
  var cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
  return {detect:async function(src,maks){
   var w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;
   if(!w||!h)return [];
   var k=Math.min(1,(maks||800)/Math.max(w,h));cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
   g.drawImage(src,0,0,cv.width,cv.height);
   var im=g.getImageData(0,0,cv.width,cv.height),r=window.jsQR(im.data,cv.width,cv.height,{inversionAttempts:'dontInvert'});
   return r&&r.data?[{rawValue:r.data}]:[];
  }};
 }
 return null;
}
function abTolak(){toast(/iPhone|iPad/.test(navigator.userAgent||'')?'Pemindai cadangan belum terpasang (js/vendor/jsqr.js). Tandai manual dengan tombol status.':'Pemindai belum didukung peramban ini. Pakai Chrome terbaru, atau tandai manual dengan tombol status.')}
/* foto dari galeri -> sumber gambar yang bisa digambar ke canvas (Safari lama tanpa createImageBitmap) */
function abGambarDari(f){
 if(window.createImageBitmap)return createImageBitmap(f);
 return new Promise(function(ok,gagal){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){URL.revokeObjectURL(u);ok(im)};im.onerror=function(){URL.revokeObjectURL(u);gagal(new Error('gambar'))};im.src=u});
}

async function abKamera(){
 if(!(await abMuat())||!abBuatDet()){abTolak();return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Kamera butuh sambungan aman (https)');return}
 if(document.getElementById('abscan'))return;
 var ov=document.createElement('div');ov.id='abscan';ov.className='ab-scan';
 ov.innerHTML='<video playsinline muted autoplay></video><div class="ab-frame" aria-hidden="true"></div>'+
  '<div class="ab-top"><div><b>'+AB_J[AB.j]+' · '+esc(abOp(AB.rb).nama)+'</b><small>'+esc(abTglIndo(AB.tgl))+'</small></div><button type="button" class="btn small" data-ab3="x">Selesai</button></div>'+
  '<div class="ab-bot"><div class="ab-msg" id="abmsg" role="status" aria-live="polite">Arahkan kamera ke barcode siswa</div><div class="ab-cnt" id="abcnt"></div><ul class="ab-rec" id="abrec"></ul></div>';
 document.body.appendChild(ov);
 var vid=ov.querySelector('video');
 ov.addEventListener('click',function(e){if(e.target.closest('[data-ab3="x"]'))abTutupKamera()});
 try{
  abCam.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
  vid.srcObject=abCam.stream;await vid.play();
 }catch(err){
  abTutupKamera();toast(err&&err.name==='NotAllowedError'?'Izin kamera ditolak. Aktifkan di pengaturan peramban.':'Kamera tidak bisa dibuka');return;
 }
 abCam.det=abBuatDet();abCam.on=true;abHitung();
 var tik=async function(){
  if(!abCam.on)return;
  try{
   if(vid.readyState>=2){
    var codes=await abCam.det.detect(vid,640);
    for(var i=0;i<codes.length;i++){
     var raw=codes[i].rawValue,now=Date.now();
     if(AB._last[raw]&&now-AB._last[raw]<2500)continue;
     AB._last[raw]=now;
     var h=abProses(raw);abBip(h.ok&&!h.dup);abCatat(h);abTampilPesan(h);
    }
   }
  }catch(e){}
  if(abCam.on)abCam.tm=setTimeout(tik,200);
 };
 tik();
}
function abTampilPesan(h){
 var m=document.getElementById('abmsg'),r=document.getElementById('abrec');
 if(m){m.textContent=(h.ok?(h.dup?'• ':'✓ '):'✗ ')+h.msg;m.className='ab-msg '+(h.ok?(h.dup?'dup':'ok'):'bad')}
 if(r)r.innerHTML=AB.log.slice(0,4).map(function(x){return '<li class="'+(x.ok?'':'bad')+'">'+esc(x.msg)+'</li>'}).join('');
 abHitung();
}
function abHitung(){
 var c=document.getElementById('abcnt');if(!c)return;
 var R=abBaris(AB.rb,AB.tgl,AB.j),n=abSiswa(AB.rb),h=n.filter(function(u){return R[u.id]&&R[u.id].s==='H'}).length;
 c.textContent='Hadir '+h+' dari '+n.length+' siswa';
}
function abTutupKamera(){
 abCam.on=false;clearTimeout(abCam.tm);
 try{if(abCam.stream)abCam.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}
 abCam.stream=null;
 var o=document.getElementById('abscan');if(o)o.remove();
 try{persist()}catch(e){}
 render();
}
/* scan gambar dari galeri: satu gambar boleh memuat beberapa barcode */
async function abGaleri(files){
 if(!files||!files.length)return;
 var det=(await abMuat())?abBuatDet():null;
 if(!det){abTolak();return}
 var nOk=0,nDup=0,nGagal=0,i,j;
 toast('Memindai '+files.length+' gambar...');
 for(i=0;i<files.length;i++){
  var codes=[];
  try{var bm=await abGambarDari(files[i]);codes=await det.detect(bm,1400);if(bm.close)bm.close()}catch(e){codes=[]}
  if(!codes.length){abCatat({ok:false,msg:'Tidak ada barcode terbaca: '+String(files[i].name||'gambar').slice(0,40)});nGagal++;continue}
  for(j=0;j<codes.length;j++){var h=abProses(codes[j].rawValue);abCatat(h);if(!h.ok)nGagal++;else if(h.dup)nDup++;else nOk++}
 }
 abBip(nOk>0);
 toast(nOk+' hadir'+(nDup?', '+nDup+' sudah tercatat':'')+(nGagal?', '+nGagal+' gagal':''));
 try{persist()}catch(e){}
 render();
}

/* ---- tampilan ---- */
function abHitungSesi(R,L){
 var c={H:0,S:0,I:0,A:0,B:0};
 L.forEach(function(u){var x=R[u.id];if(x&&c[x.s]!=null)c[x.s]++;else c.B++});
 return c;
}
function abLembar(){
 var s=AB.sheet;if(!s)return '';
 var u=S.users.filter(function(x){return x.id===s.sid})[0];if(!u)return '';
 var R=abBaris(s.rb,s.tgl,s.j),cur=s.pilih!==undefined?s.pilih:(R[u.id]?R[u.id].s:null),cat=s.cat!==undefined?s.cat:(R[u.id]&&R[u.id].c)||'';
 var chips=Object.keys(AB_ST).map(function(k){return '<button type="button" class="abst-b'+(cur===k?' on '+AB_ST[k][1]:'')+'" data-act="absp" data-v="'+k+'" aria-pressed="'+(cur===k)+'">'+AB_ST[k][0]+'</button>'}).join('');
 return '<div class="ui-ov bp-ov"><div class="bp-sheet abs-sheet" role="dialog" aria-modal="true" aria-label="Keterangan siswa"><div class="bp-h"><span>Keterangan · '+esc(u.nama)+'</span><button type="button" class="bp-x" data-act="absx">Tutup</button></div><div class="abs-body">'+
  '<div class="abs-qr">'+QR.svg(abIsi(u),{px:116,label:'Barcode '+u.nama})+'<div><b>'+esc(u.nama)+'</b><div class="note">'+esc('Rombel '+abRombelNama(u))+' · '+esc(unAngka(u.username))+'</div><button type="button" class="btn small" data-act="abkartu" data-v="'+esc(u.id)+'">Lihat dan simpan kartu</button></div></div>'+
  '<div class="abs-two"><label class="f">Tanggal<input type="date" data-ab="stgl" value="'+esc(s.tgl)+'"></label><label class="f">Jenis<select data-ab="sj"><option value="h"'+(s.j==='h'?' selected':'')+'>Kehadiran</option><option value="p"'+(s.j==='p'?' selected':'')+'>Praktik</option></select></label></div>'+
  '<div class="abst" role="group" aria-label="Status">'+chips+'</div>'+
  '<label class="f">Keterangan (opsional)<textarea data-ab="cat" rows="2" maxlength="200" placeholder="Contoh: demam, surat dokter menyusul">'+esc(cat)+'</textarea></label>'+
  '<div class="row abs-act"><button type="button" class="btn" data-act="abkosong">Hapus status</button><button type="button" class="btn primary grow" data-act="absimpan">Simpan</button></div></div></div></div>';
}
/* penyaring daftar sesi: Semua, Belum, atau satu status */
var AB_FIL=[['all','Semua'],['B','Belum'],['H','Hadir'],['S','Sakit'],['I','Izin'],['A','Alpa']];
var AB_HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
function abParse(t){var p=String(t).split('-');if(p.length!==3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]);return isNaN(d.getTime())?null:d}
function abHariIndo(t){var d=abParse(t);if(!d)return String(t||'');return AB_HARI[d.getDay()]+', '+abTglIndo(t)+(t===ymd(Date.now())?' · hari ini':'')}
function abGeser(t,n){var d=abParse(t);if(!d)return t;return ymd(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n).getTime())}
function abKelasSt(k){return k==='H'?'ok':k==='S'?'warn':k==='I'?'info':k==='A'?'bad':'none'}
function viewAbsensi(){
 abInit();
 if(AB.tab==='rekap')return abViewRekap();
 if(AB.j==='h')setTimeout(abMuatSelfie,0);
 var L=abSiswa(AB.rb),R=abBaris(AB.rb,AB.tgl,AB.j),c=abHitungSesi(R,L),op=abOp(AB.rb),n=L.length,done=n-c.B;
 if(!AB_FIL.some(function(f){return f[0]===AB.f}))AB.f='all';
 var kls=abPilihan().map(function(o){return '<option value="'+esc(o.key)+'"'+(o.key===AB.rb?' selected':'')+'>'+esc(o.nama)+'</option>'}).join('');
 var log=AB.log.length?'<div class="card ab-log"><div class="row sb"><b>Hasil pindai terakhir</b><button type="button" class="btn small" data-act="ablogx">Tutup</button></div><ul class="plain">'+AB.log.slice(0,6).map(function(x){return '<li class="'+(x.ok?'':'bad')+'">'+(x.ok?(x.dup?'• ':'✓ '):'✗ ')+esc(x.msg)+'</li>'}).join('')+'</ul></div>':'';
 var nSf=L.filter(function(u){return R[u.id]&&R[u.id].m==='f'}).length;
 var tampil=function(u){var x=R[u.id];if(AB.f==='all')return true;if(AB.f==='B')return !(x&&AB_ST[x.s]);return !!x&&x.s===AB.f};
 var rows=L.map(function(u,i){
  if(!tampil(u))return '';
  var x=R[u.id],st=x?x.s:null;
  var info=esc(unAngka(u.username))+(x?(x.m==='f'?' · selfie '+esc(x.jam)+(x.tl?' · terlambat':''):' · '+abJam(x.t)+(x.m==='s'?' · scan':'')):'')+(x&&x.c?' · '+esc(x.c):'');
  var b=Object.keys(AB_ST).map(function(k){return '<button type="button" class="abst-b'+(st===k?' on '+AB_ST[k][1]:'')+'" data-act="abst" data-v="'+esc(u.id)+'|'+k+'" aria-pressed="'+(st===k)+'" aria-label="'+AB_ST[k][0]+' untuk '+esc(u.nama)+'">'+AB_ST[k][0]+'</button>'}).join('');
  return '<div class="abr abrow st-'+abKelasSt(st)+'"><div class="abrow-h"><div class="abrow-n"><b>'+(i+1)+'. '+esc(u.nama)+'</b><div class="note">'+info+'</div></div><button type="button" class="btn small abico" data-act="abkode" data-v="'+esc(u.id)+'" aria-label="Barcode dan keterangan '+esc(u.nama)+'">'+svg(ICO.barcode,20)+'</button></div><div class="abst" role="group" aria-label="Status '+esc(u.nama)+'">'+b+'</div></div>';
 }).join('');
 if(L.length&&!rows)rows='<div class="abkosong"><p class="muted">Tidak ada siswa dengan status ini.</p><button type="button" class="btn small" data-act="abf" data-v="all">Tampilkan semua</button></div>';
 var ket=AB.j==='p'?'<label class="f">Kegiatan praktik<input data-ab="ket" maxlength="100" value="'+esc(abPay(abRec(AB.rb,AB.tgl,'p')||{payload:'{}'}).ket||AB.ket)+'" placeholder="Contoh: Praktik mikrometer"></label>':'';
 var seg=['H','S','I','A'].filter(function(k){return c[k]>0}).map(function(k){return '<i class="'+abKelasSt(k)+'" style="width:'+(c[k]*100/n).toFixed(2)+'%"></i>'}).join('');
 var chipF=AB_FIL.map(function(f){
  var k=f[0],jml=k==='all'?n:c[k];
  return '<button type="button" data-act="abf" data-v="'+k+'" aria-pressed="'+(AB.f===k)+'">'+(k==='all'?'':'<i class="abdot '+abKelasSt(k==='B'?'':k)+'" aria-hidden="true"></i>')+f[1]+' <b class="mono">'+jml+'</b></button>';
 }).join('');
 var ring=n?'<div class="card abs-sum"><div class="row sb"><span><b class="mono">'+done+' / '+n+'</b> sudah dicatat</span>'+(c.B?'<span class="pill plain">Belum <b class="mono">'+c.B+'</b></span>':'<span class="pill ok">Lengkap</span>')+'</div>'+
  '<div class="abs-pr" role="img" aria-label="'+done+' dari '+n+' siswa sudah dicatat">'+seg+'</div>'+
  (AB.j==='h'?'<div class="note">'+(nSf?nSf+' siswa tercatat dari absen selfie. ':'Absen selfie ikut terhitung. ')+'<button type="button" class="link" data-act="absegar">'+(AB_SF.busy?'Memuat…':'Segarkan')+'</button></div>':'')+
  '<div class="abf" role="group" aria-label="Saring daftar">'+chipF+'</div>'+
  (c.B?'<div class="row abs-bulk"><button type="button" class="btn small grow" data-act="abhadir">Sisanya Hadir ('+c.B+')</button><button type="button" class="btn small grow" data-act="abalpa">Sisanya Alpa ('+c.B+')</button></div>':'')+'</div>':'';
 var bar=n?'<div class="abbar" role="region" aria-label="Pindai kehadiran"><div class="abbar-t"><span><b class="mono">'+done+' / '+n+'</b> tercatat</span><span class="note">Hadir '+c.H+' · Sakit '+c.S+' · Izin '+c.I+' · Alpa '+c.A+'</span></div><div class="abbar-in"><button type="button" class="btn primary grow" data-act="abscan">Scan kamera</button><label class="btn grow filebtn" style="text-align:center">Scan dari galeri<input id="abfile" type="file" accept="image/*" multiple hidden></label></div></div>':'';
 return '<div class="row sb"><h2>Absensi</h2><button type="button" class="btn small" data-act="abrekap">Rekap dan Excel</button></div>'+
  '<div class="card abs-top">'+
  '<div class="abs-two abs-rt"><label class="f">Rombel<select data-ab="rombel">'+kls+'</select></label><label class="f">Tanggal<input type="date" data-ab="tgl" value="'+esc(AB.tgl)+'"></label></div>'+
  '<div class="abs-day"><button type="button" class="btn small abdn" data-act="abhari" data-v="-1" aria-label="Hari sebelumnya">‹</button><b class="abs-dl">'+esc(abHariIndo(AB.tgl))+'</b><button type="button" class="btn small abdn" data-act="abhari" data-v="1" aria-label="Hari berikutnya">›</button></div>'+
  '<div class="chips" role="group" aria-label="Jenis absensi"><button type="button" data-act="abjenis" data-v="h" aria-pressed="'+(AB.j==='h')+'">Kehadiran</button><button type="button" data-act="abjenis" data-v="p" aria-pressed="'+(AB.j==='p')+'">Praktik</button></div>'+ket+
  (abNative()?'':'<p class="note">Peramban ini tidak punya pemindai bawaan (misalnya Safari di iPhone). Pemindai cadangan dimuat saat Scan ditekan; bila belum terpasang, tandai manual dengan tombol status di bawah.</p>')+
  '</div>'+ring+log+
  (L.length?'<div class="card abl">'+rows+'</div>':'<div class="card"><p class="muted">Belum ada siswa di '+esc(op.nama)+'. Atur anggota rombel di Administrasi Akademik.</p></div>')+
  (L.length&&abRec(AB.rb,AB.tgl,AB.j)?'<div class="row"><button type="button" class="btn danger" data-act="abhapus">Hapus sesi</button></div>':'')+
  '<details class="abhint"><summary>Cara pakai</summary><p class="note">Scan mencatat Hadir. Untuk siswa yang tidak masuk, ketuk Sakit, Izin, atau Alpa; ikon barcode membuka keterangan dan kartu barcode siswa. Ketuk angka di ringkasan untuk menyaring daftar. Data tersimpan sebagai milik akun ini (admin melihat semua).</p></details>'+
  bar+(AB.sheet&&AB.sheet.via!=='akun'?abLembar():'');
}

/* ---- rekap ---- */
function abRekapData(){
 var k=AB.rk.rb,j=AB.rk.j,b=AB.rk.bulan,L=abSiswa(k),adm=can('observasi-semua'),kat=j==='p'?'praktik':'hadir';
 var S2=(typeof schObsList==='function'?schObsList(S.observasi||[]):(S.observasi||[])).filter(function(r){
  return r.tipe==='absen'&&abKunci(r)===k&&r.kategori===kat&&String(r.tanggal).slice(0,7)===b&&(adm||r.pengamatId===S.user.id)}).sort(function(a,c){return String(a.tanggal).localeCompare(String(c.tanggal))});
 var sess=S2.map(function(r){return {r:r,rows:abPay(r).rows}});
 if(kat==='hadir'){
  /* tambahkan absen selfie: isi siswa yang belum punya status di sesi hari itu; hari yang hanya punya selfie menjadi sesi tambahan */
  var tg={};
  (typeof pkList==='function'?pkList('absenkelas'):[]).forEach(function(x){if(String(x.tanggal).slice(0,7)===b&&AB_RANK[x.tipe])tg[x.tanggal]=1});
  Object.keys(tg).forEach(function(d){
   var ada=false;
   sess.forEach(function(s){if(s.r.tanggal===d){ada=true;s.rows=abSelfiePakai(s.rows,L,d)}});
   if(!ada){var vr=abSelfiePakai({},L,d);if(Object.keys(vr).length)sess.push({r:{id:'selfie-'+d,tanggal:d,guru:'Selfie',kategori:'hadir',virtual:1},rows:vr})}
  });
  sess.sort(function(a,c){return String(a.r.tanggal).localeCompare(String(c.r.tanggal))});
 }
 var rec=L.map(function(u){
  var c={H:0,S:0,I:0,A:0};
  sess.forEach(function(s){var x=s.rows[u.id];if(x&&c[x.s]!=null)c[x.s]++});
  var tot=sess.length;return {u:u,c:c,tot:tot,pct:tot?Math.round(c.H*100/tot):0};
 });
 return {L:L,sess:sess,rec:rec};
}
function abViewRekap(){
 if(typeof pkLoad==='function'&&Date.now()-AB_SF.rk>60000){AB_SF.rk=Date.now();try{pkLoad().then(function(){if(S.tab==='absensi'&&AB.tab==='rekap')render()})}catch(e){}}
 var D=abRekapData(),k=AB.rk.rb;
 var kls=abPilihan().map(function(o){return '<option value="'+esc(o.key)+'"'+(o.key===k?' selected':'')+'>'+esc(o.nama)+'</option>'}).join('');
 var rows=D.rec.map(function(o,i){
  return '<div class="card abr"><div class="row sb"><div class="grow"><b>'+(i+1)+'. '+esc(o.u.nama)+'</b><div class="note">'+esc(unAngka(o.u.username))+'</div></div><span class="pill '+(o.tot&&o.pct>=75?'ok':o.tot?'warn':'plain')+'">'+(o.tot?o.pct+'%':'-')+'</span></div><div class="row"><span class="pill ok">H '+o.c.H+'</span><span class="pill warn">S '+o.c.S+'</span><span class="pill plain">I '+o.c.I+'</span><span class="pill bad">A '+o.c.A+'</span><span class="note">dari '+o.tot+' sesi</span></div></div>';
 }).join('');
 return '<div class="row sb"><h2>Rekap absensi</h2></div>'+
  '<div class="card"><div class="abs-two"><label class="f">Rombel<select data-ab="rrombel">'+kls+'</select></label><label class="f">Bulan<input type="month" data-ab="rbulan" value="'+esc(AB.rk.bulan)+'"></label></div>'+
  '<div class="chips" role="group"><button type="button" data-act="abrj" data-v="h" aria-pressed="'+(AB.rk.j==='h')+'">Kehadiran</button><button type="button" data-act="abrj" data-v="p" aria-pressed="'+(AB.rk.j==='p')+'">Praktik</button></div>'+
  '<div class="row"><span class="pill plain">'+D.sess.length+' sesi</span><span class="pill plain">'+D.L.length+' siswa</span><button type="button" class="btn small primary" data-act="abxls"'+(D.sess.length?'':' disabled')+'>Ekspor Excel</button></div></div>'+
  (rows||'<div class="card"><p class="muted">Belum ada siswa di '+esc(abOp(k).nama)+'.</p></div>')+
  (D.sess.length?'':'<p class="note">Belum ada sesi '+AB_J[AB.rk.j].toLowerCase()+' pada bulan ini.</p>');
}
function abXls(){
 if(!needX())return;
 var D=abRekapData(),k=AB.rk.rb,j=AB.rk.j;
 var a=[['No','Nama','NIS/Username','Hadir','Sakit','Izin','Alpa','Jumlah sesi','% Hadir']];
 D.rec.forEach(function(o,i){a.push([i+1,o.u.nama,unAngka(o.u.username),o.c.H,o.c.S,o.c.I,o.c.A,o.tot,o.tot?o.pct:''])});
 var h=[['No','Nama','NIS/Username']];
 D.sess.forEach(function(s){h[0].push(abTglIndo(s.r.tanggal)+' ('+String(s.r.guru||'').split(' ')[0]+')')});
 D.rec.forEach(function(o,i){var r=[i+1,o.u.nama,unAngka(o.u.username)];D.sess.forEach(function(s){var x=s.rows[o.u.id];r.push(x?x.s+(x.c?' - '+x.c:''):'')});h.push(r)});
 var wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(a),w2=XLSX.utils.aoa_to_sheet(h);
 w1['!cols']=[{wch:5},{wch:30},{wch:16},{wch:8},{wch:8},{wch:8},{wch:8},{wch:12},{wch:9}];
 XLSX.utils.book_append_sheet(wb,w1,'Rekap');XLSX.utils.book_append_sheet(wb,w2,'Harian');
 dl(wb,'Absensi_'+AB_J[j]+'_'+abOp(k).nama.replace(/[^A-Za-z0-9]+/g,'_')+'_'+AB.rk.bulan);
}

/* ---- gaya ---- */
(function(){
 var st=document.createElement('style');st.textContent=
  '.abs-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.abs-two .f{min-width:0}.abs-two input,.abs-two select{min-width:0;width:100%}'+
  '.abs-sheet{max-height:90vh}.abs-act{position:sticky;bottom:-16px;margin:0 -14px -16px;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--line)}'+
  '.pill .mono{margin-left:5px}'+
  '.abst{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}.abst-b{border:1px solid var(--line);background:var(--surface);color:var(--muted);border-radius:12px;padding:9px 2px;font-weight:700;font-size:13px;min-height:40px}'+
  '.abst-b.on{color:var(--onc);border-color:transparent}.abst-b.on::before{content:"✓ "}.abst-b.on.ok{background:var(--ok)}.abst-b.on.warn{background:var(--warn)}.abst-b.on.plain{background:var(--abinfo)}.abst-b.on.bad{background:var(--bad)}'+
  ':root{--abinfo:#1D5FB8;--abinfo-bg:#E3EEFB}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--abinfo:#7DB2FF;--abinfo-bg:#12233D}}'+
  '.abs-rt{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}.abs-rt input[type=date]{font-size:15px;padding-left:10px;padding-right:6px}'+
  '.abs-day{display:flex;align-items:center;justify-content:space-between;gap:8px}.abs-dl{flex:1;text-align:center;font-size:14px;font-weight:650;min-width:0}.abdn{flex:none;min-width:44px;min-height:40px;font-size:20px;line-height:1}'+
  '.abs-sum{gap:10px}.abs-pr{display:flex;height:8px;border-radius:99px;overflow:hidden;background:var(--line)}.abs-pr i{display:block;height:100%}'+
  '.abs-pr i.ok,.abdot.ok{background:var(--ok)}.abs-pr i.warn,.abdot.warn{background:var(--warn)}.abs-pr i.info,.abdot.info{background:var(--abinfo)}.abs-pr i.bad,.abdot.bad{background:var(--bad)}.abdot.none{background:transparent;box-shadow:inset 0 0 0 2px var(--muted)}'+
  '.abf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.abf button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:0 4px;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;font-size:13px;font-weight:600}'+
  '.abf button[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.abdot{flex:none;width:9px;height:9px;border-radius:50%}'+
  '.abs-bulk .btn{white-space:nowrap}'+
  '.abl{padding:0;gap:0;overflow:hidden}.abrow{padding:10px 14px 12px;border-bottom:1px solid var(--line);box-shadow:inset 4px 0 0 transparent}.abrow:last-child{border-bottom:0}'+
  '.abrow.st-ok{box-shadow:inset 4px 0 0 var(--ok)}.abrow.st-warn{box-shadow:inset 4px 0 0 var(--warn)}.abrow.st-info{box-shadow:inset 4px 0 0 var(--abinfo)}.abrow.st-bad{box-shadow:inset 4px 0 0 var(--bad)}'+
  '.abrow-h{display:flex;align-items:center;gap:8px}.abrow-n{flex:1;min-width:0}.abrow-n b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.abrow .abst{margin-top:6px}.abrow .abst-b{min-height:40px;padding:7px 2px}'+
  '.abkosong{padding:22px 14px;text-align:center;display:grid;gap:10px;justify-items:center}'+
  '.abhint{font-size:13px;color:var(--muted)}.abhint summary{cursor:pointer;padding:6px 2px;font-weight:600}'+
  '.abbar{position:sticky;bottom:0;z-index:8;margin:6px calc(-1*max(16px,env(safe-area-inset-left))) 0;padding:8px max(16px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 94%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid var(--line);display:grid;gap:6px}'+
  '.abbar-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px;flex-wrap:wrap}.abbar-in{display:flex;gap:8px}.abbar .btn{min-height:46px;flex:1 1 0;min-width:0}'+
  '.abr .abico{flex:none;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}'+
  '.abs-body{overflow-y:auto;overscroll-behavior:contain;padding:12px 14px 16px;display:grid;gap:12px}.abs-img{display:flex;justify-content:center}'+
  '.abs-qr{display:flex;gap:12px;align-items:center}.abs-qr svg{flex:none;border:1px solid var(--line);border-radius:10px}'+
  '.ab-log li.bad,.ab-rec li.bad{color:var(--bad)}.ab-log ul{margin:6px 0 0}'+
  '.ab-scan{position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column}.ab-scan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'+
  '.ab-frame{position:absolute;left:50%;top:42%;width:min(70vw,320px);aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid rgba(255,255,255,.9);border-radius:18px;box-shadow:0 0 0 100vmax rgba(0,0,0,.45)}'+
  '.ab-top{position:relative;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;background:linear-gradient(#000a,#0000)}.ab-top small{display:block;opacity:.8}'+
  '.ab-bot{position:relative;margin-top:auto;padding:14px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000c);display:grid;gap:8px}'+
  '.ab-msg{font-weight:700;padding:10px 12px;border-radius:12px;background:#ffffff26}.ab-msg.ok{background:#1b8a4ccc}.ab-msg.bad{background:#b3261ecc}.ab-msg.dup{background:#8a6d1bcc}'+
  '.ab-cnt{font-size:14px;opacity:.9}.ab-rec{list-style:none;margin:0;padding:0;font-size:13px;opacity:.9;display:grid;gap:2px}.ab-rec li.bad{color:#ffb4ab}';
 document.head.appendChild(st);
})();

/* ---- tindakan ---- */
/* hanya admin dan guru yang mencatat absensi (Kepala Sekolah hanya melihat data lain) */
function abBoleh(){return !!S.user&&can('observasi')&&(actRole()==='admin'||actRole()==='guru')}
document.addEventListener('click',async function(e){
 var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S.user)return;
 var a=b.dataset.act,v=b.dataset.v;
 if(a==='abme'){drOpen(false);abTampil(S.user);return}
 if(a==='abkartu'){var u0=S.users.filter(function(x){return x.id===v})[0];if(u0)abTampil(u0);return}
 if(!isStaff()&&a.indexOf('ab')!==0)return;
 if(a==='abjenis'){AB.j=v;AB.f='all';render();return}
 if(a==='absegar'){abMuatSelfie(true);toast('Memuat absen selfie…');render();return}
 if(a==='abf'){AB.f=(AB.f===v&&v!=='all')?'all':v;render();return}
 if(a==='abhari'){AB.tgl=abGeser(AB.tgl,+v||0);AB.f='all';render();return}
 if(a==='abhadir'){
  var Lh=abSiswa(AB.rb),Rh=abBaris(AB.rb,AB.tgl,AB.j),kh=Lh.filter(function(u){return !Rh[u.id]});
  if(!kh.length){toast('Semua siswa sudah punya status');return}
  if(!(await uiConfirm('Tandai '+kh.length+' siswa yang belum punya status sebagai Hadir?',{ok:'Tandai Hadir'})))return;
  kh.forEach(function(u){abSet(AB.rb,AB.tgl,AB.j,u.id,'H',{m:'m'})});render();toast(kh.length+' siswa ditandai Hadir');return;
 }
 if(a==='abrj'){AB.rk.j=v;render();return}
 if(a==='abrekap'){AB.tab='rekap';render();window.scrollTo(0,0);return}
 if(a==='abback'){AB.tab='sesi';render();return}
 if(a==='abscan'){abKamera();return}
 if(a==='abxls'){abXls();return}
 if(a==='ablogx'){AB.log=[];render();return}
 if(a==='abst'){
  var p=String(v).split('|'),sid=p[0],st=p[1],cur=abBaris(AB.rb,AB.tgl,AB.j)[sid];
  abSet(AB.rb,AB.tgl,AB.j,sid,(cur&&cur.s===st)?null:st,{m:'m'});render();return;
 }
 if(a==='abkode'){
  var us=S.users.filter(function(x){return x.id===v})[0];if(!us)return;
  AB.sheet={sid:v,rb:AB.rb,tgl:AB.tgl,j:AB.j};render();return;
 }
 if(a==='abakun'){
  var ua=S.users.filter(function(x){return x.id===v})[0];if(!ua)return;
  abInit();AB.sheet={sid:v,rb:abRbSiswa(ua),tgl:AB.tgl,j:AB.j,via:'akun'};render();return;
 }
 if(a==='absx'||a==='absx2'){AB.sheet=null;render();return}
 if(a==='absp'){if(AB.sheet){AB.sheet.pilih=(AB.sheet.pilih===v)?null:v;render()}return}
 if(a==='abkosong'){
  if(!AB.sheet)return;var s=AB.sheet;abSet(s.rb,s.tgl,s.j,s.sid,null);AB.sheet=null;render();toast('Status dihapus');return;
 }
 if(a==='absimpan'){
  var s2=AB.sheet;if(!s2)return;
  var R2=abBaris(s2.rb,s2.tgl,s2.j),st2=s2.pilih!==undefined?s2.pilih:(R2[s2.sid]?R2[s2.sid].s:null),cat=s2.cat!==undefined?s2.cat:(R2[s2.sid]&&R2[s2.sid].c)||'';
  if(!st2){toast('Pilih status dulu');return}
  var keep=R2[s2.sid];
  if(abSet(s2.rb,s2.tgl,s2.j,s2.sid,st2,{m:keep&&keep.m||'m',c:cat})){AB.sheet=null;render();toast('Keterangan tersimpan')}
  return;
 }
 if(a==='abalpa'){
  var L=abSiswa(AB.rb),R=abBaris(AB.rb,AB.tgl,AB.j),kos=L.filter(function(u){return !R[u.id]});
  if(!kos.length){toast('Semua siswa sudah punya status');return}
  if(!(await uiConfirm('Tandai '+kos.length+' siswa yang belum punya status sebagai Alpa?',{ok:'Tandai Alpa'})))return;
  kos.forEach(function(u){abSet(AB.rb,AB.tgl,AB.j,u.id,'A',{m:'m'})});render();toast(kos.length+' siswa ditandai Alpa');return;
 }
 if(a==='abhapus'){
  var r=abRec(AB.rb,AB.tgl,AB.j);if(!r)return;
  if(!(await uiConfirm('Hapus seluruh sesi '+AB_J[AB.j].toLowerCase()+' '+abOp(AB.rb).nama+' tanggal '+abTglIndo(AB.tgl)+'?\nTindakan ini tidak dapat dibatalkan.',{ok:'Hapus',danger:true})))return;
  if(Cloud.on&&r.r){if(navigator.onLine===false){toast('Hapus hanya bisa saat online');return}if(!(await Cloud.remove('observasi',r.id)))return}
  S.observasi=S.observasi.filter(function(x){return x.id!==r.id});persist();render();toast('Sesi dihapus');return;
 }
});
document.addEventListener('change',function(e){
 var t=e.target,k=t&&t.dataset&&t.dataset.ab;if(!k)return;
 if(t.id==='abfile'||k==='file'){return}
 if(k==='rombel'){AB.rb=t.value;AB.f='all';render()}
 else if(k==='tgl'){if(t.value){AB.tgl=t.value;AB.f='all';render()}}
 else if(k==='ket'){AB.ket=t.value.trim();var rr=abRec(AB.rb,AB.tgl,'p');if(rr){var p=abPay(rr);p.ket=AB.ket;rr.payload=JSON.stringify(p);rr.mapel=abMapel(abOp(AB.rb),'p',AB.ket);if(rr.r)rr.d=1;abSimpan()}}
 else if(k==='rrombel'){AB.rk.rb=t.value;render()}
 else if(k==='rbulan'){if(t.value){AB.rk.bulan=t.value;render()}}
 else if(k==='stgl'&&AB.sheet){if(t.value){AB.sheet.tgl=t.value;AB.sheet.pilih=undefined;AB.sheet.cat=undefined;render()}}
 else if(k==='sj'&&AB.sheet){AB.sheet.j=t.value;AB.sheet.pilih=undefined;AB.sheet.cat=undefined;render()}
});
document.addEventListener('input',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.ab==='cat'&&AB.sheet)AB.sheet.cat=t.value});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||t.id!=='abfile')return;
 var f=[].slice.call(t.files||[]);t.value='';abGaleri(f);
});

/* ---- menu, beranda, daftar Akun ---- */
var _viewKatAb=viewKatalog;
viewKatalog=function(){
 if(S.tab==='absensi'&&abBoleh())return viewAbsensi();
 var h=_viewKatAb.apply(this,arguments);
 try{
  if(actRole()==='siswa'&&S.tab==='katalog'){
   h='<div class="card"><div class="row sb"><div class="grow"><b>Barcode absensi saya</b><div class="note">Tunjukkan ke guru untuk absensi kehadiran dan praktik.</div></div><button type="button" class="btn small primary" data-act="abme">Tampilkan</button></div></div>'+h;
  }
 }catch(err){}
 return h;
};
if(typeof NAVTABS!=='undefined'&&NAVTABS.indexOf('absensi')<0)NAVTABS.push('absensi');
if(typeof NAVPERM!=='undefined')NAVPERM.absensi='observasi';
if(typeof window.viewAkun==='function'){
 var _vAkAb=window.viewAkun;
 window.viewAkun=function(){
  var h=_vAkAb.apply(this,arguments);
  h=h.replace(/<button type="button" class="btn small" data-act="akunedit" data-v="([^"]+)">/g,function(m,id){
   var u=S.users.filter(function(x){return x.id===id})[0];
   return (u&&hasRole(u,'siswa')?'<button type="button" class="btn small abico" data-act="abakun" data-v="'+esc(id)+'" aria-label="Barcode dan absensi '+esc(u.nama)+'">'+svg(ICO.barcode,18)+'</button>':'')+m;
  });
  if(AB.sheet&&AB.sheet.via==='akun'&&S.tab==='akun')h+=abLembar();
  return h;
 };
}
var _renderAb=render;
render=function(){
 _renderAb.apply(this,arguments);
 try{
  if(!S.user)return;
  var sb=document.querySelector('.sbody');if(!sb)return;
  var cur=V.mode==='list'?S.tab:'';
  if(abBoleh()&&!sb.querySelector('[data-v="absensi"]')){
   var html='<button type="button" class="srow" data-act="menu" data-v="absensi"'+(cur==='absensi'?' aria-current="page"':'')+'><span class="ico">'+svg(ICO.absensi,22)+'</span><span class="st"><b>Absensi</b><small>Scan barcode, kehadiran dan praktik</small></span>'+svg(ICO.chev,18)+'</button>';
   var ref=sb.querySelector('[data-v="observasi"]');
   if(ref)ref.insertAdjacentHTML('beforebegin',html);else sb.insertAdjacentHTML('beforeend',html);
  }
  if(actRole()==='siswa'&&!sb.querySelector('[data-v="barcode"]')){
   var h2='<button type="button" class="srow" data-act="abme" data-v="barcode"><span class="ico">'+svg(ICO.barcode,22)+'</span><span class="st"><b>Barcode saya</b><small>Kartu absensi kehadiran dan praktik</small></span>'+svg(ICO.chev,18)+'</button>';
   var first=sb.querySelector('.srow');
   if(first)first.insertAdjacentHTML('afterend',h2);else sb.insertAdjacentHTML('beforeend',h2);
  }
 }catch(err){}
};
