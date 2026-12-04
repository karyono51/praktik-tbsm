/* Uji Modul Ajar (js/modul-ajar.js): node tools/uji-modul-ajar.mjs
   Mencakup: 54 LKPD matriks menghasilkan dokumen dengan tiga komponen wajib, jumlah pertemuan dan JP cocok matriks,
   simpan/gabung data tersimpan, teks dan pratinjau, jalur path aman. */
import fs from 'node:fs'; import vm from 'node:vm';
let pass = 0, fail = 0;
const T = (n, c, i) => { if (c) pass++; else fail++; if (!c) console.log('  GAGAL ' + n + ' ' + JSON.stringify(i)); };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { console, Math, JSON, Object, Array, Number, String, Date };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(baca('js/akademik-data.js'), ctx);
vm.runInContext(baca('js/modul-ajar.js'), ctx);
const MA = ctx.window.MA, L = vm.runInContext('AKD_LKPD_MATRIKS', ctx), TG = vm.runInContext('AKD_LKPD_TARGET', ctx);
T('API tersedia', !!MA && L.length === 54, L.length);
let wajibOk = 0, jpOk = 0, teksOk = 0, htmlOk = 0;
for (const x of L) {
  const d = MA.bangun(x), P = MA.periksa(d), e = d.e;
  if (P.filter(c => c.w).every(c => c.ok)) wajibOk++;
  const jp = d.m.jps.reduce((a, b) => a + b, 0), p = TG[x.kl].jpp;
  if (jp === x.jp && e.per.length === d.m.jps.length && d.m.jps.slice(0, -1).every(v => v === p)) jpOk++;
  const t = MA.teks(d); if (t.includes(x.k) && t.includes('E. ASESMEN') && t.includes('Pertemuan ' + e.per.length)) teksOk++;
  const h = MA.pratinjau(d); if (h.includes('<h3>D. Pengalaman belajar</h3>') && !/<script/i.test(h)) htmlOk++;
  T('fase ' + x.k, d.m.fase === (x.kl === 'X' ? 'E' : 'F'), d.m.fase);
  T('dimensi bawaan terisi ' + x.k, e.dim.length >= 3, e.dim);
}
T('semua komponen wajib terisi bawaan', wajibOk === 54, wajibOk);
T('JP dan pertemuan sesuai matriks', jpOk === 54, jpOk);
T('teks lengkap', teksOk === 54, teksOk);
T('pratinjau lengkap tanpa skrip', htmlOk === 54, htmlOk);
/* kode lama dikenali */
T('cari kode lama', MA.cari('LKPD-X-01') && MA.cari('LKPD-X-01').k === 'LKPD-DDO-BIS-01', null);
/* contoh JP: X 16 JP = 4 x 4; XI 30 JP = 5 x 6 */
const a = L.find(x => x.k === 'LKPD-DDO-BIS-01'), b = L.find(x => x.k === 'LKPD-TSM-ENG-01');
T('X 16 JP = 4 pertemuan 4 JP', JSON.stringify(MA.pertemuan(a)) === '[4,4,4,4]', MA.pertemuan(a));
T('XI 30 JP = 5 pertemuan 6 JP', JSON.stringify(MA.pertemuan(b)) === '[6,6,6,6,6]', MA.pertemuan(b));
T('sisa JP jadi pertemuan terakhir', JSON.stringify(MA.pertemuan({ kl: 'X', jp: 10 })) === '[4,4,2]', MA.pertemuan({ kl: 'X', jp: 10 }));
/* gabung data tersimpan: perubahan guru dipertahankan, pertemuan beda panjang dibuat ulang */
const sv = { e: { kesiapan: 'Murid sudah paham alat ukur', tujuan: ['T1'], per: [{ jp: 1 }] } };
const g = MA.bangun(a, sv);
T('data tersimpan dipakai', g.e.kesiapan === 'Murid sudah paham alat ukur' && g.e.tujuan.length === 1, g.e.kesiapan);
T('pertemuan beda panjang dibuat ulang', g.e.per.length === 4, g.e.per.length);
/* pemeriksaan: kosongkan tujuan, langkah, asesmen */
const k = MA.bangun(a); k.e.tujuan = ['', ' ']; k.e.as = { awal: '', proses: '', akhir: '' }; k.e.per[0].penutup = '';
const pk = MA.periksa(k).filter(c => c.w);
T('tiga wajib terdeteksi kosong', pk.length === 3 && pk.every(c => !c.ok), pk);
/* HTML pratinjau melepas karakter berbahaya */
const z = MA.bangun(a); z.e.penyusun = '<img src=x onerror=alert(1)>';
T('penyusun di-escape', !MA.pratinjau(z).includes('<img') && MA.pratinjau(z).includes('&lt;img'), null);
console.log(`\n${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
