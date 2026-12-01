/* Uji: UKK ujian memakai satu data terbaik per siswa per unit (ukkTerbaik); siswa tidak lagi memperbarui data (izin server). */
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../js/ukk-kelola.js',import.meta.url),'utf8');
const act=fs.readFileSync(new URL('../js/actions.js',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../js/core.js',import.meta.url),'utf8');
let lulus=0,gagal=0;const ok=(c,m)=>{if(c)lulus++;else{gagal++;console.log('  GAGAL '+m)}};
const a=src.indexOf('function ukkTerbaik('),b=src.indexOf('/* Admin: gabungkan');
const {ukkTerbaik}=new Function(src.slice(a,b)+';return {ukkTerbaik}')();
const j={cfg:{mode:'ujian'}},jl={cfg:{mode:'latihan'}};
const R=(id,sid,score,ts,tipe='Penilaian')=>({id,sid,siswa:sid,jobId:'U',score,ts,tipe});
const L=[R('a','s1',60,1),R('b','s1',80,2),R('c','s1',70,3),R('d','s2',90,1),R('e','s1',50,4,'Latihan')];
const o=ukkTerbaik(L,j);
ok(o.filter(r=>r.tipe==='Penilaian').length===2,'satu data Penilaian per siswa');
ok(o.find(r=>r.sid==='s1'&&r.tipe==='Penilaian').score===80,'siswa 1 memakai nilai terbesar');
ok(o.some(r=>r.tipe==='Latihan'),'Latihan tidak disentuh');
ok(ukkTerbaik(L,jl).length===5,'mode Latihan tidak digabung');
ok(!/ukkGabungTerbaik/.test(act+src),'tidak ada lagi penimpaan oleh siswa');
ok(/col==='hasil'&&!isStaff\(\)&&\/not authorized/.test(core),'update hasil ditolak server tidak menahan sinkron siswa');
console.log(lulus+' lulus, '+gagal+' gagal');process.exit(gagal?1:0);
