/* Uji: UKK ujian siswa menyimpan nilai terbesar dalam satu data per siswa per unit, percobaan tetap terhitung. */
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../js/ukk-kelola.js',import.meta.url),'utf8');
const a=src.indexOf('function ukkCoba('),b=src.indexOf('/* Pesan kunci menurut');
const code=src.slice(a,b);
let lulus=0,gagal=0;const ok=(c,m)=>{if(c)lulus++;else{gagal++;console.log('  GAGAL '+m)}};
function dunia(){return {S:{user:{id:'u1',username:'20250001'},results:[],lkpdBukti:[]},V:{job:{id:'UKK-1'}}}}
function pasang(w){
 const f=new Function('S','V','visibleResults','unAngka',code+';return {ukkPakai,ukkGabungTerbaik,ukkCoba}');
 const api=f.call(null,w.S,w.V,()=>w.S.results,x=>String(x).replace(/\D/g,''));
 return api;
}
function kirim(w,api,score,ts){
 const n0=w.S.results.length;
 w.S.results.push({id:'r'+ts,ts,jobId:'UKK-1',siswa:'A',tipe:'Penilaian',score,kompeten:score>=75,catatan:'c'+score,detik:60,oleh:'20250001',penilai:'A',sid:'u1',payload:'{"x":1}',r:ts>1?1:0,d:0});
 api.ukkGabungTerbaik(n0);
}
{const w=dunia(),api=pasang(w);
 kirim(w,api,60,1);ok(w.S.results.length===1,'percobaan 1 satu data');
 kirim(w,api,80,2);ok(w.S.results.length===1,'percobaan 2 tetap satu data');
 ok(w.S.results[0].score===80&&w.S.results[0].id==='r1','nilai lebih besar menimpa, id lama tetap');
 ok(w.S.results[0].d===1||w.S.results[0].r===0,'ditandai untuk diperbarui');
 kirim(w,api,70,3);ok(w.S.results.length===1&&w.S.results[0].score===80,'nilai lebih kecil tidak menimpa');
 ok(api.ukkPakai({id:'UKK-1'})===3,'kesempatan terpakai 3');
 ok(JSON.parse(w.S.results[0].payload).x===1,'rincian lama utuh');
 ok(w.V.terbaik===80,'nilai terbaik dilaporkan');}
{const w=dunia(),api=pasang(w);
 w.S.results.push({id:'l1',ts:0,jobId:'UKK-1',tipe:'Penilaian',score:50,oleh:'20250001',sid:'u1',payload:''},{id:'l2',ts:0.5,jobId:'UKK-1',tipe:'Penilaian',score:65,oleh:'20250001',sid:'u1',payload:''});
 kirim(w,api,60,2);ok(w.S.results.length===2,'data lama dipertahankan, hasil lebih kecil dibuang');
 ok(api.ukkPakai({id:'UKK-1'})===3,'percobaan lama tetap terhitung');}
console.log(lulus+' lulus, '+gagal+' gagal');process.exit(gagal?1:0);
