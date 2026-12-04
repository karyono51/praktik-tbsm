/* publik.js: Beranda publik, tampilan awal SEBELUM login (docs-PUBLIK.md). Login dibuka lewat tombol Masuk (alamat #masuk).
   Isinya alat bantu otomotif yang berguna untuk siapa saja dan berjalan penuh di perangkat (tanpa server, tanpa data pengguna).
   Memakai viewLogin() yang sudah ada sebagai layar masuk; dimuat sebelum rute.js. Lembar alat memakai state {sheet:'pb'} agar tombol back HP menutup lembar (back.js mengabaikannya). */
(function(){
var P={tool:'',tab:'cc',q:'',g:0,kc:0,on:{},lg:0,id:''};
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
 cek:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 aki:'<rect x="2.5" y="7" width="17" height="11" rx="2"/><path d="M22 11v3M8 10.5v4M6 12.5h4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 daya:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
 konv:'<path d="M7 7h12M15 3l4 4-4 4M17 17H5M9 13l-4 4 4 4"/>',
 cari:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 panah:'<path d="M9 5l7 7-7 7"/>',
 turun:'<path d="M6 9l6 6 6-6"/>',
 salin:'<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'
};
var TOOLS=[['kalk','Kalkulator mesin','cc, rasio kompresi, BBM, jadwal servis','cc bore stroke kompresi bbm konsumsi servis odometer volume silinder'],['siap','Siap berkendara','Daftar periksa sebelum jalan','periksa ban rem lampu oli berkendara touring'],['gejala','Cek gejala','Urutan periksa kerusakan umum','gejala rusak mogok brebet boros rem asap cvt'],['kamus','Kamus otomotif','Istilah mesin dan kelistrikan','istilah kamus arti busi koil cdi ecu torsi'],['aki','Cek aki dan pengisian','Tegangan aki, kiprok, starter','aki accu baterai tegangan voltase kiprok spul starter multimeter'],['gear','Gir dan kecepatan','Rasio akhir, rpm, ukuran ban','gir gear sprocket rantai rasio kecepatan rpm ban velg'],['daya','Torsi dan tenaga','Nm, rpm ke PS, HP, kW','torsi tenaga daya hp ps kw dyno nm rpm'],['konv','Konversi satuan','Nm, psi, kPa, mm, inci','konversi satuan nm kgf psi kpa bar mm inci liter']];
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
var PAGES=[['teknologi-motor.html','Teknologi motor terbaru: injeksi, listrik, ABS, fitur pintar','Cara kerja injeksi, motor listrik, ABS, dan fitur pintar, plus catatan buat bengkel.',''],['kalkulator-motor.html','Kalkulator mesin motor: cc, rasio kompresi, BBM, servis','Hitung kapasitas mesin, rasio kompresi, konsumsi BBM, dan jadwal servis motor.','kalk'],['cek-gejala-motor.html','Cek gejala kerusakan motor','Langkah periksa berurutan untuk motor sulit hidup, brebet, boros, rem kurang pakem, dan lainnya.','gejala'],['siap-berkendara.html','Daftar periksa sebelum berkendara','Sepuluh butir pemeriksaan singkat agar motor siap dan aman dipakai.','siap'],['kamus-otomotif.html','Kamus istilah otomotif sepeda motor','Istilah mesin, CVT, kelistrikan, dan oli dijelaskan singkat.','kamus'],['cek-aki-motor.html','Cek aki dan pengisian motor: batas tegangan normal','Cara mengukur tegangan aki motor dengan multimeter saat mesin mati, hidup, dan starter, beserta arti angkanya.','aki'],['rasio-gir-motor.html','Rasio gir motor dan kecepatan: cara menghitung','Hitung rasio akhir gir depan dan belakang, keliling ban, serta kecepatan pada rpm tertentu untuk motor berantai.','gear'],['torsi-tenaga-motor.html','Torsi dan tenaga motor: rumus Nm ke PS, HP, kW','Rumus mengubah torsi (Nm) dan rpm menjadi tenaga PS, HP, dan kW, lengkap dengan contoh hitung dan sebaliknya.','daya'],['konversi-satuan-motor.html','Konversi satuan motor: Nm, kgf·m, psi, kPa, inci','Tabel konversi torsi, tekanan ban, panjang, dan volume yang sering dipakai di bengkel sepeda motor.','konv'],['tips-rawat-motor.html','Tips rawat dan hemat BBM motor','Enam kebiasaan sederhana agar motor awet dan irit.','']];
var FAQ=[['Bagaimana cara menghitung rasio kompresi motor?','Rasio kompresi dihitung dengan rumus (Vs + Vc) / Vc, dengan Vs volume langkah silinder dan Vc volume ruang bakar. Misalnya Vs 124,8 cc dan Vc 13,3 cc menghasilkan sekitar 10,4 : 1.'],['Bagaimana menghitung kapasitas mesin (cc)?','Kalikan luas lingkaran silinder dengan langkah piston dan jumlah silinder: π/4 × bore² × stroke × jumlah silinder. Bore 52,4 mm dan stroke 57,9 mm memberi sekitar 124,9 cc.'],['Motor sulit hidup, apa yang diperiksa lebih dulu?','Mulai dari yang paling mudah: BBM, tegangan aki, saklar pengaman (standar samping, rem, netral), lalu busi dan filter udara. Urutan lengkapnya ada di panduan cek gejala.'],['Apa beda oli JASO MA dan MB?','MA untuk motor berkopling basah (umumnya motor manual), MB untuk motor matic. Pilih sesuai buku manual motor Anda.'],['Berapa tegangan aki motor yang normal?','Aki 12 V yang sehat menunjukkan sekitar 12,6 V atau lebih saat mesin mati. Saat mesin hidup di putaran sedang, pengisian normal sekitar 13,5 sampai 15 V. Ukur dengan multimeter DC dan bandingkan dengan buku manual motor Anda.'],['Bagaimana menghitung rasio gir motor?','Rasio akhir adalah jumlah gigi gir belakang dibagi gir depan. Gir depan 14 dan belakang 42 memberi 3 : 1. Rasio lebih besar menambah tarikan tetapi menurunkan kecepatan puncak, rasio lebih kecil sebaliknya.'],['Bagaimana mengubah torsi dan rpm menjadi tenaga?','Tenaga (kW) = torsi (Nm) × rpm / 9.549. Kalikan kW dengan 1,36 untuk PS atau 1,34 untuk HP. Torsi 10 Nm pada 6.000 rpm menghasilkan sekitar 6,3 kW atau 8,5 PS.'],['Siapa yang boleh memakai aplikasi ini?','Alat bantu otomotif terbuka untuk umum tanpa login. Aplikasi praktik (LKPD, UKK, CBT, PKL) untuk warga SMKS Darul Fatwa dan SMKS Medina Bandung dengan akun dari sekolah.']];
function f(x,d){return x.toLocaleString('id-ID',{maximumFractionDigits:d==null?2:d})}
function nm(s){var v=parseFloat(String(s).replace(',','.'));return isFinite(v)?v:NaN}
function inp(k,l,ph){return '<label class="f">'+l+'<input inputmode="decimal" data-k="'+k+'" placeholder="'+ph+'" autocomplete="off"></label>'}
function chips(arr,cur,a){return '<div class="chips pb-chips" role="group">'+arr.map(function(x){return '<button type="button" data-pb="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}

var KV=[['Torsi',[['Nm',1],['kgf·m',9.80665],['kgf·cm',.0980665],['lb·ft',1.3558179]],'Torsi baut dan mesin sering diberi dalam Nm atau kgf·m; pastikan satuan sebelum mengencangkan.'],['Tekanan',[['kPa',1],['psi',6.894757],['bar',100],['kgf/cm²',98.0665]],'Tekanan ban yang benar tertera di label motor; ukur saat ban dingin.'],['Panjang',[['mm',1],['cm',10],['inci',25.4]],'Ukuran velg dan ban umumnya dalam inci, bore dan stroke dalam mm.'],['Volume',[['cc atau ml',1],['liter',1000]],'1 cc sama dengan 1 ml.']];
function angka(x){return x.toLocaleString('id-ID',{maximumFractionDigits:4,useGrouping:false})}
function konvAll(c,i,txt){var u=KV[c][1],v=nm(txt);if(!isFinite(v))return u.map(function(){return ''});var base=v*u[i][1];return u.map(function(x,j){return j===i?String(txt):angka(base/x[1])})}
function salinBtn(){return '<button type="button" class="btn small pb-salin" data-pb="salin">'+svg(IC.salin,16)+'Salin hasil</button>'}
function tabAwal(t){return t==='kalk'?'cc':t==='daya'?'tq':t==='aki'||t==='gear'?t:P.tab}
/* ---------- isi lembar ---------- */
function bodyKalk(){
 var T=[['cc','Volume cc'],['kr','Kompresi'],['bbm','BBM'],['sv','Servis']],h=chips(T,P.tab,'tab'),b='';
 if(P.tab==='cc')b=inp('b','Diameter silinder / bore (mm)','mis. 52,4')+inp('s','Langkah piston / stroke (mm)','mis. 57,9')+inp('n','Jumlah silinder','1');
 else if(P.tab==='kr')b=inp('vs','Volume langkah Vs (cc)','mis. 124,8')+inp('vc','Volume ruang bakar Vc (cc)','mis. 12,5');
 else if(P.tab==='bbm')b=inp('km','Jarak tempuh (km)','mis. 180')+inp('l','BBM terpakai, isi penuh ke penuh (liter)','mis. 3,2')+inp('hg','Harga per liter, opsional (Rp)','mis. 13000');
 else b=inp('now','Odometer sekarang (km)','mis. 15200')+inp('last','Odometer saat servis terakhir (km)','mis. 12000');
 return h+'<div class="pb-form">'+b+'</div><div class="pb-out" id="pb-out" aria-live="polite">Isi data di atas untuk melihat hasil.</div>'+salinBtn()+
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
 else if(P.tab==='aki'){var vo=v('vo'),vn=v('vn'),vs=v('vst'),r=[];
  if(vo>0)r.push(['Aki mesin mati',f(vo,2)+' V',vo>=12.6?'ok':vo>=12.4?'ok':vo>=12?'warn':'bad',vo>=12.6?'Penuh':vo>=12.4?'Cukup':vo>=12?'Lemah, isi ulang':'Kosong atau rusak']);
  if(vn>0)r.push(['Mesin hidup (putaran sedang)',f(vn,2)+' V',vn>15?'bad':vn>=13.5?'ok':vn>=12.8?'warn':'bad',vn>15?'Terlalu tinggi, curigai kiprok':vn>=13.5?'Pengisian normal':vn>=12.8?'Pengisian kurang':'Tidak mengisi']);
  if(vs>0)r.push(['Saat starter ditekan',f(vs,2)+' V',vs>=9.6?'ok':vs>=9?'warn':'bad',vs>=9.6?'Kuat':vs>=9?'Mulai lemah':'Jatuh, aki lemah']);
  h=r.map(function(x){return '<div class="pb-row"><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span><span class="pill '+x[2]+'">'+x[3]+'</span></div>'}).join('');
  if(r.some(function(x){return x[2]==='bad'}))h+='<p class="note">Ada nilai di luar batas. Bersihkan terminal, uji ulang, lalu cek aki, kiprok, dan spul sesuai panduan Aki cepat habis.</p>'}
 else if(P.tab==='gear'){var gd=v('gd'),gb=v('gb'),rt=isFinite(v('rt'))&&v('rt')>0?v('rt'):1,lb=v('lb'),pr=v('pr'),vg=v('vg'),rp=v('rpm');
  if(gd>0&&gb>0){var ra=gb/gd;h='<div class="pb-big">'+f(ra,3)+' : 1</div><div>Rasio akhir (gir belakang / gir depan). Makin besar, tarikan makin ringan tetapi kecepatan puncak turun.</div>';
   if(lb>0&&pr>0&&vg>0){var kl=Math.PI*(vg*25.4+2*lb*pr/100)/1000,rw=rt*ra;h+='<div class="pb-row"><span><b>Keliling ban</b></span><span>'+f(kl,3)+' m</span></div><div class="pb-row"><span><b>Putaran mesin pada 60 km/jam</b></span><span>'+f(60000/60/kl*rw,0)+' rpm</span></div>';
    if(rp>0)h+='<div class="pb-row"><span><b>Kecepatan pada '+f(rp,0)+' rpm</b></span><span>'+f(rp/rw*kl*60/1000,1)+' km/jam</span></div>'}}}
 else if(P.tab==='tq'){var tq=v('tq'),rr=v('rpm');
  if(tq>0&&rr>0){var kw=tq*rr/9549.3;h='<div class="pb-big">'+f(kw*1.35962,1)+' PS</div><div>'+f(kw,2)+' kW · '+f(kw*1.34102,1)+' HP<br>Rumus: tenaga (kW) = torsi (Nm) × rpm / 9.549</div>'}}
 else if(P.tab==='pw'){var ps=v('ps'),rq=v('rpm');
  if(ps>0&&rq>0){var kw2=ps/1.35962;h='<div class="pb-big">'+f(kw2*9549.3/rq,1)+' Nm</div><div>'+f(kw2,2)+' kW · '+f(kw2*1.34102,1)+' HP pada '+f(rq,0)+' rpm</div>'}}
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
function outBox(){return '<div class="pb-out" id="pb-out" aria-live="polite">Isi data di atas untuk melihat hasil.</div>'+salinBtn()}
function bodyAki(){return '<p class="note">Ukur dengan multimeter DC. Aki diistirahatkan minimal satu jam sebelum mengukur tegangan mesin mati. Isi yang Anda punya saja.</p><div class="pb-form">'+inp('vo','Tegangan aki, mesin mati (V)','mis. 12,6')+inp('vn','Tegangan aki, mesin hidup di putaran sedang (V)','mis. 14,2')+inp('vst','Tegangan terendah saat starter ditekan (V)','mis. 10,1')+'</div>'+outBox()+'<p class="note">Batas ini acuan umum aki motor 12 V, bukan angka pabrikan.</p>'}
function bodyGear(){return '<p class="note">Untuk motor berantai atau bergir. Rasio transmisi total (primer dikali gigi) opsional; kosongkan bila tidak tahu.</p><div class="pb-form">'+inp('gd','Jumlah gigi depan (gir sproket)','mis. 14')+inp('gb','Jumlah gigi belakang (gir roda)','mis. 42')+inp('lb','Lebar ban (mm)','mis. 80')+inp('pr','Profil ban (%)','mis. 90')+inp('vg','Diameter velg (inci)','mis. 17')+inp('rt','Rasio transmisi total, opsional','mis. 1')+inp('rpm','Putaran mesin, opsional (rpm)','mis. 8000')+'</div>'+outBox()+'<p class="note">Hasil teoretis, tanpa selip dan tanpa perubahan diameter ban saat melaju.</p>'}
function bodyDaya(){var T=[['tq','Torsi ke tenaga'],['pw','Tenaga ke torsi']];return chips(T,P.tab,'tab')+'<div class="pb-form">'+(P.tab==='tq'?inp('tq','Torsi (Nm)','mis. 10,4'):inp('ps','Tenaga (PS)','mis. 9,5'))+inp('rpm','Putaran mesin (rpm)','mis. 6500')+'</div>'+outBox()+'<p class="note">1 PS = 0,7355 kW. 1 HP = 0,7457 kW.</p>'}
function bodyKonv(){var k=KV[P.kc],T=KV.map(function(x,i){return [String(i),x[0]]});return chips(T,String(P.kc),'kat')+'<div class="pb-form">'+k[1].map(function(u,i){return '<label class="f">'+u[0]+'<input inputmode="decimal" data-kc="'+i+'" placeholder="0" autocomplete="off"></label>'}).join('')+'</div><p class="note">Ketik di kolom mana pun, kolom lain mengikuti. '+k[2]+'</p>'}
function isi(){var t=P.tool;return t==='kalk'?bodyKalk():t==='siap'?bodySiap():t==='gejala'?bodyGejala():t==='aki'?bodyAki():t==='gear'?bodyGear():t==='daya'?bodyDaya():t==='konv'?bodyKonv():bodyKamus()}
function sheet(){
 if(!P.tool)return '';
 var T=TOOLS.filter(function(x){return x[0]===P.tool})[0];
 return '<div class="pb-scrim" data-pb="tutup"></div><section class="pb-sheet" role="dialog" aria-modal="true" aria-label="'+T[1]+'"><div class="pb-grab" aria-hidden="true"><i></i></div><div class="pb-sh"><span class="pb-ic">'+svg(IC[T[0]],22)+'</span><div><b>'+T[1]+'</b><small>'+T[2]+'</small></div><button type="button" class="pb-x" data-pb="tutup" aria-label="Tutup">'+svg(IC.x,20)+'</button></div><div class="pb-body" id="pb-body">'+isi()+'</div></section>'
}

/* ---------- teknologi dan profil (beranda tanpa ?s=) ---------- */
var TEK=[["injeksi", "Injeksi bahan bakar (EFI)", "ECU membaca sensor lalu menentukan berapa lama injektor menyemprot bensin. Campurannya lebih pas, lebih irit, dan emisinya lebih bersih daripada karburator.", "tidak ada lagi setelan jarum atau skrup pilot. Yang diperiksa adalah sensor, kelistrikan, dan kebersihan sistem."], ["injeksi", "Sensor: mata dan telinga ECU", "Sensor posisi gas (TPS), tekanan udara (MAP), dan suhu mesin memberi tahu ECU kondisi mesin. Saat mesin dingin, bensin ditambah otomatis, jadi tidak perlu choke.", "brebet atau susah hidup sering berasal dari sensor atau konektor longgar. Ukur dulu pakai multimeter sebelum membongkar mesin."], ["injeksi", "Sensor oksigen", "Membaca sisa oksigen di knalpot supaya ECU bisa menjaga campuran bensin dan udara tetap ideal.", "sensor yang melemah bikin boros dan napas mesin kasar. Jangan asal dicopot."], ["injeksi", "Pompa bensin dan tekanan", "Injektor butuh tekanan bensin yang stabil. Pompa listrik bekerja di dalam tangki.", "bensin kotor dan filter mampet membuat tekanan turun. Periksa sesuai spesifikasi pabrikan."], ["injeksi", "Diagnosa dengan alat scan", "ECU menyimpan kode gangguan, dan lampu indikator mesin menyala saat ada masalah.", "baca kodenya dulu, baru ganti komponen. Hemat waktu dan biaya."], ["injeksi", "Throttle by wire dan idling stop", "Gas diatur sensor dan komputer, bukan kabel. Idling stop mematikan mesin saat berhenti dan menghidupkannya lagi begitu gas diputar.", "idling stop membuat aki dan starter bekerja lebih sering, jadi cek aki lebih rutin."], ["listrik", "Motor listrik dan baterai", "Digerakkan motor listrik dan baterai lithium-ion. Banyak model masih punya aki 12 V kecil untuk lampu, klakson, dan kontrol.", "pelajari keselamatan tegangan tinggi dulu. Jangan bongkar kabel atau baterai di luar prosedur pabrikan."], ["listrik", "BMS: penjaga baterai", "Battery Management System memantau tegangan, suhu, dan arus tiap sel supaya baterai awet dan aman.", "baterai yang panas, menggembung, atau berbau bukan untuk dipakai lagi. Serahkan ke teknisi yang berwenang."], ["listrik", "Pengisian dan tukar baterai", "Ada yang diisi dari colokan rumah, ada pula yang baterainya bisa ditukar di stasiun, jadi tidak perlu menunggu penuh.", "cek kabel dan colokan charger dari panas berlebih."], ["listrik", "Rem regeneratif", "Saat gas dilepas atau rem ditarik, motor listrik berbalik jadi generator dan mengisi baterai sedikit demi sedikit.", "kampas rem bisa lebih awet, tapi tetap diperiksa berkala."], ["injeksi listrik", "Hybrid ringan", "Motor generator kecil membantu menyalakan mesin dan menambah tenaga saat akselerasi. Jembatan antara motor injeksi dan motor listrik.", "ada komponen kelistrikan khusus, jadi ikuti prosedur dari pabrikan."], ["keselamatan", "ABS dan traction control", "ABS mencegah roda terkunci saat rem mendadak. Traction control mencegah ban selip saat gas ditarik.", "sensor roda yang kotor dan minyak rem yang lama bisa mengganggu kerja ABS."], ["keselamatan pintar", "Sensor kemiringan (IMU)", "Membaca sudut motor saat menikung, lalu menyesuaikan rem dan traksi. Umumnya ada di motor kelas menengah ke atas.", "kalibrasi biasanya butuh alat diagnosa pabrikan."], ["pintar", "Kopling otomatis (E-Clutch dan DCT)", "Pindah gigi tanpa menarik tuas kopling. Pada E-Clutch, pengendara masih bisa memindah gigi manual kalau mau.", "oli dan minyak kopling harus sesuai spesifikasi, dan jadwal servisnya jangan terlewat."], ["pintar", "Dasbor TFT dan konektivitas", "Layar warna yang tersambung ke HP untuk navigasi, notifikasi, dan catatan servis.", "pembaruan perangkat lunak dan pembacaan kode gangguan lewat alat diagnosa."], ["pintar", "Smart key", "Kunci tidak perlu dimasukkan. Sensor mendeteksi remote yang ada di saku.", "baterai remote yang lemah sering dikira motor rusak. Cek itu dulu."]];
function tekHtml(){
 var C=[['','Semua'],['injeksi','Injeksi'],['listrik','Listrik'],['keselamatan','Keselamatan'],['pintar','Pintar']];
 return '<h2 class="pb-h" id="teknologi">Bedah teknologinya<small>Semuanya berpusat pada komputer dan sensor yang mengatur kerja motor. Ini yang paling mengubah cara kerja bengkel, dan apa yang perlu kamu tahu.</small></h2><div class="pb-tkc" role="group" aria-label="Saring teknologi">'+C.map(function(c,i){return '<button type="button" data-pb="tkf" data-v="'+c[0]+'" aria-pressed="'+(i===0)+'">'+c[1]+'</button>'}).join('')+'</div><div class="pb-tkl">'+TEK.map(function(t){return '<article class="pb-tk" data-c="'+t[0]+'"><h3>'+t[1]+'</h3><p>'+t[2]+'</p><p class="bn"><b>Buat bengkel:</b> '+t[3]+'</p></article>'}).join('')+'</div><p class="note">Ringkasan umum. Fitur beda-beda tiap model dan tahun, dan belum tentu memuat rilis paling baru. Untuk yang pasti, cek buku manual atau dealer resmi.</p>';
}
/* form masuk di beranda profil utama (tanpa ?s=): popup ringkas (email + sandi), memakai penangan submit login yang sama dengan layar masuk lama.
   P.lg: 0 tertutup, 1 baru dibuka (beranimasi), 2 terbuka (render ulang, mis. setelah galat, tanpa animasi masuk ulang) */
function vvStyle(){var v=window.visualViewport;return v?' style="top:'+Math.round(v.offsetTop)+'px;height:'+Math.round(v.height)+'px;bottom:auto"':''}
function fitLg(){var w=document.querySelector('.pb-lgw'),v=window.visualViewport;if(!w||!v)return;w.style.top=Math.round(v.offsetTop)+'px';w.style.height=Math.round(v.height)+'px';w.style.bottom='auto'}
function loginModal(){
 var c=!!(window.Cloud&&Cloud.on),an=P.lg===1;P.lg=2;
 return '<div class="pb-lgw pb-pribadi'+(an?'':' still')+'"'+vvStyle()+'><div class="pb-lgs"></div><div class="pb-mdl'+(A.err?' shake':'')+'" role="dialog" aria-modal="true" aria-labelledby="pb-lgt"><div class="pb-mh"><h2 id="pb-lgt">Masuk</h2><button type="button" class="pb-mx" data-pb="lgx" aria-label="Tutup">'+svg(IC.x,20)+'</button></div>'+
  '<form class="pb-lf" id="pb-login" data-form="login"><label class="f">'+(c?'Email':'Username atau email')+'<input name="id" '+(c?'type="email" inputmode="email" ':'')+'value="'+esc(P.id||'')+'" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label class="f">Kata sandi<input name="pw" type="password" required autocomplete="current-password"></label>'+(A.err?'<p class="err" role="alert">'+esc(A.err)+'</p>':'')+'<button class="btn primary" type="submit"><span>Masuk</span></button></form></div></div>';
}
function profilHtml(){
 var fokus=['Praktik','Penilaian kompetensi','Alat bantu bengkel'].map(function(x){return '<li>'+x+'</li>'}).join('');
 return '<section class="pb-prof" aria-labelledby="pb-pj"><figure class="pb-foto"><img src="assets/kang-nono.jpg" width="1000" height="558" alt="Figur karikatur Kang Nono berseragam bengkel, memegang kunci T di depan mesin motor dan kotak perkakas" loading="lazy" decoding="async"></figure><header class="pb-pk"><div><h2 id="pb-pj">Kang Nono, orang di balik Pakar1501</h2><p class="role"><b>Karyono, S.T.</b>Guru Teknik Bisnis Sepeda Motor</p></div></header>'+
  '<blockquote class="pb-qt"><p>Belajar motor nggak harus bikin pusing.</p></blockquote>'+
  '<div class="pb-bio"><p>Pakar1501 lahir dari niat itu. Aku bikin situs ini biar siapa pun, dari siswa sampai yang suka ngutak-atik motor di rumah, punya teman hitung dan periksa yang simpel.</p><p>Di kelas, sistem yang sama dipakai buat lembar kerja praktik, penilaian kompetensi, sampai ujian berbasis komputer.</p></div>'+
  '<dl class="pb-fk"><div><dt>Panggilan</dt><dd>Kang Nono<small>@pakar1501</small></dd></div><div><dt>Bidang</dt><dd>Teknik Bisnis Sepeda Motor</dd></div><div><dt>Mengajar di</dt><dd>SMKS Darul Fatwa<br>SMKS Medina Bandung</dd></div><div><dt>Fokus</dt><dd><ul class="pb-fc">'+fokus+'</ul></dd></div></dl></section>';
}

/* ---------- beranda ---------- */
function terpasang(){try{return !!((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||(typeof navigator!=='undefined'&&navigator.standalone))}catch(e){return false}}
function pub(){
 var sp=schParam(),k=sp?SCH_LIST[sp]:null,moto='<svg class="moto" viewBox="0 0 170 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="66" r="19"/><circle cx="138" cy="66" r="19"/><circle cx="32" cy="66" r="5"/><circle cx="138" cy="66" r="5"/><path d="M32 66 56 42h40l14 24M96 42l12-22h16M108 20 138 66M60 42l-6-8h24M62 66h32l8-14"/></svg>';
 var pasang=terpasang()?'':'<button type="button" class="btn small" data-pb="pasang">'+svg(IC.unduh,16)+'Pasang di HP</button>';
 var sek=(sp?[sp]:SCH_URUT).map(function(c){var s=SCH_LIST[c];
  return '<article class="pb-sk"><img class="logo" src="'+s.logo+'" alt="" loading="lazy"><div><b>'+s.nama+'</b><address>'+esc(s.alamat)+'</address><p class="note">NPSN '+s.npsn+' · '+s.program+'</p><div class="pb-act"><a class="btn small" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.nama+', '+s.alamat)+'" target="_blank" rel="noopener">'+svg(IC.pin,16)+'Buka peta</a></div></div></article>'}).join('');
 var stat=[[TOOLS.length,'alat bantu'],[G.length,'panduan gejala'],[KM.length,'istilah kamus']].map(function(x){return '<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>'}).join('');
 var saran=['busi','aki','torsi','CVT','rem'].map(function(x){return '<button type="button" data-pb="saran" data-v="'+x+'">'+x+'</button>'}).join('');
 return '<div class="pb'+(k?'':' pb-pribadi')+'"><div class="pb-top" id="pb-top"><div class="pb-topin">'+(k?'<span class="pb-topb">KBM Praktik TBSM</span>':'<span class="pb-topb">Pakar<i>1501</i></span><span class="pb-tn"><button type="button" data-pb="tek">Teknologi</button><button type="button" data-pb="alat">Alat</button></span>')+'<button type="button" class="btn small primary" data-pb="masuk">Masuk</button></div></div><main>'+
  '<section class="pb-hero" aria-labelledby="pb-jd">'+(k?'<p class="pb-eyebrow">Teknik Sepeda Motor · '+k.nama+'</p><h1 id="pb-jd">Pahami dan rawat motor dengan lebih mudah</h1><p>Alat bantu otomotif gratis untuk siapa saja, dan aplikasi praktik belajar untuk warga '+k.nama+'.</p>':'<h1 id="pb-jd">Injeksi, listrik, dan fitur pintar: otaknya motor zaman now.</h1><p>Paham cara kerjanya dulu, baru bongkar. Bedah teknologi motor terbaru plus kalkulator dan modul praktik yang tinggal buka di HP. Gratis, tanpa daftar.</p>')+'<ul class="pb-pts" aria-label="Keunggulan">'+['Gratis','Tanpa login','Data di HP'].map(function(x){return '<li>'+svg(IC.cek,14)+x+'</li>'}).join('')+'</ul>'+moto+'<div class="pb-cta">'+(k?'<button type="button" class="btn pb-w" data-pb="masuk">Masuk aplikasi sekolah</button><button type="button" class="pb-more" data-pb="alat">Coba alat bantu gratis'+svg(IC.turun,16)+'</button>':'<button type="button" class="btn pb-w" data-pb="tek">Bedah teknologinya</button><button type="button" class="pb-more" data-pb="alat">Coba alat bantu'+svg(IC.turun,16)+'</button>')+'</div></section>'+
  (k?'<ul class="pb-stat" aria-label="Isi aplikasi">'+stat+'</ul>':'')+tekHtml()+
  '<h2 class="pb-h" id="alat">Alat bantu otomotif<small>Gratis, tanpa login. Hasil dihitung di HP Anda.</small></h2><label class="pb-find">'+svg(IC.cari,18)+'<input id="pb-cari" type="search" placeholder="Cari alat atau istilah: busi, aki, torsi" autocomplete="off" aria-label="Cari alat atau istilah"></label><div class="pb-saran" aria-label="Contoh pencarian"><span>Coba:</span>'+saran+'</div><div id="pb-hasil" class="pb-hasil" aria-live="polite"></div><div class="pb-grid">'+TOOLS.map(function(t,i){return '<button type="button" class="pb-tc" style="--i:'+i+'" data-pb="tool" data-v="'+t[0]+'" data-cari="'+(t[1]+' '+t[2]+' '+t[3]).toLowerCase()+'"><span class="pb-ic">'+svg(IC[t[0]],24)+'</span><b>'+t[1]+'</b><small>'+t[2]+'</small><span class="pb-go" aria-hidden="true">'+svg(IC.panah,16)+'</span></button>'}).join('')+'</div>'+
  '<h2 class="pb-h">Motor bermasalah?<small>Pilih gejala, langkah periksa langsung muncul</small></h2><div class="pb-gj" role="group" aria-label="Pilih gejala">'+G.map(function(g,i){return '<button type="button" data-pb="gj" data-v="'+i+'">'+g[0]+'</button>'}).join('')+'</div>'+
  '<h2 class="pb-h">Tips rawat dan hemat BBM<small>Geser untuk melihat semua. Praktis untuk sehari-hari.</small></h2><ul class="pb-tips">'+TIPS.map(function(x,i){return '<li><em>'+(i+1)+'</em><b>'+x[0]+'</b><span>'+x[1]+'</span></li>'}).join('')+'</ul>'+
  '<h2 class="pb-h">Panduan lengkap<small>Bisa dibaca tanpa login</small></h2><ul class="pb-nav">'+PAGES.map(function(x){return '<li><a href="'+x[0]+'"><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+svg(IC.panah,18)+'</a></li>'}).join('')+'</ul>'+
  '<h2 class="pb-h">Pertanyaan umum</h2><div class="pb-faq">'+FAQ.map(function(x){return '<details class="pb-fq" name="pb-faq"><summary><span>'+x[0]+'</span><i class="pb-pl" aria-hidden="true"></i></summary><p>'+x[1]+'</p></details>'}).join('')+'</div>'+
  (k?'<h2 class="pb-h">Sekolah</h2>'+sek:profilHtml())+'</main>'+
  '<footer class="pb-ft"><div class="pb-act"><button type="button" class="btn small" data-pb="bagi">'+svg(IC.bagi,16)+'Bagikan</button>'+pasang+'<a class="btn small" href="tentang.html">Tentang aplikasi</a></div><p class="note">'+(k?'© 2026 '+k.nama+' | supported by @pakar1501':'© 2026 Karyono, S.T. · Pakar1501 · Kang Nono')+'</p></footer></div>'+sheet()+(P.lg&&!k?loginModal():'')
}

/* ---------- pasang ke layar: viewLogin lama dipakai sebagai layar masuk ---------- */
function masuk(){return location.hash==='#masuk'||!!(A&&((A.err&&!P.bf)||A.reg))}
var vl=viewLogin;
viewLogin=function(){
 if(masuk()){P.tool='';document.body.style.overflow='';return vl().replace('<div class="auth">','<div class="auth"><button type="button" class="pb-back" data-pb="beranda">'+svg(IC.kembali,18)+'Beranda</button>')}
 var d=/^#alat-(kalk|siap|gejala|kamus|aki|gear|daya|konv)$/.exec(location.hash);
 if(d&&!P.tool&&!P.dl){P.dl=1;P.tool=d[1];P.tab=tabAwal(d[1]);P.kc=0;document.body.style.overflow='hidden'}
 return pub();
};

/* ---------- aksi ---------- */
function tutup(){
 if(!P.tool)return;P.tool='';document.body.style.overflow='';
 var a=document.querySelector('.pb-scrim'),b=document.querySelector('.pb-sheet');if(a)a.remove();if(b)b.remove();
}
function buka(t){
 P.tool=t;P.tab=tabAwal(t);if(t==='konv')P.kc=0;
 var app=document.getElementById('app');app.insertAdjacentHTML('beforeend',sheet());document.body.style.overflow='hidden';
 try{history.pushState({sheet:'pb'},'')}catch(e){}
 var x=document.querySelector('.pb-x');if(x)x.focus();
}
function bukaLg(){
 if(P.lg)return;P.lg=1;P.id='';
 var app=document.getElementById('app');if(!app)return;app.insertAdjacentHTML('beforeend',loginModal());
 try{history.pushState({sheet:'pl'},'')}catch(e){}
 var i=document.querySelector('#pb-login input');if(i)setTimeout(function(){try{i.focus({preventScroll:true})}catch(e){}},280);
}
function tutupLg(){
 if(!P.lg)return;P.lg=0;
 var w=document.querySelector('.pb-lgw');if(!w)return;
 w.classList.add('out');setTimeout(function(){if(w.parentNode)w.parentNode.removeChild(w)},220);
}
function tutupLgNav(){if(history.state&&history.state.sheet==='pl')history.back();else tutupLg()}
function cocok(t,q){var i=-1;while((i=t.indexOf(q,i+1))>-1){if(i===0||!/[a-z0-9]/.test(t.charAt(i-1)))return true}return false}
function cari(q){
 q=String(q||'').toLowerCase().trim();var n=0,h='';
 Array.prototype.forEach.call(document.querySelectorAll('.pb-tc'),function(c){var ok=!q||cocok(c.dataset.cari,q);c.hidden=!ok;if(ok)n++});
 if(q){
  KM.filter(function(x){return cocok((x[0]+' '+x[1]).toLowerCase(),q)}).slice(0,4).forEach(function(x){h+='<button type="button" class="pb-hit" data-pb="kamus" data-v="'+esc(x[0])+'"><b>'+x[0]+'</b><span>Kamus: '+x[1]+'</span></button>';n++});
  G.forEach(function(g,i){if(cocok((g[0]+' '+g[1].join(' ')).toLowerCase(),q)&&h.split('data-pb="gj"').length<4){h+='<button type="button" class="pb-hit" data-pb="gj" data-v="'+i+'"><b>'+g[0]+'</b><span>Langkah periksa gejala</span></button>';n++}});
  if(!n)h='<p class="note">Tidak ada hasil untuk "'+esc(q)+'". Coba kata lain, mis. busi, aki, rem.</p>';
 }
 var o=document.getElementById('pb-hasil');if(o)o.innerHTML=h;
}
function salin(){
 var o=document.getElementById('pb-out'),t=o?(o.innerText||o.textContent||'').trim():'';
 if(!t||/^Isi data/.test(t)){toast('Isi data dulu');return}
 t+='\n(KBM Praktik TBSM)';
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Hasil disalin')},function(){toast('Salin gagal')});else toast('Salin tidak didukung');
}
function fab(){var e=document.getElementById('pb-top'),h=document.querySelector('.pb-hero');if(!e||!e.classList||!h||!h.getBoundingClientRect)return;e.classList.toggle('on',h.getBoundingClientRect().bottom<0&&!P.tool)}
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
 if(a==='masuk'){if(document.querySelector('.pb.pb-pribadi')){if(P.tool)tutup();bukaLg()}else location.hash='masuk'}
 else if(a==='lgx')tutupLgNav()
 else if(a==='beranda'){history.replaceState(history.state,'',location.pathname+location.search);render();window.scrollTo(0,0)}
 else if(a==='tool')buka(v);
 else if(a==='tkf'){Array.prototype.forEach.call(document.querySelectorAll('.pb-tkc button'),function(x){x.setAttribute('aria-pressed',String(x===b))});Array.prototype.forEach.call(document.querySelectorAll('.pb-tk'),function(t){t.hidden=!!v&&(' '+t.dataset.c+' ').indexOf(' '+v+' ')<0})}
 else if(a==='alat'||a==='tek'){var al=document.getElementById(a==='tek'?'teknologi':'alat');if(al&&al.scrollIntoView){var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;al.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'})}}
 else if(a==='saran'){var ci=document.getElementById('pb-cari');if(ci){ci.value=v;cari(v);ci.focus()}}
 else if(a==='tutup'){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}
 else if(a==='tab'){P.tab=v;segar()}
 else if(a==='ulang'){SP.forEach(function(_,i){delete P.on['s'+i]});segar()}
 else if(a==='gej'){P.g=+v;segar()}
 else if(a==='pasang'){if(typeof deferredInstall!=='undefined'&&deferredInstall){deferredInstall.prompt();deferredInstall.userChoice.then(function(){deferredInstall=null})}else toast('Buka menu peramban lalu pilih Tambahkan ke layar utama')}
 else if(a==='bagi')bagi();
 else if(a==='salin')salin();
 else if(a==='kat'){P.kc=+v;segar()}
 else if(a==='kamus'){P.q=v;buka('kamus')}
 else if(a==='gj'){P.g=+v;buka('gejala')}
});
document.addEventListener('input',function(e){
 if(S.user)return;var t=e.target;
 if(t.dataset&&t.dataset.k)hitung();
 else if(t.dataset&&t.dataset.kc!==undefined){var r=konvAll(P.kc,+t.dataset.kc,t.value);Array.prototype.forEach.call(document.querySelectorAll('[data-kc]'),function(e,j){if(e!==t)e.value=r[j]})}
 else if(t.id==='pb-cari')cari(t.value);
 else if(t.id==='pb-q'){P.q=t.value;var l=document.getElementById('pb-kl');if(l)l.innerHTML=listKamus(P.q)}
});
document.addEventListener('change',function(e){
 var t=e.target;if(S.user||!t.dataset||!t.dataset.st)return;
 P.on[t.dataset.st]=t.checked;var p=document.getElementById('pb-gp');
 if(P.tool==='siap'){if(p)p.textContent=ketSiap();var br=document.getElementById('pb-bar');if(br)br.style.width=Math.round(nSiap()/SP.length*100)+'%';return}
 var g=G[P.g],k=0;g[1].forEach(function(_,i){if(P.on['g'+P.g+'-'+i])k++});
 if(p)p.textContent=k+' dari '+g[1].length+' langkah diperiksa';
});
var dr=null;
document.addEventListener('pointerdown',function(e){if(S.user||!e.target.closest)return;var h=e.target.closest('.pb-grab'),sh=document.querySelector('.pb-sheet');if(!h||!sh)return;dr={y:e.clientY,s:sh,d:0};try{h.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener('pointermove',function(e){if(!dr)return;dr.d=Math.max(0,e.clientY-dr.y);dr.s.style.animation='none';dr.s.style.transform='translateY('+dr.d+'px)'});
function lepas(){if(!dr)return;var d=dr.d,sh=dr.s;dr=null;if(d>90){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}else{sh.style.transform=''}}
document.addEventListener('pointerup',lepas);document.addEventListener('pointercancel',lepas);
window.addEventListener('scroll',fab,{passive:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&P.lg&&!S.user){tutupLgNav();return}if(e.key==='Escape'&&P.tool&&!S.user){if(history.state&&history.state.sheet==='pb')history.back();else tutup()}});
window.addEventListener('popstate',function(){if(P.lg&&!(history.state&&history.state.sheet==='pl'))tutupLg();if(P.tool&&!(history.state&&history.state.sheet==='pb'))tutup()});
if(window.visualViewport){window.visualViewport.addEventListener('resize',fitLg);window.visualViewport.addEventListener('scroll',fitLg)}
window.addEventListener('hashchange',function(){if(!S.user){render();window.scrollTo(0,0)}});
/* animasi masuk beranda pribadi: bagian muncul bertahap saat digulir (dilewati bila pengguna meminta gerak dikurangi) */
var AN={t:0};
document.addEventListener('submit',function(e){var f=e.target;if(!f||!f.getAttribute||f.getAttribute('id')!=='pb-login')return;P.bf=1;var i=f.querySelector('[name=id]');P.id=i?i.value:'';var b=f.querySelector('button[type=submit]');if(b){b.classList.add('load');b.setAttribute('aria-busy','true')}},true);
/* setelah berhasil masuk: bersihkan keadaan popup dan email yang tersisa */
if(window.MutationObserver)new MutationObserver(function(){if(S.user&&(P.lg||P.id)){P.lg=0;P.id=''}}).observe(document.body,{childList:true,subtree:true});
function anim(){
 var r=document.querySelector('.pb-pribadi');if(!r||r.getAttribute('data-an'))return;
 r.setAttribute('data-an','1');if(P.bf)return;
 if(!('IntersectionObserver' in window)||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 try{
  var l=r.querySelectorAll('.pb-h,.pb-tkc,.pb-tk,.pb-find,.pb-gj,.pb-nav,.pb-faq details,.pb-prof>*,.pb-pribadi .note');if(!l.length)return;
  var io=new IntersectionObserver(function(en){var n=0;en.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;e.style.setProperty('--d',Math.min(n++,5)*70+'ms');e.classList.add('in');io.unobserve(e)})},{rootMargin:'0px 0px -6% 0px',threshold:.06});
  r.classList.add('an');
  for(var i=0;i<l.length;i++){l[i].classList.add('rv');io.observe(l[i])}
 }catch(e){r.classList.remove('an')}
}
anim();
if(window.MutationObserver)new MutationObserver(function(){if(AN.t)return;AN.t=requestAnimationFrame(function(){AN.t=0;anim()})}).observe(document.body,{childList:true,subtree:true});
})();
