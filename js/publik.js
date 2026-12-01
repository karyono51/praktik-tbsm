/* publik.js: Beranda publik, tampilan awal SEBELUM login (docs-PUBLIK.md). Login dibuka lewat tombol Masuk (alamat #masuk).
   Isinya alat bantu otomotif yang berguna untuk siapa saja dan berjalan penuh di perangkat (tanpa server, tanpa data pengguna).
   Memakai viewLogin() yang sudah ada sebagai layar masuk; dimuat sebelum rute.js. Lembar alat memakai state {sheet:'pb'} agar tombol back HP menutup lembar (back.js mengabaikannya). */
(function(){
var P={tool:'',tab:'cc',q:'',g:0,on:{}};
var IC={
 kalk:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
 siap:'<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="M9 12l2 2 4-4"/>',
 gejala:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.2-.6-.6-2.2z"/>',
 kamus:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 unduh:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
 bagi:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
 kembali:'<path d="M15 5l-7 7 7 7"/>',
 cek:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
var TOOLS=[['kalk','Kalkulator mesin','cc, rasio kompresi, BBM, jadwal servis'],['siap','Siap berkendara','Daftar periksa sebelum jalan'],['gejala','Cek gejala','Urutan periksa kerusakan umum'],['kamus','Kamus otomotif','Istilah mesin dan kelistrikan']];
var TIPS=[['Tekanan ban','Cek tiap minggu. Tekanan kurang membuat boros dan ban cepat aus; angkanya ada di label motor.'],['Oli sesuai jadwal','Oli lama kehilangan daya lumas dan membuat mesin cepat aus.'],['Gas dan rem halus','Tarikan kasar dan rem mendadak memboroskan BBM serta merusak komponen.'],['Panaskan sebentar','Mesin injeksi cukup dipanaskan singkat, lalu jalan pelan sampai suhu normal.'],['Jaga beban','Beban berlebih membuat mesin dan CVT bekerja lebih berat dan boros.'],['Rantai dan CVT','Rantai kering atau V-belt aus menambah beban mesin. Bersihkan dan setel berkala.']];
var SV=[['Oli mesin',3000],['Oli gardan (matic)',8000],['Busi',12000],['Filter udara',12000],['V-belt dan roller CVT',24000],['Minyak rem',20000]];
var SP=['Ban: tekanan cukup, tidak ada benjol, sobek, atau paku.','Rem depan dan belakang: tuas tidak terlalu dalam, tidak berbunyi, tidak seret.','Lampu utama, lampu rem, sein, dan klakson berfungsi.','Oli mesin: level di antara batas bawah dan atas (motor tegak).','BBM cukup untuk perjalanan.','Rantai atau V-belt: tidak kendur, terlumasi, tidak ada suara aneh.','Spion terpasang rapi; gas dan tuas kembali halus.','Starter tegas dan tidak ada kabel terkelupas.','Tidak ada tetesan oli, bensin, atau minyak rem di bawah motor.','Perlengkapan: helm berstandar SNI, jaket, sarung tangan, SIM, dan STNK.'];
var G=[
 ['Mesin sulit hidup',['Pastikan BBM cukup. Pada motor injeksi, dengarkan dengung pompa BBM sekitar 2 detik saat kunci ON.','Cek aki: tegangan sehat sekitar 12,4 sampai 12,8 V. Bersihkan terminal yang kotor atau kendur.','Cek saklar pengunci starter: standar samping, rem, dan posisi netral.','Lepas dan periksa busi: basah, hitam, atau tanpa percikan berarti perlu dibersihkan atau diganti.','Periksa filter udara yang tersumbat, kabel busi, dan koil.','Bila semuanya normal, ukur kompresi silinder dan cek celah klep.']],
 ['Mesin brebet',['Ganti atau bersihkan busi yang aus atau kotor.','Periksa filter udara yang kotor.','Curigai BBM kotor atau bercampur air; kuras tangki dan saringan.','Bersihkan injektor atau karburator (jet dan saluran).','Periksa koil, kabel busi, dan sambungan kelistrikan.','Cek celah klep dan kebocoran udara di saluran masuk.']],
 ['Boros BBM',['Cek tekanan ban sesuai label di motor.','Periksa filter udara dan busi.','Cek CVT: roller dan V-belt aus membuat mesin bekerja lebih berat.','Pastikan oli sesuai takaran dan rem tidak menyeret.','Periksa kebocoran BBM di selang, injektor, atau karburator.','Hitung konsumsi dengan kalkulator BBM sebagai pembanding.']],
 ['Rem kurang pakem',['Cek ketebalan kampas rem; ganti bila sudah mencapai batas.','Periksa level dan kondisi minyak rem. Tuas yang empuk menandakan udara di saluran (perlu bleeding).','Pastikan cakram atau tromol bersih dan tidak berminyak.','Periksa kebocoran di kaliper, selang, atau master rem.','Segera ke bengkel: rem adalah komponen keselamatan.']],
 ['Tarikan berat atau CVT bergetar',['Periksa roller CVT: aus atau peyang membuat tarikan berat.','Periksa V-belt: retak, licin, atau sudah melewati batas lebar.','Cek pegas CVT dan kampas kopling ganda.','Bersihkan rumah CVT dari debu kampas.','Getaran saat mulai berjalan sering berasal dari kampas kopling atau mangkoknya.']],
 ['Aki cepat habis',['Ukur tegangan aki saat mesin hidup di putaran sedang: umumnya sekitar 13,5 sampai 15 V.','Tegangan tidak naik berarti curigai kiprok atau spul pengisian.','Cek terminal aki: kotor, kendur, atau berkarat.','Periksa pemakaian listrik tambahan dan arus bocor saat kunci OFF.','Aki yang sudah lama bisa lemah walau pengisian normal; uji dengan beban.']],
 ['Knalpot berasap',['Asap putih tipis saat mesin dingin biasanya uap air dan normal.','Asap hitam: campuran terlalu kaya. Cek filter udara, injektor, atau karburator.','Asap biru atau putih tebal berbau oli: oli ikut terbakar. Curigai ring piston atau seal klep.','Periksa juga apakah oli mesin berlebihan.']]
];
var KM=[
 ['TMA / TMB','Titik Mati Atas dan Bawah: posisi piston tertinggi dan terendah di silinder.'],
 ['Bore dan stroke','Diameter silinder dan panjang langkah piston; menentukan kapasitas mesin.'],
 ['Rasio kompresi','Perbandingan volume silinder saat piston di TMB dengan saat di TMA.'],
 ['Torsi','Gaya putar mesin (Nm). Tenaga adalah torsi dikalikan putaran mesin.'],
 ['CVT','Transmisi otomatis motor matic: V-belt dan dua puli yang mengubah rasio sendiri.'],
 ['V-belt','Sabuk karet penghubung puli primer dan sekunder pada CVT.'],
 ['Roller CVT','Pemberat berbentuk rol yang terdorong keluar saat putaran naik dan mengubah rasio puli.'],
 ['Kampas kopling ganda','Kopling sentrifugal matic yang menyalurkan tenaga ke gardan saat putaran naik.'],
 ['Gardan','Roda gigi penerus tenaga ke roda belakang pada motor matic; memakai oli sendiri.'],
 ['Busi','Penghasil percikan api untuk membakar campuran bahan bakar dan udara.'],
 ['Koil','Penaik tegangan baterai menjadi tegangan tinggi untuk busi.'],
 ['CDI','Capacitor Discharge Ignition: pengatur waktu pengapian pada sistem lama.'],
 ['ECU','Unit kontrol elektronik yang mengatur injeksi dan pengapian pada motor injeksi.'],
 ['Injektor','Penyemprot bahan bakar yang dikendalikan ECU; pengganti karburator.'],
 ['Karburator','Pencampur udara dan bensin secara mekanik.'],
 ['TPS','Throttle Position Sensor: sensor posisi bukaan gas untuk ECU.'],
 ['Spul / ACG','Pembangkit listrik motor yang diputar mesin untuk mengisi aki.'],
 ['Kiprok','Regulator dan penyearah: mengubah listrik AC dan menjaga tegangan pengisian aki.'],
 ['Celah klep','Jarak antara pelatuk atau noken as dan klep; harus sesuai spesifikasi pabrikan.'],
 ['Noken as','Poros bergerigi pembuka klep (camshaft).'],
 ['Kruk as','Poros engkol yang mengubah gerak naik turun piston menjadi putaran.'],
 ['Ring piston','Cincin penyekat kompresi dan pengatur lapisan oli di dinding silinder.'],
 ['Oktan (RON)','Ukuran ketahanan bahan bakar terhadap ketukan; makin tinggi, makin tahan.'],
 ['JASO MA / MB','Klasifikasi oli motor: MA untuk kopling basah (manual), MB untuk matic.'],
 ['SAE 10W-30','Kekentalan oli: angka depan W untuk kondisi dingin, angka belakang kondisi panas.'],
 ['DOT 3 / DOT 4','Jenis minyak rem berbasis glikol; DOT 4 bertitik didih lebih tinggi. Jangan dicampur dengan DOT 5.'],
 ['Tubeless','Ban tanpa ban dalam; bocor halus lebih lambat kempis.'],
 ['Overheat','Suhu mesin berlebih akibat pendinginan atau pelumasan bermasalah.'],
 ['Idle','Putaran stasioner: mesin hidup tanpa gas.']
];
var PAGES=[['kalkulator-motor.html','Kalkulator mesin motor: cc, rasio kompresi, BBM, servis','Hitung kapasitas mesin, rasio kompresi, konsumsi BBM, dan jadwal servis motor.','kalk'],['cek-gejala-motor.html','Cek gejala kerusakan motor','Langkah periksa berurutan untuk motor sulit hidup, brebet, boros, rem kurang pakem, dan lainnya.','gejala'],['siap-berkendara.html','Daftar periksa sebelum berkendara','Sepuluh butir pemeriksaan singkat agar motor siap dan aman dipakai.','siap'],['kamus-otomotif.html','Kamus istilah otomotif sepeda motor','Istilah mesin, CVT, kelistrikan, dan oli dijelaskan singkat.','kamus'],['tips-rawat-motor.html','Tips rawat dan hemat BBM motor','Enam kebiasaan sederhana agar motor awet dan irit.','']];
var FAQ=[['Bagaimana cara menghitung rasio kompresi motor?','Rasio kompresi dihitung dengan rumus (Vs + Vc) / Vc, dengan Vs volume langkah silinder dan Vc volume ruang bakar. Misalnya Vs 124,8 cc dan Vc 13,3 cc menghasilkan sekitar 10,4 : 1.'],['Bagaimana menghitung kapasitas mesin (cc)?','Kalikan luas lingkaran silinder dengan langkah piston dan jumlah silinder: π/4 × bore² × stroke × jumlah silinder. Bore 52,4 mm dan stroke 57,9 mm memberi sekitar 124,9 cc.'],['Motor sulit hidup, apa yang diperiksa lebih dulu?','Mulai dari yang paling mudah: BBM, tegangan aki, saklar pengaman (standar samping, rem, netral), lalu busi dan filter udara. Urutan lengkapnya ada di panduan cek gejala.'],['Apa beda oli JASO MA dan MB?','MA untuk motor berkopling basah (umumnya motor manual), MB untuk motor matic. Pilih sesuai buku manual motor Anda.'],['Siapa yang boleh memakai aplikasi ini?','Alat bantu otomotif terbuka untuk umum tanpa login. Aplikasi praktik (LKPD, UKK, CBT, PKL) untuk warga SMKS Darul Fatwa dan SMKS Medina Bandung dengan akun dari sekolah.']];
function f(x,d){return x.toLocaleString('id-ID',{maximumFractionDigits:d==null?2:d})}
function nm(s){var v=parseFloat(String(s).replace(',','.'));return isFinite(v)?v:NaN}
function inp(k,l,ph){return '<label class="f">'+l+'<input inputmode="decimal" data-k="'+k+'" placeholder="'+ph+'" autocomplete="off"></label>'}
function chips(arr,cur,a){return '<div class="chips pb-chips" role="group">'+arr.map(function(x){return '<button type="button" data-pb="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}

/* ---------- isi lembar ---------- */
function bodyKalk(){
 var T=[['cc','Volume cc'],['kr','Kompresi'],['bbm','BBM'],['sv','Servis']],h=chips(T,P.tab,'tab'),b='';
 if(P.tab==='cc')b=inp('b','Diameter silinder / bore (mm)','mis. 52,4')+inp('s','Langkah piston / stroke (mm)','mis. 57,9')+inp('n','Jumlah silinder','1');
 else if(P.tab==='kr')b=inp('vs','Volume langkah Vs (cc)','mis. 124,8')+inp('vc','Volume ruang bakar Vc (cc)','mis. 12,5');
 else if(P.tab==='bbm')b=inp('km','Jarak tempuh (km)','mis. 180')+inp('l','BBM terpakai, isi penuh ke penuh (liter)','mis. 3,2')+inp('hg','Harga per liter, opsional (Rp)','mis. 13000');
 else b=inp('now','Odometer sekarang (km)','mis. 15200')+inp('last','Odometer saat servis terakhir (km)','mis. 12000');
 return h+'<div class="pb-form">'+b+'</div><div class="pb-out" id="pb-out" aria-live="polite">Isi data di atas untuk melihat hasil.</div>'+
  (P.tab==='sv'?'<p class="note">Interval hanya acuan umum, bukan angka pabrikan. Ikuti buku manual motor Anda.</p>':'')
}
function hitung(){
 var o=document.getElementById('pb-out');if(!o)return;
 var v=function(k){var e=document.querySelector('[data-k="'+k+'"]');return e?nm(e.value):NaN},h='';
 if(P.tab==='cc'){var b=v('b'),s=v('s'),n=isFinite(v('n'))&&v('n')>0?v('n'):1;
  if(b>0&&s>0)h='<div class="pb-big">'+f(Math.PI/4*b*b*s*n/1000,1)+' cc</div><div>Bore dibanding stroke: '+f(b/s)+(b>s*1.02?' (oversquare, karakter putaran tinggi)':b<s*.98?' (undersquare, karakter torsi bawah)':' (square)')+'</div>'}
 else if(P.tab==='kr'){var vs=v('vs'),vc=v('vc');
  if(vs>0&&vc>0)h='<div class="pb-big">'+f((vs+vc)/vc)+' : 1</div><div>Rumus (Vs + Vc) / Vc. Makin tinggi rasio, makin besar tenaga, tetapi bahan bakar harus beroktan sesuai.</div>'}
 else if(P.tab==='bbm'){var km=v('km'),l=v('l'),hg=v('hg');
  if(km>0&&l>0)h='<div class="pb-big">'+f(km/l)+' km/liter</div><div>'+f(l/km*100)+' liter per 100 km'+(hg>0?'<br>Biaya sekitar Rp '+f(hg*l/km,0)+' per km, Rp '+f(hg*l/km*100,0)+' per 100 km':'')+'</div>'}
 else{var now=v('now'),ls=v('last');
  if(now>=0&&ls>=0&&now>=ls)h=SV.map(function(x){var due=ls+x[1],sisa=due-now,c=sisa<0?'bad':sisa<=500?'warn':'ok',t=sisa<0?'Lewat '+f(-sisa,0)+' km':sisa<=500?'Segera, '+f(sisa,0)+' km':'Sisa '+f(sisa,0)+' km';
   return '<div class="pb-row"><span><b>'+x[0]+'</b><small>ganti di '+f(due,0)+' km</small></span><span class="pill '+c+'">'+t+'</span></div>'}).join('')}
 o.innerHTML=h||'Isi data di atas untuk melihat hasil.';
}
function nSiap(){var k=0;SP.forEach(function(_,i){if(P.on['s'+i])k++});return k}
function ketSiap(){var k=nSiap();return k===SP.length?'Siap berkendara. Selamat jalan dan hati-hati!':k+' dari '+SP.length+' butir diperiksa'}
function bodySiap(){
 var k=nSiap();
 return '<div><p class="note" id="pb-gp">'+ketSiap()+'</p><div class="meter" aria-hidden="true"><i id="pb-bar" style="width:'+Math.round(k/SP.length*100)+'%"></i></div></div><div class="pb-list">'+SP.map(function(x,i){var id='s'+i;
  return '<label class="pb-step"><input type="checkbox" data-st="'+id+'"'+(P.on[id]?' checked':'')+'><span><em>'+(i+1)+'</em>'+x+'</span></label>'}).join('')+'</div><button type="button" class="btn small" data-pb="ulang">Mulai ulang daftar</button><p class="note">Lakukan sebelum berangkat, terutama untuk perjalanan jauh. Bila ada butir yang meragukan, periksakan ke bengkel dulu.</p>'
}
function bodyGejala(){
 var g=G[P.g],T=G.map(function(x,i){return [String(i),x[0]]}),k=0;
 g[1].forEach(function(_,i){if(P.on['g'+P.g+'-'+i])k++});
 return chips(T,String(P.g),'gej')+'<p class="note" id="pb-gp">'+k+' dari '+g[1].length+' langkah diperiksa</p><div class="pb-list">'+g[1].map(function(s,i){
  var id='g'+P.g+'-'+i;return '<label class="pb-step"><input type="checkbox" data-st="'+id+'"'+(P.on[id]?' checked':'')+'><span><em>'+(i+1)+'</em>'+s+'</span></label>'}).join('')+'</div><p class="note">Urutan dari penyebab yang paling sering dan paling mudah dicek. Untuk bagian yang berisiko, percayakan pada mekanik.</p>'
}
function listKamus(q){
 q=String(q||'').toLowerCase().trim();
 var r=KM.filter(function(x){return !q||(x[0]+' '+x[1]).toLowerCase().indexOf(q)>-1});
 return r.length?r.map(function(x){return '<div class="pb-li"><div><b>'+x[0]+'</b><p>'+x[1]+'</p></div></div>'}).join(''):'<p class="muted">Istilah tidak ditemukan.</p>'
}
function bodyKamus(){return '<label class="f">Cari istilah<input id="pb-q" type="search" placeholder="mis. CVT, busi, torsi" autocomplete="off" value="'+esc(P.q)+'"></label><div class="pb-list" id="pb-kl">'+listKamus(P.q)+'</div>'}
function isi(){var t=P.tool;return t==='kalk'?bodyKalk():t==='siap'?bodySiap():t==='gejala'?bodyGejala():bodyKamus()}
function sheet(){
 if(!P.tool)return '';
 var T=TOOLS.filter(function(x){return x[0]===P.tool})[0];
 return '<div class="pb-scrim" data-pb="tutup"></div><section class="pb-sheet" role="dialog" aria-modal="true" aria-label="'+T[1]+'"><div class="pb-grab" aria-hidden="true"><i></i></div><div class="pb-sh"><span class="pb-ic">'+svg(IC[T[0]],22)+'</span><div><b>'+T[1]+'</b><small>'+T[2]+'</small></div><button type="button" class="pb-x" data-pb="tutup" aria-label="Tutup">'+svg(IC.x,20)+'</button></div><div class="pb-body" id="pb-body">'+isi()+'</div></section>'
}

/* ---------- beranda ---------- */
function terpasang(){try{return !!((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||(typeof navigator!=='undefined'&&navigator.standalone))}catch(e){return false}}
function pub(){
 var sp=schParam(),k=sp?SCH_LIST[sp]:null,moto='<svg class="moto" viewBox="0 0 170 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="66" r="19"/><circle cx="138" cy="66" r="19"/><circle cx="32" cy="66" r="5"/><circle cx="138" cy="66" r="5"/><path d="M32 66 56 42h40l14 24M96 42l12-22h16M108 20 138 66M60 42l-6-8h24M62 66h32l8-14"/></svg>';
 var pasang=terpasang()?'':'<button type="button" class="btn pb-g" data-pb="pasang">'+svg(IC.unduh,18)+'Pasang di HP</button>';
 var sek=(sp?[sp]:SCH_URUT).map(function(c){var s=SCH_LIST[c];
  return '<article class="pb-sk"><img class="logo" src="'+s.logo+'" alt="" loading="lazy"><div><b>'+s.nama+'</b><address>'+esc(s.alamat)+'</address><p class="note">NPSN '+s.npsn+' · '+s.program+'</p><div class="pb-act"><a class="btn small" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.nama+', '+s.alamat)+'" target="_blank" rel="noopener">'+svg(IC.pin,16)+'Buka peta</a><button type="button" class="btn small primary" data-pb="masuksek" data-v="'+c+'">Masuk warga sekolah</button></div></div></article>'}).join('');
 return '<div class="pb"><main>'+
  '<section class="pb-hero" aria-labelledby="pb-jd"><p class="pb-eyebrow">Teknik Sepeda Motor'+(k?' · '+k.nama:'')+'</p><h1 id="pb-jd">Pahami dan rawat motor dengan lebih mudah</h1><p>Alat bantu otomotif gratis untuk siapa saja, dan aplikasi praktik belajar untuk warga '+(k?k.nama:'SMKS Darul Fatwa dan SMKS Medina Bandung')+'.</p><ul class="pb-pts" aria-label="Keunggulan">'+['Gratis','Tanpa login','Data tetap di HP'].map(function(x){return '<li>'+svg(IC.cek,14)+x+'</li>'}).join('')+'</ul>'+moto+'<div class="pb-cta"><button type="button" class="btn pb-w" data-pb="masuk">Masuk aplikasi sekolah</button>'+pasang+'</div></section>'+
  '<h2 class="pb-h">Alat bantu otomotif<small>Gratis, tanpa login</small></h2><div class="pb-grid">'+TOOLS.map(function(t,i){return '<button type="button" class="pb-tc" style="--i:'+i+'" data-pb="tool" data-v="'+t[0]+'"><span class="pb-ic">'+svg(IC[t[0]],24)+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small></button>'}).join('')+'</div>'+
  '<h2 class="pb-h">Tips rawat dan hemat BBM<small>Praktis untuk sehari-hari</small></h2><ul class="pb-fit">'+TIPS.map(function(x){return '<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>'}).join('')+'</ul>'+
  '<h2 class="pb-h">Panduan lengkap<small>Bisa dibaca tanpa login</small></h2><ul class="pb-fit pb-nav">'+PAGES.map(function(x){return '<li><a href="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></a></li>'}).join('')+'</ul>'+
  '<h2 class="pb-h">Pertanyaan umum</h2><div class="pb-faq">'+FAQ.map(function(x){return '<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>'}).join('')+'</div>'+
  '<h2 class="pb-h">'+(k?'Sekolah':'Sekolah kami')+'</h2>'+sek+'</main>'+
  '<footer class="pb-ft"><div class="pb-act"><button type="button" class="btn small" data-pb="bagi">'+svg(IC.bagi,16)+'Bagikan</button><a class="btn small" href="tentang.html">Tentang aplikasi</a></div><p class="note">© 2026 '+(k?k.nama:'SMKS Darul Fatwa · SMKS Medina Bandung')+' | supported by @pakar1501</p></footer></div>'+sheet()
}

/* ---------- pasang ke layar: viewLogin lama dipakai sebagai layar masuk ---------- */
function masuk(){return location.hash==='#masuk'||!!(A&&(A.err||A.reg))}
var vl=viewLogin;
viewLogin=function(){
 if(masuk()){P.tool='';document.body.style.overflow='';return vl().replace('<div class="auth">','<div class="auth"><button type="button" class="pb-back" data-pb="beranda">'+svg(IC.kembali,18)+'Beranda</button>')}
 var d=/^#alat-(kalk|siap|gejala|kamus)$/.exec(location.hash);
 if(d&&!P.tool&&!P.dl){P.dl=1;P.tool=d[1];document.body.style.overflow='hidden'}
 return pub();
};

/* ---------- aksi ---------- */
function tutup(){
 if(!P.tool)return;P.tool='';document.body.style.overflow='';
 var a=document.querySelector('.pb-scrim'),b=document.querySelector('.pb-sheet');if(a)a.remove();if(b)b.remove();
}
function buka(t){
 P.tool=t;if(t==='kalk')P.tab='cc';
 var app=document.getElementById('app');app.insertAdjacentHTML('beforeend',sheet());document.body.style.overflow='hidden';
 try{history.pushState({sheet:'pb'},'')}catch(e){}
 var x=document.querySelector('.pb-x');if(x)x.focus();
}
function segar(){var b=document.getElementById('pb-body');if(b)b.innerHTML=isi()}
function bagi(){
 var d={title:'KBM Praktik TBSM',text:'Alat bantu otomotif gratis dan aplikasi praktik Teknik Sepeda Motor.',url:location.origin+location.pathname};
 if(navigator.share){navigator.share(d).catch(function(){})}
 else if(navigator.clipboard){navigator.clipboard.writeText(d.url).then(function(){toast('Tautan disalin')},function(){toast(d.url)})}
 else toast(d.url);
}
document.addEventListener('click',function(e){
 if(S.user)return;var b=e.target.closest('[data-pb]');if(!b)return;
 var a=b.dataset.pb,v=b.dataset.v;
 if(a==='masuk'){location.hash='masuk'}
 else if(a==='masuksek'){schSimpan(v);schTerap();location.hash='masuk'}
 else if(a==='beranda'){history.replaceState(history.state,'',location.pathname+location.search);render();window.scrollTo(0,0)}
 else if(a==='tool')buka(v);
 else if(a==='tutup'){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}
 else if(a==='tab'){P.tab=v;segar()}
 else if(a==='ulang'){SP.forEach(function(_,i){delete P.on['s'+i]});segar()}
 else if(a==='gej'){P.g=+v;segar()}
 else if(a==='pasang'){if(typeof deferredInstall!=='undefined'&&deferredInstall){deferredInstall.prompt();deferredInstall.userChoice.then(function(){deferredInstall=null})}else toast('Buka menu peramban lalu pilih Tambahkan ke layar utama')}
 else if(a==='bagi')bagi();
});
document.addEventListener('input',function(e){
 if(S.user)return;var t=e.target;
 if(t.dataset&&t.dataset.k)hitung();
 else if(t.id==='pb-q'){P.q=t.value;var l=document.getElementById('pb-kl');if(l)l.innerHTML=listKamus(P.q)}
});
document.addEventListener('change',function(e){
 var t=e.target;if(S.user||!t.dataset||!t.dataset.st)return;
 P.on[t.dataset.st]=t.checked;var p=document.getElementById('pb-gp');
 if(P.tool==='siap'){if(p)p.textContent=ketSiap();var br=document.getElementById('pb-bar');if(br)br.style.width=Math.round(nSiap()/SP.length*100)+'%';return}
 var g=G[P.g],k=0;g[1].forEach(function(_,i){if(P.on['g'+P.g+'-'+i])k++});
 if(p)p.textContent=k+' dari '+g[1].length+' langkah diperiksa';
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&P.tool&&!S.user){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}});
window.addEventListener('popstate',function(){if(P.tool&&!(history.state&&history.state.sheet==='pb'))tutup()});
window.addEventListener('hashchange',function(){if(!S.user){render();window.scrollTo(0,0)}});
})();
