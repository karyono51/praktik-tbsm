/* pindai.js: pemindai dokumen kamera/galeri menjadi PDF (dipakai surat perjanjian PKL dan pintasan Pindai PDF admin).
   Alur: foto -> deteksi tepi kertas -> potong perspektif (4 titik, bisa digeser) -> filter -> susun halaman -> PDF (jsPDF).
   Dua lapis:
   1. Inti pengolah gambar (pdXxx): fungsi murni pada {data,width,height}, tanpa DOM, diuji di tools/uji-pindai.mjs.
      Deteksi sudut (Otsu + komponen terbesar), homografi + bilinear, filter Dokumen (hapus bayangan lewat perataan latar),
      Abu-abu, Hitam putih, Warna asli.
   2. Antarmuka (pkScan): kamera langsung dengan garis deteksi, layar Potong/Filter per halaman, daftar halaman
      yang bisa diedit ulang, digeser, dihapus, lalu Buat PDF (A4 atau sesuai halaman, otomatis dikecilkan bila melewati batas).
   Pemakai: pkl.js (pkl-scan, pkPindaiMandiri). Hasilnya diteruskan lewat opt.onPdf(dataUri, jumlahHalaman) atau PK.pksPdf. */

var PK_SCAN_HAL=8,PK_SCAN_MAX=420000;        /* maks halaman; maks karakter base64 per halaman */
var PD_SRC=3000,PD_PREV=900,PD_OUT=2600,PD_BATAS=5000000;
var PD_FILTER=[['dok','Dokumen'],['ajaib','Ajaib'],['warna','Warna asli'],['abu','Abu-abu'],['bw','Hitam putih']];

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
/* ===== Deteksi v3: Canny + Hough bertanda + penilaian segi empat (alur umum Office Lens / OpenCV) =====
   1. Tepi Canny (gradien Sobel, penipisan, ambang ganda dengan histeresis) pada foto kecil.
   2. Transformasi Hough bertanda: tiap piksel tepi memilih garis dengan normal searah gradiennya (terang -> gelap diketahui),
      jadi empat sisi kertas harus punya normal yang semuanya menghadap ke dalam (kertas lebih terang) atau semuanya ke luar.
   3. Segi empat disusun dari dua pasang garis yang berlawanan arah dan saling tegak (toleransi perspektif), termasuk tepi foto
      sebagai sisi maya bila kertas terpotong. Penilaian: dukungan tepi sepanjang tiap sisi, kontras dalam-luar, luas, rasio, letak.
   4. Kandidat dari komponen terang/gelap (cara lama) ikut dinilai dengan penilai yang sama; yang tertinggi menang.
   5. Sudut dirapikan pada foto yang lebih besar: tiap sisi dicocokkan ulang ke gradien terkuat lalu garisnya dihitung kuadrat terkecil. */
function pdAngBeda(a,b){var d=Math.abs(a-b)%360;return d>180?360-d:d}
function pdLumAt(Y,w,h,x,y){
 var xi=Math.round(x),yi=Math.round(y);
 if(xi<0)xi=0;else if(xi>=w)xi=w-1;if(yi<0)yi=0;else if(yi>=h)yi=h-1;
 return Y[yi*w+xi];
}
function pdLumBil(Y,w,h,x,y){
 var x0,y0,dx,dy;
 if(x<0)x=0;else if(x>w-1.001)x=w-1.001;if(y<0)y=0;else if(y>h-1.001)y=h-1.001;
 x0=x|0;y0=y|0;dx=x-x0;dy=y-y0;
 return (Y[y0*w+x0]*(1-dx)+Y[y0*w+x0+1]*dx)*(1-dy)+(Y[(y0+1)*w+x0]*(1-dx)+Y[(y0+1)*w+x0+1]*dx)*dy;
}
function pdPersen(a,p){
 var mx=0,i,n=a.length,hs=new Int32Array(256),k,c=0,t;
 for(i=0;i<n;i++)if(a[i]>mx)mx=a[i];
 k=255/Math.max(1e-6,mx);
 for(i=0;i<n;i++)hs[Math.min(255,(a[i]*k)|0)]++;
 t=n*p;
 for(i=0;i<256;i++){c+=hs[i];if(c>=t)return (i+1)/k}
 return mx;
}
/* gradien Sobel (dibagi 4 supaya sama dengan selisih luma); ang = arah naik terang, derajat 0..359 (y ke bawah) */
function pdGradien(y,w,h){
 var N=w*h,mag=new Float32Array(N),ang=new Int16Array(N),x,yy,i,gx,gy,a;
 for(yy=1;yy<h-1;yy++)for(x=1;x<w-1;x++){
  i=yy*w+x;
  gx=(y[i-w+1]+2*y[i+1]+y[i+w+1])-(y[i-w-1]+2*y[i-1]+y[i+w-1]);
  gy=(y[i+w-1]+2*y[i+w]+y[i+w+1])-(y[i-w-1]+2*y[i-w]+y[i-w+1]);
  mag[i]=Math.sqrt(gx*gx+gy*gy)/4;
  a=Math.round(Math.atan2(gy,gx)*180/Math.PI);if(a<0)a+=360;if(a>=360)a-=360;ang[i]=a;
 }
 return {mag:mag,ang:ang};
}
/* Canny: penipisan non-maksimum searah gradien, lalu histeresis (benih >= hi, tumbuh lewat >= lo, 8 tetangga) */
function pdCanny(G,w,h,lo,hi){
 var mag=G.mag,ang=G.ang,N=w*h,nms=new Float32Array(N),e=new Uint8Array(N),st=new Int32Array(N),sp=0,i,x,yy,a,m,d1,d2,p,q,k,nb=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
 for(yy=1;yy<h-1;yy++)for(x=1;x<w-1;x++){
  i=yy*w+x;m=mag[i];if(m<lo)continue;
  a=ang[i]%180;
  if(a<22.5||a>=157.5){d1=i-1;d2=i+1}
  else if(a<67.5){d1=i-w-1;d2=i+w+1}
  else if(a<112.5){d1=i-w;d2=i+w}
  else{d1=i-w+1;d2=i+w-1}
  if(m>=mag[d1]&&m>=mag[d2])nms[i]=m;
 }
 for(i=0;i<N;i++){
  if(nms[i]<hi||e[i])continue;
  e[i]=1;st[sp++]=i;
  while(sp){p=st[--sp];for(k=0;k<8;k++){q=p+nb[k];if(q>=0&&q<N&&nms[q]>=lo&&!e[q]){e[q]=1;st[sp++]=q}}}
 }
 return e;
}
/* Hough bertanda: garis x cos(th)+y sin(th)=rho, th 0..359 adalah arah normal = arah gradien (menuju sisi lebih terang).
   Tiap piksel tepi memilih th dalam +-6 derajat dari arah gradiennya. Akumulator dihaluskan, puncak lokal diambil. */
function pdHough(E,ang,w,h,minVote,maks){
 var diag=Math.hypot(w,h),off=Math.ceil(diag)+2,nr=2*off+1,acc=new Float32Array(360*nr),S=new Float32Array(360*nr),cs=new Float32Array(360),sn=new Float32Array(360),
  t,x,y,i,a,k,th,r,dt,dr,tt,v,out=[],ok,u,rr,R1;
 for(t=0;t<360;t++){cs[t]=Math.cos(t*Math.PI/180);sn[t]=Math.sin(t*Math.PI/180)}
 for(y=0;y<h;y++)for(x=0;x<w;x++){
  i=y*w+x;if(!E[i])continue;a=ang[i];
  for(k=-6;k<=6;k++){th=(a+k+360)%360;r=Math.round(x*cs[th]+y*sn[th])+off;acc[th*nr+r]+=1}
 }
 R1=new Float32Array(360*nr);
 for(t=0;t<360;t++)for(r=1;r<nr-1;r++)R1[t*nr+r]=acc[t*nr+r-1]+acc[t*nr+r]+acc[t*nr+r+1];
 for(t=0;t<360;t++)for(r=1;r<nr-1;r++){
  v=0;for(dt=-2;dt<=2;dt++)v+=R1[((t+dt+360)%360)*nr+r];
  S[t*nr+r]=v;
 }
 for(t=0;t<360;t++)for(r=2;r<nr-2;r++){
  v=S[t*nr+r];if(v<minVote)continue;
  ok=true;
  for(dt=-6;dt<=6&&ok;dt++){tt=(t+dt+360)%360;for(dr=-5;dr<=5;dr++){
   rr=r+dr;if(rr<0||rr>=nr)continue;u=S[tt*nr+rr];
   if(u>v||(u===v&&(dt<0||(dt===0&&dr<0)))){ok=false;break}}}
  if(ok)out.push({th:t,rho:r-off,v:v});
 }
 out.sort(function(p,q){return q.v-p.v});
 return out.slice(0,maks);
}
function pdPotong(a,b){
 var ca=Math.cos(a.th*Math.PI/180),sa=Math.sin(a.th*Math.PI/180),cb=Math.cos(b.th*Math.PI/180),sb=Math.sin(b.th*Math.PI/180),det=ca*sb-sa*cb;
 if(Math.abs(det)<.17)return null;
 return {x:(a.rho*sb-sa*b.rho)/det,y:(ca*b.rho-a.rho*cb)/det};
}
/* urut TL,TR,BR,BL: berputar searah jarum jam mulai dari sudut dengan x+y terkecil */
function pdUrutSudut(p){
 var cx=0,cy=0,i,s,m=1e9,st=0,o;
 for(i=0;i<4;i++){cx+=p[i].x/4;cy+=p[i].y/4}
 o=p.slice().sort(function(a,b){return Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx)});
 for(i=0;i<4;i++){s=o[i].x+o[i].y;if(s<m){m=s;st=i}}
 return [o[st],o[(st+1)%4],o[(st+2)%4],o[(st+3)%4]];
}
/* nilai segi empat q (piksel foto kecil, TL,TR,BR,BL) memakai peta tepi F={e,ang,y,w,h}; null bila tidak layak.
   Hasil {sk, pol (+1 kertas lebih terang dari sekitarnya), q} */
function pdSkorKuad(q,F){
 var w=F.w,h=F.h,N=w*h,diag=Math.hypot(w,h),fr=pdLuas(q)/N,j,b,a0,mn=1e9,cx=0,cy=0,R=22,d=Math.max(3,Math.round(.02*diag)),E=F.e,A=F.ang,Y=F.y,
  sides=[],cin=0,cout=0,s,t,px,py,nx,ny,ux,uy,len,phi,mi,mo,bd,dx,dy,xx,yy,idx,da,ip,op,cs,cn,fi,fo,pol,sup,c1,ct=0,cc=0,nb=0,G=1,minSup=1,
  s1,s2,rasio,asp,pus,ctm,sk;
 if(fr<.1||fr>.985)return null;
 if(!pdKonveks(q))return null;
 for(j=0;j<4;j++){b=q[(j+1)%4];mn=Math.min(mn,Math.hypot(b.x-q[j].x,b.y-q[j].y));cx+=q[j].x/4;cy+=q[j].y/4}
 if(mn<.08*diag)return null;
 for(j=0;j<4;j++){
  a0=q[j];b=q[(j+1)%4];len=Math.hypot(b.x-a0.x,b.y-a0.y);ux=(b.x-a0.x)/len;uy=(b.y-a0.y)/len;nx=-uy;ny=ux;
  if((cx-a0.x)*nx+(cy-a0.y)*ny<0){nx=-nx;ny=-ny}
  phi=Math.atan2(ny,nx)*180/Math.PI;if(phi<0)phi+=360;
  mi=mo=bd=cn=0;cs=0;
  for(s=0;s<R;s++){
   t=(s+.5)/R;px=a0.x+(b.x-a0.x)*t;py=a0.y+(b.y-a0.y)*t;
   if(px<=1.5||py<=1.5||px>=w-2.5||py>=h-2.5){bd++;continue}
   cn++;fi=fo=false;
   for(dy=-2;dy<=2;dy++){
    xx=Math.round(px+nx*dy);yy=Math.round(py+ny*dy);if(xx<0||yy<0||xx>=w||yy>=h)continue;
    idx=yy*w+xx;if(!E[idx])continue;da=pdAngBeda(A[idx],phi);if(da<=28)fi=true;else if(da>=152)fo=true;
   }
   if(fi)mi++;if(fo)mo++;
   ip=pdLumAt(Y,w,h,px+nx*d,py+ny*d);op=pdLumAt(Y,w,h,px-nx*d,py-ny*d);cs+=ip-op;
  }
  sides.push({mi:mi,mo:mo,bd:bd,cn:cn,cs:cs});cin+=mi;cout+=mo;
 }
 pol=cin>=cout?1:-1;
 for(j=0;j<4;j++){
  s=sides[j];sup=((pol>0?s.mi:s.mo)+.7*s.bd)/R;
  if(s.bd>R*.6)nb++;
  if(s.cn>3){c1=pol*s.cs/s.cn;if(c1<6)sup*=.5;ct+=c1;cc++}
  sup=Math.max(.04,sup);if(sup<minSup)minSup=sup;G*=sup;
 }
 if(nb>2||minSup<.3)return null;
 G=Math.pow(G,.25);
 s1=(Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)+Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y))/2;
 s2=(Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y)+Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y))/2;
 rasio=Math.max(s1,s2)/Math.max(1,Math.min(s1,s2));
 asp=Math.max(.35,Math.exp(-Math.pow((rasio-1.45)/.55,2)));
 pus=1-.7*Math.min(1,Math.hypot(cx-w/2,cy-h/2)/(.5*diag));
 ctm=cc?Math.max(0,Math.min(1,(ct/cc)/30)):.4;
 sk=G*G*(.5+.5*ctm)*Math.sqrt(fr)*asp*pus*Math.pow(.85,nb);
 return {sk:sk,pol:pol,q:q,nb:nb};
}
/* kandidat segi empat dari garis Hough (dua pasang garis berlawanan arah, saling tegak); tepi foto jadi sisi maya (maks 2) */
function pdKandidatHough(F,minVote){
 var w=F.w,h=F.h,L=pdHough(F.e,F.ang,w,h,minVote,16),maya=[],lines,pairs=[],i,j,k,l,p1,p2,ax,ay,bs,ks,cn,c,ok,nv,nr,P,cx,cy,qs,cheap=[],out=[],sd,m=.12,t,ln;
 maya=[
  {th:90,rho:0,P:1,v:0,maya:1},{th:270,rho:-(h-1),P:1,v:0,maya:1},{th:0,rho:0,P:1,v:0,maya:1},{th:180,rho:-(w-1),P:1,v:0,maya:1},
  {th:270,rho:0,P:-1,v:0,maya:1},{th:90,rho:h-1,P:-1,v:0,maya:1},{th:180,rho:0,P:-1,v:0,maya:1},{th:0,rho:w-1,P:-1,v:0,maya:1}];
 lines=L.map(function(g){return {th:g.th,rho:g.rho,P:0,v:g.v,maya:0}}).concat(maya);
 for(i=0;i<lines.length;i++)for(j=i+1;j<lines.length;j++){
  if(lines[i].maya&&lines[j].maya&&lines[i].P!==lines[j].P)continue;
  if(pdAngBeda(lines[i].th,lines[j].th)<145)continue;
  pairs.push([i,j]);
 }
 for(k=0;k<pairs.length;k++)for(l=k+1;l<pairs.length;l++){
  p1=pairs[k];p2=pairs[l];
  if(p1[0]===p2[0]||p1[0]===p2[1]||p1[1]===p2[0]||p1[1]===p2[1])continue;
  ln=[lines[p1[0]],lines[p1[1]],lines[p2[0]],lines[p2[1]]];
  nv=0;P=0;ok=true;
  for(t=0;t<4;t++)if(ln[t].maya){nv++;if(P&&P!==ln[t].P)ok=false;P=ln[t].P}
  if(!ok||nv>2||nv>=3)continue;
  ax=ln[0].th%180;ay=ln[2].th%180;sd=Math.abs(ax-ay);sd=Math.min(sd,180-sd);
  if(sd<50)continue;
  c=[pdPotong(ln[0],ln[2]),pdPotong(ln[0],ln[3]),pdPotong(ln[1],ln[3]),pdPotong(ln[1],ln[2])];
  if(!c[0]||!c[1]||!c[2]||!c[3])continue;
  for(t=0;t<4;t++){if(c[t].x<-m*w||c[t].x>(1+m)*w||c[t].y<-m*h||c[t].y>(1+m)*h){ok=false;break}}
  if(!ok)continue;
  c=c.map(function(p){return {x:Math.max(0,Math.min(w-1,p.x)),y:Math.max(0,Math.min(h-1,p.y))}});
  cx=(c[0].x+c[1].x+c[2].x+c[3].x)/4;cy=(c[0].y+c[1].y+c[2].y+c[3].y)/4;
  /* kutub: pada kertas lebih terang (P=+1) normal tiap garis menghadap titik tengah; kebalikannya untuk -1 */
  var pos=0,neg=0;
  for(t=0;t<4;t++){
   var th=ln[t].th*Math.PI/180,sg=Math.cos(th)*cx+Math.sin(th)*cy-ln[t].rho;
   if(sg>0)pos++;else neg++;
  }
  if(pos!==4&&neg!==4)continue;
  P=pos===4?1:-1;
  for(t=0;t<4;t++)if(ln[t].maya&&ln[t].P!==P)ok=false;
  if(!ok)continue;
  if(pdLuas(c)<.1*w*h)continue;
  cheap.push({q:pdUrutSudut(c),c:pdLuas(c)*(ln[0].v+ln[1].v+ln[2].v+ln[3].v+1)});
 }
 cheap.sort(function(a,b){return b.c-a.c});
 return cheap.slice(0,70).map(function(z){return z.q});
}
/* kandidat dari komponen terang/gelap (cara lama): sampai 6 segi empat terbaik menurut penilai lama */
function pdKandidatLama(y8,w,h,ringan){
 var t0=pdOtsu(y8),N=w*h,pol,m,i,ri,rad,radii=ringan?[0,4]:[0,2,4],tp=pdTepi(y8,w,h,10),te=pdTepi(y8,w,h,7),cut,ti,ts,tt,out=[];
 function coba(list){for(var j=0;j<list.length;j++){var v=pdNilai(list[j],w,h,te);if(v)out.push(v)}}
 for(pol=0;pol<2;pol++){
  ts=pol?[t0,Math.min(235,t0*1.15),Math.min(240,t0*1.3)]:[t0,t0*.82,t0*.66];
  if(ringan)ts=ts.slice(0,2);
  for(ti=0;ti<ts.length;ti++){
   tt=ts[ti];m=new Uint8Array(N);for(i=0;i<N;i++)m[i]=pol?(y8[i]<=tt?1:0):(y8[i]>tt?1:0);
   for(ri=0;ri<radii.length;ri++){rad=radii[ri];coba(pdKomponenSemua(rad?pdBuka(m,w,h,rad):m,w,h))}
   cut=new Uint8Array(N);for(i=0;i<N;i++)cut[i]=(m[i]&&!tp[i])?1:0;
   coba(pdKomponenPotong(m,cut,w,h,2));
  }
 }
 out.sort(function(a,b){return b.sk-a.sk});
 return out.slice(0,6).map(function(v){return v.q});
}
/* rapikan sudut pada foto im (dianjurkan <= 800 px): tiap sisi dicocokkan ke gradien terkuat sepanjang normalnya
   (searah kutub pol), garis dihitung kuadrat terkecil dengan membuang pencilan, sudut = perpotongan garis bersebelahan */
function pdRapikanTepi(im,c,pol){
 var w=im.width,h=im.height,n=w*h,y8=pdLuma(im),Y=new Float32Array(n),i,diag=Math.hypot(w,h),S=Math.max(4,Math.round(.012*diag)),M=44,q=[],ln=[],j,a,b,len,ux,uy,nx,ny,cx=0,cy=0,
  s,t,px,py,kk,g,best,bk,pts,it,mx,my,sxx,sxy,syy,th,dx,dy,r,keep,A,B,nw,ok;
 for(i=0;i<n;i++)Y[i]=y8[i];
 Y=pdBlur(Y,w,h,1);
 for(j=0;j<4;j++){q.push({x:c[j].x*w-.5,y:c[j].y*h-.5});cx+=q[j].x/4;cy+=q[j].y/4}
 for(j=0;j<4;j++){
  a=q[j];b=q[(j+1)%4];len=Math.hypot(b.x-a.x,b.y-a.y)||1;ux=(b.x-a.x)/len;uy=(b.y-a.y)/len;
  ln.push({px:a.x,py:a.y,dx:ux,dy:uy});
  if((a.x<=2&&b.x<=2)||(a.y<=2&&b.y<=2)||(a.x>=w-3&&b.x>=w-3)||(a.y>=h-3&&b.y>=h-3))continue;
  nx=-uy;ny=ux;if((cx-a.x)*nx+(cy-a.y)*ny<0){nx=-nx;ny=-ny}
  pts=[];
  for(s=0;s<M;s++){
   t=.08+.84*(s+.5)/M;px=a.x+(b.x-a.x)*t;py=a.y+(b.y-a.y)*t;best=-1e9;bk=0;
   for(kk=-S;kk<=S;kk+=.5){
    g=pol*(pdLumBil(Y,w,h,px+nx*(kk+1.5),py+ny*(kk+1.5))-pdLumBil(Y,w,h,px+nx*(kk-1.5),py+ny*(kk-1.5)));
    if(g>best){best=g;bk=kk}
   }
   if(best>=10)pts.push({x:px+nx*bk,y:py+ny*bk});
  }
  if(pts.length<14)continue;
  for(it=0;it<3;it++){
   mx=my=0;for(i=0;i<pts.length;i++){mx+=pts[i].x;my+=pts[i].y}mx/=pts.length;my/=pts.length;
   sxx=sxy=syy=0;for(i=0;i<pts.length;i++){dx=pts[i].x-mx;dy=pts[i].y-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy}
   th=.5*Math.atan2(2*sxy,sxx-syy);dx=Math.cos(th);dy=Math.sin(th);
   if(dx*ux+dy*uy<0){dx=-dx;dy=-dy}
   keep=[];for(i=0;i<pts.length;i++){r=Math.abs((pts[i].x-mx)*(-dy)+(pts[i].y-my)*dx);if(r<=(it<2?1.8:1.2))keep.push(pts[i])}
   if(keep.length<10)break;
   pts=keep;
  }
  if(pts.length<10)continue;
  mx=my=0;for(i=0;i<pts.length;i++){mx+=pts[i].x;my+=pts[i].y}mx/=pts.length;my/=pts.length;
  sxx=sxy=syy=0;for(i=0;i<pts.length;i++){dx=pts[i].x-mx;dy=pts[i].y-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy}
  th=.5*Math.atan2(2*sxy,sxx-syy);dx=Math.cos(th);dy=Math.sin(th);if(dx*ux+dy*uy<0){dx=-dx;dy=-dy}
  /* garis hasil cocokan tak boleh berputar jauh dari garis kasar */
  if(Math.abs(dx*uy-dy*ux)>.12)continue;
  ln[j]={px:mx,py:my,dx:dx,dy:dy};
 }
 nw=[];ok=true;
 for(j=0;j<4;j++){
  A=ln[(j+3)%4];B=ln[j];
  var det=A.dx*(-B.dy)-A.dy*(-B.dx),tt;
  if(Math.abs(det)<.2){nw.push(q[j]);continue}
  tt=((B.px-A.px)*(-B.dy)-(B.py-A.py)*(-B.dx))/det;
  var P={x:A.px+A.dx*tt,y:A.py+A.dy*tt};
  nw.push(Math.hypot(P.x-q[j].x,P.y-q[j].y)<=.04*diag?P:q[j]);
 }
 if(!pdKonveks(nw))return c;
 return nw.map(function(p){return {x:Math.max(0,Math.min(1,(p.x+.5)/w)),y:Math.max(0,Math.min(1,(p.y+.5)/h))}});
}
/* ringan=true: dipakai garis hijau langsung di kamera (satu lintasan tepi, tanpa perapian). halus=true: rapikan sudut pada foto im. */
function pdDeteksi(im,ringan,halus){
 var k=Math.min(1,(ringan?160:200)/Math.max(im.width,im.height)),w=Math.max(16,Math.round(im.width*k)),h=Math.max(16,Math.round(im.height*k)),
  sm=pdKecilkan(im,w,h),y8=pdLuma(sm),y=new Float32Array(w*h),i,Yb,G,p90,hi,passes,pi,E,F,cands,best=null,v,j,qs=null,minVote,r,Fs=[];
 for(i=0;i<w*h;i++)y[i]=y8[i];
 Yb=pdBlur(y,w,h,1);G=pdGradien(Yb,w,h);
 p90=Math.max(8,pdPersen(G.mag,.9));
 passes=ringan?[p90]:[p90,p90*.5];
 minVote=5*.24*Math.min(w,h);
 function nilai(list,F){for(var j=0;j<list.length;j++){var v=pdSkorKuad(list[j],F);if(v&&(!best||v.sk>best.sk*1.02))best=v}}
 for(pi=0;pi<passes.length;pi++){
  hi=Math.max(6,passes[pi]);E=pdCanny(G,w,h,hi*.45,hi);
  F={e:E,ang:G.ang,y:Yb,w:w,h:h};Fs.push(F);
  nilai(pdKandidatHough(F,minVote).slice(0,ringan?24:48),F);
  if(best&&best.nb===0&&best.sk>=.5)break;       /* sisi maya (tepi foto) tidak cukup meyakinkan: coba ambang tepi yang lebih rendah */
 }
 if(!best||best.nb>0||best.sk<.5){
  /* cara lama (komponen terang/gelap) ikut dinilai bila Hough belum meyakinkan */
  qs=pdKandidatLama(y8,w,h,ringan).slice(0,ringan?3:6);
  for(pi=0;pi<Fs.length;pi++)nilai(qs,Fs[pi]);
 }
 if(!best||best.sk<.08)return {ok:false,c:PD_PENUH.map(function(p){return {x:p.x,y:p.y}})};
 r=best.q.map(function(p){return {x:Math.max(0,Math.min(1,(p.x+.5)/w)),y:Math.max(0,Math.min(1,(p.y+.5)/h))}});
 if(halus){try{r=pdRapikanTepi(im,r,best.pol)}catch(e){}}
 return {ok:true,c:r,sk:best.sk};
}
/* ===== Perapian hasil luruskan: pangkas sisa latar, luruskan teks miring, rasio kertas dari perspektif ===== */
/* pangkas sisa latar di tepi hasil luruskan: baris/kolom di tepi yang hampir seluruhnya jauh lebih gelap dari kertas
   (alas meja yang ikut terpotong) dibuang, maksimal 8% per sisi dan hanya yang bersambung dari tepi */
function pdPangkas(im){
 var w=im.width,h=im.height,d=im.data,y=pdLuma(im),n=w*h,i,x,yy,hs=new Int32Array(256),c=0,pb,ang,bar=new Int32Array(h),kol=new Int32Array(w),wr=new Int32Array(h),wk=new Int32Array(w),
  t0=0,t1=h,l0=0,l1=w,mx=Math.round(h*.08),mxw=Math.round(w*.08),mc=Math.round(h*.05),mcw=Math.round(w*.05),gelap,r,mk,mn,sat,ex,ey,nt,nl,nb,nr;
 if(w<40||h<40)return im;
 for(i=0;i<n;i++)hs[y[i]]++;
 for(i=0;i<256;i++){c+=hs[i];if(c>=n*.85){pb=i;break}}
 if(!pb||pb<90)return im;
 gelap=pb*.72;
 /* gelap: latar gelap; berwarna: latar jenuh (meja, kain, dinding) yang terang tetapi bukan kertas. Warna dihitung sebagai jenuh >= 0,30 */
 for(yy=0;yy<h;yy++)for(x=0;x<w;x++){
  i=yy*w+x;
  if(y[i]<gelap){bar[yy]++;kol[x]++}
  mk=d[i*4];mn=mk;if(d[i*4+1]>mk)mk=d[i*4+1];if(d[i*4+2]>mk)mk=d[i*4+2];if(d[i*4+1]<mn)mn=d[i*4+1];if(d[i*4+2]<mn)mn=d[i*4+2];
  if(mk>60&&(mk-mn)>=mk*.30){wr[yy]++;wk[x]++}
 }
 while(t0<mx&&(bar[t0]>w*.6||(t0<mc&&(wr[t0]>w*.04||bar[t0]>w*.15))))t0++;
 while(t1>h-mx&&(bar[t1-1]>w*.6||(t1>h-mc&&(wr[t1-1]>w*.04||bar[t1-1]>w*.15))))t1--;
 while(l0<mxw&&(kol[l0]>h*.6||(l0<mcw&&(wk[l0]>h*.04||kol[l0]>h*.15))))l0++;
 while(l1>w-mxw&&(kol[l1-1]>h*.6||(l1>w-mcw&&(wk[l1-1]>h*.04||kol[l1-1]>h*.15))))l1--;
 if(t0<2&&l0<2&&h-t1<2&&w-l1<2)return im;
 /* sisi yang dipangkas diberi sisa ekstra (0,5%) agar tepi lengkung dan bayangan tipis tidak tersisa, seperti potongan rapat pemindai */
 ex=Math.round(w*.005);ey=Math.round(h*.005);
 nt=t0?t0+1+ey:0;nl=l0?l0+1+ex:0;nb=t1<h?t1-1-ey:h;nr=l1<w?l1-1-ex:w;
 t0=Math.min(nt,h-20);l0=Math.min(nl,w-20);t1=Math.max(nb,t0+20);l1=Math.max(nr,l0+20);
 r=pdImg(l1-l0,t1-t0);
 for(yy=t0;yy<t1;yy++)for(x=l0;x<l1;x++){i=(yy*w+x)*4;c=((yy-t0)*(l1-l0)+(x-l0))*4;r.data[c]=d[i];r.data[c+1]=d[i+1];r.data[c+2]=d[i+2];r.data[c+3]=255}
 return r;
}
/* putar gambar deg derajat searah jarum jam (sumbu y ke bawah) di sekitar pusat; di luar bidang piksel tepi diulang (bukan putih, supaya perataan latar tidak terganggu) */
function pdRotasi(im,deg){
 var w=im.width,h=im.height,s=im.data,o=pdImg(w,h),d=o.data,a=deg*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cx=(w-1)/2,cy=(h-1)/2,x,y,sx,sy,x0,y0,dx,dy,i,j,p,q,r,e;
 for(y=0;y<h;y++)for(x=0;x<w;x++){
  sx=(x-cx)*ca+(y-cy)*sa+cx;sy=-(x-cx)*sa+(y-cy)*ca+cy;j=(y*w+x)*4;
  if(sx<0)sx=0;else if(sx>w-1.001)sx=w-1.001;if(sy<0)sy=0;else if(sy>h-1.001)sy=h-1.001;
  x0=sx|0;y0=sy|0;dx=sx-x0;dy=sy-y0;i=(y0*w+x0)*4;p=(1-dx)*(1-dy);q=dx*(1-dy);r=(1-dx)*dy;e=dx*dy;
  d[j]=s[i]*p+s[i+4]*q+s[i+w*4]*r+s[i+w*4+4]*e;
  d[j+1]=s[i+1]*p+s[i+5]*q+s[i+w*4+1]*r+s[i+w*4+5]*e;
  d[j+2]=s[i+2]*p+s[i+6]*q+s[i+w*4+2]*r+s[i+w*4+6]*e;
  d[j+3]=255;
 }
 return o;
}
/* sudut (derajat, searah jarum jam) yang harus diterapkan agar baris teks mendatar; 0 bila tidak yakin.
   Profil proyeksi: titik tinta diputar, dihitung jumlah per baris, dipilih sudut yang membuat histogram baris paling tajam. */
function pdMiringTeks(im){
 var k=Math.min(1,600/Math.max(im.width,im.height)),w=Math.max(16,Math.round(im.width*k)),h=Math.max(16,Math.round(im.height*k)),sm=pdKecilkan(im,w,h),y=pdLuma(sm),
  P=pdPeta(sm),xa=new Float32Array(w*h),ya=new Float32Array(w*h),nx=0,x,yy,i,gx,gy,B,mx=Math.round(w*.03),my=Math.round(h*.03),cx=w/2,cy=h/2,best=0,bs,s0,sc,a,
  nb=Math.ceil(Math.hypot(w,h))+4,sa,ca,hs=new Int32Array(nb),bin,j,sk,st,n;
 for(yy=my;yy<h-my;yy++)for(x=mx;x<w-mx;x++){
  i=yy*w+x;gx=Math.min(P.gw-1,Math.floor(x*P.gw/w));gy=Math.min(P.gh-1,Math.floor(yy*P.gh/h));B=P.g[gy*P.gw+gx];
  if(B>60&&y[i]<B*.78){xa[nx]=x-cx;ya[nx]=yy-cy;nx++}
 }
 if(nx<300||nx>w*h*.45)return 0;
 st=Math.max(1,Math.floor(nx/30000));                 /* paling banyak sekitar 30 ribu titik tinta */
 function skor(deg){
  sa=Math.sin(deg*Math.PI/180);ca=Math.cos(deg*Math.PI/180);hs.fill(0);
  for(j=0;j<nx;j+=st){bin=(xa[j]*sa+ya[j]*ca+nb/2+.5)|0;if(bin>=0&&bin<nb)hs[bin]++}
  sk=0;for(j=0;j<nb;j++)sk+=hs[j]*hs[j];return sk;
 }
 s0=skor(0);best=0;bs=s0;
 for(a=-6;a<=6.001;a+=.5){sc=skor(a);if(sc>bs){bs=sc;best=a}}
 if(Math.abs(best)>=5.99)return 0;
 for(a=best-.5;a<=best+.5001;a+=.1){sc=skor(a);if(sc>bs){bs=sc;best=a}}
 if(Math.abs(best)<.3||bs<s0*1.06)return 0;
 return Math.round(best*10)/10;
}
/* pangkas latar lalu luruskan teks; hasil gambar baru */
function pdRapikan(im){
 var a=pdPangkas(im),al=pdMiringTeks(a);
 if(al)a=pdRotasi(a,al);
 return a;
}
/* rasio lebar/tinggi kertas sebenarnya dari empat sudut perspektif (Zhang dan He, pemindaian papan tulis): kamera berpiksel persegi,
   titik pusat di tengah foto. p = TL,TR,BR,BL (piksel), (cx,cy) = tengah foto. 0 bila tidak dapat dihitung. */
function pdRasioSejati(p,cx,cy){
 var m1=[p[0].x-cx,p[0].y-cy,1],m2=[p[1].x-cx,p[1].y-cy,1],m3=[p[3].x-cx,p[3].y-cy,1],m4=[p[2].x-cx,p[2].y-cy,1],
  cr=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},dt=function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},
  k2,k3,n2,n3,f2,a2,a3,d2,d3;
 d2=dt(cr(m2,m4),m3);d3=dt(cr(m3,m4),m2);
 if(Math.abs(d2)<1e-9||Math.abs(d3)<1e-9)return 0;
 k2=dt(cr(m1,m4),m3)/d2;k3=dt(cr(m1,m4),m2)/d3;
 n2=[k2*m2[0]-m1[0],k2*m2[1]-m1[1],k2*m2[2]-m1[2]];n3=[k3*m3[0]-m1[0],k3*m3[1]-m1[1],k3*m3[2]-m1[2]];
 if(Math.abs(k2-1)<.015&&Math.abs(k3-1)<.015)return 0;       /* hampir sejajar kamera: perspektif terlalu kecil untuk ditaksir */
 if(Math.abs(n2[2])<1e-6||Math.abs(n3[2])<1e-6)return 0;
 f2=-((n2[0]*n3[0]+n2[1]*n3[1])/(n2[2]*n3[2]));
 if(!(f2>0)||!isFinite(f2))return 0;
 a2=(n2[0]*n2[0]+n2[1]*n2[1])/f2+n2[2]*n2[2];a3=(n3[0]*n3[0]+n3[1]*n3[1])/f2+n3[2]*n3[2];
 if(!(a3>0))return 0;
 return Math.sqrt(a2/a3);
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
/* ukuran hasil dari panjang sisi. Bila pusat foto diberikan, rasio sisi dikoreksi dari perspektif (pdRasioSejati);
   hampir A4 atau F4 dibulatkan ke rasio bakunya (toleransi 4%) */
function pdUkuran(p,maks,pusat){
 var w=(Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)+Math.hypot(p[2].x-p[3].x,p[2].y-p[3].y))/2,
  h=(Math.hypot(p[3].x-p[0].x,p[3].y-p[0].y)+Math.hypot(p[2].x-p[1].x,p[2].y-p[1].y))/2,r,B=[1.4142,1.5714],i,pot,rs,r0,t;
 if(pusat){rs=pdRasioSejati(p,pusat.x,pusat.y);r0=w/Math.max(1,h);if(rs>0&&rs>r0*.8&&rs<r0*1.25)h=w/rs}
 pot=w>h;
 if(pot){t=w;w=h;h=t}                      /* h = sisi panjang */
 r=h/w;for(i=0;i<2;i++)if(Math.abs(r/B[i]-1)<.04){h=w*B[i];break}
 if(pot){t=w;w=h;h=t}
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
/* filter: 'dok' (warna dipertahankan, bayangan dan warna kertas dihapus, teks pucat digelapkan, ditajamkan),
   'abu' (sama, abu-abu), 'bw' (hitam putih, ambang adaptif Sauvola), 'warna' (hanya kecerahan dan kontras).
   kec dan kon -50..50. Mengembalikan gambar baru.
   Alur Dokumen: peta latar (maks lalu haluskan) membagi tiap piksel -> kertas jadi putih, bayangan hilang; kurva nada
   (titik hitam 30, putih 238, gamma 2) menggelapkan tinta yang pucat tanpa menggelapkan kertas; penajaman tipis. */
function pdFilter(im,mode,kec,kon){
 kec=+kec||0;kon=+kon||0;
 var w=im.width,h=im.height,s=im.data,o=pdImg(w,h),d=o.data,x,y,i,r,g,b,sc,B,cf=(259*(kon+255))/(255*(259-kon)),kb=kec*1.5,P=null,X0,X1,FX,y0,y1,fy,fx,gy,gx,G,gw,L,n=w*h,
  tone=new Uint8Array(256),lembut=new Uint8Array(256),v,Lf,Lb,dl,j4,wj;
 var bc=function(v){v=cf*(v-128)+128+kb;return v<0?0:v>255?255:v};
 if(mode==='warna'||!mode){
  for(i=0;i<n*4;i+=4){d[i]=bc(s[i]);d[i+1]=bc(s[i+1]);d[i+2]=bc(s[i+2]);d[i+3]=255}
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
   d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;
  }
 }
 if(mode==='bw'){
  /* Sauvola pada peta kasar (rata-rata blok, jendela sekitar 1/12 lebar): T = m(1+k(s/R-1)); tinta bila L < T - kecerahan */
  var gw2=Math.max(8,Math.min(500,Math.round(w/4))),gh2=Math.max(8,Math.round(gw2*h/w)),sm=pdKecilkan(o,gw2,gh2),rg=Math.max(2,Math.round(gw2/12)),
   I1=new Float64Array((gw2+1)*(gh2+1)),I2=new Float64Array((gw2+1)*(gh2+1)),Tg=new Float32Array(gw2*gh2),sw=gw2+1,rr,cc,a0,b0,a1,b1,cnt,m,sd,l,sa,sb;
  for(rr=0;rr<gh2;rr++){sa=0;sb=0;for(cc=0;cc<gw2;cc++){l=.299*sm.data[(rr*gw2+cc)*4]+.587*sm.data[(rr*gw2+cc)*4+1]+.114*sm.data[(rr*gw2+cc)*4+2];sa+=l;sb+=l*l;I1[(rr+1)*sw+cc+1]=I1[rr*sw+cc+1]+sa;I2[(rr+1)*sw+cc+1]=I2[rr*sw+cc+1]+sb}}
  for(rr=0;rr<gh2;rr++)for(cc=0;cc<gw2;cc++){
   a0=Math.max(0,cc-rg);a1=Math.min(gw2,cc+rg+1);b0=Math.max(0,rr-rg);b1=Math.min(gh2,rr+rg+1);cnt=(a1-a0)*(b1-b0);
   m=(I1[b1*sw+a1]-I1[b0*sw+a1]-I1[b1*sw+a0]+I1[b0*sw+a0])/cnt;
   sd=Math.sqrt(Math.max(0,(I2[b1*sw+a1]-I2[b0*sw+a1]-I2[b1*sw+a0]+I2[b0*sw+a0])/cnt-m*m));
   Tg[rr*gw2+cc]=m*(1+.2*(sd/128-1));
  }
  for(y=0;y<h;y++){
   gy=(y+.5)*gh2/h-.5;if(gy<0)gy=0;if(gy>gh2-1)gy=gh2-1;y0=gy|0;y1=Math.min(gh2-1,y0+1);fy=gy-y0;
   for(x=0;x<w;x++){
    gx=(x+.5)*gw2/w-.5;if(gx<0)gx=0;if(gx>gw2-1)gx=gw2-1;var x0=gx|0,x1=Math.min(gw2-1,x0+1);fx=gx-x0;
    v=(Tg[y0*gw2+x0]*(1-fx)+Tg[y0*gw2+x1]*fx)*(1-fy)+(Tg[y1*gw2+x0]*(1-fx)+Tg[y1*gw2+x1]*fx)*fy;
    i=(y*w+x)*4;L=.299*d[i]+.587*d[i+1]+.114*d[i+2];
    r=(L<v-kec&&L<225)?0:255;d[i]=d[i+1]=d[i+2]=r;
   }
  }
  return o;
 }
 /* levels adaptif: titik hitam dari tinta tergelap di halaman ini (persentil 0,3, dibatasi 0 sampai 70), titik putih 244 (kertas sudah dirata 255),
    gamma lembut 1,2. Dulu hitam 30, putih 238, gamma 2: tinta tipis jadi tebal dan tepi huruf bergerigi, tidak mirip dokumen asli. */
 var aj=mode==='ajaib',hl=new Int32Array(256),bp=0,cb=0,wp=aj?238:244,gm=aj?1.35:1.4,pth=aj?240:242,ksh=aj?.6:.35;
 for(i=0;i<n;i++)hl[(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8]++;
 for(i=0;i<256;i++){cb+=hl[i];if(cb>=n*.003){bp=i;break}}
 if(bp>70)bp=70;
 for(i=0;i<256;i++){v=(i-bp)/(wp-bp);v=v<0?0:v>1?1:v;tone[i]=Math.round(Math.pow(v,gm)*255);v=(i-bp*.8)*(255/(250-bp*.8));lembut[i]=v<0?0:v>255?255:Math.round(v)}
 Lf=new Float32Array(n);
 for(i=0;i<n;i++){
  j4=i*4;r=d[j4];g=d[j4+1];b=d[j4+2];
  /* warna netral (tinta abu/hitam) dapat kurva kuat; warna jenuh (kop berwarna, cap) kurva lembut agar tidak menjadi hitam */
  wj=(Math.max(r,g,b)-Math.min(r,g,b))/60;if(wj>1)wj=1;
  r=bc(tone[r]*(1-wj)+lembut[r]*wj);g=bc(tone[g]*(1-wj)+lembut[g]*wj);b=bc(tone[b]*(1-wj)+lembut[b]*wj);
  if(mode==='abu'||(aj&&wj<.15)){L=.299*r+.587*g+.114*b;r=g=b=L}
  if(r>pth&&g>pth&&b>pth){r=g=b=255}                      /* sisa warna kertas jadi putih bersih */
  d[j4]=r;d[j4+1]=g;d[j4+2]=b;Lf[i]=.299*d[j4]+.587*d[j4+1]+.114*d[j4+2];
 }
 if(aj){
  /* Ajaib: goresan gelap tipis (garis tabel, titik isian, rambut huruf) ditebalkan sedikit: campur ke nilai terkecil 3x3 di sekitarnya.
     Garis di bawah satu piksel hilang saat halaman diperkecil ke layar; CamScanner mempertahankannya sebagai garis abu-abu tegas. */
  var Mn=new Float32Array(n),T=new Float32Array(n),yy,xx,kk,pp,mv,fa,sc2;
  for(yy=0;yy<h;yy++)for(xx=0;xx<w;xx++){mv=255;for(kk=-1;kk<=1;kk++){pp=xx+kk;if(pp<0)pp=0;else if(pp>=w)pp=w-1;if(Lf[yy*w+pp]<mv)mv=Lf[yy*w+pp]}T[yy*w+xx]=mv}
  for(yy=0;yy<h;yy++)for(xx=0;xx<w;xx++){mv=255;for(kk=-1;kk<=1;kk++){pp=yy+kk;if(pp<0)pp=0;else if(pp>=h)pp=h-1;if(T[pp*w+xx]<mv)mv=T[pp*w+xx]}Mn[yy*w+xx]=mv}
  for(i=0;i<n;i++){
   if(Mn[i]>=Lf[i]-2)continue;
   fa=Lf[i]+(Mn[i]-Lf[i])*.55;sc2=Lf[i]>1?fa/Lf[i]:0;j4=i*4;
   d[j4]*=sc2;d[j4+1]*=sc2;d[j4+2]*=sc2;Lf[i]=fa;
  }
 }
 Lb=pdBlur(Lf,w,h,1);
 for(i=0;i<n;i++){
  dl=(Lf[i]-Lb[i])*ksh;if(dl>-1&&dl<1)continue;j4=i*4;
  r=d[j4]+dl;g=d[j4+1]+dl;b=d[j4+2]+dl;d[j4]=r<0?0:r>255?255:r;d[j4+1]=g<0?0:g>255?255:g;d[j4+2]=b<0?0:b>255?255:b;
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
 var k=Math.min(1,640/Math.max(c.width,c.height)),t=pdCanvas(Math.max(8,Math.round(c.width*k)),Math.max(8,Math.round(c.height*k)));
 t.getContext('2d').drawImage(c,0,0,t.width,t.height);return pdDeteksi(pdBacaGambar(t),false,true);
}
/* render akhir satu halaman: potong perspektif, filter, putar. rot 0/90/180/270 */
function pdHasil(src,cor,f,kec,kon,rot){
 var w=src.width,h=src.height,pts=pdPx(cor,w,h),wr;
 if(!pdKuadSah(pts,w,h))pts=pdPx(PD_PENUH,w,h);
 var u=pdUkuran(pts,PD_OUT,{x:w/2,y:h/2});wr=pdWarp(pdBacaGambar(src),pts,u.w,u.h);
 if(!wr)return null;
 wr=pdRapikan(wr);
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
/* ---------- OCR (Tesseract.js): teks di PDF bisa dicari dan disalin ----------
   Pustaka dimuat saat OCR dipakai (cdnjs, versi dipatok); mesin WebAssembly dan data bahasa Indonesia diunduh Tesseract.js dari
   jsdelivr dan tessdata.projectnaptha.com, lalu disimpan service worker untuk pemakaian berikutnya. Kata dikenali pada gambar halaman final
   (p.d); koordinat disimpan relatif 0..1 supaya tetap pas bila halaman dikecilkan. PDF memuat gambar asli dengan lapisan teks tak terlihat. */
var PD_OCR_JS='https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.2/tesseract.min.js',PD_OCR_BHS='ind',PD_OCR_MINYAKIN=35;
var pdOcrJanji=null,pdOcrPekerja=null;
function pdOcrPustaka(){
 if(window.Tesseract&&window.Tesseract.createWorker)return Promise.resolve(true);
 if(pdOcrJanji)return pdOcrJanji;
 pdOcrJanji=new Promise(function(res){
  var sc=document.createElement('script');sc.src=PD_OCR_JS;sc.integrity='sha384-x6URQJIpUembdvHMRULePqlNucmjbzA1M+zntAl+KLgR33ZB74jAO1gdQ1qqIEtc';sc.crossOrigin='anonymous';
  sc.onload=function(){var ok=!!(window.Tesseract&&window.Tesseract.createWorker);if(!ok)pdOcrJanji=null;res(ok)};
  sc.onerror=function(){pdOcrJanji=null;res(false)};
  document.head.appendChild(sc);
 });
 return pdOcrJanji;
}
function pdOcrPekerjaBuat(prog){
 if(pdOcrPekerja)return pdOcrPekerja;
 pdOcrPekerja=Promise.resolve(window.Tesseract.createWorker(PD_OCR_BHS,1,{logger:function(m){if(m&&typeof prog==='function')prog(m)}})).catch(function(e){pdOcrPekerja=null;throw e});
 return pdOcrPekerja;
}
function pdOcrAkhir(){
 var j=pdOcrPekerja;pdOcrPekerja=null;
 if(j)j.then(function(w){try{w.terminate()}catch(e){}},function(){});
}
/* kata dari hasil Tesseract (bentuk v5: data.words; cadangan: lines atau blocks), dengan kotak relatif 0..1 */
function pdOcrKata(data,w,h){
 var ws=[],out=[];
 if(!data)return out;
 if(data.words&&data.words.length)ws=data.words;
 else if(data.lines&&data.lines.length)data.lines.forEach(function(l){(l.words||[]).forEach(function(k){ws.push(k)})});
 else if(data.blocks)data.blocks.forEach(function(b){(b.paragraphs||[]).forEach(function(pa){(pa.lines||[]).forEach(function(l){(l.words||[]).forEach(function(k){ws.push(k)})})})});
 ws.forEach(function(k){
  var t=String(k&&k.text!=null?k.text:'').replace(/\s+/g,' ').trim(),b=k&&k.bbox,x0,y0,x1,y1;
  if(!t||!b)return;
  if(typeof k.confidence==='number'&&k.confidence<PD_OCR_MINYAKIN)return;
  x0=Math.max(0,b.x0/w);y0=Math.max(0,b.y0/h);x1=Math.min(1,b.x1/w);y1=Math.min(1,b.y1/h);
  if(x1>x0&&y1>y0)out.push({t:t,x0:x0,y0:y0,x1:x1,y1:y1});
 });
 return out;
}
/* lapisan teks tak terlihat (jsPDF renderingMode invisible), tiap kata di kotaknya; ukuran huruf disesuaikan lebar kata agar blok seleksi pas */
function pdLapisTeks(doc,ws,x,y,w,h){
 var pt=2.8346;
 try{doc.setFont('helvetica','normal')}catch(e){}
 ws.forEach(function(k){
  var t=String(k.t).replace(/[^\x20-\x7E\xA0-\xFF]/g,'?'),bw=(k.x1-k.x0)*w,bh=(k.y1-k.y0)*h,fs=Math.max(2,bh*pt*.85),tw;
  try{
   doc.setFontSize(fs);tw=doc.getTextWidth?doc.getTextWidth(t):0;
   if(tw>0){fs=Math.min(fs*1.6,Math.max(fs*.5,fs*bw/tw));doc.setFontSize(fs)}
   doc.text(t,x+k.x0*w,y+k.y1*h-bh*.2,{renderingMode:'invisible'});
  }catch(e){}
 });
}
/* OCR semua halaman yang belum dikenali; kembali ke daftar halaman (objek yang sama, diisi p.ow dan p.teks). Gagal = PDF tanpa teks. */
function pdOcrSemua(pages,prog){
 return pdOcrPustaka().then(function(ok){
  if(!ok){toast('OCR tidak bisa dimuat (periksa internet). PDF dibuat tanpa teks.');return pages}
  var i=0;
  function lagi(){
   if(i>=pages.length)return pages;
   var p=pages[i],no=++i;
   if(p.ow)return lagi();
   if(typeof prog==='function')prog('Mengenali teks… hal. '+no+'/'+pages.length);
   return pdOcrPekerjaBuat(function(m){
     if(typeof prog==='function'&&m.progress>=0&&m.progress<=1)prog('Mengenali teks… hal. '+no+'/'+pages.length+' ('+Math.round(m.progress*100)+'%)');
    }).then(function(wk){
     return pdMuat(p.d).then(function(c){
      if(!c)return;
      return wk.recognize(c).then(function(r){var dt=r&&r.data;p.ow=pdOcrKata(dt,p.w,p.h);p.teks=dt&&dt.text?String(dt.text).trim():''});
     });
    }).catch(function(){p.ow=[];p.teks=''}).then(lagi);
  }
  return Promise.resolve(lagi());
 },function(){return pages});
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
  if(p.ow&&p.ow.length)pdLapisTeks(doc,p.ow,x,y,w,h);
 });
 try{doc.setProperties({title:judul||'Dokumen pindai',subject:'Dokumen hasil pindai',creator:'KBM Praktik TBSM'})}catch(e){}
 return doc.output('datauristring').replace(/^data:application\/pdf;[^,]*base64,/,'data:application/pdf;base64,');
}
function pdKecilHal(p,k){
 return pdMuat(p.d).then(function(c){
  if(!c)return p;
  var t=pdCanvas(Math.max(1,Math.round(p.w*k)),Math.max(1,Math.round(p.h*k))),g=t.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,t.width,t.height);g.imageSmoothingQuality='high';g.drawImage(c,0,0,t.width,t.height);
  return {d:t.toDataURL('image/jpeg',.62),w:t.width,h:t.height,ow:p.ow,teks:p.teks};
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

/* kestabilan sudut antar-frame: selisih terbesar (relatif 0..1) dua set empat sudut */
function pdGeser(a,b){if(!a||!b||a.length!==4||b.length!==4)return 1;var m=0;for(var i=0;i<4;i++)m=Math.max(m,Math.abs(a[i].x-b[i].x),Math.abs(a[i].y-b[i].y));return m}
/* haluskan sudut dengan rata-rata bergerak agar garis hijau tidak bergetar; lompatan besar = mulai ulang */
function pdHaluskan(lama,baru){if(!lama||pdGeser(lama,baru)>.12)return baru.map(function(p){return {x:p.x,y:p.y}});return baru.map(function(p,i){return {x:lama[i].x*.55+p.x*.45,y:lama[i].y*.55+p.y*.45}})}

/* ================= 3. ANTARMUKA ================= */
var PD_IK={back:'<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5l-7 7 7 7\"/></svg>',x:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 bolt:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>',
 gal:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>'};
function pkScan(opt){
 opt=opt||{};
 var jdl=opt.judul||'Pindai surat perjanjian',batas=opt.batas||PD_BATAS;
 var pages=[],sel=-1,stream=null,busy=false,torch=false,cepat=false,ukuran='a4',ocr=false,modeDef='ajaib',antre=[],ed=null,pv=false,otomatis=false,sm=null,prevC=null,stab=0,armed=true,lastJepret=null,timer=0,rafEd=0,tc=null,
  ov=document.createElement('div');
 ov.className='pk-sc';ov.setAttribute('role','dialog');ov.setAttribute('aria-label',jdl);
 var chips=PD_FILTER.map(function(f){return '<button type="button" data-sc-f="'+f[0]+'" aria-pressed="false">'+f[1]+'</button>'}).join('');
 ov.innerHTML=
  '<div class="pk-sc-cam" data-sc="cam">'+
   '<div class="pk-sc-top"><button type="button" class="pk-sc-ic" data-sc="x" aria-label="Tutup">'+PD_IK.x+'</button><div class="pk-sc-jd"><b>'+esc(jdl)+'</b><span data-sc="cnt"></span></div><button type="button" class="pk-sc-ic pk-sc-auto" data-sc="auto" aria-label="Foto otomatis" aria-pressed="false" title="Foto otomatis saat dokumen diam">Auto</button><button type="button" class="pk-sc-ic" data-sc="torch" aria-label="Lampu kamera" aria-pressed="false" hidden>'+PD_IK.bolt+'</button></div>'+
   '<div class="pk-sc-view"><video playsinline muted autoplay data-sc="vid"></video><canvas class="pk-sc-gar" data-sc="gar" aria-hidden="true"></canvas><div class="pk-sc-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="pk-sc-hint" data-sc="hint" role="status">Menyalakan kamera…</div><div class="pk-sc-zoom" data-sc="zoom" hidden></div><div class="pk-sc-off" data-sc="off" hidden></div></div>'+
   '<div class="pk-sc-dock">'+
   '<div class="pk-sc-pgbar" data-sc="pgbar" hidden><button type="button" data-sc-a="pedit">Edit</button><button type="button" data-sc-a="pputar">Putar</button><button type="button" data-sc-a="pkiri" aria-label="Geser ke kiri">◀</button><button type="button" data-sc-a="pkanan" aria-label="Geser ke kanan">▶</button><button type="button" data-sc-a="phapus" class="pk-sc-bahaya">Hapus</button></div>'+
   '<div class="pk-sc-strip" data-sc="strip"></div>'+
   '<div class="pk-sc-bar"><button type="button" class="pk-sc-sd" data-sc="gal">'+PD_IK.gal+'<span>Galeri</span></button><button type="button" class="pk-sc-shut" data-sc="shot" aria-label="Ambil foto halaman" disabled><i></i></button>'+
   '<div class="pk-sc-mode" role="group" aria-label="Cara memproses foto"><button type="button" data-sc="tinjau" aria-pressed="true">Tinjau</button><button type="button" data-sc="cepat" aria-pressed="false">Cepat</button></div></div>'+
   '<div class="pk-sc-opsi"><label class="pk-sc-pil"><span>Ukuran PDF</span><select data-sc="ukuran" aria-label="Ukuran PDF"><option value="a4">A4</option><option value="asli">Asli</option></select></label><label class="pk-sc-pil"><span>OCR</span><select data-sc="ocr" aria-label="OCR, teks bisa dicari"><option value="0">Mati</option><option value="1">Aktif</option></select></label></div>'+
   '<div class="pk-sc-act"><button type="button" class="btn" data-sc="batal">Batal</button><button type="button" class="btn primary" data-sc="pdf" disabled>Buat PDF</button></div>'+
   '</div>'+
  '</div>'+
  '<div class="pk-sc-ed" data-sc="ed" hidden>'+
   '<div class="pk-sc-top"><button type="button" class="pk-sc-ic" data-sc="edx" aria-label="Batal edit">'+PD_IK.x+'</button><div class="pk-sc-jd"><b data-sc="edjd">Atur halaman</b><span data-sc="edsub"></span></div></div>'+
   '<div class="pk-sc-tabs" role="tablist"><button type="button" data-sc-tab="potong" aria-pressed="true">Potong</button><button type="button" data-sc-tab="filter" aria-pressed="false">Filter</button></div>'+
   '<div class="pk-sc-stage"><canvas data-sc="cv"></canvas></div>'+
   '<div class="pk-sc-tools" data-sc="tools"></div>'+
   '<div class="pk-sc-act"><button type="button" class="btn" data-sc="edbatal">Batal</button><button type="button" class="btn primary" data-sc="edok">Simpan halaman</button></div>'+
  '</div>'+
  '<div class=\"pk-sc-pv\" data-sc=\"pv\" hidden>'+
   '<div class=\"pk-sc-top\"><button type=\"button\" class=\"pk-sc-ic\" data-sc=\"pvx\" aria-label=\"Kembali ke kamera\">'+PD_IK.back+'</button><div class=\"pk-sc-jd\"><b>Pratinjau PDF</b><span data-sc=\"pvsub\"></span></div></div>'+
   '<div class=\"pk-sc-pvnote\" data-sc=\"pvnote\" hidden></div>'+
   '<div class=\"pk-sc-pvlist\" data-sc=\"pvlist\"></div>'+
   '<div class=\"pk-sc-act\"><button type=\"button\" class=\"btn\" data-sc=\"pvback\">Kembali</button><button type=\"button\" class=\"btn primary\" data-sc=\"pvok\">Simpan PDF</button></div>'+
  '</div>'+
  '<input type="file" accept="image/*" capture="environment" data-sc="fk" hidden><input type="file" accept="image/*" multiple data-sc="fg" hidden>';
 document.body.appendChild(ov);
 var $=function(k){return ov.querySelector('[data-sc="'+k+'"]')},vid=$('vid'),
  hint=function(t){$('hint').textContent=t},
  henti=function(){if(timer){clearTimeout(timer);timer=0}if(stream){stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}});stream=null}},
  tutup=function(){henti();pdOcrAkhir();if(document.removeEventListener)document.removeEventListener('keydown',onKey);ov.remove()},
  tampil=function(v){pv=v==='pv';$('cam').hidden=v!=='cam';$('ed').hidden=v!=='ed';$('pv').hidden=v!=='pv'},
  paint=function(){
   $('cnt').textContent=pages.length?pages.length+' dari '+PK_SCAN_HAL+' halaman':'Belum ada halaman';
   $('strip').innerHTML=pages.length?pages.map(function(p,i){return '<button type="button" class="pk-sc-th" data-sc-pg="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="Halaman '+(i+1)+'"><img src="'+esc(p.d)+'" alt=""><b>'+(i+1)+'</b></button>'}).join(''):'<span class="pk-sc-kosong">Halaman yang sudah difoto tampil di sini.</span>';
   var st=$('strip');if(st.scrollTo&&sel<0)st.scrollTo({left:st.scrollWidth});
   $('pgbar').hidden=sel<0||sel>=pages.length;
   $('pvok').disabled=!pages.length||busy;$('pvback').disabled=busy;$('pdf').disabled=!pages.length||busy;$('pdf').textContent=pages.length?'Buat PDF ('+pages.length+' hal.)':'Buat PDF';
   $('shot').disabled=!stream||busy||!!ed||pages.length+antre.length>=PK_SCAN_HAL;
  },
  minta=function(){
   if(!pages.length&&!ed&&!antre.length){tutup();return}
   var t='Tutup pemindai?\nHalaman yang belum dibuat PDF-nya akan hilang.';
   (typeof uiConfirm==='function'?uiConfirm(t,{ok:'Tutup'}):Promise.resolve(true)).then(function(ok){if(ok)tutup()});
  },
  onKey=function(e){if(e&&e.key==='Escape'){if(pv){if(!busy)tampil('cam')}else if(ed)batalEd();else minta()}},
  mati=function(msg){
   henti();ov.classList.remove('pk-ok');vid.hidden=true;$('gar').hidden=true;var o=$('off');o.hidden=false;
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
  if(!ed&&!busy&&!pv&&vid.videoWidth&&!vid.paused){
   try{
    var w=vid.videoWidth,h=vid.videoHeight,k=Math.min(1,240/Math.max(w,h));
    if(!tc)tc=pdCanvas(1,1);tc.width=Math.max(8,Math.round(w*k));tc.height=Math.max(8,Math.round(h*k));
    tc.getContext('2d').drawImage(vid,0,0,tc.width,tc.height);
    var r=pdDeteksi(pdBacaGambar(tc),true),cs=r.ok?r.c:null;
    if(cs){sm=pdHaluskan(sm,cs);stab=(prevC&&pdGeser(prevC,cs)<.025)?stab+1:0;prevC=cs;if(!armed&&lastJepret&&pdGeser(lastJepret,cs)>.12)armed=true}else{sm=null;prevC=null;stab=0;armed=true}
    gambarGaris(r.ok?{ok:true,c:sm}:r);ov.classList.toggle('pk-ok',!!r.ok);
    hint(!r.ok?'Mundurkan kamera sampai keempat tepi kertas terlihat':(otomatis&&armed?(stab>=2?'Tahan sebentar, memotret otomatis…':'Dokumen terdeteksi. Tahan kamera tetap diam.'):'Dokumen terdeteksi. Ketuk tombol bulat.'));
    if(otomatis&&armed&&r.ok&&stab>=3&&!$('shot').disabled){armed=false;lastJepret=cs;stab=0;jepret()}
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
   var zl=(cap.zoom&&cap.zoom.max)?[1,2,3].filter(function(z){return z>=(cap.zoom.min||1)&&z<=cap.zoom.max}):[];
   if(zl.length>1){var zb=$('zoom');zb.innerHTML=zl.map(function(z,i){return '<button type="button" data-sc-z="'+z+'" aria-pressed="'+(i===0)+'" aria-label="Zoom '+z+' kali">'+z+'×</button>'}).join('');zb.hidden=false}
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
  var u=pdUkuran(pts,PD_PREV,{x:ed.ps.width/2,y:ed.ps.height/2}),wp=pdWarp(pdBacaGambar(ed.ps),pts,u.w,u.h);
  if(!wp)return false;ed.wp=pdRapikan(wp);return true;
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
 var OPSI_KUNCI='tbsm.pindai.opsi';
 function simpanOpsi(){try{localStorage.setItem(OPSI_KUNCI,JSON.stringify({u:ukuran,o:ocr?1:0,c:cepat?1:0,a:otomatis?1:0}))}catch(e){}}
 try{var oo=JSON.parse(localStorage.getItem(OPSI_KUNCI)||'null');if(oo){ukuran=oo.u==='asli'?'asli':'a4';ocr=!!oo.o;cepat=!!oo.c;otomatis=!!oo.a;
  $('ukuran').value=ukuran;$('ocr').value=ocr?'1':'0';$('tinjau').setAttribute('aria-pressed',String(!cepat));$('cepat').setAttribute('aria-pressed',String(cepat));$('auto').setAttribute('aria-pressed',String(otomatis))}}catch(e){}
 $('auto').addEventListener('click',function(){otomatis=!otomatis;armed=true;stab=0;$('auto').setAttribute('aria-pressed',String(otomatis));simpanOpsi();toast(otomatis?'Foto otomatis aktif: tahan kamera di atas dokumen sampai terpotret.':'Foto otomatis mati.')});
 $('zoom').addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sc-z]');if(!b||!stream)return;var z=+b.getAttribute('data-sc-z'),tr=stream.getVideoTracks()[0];if(!tr)return;
  tr.applyConstraints({advanced:[{zoom:z}]}).then(function(){Array.prototype.forEach.call($('zoom').querySelectorAll('[data-sc-z]'),function(x){x.setAttribute('aria-pressed',String(x===b))})}).catch(function(){toast('Zoom tidak didukung perangkat ini.')})});
 $('tinjau').addEventListener('click',function(){if(cepat)toast('Mode Tinjau: atur potongan dan filter dulu sebelum halaman disimpan.');cepat=false;$('tinjau').setAttribute('aria-pressed','true');$('cepat').setAttribute('aria-pressed','false');simpanOpsi()});
 $('cepat').addEventListener('click',function(){cepat=true;$('tinjau').setAttribute('aria-pressed','false');$('cepat').setAttribute('aria-pressed','true');toast('Mode Cepat: potong otomatis, halaman langsung disimpan. Ketuk halaman untuk mengedit.');simpanOpsi()});
 $('ukuran').addEventListener('change',function(e){ukuran=e.target.value==='asli'?'asli':'a4';simpanOpsi()});
 $('ocr').addEventListener('change',function(e){ocr=e.target.value==='1';simpanOpsi()});
 function jepret(){
  if(!stream||busy||ed||pages.length+antre.length>=PK_SCAN_HAL)return;
  var w=vid.videoWidth,h=vid.videoHeight;if(!w||!h)return;
  /* bingkai video (720p-1080p) membuat cetak kecil kabur: ambil foto resolusi penuh sensor bila peramban mendukung (ImageCapture), cadangannya bingkai video */
  var c=pdCanvas(w,h);c.getContext('2d').drawImage(vid,0,0,w,h);
  try{if(navigator.vibrate)navigator.vibrate(18)}catch(e){}ov.classList.add('kilat');setTimeout(function(){ov.classList.remove('kilat')},140);
  var bingkai=function(){c.toBlob(function(b){if(b)masuk([b]);else toast('Foto gagal diambil.')},'image/jpeg',.92)};
  var tr=stream.getVideoTracks&&stream.getVideoTracks()[0];
  if(!(tr&&typeof window.ImageCapture==='function'&&tr.readyState==='live'))return bingkai();
  busy=true;hint('Mengambil foto resolusi penuh…');paint();
  var selesai=false,pakaiBingkai=function(){if(selesai)return;selesai=true;busy=false;bingkai()};
  var tm=setTimeout(pakaiBingkai,4000);
  try{
   new window.ImageCapture(tr).takePhoto().then(function(b){
    if(selesai)return;selesai=true;clearTimeout(tm);busy=false;
    if(b&&b.size>0)masuk([b]);else bingkai();
   }).catch(function(){clearTimeout(tm);pakaiBingkai()});
  }catch(e){clearTimeout(tm);pakaiBingkai()}
 }
 $('shot').addEventListener('click',jepret);
 ov.addEventListener('input',function(e){
  var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-sc');if(!ed||(k!=='kec'&&k!=='kon'))return;
  ed[k]=+t.value||0;gambarNanti();
 });
 ov.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-sc-pg],[data-sc-pv],[data-sc-tab],[data-sc-f],[data-sc-a]');if(!b)return;
  if(b.hasAttribute('data-sc-pv')){if(busy)return;var q=+b.getAttribute('data-sc-pv');if(q>=0&&q<pages.length){sel=q;tampil('cam');paint()}return}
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
  if(a==='pputar'){
   if(sel<0||busy)return;var p0=pages[sel],i0=sel;busy=true;hint('Memutar halaman…');paint();
   pdMuat(p0.src).then(function(c){busy=false;var np=c&&halaman(c,p0.src,p0.c,p0.f,p0.kec,p0.kon,(p0.rot+90)%360);if(np&&pages[i0]===p0)pages[i0]=np;else if(!np)toast('Halaman gagal diputar.');paint()});return;
  }
  if(a==='phapus'){if(sel>=0){pages.splice(sel,1);sel=Math.min(sel,pages.length-1);paint()}return}
  if(!ed)return;
  if(a==='oto'){var r=pdDeteksiCanvas(ed.src);ed.c=r.c;toast(r.ok?'Sudut kertas terdeteksi.':'Kertas tidak terdeteksi jelas. Geser titik secara manual.');gambarEd();return}
  if(a==='penuh'){ed.c=PD_PENUH.map(function(p){return {x:p.x,y:p.y}});gambarEd();return}
  if(a==='rot'){ed.rot=(ed.rot+90)%360;gambarEd();return}
  if(a==='reset'){ed.kec=0;ed.kon=0;ed.rot=0;ed.f='ajaib';pasangTab('filter')}
 });
 function ukur(n){return n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB'}
 function bukaPv(){
  if(!pages.length||busy||ed)return;
  var byt=0;pages.forEach(function(p){byt+=Math.round(((p.d||'').length)*.75)});
  $('pvsub').textContent=pages.length+' halaman · sekitar '+ukur(byt)+' · '+(ukuran==='asli'?'ukuran sesuai halaman':'A4')+(ocr?' · teks bisa dicari':'');
  var nt=$('pvnote');nt.hidden=byt<=batas;nt.textContent=byt>batas?'Perkiraan ukuran melewati batas '+ukur(batas)+'. Gambar akan dikecilkan otomatis saat disimpan, kualitas bisa turun sedikit.':'';
  $('pvlist').innerHTML=pages.map(function(p,i){
   var r=ukuran==='asli'?(p.w&&p.h?p.w+' / '+p.h:'210 / 297'):(p.w>p.h?'297 / 210':'210 / 297');
   return '<button type=\"button\" class=\"pk-sc-pvp\" data-sc-pv=\"'+i+'\" aria-label=\"Halaman '+(i+1)+' dari '+pages.length+'\"><span class=\"pk-sc-pvk\" style=\"aspect-ratio:'+r+'\"><img src=\"'+esc(p.d)+'\" alt=\"\"></span><span class=\"pk-sc-pvl\"><b>Halaman '+(i+1)+'</b><i>Ketuk untuk edit</i></span></button>'}).join('');
  $('pvlist').scrollTop=0;tampil('pv');paint();
 }
 var prog=function(t){$('pdf').textContent=t;$('pvok').textContent=t};
 function buatPdf(){
  if(!pages.length||busy||ed)return;
  busy=true;paint();prog('Menyiapkan PDF…');
  var gagal=function(m){busy=false;paint();prog('Simpan PDF');toast(m)};
  pdPustaka().then(function(ok){
   if(!ok)return gagal('Pustaka PDF belum termuat. Periksa internet lalu coba lagi.');
   var pakai=ocr?pdOcrSemua(pages,function(m){prog(m)}):Promise.resolve(pages);
   return pakai.then(function(){prog('Menyiapkan PDF…');return pdBuat(pages,ukuran,batas,jdl)}).then(function(d){
    if(!d)return gagal('PDF terlalu besar. Kurangi jumlah halaman atau pakai filter Hitam putih.');
    var n=pages.length,teks=ocr?pages.map(function(p){return p.teks||''}).filter(Boolean).join('\n\n'):'';busy=false;
    if(typeof opt.onPdf==='function'){tutup();opt.onPdf(d,n,teks);return}
    PK.pksPdf={data:d,hal:n,teks:teks};tutup();render();
   });
  }).catch(function(){gagal('PDF gagal dibuat.')});
 }
 $('pdf').addEventListener('click',bukaPv);
 $('pvok').addEventListener('click',buatPdf);
 $('pvback').addEventListener('click',function(){if(!busy){tampil('cam');paint()}});
 $('pvx').addEventListener('click',function(){if(!busy){tampil('cam');paint()}});
}
