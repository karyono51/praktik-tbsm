/* Uji: unit UKK bawaan yang disembunyikan tetap terbaca siswa (terbit+aktif) dan tersembunyi. */
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../js/ukk-kelola.js',import.meta.url),'utf8');
let lulus=0,gagal=0;const ok=(c,m)=>{if(c)lulus++;else{gagal++;console.log('  GAGAL '+m)}};
ok(/if\(ukkIsBase\(d\.id\)\)\{var sb=d\.status!=='published'\|\|d\.active===false;d\.sembunyi=sb;d\.status='published';d\.active=true\}/.test(s),'ukkSimpanDoc menormalkan unit bawaan');
ok(/if\(x\.sembunyi\)\{x\.status='draft'\}/.test(s),'ukkDocs membaca tanda sembunyi sebagai draf');
ok(/tampil:d\.status==='published'&&d\.active!==false&&!d\.sembunyi/.test(s),'cfg.tampil memeriksa sembunyi');
console.log(lulus+' lulus, '+gagal+' gagal');process.exit(gagal?1:0);
