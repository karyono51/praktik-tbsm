/* absen-selfie.js: Absen selfie kelas (mis. rombel X TSM 1), mengacu pada absen selfie PKL (js/pkl.js), plus link report untuk orangtua/wali.
   Siswa: kartu "Kehadiran saya" di Beranda, tepat di bawah ringkasan nilai, menyatu dengan tombol Barcode saya. Kartu hanya muncul bila siswa
          terdaftar di rombel yang diaktifkan guru. Absen Masuk/Pulang memakai selfie langsung dari kamera, jam perangkat, dan GPS; Izin/Sakit boleh tanpa foto.
   Guru/admin: kartu "Absen selfie kelas" di menu Absensi membuka lembar: pengaturan (rombel, jam batas masuk, zona sekolah), rekap bulanan,
          foto harian, dan Link report (halaman laporan.html, tanpa login, lewat fungsi laporan-ortu).
   Penyimpanan (tanpa koleksi baru): pkl_catat jenis 'absenkelas' (dibuat siswa, selfie ke Drive lewat foto-drive seperti absen PKL),
   pkl jenis 'selfiekelas' (pengaturan per rombel, dibaca semua pengguna login), pkl_nilai jenis 'tautan' (id dokumen = token link, hanya guru/admin). */
(function(){
if(typeof PK==='undefined'||typeof PKC==='undefined'||typeof pkPut!=='function')return;
PKC.absenkelas='pkl_catat';PKC.selfiekelas='pkl';
if(!PK.D.absenkelas)PK.D.absenkelas=[];
if(!PK.D.selfiekelas)PK.D.selfiekelas=[];
var AKS_DEF='XTSM1',AKS_JEDA=10*60000,AKS_JEDA_PADAT=2*60000,AKS_PADAT=[['06:30','07:00'],['14:00','14:30']],AKS_TIPE={masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'};
var AKS={t:0,busy:0,local:0,sig:'',ov:null,rb:'',bulan:'',tgl:'',f:null,msg:'',gps:null,gpsMsg:'',tautan:[],tautanMuat:0,durasi:30,form:null,formSig:'',dirty:0,lokMsg:'',tm:0,tries:0,hari:'',buka:{},segarT:0,segarBusy:0,segarMsg:'',hariN:null,hariErr:''};

/* ---------- logika murni (diuji di tools/uji-absen-selfie.mjs) ---------- */
function aksNorm(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function aksTelat(jam,batas){return !!(batas&&/^\d{2}:\d{2}$/.test(batas)&&/^\d{2}:\d{2}$/.test(jam||'')&&jam>batas)}
/* Rekap bulanan: hari kelas = tanggal yang ada siswa masuk. Satu status per siswa per hari (masuk > izin > sakit). Alpa = hari kelas tanpa status. */
function aksRekap(ids,recs,bulan){
 var set={},st={},hari={},per={};
 ids.forEach(function(i){set[i]=1;per[i]={H:0,T:0,I:0,S:0,A:0}});
 var rank={masuk:3,izin:2,sakit:1};
 recs.forEach(function(r){
  if(!set[r.sid]||String(r.tanggal).slice(0,7)!==bulan||!rank[r.tipe])return;
  var k=r.sid+'|'+r.tanggal,c=st[k];
  if(!c||rank[r.tipe]>rank[c.tipe]||(r.tipe==='masuk'&&c.tipe==='masuk'&&r.telat&&!c.telat))st[k]={tipe:r.tipe,telat:!!r.telat};
  if(r.tipe==='masuk')hari[r.tanggal]=1;
 });
 var hk=Object.keys(hari);
 Object.keys(st).forEach(function(k){var sid=k.split('|')[0],c=st[k],p=per[sid];
  if(c.tipe==='masuk'){p.H++;if(c.telat)p.T++}else if(c.tipe==='izin')p.I++;else p.S++});
 ids.forEach(function(i){var n=0;hk.forEach(function(t){if(st[i+'|'+t])n++});per[i].A=hk.length-n});
 return {hari:hk.length,per:per};
}
function aksToken(){
 var a=new Uint8Array(24),s='',i;
 if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else for(i=0;i<24;i++)a[i]=Math.floor(Math.random()*256);
 for(i=0;i<24;i++)s+=(a[i]%36).toString(36);
 return s+Date.now().toString(36).slice(-8);
}
function aksUrl(tok){var b=location.href.split('#')[0].split('?')[0];b=b.slice(0,b.lastIndexOf('/')+1);return b+'laporan.html?t='+encodeURIComponent(tok)}
window.AKSX={norm:aksNorm,telat:aksTelat,rekap:aksRekap,token:aksToken,url:aksUrl,tempel:aksTempel,sinkron:aksFormSinkron,arsip:function(){return AKA},kartuArsip:aksKartuArsip,arsipAksi:aksArsipAksi,seninMg:aksSenin,pesanGrup:aksPesanGrup,peta:aksPeta,state:AKS,sets:aksSets,setSiswa:aksSetSiswa,muat:aksMuatSiswa,renderStaf:aksRenderStaf,tandaWaktu:aksTandaWaktu,muatHari:aksMuatHari,segar:aksSegar,catatSegar:aksCatatSegar};

/* ---------- data ---------- */
function aksSets(){return pkList('selfiekelas').filter(function(x){return x.aktif!==false})}
function aksSetSiswa(){var me=S.user&&S.user.id;return aksSets().filter(function(s){return (s.ids||[]).indexOf(me)>-1})[0]||null}
function aksGabung(k,docs){
 var neu=docs.map(pkParse),ada={};neu.forEach(function(o){ada[o.id]=1});
 PK.D[k]=neu.concat(PK.D[k].filter(function(x){return (!x.r||x.d)&&!ada[x.id]}));
}
async function aksMuatSiswa(force){
 if(AKS.busy||!S.user||actRole()!=='siswa')return;
 /* hemat kuota baca: muat ulang paling cepat tiap aksJeda() (2 menit di jam padat, 10 menit di luar), atau segera bila tanggal berganti */
 if(!force&&AKS.hari===pkToday()&&Date.now()-AKS.t<aksJeda())return;
 AKS.busy=1;
 try{
  if(!AKS.local){AKS.local=1;pkLoadLocal()}
  if(Cloud.on&&Cloud.db&&navigator.onLine!==false&&typeof Appwrite!=='undefined'){
   await pkFlush();
   var Q=Appwrite.Query,me=S.user.id;
   var a=await Cloud.list('pkl',[Q.equal('jenis',['selfiekelas'])]);
   /* kartu Beranda hanya memakai absen hari ini: baca 1-3 dokumen, bukan seluruh riwayat */
   var b=await Cloud.list('pkl_catat',[Q.equal('sid',[me]),Q.equal('jenis',['absenkelas']),Q.equal('tanggal',[pkToday()])]);
   aksGabung('selfiekelas',a);aksGabung('absenkelas',b.filter(function(d){return d.jenis==='absenkelas'}));
   pkSaveLocal();
  }
 }catch(e){}
 finally{
  AKS.busy=0;AKS.t=Date.now();AKS.hari=pkToday();
  var sig=JSON.stringify([!!aksSetSiswa(),pkList('absenkelas').filter(function(x){return x.sid===S.user.id}).length]);
  if(sig!==AKS.sig){AKS.sig=sig;if(!AKS.ov&&typeof render==='function')try{render()}catch(e){}}
 }
}
/* jam padat selfie (masuk 06.30-07.00, pulang 14.00-14.30): muat ulang tiap 2 menit; di luar itu tiap 10 menit */
function aksJeda(){var j=pkJam();return AKS_PADAT.some(function(w){return j>=w[0]&&j<=w[1]})?AKS_JEDA_PADAT:AKS_JEDA}
function aksHariIni(){var me=S.user.id,t=pkToday();return pkList('absenkelas').filter(function(x){return x.sid===me&&x.tanggal===t})}

/* ---------- kartu Beranda siswa (di bawah ringkasan nilai) ---------- */
function aksKartu(st){
 AKS.rnSaya=st&&st.rn?String(st.rn):'';
 var A=aksHariIni(),m=A.filter(function(x){return x.tipe==='masuk'})[0],p=A.filter(function(x){return x.tipe==='pulang'})[0],iz=A.filter(function(x){return x.tipe==='izin'||x.tipe==='sakit'})[0];
 var s='<span class="pill plain">Belum absen hari ini</span>';
 if(m||p||iz){s=(m?'<span class="pill '+(m.telat?'warn':'ok')+'">Masuk '+esc(m.jam||'')+(m.telat?' · terlambat':'')+'</span> ':'')+(p?'<span class="pill ok">Pulang '+esc(p.jam||'')+'</span> ':'')+(iz?'<span class="pill warn">'+esc(AKS_TIPE[iz.tipe])+'</span>':'')}
 return '<section class="aks-kartu" aria-label="Kehadiran saya">'+secHead('absensi','Kehadiran saya')+
  '<div class="card"><div class="row sb"><div class="grow"><b>'+esc(st.rn||'Kelas')+'</b><div class="note">'+esc(pkToday())+'</div></div><div class="aks-st">'+s+'</div></div>'+
  '<div class="aks-two"><button type="button" class="btn primary" data-act="aks-buka">'+svg(ICO.camera||'',18)+' Absen selfie</button>'+
  '<button type="button" class="btn" data-act="abme">'+svg(ICO.barcode||'',18)+' Barcode saya</button></div></div></section>';
}
if(typeof viewBeranda==='function'){
 var _vbAks=viewBeranda;
 viewBeranda=function(){
  var h=_vbAks.apply(this,arguments);
  try{
   if(S.user&&actRole()==='siswa'){
    aksMuatSiswa();
    var st=aksSetSiswa();
    if(st){var i=h.indexOf('</section>');if(i>-1)h=h.slice(0,i+10)+aksKartu(st)+h.slice(i+10)}
   }
  }catch(e){}
  return h;
 };
}

/* ---------- lembar absen selfie (siswa) ---------- */
function aksOv(){
 if(AKS.ov&&document.body.contains(AKS.ov))return AKS.ov;
 var o=document.createElement('div');o.className='aks-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 document.body.appendChild(o);AKS.ov=o;return o;
}
function aksTutup(){if(AKS.ov){AKS.ov.remove();AKS.ov=null}if(AKS.tm){clearTimeout(AKS.tm);AKS.tm=0}AKS.form=null;AKS.dirty=0;AKS.formSig='';AKS.mode='';try{if(typeof render==='function')render()}catch(e){}}
function aksGps(){
 AKS.gps=null;
 if(!navigator.geolocation){AKS.gpsMsg='Perangkat tidak mendukung lokasi.';return}
 AKS.gpsMsg='Mengambil lokasi…';
 navigator.geolocation.getCurrentPosition(function(p){AKS.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};AKS.gpsMsg='';if(AKS.mode==='siswa')aksRenderSiswa()},
  function(){AKS.gpsMsg='Lokasi tidak tersedia. Aktifkan izin lokasi agar kehadiran tercatat.';if(AKS.mode==='siswa')aksRenderSiswa()},{enableHighAccuracy:true,timeout:12000,maximumAge:30000});
}
function aksBukaSiswa(){
 var st=aksSetSiswa();if(!st){toast('Absen selfie belum diaktifkan untuk kelas Anda.');return}
 var A=aksHariIni(),has=function(t){return A.some(function(x){return x.tipe===t})};
 AKS.mode='siswa';AKS.msg='';AKS.f={tipe:has('masuk')?(has('pulang')?'masuk':'pulang'):'masuk',cat:'',foto:'',fotoTgl:''};
 aksGps();aksRenderSiswa();
}
function aksRenderSiswa(){
 var o=aksOv(),f=AKS.f||{},st=aksSetSiswa()||{},hadir=f.tipe==='masuk'||f.tipe==='pulang',t=pkToday();
 var h='<div class="aks-bar"><b>Absen selfie · '+esc(st.rn||'')+'</b><button type="button" class="btn small" data-act="aks-tutup">Tutup</button></div><div class="aks-body"><div class="card">'+
  '<div class="note">'+esc(t)+' · '+esc(pkJam())+(st.jamMasuk?' · batas masuk '+esc(st.jamMasuk):'')+'</div>'+
  '<div class="chips" role="group" aria-label="Jenis absen">'+Object.keys(AKS_TIPE).map(function(k){return '<button type="button" data-act="aks-tipe" data-v="'+k+'" aria-pressed="'+(f.tipe===k)+'">'+AKS_TIPE[k]+'</button>'}).join('')+'</div>'+
  '<div class="aks-foto">'+(f.foto?'<img class="aks-pv" src="'+f.foto+'" alt="Selfie absen">':'<div class="aks-pv aks-kosong">'+(hadir?'Selfie wajib':'Foto surat/bukti (opsional)')+'</div>')+
  '<div class="aks-two"><button type="button" class="btn primary" data-act="aks-foto">'+svg(ICO.camera||'',18)+' '+(f.foto?'Ulangi foto':(hadir?'Ambil selfie':'Ambil foto'))+'</button>'+(hadir?'':'<button type="button" class="btn small" data-act="aks-galeri">Pilih dari galeri</button>')+'</div></div>'+
  '<input type="file" accept="image/*"'+(hadir?' capture="user"':'')+' data-aksfoto hidden>'+
  (hadir?'':'<label class="f">Keterangan<textarea data-aksf="cat" rows="2" placeholder="Alasan '+esc(AKS_TIPE[f.tipe].toLowerCase())+'">'+esc(f.cat||'')+'</textarea></label>')+
  '<div class="note">'+(AKS.gps?'Lokasi terbaca (±'+AKS.gps.acc+' m)':esc(AKS.gpsMsg||''))+' <button type="button" class="link" data-act="aks-gps">Muat ulang lokasi</button></div>'+
  (AKS.msg?'<div class="note aks-err" role="alert">'+esc(AKS.msg)+'</div>':'')+
  '<div class="aks-two"><button type="button" class="btn primary" data-act="aks-kirim">Kirim absen</button><button type="button" class="btn" data-act="aks-tutup">Batal</button></div></div></div>';
 o.innerHTML=h;
}
function aksFotoDipilih(inp){
 var f=AKS.f,file=inp.files&&inp.files[0];if(!file||!f)return;
 var hadir=f.tipe==='masuk'||f.tipe==='pulang';
 /* selfie harus baru dipotret: berkas lama dari galeri ditolak (batas 10 menit); izin/sakit boleh melampirkan surat lama */
 if(hadir&&Math.abs(Date.now()-(file.lastModified||0))>600000){f.foto='';AKS.msg='Foto lama tidak bisa dipakai. Ambil selfie langsung dari kamera.';inp.value='';return aksRenderSiswa()}
 pkCompress(file,function(u){
  if(!u){f.foto='';AKS.msg='Foto tidak terbaca. Coba lagi.'}
  else{f.foto=u;f.fotoTgl=pkToday();f.fotoLangsung=hadir;AKS.msg=''}
  aksRenderSiswa();
 });
}
/* AKS.kirim: penjaga ketukan ganda. Selama pengiriman berjalan, ketukan Kirim berikutnya diabaikan (sebelumnya bisa tercatat masuk 2-3 kali). */
function aksKirim(){
 if(AKS.kirim)return;
 var f=AKS.f||{},me=S.user,st=aksSetSiswa(),t=pkToday(),tipe=f.tipe,hadir=tipe==='masuk'||tipe==='pulang';
 var gagal=function(m){AKS.msg=m;aksRenderSiswa()};
 if(actRole()!=='siswa')return gagal('Absen selfie hanya bisa diisi oleh siswa.');
 if(!st)return gagal('Absen selfie belum diaktifkan untuk kelas Anda.');
 if(hadir&&f.foto&&!f.fotoLangsung){f.foto='';return gagal('Ambil selfie langsung dari kamera.')}
 if(f.foto&&f.fotoTgl!==t){f.foto='';return gagal('Foto bukan diambil hari ini. Ambil ulang.')}
 if(hadir&&!f.foto)return gagal('Ambil selfie terlebih dahulu.');
 if(!hadir&&!String(f.cat||'').trim())return gagal('Isi keterangan '+AKS_TIPE[tipe].toLowerCase()+'.');
 var A=aksHariIni();
 if(A.some(function(x){return x.tipe===tipe}))return gagal('Absen '+AKS_TIPE[tipe].toLowerCase()+' hari ini sudah tercatat.');
 if(tipe==='pulang'&&!A.some(function(x){return x.tipe==='masuk'}))return gagal('Absen masuk hari ini belum tercatat.');
 var zona=hadir&&st.lat!=null&&st.lat!==''&&st.lng!=null&&st.lng!==''&&st.tolak==='tolak',ada=st.lat!=null&&st.lat!==''&&st.lng!=null&&st.lng!=='';
 var lanjut=function(){
  var g=AKS.gps,jarak=null,lok='?',rad=+st.radius||150;
  if(g&&ada){jarak=pkJarak(+st.lat,+st.lng,g.lat,g.lng);lok=jarak<=rad+Math.min(g.acc||0,200)?'ya':'tidak'}
  if(zona){
   if(!g)return gagal('Lokasi belum terbaca. Aktifkan izin lokasi, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if((g.acc||0)>500)return gagal('Akurasi lokasi terlalu rendah (±'+g.acc+' m). Pindah ke area terbuka, ketuk Muat ulang lokasi, lalu kirim lagi.');
   if(lok==='tidak')return gagal('Absen ditolak: Anda ±'+jarak+' m dari titik sekolah (batas '+rad+' m). Bila sudah di sekolah, ketuk Muat ulang lokasi lalu kirim lagi.');
  }
  var jam=pkJam();
  var o={id:uid(),sid:me.id,nama:me.nama,kelas:me.kelas||'',rb:st.rb,rn:st.rn||'',tanggal:t,jam:jam,tipe:tipe,foto:f.foto||'',cat:String(f.cat||'').trim(),lokasi:lok,
   lat:g?+g.lat.toFixed(5):null,lng:g?+g.lng.toFixed(5):null,acc:g?g.acc:null,jarak:jarak,telat:tipe==='masuk'&&aksTelat(jam,st.jamMasuk)};
  AKS.kirim=1;
  pkPut('absenkelas',o).then(function(ok){AKS.kirim=0;toast(ok?'Absen '+AKS_TIPE[tipe].toLowerCase()+' tercatat.':'Absen tersimpan di perangkat, akan dikirim saat online.');aksTutup()},function(e){AKS.kirim=0;toast('Absen gagal dikirim. Coba lagi.')});
 };
 if(zona&&(!AKS.gps||(AKS.gps.t&&Date.now()-AKS.gps.t>90000))){
  if(!navigator.geolocation)return gagal('Perangkat tidak mendukung lokasi.');
  AKS.gpsMsg='Memeriksa lokasi…';aksRenderSiswa();
  navigator.geolocation.getCurrentPosition(function(p){AKS.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),t:Date.now()};AKS.gpsMsg='';lanjut()},
   function(){AKS.gps=null;AKS.gpsMsg='Lokasi tidak tersedia.';lanjut()},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
  return;
 }
 lanjut();
}

/* ---------- lembar guru/admin ---------- */
function aksStafBoleh(){return !!S.user&&(actRole()==='admin'||actRole()==='guru')}
function aksOpsRombel(){
 try{return abPilihan().filter(function(o){return o.ids})}catch(e){return []}
}
function aksSetRb(rb){return pkList('selfiekelas').filter(function(x){return x.rb===rb})[0]||null}
function aksNamaSiswa(id){var u=pkUser(id);return u?u.nama:'(akun dihapus)'}
/* ---------- Arsip mingguan ke Drive (pola sama dengan arsip PKL, js/arsip-absen.js) ----------
   Appwrite hanya perlu menyimpan minggu terbaru: minggu yang sudah selesai diarsipkan ke Drive sebagai JSON (dibaca ulang dan dicocokkan),
   lalu boleh dihapus dari Appwrite. Laporan orangtua membaca minggu terarsip langsung dari Drive. Selfie tetap di Drive (hanya penandanya yang diarsipkan).
   Arsip yang dibaca hanya ada di memori dan digabung saat rekap dibaca (tidak ikut sinkron). */
var AKA={u:'',st:0,L:[],pesan:'',mg:'',sk:''};
function aksYmd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function aksSenin(t,lalu){var d=new Date((t||pkToday())+'T00:00:00');if(lalu)d.setDate(d.getDate()-7);d.setDate(d.getDate()-(d.getDay()+6)%7);return aksYmd(d)}
function aksAkhirMg(m){var d=new Date(m+'T00:00:00');d.setDate(d.getDate()+6);return aksYmd(d)}
function akaAkun(){var u=(S.user&&S.user.id)+'|'+(typeof actRole==='function'?actRole():'');if(AKA.u!==u)AKA={u:u,st:0,L:[],pesan:'',mg:AKA.mg||'',sk:''}}
function akaMuat(paksa){
 akaAkun();if(!Cloud.on||!S.user)return Promise.resolve(false);
 if(paksa)AKA.st=0;if(AKA.st===1||AKA.st===2)return AKA.p||Promise.resolve(true);
 var X=AKA,hasil=[];X.st=1;X.pesan='';
 X.p=(function ambil(mulai){return ldCall({action:'baca-arsip-selfie',mulai:mulai}).then(function(r){
  r.dokumen.forEach(function(d){var o=pkParse(d);o.arsip=true;hasil.push(o)});
  return r.lanjut!=null?ambil(r.lanjut):null;
 })})(0).then(function(){if(AKA===X){X.L=hasil;X.st=2;X.pesan='';if(AKS.mode==='staf')aksRenderStaf()}return true})
  .catch(function(e){if(AKA===X){X.st=3;X.pesan=e.message;if(AKS.mode==='staf')aksRenderStaf()}return false});
 return X.p;
}
/* arsip yang dibaca ikut dihitung di rekap guru; catatan yang masih ada di Appwrite diutamakan */
if(typeof pkList==='function'){var _akaPl=pkList;pkList=function(k){
 var L=_akaPl.apply(this,arguments);
 if(k!=='absenkelas'||!S.user||typeof isStaff!=='function'||!isStaff()||!AKA.L.length)return L;
 var ada={};L.forEach(function(x){ada[x.id]=1});
 return L.concat(AKA.L.filter(function(x){return !ada[x.id]}));
}}
function aksKartuArsip(){
 if(typeof actRole!=='function'||actRole()!=='admin'||!Cloud.on)return '';
 akaAkun();if(!AKA.mg)AKA.mg=aksSenin(null,true);
 var st=AKA.st===3?'Arsip gagal dimuat, rekap minggu lama bisa belum lengkap ('+AKA.pesan+'). ':AKA.st<2?'Memuat arsip dari Drive… ':'Arsip terbaca ('+AKA.L.length+' catatan). ';
 return aksLipat('arsip','Arsip mingguan','hemat bacaan Appwrite',
  '<div class="note">Minggu yang sudah selesai disimpan ke Drive sebagai JSON. Laporan orangtua membaca minggu itu dari Drive, bukan dari Appwrite. Setelah terarsip dan terverifikasi, catatannya bisa dihapus dari Appwrite; foto selfie tetap di Drive.</div>'+
  '<label class="f">Pilih tanggal dalam minggu<input type="date" data-aksarm="1" value="'+esc(AKA.mg)+'"></label>'+
  '<div class="note">'+esc(AKA.mg)+' s.d. '+esc(aksAkhirMg(AKA.mg))+'</div>'+
  '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small" data-act="aks-arsip">Arsipkan ke Drive</button><button type="button" class="btn small danger" data-act="aks-arhapus">Hapus dari Appwrite</button><button type="button" class="btn small" data-act="aks-arsegar">Segarkan arsip</button></div>'+
  '<div class="note" role="status">'+esc(st)+esc(AKA.hasil||'')+'</div>');
}
function akaPesan(t,sn){
 var p=[t.d+' catatan '+sn+' dihapus sekarang'];
 if(t.s)p.push(t.s+' sudah terhapus sebelumnya');
 if(t.lewat)p.push(t.lewat+' berubah (arsipkan ulang dulu)');
 if(t.gagal)p.push(t.gagal+' GAGAL dihapus, masih ada di Appwrite (cek izin hapus akun admin)');
 return p.join(', ')+'.';
}
function akaHapus(m,mulai,t,sk){
 return ldCall({action:'hapus-arsip',jenis:'selfie',minggu:m,mulai:mulai,sekolah:sk}).then(function(r){
  var buang={};r.ids.forEach(function(i){buang[i]=1});
  PK.D.absenkelas=(PK.D.absenkelas||[]).filter(function(x){return !(buang[x.id]&&!x.d)});if(typeof pkSaveLocal==='function')pkSaveLocal();
  t.d+=r.dihapus!=null?r.dihapus:r.ids.length;t.s+=r.sudah||0;t.lewat+=r.berubah||0;t.gagal+=r.gagal||0;
  return r.lanjut!=null?akaHapus(m,r.lanjut,t,sk):t;
 });
}
function akaRender(){if(AKS.mode==='staf'&&AKS.ov)aksRenderStaf()}
function aksArsipAksi(a){
 var m=AKA.mg||aksSenin(null,true),sk=typeof schKode==='function'?schKode():'',sn=typeof schNama==='function'?schNama():'';
 if(!sk){toast('Pilih sekolah dulu.');return}
 if(a==='aks-arsegar'){akaMuat(true);akaRender();return}
 if(a==='aks-arsip'){
  AKA.hasil='Mengarsipkan…';akaRender();
  ldCall({action:'arsip-absen',jenis:'selfie',minggu:m,sekolah:sk}).then(function(r){
   AKA.hasil=r.jumlah?'Terarsip dan terverifikasi: '+r.jumlah+' catatan '+sn+(r.berkas?' dalam '+r.berkas+' berkas rombel':'')+'.':'Tidak ada catatan '+sn+' untuk diarsipkan pada minggu ini.';
   if(r.dibaca!=null)AKA.hasil+=' Dibaca dari Appwrite: '+r.dibaca+' dokumen.';
   return akaMuat(true);
  }).catch(function(x){AKA.hasil='Arsip gagal: '+x.message}).then(function(){akaRender()});
  return;
 }
 if(a==='aks-arhapus'){
  if(typeof uiOk==='function'&&!uiOk('aksarhapus'+sk+m,'Hapus catatan absen selfie '+sn+' minggu '+m+' dari Appwrite?\nData tetap ada di arsip Drive. Penghapusan tidak bisa dibatalkan.',null,{ok:'Hapus',cancel:'Batal',danger:true}))return;
  AKA.hasil='Memeriksa arsip…';akaRender();
  akaMuat(true).then(function(ok){
   if(!ok||AKA.st!==2)throw new Error('arsip belum terbaca di aplikasi, penghapusan dibatalkan.');
   return akaHapus(m,0,{d:0,s:0,lewat:0,gagal:0},sk);
  }).then(function(t){AKA.hasil=akaPesan(t,sn)}).catch(function(x){AKA.hasil='Hapus gagal: '+x.message}).then(function(){akaRender()});
 }
}
function aksBukaStaf(){
 if(!aksStafBoleh())return;
 AKS.mode='staf';AKS.msg='';AKS.segarT=0;AKS.segarMsg='';
 if(!AKS.bulan)AKS.bulan=pkToday().slice(0,7);
 if(!AKS.tgl)AKS.tgl=pkToday();
 AKS.form=null;AKS.dirty=0;AKS.formSig='';
 try{if(typeof akLoad==='function'&&typeof AKD!=='undefined'&&!AKD.loaded)akLoad().then(function(){if(AKS.mode==='staf')aksRenderStaf()})}catch(e){}
 aksRenderStaf();
 pkLoad().then(function(){return aksMuatHari(AKS.tgl||pkToday())}).then(function(){aksCatatSegar();if(AKS.mode==='staf')aksRenderStaf()});
 akaMuat();
 aksMuatTautan();
}
async function aksMuatTautan(){
 if(!Cloud.on||!Cloud.db||typeof Appwrite==='undefined'){AKS.tautan=[];return}
 try{
  var L=await Cloud.list('pkl_nilai',[Appwrite.Query.equal('jenis',['tautan'])]);
  AKS.tautan=L.map(function(d){var p={};try{p=JSON.parse(d.payload||'{}')}catch(e){}p.id=d.$id;p.ts=d.ts;return p});
  AKS.tautanMuat=1;if(AKS.mode==='staf')aksRenderStaf();
 }catch(e){AKS.tautan=[];AKS.msg='Daftar link belum bisa dimuat: '+((e&&e.message)||e)}
}
function aksRbAktif(){
 var ops=aksOpsRombel();
 if(AKS.rb&&ops.some(function(o){return o.key===AKS.rb}))return AKS.rb;
 var d=ops.filter(function(o){return aksNorm(o.nama)===AKS_DEF})[0]||ops[0];
 AKS.rb=d?d.key:'';return AKS.rb;
}
function aksFormBawaan(rb){
 var s=aksSetRb(rb)||{};
 return {jamMasuk:s.jamMasuk||'07:00',lat:s.lat==null?'':s.lat,lng:s.lng==null?'':s.lng,radius:s.radius||150,tolak:s.tolak||'tandai'};
}
/* Form pengaturan mengikuti data tersimpan. Saat lembar dibuka sebelum data selesai dimuat, form bawaan (kosong) jangan ikut "menempel":
   bila pengaturan tersimpan baru tiba (atau berubah) dan form belum diubah pengguna, form dibangun ulang dari data itu. */
function aksFormSinkron(rb,s){
 var sg=rb+'|'+(s?[s.ts,s.lat,s.lng,s.radius,s.jamMasuk,s.tolak].join('|'):'');
 if(!AKS.dirty&&AKS.formSig!==sg)AKS.form=null;
 AKS.formSig=sg;
 return AKS.form||(AKS.form=aksFormBawaan(rb));
}
function aksFormUbah(){AKS.dirty=1}
function aksIdsRombel(rb){try{return abSiswa(rb).map(function(u){return u.id})}catch(e){return []}}
/* jam dan tanggal absen berasal dari HP siswa. Bandingkan dengan waktu terima server ($createdAt, WIB): beda tanggal atau jam >15 menit diberi tanda untuk guru (HP offline saat absen atau jam HP diubah) */
function aksTandaWaktu(a){
 if(!a||!a.dibuat||a.uji)return '';
 var t=Date.parse(a.dibuat);if(isNaN(t))return '';
 var w=new Date(t+7*3600000).toISOString(),tg=w.slice(0,10),jm=w.slice(11,16);
 if(tg!==a.tanggal)return '<div class="note aks-err">Periksa tanggal: diterima server '+esc(tg)+' '+esc(jm)+' (offline atau jam HP tidak sesuai)</div>';
 if(!/^\d{2}:\d{2}$/.test(a.jam||''))return '';
 var m=function(x){var q=x.split(':');return (+q[0])*60+(+q[1])};
 return Math.abs(m(jm)-m(a.jam))>15?'<div class="note aks-err">Periksa jam: tercatat '+esc(a.jam)+', diterima server '+esc(jm)+' (offline atau jam HP tidak sesuai)</div>':'';
}
/* baca langsung semua catatan absen kelas pada satu tanggal dari server (indeks jenis + tanggal), tanpa bergantung pada penanda pembacaan bertahap; catatan lokal yang belum terkirim tidak disentuh. Jumlah yang dikembalikan server ditampilkan agar selisih dengan laporan mudah dilacak. */
async function aksMuatHari(t){
 if(!t||!Cloud.on||!Cloud.db||navigator.onLine===false)return;
 try{
  var Q=Appwrite.Query;
  if(Cloud.lcBersih)Cloud.lcBersih();
  var rows=(await Cloud.list('pkl_catat',[Q.equal('jenis',['absenkelas']),Q.equal('tanggal',[t])])).map(pkParse),ada={};
  rows.forEach(function(o){ada[o.id]=o});
  var sisa=PK.D.absenkelas.filter(function(x){return !(x.tanggal===t&&x.r&&!x.d&&!ada[x.id])}).filter(function(x){return !ada[x.id]||!x.r||x.d});
  /* dokumen lokal yang belum terkirim dengan id sama dipertahankan; selebihnya diganti versi server */
  PK.D.absenkelas=sisa.concat(rows.filter(function(o){return !sisa.some(function(x){return x.id===o.id})}));
  pkSaveLocal();
  AKS.hariErr='';
  AKS.hariN={t:t,n:rows.length,m:rows.filter(function(o){return o.tipe==='masuk'}).length,p:rows.filter(function(o){return o.tipe==='pulang'}).length};
 }catch(e){AKS.hariN=null;AKS.hariErr='Catatan tanggal '+t+' gagal dibaca dari server: '+String((e&&e.message)||e)}
}
/* penyegaran lembar guru: pkLoad membaca bertahap (hanya dokumen yang berubah), jadi murah; waktu hanya dicatat bila semua koleksi berhasil dimuat */
function aksCatatSegar(){
 var err=(PK.err||[]).length;
 if(err){AKS.segarMsg=(PK.err||[]).some(function(m){return /^Offline/.test(m)})?'Offline: menampilkan data terakhir di perangkat.':'Sebagian data gagal dimuat; yang tampil bisa belum terbaru.'}
 else{AKS.segarMsg='';AKS.segarT=Date.now()}
}
function aksInfoSegar(){
 if(AKS.segarBusy)return 'Memuat data terbaru…';
 if(AKS.hariErr&&!AKS.segarMsg)return AKS.hariErr;
 if(AKS.segarMsg)return AKS.segarMsg+(AKS.segarT?' Terakhir berhasil pukul '+pkJam(AKS.segarT)+'.':'');
 return AKS.segarT?'Diperbarui pukul '+pkJam(AKS.segarT)+(AKS.hariN?' · server mengembalikan '+AKS.hariN.n+' catatan tanggal '+AKS.hariN.t+' ('+AKS.hariN.m+' masuk, '+AKS.hariN.p+' pulang)':'')+'. Ketuk Segarkan untuk data terbaru.':'Memuat data…';
}
async function aksSegar(){
 if(AKS.segarBusy)return;
 if(PK.loading){toast('Sedang memuat, tunggu sebentar.');return}
 if(AKS.segarT&&Date.now()-AKS.segarT<10000){toast('Baru saja diperbarui.');return}
 AKS.segarBusy=1;aksRenderStaf();
 try{await pkLoad()}catch(e){PK.err=(PK.err||[]).concat([String((e&&e.message)||e)])}
 await aksMuatHari(AKS.tgl||pkToday());
 AKS.segarBusy=0;aksCatatSegar();
 if(AKS.mode==='staf'&&AKS.ov)aksRenderStaf();
}
/* bagian yang jarang dipakai dilipat supaya lembar guru tidak panjang; paksa=true membukanya (mis. ada pesan galat) */
function aksLipat(key,judul,ringkas,isi,paksa){
 var b=!!(paksa||(AKS.buka&&AKS.buka[key]));
 return '<div class="card"><button type="button" class="aks-lh" data-act="aks-lipat" data-v="'+key+'" aria-expanded="'+(b?'true':'false')+'"><b>'+judul+'</b><span class="note">'+esc(ringkas||'')+'</span><span class="aks-ch" aria-hidden="true">'+(b?'▴':'▾')+'</span></button>'+(b?'<div class="aks-lb">'+isi+'</div>':'')+'</div>';
}
function aksRenderStaf(){
 var o=aksOv(),sc=o.scrollTop,rb=aksRbAktif(),ops=aksOpsRombel(),op=ops.filter(function(x){return x.key===rb})[0],s=aksSetRb(rb),F=aksFormSinkron(rb,aksSetRb(rb));
 var h='<div class="aks-bar"><b>Absen selfie kelas</b><span class="aks-bt"><button type="button" class="btn small" data-act="aks-segar"'+(AKS.segarBusy?' disabled':'')+'>'+(AKS.segarBusy?'Memuat…':'Segarkan')+'</button><button type="button" class="btn small" data-act="aks-tutup">Tutup</button></span></div><div class="aks-body"><div class="note" role="status">'+esc(aksInfoSegar())+'</div>';
 if(!ops.length){o.innerHTML=h+'<div class="card"><p class="muted">Belum ada rombel. Buat rombel dan anggotanya di Administrasi Akademik (menu Kelas) terlebih dahulu.</p></div></div>';return}
 /* pengaturan */
 var pgIsi='<label class="f">Rombel<select data-aksf="rb">'+ops.map(function(x){return '<option value="'+esc(x.key)+'"'+(x.key===rb?' selected':'')+'>'+esc(x.nama)+'</option>'}).join('')+'</select></label>'+
  '<div class="aks-two"><label class="f">Batas jam masuk<input type="time" data-aksf="jamMasuk" value="'+esc(F.jamMasuk)+'"></label>'+
  '<label class="f">Radius (m)<input type="number" min="30" max="1000" data-aksf="radius" value="'+esc(F.radius)+'"></label></div>'+
  '<div class="aks-two"><label class="f">Lintang sekolah<input data-aksf="lat" inputmode="decimal" value="'+esc(F.lat)+'" placeholder="-6.9175"></label>'+
  '<label class="f">Bujur sekolah<input data-aksf="lng" inputmode="decimal" value="'+esc(F.lng)+'" placeholder="107.6191"></label></div>'+
  '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn small" data-act="aks-peta">Pilih di peta</button><button type="button" class="btn small" data-act="aks-lokasi">Pakai lokasi saya sebagai titik sekolah</button>'+(String(F.lat).trim()!==''||String(F.lng).trim()!==''?'<button type="button" class="btn small" data-act="aks-lokhapus">Hapus titik</button>':'')+'</div>'+
  '<div class="note" data-aks-lokmsg>'+esc(AKS.lokMsg||'Ketuk Pilih di peta untuk menandai sekolah, atau tempel koordinat dari Google Maps (mis. -6.9175, 107.6191) ke kolom Lintang.')+'</div>'+
  '<label class="f">Absen di luar zona<select data-aksf="tolak"><option value="tandai"'+(F.tolak==='tandai'?' selected':'')+'>Terima, tandai "Di luar lokasi"</option><option value="tolak"'+(F.tolak==='tolak'?' selected':'')+'>Tolak (siswa tidak bisa mengirim)</option></select></label>'+
  '<div class="note">Zona hanya dicek bila titik sekolah diisi. Batas jam masuk menandai absen masuk setelahnya sebagai terlambat. Menyimpan juga memperbarui daftar siswa dari anggota rombel saat ini ('+(op?op.ids.length:0)+' siswa).</div>'+
  '<div class="aks-two"><button type="button" class="btn primary" data-act="aks-simpan">'+(s?'Simpan pengaturan':'Aktifkan untuk rombel ini')+'</button>'+(s?'<button type="button" class="btn" data-act="aks-nonaktif">'+(s.aktif===false?'Aktifkan lagi':'Nonaktifkan')+'</button>':'')+'</div>';
 if(!s){h+='<div class="card"><div class="row sb"><b>Pengaturan</b><span class="pill plain">Belum aktif</span></div>'+pgIsi+'</div></div>';o.innerHTML=h;o.scrollTop=sc;return}
 h+=aksLipat('set','Pengaturan',(s.aktif!==false?'Aktif':'Nonaktif')+' · '+(s.ids||[]).length+' siswa · batas masuk '+(F.jamMasuk||'-'),pgIsi,AKS.dirty);
 var ids=s.ids||[],recs=pkList('absenkelas').filter(function(x){return ids.indexOf(x.sid)>-1}),R=aksRekap(ids,recs,AKS.bulan);
 /* peringatan bila daftar siswa tersimpan tidak sama dengan anggota rombel, atau ada absen hari ini dari siswa rombel ini yang tidak ada di daftar (hasilnya tidak muncul di rekap) */
 var angg=(op&&op.ids)||[],baru=angg.filter(function(i){return ids.indexOf(i)<0}).length,keluar=ids.filter(function(i){return angg.indexOf(i)<0}).length;
 var luar={};pkList('absenkelas').forEach(function(x){if(x.rb===rb&&x.tanggal===AKS.tgl&&ids.indexOf(x.sid)<0)luar[x.sid]=x.nama||x.sid});
 var nl=Object.keys(luar).length;
 if(baru||keluar||nl){h+='<div class="card"><b class="aks-err">Perlu diperiksa</b>'+
  (baru||keluar?'<div class="note">Daftar siswa tersimpan ('+ids.length+') berbeda dari anggota rombel saat ini ('+angg.length+'): '+baru+' siswa baru, '+keluar+' tidak lagi di rombel.</div>':'')+
  (nl?'<div class="note">'+nl+' siswa absen pada tanggal ini tetapi tidak ada di daftar sehingga tidak terhitung: '+Object.keys(luar).slice(0,6).map(function(k){return esc(luar[k])}).join(', ')+(nl>6?', dll.':'')+'.</div>':'')+
  '<button type="button" class="btn small" data-act="aks-simpan">Perbarui daftar siswa</button></div>'}
 var urut=ids.slice().sort(function(a,b){return aksNamaSiswa(a).localeCompare(aksNamaSiswa(b),'id')});
 /* link ortu yang masih berlaku: di baris siswa muncul Salin dan WA, tanpa perlu menggulir ke bagian Link report */
 var Lk=AKS.tautan.filter(function(x){return x.rb===rb&&x.sid&&!(x.exp&&x.exp<Date.now())}).sort(function(a,b){return b.ts-a.ts});
 /* rekap */
 h+='<div class="card"><div class="row sb"><b>Rekap bulanan</b><input type="month" data-aksf="bulan" value="'+esc(AKS.bulan)+'" aria-label="Bulan"></div><div class="note">'+R.hari+' hari kelas (ada siswa masuk). H hadir, T terlambat, I izin, S sakit, A tanpa keterangan.</div>'+
  '<div class="aks-tab"><table><thead><tr><th>Siswa</th><th>H</th><th>T</th><th>I</th><th>S</th><th>A</th><th></th></tr></thead><tbody>'+
  urut.map(function(id){var p=R.per[id],lk=Lk.filter(function(x){return x.sid===id})[0];return '<tr><td>'+esc(aksNamaSiswa(id))+'</td><td>'+p.H+'</td><td>'+p.T+'</td><td>'+p.I+'</td><td>'+p.S+'</td><td>'+p.A+'</td><td>'+(lk?'<button type="button" class="link" data-act="aks-salin" data-v="'+esc(lk.id)+'">Salin</button> <button type="button" class="link" data-act="aks-wa" data-v="'+esc(lk.id)+'">WA</button>':'<button type="button" class="link" data-act="aks-link" data-v="'+esc(id)+'" title="Buat link ortu">Link</button>')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
 /* harian: hanya siswa yang sudah absen; yang belum cukup satu baris nama */
 var hr=recs.filter(function(x){return x.tanggal===AKS.tgl});
 var baris=function(id){
   var A=hr.filter(function(x){return x.sid===id}).sort(function(a,b){return String(a.jam).localeCompare(String(b.jam))});
   var tw=A.map(aksTandaWaktu).filter(Boolean)[0]||'';
   return '<div class="aks-row"><div class="grow"><b>'+esc(aksNamaSiswa(id))+'</b><div class="note">'+A.map(function(a){return esc(AKS_TIPE[a.tipe]||a.tipe)+' '+esc(a.jam||'')+(a.telat?' (terlambat)':'')+(a.lokasi==='tidak'?' (di luar lokasi)':'')+(a.cat?' · '+esc(a.cat):'')}).join(' · ')+'</div>'+tw+'</div>'+
    A.filter(function(a){return a.foto||a.fotoAda}).map(function(a){var src=pkFotoSrc(a);return '<img class="aks-th" data-aksimg="'+esc(a.id)+'" data-act="aks-zoom" data-v="'+esc(a.id)+'" '+(src?'src="'+src+'" ':'')+'alt="Selfie '+esc(aksNamaSiswa(id))+'">'}).join('')+'</div>'};
 var cek=urut.filter(function(id){return hr.some(function(x){return x.sid===id&&aksTandaWaktu(x)})}).length;
 var sdh=urut.filter(function(id){return hr.some(function(x){return x.sid===id})}),blm=urut.filter(function(id){return sdh.indexOf(id)<0});
 h+='<div class="card"><div class="row sb"><b>Selfie harian</b><input type="date" data-aksf="tgl" value="'+esc(AKS.tgl)+'" aria-label="Tanggal"></div><div class="note">'+sdh.length+' dari '+urut.length+' siswa sudah absen.'+(cek?' <b class="aks-err">'+cek+' perlu dicek (jam/tanggal tidak cocok dengan server).</b>':'')+'</div>'+
  sdh.map(baris).join('')+
  (blm.length?'<button type="button" class="aks-lh aks-blm" data-act="aks-lipat" data-v="belum" aria-expanded="'+(AKS.buka.belum?'true':'false')+'"><span>Belum absen ('+blm.length+')</span><span class="aks-ch" aria-hidden="true">'+(AKS.buka.belum?'▴':'▾')+'</span></button>'+(AKS.buka.belum?'<div class="note aks-lb">'+blm.map(function(id){return esc(aksNamaSiswa(id))}).join(', ')+'</div>':''):'')+'</div>';
 /* link report */
 var L=AKS.tautan.filter(function(x){return x.rb===rb});
 h+=aksKartuArsip();
 h+=aksLipat('link','Link report orangtua/wali',L.length+' link','<div class="note">Halaman laporan (rekap kehadiran + foto selfie) bisa dibuka tanpa login oleh siapa pun yang memegang link. Link kelas menampilkan <b>semua siswa</b> rombel ini; untuk privasi, kirim <b>Link ortu</b> per siswa (di tabel rekap) ke orangtua yang bersangkutan. Link bisa dicabut kapan saja.</div>'+
  '<div class="aks-two"><label class="f">Berlaku<select data-aksf="durasi">'+[30,90,180].map(function(d){return '<option value="'+d+'"'+(AKS.durasi===d?' selected':'')+'>'+d+' hari</option>'}).join('')+'</select></label>'+
  '<div style="display:flex;align-items:flex-end"><button type="button" class="btn primary" data-act="aks-link" data-v="">Buat link kelas</button></div></div>'+
  (AKS.msg?'<div class="note aks-err" role="alert">'+esc(AKS.msg)+'</div>':'')+
  (L.length?L.sort(function(a,b){return b.ts-a.ts}).map(function(x){var mati=x.exp&&x.exp<Date.now();
   return '<div class="aks-row"><div class="grow"><b>'+(x.sid?'Ortu · '+esc(aksNamaSiswa(x.sid)):'Kelas · '+esc(x.rn||''))+'</b><div class="note">Dibuat '+esc(ymd(x.ts))+' · '+(mati?'<span class="aks-err">kedaluwarsa</span>':'berlaku s.d. '+esc(ymd(x.exp)))+'</div></div>'+
    '<div class="aks-act"><button type="button" class="btn small" data-act="aks-salin" data-v="'+esc(x.id)+'">Salin</button><button type="button" class="btn small" data-act="aks-wa" data-v="'+esc(x.id)+'">WhatsApp</button>'+(x.sid?'':'<button type=\"button\" class=\"btn small\" data-act=\"aks-grup\" data-v=\"'+esc(x.id)+'\">Bagikan ke grup</button>')+'<button type="button" class="btn small" data-act="aks-cabut" data-v="'+esc(x.id)+'">Cabut</button></div></div>'}).join(''):
   '<p class="muted">'+(Cloud.on?(AKS.tautanMuat?'Belum ada link untuk rombel ini.':'Memuat…'):'Link report butuh koneksi Appwrite.')+'</p>'),!!AKS.msg);
 h+='</div>';
 o.innerHTML=h;o.scrollTop=sc;
 AKS.tries=0;aksIsiFoto();
}
/* selfie dari Drive diambil bertahap oleh pkFotoSrc; isi gambar yang sudah tiba tanpa merender ulang seluruh lembar */
function aksIsiFoto(){
 if(AKS.mode!=='staf'||!AKS.ov)return;
 var pending=0;
 AKS.ov.querySelectorAll('[data-aksimg]').forEach(function(im){
  if(im.getAttribute('src'))return;
  var a=pkById('absenkelas',im.getAttribute('data-aksimg'));if(!a)return;
  var s=pkFotoSrc(a);if(s)im.setAttribute('src',s);else pending++;
 });
 if(pending&&AKS.tries++<20){if(AKS.tm)clearTimeout(AKS.tm);AKS.tm=setTimeout(aksIsiFoto,700)}
}
/* ---------- Titik sekolah: pilih di peta ----------
   Pola sama dengan pemilih lokasi PKL (pkLeaflet, Leaflet + OpenStreetMap dimuat dari CDN hanya saat tombol diketuk). Tambahan: radius bisa digeser
   dan lingkarannya langsung tampil di peta, jadi zona absen terlihat sebelum disimpan. Hasilnya hanya mengisi form; tombol Simpan tetap yang menyimpan. */
function aksTempel(v){
 var m=/^\s*(-?\d{1,3}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*$/.exec(String(v||''));if(!m)return null;
 var la=+m[1].replace(',','.'),ln=+m[2].replace(',','.');
 return Math.abs(la)<=90&&Math.abs(ln)<=180?[la,ln]:null;
}
function aksPeta(){
 if(document.querySelector('.aks-peta'))return;
 var F=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif())),
  la=parseFloat(String(F.lat==null?'':F.lat).replace(',','.')),ln=parseFloat(String(F.lng==null?'':F.lng).replace(',','.')),
  ada=isFinite(la)&&isFinite(ln)&&Math.abs(la)<=90&&Math.abs(ln)<=180,
  rad=Math.max(30,Math.min(1000,+F.radius||150)),pos=ada?[la,ln]:[-6.9175,107.6191],
  ov=document.createElement('div');
 ov.className='aks-peta';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Pilih titik sekolah di peta');
 ov.innerHTML='<div class="aks-peta-bar"><form class="aks-peta-cari"><input type="search" placeholder="Cari nama sekolah atau alamat" aria-label="Cari lokasi" enterkeyhint="search"><button type="submit" class="btn small">Cari</button></form></div>'+
  '<div class="aks-peta-map" id="aks-peta-map"></div>'+
  '<div class="aks-peta-ft"><div class="note" data-akp="info">Memuat peta…</div>'+
  '<label class="f aks-peta-rad">Radius zona: <b data-akp="rv">'+rad+'</b> m<input type="range" min="30" max="1000" step="5" value="'+rad+'" data-akp="rad" aria-label="Radius zona (meter)"></label>'+
  '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-akp="ok">Gunakan titik ini</button><button type="button" class="btn" data-akp="gps">Lokasi saya</button><button type="button" class="btn" data-akp="x">Batal</button></div></div>';
 document.body.appendChild(ov);
 var info=ov.querySelector('[data-akp="info"]'),rv=ov.querySelector('[data-akp="rv"]'),rg=ov.querySelector('[data-akp="rad"]'),map=null,cur=ada?pos.slice():null,ring=null,
  esc_=function(e){if(e.key==='Escape'){e.stopPropagation();tutup()}},
  tutup=function(){document.removeEventListener('keydown',esc_,true);if(map){try{map.remove()}catch(e){}map=null}ov.remove()};
 document.addEventListener('keydown',esc_,true);
 ov.querySelector('[data-akp="x"]').addEventListener('click',tutup);
 rg.addEventListener('input',function(){rad=+rg.value||rad;rv.textContent=rad;if(ring)ring.setRadius(rad)});
 aksLeaflet(function(ok){
  if(!document.body.contains(ov))return;
  if(!ok){info.textContent='Peta gagal dimuat (perlu internet). Gunakan "Pakai lokasi saya" atau tempel koordinat dari Google Maps ke kolom Lintang.';return}
  map=L.map('aks-peta-map').setView(pos,ada?17:14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  var mk=L.marker(pos,{draggable:true,icon:L.divIcon({className:'pk-pin',html:'<span></span>',iconSize:[28,28],iconAnchor:[14,28]})}).addTo(map);
  ring=L.circle(pos,{radius:rad,color:'#0a8f4e',weight:2,fillOpacity:.12}).addTo(map);
  var set=function(a,b,geser,teks){cur=[a,b];mk.setLatLng(cur);ring.setLatLng(cur);if(geser)map.setView(cur,Math.max(map.getZoom(),17));
   info.textContent=(teks||'')+'Lintang '+a.toFixed(6)+' · Bujur '+b.toFixed(6)+' · lingkaran hijau = zona absen'};
  if(ada)set(pos[0],pos[1]);else info.textContent='Ketuk peta atau geser pin ke lokasi sekolah. Bisa juga cari alamat di atas.';
  map.on('click',function(e){set(e.latlng.lat,e.latlng.lng)});
  mk.on('dragend',function(){var p=mk.getLatLng();set(p.lat,p.lng)});
  setTimeout(function(){if(map)map.invalidateSize()},60);
  ov.querySelector('form').addEventListener('submit',function(e){
   e.preventDefault();var q=ov.querySelector('input[type="search"]').value.trim();if(!q)return;
   var t=aksTempel(q);if(t){set(t[0],t[1],true);return}
   info.textContent='Mencari…';
   fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q='+encodeURIComponent(q)).then(function(r){return r.json()}).then(function(a){
    if(!a||!a[0]){info.textContent='Tempat tidak ditemukan. Coba kata kunci lain.';return}
    set(+a[0].lat,+a[0].lon,true);
   }).catch(function(){info.textContent='Pencarian gagal (perlu internet).'});
  });
  ov.querySelector('[data-akp="gps"]').addEventListener('click',function(){
   if(!navigator.geolocation){info.textContent='Perangkat tidak mendukung lokasi.';return}
   info.textContent='Mengambil lokasi…';
   navigator.geolocation.getCurrentPosition(function(p){set(p.coords.latitude,p.coords.longitude,true,'Akurasi ±'+Math.round(p.coords.accuracy)+' m. ')},function(){info.textContent='Lokasi tidak tersedia. Aktifkan izin lokasi.'},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
  ov.querySelector('[data-akp="ok"]').addEventListener('click',function(){
   if(!cur){info.textContent='Ketuk peta dulu untuk menandai titik sekolah.';return}
   var f=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif()));
   f.lat=+cur[0].toFixed(6);f.lng=+cur[1].toFixed(6);f.radius=rad;aksFormUbah();
   AKS.lokMsg='Titik sekolah dipilih dari peta (radius '+rad+' m). Tekan tombol simpan di bawah untuk menerapkan.';
   tutup();if(AKS.mode==='staf'&&AKS.ov)aksRenderStaf();
  });
 });
}
function aksLeaflet(cb){
 if(typeof pkLeaflet==='function')return pkLeaflet(cb);
 cb(false);
}
async function aksSimpan(aktif){
 var rb=aksRbAktif(),op=aksOpsRombel().filter(function(x){return x.key===rb})[0];if(!op)return;
 var F=aksFormSinkron(rb,aksSetRb(rb)),s=aksSetRb(rb),lat=String(F.lat).trim().replace(',','.'),lng=String(F.lng).trim().replace(',','.');
 if((lat||lng)&&(isNaN(+lat)||isNaN(+lng)||!lat||!lng||Math.abs(+lat)>90||Math.abs(+lng)>180)){AKS.msg='Lintang dan bujur harus berupa angka yang valid (mis. -6.9175 dan 107.6191), atau kosongkan keduanya.';return aksRenderStaf()}
 var o=s||{id:'sk'+abHash(rb),rb:rb};
 o.rn=op.nama;o.nama=op.nama;o.ids=aksIdsRombel(rb);o.aktif=aktif!==false;o.jamMasuk=/^\d{2}:\d{2}$/.test(F.jamMasuk||'')?F.jamMasuk:'';
 o.lat=lat?+lat:null;o.lng=lng?+lng:null;o.radius=Math.max(30,Math.min(1000,+F.radius||150));o.tolak=F.tolak==='tolak'?'tolak':'tandai';
 AKS.msg='';
 var ok=await pkPut('selfiekelas',o);
 toast(ok?(o.aktif?'Pengaturan tersimpan.':'Absen selfie dinonaktifkan.'):'Tersimpan di perangkat, akan dikirim saat online.');
 AKS.form=null;AKS.dirty=0;AKS.lokMsg='';aksRenderStaf();
}
async function aksBuatLink(sid){
 if(!Cloud.on||!Cloud.db){toast('Link report butuh koneksi Appwrite.');return}
 var rb=aksRbAktif(),s=aksSetRb(rb);if(!s)return;
 if(sid&&(s.ids||[]).indexOf(sid)<0)return;
 var tok=aksToken(),now=Date.now(),exp=now+AKS.durasi*86400000;
 var p={rb:rb,rn:s.rn,sid:sid||'',exp:exp,aktif:true,ids:(sid?[sid]:s.ids).map(function(i){return {id:i,nama:aksNamaSiswa(i)}}),jamMasuk:s.jamMasuk||''};
 try{
  await Cloud.db.createDocument(CFG.DB,'pkl_nilai',tok,{jenis:'tautan',sekolah:String(s.sekolah||'').slice(0,8),nama:String(s.rn||'').slice(0,200),ts:now,oleh:String(S.user.id).slice(0,64),sid:sid||'',tanggal:ymd(now),payload:JSON.stringify(p)});
  if(Cloud.lcBersih)Cloud.lcBersih();
  AKS.msg='';await aksMuatTautan();
  toast(sid?'Link dibuat. Ketuk Salin atau WA di baris siswa.':'Link dibuat. Ketuk Salin atau WhatsApp.');
 }catch(e){AKS.msg='Link gagal dibuat: '+((e&&e.message)||e);aksRenderStaf()}
}
function aksPesanGrup(t){
 var x=AKS.tautan.filter(function(y){return y.id===t})[0]||{};
 return 'Rekap kehadiran selfie kelas '+(x.rn||'')+' (SMK Medina). Buka tautan ini untuk melihat kehadiran dan foto absen seluruh siswa:\n'+aksUrl(t);
}
function aksPesan(t){
 var x=AKS.tautan.filter(function(y){return y.id===t})[0]||{};
 return 'Laporan kehadiran selfie '+(x.sid?aksNamaSiswa(x.sid)+' · ':'')+(x.rn||'')+' (SMK Medina). Buka tautan ini untuk melihat rekap dan foto absen:\n'+aksUrl(t);
}
async function aksSalin(t){
 var u=aksUrl(t);
 try{await navigator.clipboard.writeText(u);toast('Link disalin.')}
 catch(e){window.prompt('Salin link ini:',u)}
}
function aksZoom(id){
 var a=pkById('absenkelas',id),src=a&&pkFotoSrc(a);if(!src)return;
 var ov=document.createElement('div');ov.className='pk-zoom';ov.style.zIndex=3200;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Selfie absen');
 ov.innerHTML='<img src="'+src+'" alt="Selfie '+esc(a.nama||'')+'">';ov.addEventListener('click',function(){ov.remove()});document.body.appendChild(ov);
}

/* ---------- kartu di menu Absensi (guru/admin) ---------- */
if(typeof viewAbsensi==='function'){
 var _vaAks=viewAbsensi;
 viewAbsensi=function(){
  var h=_vaAks.apply(this,arguments);
  try{if(aksStafBoleh())h='<div class="card"><div class="row sb"><div class="grow"><b>Absen selfie kelas</b><div class="note">Pengaturan rombel, rekap bulanan, foto harian, dan link report untuk orangtua.</div></div><button type="button" class="btn small primary" data-act="aks-staf">Buka</button></div></div>'+h}catch(e){}
  return h;
 };
}

/* ---------- aksi dan input ---------- */
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S.user)return;
 var a=b.dataset.act,v=b.dataset.v;if(a.indexOf('aks-')!==0)return;
 if(a==='aks-buka'){aksBukaSiswa();return}
 if(a==='aks-staf'){aksBukaStaf();return}
 if(a==='aks-tutup'){aksTutup();return}
 if(a==='aks-segar'){aksSegar();return}
 if(a==='aks-lipat'){AKS.buka=AKS.buka||{};AKS.buka[v]=!AKS.buka[v];aksRenderStaf();return}
 if(a==='aks-tipe'){if(AKS.f){var hd=function(t){return t==='masuk'||t==='pulang'};if(hd(AKS.f.tipe)!==hd(v))AKS.f.foto='';AKS.f.tipe=v;AKS.msg='';aksRenderSiswa()}return}
 if(a==='aks-foto'||a==='aks-galeri'){
  var hd2=AKS.f&&(AKS.f.tipe==='masuk'||AKS.f.tipe==='pulang');
  /* kamera langsung di dalam aplikasi (tanpa menyimpan ke galeri, jadi tidak butuh memori ponsel): selfie = kamera depan, foto bukti = kamera belakang */
  if(a==='aks-foto'&&typeof ldOpenCam==='function'){ldOpenCam(function(file){aksFotoDipilih({files:[file],value:''})},hd2?'user':'environment');return}
  var inp=AKS.ov&&AKS.ov.querySelector('[data-aksfoto]');if(inp)inp.click();return}
 if(a==='aks-gps'){aksGps();aksRenderSiswa();return}
 if(a==='aks-kirim'){aksKirim();return}
 if(!aksStafBoleh())return;
 if(a==='aks-simpan'){aksSimpan(true);return}
 if(a==='aks-nonaktif'){var s=aksSetRb(aksRbAktif());aksSimpan(s&&s.aktif===false);return}
 if(a==='aks-peta'){aksPeta();return}
 if(a==='aks-arsip'||a==='aks-arhapus'||a==='aks-arsegar'){aksArsipAksi(a);return}
 if(a==='aks-lokhapus'){var Fh=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif()));Fh.lat='';Fh.lng='';aksFormUbah();AKS.lokMsg='Titik sekolah dikosongkan. Zona tidak dicek setelah disimpan.';aksRenderStaf();return}
 if(a==='aks-lokasi'){
  if(!navigator.geolocation){toast('Perangkat tidak mendukung lokasi.');return}
  toast('Mengambil lokasi…');
  navigator.geolocation.getCurrentPosition(function(p){var F=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif()));F.lat=+p.coords.latitude.toFixed(6);F.lng=+p.coords.longitude.toFixed(6);aksFormUbah();AKS.lokMsg='Lokasi terisi (akurasi ±'+Math.round(p.coords.accuracy)+' m). Pastikan Anda sedang berada di sekolah.';aksRenderStaf()},function(){toast('Lokasi tidak tersedia. Aktifkan izin lokasi.')},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
  return;
 }
 if(a==='aks-link'){aksBuatLink(v||'');return}
 if(a==='aks-salin'){aksSalin(v);return}
 if(a==='aks-grup'){
  var okg=typeof confirm==='function'?confirm('Link kelas menampilkan kehadiran dan foto SEMUA siswa rombel ini. Bagikan ke grup WhatsApp? Untuk privasi, link per siswa (Link ortu) lebih aman dikirim ke masing-masing orangtua.'):true;if(!okg)return;
  var tg=aksPesanGrup(v);
  if(navigator.share){navigator.share({text:tg}).catch(function(){})}else window.open('https://wa.me/?text='+encodeURIComponent(tg),'_blank','noopener');
  return;
 }
 if(a==='aks-wa'){window.open('https://wa.me/?text='+encodeURIComponent(aksPesan(v)),'_blank','noopener');return}
 if(a==='aks-cabut'){
  var ok=typeof confirm==='function'?confirm('Cabut link ini? Orang yang memegang link tidak bisa membuka laporan lagi.'):true;if(!ok)return;
  Cloud.remove('pkl_nilai',v).then(function(r){if(r){AKS.tautan=AKS.tautan.filter(function(x){return x.id!==v});toast('Link dicabut.');aksRenderStaf()}});
  return;
 }
 if(a==='aks-zoom'){aksZoom(v);return}
});
document.addEventListener('change',function(e){
 var t=e.target;if(!t||!t.matches)return;
 if(t.matches('[data-aksfoto]')){aksFotoDipilih(t);return}
 var k=t.getAttribute&&t.getAttribute('data-aksf');if(!k||AKS.mode!=='staf'||!aksStafBoleh())return;
 if(k==='rb'){AKS.rb=t.value;AKS.form=null;AKS.dirty=0;AKS.lokMsg='';aksRenderStaf();return}
 if(k==='bulan'){if(/^\d{4}-\d{2}$/.test(t.value))AKS.bulan=t.value;aksRenderStaf();return}
 if(k==='tgl'){if(/^\d{4}-\d{2}-\d{2}$/.test(t.value)){AKS.tgl=t.value;aksRenderStaf();aksMuatHari(AKS.tgl).then(function(){if(AKS.mode==='staf')aksRenderStaf()});return}aksRenderStaf();return}
 if(k==='durasi'){AKS.durasi=+t.value||30;return}
 var F=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif()));aksFormUbah();F[k]=t.value;
});
document.addEventListener('change',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-aksarm')&&t.value&&AKS.mode==='staf'){AKA.mg=aksSenin(t.value);AKA.hasil='';aksRenderStaf()}});
document.addEventListener('input',function(e){
 var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-aksf');
 if(k==='cat'&&AKS.mode==='siswa'&&AKS.f)AKS.f.cat=t.value;
 if(k==='lat'&&AKS.mode==='staf'&&aksStafBoleh()){var tp=aksTempel(t.value);if(tp){var Fl=AKS.form||aksFormSinkron(aksRbAktif(),aksSetRb(aksRbAktif()));Fl.lat=tp[0];Fl.lng=tp[1];aksFormUbah();AKS.lokMsg='Koordinat dari Google Maps dipecah ke Lintang dan Bujur.';aksRenderStaf()}}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&AKS.ov&&!document.querySelector('.pk-zoom,.aks-peta'))aksTutup()});
})();
