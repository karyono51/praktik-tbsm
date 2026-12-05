/* Uji modul malas (js/muat-malas.js): node tools/uji-malas.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto';
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let gagal = 0;
const T = (n, c, i) => { console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' -> ' + JSON.stringify(i))); if (!c) gagal++; };
const idx = baca('index.html'), sw = baca('service-worker.js');
const peta = JSON.parse(/id="muat-malas">([^<]*)</.exec(idx)[1]);
const daftar = Object.keys(peta);
T('daftar modul malas tidak kosong', daftar.length > 0);
for (const p of daftar) {
  const h = crypto.createHash('sha1').update(fs.readFileSync(new URL('../' + p, import.meta.url))).digest('hex').slice(0, 8);
  T(p + ': hash di index.html sama dengan isi berkas (jalankan tools/rilis.mjs bila beda)', peta[p] === h, [peta[p], h]);
  T(p + ': tidak ada tag <script> berurutan untuk modul malas', !new RegExp('<script src="' + p.replace('.', '\\.')).test(idx));
  T(p + ': masuk cache offline service worker dengan alamat berversi', sw.includes("'" + p + '?v=' + h + "'"));
}
T('muat-malas.js dimuat sebelum pkl.js', idx.indexOf('js/muat-malas.js') > 0 && idx.indexOf('js/muat-malas.js') < idx.indexOf('js/pkl.js'));

/* perilaku: stub memuat skrip lalu memanggil pkScan asli yang menggantikannya */
const dipasang = [];
const doc = {
  getElementById: () => ({ textContent: JSON.stringify(peta) }),
  head: { appendChild(el) { dipasang.push(el.src); setTimeout(() => { ctx.pkScan = function pkScanAsli(o) { ctx.dipanggil = o; }; el.onload(); }, 0); } },
  createElement: () => ({ remove() {} })
};
const ctx = { document: doc, setTimeout, Promise, JSON, Error, console, dipanggil: null, toast: (m) => { ctx.pesan = m; } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(baca('js/muat-malas.js'), ctx);
vm.runInContext('pkScan({a:1}); pkScan({a:2});', ctx);
await new Promise((r) => setTimeout(r, 30));
T('pkScan pertama memuat js/pindai.js berversi tepat satu kali', dipasang.length === 1 && dipasang[0] === 'js/pindai.js?v=' + peta['js/pindai.js'], dipasang);
T('pemanggilan diteruskan ke pkScan asli dengan argumen yang sama', ctx.dipanggil && ctx.dipanggil.a >= 1, ctx.dipanggil);
/* gagal muat: pesan tampil dan percobaan berikutnya boleh mengulang */
const ctx2 = { document: { getElementById: () => ({ textContent: '{}' }), head: { appendChild(el) { setTimeout(() => el.onerror(), 0); } }, createElement: () => ({ remove() {} }) }, setTimeout, Promise, JSON, Error, toast: (m) => { ctx2.pesan = m; } };
ctx2.window = ctx2; vm.createContext(ctx2); vm.runInContext(baca('js/muat-malas.js'), ctx2); vm.runInContext('pkScan({})', ctx2);
await new Promise((r) => setTimeout(r, 30));
T('gagal memuat: toast pesan, tidak melempar galat', /gagal dimuat/.test(ctx2.pesan || ''), ctx2.pesan);
console.log(gagal ? '\n' + gagal + ' GAGAL' : '\nSemua uji modul malas lolos');
process.exit(gagal ? 1 : 0);
