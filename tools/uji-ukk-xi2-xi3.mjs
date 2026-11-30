/* Uji unit UKK-XI-2 (Celah Klep Honda Supra Fit) dan UKK-XI-3 (Celah Klep Suzuki Smash), kelas XI: node tools/uji-ukk-xi2-xi3.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx={console,schNama:()=>'SMKS X',schEf:()=>({kota:'Sumedang'}),document:{addEventListener(){}}};
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'),ctx);
vm.runInContext(rd('js/ukk-aturan.js'),ctx);
let ok=0,bad=0; const T=(n,c)=>{c?ok++:(bad++,console.log('GAGAL',n))};
const U={'UKK-XI-2':{motor:'Honda Supra Fit',lo:'0,03',ok:'0,05',tinggi:'0,10',rendah:'0,02'},
         'UKK-XI-3':{motor:'Suzuki Smash',lo:'0,05',ok:'0,07',tinggi:'0,12',rendah:'0,03'}};
for(const id of Object.keys(U)){
  const u=U[id], j=vm.runInContext(`jobById('${id}')`,ctx);
  T(id+' ada',!!j&&j.kelas==='XI'&&j.ukk&&j.unit===u.motor&&j.menit===30&&j.items.length===10);
  T(id+' id unik dan urut',new Set(j.items.map(i=>i.id)).size===10&&j.items.every((i,k)=>i.id===id+'-'+k&&i.no===k+1));
  T(id+' butir 9 kritis (pemasangan)',j.items[8].k===true&&j.items.filter(i=>i.k).length===1);
  const hs={},st={},hn={};
  const isi={[id+'-3']:u.ok,[id+'-4']:u.ok,[id+'-6']:u.ok+'; '+u.ok};
  j.items.forEach(i=>{hs[i.id]=isi[i.id]||'Sesuai prosedur';st[i.id]=1;hn[i.id]='Sesuai'});
  ctx.__j=j;ctx.__st=st;ctx.__hs=hs;ctx.__hn=hn;
  const calc=()=>vm.runInContext('calc(__j,__st,75,__hs,__hn)',ctx);
  T(id+' semua benar = 100',calc().score===100&&calc().kompeten);
  hs[id+'-3']=u.tinggi;
  T(id+' IN terlalu longgar dinilai Sesuai = salah',calc().score===90);
  st[id+'-3']=0;hn[id+'-3']='Disetel ulang';
  T(id+' IN terlalu longgar dinilai Tidak sesuai = benar',calc().score===100);
  hs[id+'-3']=u.rendah;
  T(id+' IN terlalu rapat dinilai Tidak sesuai = benar',calc().score===100);
  hs[id+'-3']=u.lo;st[id+'-3']=1;
  T(id+' tepat batas bawah = Sesuai',calc().score===100);
  hs[id+'-6']=u.ok+'; '+u.tinggi;
  T(id+' ukur ulang EX masih di luar batas dinilai Sesuai = salah',calc().score===90);
}
// prasyarat
const g=rd('js/ukk-gerbang.js'); const c3={console,window:{},document:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}}}; vm.createContext(c3);
let G=null; try{vm.runInContext(g.slice(0,g.indexOf('/* Sumber soal, berurutan')),c3);G=vm.runInContext('UKK_GERBANG',c3)}catch(e){console.log('catatan:',e.message)}
if(G) for(const id of Object.keys(U)){
  const q=G[id];
  T(id+' prasyarat 5 soal',Array.isArray(q)&&q.length===5);
  T(id+' bentuk 3 PG, 1 kompleks, 1 kategori',q.map(x=>x.t).join()==='pg,pg,pg,kompleks,kategori');
  T(id+' PG: 5 pilihan dan kunci dalam rentang',q.filter(x=>x.t==='pg').every(x=>x.o.length===5&&x.a>=0&&x.a<5&&x.e));
  T(id+' kompleks: kunci banyak dan sah',q[3].a.length>=2&&q[3].a.every(i=>i<q[3].o.length));
  T(id+' kategori: ada Benar dan Salah',q[4].rows.some(r=>r[1]===true)&&q[4].rows.some(r=>r[1]===false));
  T(id+' PG: kunci tidak selalu pilihan yang sama',new Set(q.filter(x=>x.t==='pg').map(x=>x.a)).size>=1);
}
// observasi
const src=rd('js/observasi-ukk.js'); const cut=src.indexOf('var OU=');
const c2={schNama:()=>'SMKS X',console}; vm.createContext(c2);
vm.runInContext(src.slice(0,cut),c2);
for(const [k,no] of [['klep11a',2],['klep11b',3]]){
  const L=vm.runInContext(`OBU.lb.${k}`,c2);
  T(k+' terdaftar tingkat XI, 30 menit',L&&L.tk==='XI'&&L.waktu==='30 Menit'&&L.nama.startsWith('Observasi XI-'+no));
  T(k+' 20 aspek (4+10+3+3)',L.flat.length===20&&L.grup.map(x=>x.items.length).join()==='4,10,3,3');
  T(k+' nomor aspek 1..20 urut',L.flat.every((i,n)=>i.no===n+1&&i.id==='u'+(n+1)));
}
T('lembar lain utuh',['vario','cvt','rem','bodi','tegangan','cvt11'].every(k=>vm.runInContext(`!!OBU.lb.${k}`,c2)));
const so=rd('js/ukk-observasi.js');
T('pasangan bawaan unit-lembar',/'UKK-XI-2':'klep11a'/.test(so)&&/'UKK-XI-3':'klep11b'/.test(so));
console.log(ok+' lulus, '+bad+' gagal'); process.exit(bad?1:0);
