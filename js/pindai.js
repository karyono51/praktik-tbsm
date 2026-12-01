/* pindai.js: pemindai dokumen kamera/galeri menjadi PDF (dipakai surat perjanjian PKL dan pintasan Pindai PDF admin).
   Alur: foto -> deteksi tepi kertas -> potong perspektif (4 titik, bisa digeser) -> filter -> susun halaman -> PDF (jsPDF).
   Dua lapis:
   1. Inti pengolah gambar (pdXxx): fungsi murni pada {data,width,height}, tanpa DOM, diuji di tools/uji-pindai.mjs.
      Deteksi sudut (Otsu + komponen terbesar), homografi + bilinear, filter Dokumen (hapus bayangan lewat perataan latar),
      Abu-abu, Hitam putih, Warna asli.
   2. Antarmuka (pkScan): kamera langsung dengan garis deteksi, layar Potong/Filter per halaman, daftar halaman
      yang bisa diedit ulang, digeser, dihapus, lalu Buat PDF (A4 atau sesuai halaman, otomatis dikecilkan bila melewati batas).
   Pemakai: pkl.js (pkl-scan, pkPindaiMandiri). Hasilnya diteruskan lewat opt.onPdf(dataUri, jumlahHalaman) atau PK.pksPdf. */

var PK_SCAN_HAL=8,PK_SCAN_MAX=260000;        /* maks halaman; maks karakter base64 per halaman */
var PD_SRC=2200,PD_PREV=900,PD_OUT=2000,PD_BATAS=5000000;
var PD_FILTER=[['dok','Dokumen'],['warna','Warna asli'],['abu','Abu-abu'],['bw','Hitam putih']];

/* ================= 1. INTI PENGOLAH GAMBAR (murni) ================= */
function pdImg(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}}
function pdLuma(im){var d=im.data,n=im.width*im.height,y=new Uint8ClampedArray(n),i;for(i=0;i<n;i++)y[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;return y}
/* perkecil dengan rata-rata blok (cukup untuk deteksi dan peta latar) */
function pdKecilkan(im,w,h){
 var sw=im.width,sh=im.height,s=im.data,o=pdImg(w,h),d=o.data,x,y,x0,x1,y0,y1,xx,yy,r,g,b,n,i;
 for(y=0;y<h;y++){y0=Math.floor(y*sh/h);y1=Math.max(y0+1,Math.floor((y+1)*sh/h));
  for(x=0;x<w;x++){x0=Math.floor(x*sw/w);x1=Math.max(x0+1,Math.floor((x+1)*sw/w));r=g=b=n=0;
   for(yy=y0;yy<y1&&yy<sh;yy++)for(xx=x0;xx<x1&&xx<sw;xx++){i=(yy*sw+xx)*4;r+=s[i];g+=s[i+1];b+=s[i+2];n++}
   i=(y*w+x)*4;if(!n)n=1;d[i]=r/n;d[i+1]=g/n;d[i+2]=b/n;d[i+3]=255}}
 return o;
}
function pdOtsu(y){
 var h=[],i,n=y.length,sum=0,sB=0,wB=0,mx=-1,t=128,wF,mB,mF,v;
 for(i=0;i<256;i++)h[i]=0;
 for(i=0;i<n;i++){h[y[i]]++;sum+=y[i]}
 for(i=0;i<256;i++){wB+=h[i];if(!wB)continue;wF=n-wB;if(!wF)break;sB+=i*h[i];mB=sB/wB;mF=(sum-sB)/wF;v=wB*wF*(mB-mF)*(mB-mF);if(v>mx){mx=v;t=i}}
 return t;
}
/* komponen terhubung (4 arah) pada topeng biner; mengembalikan daftar terbesar (maks. 6): luas, empat titik ekstrem,
   titik berat, dan jumlah piksel yang menempel tepi foto */
function pdKomponenSemua(m,w,h){
 var N=w*h,lab=new Int32Array(N),st=new Int32Array(N),id=0,out=[],i,sp,p,x,y,n,s,t,e,sx,sy,tp;
 for(i=0;i<N;i++){
  if(!m[i]||lab[i])continue;
  id++;sp=0;st[sp++]=i;lab[i]=id;n=0;sx=sy=tp=0;e={tl:[0,0,1e9],br:[0,0,-1e9],tr:[0,0,-1e9],bl:[0,0,1e9]};
  while(sp){
   p=st[--sp];x=p%w;y=(p-x)/w;n++;s=x+y;t=x-y;sx+=x;sy+=y;
   if(x===0||y===0||x===w-1||y===h-1)tp++;
   if(s<e.tl[2])e.tl=[x,y,s];if(s>e.br[2])e.br=[x,y,s];if(t>e.tr[2])e.tr=[x,y,t];if(t<e.bl[2])e.bl=[x,y,t];
   if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}
   if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}
   if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}
   if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}
  }
  out.push({n:n,tl:e.tl,tr:e.tr,br:e.br,bl:e.bl,cx:sx/n,cy:sy/n,tepi:tp});
 }
 out.sort(function(a,b){return b.n-a.n});
 return out.slice(0,6);
}
function pdKomponen(m,w,h){var l=pdKomponenSemua(m,w,h);return l.length?l[0]:null}
/* pembukaan morfologi (erosi lalu dilasi, jendela persegi radius r): memutus jembatan tipis antara kertas dan benda terang di dekatnya */
function pdBuka(m,w,h,r){
 var N=w*h,a=new Uint8Array(N),b=new Uint8Array(N),o=new Uint8Array(N),x,y,k,v;
 function geser(src,dst,hor,min){
  var i,j,lim=hor?w:h,len=hor?h:w,nv;
  for(j=0;j<len;j++)for(i=0;i<lim;i++){
   v=min?1:0;
   for(k=-r;k<=r;k++){
    nv=i+k;
    if(nv<0||nv>=lim){if(min){v=0;break}else continue}
    if(src[hor?j*w+nv:nv*w+j]){if(!min){v=1;break}}else if(min){v=0;break}
   }
   dst[hor?j*w+i:i*w+j]=v;
  }
 }
 geser(m,a,true,true);geser(a,b,false,true);geser(b,a,true,false);geser(a,o,false,false);
 return o;
}
function pdLuas(p){var a=0,i,j;for(i=0;i<p.length;i++){j=(i+1)%p.length;a+=p[i].x*p[j].y-p[j].x*p[i].y}return Math.abs(a)/2}
function pdKonveks(p){
 var s=0,i,a,b,c,z;
 for(i=0;i<p.length;i++){a=p[i];b=p[(i+1)%p.length];c=p[(i+2)%p.length];z=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
  if(Math.abs(z)<1e-9)return false;if(!s)s=z>0?1:-1;else if((z>0?1:-1)!==s)return false}
 return true;
}
var PD_PENUH=[{x:.04,y:.04},{x:.96,y:.04},{x:.96,y:.96},{x:.04,y:.96}];
/* Deteksi kertas: pisahkan terang/gelap dengan Otsu (dua kemungkinan: kertas lebih terang atau lebih gelap dari alas),
   lalu buka topeng (memutus benda terang yang menempel, mis. kotak plastik) dan nilai beberapa komponen terbesar:
   persegi panjang (luas komponen dibanding luas segi empatnya), letak dekat tengah, rasio sisi mendekati kertas (A4/F4),
   dan tidak menempel tepi foto. Titik ekstrem komponen terbaik jadi sudut. Hasil {ok, c:[TL,TR,BR,BL] (0..1)};
   bila tak yakin ok=false dan c = hampir seluruh foto. */
/* tepi kuat (selisih luma antar tetangga) dipakai memotong topeng: benda terang yang menempel pada kertas biasanya
   terpisah oleh tepi tegas, sedangkan bayangan pada kertas berubah halus */
function pdTepi(y,w,h,ambang){
 var e=new Uint8Array(w*h),x,yy,i,gx,gy;
 for(yy=1;yy<h-1;yy++)for(x=1;x<w-1;x++){i=yy*w+x;gx=y[i+1]-y[i-1];gy=y[i+w]-y[i-w];if(gx<0)gx=-gx;if(gy<0)gy=-gy;if(gx>ambang||gy>ambang)e[i]=1}
 return e;
}
/* komponen dari topeng yang sudah dipotong; label lalu diperluas d piksel ke topeng asli (tanpa menyatukan komponen)
   supaya sudutnya kembali ke tepi kertas yang sebenarnya */
function pdKomponenPotong(m,cut,w,h,d){
 var N=w*h,lab=new Int32Array(N),st=new Int32Array(N),id=0,i,sp,p,x,y,pass,nl,tmp,out,n,s,t,e,sx,sy,tp,res={},c,ids;
 for(i=0;i<N;i++){
  if(!cut[i]||lab[i])continue;
  id++;sp=0;st[sp++]=i;lab[i]=id;
  while(sp){p=st[--sp];x=p%w;y=(p-x)/w;
   if(x>0&&cut[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}
   if(x<w-1&&cut[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}
   if(y>0&&cut[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}
   if(y<h-1&&cut[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}}
 }
 for(pass=0;pass<d;pass++){
  nl=new Int32Array(lab);
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(lab[i]||!m[i])continue;
   if(x>0&&lab[i-1])nl[i]=lab[i-1];else if(x<w-1&&lab[i+1])nl[i]=lab[i+1];else if(y>0&&lab[i-w])nl[i]=lab[i-w];else if(y<h-1&&lab[i+w])nl[i]=lab[i+w]}
  lab=nl;
 }
 for(i=0;i<N;i++){id=lab[i];if(!id)continue;x=i%w;y=(i-x)/w;s=x+y;t=x-y;
  c=res[id];if(!c){c=res[id]={n:0,sx:0,sy:0,tepi:0,tl:[0,0,1e9],br:[0,0,-1e9],tr:[0,0,-1e9],bl:[0,0,1e9]}}
  c.n++;c.sx+=x;c.sy+=y;if(x===0||y===0||x===w-1||y===h-1)c.tepi++;
  if(s<c.tl[2])c.tl=[x,y,s];if(s>c.br[2])c.br=[x,y,s];if(t>c.tr[2])c.tr=[x,y,t];if(t<c.bl[2])c.bl=[x,y,t]}
 out=[];for(ids in res){c=res[ids];c.cx=c.sx/c.n;c.cy=c.sy/c.n;out.push(c)}
 out.sort(function(a,b){return b.n-a.n});
 return out.slice(0,6);
}
/* seberapa banyak titik di sisi segi empat yang punya tepi gambar di dekatnya (0..1); sisi yang menempel tepi foto dianggap selaras.
   Gabungan kertas + benda lain punya sisi yang memotong isi gambar, jadi nilainya rendah. */
function pdSelaras(q,e,w,h){
 var j,s,t,a,b,x,y,dx,dy,ok=0,tot=0,xx,yy,ada,R=24;
 for(j=0;j<4;j++){a=q[j];b=q[(j+1)%4];
  for(s=0;s<R;s++){t=(s+.5)/R;x=Math.round(a.x+(b.x-a.x)*t);y=Math.round(a.y+(b.y-a.y)*t);tot++;
   if(x<=1||y<=1||x>=w-2||y>=h-2){ok++;continue}
   ada=false;for(dy=-2;dy<=2&&!ada;dy++)for(dx=-2;dx<=2;dx++){xx=x+dx;yy=y+dy;if(xx>=0&&yy>=0&&xx<w&&yy<h&&e[yy*w+xx]){ada=true;break}}
   if(ada)ok++}}
 return ok/tot;
}
function pdNilai(c,w,h,e){
 var N=w*h,diag=Math.hypot(w,h),q=[{x:c.tl[0],y:c.tl[1]},{x:c.tr[0],y:c.tr[1]},{x:c.br[0],y:c.br[1]},{x:c.bl[0],y:c.bl[1]}],
  a=pdLuas(q),fr=a/N,rc,mn=1e9,j,b,s1,s2,rasio,asp,pus,keluar,sk,al;
 if(fr<.1||fr>.97)return null;
 rc=c.n/Math.max(1,a);if(rc<.72)return null;
 if(!pdKonveks(q))return null;
 for(j=0;j<4;j++){b=q[(j+1)%4];mn=Math.min(mn,Math.hypot(b.x-q[j].x,b.y-q[j].y))}
 if(mn<.08*diag)return null;
 s1=(Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)+Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y))/2;
 s2=(Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y)+Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y))/2;
 rasio=Math.max(s1,s2)/Math.max(1,Math.min(s1,s2));
 asp=Math.max(.35,Math.exp(-Math.pow((rasio-1.45)/.55,2)));
 pus=1-.7*Math.min(1,Math.hypot(c.cx-w/2,c.cy-h/2)/(.5*diag));
 keluar=c.tepi/(2*(w+h));
 al=pdSelaras(q,e,w,h);
 sk=Math.pow(Math.min(1,rc),2)*Math.sqrt(fr)*asp*pus*(keluar>.12?.6:1)*Math.max(.1,Math.pow(al,3));
 return {sk:sk,q:q};
}
/* ringan=true: dipakai garis hijau langsung di kamera (lebih sedikit ambang dan bukaan, supaya HP lama tidak tersendat) */
function pdDeteksi(im,ringan){
 var k=Math.min(1,200/Math.max(im.width,im.height)),w=Math.max(8,Math.round(im.width*k)),h=Math.max(8,Math.round(im.height*k)),
  sm=pdKecilkan(im,w,h),y=pdLuma(sm),t0=pdOtsu(y),N=w*h,best=null,pol,m,i,ri,rad,cs,ci,v,radii=ringan?[0,4]:[0,2,4],tp=pdTepi(y,w,h,10),te=pdTepi(y,w,h,7),cut,ti,ts,tt;
 function coba(list){for(var j=0;j<list.length;j++){v=pdNilai(list[j],w,h,te);if(v&&(!best||v.sk>best.sk*1.02))best=v}}
 for(pol=0;pol<2;pol++){
  /* satu ambang Otsu bisa menggeser sisi kertas yang terkena bayangan bila ada benda sangat terang di foto: coba beberapa ambang */
  ts=pol?[t0,Math.min(235,t0*1.15),Math.min(240,t0*1.3)]:[t0,t0*.82,t0*.66];
  if(ringan)ts=ts.slice(0,2);
  for(ti=0;ti<ts.length;ti++){
   tt=ts[ti];m=new Uint8Array(N);for(i=0;i<N;i++)m[i]=pol?(y[i]<=tt?1:0):(y[i]>tt?1:0);
   for(ri=0;ri<radii.length;ri++){rad=radii[ri];coba(pdKomponenSemua(rad?pdBuka(m,w,h,rad):m,w,h))}
   cut=new Uint8Array(N);for(i=0;i<N;i++)cut[i]=(m[i]&&!tp[i])?1:0;
   coba(pdKomponenPotong(m,cut,w,h,2));
  }
 }
 if(!best)return {ok:false,c:PD_PENUH.map(function(p){return {x:p.x,y:p.y}})};
 return {ok:true,c:best.q.map(function(p){return {x:Math.max(0,Math.min(1,(p.x+.5)/w)),y:Math.max(0,Math.min(1,(p.y+.5)/h))}})};
}
function pdPx(c,w,h){return c.map(function(p){return {x:p.x*w,y:p.y*h}})}
/* sudut sah: cembung, tiap sisi minimal 6% diagonal foto */
function pdKuadSah(p,w,h){
 var dg=Math.hypot(w,h),i,b;if(!pdKonveks(p))return false;
 for(i=0;i<4;i++){b=p[(i+1)%4];if(Math.hypot(b.x-p[i].x,b.y-p[i].y)<.06*dg)return false}
 return true;
}
/* homografi dari titik tujuan d ke titik sumber s (eliminasi Gauss 8x8); null bila singular */
function pdHomografi(s,d){
 var A=[],b=[],i,j,k,n=8,mx,f,t,h=[];
 for(i=0;i<4;i++){
  A.push([d[i].x,d[i].y,1,0,0,0,-s[i].x*d[i].x,-s[i].x*d[i].y]);b.push(s[i].x);
  A.push([0,0,0,d[i].x,d[i].y,1,-s[i].y*d[i].x,-s[i].y*d[i].y]);b.push(s[i].y);
 }
 for(i=0;i<n;i++){
  mx=i;for(k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[mx][i]))mx=k;
  if(Math.abs(A[mx][i])<1e-10)return null;
  t=A[i];A[i]=A[mx];A[mx]=t;t=b[i];b[i]=b[mx];b[mx]=t;
  for(k=i+1;k<n;k++){f=A[k][i]/A[i][i];for(j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}
 }
 h[8]=1;
 for(i=n-1;i>=0;i--){t=b[i];for(j=i+1;j<n;j++)t-=A[i][j]*h[j];h[i]=t/A[i][i]}
 return h;
}
/* ukuran hasil dari panjang sisi; hampir A4 atau F4 dibulatkan ke rasio bakunya (perspektif membuat sisi tampak berbeda) */
function pdUkuran(p,maks){
 var w=(Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)+Math.hypot(p[2].x-p[3].x,p[2].y-p[3].y))/2,
  h=(Math.hypot(p[3].x-p[0].x,p[3].y-p[0].y)+Math.hypot(p[2].x-p[1].x,p[2].y-p[1].y))/2,r,B=[1.4142,1.5714],i,pot=w>h;
 if(pot){var t=w;w=h;h=t}                      /* h = sisi panjang */
 r=h/w;for(i=0;i<2;i++)if(Math.abs(r/B[i]-1)<.035){h=w*B[i];break}
 if(pot){var t2=w;w=h;h=t2}
 var s=Math.min(1,maks/Math.max(w,h));
 return {w:Math.max(40,Math.round(w*s)),h:Math.max(40,Math.round(h*s))};
}
/* luruskan kuadrilateral p (piksel, urutan TL,TR,BR,BL) menjadi gambar ow x oh; kembali null bila sudut tidak sah */
function pdWarp(im,p,ow,oh){
 var H=pdHomografi(p,[{x:0,y:0},{x:ow-1,y:0},{x:ow-1,y:oh-1},{x:0,y:oh-1}]);
 if(!H)return null;
 var w=im.width,h=im.height,s=im.data,o=pdImg(ow,oh),d=o.data,x,y,dn,sx,sy,x0,y0,dx,dy,i,a,b,c,e,j;
 for(y=0;y<oh;y++)for(x=0;x<ow;x++){
  dn=H[6]*x+H[7]*y+1;sx=(H[0]*x+H[1]*y+H[2])/dn;sy=(H[3]*x+H[4]*y+H[5])/dn;
  if(sx<0)sx=0;else if(sx>w-1.001)sx=w-1.001;if(sy<0)sy=0;else if(sy>h-1.001)sy=h-1.001;
  x0=sx|0;y0=sy|0;dx=sx-x0;dy=sy-y0;i=(y0*w+x0)*4;a=(1-dx)*(1-dy);b=dx*(1-dy);c=(1-dx)*dy;e=dx*dy;j=(y*ow+x)*4;
  d[j]=s[i]*a+s[i+4]*b+s[i+w*4]*c+s[i+w*4+4]*e;
  d[j+1]=s[i+1]*a+s[i+5]*b+s[i+w*4+1]*c+s[i+w*4+5]*e;
  d[j+2]=s[i+2]*a+s[i+6]*b+s[i+w*4+2]*c+s[i+w*4+6]*e;
  d[j+3]=255;
 }
 return o;
}
/* peta latar (warna kertas per wilayah): terangkan dulu (maks) supaya goresan tinta hilang, lalu haluskan */
function pdMaks(a,w,h,r){
 var t=new Float32Array(a.length),o=new Float32Array(a.length),x,y,k,m,v,p;
 for(y=0;y<h;y++)for(x=0;x<w;x++){m=-1;for(k=-r;k<=r;k++){p=x+k;if(p<0)p=0;else if(p>=w)p=w-1;v=a[y*w+p];if(v>m)m=v}t[y*w+x]=m}
 for(y=0;y<h;y++)for(x=0;x<w;x++){m=-1;for(k=-r;k<=r;k++){p=y+k;if(p<0)p=0;else if(p>=h)p=h-1;v=t[p*w+x];if(v>m)m=v}o[y*w+x]=m}
 return o;
}
function pdBlur(a,w,h,r){
 var t=new Float32Array(a.length),o=new Float32Array(a.length),x,y,k,s,p,n=2*r+1;
 for(y=0;y<h;y++)for(x=0;x<w;x++){s=0;for(k=-r;k<=r;k++){p=x+k;if(p<0)p=0;else if(p>=w)p=w-1;s+=a[y*w+p]}t[y*w+x]=s/n}
 for(y=0;y<h;y++)for(x=0;x<w;x++){s=0;for(k=-r;k<=r;k++){p=y+k;if(p<0)p=0;else if(p>=h)p=h-1;s+=t[p*w+x]}o[y*w+x]=s/n}
 return o;
}
function pdPeta(im){
 var gw=Math.max(16,Math.min(320,Math.round(im.width/8))),gh=Math.max(16,Math.round(gw*im.height/im.width)),sm=pdKecilkan(im,gw,gh),
  L=new Float32Array(gw*gh),i,r=Math.max(2,Math.round(gw*.045));
 for(i=0;i<gw*gh;i++)L[i]=sm.data[i*4]*.299+sm.data[i*4+1]*.587+sm.data[i*4+2]*.114;
 return {g:pdBlur(pdMaks(L,gw,gh,r),gw,gh,r),gw:gw,gh:gh};
}
/* filter: 'dok' (warna dipertahankan, bayangan dan warna kertas dihapus), 'abu', 'bw' (hitam putih), 'warna' (hanya kecerahan dan kontras).
   kec dan kon -50..50. Mengembalikan gambar baru. */
function pdFilter(im,mode,kec,kon){
 kec=+kec||0;kon=+kon||0;
 var w=im.width,h=im.height,s=im.data,o=pdImg(w,h),d=o.data,x,y,i,r,g,b,sc,B,cf=(259*(kon+255))/(255*(259-kon)),kb=kec*1.5,
  thr=170-kec,P=null,X0,X1,FX,y0,y1,fy,fx,gy,gx,G,gw,L;
 var bc=function(v){v=cf*(v-128)+128+kb;return v<0?0:v>255?255:v};
 if(mode==='warna'||!mode){
  for(i=0;i<w*h*4;i+=4){d[i]=bc(s[i]);d[i+1]=bc(s[i+1]);d[i+2]=bc(s[i+2]);d[i+3]=255}
  return o;
 }
 P=pdPeta(im);G=P.g;gw=P.gw;
 X0=new Int32Array(w);X1=new Int32Array(w);FX=new Float32Array(w);
 for(x=0;x<w;x++){gx=(x+.5)*gw/w-.5;if(gx<0)gx=0;if(gx>gw-1)gx=gw-1;X0[x]=gx|0;X1[x]=Math.min(gw-1,X0[x]+1);FX[x]=gx-X0[x]}
 for(y=0;y<h;y++){
  gy=(y+.5)*P.gh/h-.5;if(gy<0)gy=0;if(gy>P.gh-1)gy=P.gh-1;y0=gy|0;y1=Math.min(P.gh-1,y0+1);fy=gy-y0;
  for(x=0;x<w;x++){
   fx=FX[x];B=(G[y0*gw+X0[x]]*(1-fx)+G[y0*gw+X1[x]]*fx)*(1-fy)+(G[y1*gw+X0[x]]*(1-fx)+G[y1*gw+X1[x]]*fx)*fy;
   sc=255/(B<50?50:B);i=(y*w+x)*4;
   r=s[i]*sc;g=s[i+1]*sc;b=s[i+2]*sc;if(r>255)r=255;if(g>255)g=255;if(b>255)b=255;
   if(mode==='bw'){L=.299*r+.587*g+.114*b;r=g=b=L<thr?0:255}
   else{
    r=(r-25)*1.186;g=(g-25)*1.186;b=(b-25)*1.186;          /* titik hitam 25, titik putih 240 */
    r=bc(r);g=bc(g);b=bc(b);
    if(mode==='abu'){L=.299*r+.587*g+.114*b;r=g=b=L}
    if(r>232&&g>232&&b>232){r=g=b=255}                      /* sisa warna kertas jadi putih bersih */
   }
   d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;
  }
 }
 return o;
}

/* ================= 2. PEMBANTU BERBASIS CANVAS ================= */
function pdCanvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function pdBacaGambar(c){return c.getContext('2d').getImageData(0,0,c.width,c.height)}
function pdTulis(c,im){c.getContext('2d').putImageData(new ImageData(im.data,im.width,im.height),0,0)}
/* muat Blob/File/dataURL menjadi canvas (sisi terpanjang <= PD_SRC); orientasi EXIF diikuti */
function pdMuat(src){
 return new Promise(function(res){
  var fin=function(img,w,h,url){
   try{
    var k=Math.min(1,PD_SRC/Math.max(w,h)),c=pdCanvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))),g=c.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);
    if(url)URL.revokeObjectURL(url);res(c);
   }catch(e){if(url)URL.revokeObjectURL(url);res(null)}
  };
  var lewat=function(){
   var url=typeof src==='string'?src:URL.createObjectURL(src),img=new Image();
   img.onload=function(){fin(img,img.naturalWidth||img.width,img.naturalHeight||img.height,typeof src==='string'?null:url)};
   img.onerror=function(){if(typeof src!=='string')URL.revokeObjectURL(url);res(null)};
   img.src=url;
  };
  if(typeof src!=='string'&&typeof createImageBitmap==='function'){
   createImageBitmap(src,{imageOrientation:'from-image'}).then(function(bm){fin(bm,bm.width,bm.height,null);if(bm.close)bm.close()},lewat);
  }else lewat();
 });
}
function pdDeteksiCanvas(c){
 var k=Math.min(1,240/Math.max(c.width,c.height)),t=pdCanvas(Math.max(8,Math.round(c.width*k)),Math.max(8,Math.round(c.height*k)));
 t.getContext('2d').drawImage(c,0,0,t.width,t.height);return pdDeteksi(pdBacaGambar(t));
}
/* render akhir satu halaman: potong perspektif, filter, putar. rot 0/90/180/270 */
function pdHasil(src,cor,f,kec,kon,rot){
 var w=src.width,h=src.height,pts=pdPx(cor,w,h);
 if(!pdKuadSah(pts,w,h))pts=pdPx(PD_PENUH,w,h);
 var u=pdUkuran(pts,PD_OUT),wr=pdWarp(pdBacaGambar(src),pts,u.w,u.h);
 if(!wr)return null;
 return pdPutar(wr,pdFilter(wr,f,kec,kon),rot);
}
function pdPutar(wr,fl,rot){
 var r=((rot||0)%360+360)%360,sw=r===90||r===270,t=pdCanvas(fl.width,fl.height),c=pdCanvas(sw?fl.height:fl.width,sw?fl.width:fl.height),g;
 pdTulis(t,fl);g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.rotate(r*Math.PI/180);g.drawImage(t,-fl.width/2,-fl.height/2);
 return c;
}
/* JPEG data URL <= maks karakter: turunkan mutu, lalu ukuran, sampai muat */
function pdKodekan(c,maks){
 var side=Math.max(c.width,c.height),i,q,k,t,u,g;
 for(i=0;i<9;i++){
  k=Math.min(1,side/Math.max(c.width,c.height));
  if(k<1){t=pdCanvas(Math.max(1,Math.round(c.width*k)),Math.max(1,Math.round(c.height*k)));g=t.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,t.width,t.height);g.imageSmoothingQuality='high';g.drawImage(c,0,0,t.width,t.height)}else t=c;
  for(q=.82;q>=.44;q-=.09){u=t.toDataURL('image/jpeg',q);if(u.length<=maks)return {d:u,w:t.width,h:t.height}}
  side=Math.round(side*.85);
 }
 return null;
}
function pdPustaka(){
 var ok=function(){return !!(window.jspdf&&window.jspdf.jsPDF)};
 if(ok())return Promise.resolve(true);
 if(window.Pustaka&&Pustaka.muat)return Pustaka.muat().then(ok,function(){return false});
 return Promise.resolve(false);
}
/* susun PDF dari halaman [{d,w,h}]; ukuran 'a4' (halaman dimuat utuh, landscape bila lebar) atau 'asli' (lebar 210 mm, tinggi mengikuti foto) */
function pdSusun(ps,ukuran,judul){
 var J=window.jspdf.jsPDF,doc=null;
 ps.forEach(function(p){
  var pw,ph,x=0,y=0,w,h,r,fmt,ori;
  if(ukuran==='asli'){pw=210;ph=Math.min(1500,Math.max(30,Math.round(210*p.h/p.w*10)/10));w=pw;h=ph;fmt=[pw,ph];ori=pw>ph?'l':'p'}
  else{var land=p.w>p.h;pw=land?297:210;ph=land?210:297;r=Math.min(pw/p.w,ph/p.h);w=p.w*r;h=p.h*r;x=(pw-w)/2;y=(ph-h)/2;fmt='a4';ori=land?'l':'p'}
  if(!doc)doc=new J({unit:'mm',format:fmt,orientation:ori});else doc.addPage(fmt,ori);
  doc.addImage(p.d,'JPEG',x,y,w,h,undefined,'FAST');
 });
 try{doc.setProperties({title:judul||'Dokumen pindai',subject:'Dokumen hasil pindai',creator:'KBM Praktik TBSM'})}catch(e){}
 return doc.output('datauristring').replace(/^data:application\/pdf;[^,]*base64,/,'data:application/pdf;base64,');
}
function pdKecilHal(p,k){
 return pdMuat(p.d).then(function(c){
  if(!c)return p;
  var t=pdCanvas(Math.max(1,Math.round(p.w*k)),Math.max(1,Math.round(p.h*k))),g=t.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,t.width,t.height);g.imageSmoothingQuality='high';g.drawImage(c,0,0,t.width,t.height);
  return {d:t.toDataURL('image/jpeg',.62),w:t.width,h:t.height};
 });
}
/* PDF dengan batas ukuran: bila melewati batas, halaman dikecilkan bertahap (maks 4 kali); null bila tetap terlalu besar */
function pdBuat(pages,ukuran,batas,judul){
 var d,n=0;
 try{d=pdSusun(pages,ukuran,judul)}catch(e){return Promise.reject(e)}
 if(d.length<=batas)return Promise.resolve(d);
 function ulang(){
  if(n>=4)return Promise.resolve(null);
  n++;
  return Promise.all(pages.map(function(p){return pdKecilHal(p,Math.pow(.8,n))})).then(function(ps){
   var d2=pdSusun(ps,ukuran,judul);return d2.length<=batas?d2:ulang();
  });
 }
 return ulang();
}

/* ================= 3. ANTARMUKA ================= */
var PD_IK={x:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 bolt:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>',
 gal:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>'};
function pkScan(opt){
 opt=opt||{};
 var jdl=opt.judul||'Pindai surat perjanjian',batas=opt.batas||PD_BATAS;
 var pages=[],sel=-1,stream=null,busy=false,torch=false,cepat=false,ukuran='a4',modeDef='dok',antre=[],ed=null,timer=0,rafEd=0,tc=null,
  ov=document.createElement('div');
 ov.className='pk-sc';ov.setAttribute('role','dialog');ov.setAttribute('aria-label',jdl);
 var chips=PD_FILTER.map(function(f){return '<button type="button" data-sc-f="'+f[0]+'" aria-pressed="false">'+f[1]+'</button>'}).join('');
 ov.innerHTML=
  '<div class="pk-sc-cam" data-sc="cam">'+
   '<div class="pk-sc-top"><button type="button" class="pk-sc-ic" data-sc="x" aria-label="Tutup">'+PD_IK.x+'</button><div class="pk-sc-jd"><b>'+esc(jdl)+'</b><span data-sc="cnt"></span></div><button type="button" class="pk-sc-ic" data-sc="torch" aria-label="Lampu kamera" aria-pressed="false" hidden>'+PD_IK.bolt+'</button></div>'+
   '<div class="pk-sc-view"><video playsinline muted autoplay data-sc="vid"></video><canvas class="pk-sc-gar" data-sc="gar" aria-hidden="true"></canvas><div class="pk-sc-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="pk-sc-hint" data-sc="hint" role="status">Menyalakan kamera…</div><div class="pk-sc-off" data-sc="off" hidden></div></div>'+
   '<div class="pk-sc-pgbar" data-sc="pgbar" hidden><button type="button" data-sc-a="pedit">Edit</button><button type="button" data-sc-a="pkiri" aria-label="Geser ke kiri">◀</button><button type="button" data-sc-a="pkanan" aria-label="Geser ke kanan">▶</button><button type="button" data-sc-a="phapus" class="pk-sc-bahaya">Hapus</button></div>'+
   '<div class="pk-sc-strip" data-sc="strip"></div>'+
   '<div class="pk-sc-bar"><button type="button" class="pk-sc-sd" data-sc="gal">'+PD_IK.gal+'<span>Galeri</span></button><button type="button" class="pk-sc-shut" data-sc="shot" aria-label="Ambil foto halaman" disabled><i></i></button>'+
   '<div class="pk-sc-mode" role="group" aria-label="Cara memproses foto"><button type="button" data-sc="tinjau" aria-pressed="true">Tinjau</button><button type="button" data-sc="cepat" aria-pressed="false">Cepat</button></div></div>'+
   '<div class="pk-sc-opsi"><label>Ukuran PDF <select data-sc="ukuran"><option value="a4">A4</option><option value="asli">Sesuai halaman</option></select></label></div>'+
   '<div class="pk-sc-act"><button type="button" class="btn" data-sc="batal">Batal</button><button type="button" class="btn primary" data-sc="pdf" disabled>Buat PDF</button></div>'+
  '</div>'+
  '<div class="pk-sc-ed" data-sc="ed" hidden>'+
   '<div class="pk-sc-top"><button type="button" class="pk-sc-ic" data-sc="edx" aria-label="Batal edit">'+PD_IK.x+'</button><div class="pk-sc-jd"><b data-sc="edjd">Atur halaman</b><span data-sc="edsub"></span></div></div>'+
   '<div class="pk-sc-tabs" role="tablist"><button type="button" data-sc-tab="potong" aria-pressed="true">Potong</button><button type="button" data-sc-tab="filter" aria-pressed="false">Filter</button></div>'+
   '<div class="pk-sc-stage"><canvas data-sc="cv"></canvas></div>'+
   '<div class="pk-sc-tools" data-sc="tools"></div>'+
   '<div class="pk-sc-act"><button type="button" class="btn" data-sc="edbatal">Batal</button><button type="button" class="btn primary" data-sc="edok">Simpan halaman</button></div>'+
  '</div>'+
  '<input type="file" accept="image/*" capture="environment" data-sc="fk" hidden><input type="file" accept="image/*" multiple data-sc="fg" hidden>';
 document.body.appendChild(ov);
 var $=function(k){return ov.querySelector('[data-sc="'+k+'"]')},vid=$('vid'),
  hint=function(t){$('hint').textContent=t},
  henti=function(){if(timer){clearTimeout(timer);timer=0}if(stream){stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}});stream=null}},
  tutup=function(){henti();if(document.removeEventListener)document.removeEventListener('keydown',onKey);ov.remove()},
  tampil=function(v){$('cam').hidden=v!=='cam';$('ed').hidden=v!=='ed'},
  paint=function(){
   $('cnt').textContent=pages.length?pages.length+' dari '+PK_SCAN_HAL+' halaman':'Belum ada halaman';
   $('strip').innerHTML=pages.length?pages.map(function(p,i){return '<button type="button" class="pk-sc-th" data-sc-pg="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="Halaman '+(i+1)+'"><img src="'+esc(p.d)+'" alt=""><b>'+(i+1)+'</b></button>'}).join(''):'<span class="pk-sc-kosong">Halaman yang sudah difoto tampil di sini.</span>';
   var st=$('strip');if(st.scrollTo&&sel<0)st.scrollTo({left:st.scrollWidth});
   $('pgbar').hidden=sel<0||sel>=pages.length;
   $('pdf').disabled=!pages.length||busy;$('pdf').textContent=pages.length?'Buat PDF ('+pages.length+' hal.)':'Buat PDF';
   $('shot').disabled=!stream||busy||!!ed||pages.length+antre.length>=PK_SCAN_HAL;
  },
  minta=function(){
   if(!pages.length&&!ed&&!antre.length){tutup();return}
   var t='Tutup pemindai?\nHalaman yang belum dibuat PDF-nya akan hilang.';
   (typeof uiConfirm==='function'?uiConfirm(t,{ok:'Tutup'}):Promise.resolve(true)).then(function(ok){if(ok)tutup()});
  },
  onKey=function(e){if(e&&e.key==='Escape'){if(ed)batalEd();else minta()}},
  mati=function(msg){
   henti();vid.hidden=true;$('gar').hidden=true;var o=$('off');o.hidden=false;
   o.innerHTML='<div class="pk-sc-offt">'+esc(msg)+'</div><button type="button" class="btn primary" data-sc="fkbtn">Buka kamera perangkat</button><button type="button" class="btn" data-sc="galbtn">Pilih dari galeri</button>';
   $('fkbtn').addEventListener('click',function(){$('fk').click()});$('galbtn').addEventListener('click',function(){$('fg').click()});
   hint('Kamera langsung tidak aktif');paint();
  };

 /* ---- kamera langsung: garis deteksi tepi kertas ---- */
 function gambarGaris(r){
  var g=$('gar'),v=g.parentNode,ew=v.clientWidth,eh=v.clientHeight,w=vid.videoWidth,h=vid.videoHeight;
  if(!ew||!eh)return;
  if(g.width!==ew)g.width=ew;if(g.height!==eh)g.height=eh;
  var x=g.getContext('2d'),s=Math.max(ew/w,eh/h),ox=(ew-w*s)/2,oy=(eh-h*s)/2;
  x.clearRect(0,0,ew,eh);
  if(!r||!r.ok)return;
  x.beginPath();r.c.forEach(function(p,i){var px=ox+p.x*w*s,py=oy+p.y*h*s;if(i)x.lineTo(px,py);else x.moveTo(px,py)});x.closePath();
  x.fillStyle='rgba(80,220,140,.16)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(80,220,140,.95)';x.stroke();
 }
 function pantau(){
  timer=0;
  if(!document.body.contains(ov)||!stream)return;
  if(!ed&&!busy&&vid.videoWidth&&!vid.paused){
   try{
    var w=vid.videoWidth,h=vid.videoHeight,k=Math.min(1,240/Math.max(w,h));
    if(!tc)tc=pdCanvas(1,1);tc.width=Math.max(8,Math.round(w*k));tc.height=Math.max(8,Math.round(h*k));
    tc.getContext('2d').drawImage(vid,0,0,tc.width,tc.height);
    var r=pdDeteksi(pdBacaGambar(tc),true);gambarGaris(r);hint(r.ok?'Dokumen terdeteksi. Ketuk tombol bulat.':'Mundurkan kamera sampai keempat tepi kertas terlihat');
   }catch(e){}
  }
  timer=setTimeout(pantau,450);
 }
 function mulai(){
  var md=navigator.mediaDevices;
  if(!(md&&md.getUserMedia)||window.isSecureContext===false)return mati('Kamera langsung butuh sambungan aman (https) dan peramban yang mendukung.');
  md.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1440}},audio:false}).then(function(s){
   if(!document.body.contains(ov)){s.getTracks().forEach(function(t){t.stop()});return}
   stream=s;vid.srcObject=s;var pl=vid.play();if(pl&&pl.catch)pl.catch(function(){});
   hint('Sejajarkan halaman di dalam bingkai');paint();
   var tr=s.getVideoTracks()[0],cap=(tr&&tr.getCapabilities&&tr.getCapabilities())||{};
   if(cap.torch)$('torch').hidden=false;
   try{if(cap.focusMode&&cap.focusMode.indexOf('continuous')>-1)tr.applyConstraints({advanced:[{focusMode:'continuous'}]})}catch(e){}
   timer=setTimeout(pantau,700);
  }).catch(function(e){
   var n=String((e&&e.name)||'')+' '+String((e&&e.message)||'');
   mati(/NotAllowed|Permission|Denied/i.test(n)?'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan peramban, atau pakai kamera perangkat.':/NotFound|DevicesNotFound|Overconstrained/i.test(n)?'Kamera tidak ditemukan di perangkat ini.':'Kamera tidak bisa dibuka (mungkin sedang dipakai aplikasi lain).');
  });
 }

 /* ---- antrean foto -> (edit) -> halaman ---- */
 function masuk(files){
  antre=antre.concat(Array.prototype.slice.call(files||[]));
  if(antre.length+pages.length>PK_SCAN_HAL){antre=antre.slice(0,Math.max(0,PK_SCAN_HAL-pages.length));toast('Maksimal '+PK_SCAN_HAL+' halaman.')}
  if(!ed&&!busy)lanjut();else paint();
 }
 function kembali(){ed=null;tampil('cam');hint(stream?'Sejajarkan halaman di dalam bingkai':'Kamera langsung tidak aktif');paint()}
 function lanjut(){
  if(!antre.length||pages.length>=PK_SCAN_HAL){antre=[];kembali();return}
  var f=antre.shift();busy=true;hint('Memproses foto…');paint();
  pdMuat(f).then(function(c){
   busy=false;
   if(!c){toast('Foto gagal diproses.');return lanjut()}
   var r=pdDeteksiCanvas(c);
   if(cepat)simpanOto(c,r.c).then(lanjut);else bukaEd(c,r.c,null,null);
  });
 }
 function srcUrl(c){return c.toDataURL('image/jpeg',.86)}
 function halaman(src,srcU,cor,f,kec,kon,rot){
  var c=pdHasil(src,cor,f,kec,kon,rot),k=c&&pdKodekan(c,PK_SCAN_MAX);
  if(!k)return null;
  return {src:srcU||srcUrl(src),c:cor.map(function(p){return {x:p.x,y:p.y}}),f:f,kec:kec,kon:kon,rot:rot,d:k.d,w:k.w,h:k.h};
 }
 function simpanOto(c,cor){
  return new Promise(function(res){
   busy=true;hint('Menyimpan halaman…');paint();
   setTimeout(function(){
    var p=halaman(c,null,cor,modeDef,0,0,0);busy=false;
    if(p){pages.push(p);sel=-1}else toast('Halaman terlalu rumit dikompres. Coba mode Tinjau lalu filter Hitam putih.');
    paint();res();
   },20);
  });
 }

 /* ---- layar edit: Potong dan Filter ---- */
 function bukaEd(src,cor,idx,p){
  ed={src:src,srcU:p?p.src:null,c:cor.map(function(q){return {x:q.x,y:q.y}}),f:p?p.f:modeDef,kec:p?p.kec:0,kon:p?p.kon:0,rot:p?p.rot:0,idx:idx,tab:'potong',act:-1,wp:null,ps:null};
  var sisa=antre.length;
  $('edjd').textContent=idx!=null?'Edit halaman '+(idx+1):'Halaman '+(pages.length+1);
  $('edsub').textContent=sisa?('Masih ada '+sisa+' foto lagi'):'';
  tampil('ed');pasangTab('potong');paint();
 }
 function bacaTab(t){
  ed.tab=t;Array.prototype.forEach.call(ov.querySelectorAll('[data-sc-tab]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-sc-tab')===t))});
 }
 function pasangTab(t){
  if(!ed)return;
  if(t==='filter'){
   if(!siapPrev()){toast('Titik sudut tidak membentuk segi empat. Atur ulang di tab Potong.');t='potong'}
  }
  bacaTab(t);
  $('tools').innerHTML=t==='potong'?
   '<div class="pk-sc-trow"><button type="button" class="btn small" data-sc-a="oto">Deteksi otomatis</button><button type="button" class="btn small" data-sc-a="penuh">Seluruh foto</button></div><div class="pk-sc-cat">Seret titik putih ke sudut kertas. Kaca pembesar muncul saat menggeser.</div>':
   '<div class="pk-sc-chips" role="group" aria-label="Filter">'+chips+'</div>'+
   '<label class="pk-sc-sl"><span>Kecerahan</span><input type="range" min="-50" max="50" step="1" value="'+ed.kec+'" data-sc="kec"></label>'+
   '<label class="pk-sc-sl"><span>Kontras</span><input type="range" min="-50" max="50" step="1" value="'+ed.kon+'" data-sc="kon"></label>'+
   '<div class="pk-sc-trow"><button type="button" class="btn small" data-sc-a="rot">Putar 90°</button><button type="button" class="btn small" data-sc-a="reset">Atur ulang</button></div>';
  if(t==='filter')tandaiFilter();
  gambarEd();
 }
 function tandaiFilter(){Array.prototype.forEach.call(ov.querySelectorAll('[data-sc-f]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-sc-f')===ed.f))})}
 /* pratinjau: foto sumber diperkecil dulu, lalu diluruskan sesuai titik */
 function siapPrev(){
  var s=ed.src,k=Math.min(1,1400/Math.max(s.width,s.height));
  if(!ed.ps){ed.ps=pdCanvas(Math.max(1,Math.round(s.width*k)),Math.max(1,Math.round(s.height*k)));ed.ps.getContext('2d').drawImage(s,0,0,ed.ps.width,ed.ps.height)}
  var pts=pdPx(ed.c,ed.ps.width,ed.ps.height);
  if(!pdKuadSah(pts,ed.ps.width,ed.ps.height))return false;
  var u=pdUkuran(pts,PD_PREV),wp=pdWarp(pdBacaGambar(ed.ps),pts,u.w,u.h);
  if(!wp)return false;ed.wp=wp;return true;
 }
 function gambarEd(){
  if(!ed)return;
  var cv=$('cv'),g;
  if(ed.tab==='filter'&&ed.wp){
   var c=pdPutar(ed.wp,pdFilter(ed.wp,ed.f,ed.kec,ed.kon),ed.rot);
   cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);return;
  }
  var s=ed.src,k=Math.min(1,1000/Math.max(s.width,s.height));
  cv.width=Math.max(1,Math.round(s.width*k));cv.height=Math.max(1,Math.round(s.height*k));
  g=cv.getContext('2d');g.drawImage(s,0,0,cv.width,cv.height);
  var pts=ed.c.map(function(p){return {x:p.x*cv.width,y:p.y*cv.height}}),rc=cv.getBoundingClientRect(),pk=rc&&rc.width?cv.width/rc.width:1,
   lw=Math.max(2,2*pk),rad=13*pk,i;
  g.save();g.fillStyle='rgba(8,14,12,.5)';g.beginPath();g.rect(0,0,cv.width,cv.height);g.moveTo(pts[0].x,pts[0].y);g.lineTo(pts[3].x,pts[3].y);g.lineTo(pts[2].x,pts[2].y);g.lineTo(pts[1].x,pts[1].y);g.closePath();g.fill('evenodd');g.restore();
  g.strokeStyle='#4ade80';g.lineWidth=lw;g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(i=1;i<4;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.stroke();
  for(i=0;i<4;i++){g.beginPath();g.arc(pts[i].x,pts[i].y,rad,0,Math.PI*2);g.fillStyle=ed.act===i?'#4ade80':'#fff';g.fill();g.lineWidth=lw;g.strokeStyle='#15803d';g.stroke()}
  if(ed.act>=0){      /* kaca pembesar 3x di sudut layar yang jauh dari jari */
   var a=pts[ed.act],L=Math.min(cv.width,cv.height)*.16,cx=a.x<cv.width/2&&a.y<cv.height/2?cv.width-L-8*pk:L+8*pk,cy=L+8*pk,win=2*L/(3*k);
   g.save();g.beginPath();g.arc(cx,cy,L,0,Math.PI*2);g.clip();g.fillStyle='#000';g.fillRect(cx-L,cy-L,2*L,2*L);
   g.drawImage(s,a.x/k-win/2,a.y/k-win/2,win,win,cx-L,cy-L,2*L,2*L);g.restore();
   g.strokeStyle='#fff';g.lineWidth=lw;g.beginPath();g.arc(cx,cy,L,0,Math.PI*2);g.stroke();
   g.strokeStyle='#4ade80';g.beginPath();g.moveTo(cx-L*.3,cy);g.lineTo(cx+L*.3,cy);g.moveTo(cx,cy-L*.3);g.lineTo(cx,cy+L*.3);g.stroke();
  }
 }
 function gambarNanti(){
  if(rafEd)return;
  var f=function(){rafEd=0;gambarEd()};
  rafEd=typeof requestAnimationFrame==='function'?requestAnimationFrame(f):(f(),0);
 }
 function titik(e){var cv=$('cv'),rc=cv.getBoundingClientRect();return {rc:rc,x:(e.clientX-rc.left)/rc.width,y:(e.clientY-rc.top)/rc.height}}
 function pasangGeser(){
  var cv=$('cv');
  cv.addEventListener('pointerdown',function(e){
   if(!ed||ed.tab!=='potong')return;
   var t=titik(e),i,d,b=-1,bd=44;
   for(i=0;i<4;i++){d=Math.hypot((ed.c[i].x-t.x)*t.rc.width,(ed.c[i].y-t.y)*t.rc.height);if(d<bd){bd=d;b=i}}
   if(b<0)return;
   ed.act=b;try{cv.setPointerCapture(e.pointerId)}catch(x){}
   if(e.preventDefault)e.preventDefault();gambarNanti();
  });
  cv.addEventListener('pointermove',function(e){
   if(!ed||ed.act<0)return;
   var t=titik(e);ed.c[ed.act]={x:Math.max(0,Math.min(1,t.x)),y:Math.max(0,Math.min(1,t.y))};
   if(e.preventDefault)e.preventDefault();gambarNanti();
  });
  var lepas=function(){if(ed&&ed.act>=0){ed.act=-1;gambarNanti()}};
  cv.addEventListener('pointerup',lepas);cv.addEventListener('pointercancel',lepas);
 }
 function batalEd(){
  if(!ed)return;
  var baru=ed.idx==null;ed=null;
  if(baru&&antre.length)lanjut();else{if(baru)antre=[];kembali()}
 }
 function simpanEd(){
  if(!ed||busy)return;
  busy=true;$('edok').disabled=true;$('edok').textContent='Memproses…';
  setTimeout(function(){
   var e=ed,p=halaman(e.src,e.srcU,e.c,e.f,e.kec,e.kon,e.rot);
   busy=false;$('edok').disabled=false;$('edok').textContent='Simpan halaman';
   if(!p){toast('Halaman terlalu rumit dikompres. Coba filter Hitam putih.');return}
   if(e.idx!=null)pages[e.idx]=p;else{pages.push(p);sel=-1}
   modeDef=e.f;ed=null;
   if(antre.length)lanjut();else kembali();
  },30);
 }

 /* ---- pasang kejadian ---- */
 paint();mulai();
 if(window.Pustaka&&Pustaka.muat)Pustaka.muat();
 if(document.addEventListener)document.addEventListener('keydown',onKey);
 pasangGeser();
 $('x').addEventListener('click',minta);$('batal').addEventListener('click',minta);
 $('edx').addEventListener('click',batalEd);$('edbatal').addEventListener('click',batalEd);$('edok').addEventListener('click',simpanEd);
 $('gal').addEventListener('click',function(){$('fg').click()});
 ['fk','fg'].forEach(function(k){$(k).addEventListener('change',function(e){var fl=Array.prototype.slice.call(e.target.files||[]);masuk(fl);setTimeout(function(){e.target.value=''},0)})});
 $('torch').addEventListener('click',function(){
  var tr=stream&&stream.getVideoTracks()[0];if(!tr)return;torch=!torch;
  tr.applyConstraints({advanced:[{torch:torch}]}).then(function(){$('torch').setAttribute('aria-pressed',String(torch))}).catch(function(){torch=false;toast('Lampu kamera tidak didukung.')});
 });
 $('tinjau').addEventListener('click',function(){cepat=false;$('tinjau').setAttribute('aria-pressed','true');$('cepat').setAttribute('aria-pressed','false')});
 $('cepat').addEventListener('click',function(){cepat=true;$('tinjau').setAttribute('aria-pressed','false');$('cepat').setAttribute('aria-pressed','true');toast('Mode Cepat: potong otomatis, halaman langsung disimpan. Ketuk halaman untuk mengedit.')});
 $('ukuran').addEventListener('change',function(e){ukuran=e.target.value==='asli'?'asli':'a4'});
 $('shot').addEventListener('click',function(){
  if(!stream||busy||ed||pages.length+antre.length>=PK_SCAN_HAL)return;
  var w=vid.videoWidth,h=vid.videoHeight;if(!w||!h)return;
  var c=pdCanvas(w,h);c.getContext('2d').drawImage(vid,0,0,w,h);
  ov.classList.add('kilat');setTimeout(function(){ov.classList.remove('kilat')},140);
  c.toBlob(function(b){if(b)masuk([b]);else toast('Foto gagal diambil.')},'image/jpeg',.92);
 });
 ov.addEventListener('input',function(e){
  var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-sc');if(!ed||(k!=='kec'&&k!=='kon'))return;
  ed[k]=+t.value||0;gambarNanti();
 });
 ov.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-sc-pg],[data-sc-tab],[data-sc-f],[data-sc-a]');if(!b)return;
  if(b.hasAttribute('data-sc-pg')){var i=+b.getAttribute('data-sc-pg');sel=sel===i?-1:i;paint();return}
  if(!ed&&!b.hasAttribute('data-sc-a'))return;
  if(b.hasAttribute('data-sc-tab')){pasangTab(b.getAttribute('data-sc-tab'));return}
  if(b.hasAttribute('data-sc-f')){ed.f=b.getAttribute('data-sc-f');tandaiFilter();gambarEd();return}
  var a=b.getAttribute('data-sc-a');
  if(a==='pedit'){
   if(sel<0||busy)return;var p=pages[sel],ix=sel;busy=true;hint('Membuka halaman…');
   pdMuat(p.src).then(function(c){busy=false;if(!c){toast('Foto asli halaman tidak bisa dibuka.');paint();return}bukaEd(c,p.c,ix,p)});return;
  }
  if(a==='pkiri'||a==='pkanan'){
   var j=a==='pkiri'?sel-1:sel+1;if(sel<0||j<0||j>=pages.length)return;
   var t=pages[sel];pages[sel]=pages[j];pages[j]=t;sel=j;paint();return;
  }
  if(a==='phapus'){if(sel>=0){pages.splice(sel,1);sel=Math.min(sel,pages.length-1);paint()}return}
  if(!ed)return;
  if(a==='oto'){var r=pdDeteksiCanvas(ed.src);ed.c=r.c;toast(r.ok?'Sudut kertas terdeteksi.':'Kertas tidak terdeteksi jelas. Geser titik secara manual.');gambarEd();return}
  if(a==='penuh'){ed.c=PD_PENUH.map(function(p){return {x:p.x,y:p.y}});gambarEd();return}
  if(a==='rot'){ed.rot=(ed.rot+90)%360;gambarEd();return}
  if(a==='reset'){ed.kec=0;ed.kon=0;ed.rot=0;ed.f='dok';pasangTab('filter')}
 });
 $('pdf').addEventListener('click',function(){
  if(!pages.length||busy||ed)return;
  busy=true;paint();$('pdf').textContent='Menyiapkan PDF…';
  var gagal=function(m){busy=false;paint();toast(m)};
  pdPustaka().then(function(ok){
   if(!ok)return gagal('Pustaka PDF belum termuat. Periksa internet lalu coba lagi.');
   return pdBuat(pages,ukuran,batas,jdl).then(function(d){
    if(!d)return gagal('PDF terlalu besar. Kurangi jumlah halaman atau pakai filter Hitam putih.');
    var n=pages.length;busy=false;
    if(typeof opt.onPdf==='function'){tutup();opt.onPdf(d,n);return}
    PK.pksPdf={data:d,hal:n};tutup();render();
   });
  }).catch(function(){gagal('PDF gagal dibuat.')});
 });
}
