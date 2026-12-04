/* modul-ajar.js: Modul Ajar (dokumen perencanaan pembelajaran) per LKPD, diturunkan dari Matriks LKPD (AKD_LKPD_MATRIKS).
   Acuan: Permendikdasmen 1/2026 (Standar Proses; dokumen minimal memuat tujuan, langkah, dan penilaian) dan kerangka
   Pembelajaran Mendalam (identifikasi, desain, pengalaman belajar memahami-mengaplikasi-merefleksi, asesmen).
   Tombol "Modul ajar" muncul di Peta LKPD (kartu dan tabel). Data tersimpan per perangkat (localStorage), bisa disalin atau dicetak. */
(function(){
'use strict';
var KEY='tbsm.modulajar.v1';
var DIM=[['iman','Keimanan dan ketakwaan kepada Tuhan YME'],['warga','Kewargaan'],['nalar','Penalaran kritis'],['kreatif','Kreativitas'],['kolab','Kolaborasi'],['mandiri','Kemandirian'],['sehat','Kesehatan'],['komun','Komunikasi']];
var PRIN=['Berkesadaran','Bermakna','Menggembirakan'];
var LANGKAH=[['awal','Awal'],['memahami','Memahami'],['aplikasi','Mengaplikasi'],['refleksi','Merefleksi'],['penutup','Penutup']];
var PED={praktik:'Pembelajaran berbasis praktik (job sheet): demonstrasi, praktik terbimbing, saksi guru',kasus:'Pembelajaran berbasis masalah (studi kasus diagnosis)',projek:'Pembelajaran berbasis projek',eksperimen:'Inkuiri melalui eksperimen terbimbing',gambar:'Demonstrasi dan latihan menggambar terbimbing',analisis:'Inkuiri dan diskusi analisis kasus'};
var KATA={praktik:'melaksanakan praktik',kasus:'mendiagnosis kasus',projek:'menyelesaikan projek',eksperimen:'melakukan eksperimen',gambar:'membuat gambar kerja',analisis:'menganalisis'};
var DIMDEF={praktik:['nalar','kolab','mandiri','sehat'],kasus:['nalar','kolab','komun'],projek:['kreatif','kolab','komun','mandiri'],eksperimen:['nalar','mandiri','kolab'],gambar:['kreatif','mandiri','nalar'],analisis:['nalar','komun','kolab']};
var MATERI={praktik:'Prosedural (keterampilan praktik) dengan komponen konseptual',kasus:'Konseptual dan metakognitif (penalaran diagnosis)',projek:'Prosedural dan konseptual (hasil karya)',eksperimen:'Konseptual dengan komponen prosedural',gambar:'Prosedural',analisis:'Konseptual'};

function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function data(){return typeof AKD_LKPD_MATRIKS!=='undefined'?AKD_LKPD_MATRIKS:[]}
function cari(k){var L=data();for(var i=0;i<L.length;i++)if(L[i].k===k||L[i].ka===k)return L[i];return null}
function fase(kl){return kl==='X'?'E':'F'}
function jpp(kl){var T=typeof AKD_LKPD_TARGET!=='undefined'&&AKD_LKPD_TARGET;return (T&&T[kl]&&T[kl].jpp)||0}
/* JP tiap pertemuan: kelipatan JP per pertemuan kelas (X 4, XI 6, XII 6), sisa menjadi pertemuan terakhir */
function pertemuan(x){var p=jpp(x.kl),a=[],n,r,i;if(!p||x.jp<=0)return [x.jp];n=Math.floor(x.jp/p);r=x.jp%p;for(i=0;i<n;i++)a.push(p);if(r)a.push(r);return a}
function jenis(x){var j=String(x.jn||'').toLowerCase();
 if(j.indexOf('job sheet')>-1)return 'praktik';if(j.indexOf('studi kasus')>-1)return 'kasus';if(j.indexOf('projek')>-1)return 'projek';
 if(j.indexOf('eksperimen')>-1)return 'eksperimen';if(j.indexOf('gambar')>-1)return 'gambar';return 'analisis'}
function skkni(x){var T=typeof AKD_SKKNI!=='undefined'?AKD_SKKNI:{};return (x.sk||[]).map(function(c){return c+(T[c]?' '+T[c]:'')})}
function baca(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
function ada(k){return !!baca()[k]}

function defPer(x,jn,i,n,jp){
 var no=i+1,k3=(jn==='praktik'||jn==='projek'),kt=KATA[jn];
 return {jp:jp,
  awal:'Orientasi bermakna: tujuan pertemuan '+no+(k3?', pengecekan K3 dan kesiapan alat':'')+'; apersepsi dari kasus kendaraan nyata; motivasi.',
  memahami:i===0?'Menelaah materi dan soal prasyarat: konsep, prosedur, dan data acuan (manual servis atau SOP).':'Mengulas hasil pertemuan sebelumnya dan menelaah materi bagian pertemuan ini.',
  aplikasi:'Mengerjakan kegiatan LKPD pertemuan '+no+' dari '+n+' ('+jp+' JP): '+kt+' pada "'+x.j+'" sesuai langkah kerja.'+(i===n-1?' Ditutup dengan soal evaluasi.':''),
  refleksi:'Merefleksikan hasil, kesalahan, dan perbaikan'+(k3?', serta kepatuhan K3':'')+'; mencatat tindak lanjut.',
  penutup:'Penguatan dan rangkuman; pengumpulan LKPD'+(k3?'; merapikan area kerja dan mengembalikan alat':'')+'.',
  pr:{awal:['Bermakna'],memahami:['Berkesadaran','Bermakna'],aplikasi:['Bermakna','Menggembirakan'],refleksi:['Berkesadaran'],penutup:['Menggembirakan']}};
}
function defEdit(x){
 var jn=jenis(x),ps=pertemuan(x),k3=(jn==='praktik'||jn==='projek'),sk=(typeof schNama==='function'&&schNama())||'';
 return {penyusun:'',sekolah:sk,kesiapan:'',materi:MATERI[jn],dim:DIMDEF[jn].slice(),cp:x.el,
  tujuan:['Murid memahami konsep dan prosedur'+(k3?' serta aspek K3':'')+' pada topik "'+x.j+'".',
          'Murid '+KATA[jn]+' pada topik "'+x.j+'" secara mandiri dan kolaboratif sesuai acuan kerja yang berlaku.',
          'Murid merefleksikan hasil kerja, kesalahan, dan perbaikannya untuk meningkatkan mutu'+(k3?' dan keselamatan kerja':'')+'.'],
  topik:x.j,ped:PED[jn],mitra:'Guru pengampu, teknisi atau instruktur bengkel mitra, dan rekan sekelompok praktik.',
  lingk:'Bengkel praktik (area kerja, alat, K3), ruang kelas, dan ruang virtual aplikasi KBM Praktik TBSM.',
  digital:'LKPD digital di aplikasi KBM Praktik TBSM (isian, foto bukti, pewaktu pertemuan, rekap nilai).',
  per:ps.map(function(jp,i){return defPer(x,jn,i,ps.length,jp)}),
  as:{awal:'Asesmen diagnostik: soal prasyarat masuk (acuan TKA, KKM prasyarat 75)'+(k3?' dan cek kesiapan alat serta K3.':'.'),
      proses:k3?'Observasi LKPD praktik: rubrik kinerja skor 1 sampai 4, saksi guru, paraf APD, dan isian tabel data.':'Observasi diskusi dan penilaian hasil lembar kerja dengan rubrik.',
      akhir:'Nilai terverifikasi guru'+(k3?' (praktik 85% dan teori 15%)':'')+' dan evaluasi soal bentuk TKA atau HOTS; remedial bila di bawah KKM, pengayaan bila tuntas.'}};
}
function bangun(x,sv){
 var e=defEdit(x),s=sv&&sv.e;
 if(s){Object.keys(e).forEach(function(f){if(f==='per'){if(s.per&&s.per.length===e.per.length)e.per=s.per}else if(s[f]!=null)e[f]=s[f]})}
 return {m:{k:x.k,j:x.j,kl:x.kl,sm:x.sm,fase:fase(x.kl),el:x.el,tp:x.tp,jn:x.jn,jp:x.jp,sk:skkni(x),jps:pertemuan(x),padan:(typeof AKD_LKPD_PADAN!=='undefined'&&AKD_LKPD_PADAN[x.k])||[]},e:e};
}
function isi(s){return String(s==null?'':s).replace(/\s+/g,'')!==''}
/* komponen wajib (Permendikdasmen 1/2026 Pasal 5) dan anjuran kerangka Pembelajaran Mendalam */
function periksa(d){
 var e=d.e,t=e.tujuan.filter(isi).length,l=e.per.every(function(p){return isi(p.awal)&&isi(p.aplikasi)&&isi(p.penutup)}),a=['awal','proses','akhir'].filter(function(f){return isi(e.as[f])}).length;
 return [{w:1,ok:t>0,t:'Tujuan pembelajaran ('+t+' butir)'},
  {w:1,ok:l,t:'Langkah pembelajaran (awal, mengaplikasi, penutup terisi di '+e.per.length+' pertemuan)'},
  {w:1,ok:a>0,t:'Penilaian ('+a+' dari 3 tahap terisi)'},
  {w:0,ok:e.dim.length>0,t:'Dimensi profil lulusan dipilih ('+e.dim.length+')'},
  {w:0,ok:isi(e.kesiapan),t:'Kesiapan murid diidentifikasi'},
  {w:0,ok:e.per.every(function(p){return isi(p.memahami)&&isi(p.refleksi)&&['memahami','aplikasi','refleksi'].every(function(f){return p.pr[f]&&p.pr[f].length})}),t:'Memahami, mengaplikasi, merefleksi punya kegiatan dan prinsip'},
  {w:0,ok:a===3,t:'Asesmen awal, proses, dan akhir lengkap'}];
}
function dimNama(e){return DIM.filter(function(d){return e.dim.indexOf(d[0])>-1}).map(function(d){return d[1]})}
function teks(d){
 var m=d.m,e=d.e,o=[];
 o.push('DOKUMEN PERENCANAAN PEMBELAJARAN (MODUL AJAR)','Mengacu Permendikdasmen 1/2026 dan kerangka Pembelajaran Mendalam','');
 o.push('A. IDENTITAS','Satuan pendidikan: '+e.sekolah,'Penyusun: '+e.penyusun,'Kode LKPD: '+m.k,'Topik: '+e.topik,'Kelas/Fase: '+m.kl+' / '+m.fase+' ('+m.sm+')','Elemen CP: '+e.cp,'Kode TP: '+m.tp,'Jenis LKPD: '+m.jn,'Alokasi: '+m.jp+' JP ('+m.jps.length+' pertemuan: '+m.jps.join(' + ')+' JP)');
 if(m.sk.length)o.push('Unit SKKNI: '+m.sk.join('; '));
 o.push('','B. IDENTIFIKASI','Kesiapan murid: '+e.kesiapan,'Karakteristik materi: '+e.materi,'Dimensi profil lulusan: '+dimNama(e).join('; '),'');
 o.push('C. DESAIN PEMBELAJARAN','Tujuan pembelajaran:');e.tujuan.filter(isi).forEach(function(t,i){o.push((i+1)+'. '+t)});
 o.push('Praktik pedagogis: '+e.ped,'Kemitraan pembelajaran: '+e.mitra,'Lingkungan pembelajaran: '+e.lingk,'Pemanfaatan digital: '+e.digital,'');
 o.push('D. PENGALAMAN BELAJAR');
 e.per.forEach(function(p,i){o.push('Pertemuan '+(i+1)+' ('+p.jp+' JP)');LANGKAH.forEach(function(l){o.push('- '+l[1]+(p.pr[l[0]]&&p.pr[l[0]].length?' ['+p.pr[l[0]].join(', ')+']':'')+': '+p[l[0]])})});
 o.push('','E. ASESMEN','Awal: '+e.as.awal,'Proses: '+e.as.proses,'Akhir: '+e.as.akhir);
 return o.join('\n');
}
function pratinjau(d){
 var m=d.m,e=d.e,h='<div class="ma-doc"><h2>Dokumen Perencanaan Pembelajaran (Modul Ajar)</h2><div class="note">Mengacu Permendikdasmen 1/2026 (Standar Proses) dan kerangka Pembelajaran Mendalam</div>';
 function tr(a,b){return '<tr><th>'+E(a)+'</th><td>'+E(b)+'</td></tr>'}
 h+='<h3>A. Identitas</h3><table>'+tr('Satuan pendidikan',e.sekolah)+tr('Penyusun',e.penyusun)+tr('Kode LKPD',m.k)+tr('Topik',e.topik)+tr('Kelas / Fase',m.kl+' / '+m.fase+' ('+m.sm+')')+tr('Elemen CP',e.cp)+tr('Kode TP',m.tp)+tr('Jenis LKPD',m.jn)+tr('Alokasi waktu',m.jp+' JP ('+m.jps.length+' pertemuan: '+m.jps.join(' + ')+' JP)')+(m.sk.length?tr('Unit SKKNI',m.sk.join('; ')):'')+'</table>';
 h+='<h3>B. Identifikasi</h3><table>'+tr('Kesiapan murid',e.kesiapan)+tr('Karakteristik materi',e.materi)+tr('Dimensi profil lulusan',dimNama(e).join('; '))+'</table>';
 h+='<h3>C. Desain pembelajaran</h3><table><tr><th>Tujuan pembelajaran</th><td><ol>'+e.tujuan.filter(isi).map(function(t){return '<li>'+E(t)+'</li>'}).join('')+'</ol></td></tr>'+tr('Praktik pedagogis',e.ped)+tr('Kemitraan pembelajaran',e.mitra)+tr('Lingkungan pembelajaran',e.lingk)+tr('Pemanfaatan digital',e.digital)+'</table>';
 h+='<h3>D. Pengalaman belajar</h3>';
 e.per.forEach(function(p,i){h+='<table><tr><th colspan="3">Pertemuan '+(i+1)+' · '+p.jp+' JP</th></tr><tr><th>Tahap</th><th>Kegiatan</th><th>Prinsip</th></tr>'+LANGKAH.map(function(l){return '<tr><td>'+l[1]+'</td><td>'+E(p[l[0]])+'</td><td>'+E((p.pr[l[0]]||[]).join(', '))+'</td></tr>'}).join('')+'</table>'});
 h+='<h3>E. Asesmen</h3><table>'+tr('Awal',e.as.awal)+tr('Proses',e.as.proses)+tr('Akhir',e.as.akhir)+'</table></div>';
 return h;
}

/* ---------- Antarmuka ---------- */
var ST=null,LANG5=['Identifikasi','Desain','Pengalaman','Asesmen','Periksa dan cetak'];
function gaya(){
 if(document.getElementById('ma-css'))return;
 var s=document.createElement('style');s.id='ma-css';
 s.textContent='#ma-ov{position:fixed;inset:0;z-index:900;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}'+
 '#ma-ov .ma-h{display:flex;gap:8px;align-items:center;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top));border-bottom:1px solid var(--line);background:var(--surface)}'+
 '#ma-ov .ma-h b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#ma-ov .ma-t{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-bottom:1px solid var(--line)}'+
 '#ma-ov .ma-t button{white-space:nowrap;border:1px solid var(--line);background:var(--surface);border-radius:99px;padding:6px 13px;font-size:13px;font-weight:550;color:var(--muted)}'+
 '#ma-ov .ma-t button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--onc,#fff)}'+
 '#ma-ov .ma-b{flex:1;overflow:auto;padding:12px;padding-bottom:calc(28px + env(safe-area-inset-bottom));max-width:880px;width:100%;margin:0 auto}'+
 '#ma-ov .card{margin-bottom:10px}#ma-ov label.f{display:block;font-size:13px;color:var(--muted);margin:0 0 10px}'+
 '#ma-ov textarea,#ma-ov input[type=text]{display:block;width:100%;margin-top:4px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);padding:9px 11px;font:inherit}'+
 '#ma-ov .ma-doc table{border-collapse:collapse;width:100%;margin:6px 0 12px}#ma-ov .ma-doc th,#ma-ov .ma-doc td{border:1px solid var(--line);padding:6px 8px;vertical-align:top;font-size:13px;text-align:left}#ma-ov .ma-doc th{width:30%;background:var(--accent-soft)}#ma-ov .ma-doc ol{margin:0;padding-left:18px}#ma-ov .ma-doc h3{margin-top:14px}'+
 '@media print{body.ma-cetak>*:not(#ma-ov){display:none!important}body.ma-cetak #ma-ov{position:static;display:block;background:#fff;color:#000}body.ma-cetak #ma-ov .ma-h,body.ma-cetak #ma-ov .ma-t,body.ma-cetak #ma-ov .ma-np{display:none!important}body.ma-cetak #ma-ov .ma-b{overflow:visible;padding:0;max-width:none}body.ma-cetak #ma-ov .ma-doc th{background:#eee}}';
 document.head.appendChild(s);
}
function tf(path,label,val,rows){return '<label class="f">'+E(label)+'<textarea rows="'+(rows||3)+'" data-maf="'+path+'">'+E(val)+'</textarea></label>'}
function ti(path,label,val){return '<label class="f">'+E(label)+'<input type="text" data-maf="'+path+'" value="'+E(val)+'"></label>'}
function chip(act,id,label,on){return '<button type="button" data-mach="'+act+'" data-id="'+E(id)+'" aria-pressed="'+(!!on)+'">'+E(label)+'</button>'}
function langkahHtml(){
 var e=ST.d.e,m=ST.d.m,h='';
 if(ST.step===0){
  h+='<div class="card"><b>'+E(m.j)+'</b><div class="note">'+E(m.k)+' · Kelas '+E(m.kl)+' (Fase '+m.fase+') · '+E(m.sm)+' · '+m.jp+' JP = '+m.jps.length+' pertemuan ('+m.jps.join(' + ')+' JP) · TP '+E(m.tp)+'</div><div class="note">'+E(m.el)+' · '+E(m.jn)+(m.sk.length?' · SKKNI '+E(m.sk.join('; ')):'')+'</div><div class="note">Bagian ini diisi otomatis dari Matriks LKPD.</div></div>';
  h+=ti('e.sekolah','Satuan pendidikan',e.sekolah)+ti('e.penyusun','Penyusun',e.penyusun)+tf('e.kesiapan','Kesiapan murid (pengetahuan awal, minat, kendala belajar)',e.kesiapan,3)+ti('e.materi','Karakteristik materi',e.materi);
  h+='<div class="card"><b>Dimensi profil lulusan</b><div class="note">Pilih yang dituju pada pembelajaran ini.</div><div class="chips">'+DIM.map(function(d){return chip('dim',d[0],d[1],e.dim.indexOf(d[0])>-1)}).join('')+'</div></div>';
 }else if(ST.step===1){
  h+=ti('e.cp','Capaian pembelajaran (elemen CP)',e.cp)+ti('e.topik','Topik pembelajaran',e.topik);
  h+='<div class="card"><b>Tujuan pembelajaran</b><div class="note">Wajib. Pakai kata kerja yang dapat diamati.</div>'+e.tujuan.map(function(t,i){return tf('e.tujuan.'+i,'Tujuan '+(i+1),t,2)}).join('')+'<button type="button" class="btn small" data-mach="tj+">Tambah tujuan</button> '+(e.tujuan.length>1?'<button type="button" class="btn small" data-mach="tj-">Hapus tujuan terakhir</button>':'')+'</div>';
  h+=tf('e.ped','Praktik pedagogis (model, strategi, metode)',e.ped,2)+tf('e.mitra','Kemitraan pembelajaran',e.mitra,2)+tf('e.lingk','Lingkungan pembelajaran',e.lingk,2)+tf('e.digital','Pemanfaatan digital',e.digital,2);
 }else if(ST.step===2){
  h+='<div class="note" style="margin-bottom:8px">Satu kartu per pertemuan sesuai JP pada matriks. Beri prinsip pada tiap tahap.</div>';
  e.per.forEach(function(p,i){
   h+='<div class="card"><b>Pertemuan '+(i+1)+' · '+p.jp+' JP</b>';
   LANGKAH.forEach(function(l){
    h+=tf('e.per.'+i+'.'+l[0],l[1],p[l[0]],2)+'<div class="chips" style="margin:-4px 0 10px"><span class="note">Prinsip:</span>'+PRIN.map(function(r){return chip('pr',i+'.'+l[0]+'.'+r,r,(p.pr[l[0]]||[]).indexOf(r)>-1)}).join('')+'</div>';
   });
   h+='</div>';
  });
 }else if(ST.step===3){
  h+='<div class="note" style="margin-bottom:8px">Tiga tahap asesmen. Nilai LKPD dan observasi di aplikasi tetap mengikuti aturan yang sudah ada.</div>'+tf('e.as.awal','Asesmen awal (diagnostik)',e.as.awal,3)+tf('e.as.proses','Asesmen proses (formatif)',e.as.proses,3)+tf('e.as.akhir','Asesmen akhir (sumatif)',e.as.akhir,3);
 }else{
  var P=periksa(ST.d);
  h+='<div class="card ma-np"><b>Pemeriksaan kelengkapan</b><div class="note">Yang wajib menurut Permendikdasmen 1/2026 hanya tujuan, langkah, dan penilaian. Lainnya anjuran kerangka Pembelajaran Mendalam.</div>'+
   P.map(function(c){return '<div class="row" style="gap:8px;margin-top:6px"><span class="pill '+(c.ok?'ok':(c.w?'bad':'warn'))+'">'+(c.ok?'Terisi':(c.w?'Wajib':'Anjuran'))+'</span><span>'+E(c.t)+'</span></div>'}).join('')+'</div>';
  h+='<div class="row ma-np" style="gap:8px;margin-bottom:10px"><button type="button" class="btn primary" data-mach="cetak">Cetak / simpan PDF</button><button type="button" class="btn" data-mach="salin">Salin teks</button><button type="button" class="btn danger" data-mach="reset">Setel ulang ke bawaan matriks</button></div>';
  h+=pratinjau(ST.d);
 }
 return h;
}
function tampil(){
 var ov=document.getElementById('ma-ov');if(!ov||!ST)return;
 var P=periksa(ST.d),kurang=P.filter(function(c){return c.w&&!c.ok}).length;
 ov.innerHTML='<div class="ma-h"><button type="button" class="btn small" data-mach="tutup" aria-label="Tutup">Tutup</button><b>Modul ajar · '+E(ST.d.m.k)+'</b>'+(kurang?'<span class="pill bad">'+kurang+' wajib kosong</span>':'<span class="pill ok">Wajib terisi</span>')+'</div>'+
  '<div class="ma-t" role="tablist">'+LANG5.map(function(t,i){return '<button type="button" data-mach="step" data-id="'+i+'" aria-pressed="'+(ST.step===i)+'">'+(i+1)+'. '+t+'</button>'}).join('')+'</div><div class="ma-b" id="ma-body">'+langkahHtml()+'</div>';
}
function simpan(){var j=baca();j[ST.d.m.k]={e:ST.d.e,t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(j))}catch(x){}}
function buka(k){
 var x=cari(k);if(!x||typeof document==='undefined')return;
 gaya();var sv=baca()[x.k];
 ST={d:bangun(x,sv),step:0};
 var ov=document.getElementById('ma-ov');if(!ov){ov=document.createElement('div');ov.id='ma-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');document.body.appendChild(ov)}
 document.body.classList.add('dr-open');tampil();
}
function tutup(){var ov=document.getElementById('ma-ov');if(ov)ov.remove();document.body.classList.remove('dr-open','ma-cetak');ST=null;
 try{if(typeof S!=='undefined'&&typeof render==='function'&&S.tab==='akd-lkpd')render()}catch(e){}}
function setP(o,path,v){
 var a=path.split('.'),c=o,i;if(a[0]!=='e')return;
 for(i=0;i<a.length-1;i++){if(a[i]==='__proto__'||a[i]==='constructor'||a[i]==='prototype'||c==null)return;c=c[a[i]]}
 var f=a[a.length-1];if(f==='__proto__'||f==='constructor'||f==='prototype'||c==null)return;c[f]=v}
function klik(ev){
 var t=ev.target&&ev.target.closest&&ev.target.closest('[data-ma],[data-mach]');if(!t)return;
 if(t.hasAttribute('data-ma')){ev.preventDefault();buka(t.getAttribute('data-ma'));return}
 if(!ST)return;
 var a=t.getAttribute('data-mach'),id=t.getAttribute('data-id'),e=ST.d.e;
 if(a==='tutup')return tutup();
 if(a==='step'){ST.step=+id;tampil();var b=document.getElementById('ma-body');if(b)b.scrollTop=0;return}
 if(a==='dim'){var i=e.dim.indexOf(id);if(i>-1)e.dim.splice(i,1);else e.dim.push(id);simpan();tampil();return}
 if(a==='pr'){var q=id.split('.'),p=e.per[+q[0]];if(!p)return;var L=p.pr[q[1]]=p.pr[q[1]]||[],j=L.indexOf(q[2]);if(j>-1)L.splice(j,1);else L.push(q[2]);simpan();tampil();return}
 if(a==='tj+'){e.tujuan.push('');simpan();tampil();return}
 if(a==='tj-'){if(e.tujuan.length>1)e.tujuan.pop();simpan();tampil();return}
 if(a==='salin'){var tx=teks(ST.d);try{navigator.clipboard.writeText(tx).then(function(){toast('Teks modul ajar disalin')},function(){toast('Gagal menyalin')})}catch(x){toast('Gagal menyalin')}return}
 if(a==='cetak'){document.body.classList.add('ma-cetak');var off=function(){document.body.classList.remove('ma-cetak');window.removeEventListener('afterprint',off)};window.addEventListener('afterprint',off);window.print();return}
 if(a==='reset'){if(!confirm('Kembalikan isi modul ajar ini ke bawaan matriks? Perubahan Anda akan hilang.'))return;var j=baca();delete j[ST.d.m.k];try{localStorage.setItem(KEY,JSON.stringify(j))}catch(x){}ST.d=bangun(cari(ST.d.m.k),null);tampil()}
}
function ketik(ev){var t=ev.target;if(!ST||!t||!t.getAttribute)return;var p=t.getAttribute('data-maf');if(!p)return;setP(ST.d,p,t.value);simpan()}

var api={bangun:bangun,periksa:periksa,teks:teks,pratinjau:pratinjau,pertemuan:pertemuan,jenis:jenis,cari:cari,DIM:DIM,KEY:KEY};
if(typeof window!=='undefined')window.MA=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;

/* ---------- Pemasangan ke Peta LKPD ---------- */
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('click',klik);document.addEventListener('input',ketik);
 var tombol=function(k){return '<button type="button" class="btn small" data-ma="'+E(k)+'">Modul ajar</button>'+(ada(k)?' <span class="pill ok">Tersimpan</span>':'')};
 if(typeof akLkpdCard==='function'){var _c=akLkpdCard;akLkpdCard=function(x){var h=_c.apply(this,arguments);return h.replace(/<\/div>$/,'<div class="row" style="margin-top:6px;gap:8px">'+tombol(x.k)+'</div></div>')}}
 if(typeof akLkpdTabel==='function'){var _t=akLkpdTabel;akLkpdTabel=function(){var h=_t.apply(this,arguments);return h.replace(/<span class="mono note">(LKPD-[A-Z0-9-]+)<\/span><\/td>/g,function(a,k){return '<span class="mono note">'+k+'</span><br>'+tombol(k)+'</td>'})}}
}
})();
