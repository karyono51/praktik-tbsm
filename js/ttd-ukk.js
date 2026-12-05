/* ttd-ukk.js: tanda tangan elektronik visual untuk penguji UKK (internal sekolah).
   - Cara 1 (utama): digambar di layar dengan jari/stylus. Cara 2 (cadangan): unggah foto tanda tangan di kertas.
   - Keduanya dinormalkan: latar dibuang (transparan), dipotong rapat, diperkecil, warna hitam, lalu disimpan sebagai PNG kecil (data URL).
   - Penyimpanan: perangkat (localStorage tbsm-ttd-<id akun>) dan ikut tersimpan di payload tiap Observasi UKK (payload.ttd),
     jadi PDF bisa dibuat ulang di perangkat lain. Bila perangkat belum punya, dipakai tanda tangan dari observasi terakhir akun itu.
   - Bukan tanda tangan elektronik tersertifikasi (PSrE); hanya untuk administrasi internal sekolah. */
var TTD={MAXLEN:9000,W:[360,300,240,190,150],open:false};

function ttdKey(){return 'tbsm-ttd-'+(S.user&&S.user.id||'')}
function ttdValid(s){return typeof s==='string'&&/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(s)&&s.length<=TTD.MAXLEN*2}
/* Tanda tangan milik akun yang masuk: perangkat dulu, lalu observasi terakhir yang ia isi */
function ttdSaya(){
 if(!S.user)return '';
 try{var v=localStorage.getItem(ttdKey());if(ttdValid(v))return v}catch(e){}
 try{
  var L=(S.observasi||[]).filter(function(r){return r.tipe==='ukk'&&r.pengamatId===S.user.id}).sort(function(a,b){return (b.ts||0)-(a.ts||0)});
  for(var i=0;i<L.length;i++){var p=JSON.parse(L[i].payload||'{}');if(ttdValid(p.ttd))return p.ttd}
 }catch(e){}
 return '';
}
function ttdSimpan(d){try{if(d)localStorage.setItem(ttdKey(),d);else localStorage.removeItem(ttdKey())}catch(e){}}

/* Canvas sumber (gambar atau foto) -> PNG kecil transparan berwarna hitam. Kembali '' bila kosong. */
function ttdNormal(src,sw,sh){
 var c=document.createElement('canvas');c.width=sw;c.height=sh;
 var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,sw,sh);
 var im=g.getImageData(0,0,sw,sh),px=im.data,x0=sw,y0=sh,x1=-1,y1=-1,i,x,y;
 /* foto kertas: latar putih/abu terang jadi transparan menurut kegelapan relatif terhadap latar (persentil terang) */
 var hist=new Array(256).fill(0),n=0;
 for(i=0;i<px.length;i+=4){if(px[i+3]<8)continue;var l=Math.round(.299*px[i]+.587*px[i+1]+.114*px[i+2]);hist[l]++;n++}
 if(!n)return '';
 var acc=0,bg=255,tgt=n*.6;for(i=0;i<256;i++){acc+=hist[i];if(acc>=tgt){bg=i;break}}
 bg=Math.max(bg,120);
 for(y=0;y<sh;y++)for(x=0;x<sw;x++){
  var k=(y*sw+x)*4,a0=px[k+3],lum=.299*px[k]+.587*px[k+1]+.114*px[k+2];
  /* piksel transparan (gambar di layar) dianggap latar */
  var d=a0<8?0:Math.max(0,Math.min(1,(bg*.88-lum)/(bg*.88-bg*.38)))*(a0/255);
  var a=Math.round(d*3)/3*255;/* 4 tingkat agar PNG kecil */
  px[k]=px[k+1]=px[k+2]=0;px[k+3]=a;
  if(a>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 }
 if(x1<0||(x1-x0)<8||(y1-y0)<4)return '';
 g.putImageData(im,0,0);
 var pad=4;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(sw-1,x1+pad);y1=Math.min(sh-1,y1+pad);
 var cw=x1-x0+1,ch=y1-y0+1,out='';
 for(var t=0;t<TTD.W.length;t++){
  var w=Math.min(TTD.W[t],cw),h=Math.max(1,Math.round(ch*w/cw)),o=document.createElement('canvas');o.width=w;o.height=h;
  var og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(c,x0,y0,cw,ch,0,0,w,h);
  out=o.toDataURL('image/png');if(out.length<=TTD.MAXLEN)return out;
 }
 return '';
}
/* Foto -> PNG ttd. Mengembalikan Promise<string>. */
function ttdDariFile(f){
 return new Promise(function(ok,gagal){
  if(!f||!/^image\//.test(f.type||'')){gagal(new Error('Pilih berkas gambar (JPG atau PNG).'));return}
  if(f.size>12*1024*1024){gagal(new Error('Foto terlalu besar (maksimal 12 MB).'));return}
  var url=URL.createObjectURL(f),im=new Image();
  im.onload=function(){
   try{
    var m=900,r=Math.min(1,m/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*r)),h=Math.max(1,Math.round(im.height*r));
    var d=ttdNormal(im,w,h);URL.revokeObjectURL(url);
    if(!d)gagal(new Error('Tanda tangan tidak terbaca. Foto di atas kertas putih dengan pena gelap dan cahaya merata.'));else ok(d);
   }catch(e){gagal(e)}
  };
  im.onerror=function(){URL.revokeObjectURL(url);gagal(new Error('Foto tidak bisa dibuka.'))};
  im.src=url;
 });
}

/* ---------- Tampilan ---------- */
/* Kartu di form Observasi UKK */
function ttdKartu(){
 var d=ttdSaya();
 return '<div class="card ttd-card" id="ttdkartu"><div class="row sb"><b>Tanda tangan penguji</b>'+(d?'<span class="pill ok">Tersimpan</span>':'<span class="pill warn">Belum ada</span>')+'</div>'+
  (d?'<div class="ttd-prev"><img alt="Tanda tangan Anda" src="'+d+'"></div>':'<p class="note">Tanda tangan dipasang di PDF pada kolom Penguji 1. Gambar sekali di layar, atau unggah foto tanda tangan di kertas.</p>')+
  '<div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="ttd-buka">'+(d?'Gambar ulang':'Gambar tanda tangan')+'</button>'+
  '<button type="button" class="btn small" data-act="ttd-foto">Unggah foto</button>'+(d?'<button type="button" class="btn small danger" data-act="ttd-hapus">Hapus</button>':'')+
  '<input type="file" id="ttdfile" accept="image/*" hidden></div>'+
  '<p class="note">Tanda tangan elektronik visual untuk administrasi internal sekolah, bukan tanda tangan tersertifikasi.</p></div>';
}
function ttdSegarkan(){var k=document.getElementById('ttdkartu');if(k){var t=document.createElement('div');t.innerHTML=ttdKartu();k.replaceWith(t.firstChild)}}

function ttdTutup(){var o=document.getElementById('ttdovl');if(o)o.remove();TTD.open=false;document.body.classList.remove('ttd-lock')}
function ttdBuka(){
 if(TTD.open)return;TTD.open=true;document.body.classList.add('ttd-lock');
 var o=document.createElement('div');o.id='ttdovl';o.className='ttd-ovl';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Gambar tanda tangan');
 o.innerHTML='<div class="ttd-box"><b>Tanda tangan di sini</b><p class="note">Gunakan jari atau stylus. Putar HP ke mendatar bila perlu ruang lebih luas.</p>'+
  '<div class="ttd-pad"><canvas id="ttdcv" width="720" height="280"></canvas><span class="ttd-line"></span></div>'+
  '<div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="btn" data-act="ttd-batal">Batal</button><button type="button" class="btn" data-act="ttd-bersih">Ulangi</button><button type="button" class="btn primary" data-act="ttd-ok">Simpan</button></div></div>';
 document.body.appendChild(o);
 var cv=document.getElementById('ttdcv'),g=cv.getContext('2d'),on=false,last=null,ada=false;
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='#000';g.lineWidth=5;
 function pt(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}}
 cv.addEventListener('pointerdown',function(e){e.preventDefault();on=true;ada=true;last=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}g.beginPath();g.arc(last.x,last.y,2.4,0,6.3);g.fillStyle='#000';g.fill()});
 cv.addEventListener('pointermove',function(e){if(!on)return;e.preventDefault();var p=pt(e);g.beginPath();g.moveTo(last.x,last.y);g.lineTo(p.x,p.y);g.stroke();last=p});
 ['pointerup','pointercancel','pointerleave'].forEach(function(n){cv.addEventListener(n,function(){on=false})});
 o._ada=function(){return ada};o._bersih=function(){g.clearRect(0,0,cv.width,cv.height);ada=false};
 o._ambil=function(){return ttdNormal(cv,cv.width,cv.height)};
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;var a=b.getAttribute('data-act');if(!a||a.indexOf('ttd-')!==0)return;
 var o=document.getElementById('ttdovl');
 if(a==='ttd-buka')ttdBuka();
 else if(a==='ttd-batal')ttdTutup();
 else if(a==='ttd-bersih'){if(o&&o._bersih)o._bersih()}
 else if(a==='ttd-ok'){
  if(!o||!o._ada||!o._ada()){toast('Gambar tanda tangan dulu');return}
  var d=o._ambil();if(!d){toast('Tanda tangan terlalu kecil atau kosong');return}
  ttdSimpan(d);ttdTutup();ttdSegarkan();toast('Tanda tangan tersimpan');
 }
 else if(a==='ttd-foto'){var f=document.getElementById('ttdfile');if(f)f.click()}
 else if(a==='ttd-hapus'){ttdSimpan('');ttdSegarkan();toast('Tanda tangan di perangkat ini dihapus. Observasi yang sudah tersimpan tidak berubah.')}
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||t.id!=='ttdfile'||!t.files||!t.files[0])return;var f=t.files[0];t.value='';
 ttdDariFile(f).then(function(d){ttdSimpan(d);ttdSegarkan();toast('Foto tanda tangan tersimpan')},function(er){toast(er&&er.message||'Foto tidak bisa dipakai')});
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&TTD.open)ttdTutup()});
