/* Uji absen selfie kelas dan link report orangtua: node tools/uji-absen-selfie.mjs
   Bagian 1: aksi laporan di fungsi foto-drive dengan Appwrite dan Drive tiruan (cakupan token, rekap, privasi, foto, paginasi).
   Bagian 2: js/absen-selfie.js di sandbox (rekap sama dengan server, gerbang rombel, kartu Beranda, token). Kamera dan GPS asli tidak bisa diuji di sini. */
import fs from 'node:fs'; import vm from 'node:vm';
const T=(n,c,i)=>{console.log((c?'  ok   ':'  GAGAL ')+n+(c?'':' '+JSON.stringify(i)));if(!c)process.exitCode=1};

/* ---------- Appwrite dan Drive tiruan ---------- */
const DOCS={pkl_nilai:{},pkl_catat:{}};let tanpaIndeksTgl=false,panggilan=[];const ARSIP=[];
const jawab=(st,obj)=>({ok:st<400,status:st,json:async()=>obj,headers:{get:()=>'image/jpeg'},arrayBuffer:async()=>Buffer.from('FOTO-DRIVE')});
globalThis.fetch=async(url,opt)=>{
 url=String(url);panggilan.push(url);
 if(url.startsWith('https://oauth2.googleapis.com/token'))return jawab(200,{access_token:'tok',expires_in:3000});
 if(url.startsWith('https://www.googleapis.com/drive/v3/files?')){const q=decodeURIComponent(new URL(url).searchParams.get('q')||'');
  if(/mimeType='application\/vnd\.google-apps\.folder'/.test(q))return jawab(200,{files:[{id:'FOLDER1'}]});
  return jawab(200,{files:ARSIP.map(f=>({id:f.id,name:f.name}))})}
 if(url.includes('/drive/v3/files/ARS')&&url.includes('alt=media')){const f=ARSIP.find(f=>url.includes('/files/'+f.id+'?'));return f?{ok:true,status:200,text:async()=>JSON.stringify({dokumen:f.dokumen})}:jawab(404,{})}
 if(url.startsWith('https://www.googleapis.com/drive/v3/files/'))return url.includes('FILEHILANG')?jawab(404,{}):jawab(200,{});
 const u=new URL(url);const m=/collections\/([a-z_]+)\/documents(?:\/([^/?]+))?$/.exec(u.pathname);if(!m)return jawab(404,{message:'?'});
 const col=DOCS[m[1]];
 if(m[2]){const d=col[decodeURIComponent(m[2])];return d?jawab(200,d):jawab(404,{message:'tidak ada'})}
 let L=Object.values(col),lim=100,cur=null;
 for(const q of u.searchParams.getAll('queries[]')){const o=JSON.parse(q);
  if(o.method==='equal')L=L.filter(d=>o.values.includes(d[o.attribute]));
  else if(o.method==='greaterThanEqual'){if(tanpaIndeksTgl)return jawab(400,{message:'Index not found'});L=L.filter(d=>d[o.attribute]>=o.values[0])}
  else if(o.method==='lessThanEqual'){L=L.filter(d=>d[o.attribute]<=o.values[0])}
  else if(o.method==='limit')lim=o.values[0];else if(o.method==='cursorAfter')cur=o.values[0]}
 L.sort((a,b)=>a.$id.localeCompare(b.$id));if(cur){const i=L.findIndex(d=>d.$id===cur);L=L.slice(i+1)}
 return jawab(200,{documents:L.slice(0,lim)});
};
process.env.APPWRITE_ENDPOINT='https://x.test/v1';process.env.APPWRITE_FUNCTION_PROJECT_ID='p';process.env.GOOGLE_CLIENT_ID='a';process.env.GOOGLE_CLIENT_SECRET='b';process.env.GOOGLE_REFRESH_TOKEN='c';
const fn=await import('../functions/foto-drive/src/main.js');const lp=await import('../functions/foto-drive/src/laporan.js');
const jalan=async(body,hdr)=>{let out;const res={json:(o,st)=>{out={st:st||200,o}}};await fn.default({req:{bodyJson:body,headers:hdr||{'x-appwrite-key':'K'}},res,error:()=>{}});return out};
const TK='abcdefghij0123456789klmnopqrstuv',TK2='zzzzzzzzzz0123456789zzzzzzzzzzzz',TKX='kedaluwarsa0123456789abcdefghij',TKM='dicabut000123456789abcdefghijkl';
const ids=[{id:'s1',nama:'Ahmad'},{id:'s2',nama:'Budi'},{id:'s3',nama:'Citra'}];
const tautan=(id,p,jenis)=>{DOCS.pkl_nilai[id]={$id:id,jenis:jenis||'tautan',payload:JSON.stringify(p)}};
tautan(TK,{rb:'rb1',rn:'X TSM 1',sid:'',exp:Date.now()+864e5,aktif:true,ids});
tautan(TK2,{rb:'rb1',rn:'X TSM 1',sid:'s2',exp:Date.now()+864e5,aktif:true,ids:[ids[1]]});
tautan(TKX,{rb:'rb1',rn:'X TSM 1',exp:Date.now()-1000,aktif:true,ids});
tautan(TKM,{rb:'rb1',rn:'X TSM 1',exp:Date.now()+864e5,aktif:false,ids});
tautan('salahjenis0123456789abcdefghij',{rn:'X',exp:Date.now()+864e5,ids},'cek');
let n=0;const rec=(sid,tanggal,tipe,jam,x)=>{const id='r'+String(++n).padStart(4,'0');DOCS.pkl_catat[id]={$id:id,jenis:'absenkelas',sid,tanggal,payload:JSON.stringify(Object.assign({tipe,jam,foto:'drive:FILEDRIVE'+id,lokasi:'ya',lat:-6.9,lng:107.6,cat:''},x||{}))}};
/* 3 hari kelas: 2 Des (s1 masuk, s2 masuk terlambat, s3 sakit), 3 Des (s1 masuk, s2 izin), 4 Des (s1 masuk+pulang) */
rec('s1','2026-12-02','masuk','06:50');rec('s2','2026-12-02','masuk','07:20',{telat:true});rec('s3','2026-12-02','sakit','',{cat:'demam, surat dokter menyusul',foto:''});
rec('s1','2026-12-03','masuk','06:55');rec('s2','2026-12-03','izin','',{cat:'acara keluarga',foto:''});
rec('s1','2026-12-04','masuk','06:58');rec('s1','2026-12-04','pulang','15:10');
rec('s1','2026-11-30','masuk','06:50');
DOCS.pkl_catat.pkl1={$id:'pkl1',jenis:'absen',sid:'s1',tanggal:'2026-12-02',payload:JSON.stringify({tipe:'masuk',foto:'drive:FILEPKL'})};
rec('s9','2026-12-02','masuk','06:00');

console.log('Fungsi foto-drive: aksi laporan (tanpa login)');
let r=await jalan({action:'laporan',t:TK,minggu:'2026-11-30'});
T('link kelas: berhasil',r.st===200&&r.o.ok,r);
T('minggu belum diarsipkan: dibaca dari Appwrite',r.o.sumber==='appwrite'&&r.o.minggu==='2026-11-30'&&r.o.sampai==='2026-12-06',r.o);
T('hari kelas minggu itu = 4 (30 Nov, 2, 3, 4 Des)',r.o.hari===4,r.o.hari);
const A=r.o.siswa.find(s=>s.n==='Ahmad'),B=r.o.siswa.find(s=>s.n==='Budi'),C=r.o.siswa.find(s=>s.n==='Citra');
T('Ahmad H4 T0 A0',A.H===4&&A.T===0&&A.A===0,A);
T('Budi H1 T1 I1 A2',B.H===1&&B.T===1&&B.I===1&&B.A===2,B);
T('Citra S1 A3',C.S===1&&C.A===3&&C.H===0,C);
T('hanya minggu diminta (tidak ada catatan di luar 30 Nov - 6 Des)',r.o.rec.every(x=>x.tgl>='2026-11-30'&&x.tgl<='2026-12-06'),r.o.rec.length);
T('absen PKL dan siswa luar cakupan tidak ikut',r.o.rec.length===8,r.o.rec.length);
const js=JSON.stringify(r.o);
T('link kelas tidak memuat keterangan izin/sakit',!js.includes('demam')&&!js.includes('acara keluarga'),null);
T('koordinat GPS dan ID siswa tidak dikirim',!js.includes('107.6')&&!js.includes('"s1"')&&!js.includes('sid'),null);
r=await jalan({action:'laporan',t:TK2,minggu:'2026-11-30'});
T('link ortu: hanya satu siswa',r.o.siswa.length===1&&r.o.siswa[0].n==='Budi'&&r.o.ortu===true,r.o);
T('link ortu memuat keterangan izin anaknya saja',JSON.stringify(r.o).includes('acara keluarga')&&!JSON.stringify(r.o).includes('demam'),null);
const sama=['kedaluwarsa','dicabut','tidak ada','salah jenis','format salah'];
const gal=[await jalan({action:'laporan',t:TKX}),await jalan({action:'laporan',t:TKM}),await jalan({action:'laporan',t:'tidakada0123456789abcdefghij'}),await jalan({action:'laporan',t:'salahjenis0123456789abcdefghij'}),await jalan({action:'laporan',t:'../../x'})];
T('token salah/cabut/kedaluwarsa/jenis lain: 404 dengan pesan seragam',gal.every(g=>g.st===404&&g.o.error===gal[0].o.error),gal.map(g=>g.st+g.o.error));
T('tanpa token: ditolak',(await jalan({action:'laporan'})).st===404,null);
T('aksi tak dikenal: tamu 401, pengguna login 400',(await jalan({action:'hapus',t:TK})).st===401&&(await jalan({action:'hapus'},{'x-appwrite-key':'K','x-appwrite-user-id':'u1'})).st===400,null);
T('tanpa login pengguna tetap jalan (aksi laporan publik)',(await jalan({action:'laporan',t:TK},{'x-appwrite-key':'K'})).st===200,null);
T('pengguna login juga bisa memakai aksi laporan',(await jalan({action:'laporan',t:TK},{'x-appwrite-key':'K','x-appwrite-user-id':'u1'})).st===200,null);
for(const a of ['upload','getpkl','getpks','get','getsoal','ping','arsip-absen','absen-saya','baca-arsip','baca-arsip-pkl','baca-arsip-selfie','hapus-arsip']){const g=await jalan({action:a,docId:'x',fileId:'y',data:'z'},{'x-appwrite-key':'K'});T('tamu ditolak 401 untuk aksi lama: '+a,g.st===401,g)}
tanpaIndeksTgl=true;
r=await jalan({action:'laporan',t:TK,minggu:'2026-11-30'});
T('indeks tanggal belum ada: tetap jalan lewat saringan di fungsi',r.st===200&&r.o.hari===4&&r.o.rec.length===8,r.st);
tanpaIndeksTgl=false;
for(let i=0;i<230;i++)rec('s1','2025-01-06','izin','');
r=await jalan({action:'laporan',t:TK,minggu:'2025-01-06'});
T('paginasi lebih dari 100 dokumen terbaca semua',r.o.rec.length===230,r.o.rec.length);
r=await jalan({action:'laporan',t:TK,minggu:'2026-12-01'});
T('tanggal bukan Senin jatuh ke minggu berjalan (Senin, sumber Appwrite)',r.st===200&&/^\d{4}-\d{2}-\d{2}$/.test(r.o.minggu)&&new Date(r.o.minggu+'T00:00:00Z').getUTCDay()===1&&r.o.sumber==='appwrite',r.o.minggu);
r=await jalan({action:'laporan',t:TK});
T('tanpa minggu: minggu berjalan',r.st===200&&new Date(r.o.minggu+'T00:00:00Z').getUTCDay()===1,r.o.minggu);

console.log('Laporan mingguan: minggu terarsip dibaca dari Drive');
const arsDok=(id,sid,tgl,tipe,jam,x)=>({$id:id,jenis:'absenkelas',sid,tanggal:tgl,$updatedAt:'1',$createdAt:'0',payload:JSON.stringify(Object.assign({tipe,jam,foto:'drive:FILEDRIVEARS'+id,lokasi:'ya',cat:''},x||{}))});
ARSIP.push({id:'ARS1',name:'arsip-absen_selfie_2026-11-23_DF_X-TSM-1.json',dokumen:[arsDok('a1','s1','2026-11-24','masuk','06:50'),arsDok('a2','s2','2026-11-24','masuk','07:30',{telat:true}),arsDok('a3','s1','2026-11-25','masuk','06:55'),arsDok('a9','s9','2026-11-24','masuk','06:00')]});
panggilan=[];
r=await jalan({action:'laporan',t:TK,minggu:'2026-11-23'});
T('minggu terarsip: sumber Drive dan absen TIDAK dibaca dari Appwrite',r.st===200&&r.o.sumber==='drive'&&!panggilan.some(x=>/collections\/pkl_catat\/documents/.test(x)),{st:r.st,sumber:r.o&&r.o.sumber,p:panggilan.filter(x=>/pkl_catat/.test(x))});
{const a=r.o.siswa.find(s=>s.n==='Ahmad'),b=r.o.siswa.find(s=>s.n==='Budi'),c=r.o.siswa.find(s=>s.n==='Citra');
 T('rekap dari arsip: hari 2, Ahmad H2, Budi H1 T1 A1, Citra A2',r.o.hari===2&&a.H===2&&b.H===1&&b.T===1&&b.A===1&&c.A===2,r.o.siswa);}
T('arsip: siswa luar cakupan tidak ikut (3 catatan)',r.o.rec.length===3&&!JSON.stringify(r.o).includes('a9'),r.o.rec.length);
T('minggu lain tetap dari Appwrite walau ada arsip minggu lalu',(await jalan({action:'laporan',t:TK,minggu:'2026-11-30'})).o.sumber==='appwrite',null);
r=await jalan({action:'laporan-foto',t:TK,docId:'a1',tgl:'2026-11-24'});
T('foto minggu terarsip dibuka lewat penanda Drive di arsip',r.st===200&&/^data:image/.test(r.o.data),r);
T('foto terarsip tanpa tanggal: 404',(await jalan({action:'laporan-foto',t:TK,docId:'a1'})).st===404,null);
T('foto terarsip siswa luar cakupan: 404',(await jalan({action:'laporan-foto',t:TK,docId:'a9',tgl:'2026-11-24'})).st===404,null);
T('foto terarsip milik siswa lain pada link per siswa: 404',(await jalan({action:'laporan-foto',t:TK2,docId:'a1',tgl:'2026-11-24'})).st===404,null);
ARSIP.length=0;

console.log('Foto');
const idDok=Object.keys(DOCS.pkl_catat).find(k=>DOCS.pkl_catat[k].sid==='s1'&&DOCS.pkl_catat[k].tanggal==='2026-12-02'&&DOCS.pkl_catat[k].jenis==='absenkelas');
r=await jalan({action:'laporan-foto',t:TK,docId:idDok});
T('foto siswa dalam cakupan: data URL',r.st===200&&/^data:image\/jpeg;base64,/.test(r.o.data),r);
const idLuar=Object.keys(DOCS.pkl_catat).find(k=>DOCS.pkl_catat[k].sid==='s9');
T('foto siswa luar cakupan: 404',(await jalan({action:'laporan-foto',t:TK,docId:idLuar})).st===404,null);
T('foto milik siswa lain pada link per siswa: 404',(await jalan({action:'laporan-foto',t:TK2,docId:idDok})).st===404,null);
T('selfie PKL (jenis absen) tidak bisa diminta',(await jalan({action:'laporan-foto',t:TK,docId:'pkl1'})).st===404,null);
T('docId tidak valid: 400',(await jalan({action:'laporan-foto',t:TK,docId:'../x'})).st===400,null);
T('foto dengan token dicabut: 404',(await jalan({action:'laporan-foto',t:TKM,docId:idDok})).st===404,null);
DOCS.pkl_catat.inl={$id:'inl',jenis:'absenkelas',sid:'s1',tanggal:'2026-12-05',payload:JSON.stringify({tipe:'masuk',foto:'data:image/jpeg;base64,/9j/AAAA'})};
r=await jalan({action:'laporan-foto',t:TK,docId:'inl'});
T('foto tersimpan di database (tanpa Drive) ikut terbaca',r.st===200&&r.o.data==='data:image/jpeg;base64,/9j/AAAA',r);
DOCS.pkl_catat.jahat={$id:'jahat',jenis:'absenkelas',sid:'s1',tanggal:'2026-12-05',payload:JSON.stringify({tipe:'masuk',foto:'drive:../../etc'})};
T('penanda foto tidak sah ditolak',(await jalan({action:'laporan-foto',t:TK,docId:'jahat'})).st===404,null);

/* ---------- klien di sandbox ---------- */
console.log('Klien (js/absen-selfie.js)');
const noop=()=>{};const listeners={};
const S={user:{id:'s1',nama:'Ahmad',kelas:'X'},users:[]};let peran='siswa';
const SET=(ids,aktif)=>({id:'sk1',rb:'rb1',rn:'X TSM 1',ids,aktif,jamMasuk:'07:00'});
let sets=[SET(['s1','s2'],true)];
const ctx={console,JSON,Math,Date,Array,Object,String,Number,Error,Promise,Uint8Array,setTimeout,clearTimeout,encodeURIComponent,isNaN,
 S,PK:{D:{},loaded:false},PKC:{},pkPut:noop,pkList:k=>k==='selfiekelas'?sets:k==='absenkelas'?((ctx.PK.D||{}).absenkelas||[]):[],pkToday:()=>'2026-12-02',pkJam:()=>'06:55',pkParse:x=>x,pkLoadLocal:noop,pkFlush:async()=>{},pkSaveLocal:noop,pkUser:noop,pkById:noop,pkFotoSrc:()=>'',pkLoad:async()=>{},
 Cloud:{on:false},actRole:()=>peran,esc:s=>String(s),secHead:(i,t)=>'<h2>'+t+'</h2>',svg:()=>'',ICO:{},toast:noop,uid:()=>'x1',render:noop,
 viewBeranda:()=>'<section class="strip">NILAI</section><section class="tiles">PINTASAN</section>',viewAbsensi:()=>'<div>ABSEN</div>',
 location:{href:'https://k.github.io/praktik-tbsm/index.html?s=medina#masuk'},window:{crypto:globalThis.crypto},crypto:globalThis.crypto,
 navigator:{onLine:true},
 document:{addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f)},body:{contains:()=>false,appendChild:noop},createElement:()=>({}),querySelector:()=>null}};
ctx.window.AKSX=undefined;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/absen-selfie.js',import.meta.url),'utf8'),ctx);
const X=ctx.window.AKSX;
T('modul terpasang (AKSX)',!!X,null);
T('PKC.absenkelas ke pkl_catat, selfiekelas ke pkl',ctx.PKC.absenkelas==='pkl_catat'&&ctx.PKC.selfiekelas==='pkl',ctx.PKC);
T('norm: "X TSM 1", "x-tsm-1", "X TSM1" sama; "X TSM 2" beda',['X TSM 1','x-tsm-1','X TSM1'].every(s=>X.norm(s)==='XTSM1')&&X.norm('X TSM 2')!=='XTSM1',null);
T('terlambat setelah batas, tidak bila tepat batas atau batas kosong',X.telat('07:01','07:00')&&!X.telat('07:00','07:00')&&!X.telat('08:00','')&&!X.telat('','07:00'),null);
const cat=[['s1','2026-12-02','masuk',0],['s2','2026-12-02','masuk',1],['s3','2026-12-02','sakit',0],['s1','2026-12-03','masuk',0],['s2','2026-12-03','izin',0],['s1','2026-12-04','masuk',0],['s1','2026-12-04','pulang',0],['s1','2026-11-30','masuk',0]].map(([sid,tanggal,tipe,telat])=>({sid,tanggal,tipe,telat}));
const Rk=X.rekap(['s1','s2','s3'],cat,'2026-12'),Rs=lp.rekap(['s1','s2','s3'],cat.map(c=>Object.assign({},c)));
const dbulan=cat.filter(c=>c.tanggal.startsWith('2026-12'));const Rs2=lp.rekap(['s1','s2','s3'],dbulan);
T('rekap klien = rekap server',JSON.stringify(Rk.per)===JSON.stringify(Rs2.per)&&Rk.hari===Rs2.hari,[Rk,Rs2]);
T('rekap: masuk dan izin di hari yang sama dihitung hadir saja',X.rekap(['a'],[{sid:'a',tanggal:'2026-12-01',tipe:'izin'},{sid:'a',tanggal:'2026-12-01',tipe:'masuk'}],'2026-12').per.a.I===0,null);
const t1=X.token(),t2=X.token();
T('token acak 32 karakter huruf kecil/angka, unik',/^[a-z0-9]{32}$/.test(t1)&&t1!==t2,[t1,t2]);
T('token memenuhi pola yang diterima fungsi',/^[a-z0-9]{20,48}$/.test(t1),t1);
T('url laporan: folder aplikasi + laporan.html?t=',X.url(t1)==='https://k.github.io/praktik-tbsm/laporan.html?t='+t1,X.url(t1));
const bd=ctx.viewBeranda();
T('siswa anggota rombel aktif: kartu tepat di bawah ringkasan nilai, di atas pintasan',bd.indexOf('NILAI')<bd.indexOf('Kehadiran saya')&&bd.indexOf('Kehadiran saya')<bd.indexOf('PINTASAN'),bd);
T('kartu memuat Absen selfie dan Barcode saya dalam satu kartu',/aks-buka/.test(bd)&&/data-act="abme"/.test(bd)&&(bd.match(/class="card"/g)||[]).length===1,bd);
S.user={id:'s7',nama:'Lain',kelas:'X'};
T('siswa di luar rombel: tanpa kartu',!ctx.viewBeranda().includes('Kehadiran saya'),null);
S.user={id:'s1',nama:'Ahmad',kelas:'X'};sets=[SET(['s1'],false)];
T('rombel dinonaktifkan: tanpa kartu',!ctx.viewBeranda().includes('Kehadiran saya'),null);
sets=[SET(['s1'],true)];peran='guru';
T('guru tidak mendapat kartu siswa di Beranda',!ctx.viewBeranda().includes('Kehadiran saya'),null);
T('menu Absensi guru: kartu Absen selfie kelas di atas isi lama',ctx.viewAbsensi().startsWith('<div class="card">')&&ctx.viewAbsensi().includes('data-act="aks-staf"')&&ctx.viewAbsensi().endsWith('<div>ABSEN</div>'),null);
peran='siswa';
T('menu Absensi siswa: tidak ada kartu guru',!ctx.viewAbsensi().includes('aks-staf'),null);
const src=fs.readFileSync(new URL('../js/absen-selfie.js',import.meta.url),'utf8');
T('hanya aksi aks-* yang ditangani; aksi guru dijaga peran',/if\(!aksStafBoleh\(\)\)return;\n if\(a==='aks-simpan'\)/.test(src),null);
T('selfie hadir wajib dari kamera (capture=user) dan berkas lama >10 menit ditolak',/capture="user"/.test(src)&&/>600000/.test(src),null);
const css=fs.readFileSync(new URL('../css/absen-selfie.css',import.meta.url),'utf8');
const zOv=+((css.match(/\.aks-ov\{[^}]*z-index:(\d+)/)||[])[1]||0),zPick=+((css.match(/\.aks-ov~\.ui-ov\{z-index:(\d+)/)||[])[1]||0),zToast=+((css.match(/\.aks-ov~\.toast\{z-index:(\d+)/)||[])[1]||0);
T('lembar pilihan (dropdown) dan toast tampil di atas lembar absen selfie',zOv>0&&zPick>zOv&&zToast>zOv,{zOv,zPick,zToast});

/* ---------- titik sekolah: pilih di peta ---------- */
console.log('Pemilih titik sekolah di peta');
T('tempel koordinat Google Maps dipecah: "-6.9175, 107.6191", koma desimal, spasi',JSON.stringify(X.tempel('-6.9175, 107.6191'))==='[-6.9175,107.6191]'&&JSON.stringify(X.tempel('-6,9175 107,6191'))==='[-6.9175,107.6191]',[X.tempel('-6.9175, 107.6191'),X.tempel('-6,9175 107,6191')]);
T('tempel menolak angka tunggal, teks, dan di luar jangkauan',X.tempel('-6.9175')===null&&X.tempel('abc, def')===null&&X.tempel('95, 107')===null&&X.tempel('-6.9, 200')===null&&X.tempel('')===null,null);
T('tombol Pilih di peta, Hapus titik, dan aksi peta ada; aksi guru dijaga peran',/data-act="aks-peta"/.test(src)&&/data-act="aks-lokhapus"/.test(src)&&src.indexOf("if(a==='aks-peta')")>src.indexOf("if(!aksStafBoleh())return;"),null);
T('peta memakai pemuat Leaflet PKL (pkLeaflet), bukan salinan skrip lain',/typeof pkLeaflet==='function'\)return pkLeaflet\(cb\)/.test(src),null);
T('Escape saat peta terbuka tidak menutup lembar absen selfie di belakangnya',/\.pk-zoom,\.aks-peta/.test(src),null);
const zPeta=+((css.match(/\.aks-peta\{[^}]*z-index:(\d+)/)||[])[1]||0);
T('peta tampil di atas lembar, lembar pilihan, dan toast',zPeta>zPick&&zPeta>zToast&&zPeta>zOv,{zPeta,zPick,zToast,zOv});
{
 const mkEl=()=>{const el={ls:{},kids:{},value:'',textContent:'',className:'',innerHTML:'',removed:false,setAttribute(){},addEventListener(t,f){(el.ls[t]=el.ls[t]||[]).push(f)},remove(){el.removed=true},querySelector(q){return el.kids[q]||(el.kids[q]=mkEl())}};return el};
 let ovEl=null;const peta={};
 const mk={addTo(){return mk},on(ev,f){peta['mk'+ev]=f},setLatLng(c){peta.mkpos=c},getLatLng:()=>({lat:0,lng:0})};
 const ring={addTo(){return ring},setLatLng(){},setRadius(r){peta.ringR=r}};
 ctx.L={map:()=>({setView(c,z){peta.view=[c,z];return this},on(ev,f){peta[ev]=f},remove(){peta.removed=true},getZoom:()=>17,invalidateSize(){}}),tileLayer:()=>({addTo(){}}),marker:()=>mk,circle:(c,o)=>{peta.ringR=o.radius;return ring},divIcon:()=>({})};
 ctx.pkLeaflet=cb=>cb(true);
 ctx.document.createElement=()=>(ovEl=mkEl());ctx.document.body={contains:()=>true,appendChild:noop};ctx.document.removeEventListener=noop;
 X.state.mode='siswa';X.state.form={jamMasuk:'07:00',lat:'',lng:'',radius:50,tolak:'tandai'};
 X.peta();
 T('peta dibuka dengan radius form (50 m) dan titik awal bawaan bila kosong',peta.ringR===50&&Array.isArray(peta.view)&&peta.view[1]===14,peta);
 peta.click({latlng:{lat:-6.930709,lng:107.61876}});
 const rg=ovEl.kids['[data-akp="rad"]'];rg.value='120';rg.ls.input.forEach(f=>f());
 T('geser radius memperbarui lingkaran di peta',peta.ringR===120,peta.ringR);
 ovEl.kids['[data-akp="ok"]'].ls.click.forEach(f=>f());
 T('Gunakan titik ini mengisi lintang, bujur, radius di form dan menutup peta',X.state.form.lat===-6.930709&&X.state.form.lng===107.61876&&X.state.form.radius===120&&ovEl.removed&&peta.removed&&/Tekan tombol simpan/.test(X.state.lokMsg),{f:X.state.form,m:X.state.lokMsg});
 X.state.form={jamMasuk:'07:00',lat:'-6.9',lng:'107.6',radius:80,tolak:'tandai'};peta.removed=false;X.peta();
 T('peta dibuka di titik yang sudah tersimpan di form (zoom 17)',peta.view[0][0]===-6.9&&peta.view[0][1]===107.6&&peta.view[1]===17,peta.view);
 ovEl.kids['[data-akp="x"]'].ls.click.forEach(f=>f());
 T('Batal menutup peta tanpa mengubah form',ovEl.removed&&X.state.form.lat==='-6.9'&&X.state.form.radius===80,X.state.form);
 ctx.pkLeaflet=cb=>cb(false);X.peta();
 T('peta gagal dimuat (offline): pesan jelas, form tidak berubah',/Peta gagal dimuat/.test(ovEl.kids['[data-akp="info"]'].textContent)&&X.state.form.lat==='-6.9',ovEl.kids['[data-akp="info"]'].textContent);
}

console.log('Bagikan link kelas ke grup WhatsApp');
X.state.tautan=[{id:t1,rb:'rb1',rn:'X TSM 1',sid:''}];
const pg=X.pesanGrup(t1);
T('pesan grup memuat nama rombel dan link laporan, menyebut seluruh siswa',pg.includes('kelas X TSM 1')&&pg.includes('laporan.html?t='+t1)&&/seluruh siswa/.test(pg),pg);
T('tombol Bagikan ke grup hanya untuk link kelas (bukan Link ortu)',/\(x\.sid\?'':'<button[^\n]*aks-grup/.test(src),null);
T('aksi grup: konfirmasi privasi dan dijaga peran guru',/if\(a==='aks-grup'\)\{\n  var okg=[^\n]*confirm/.test(src)&&src.indexOf("if(a==='aks-grup')")>src.indexOf("if(!aksStafBoleh())return;"),null);

console.log('Form pengaturan mengikuti data tersimpan (bug: kembali ke awal tiap dibuka)');
{
 const saved={id:'sk1',rb:'rb1',rn:'X TSM 1',ids:['s1'],aktif:true,ts:5,lat:-6.930709,lng:107.61876,radius:50,tolak:'tolak',jamMasuk:'07:00'};
 const st=X.state;st.form=null;st.formSig='';st.dirty=0;sets=[];
 let f=X.sinkron('rb1',null);
 T('data belum dimuat: form bawaan (kosong, 150 m)',f.lat===''&&f.radius===150&&f.tolak==='tandai',f);
 sets=[saved];f=X.sinkron('rb1',saved);
 T('data tersimpan tiba setelah lembar dibuka: form diisi dari data (bukan menempel di bawaan)',f.lat===-6.930709&&f.lng===107.61876&&f.radius===50&&f.tolak==='tolak',f);
 st.dirty=1;f.radius=80;const saved2=Object.assign({},saved,{ts:9,radius:60});sets=[saved2];
 T('form yang sedang diedit pengguna tidak ditimpa data baru',X.sinkron('rb1',saved2).radius===80,null);
 st.dirty=0;st.form=null;
 T('sesudah disimpan (form direset, dirty 0), data baru dipakai',X.sinkron('rb1',saved2).radius===60,null);
 T('ganti rombel membangun form baru',X.sinkron('rb2',null).lat==='',null);
 T('semua ubahan form menandai dirty',(src.match(/aksFormUbah\(\)/g)||[]).length>=6,null);
 T('Simpan memakai form yang disinkronkan (bukan salinan bawaan yang basi)',/var F=aksFormSinkron\(rb,aksSetRb\(rb\)\),s=aksSetRb\(rb\),lat=/.test(src),null);
 T('tempel koordinat Google Maps di kolom Lintang ditangani',/k==='lat'&&AKS\.mode==='staf'&&aksStafBoleh\(\)\)\{var tp=aksTempel/.test(src),null);
}

console.log('Arsip mingguan di lembar guru (hemat bacaan Appwrite)');
{
 const st=X.state,A=X.arsip(),panggil=[];
 ctx.isStaff=()=>peran!=='siswa';ctx.schKode=()=>'DF';ctx.schNama=()=>'SMK DF';ctx.uiOk=()=>true;
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'e9',sid:'s1',tanggal:'2026-12-01'}];
 let resp={};ctx.ldCall=async(p)=>{panggil.push(p);const r=resp[p.action];if(r instanceof Error)throw r;return typeof r==='function'?r(p):r};
 st.mode='';ctx.Cloud.on=true;ctx.S.user={id:'adm',nama:'Admin'};
 st.buka=st.buka||{};st.buka.arsip=true;/* kartu arsip terlipat secara bawaan */
 peran='admin';const kad=X.kartuArsip();peran='guru';const kadGuru=X.kartuArsip();peran='admin';
 T('kartu arsip: admin tersambung server melihat tombol arsip, hapus, segarkan; guru tidak',kad.includes('data-act="aks-arsip"')&&kad.includes('data-act="aks-arhapus"')&&kad.includes('data-act="aks-arsegar"')&&kadGuru==='',null);
 T('minggu bawaan = Senin minggu lalu (2 Des 2026 -> 23 Nov); tanggal mana pun -> Senin',X.seninMg(null,true)==='2026-11-23'&&X.seninMg('2026-11-29')==='2026-11-23'&&X.seninMg('2026-11-30')==='2026-11-30',null);
 peran='admin';X.kartuArsip();X.arsip().L=[{id:'z1',sid:'s1',tanggal:'2026-11-17',tipe:'masuk',arsip:true},{id:'e1',sid:'s1',tanggal:'2026-11-24',tipe:'masuk',arsip:true}];
 peran='guru';const gabung=ctx.pkList('absenkelas').map(x=>x.id).sort().join();peran='siswa';const siswa=ctx.pkList('absenkelas').map(x=>x.id).sort().join();peran='admin';
 T('rekap guru: arsip digabung, catatan yang masih ada di Appwrite tidak ganda',gabung==='e1,e9,z1',gabung);
 T('siswa tidak ikut menerima arsip kelas',siswa==='e1,e9',siswa);
 /* Arsipkan: server dipanggil dengan jenis selfie, minggu, sekolah; lalu arsip dibaca ulang */
 resp['arsip-absen']={ok:true,jumlah:2,berkas:1,dibaca:2};resp['baca-arsip-selfie']={ok:true,dokumen:[{$id:'z1',sid:'s1',tanggal:'2026-11-17',payload:'{}'}],lanjut:null};
 X.arsip().mg='2026-11-23';X.arsipAksi('aks-arsip');await new Promise(r=>setTimeout(r,20));
 const ar=panggil.find(p=>p.action==='arsip-absen');
 T('Arsipkan: jenis selfie, minggu terpilih, sekolah; lalu arsip dibaca ulang',ar&&ar.jenis==='selfie'&&ar.minggu==='2026-11-23'&&ar.sekolah==='DF'&&panggil.some(p=>p.action==='baca-arsip-selfie'),panggil);
 T('hasil arsip dilaporkan (jumlah, berkas, dibaca dari Appwrite)',/2 catatan/.test(X.arsip().hasil)&&/Dibaca dari Appwrite: 2/.test(X.arsip().hasil),X.arsip().hasil);
 /* Hapus: arsip HARUS terbaca dulu; yang dihapus server dibuang dari data lokal; arsip tetap menutup lubangnya di rekap */
 panggil.length=0;resp['hapus-arsip']={ok:true,ids:['e1'],dihapus:1,sudah:0,berubah:0,gagal:0,lanjut:null};
 ctx.PK.D.absenkelas=[{id:'e1',sid:'s1',tanggal:'2026-11-24'},{id:'e9',sid:'s1',tanggal:'2026-12-01'}];
 X.arsipAksi('aks-arhapus');await new Promise(r=>setTimeout(r,30));
 const urut=panggil.map(p=>p.action).join(',');const hp=panggil.find(p=>p.action==='hapus-arsip');
 T('Hapus: arsip dibaca dulu, baru hapus (jenis selfie, sekolah)',urut.indexOf('baca-arsip-selfie')>-1&&urut.indexOf('baca-arsip-selfie')<urut.indexOf('hapus-arsip')&&hp.jenis==='selfie'&&hp.minggu==='2026-11-23'&&hp.sekolah==='DF',urut);
 T('Hapus: catatan terhapus dibuang dari data lokal, minggu berjalan tetap',ctx.PK.D.absenkelas.map(x=>x.id).join()==='e9',ctx.PK.D.absenkelas);
 T('Hapus: hasil dilaporkan',/1 catatan SMK DF dihapus sekarang/.test(X.arsip().hasil),X.arsip().hasil);
 /* arsip gagal dibaca: penghapusan dibatalkan, tidak ada panggilan hapus */
 panggil.length=0;resp['baca-arsip-selfie']=new Error('Drive down');
 X.arsipAksi('aks-arhapus');await new Promise(r=>setTimeout(r,30));
 T('arsip gagal dibaca: hapus dibatalkan, server tidak dipanggil untuk menghapus',!panggil.some(p=>p.action==='hapus-arsip')&&/Hapus gagal/.test(X.arsip().hasil),X.arsip().hasil);
 ctx.Cloud.on=false;peran='siswa';
 T('tombol arsip dijaga peran dan tidak ada di lembar siswa',/if\(!aksStafBoleh\(\)\)return;[\s\S]*aks-arsip'\|\|a==='aks-arhapus'/.test(src),null);
}

/* ---------- hemat kuota baca: siswa hanya membaca absen hari ini ---------- */
console.log('Hemat kuota baca (siswa)');
{
 peran='siswa';S.user={id:'s1',nama:'Ahmad',kelas:'X'};const calls=[];
 const Q={equal:(a,v)=>({m:'equal',a,v})};
 ctx.Appwrite={Query:Q};ctx.navigator.onLine=true;
 ctx.Cloud={on:true,db:{},list:async(col,q)=>{calls.push({col,q});return col==='pkl_catat'?[{id:'h1',sid:'s1',tanggal:'2026-12-02',jenis:'absenkelas',tipe:'masuk'}]:[]}};
 ctx.PK.D.absenkelas=[{id:'lama',sid:'s1',tanggal:'2026-11-20',jenis:'absenkelas',r:1,d:0}];ctx.PK.D.selfiekelas=[];
 X.state.t=0;X.state.hari='';X.state.busy=0;
 await X.muat();
 const c=calls.find(x=>x.col==='pkl_catat');
 const qs=c?c.q.map(o=>o.a+'='+o.v.join()).sort().join('|'):'';
 T('muat siswa: pkl_catat disaring sid, jenis absenkelas, dan tanggal hari ini',qs==='jenis=absenkelas|sid=s1|tanggal=2026-12-02',qs);
 T('muat siswa: riwayat lama yang sudah tersinkron tidak dipertahankan, absen hari ini masuk',ctx.PK.D.absenkelas.map(x=>x.id).join()==='h1',ctx.PK.D.absenkelas);
 calls.length=0;await X.muat();
 T('muat ulang dalam jeda 10 menit: tidak membaca database',calls.length===0,calls.length);
 X.state.t=Date.now()-11*60000;await X.muat();
 T('lewat 10 menit: membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 /* jam padat (pkJam tiruan = 06:55): jeda 2 menit */
 calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('jam padat 06.55: lewat 2 menit sudah membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 calls.length=0;X.state.t=Date.now()-60000;await X.muat();
 T('jam padat: baru 1 menit, belum membaca',calls.length===0,calls.length);
 ctx.pkJam=()=>'10:00';calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('di luar jam padat: 3 menit belum cukup (jeda 10 menit)',calls.length===0,calls.length);
 ctx.pkJam=()=>'14:15';calls.length=0;X.state.t=Date.now()-3*60000;await X.muat();
 T('jam padat pulang 14.15: lewat 2 menit membaca lagi',calls.some(x=>x.col==='pkl_catat'),calls.length);
 ctx.pkJam=()=>'06:55';
 calls.length=0;X.state.hari='2026-12-01';X.state.t=Date.now();await X.muat();
 T('tanggal berganti: segera membaca lagi walau jeda belum habis',calls.some(x=>x.col==='pkl_catat'),calls.length);
 calls.length=0;await X.muat(true);
 T('muat paksa (force) tetap membaca',calls.some(x=>x.col==='pkl_catat'),calls.length);
 const sp=fs.readFileSync(new URL('../js/pkl.js',import.meta.url),'utf8');
 T('menu PKL siswa: pkl_catat hanya jenis absen dan jurnal (absen kelas tidak ikut terbaca)',/\['pkl_catat',\[Q\.equal\('sid',\[me\]\),Q\.equal\('jenis',\['absen','jurnal'\]\)\]\]/.test(sp),null);
 T('pkLoad siswa tidak mengosongkan absen kelas dan setelan kelas yang dimuat absen-selfie.js',/if\(!staf&&\(k==='absenkelas'\|\|k==='selfiekelas'\)\)return;/.test(sp),null);
 ctx.Cloud={on:false};
}

/* ---------- lembar guru dibuat ringkas ---------- */
console.log('Lembar guru ringkas');
{
 const ov={innerHTML:'',scrollTop:0,querySelectorAll:()=>[],querySelector:()=>null,setAttribute:()=>{},remove:()=>{}};
 X.state.ov=null;X.state.rb='';ctx.document.createElement=()=>ov;ctx.document.body={contains:()=>true,appendChild:()=>{}};
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c']}];ctx.pkUser=id=>({nama:'Siswa '+id.toUpperCase()});ctx.Cloud={on:false};
 const setAsli=sets.splice(0,sets.length,{id:'s1',rb:'XTSM1',ids:['a','b','c'],aktif:true,jamMasuk:'07:00',radius:50});
 const hari=ctx.pkToday();ctx.PK.D.absenkelas=[{id:'r1',sid:'a',tanggal:hari,tipe:'masuk',jam:'06:50'}];
 X.state.tgl=hari;X.state.bulan=hari.slice(0,7);X.state.tautan=[];X.state.buka={};X.state.dirty=0;X.state.msg='';
 X.renderStaf();let h=ov.innerHTML;
 T('pengaturan terlipat: tidak ada kolom lintang/radius, ada ringkasan',!/data-aksf="lat"/.test(h)&&/Aktif · 3 siswa/.test(h),null);
 T('selfie harian: ringkasan "1 dari 3 siswa sudah absen"',/1 dari 3 siswa sudah absen/.test(h),null);
 T('selfie harian: yang belum absen tidak dibuat baris "Belum ada catatan"',!/Belum ada catatan/.test(h)&&/Belum absen \(2\)/.test(h)&&!/Siswa B, Siswa C/.test(h),null);
 T('arsip dan link terlipat, tombol Link ortu tetap di rekap',/data-v="link"/.test(h)&&!/Buat link kelas/.test(h)&&/data-act="aks-link"/.test(h),null);
 ctx.ymd=t=>new Date(t).toISOString().slice(0,10);
 X.state.tautan=[{id:'tk1',rb:'XTSM1',sid:'a',ts:Date.now(),exp:Date.now()+86400000},{id:'tk2',rb:'XTSM1',sid:'b',ts:1,exp:Date.now()-1000}];X.state.buka={};X.renderStaf();h=ov.innerHTML;
 T('rekap: siswa dengan link berlaku punya Salin dan WA langsung di barisnya (tanpa menggulir)',/data-act="aks-salin" data-v="tk1"/.test(h)&&/data-act="aks-wa" data-v="tk1"/.test(h),null);
 T('rekap: link kedaluwarsa atau belum ada tetap tombol Link (buat baru)',/data-act="aks-link" data-v="b"/.test(h)&&/data-act="aks-link" data-v="c"/.test(h)&&!/data-v="tk2"/.test(h),null);
 X.state.tautan=[];
 X.state.buka={belum:true,set:true,link:true};X.renderStaf();h=ov.innerHTML;
 T('dibuka: daftar belum absen satu baris, pengaturan dan link tampil',/Siswa B, Siswa C/.test(h)&&/data-aksf="lat"/.test(h)&&/Buat link kelas/.test(h),null);
 X.state.buka={};X.state.msg='gagal';X.renderStaf();
 T('ada pesan galat: bagian link terbuka otomatis',/Buat link kelas/.test(ov.innerHTML),null);
 /* jam HP vs waktu terima server */
 const tw=(dibuat,tanggal,jam,extra)=>X.tandaWaktu(Object.assign({dibuat,tanggal,jam},extra||{}));
 T('waktu: jam HP cocok dengan server (WIB) tidak diberi tanda',tw('2026-12-02T23:50:00Z','2026-12-03','06:55')==='',null);
 T('waktu: selisih >15 menit diberi tanda Periksa jam (jam HP dimundurkan)',/Periksa jam/.test(tw('2026-12-02T23:50:00Z','2026-12-03','06:30')),null);
 T('waktu: tanggal HP beda dengan server diberi tanda Periksa tanggal',/Periksa tanggal/.test(tw('2026-12-02T23:50:00Z','2026-12-02','06:50')),null);
 T('waktu: tanpa waktu server (belum tersinkron) atau data uji tidak diberi tanda',tw(undefined,'2026-12-03','06:50')===''&&tw('2026-12-02T23:50:00Z','2026-12-03','06:00',{uji:1})==='',null);
 ctx.PK.D.absenkelas=[{id:'r1',sid:'a',tanggal:hari,tipe:'masuk',jam:'06:30',dibuat:new Date(Date.parse(hari+'T00:00:00Z')-7*3600000+(6*60+55)*60000).toISOString()}];
 X.state.buka={};X.renderStaf();
 T('lembar guru: baris siswa yang jamnya tidak cocok ditandai dan dihitung "perlu dicek"',/Periksa jam: tercatat 06:30, diterima server 06:55/.test(ov.innerHTML)&&/1 perlu dicek/.test(ov.innerHTML),null);
 /* peringatan daftar siswa tidak sinkron */
 ctx.PK.D.absenkelas=[];X.state.buka={};X.renderStaf();
 T('daftar siswa sama dengan anggota rombel dan tidak ada absen di luar daftar: tanpa peringatan',!/Perlu diperiksa/.test(ov.innerHTML),null);
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','d']}];X.renderStaf();
 T('anggota rombel berubah: peringatan "1 siswa baru, 1 tidak lagi" dengan tombol Perbarui daftar siswa',/Perlu diperiksa/.test(ov.innerHTML)&&/1 siswa baru, 1 tidak lagi di rombel/.test(ov.innerHTML)&&/data-act="aks-simpan">Perbarui daftar siswa/.test(ov.innerHTML),null);
 ctx.abPilihan=()=>[{key:'XTSM1',nama:'X TSM-1',ids:['a','b','c']}];
 ctx.PK.D.absenkelas=[{id:'z1',sid:'z',nama:'Zed',rb:'XTSM1',tanggal:hari,tipe:'masuk',jam:'06:50'},{id:'z2',sid:'y',nama:'Beda Kelas',rb:'LAIN',tanggal:hari,tipe:'masuk',jam:'06:50'}];X.renderStaf();
 T('absen hari ini dari siswa rombel ini yang tidak ada di daftar: disebut namanya; siswa rombel lain tidak',/1 siswa absen pada tanggal ini tetapi tidak ada di daftar[^<]*Zed/.test(ov.innerHTML)&&!/Beda Kelas/.test(ov.innerHTML),null);
 ctx.PK.D.absenkelas=[];
 /* baca langsung catatan satu tanggal dari server */
 {
  const asliParse=ctx.pkParse,asliCloud=ctx.Cloud;let qd=null;
  ctx.pkParse=d=>{const o=JSON.parse(d.payload||'{}');o.id=d.$id;o.sid=d.sid;o.tanggal=d.tanggal;o.jenis=d.jenis;o.r=1;o.d=0;return o};
  const mk=(id,sid,tipe,jam)=>({$id:id,sid,tanggal:hari,jenis:'absenkelas',payload:JSON.stringify({tipe,jam,rb:'XTSM1'})});
  ctx.Cloud={on:true,db:{},lcBersih(){},list:async(c,q)=>{qd=q;return [mk('m1','a','masuk','10:32'),mk('m2','b','masuk','10:33'),mk('p1','a','pulang','11:33')]}};
  ctx.PK.D.absenkelas=[{id:'lama',sid:'c',tanggal:hari,tipe:'masuk',jam:'09:00',r:1,d:0},{id:'lok',sid:'c',tanggal:hari,tipe:'pulang',jam:'12:00',r:0,d:0}];
  await X.muatHari(hari);
  const idsK=ctx.PK.D.absenkelas.map(x=>x.id).sort().join();
  T('baca hari dari server: catatan server masuk, yang tersinkron tapi tidak ada di server dibuang, yang belum terkirim dipertahankan',idsK==='lok,m1,m2,p1',idsK);
  T('baca hari: memakai saringan jenis absenkelas dan tanggal',!!qd&&qd.some(o=>o.a==='jenis')&&qd.some(o=>o.a==='tanggal'&&o.v[0]===hari),qd);
  X.state.mode='staf';X.state.segarT=Date.now();X.state.segarMsg='';X.state.buka={};X.renderStaf();
  T('keterangan menampilkan jumlah dari server: 3 catatan (2 masuk, 1 pulang)',/server mengembalikan 3 catatan tanggal[^<]*\(2 masuk, 1 pulang\)/.test(ov.innerHTML),null);
  ctx.Cloud={on:true,db:{},lcBersih(){},list:async()=>{throw new Error('izin ditolak')}};await X.muatHari(hari);
  T('baca hari gagal: pesan galat tampil, data lokal tidak hilang',/gagal dibaca dari server: izin ditolak/.test((X.renderStaf(),ov.innerHTML))&&ctx.PK.D.absenkelas.length===4,ctx.PK.D.absenkelas.length);
  ctx.pkParse=asliParse;ctx.Cloud=asliCloud;ctx.PK.D.absenkelas=[];X.state.hariN=null;X.state.hariErr='';X.state.segarMsg='';X.state.segarT=0;X.state.mode='';
 }
 /* tombol Segarkan dan keterangan waktu pembaruan */
 X.state.mode='staf';X.state.segarT=0;X.state.segarMsg='';X.state.buka={};X.renderStaf();
 T('lembar guru: ada tombol Segarkan dan keterangan "Memuat data…" sebelum ada pembaruan',/data-act="aks-segar"[^>]*>Segarkan/.test(ov.innerHTML)&&/Memuat data…/.test(ov.innerHTML),null);
 let nLoad=0;ctx.PK.err=[];ctx.pkLoad=async()=>{nLoad++};ctx.toast=()=>{};
 await X.segar();
 T('Segarkan: memanggil pkLoad dan mencatat waktu "Diperbarui pukul 06:55"',nLoad===1&&/Diperbarui pukul 06:55/.test(ov.innerHTML),ov.innerHTML.slice(0,300));
 await X.segar();
 T('Segarkan dua kali berturut-turut: yang kedua ditahan (baru saja diperbarui)',nLoad===1,nLoad);
 X.state.segarT=Date.now()-60000;ctx.pkLoad=async()=>{ctx.PK.err=['pkl_catat: gagal']};await X.segar();
 T('Segarkan gagal sebagian: waktu tidak diperbarui, tampil peringatan',/Sebagian data gagal dimuat/.test(ov.innerHTML)&&X.state.segarT<Date.now()-50000,null);
 X.state.segarT=Date.now()-60000;ctx.pkLoad=async()=>{ctx.PK.err=['Offline: memakai salinan terakhir di perangkat.']};await X.segar();
 T('Segarkan saat offline: tampil "Offline" dan waktu terakhir berhasil',/Offline: menampilkan data terakhir/.test(ov.innerHTML)&&/Terakhir berhasil pukul/.test(ov.innerHTML),null);
 ctx.PK.err=[];ctx.pkLoad=async()=>{};X.state.segarT=0;X.state.segarMsg='';X.state.mode='';
 X.state.msg='';sets.splice(0,sets.length,...setAsli);
}
console.log(process.exitCode?'\nADA YANG GAGAL':'\nSemua lulus');
