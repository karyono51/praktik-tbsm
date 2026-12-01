#!/usr/bin/env node
/* Uji Beranda publik (js/publik.js, css/publik.css).   node tools/uji-publik.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), js = r('js/publik.js'), css = r('css/publik.css'), sw = r('service-worker.js');
ok(idx.indexOf('js/ux.js') < idx.indexOf('js/publik.js') && idx.indexOf('js/publik.js') < idx.indexOf('js/rute.js'), 'publik.js sesudah ux.js, sebelum rute.js');
ok(/css\/publik\.css\?v=[0-9a-f]+/.test(idx) && sw.includes('js/publik.js') && sw.includes('css/publik.css'), 'index dan service worker memuat publik');
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'kurung kurawal css seimbang');
ok(css.includes('prefers-reduced-motion'), 'css menghormati reduced-motion');
ok(!/localStorage|fetch\(|Appwrite|Cloud\./.test(js.replace(/Cloud\.\w+/g, '')), 'publik.js tidak memanggil server');
const els = {};
const el = (id) => els[id] || (els[id] = { id, innerHTML: '', value: '', insertAdjacentHTML() {}, remove() {} });
const inputs = {};
const doc = { body: { style: {} }, addEventListener() {}, getElementById: el, querySelector: (s) => { const m = /data-k="(\w+)"/.exec(s); return m ? (inputs[m[1]] || null) : null; } };
const ctx = {
  document: doc, S: { user: null }, A: { err: '', reg: false }, location: { hash: '', pathname: '/', search: '', origin: 'http://x' },
  history: { state: null, pushState() {}, replaceState() {}, back() {} }, navigator: {},
  window: { addEventListener() {}, scrollTo() {} }, esc: (s) => String(s), svg: () => '<svg></svg>', toast() {},
  schParam: () => ctx._sp || '', schSimpan() {}, schTerap() {}, render() {},
  LOGO_DF: 'df.png', LOGO_MEDINA: 'md.png',
  SCH_URUT: ['DF', 'MEDINA'], SCH_LIST: { DF: { nama: 'SMKS Darul Fatwa', alamat: 'Jatinangor', npsn: '1', program: 'TSM', logo: 'a' }, MEDINA: { nama: 'SMKS Medina Bandung', alamat: 'Bandung', npsn: '2', program: 'TSM', logo: 'b' } },
  viewLogin: () => '<div class="auth">login</div>'
};
ctx.window.document = doc; vm.createContext(ctx);
vm.runInContext(js, ctx);
let h = ctx.viewLogin();
ok(h.includes('class="pb"') && !h.includes('<form'), 'awal: beranda publik, bukan formulir login');
ok(['kalk', 'siap', 'gejala', 'kamus'].every((t) => h.includes('data-v="' + t + '"')), 'empat alat bantu tampil');
ok(h.includes('data-pb="masuk"') && h.includes('google.com/maps'), 'tombol Masuk dan tautan peta ada');
ok(h.includes('Darul Fatwa') && h.includes('Medina') && !h.includes('Tips rawat') === false, 'tanpa link sekolah: dua sekolah tampil, ada tips');
ok(!h.includes('Untuk warga sekolah') && !h.includes('Lampu indikator'), 'bagian lama sudah diganti');
ctx._sp = 'MEDINA'; h = ctx.viewLogin();
ok(h.includes('SMKS Medina Bandung') && !h.includes('SMKS Darul Fatwa'), 'link ?s=medina: hanya Medina tampil');
ctx._sp = 'DF'; h = ctx.viewLogin();
ok(h.includes('SMKS Darul Fatwa') && !h.includes('SMKS Medina Bandung'), 'link ?s=df: hanya Darul Fatwa tampil');
ctx._sp = '';
ctx.location.hash = '#masuk';
h = ctx.viewLogin();
ok(h.includes('login') && h.includes('data-pb="beranda"'), '#masuk: layar login dengan tombol kembali ke Beranda');
ctx.location.hash = ''; ctx.A.err = 'salah';
ok(ctx.viewLogin().includes('login'), 'galat login tetap di layar login');
/* kalkulator: jalankan hitung() lewat pembungkus kecil di konteks yang sama */
const jalan = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; vm.runInContext(`P.tab='${tab}'`, ctx); };
vm.runInContext(js.replace('(function(){', 'var __pb=(function(){').replace(/\}\)\(\);\s*$/, 'return {P:P,hitung:hitung,bodyKalk:bodyKalk,bodySiap:bodySiap,bodyGejala:bodyGejala,listKamus:listKamus}})();'), ctx);
const T = ctx.__pb;
const hit = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; T.P.tab = tab; T.hitung(); return els['pb-out'].innerHTML; };
ok(/124,9 cc/.test(hit('cc', { b: '52,4', s: '57,9', n: '1' })), 'cc: bore 52,4 x stroke 57,9 = 124,9 cc');
ok(/10,38 : 1/.test(hit('kr', { vs: '124,8', vc: '13,3' })), 'rasio kompresi (124,8+13,3)/13,3 = 10,38 : 1');
ok(/45 km\/liter/.test(hit('bbm', { km: '180', l: '4', hg: '13000' })) && /Rp 289/.test(els['pb-out'].innerHTML), 'BBM: 45 km/liter, biaya per km');
const sv = hit('sv', { now: '15200', last: '12000' });
ok(/Lewat 200 km/.test(sv) && /Sisa 8\.800 km/.test(sv), 'servis: oli mesin lewat 200 km, busi sisa 8.800 km');
ok(hit('cc', { b: '', s: '' }).includes('Isi data'), 'input kosong: pesan awal, tanpa NaN');
ok(T.listKamus('cvt').includes('CVT') && T.listKamus('zzzz').includes('tidak ditemukan'), 'kamus: cari dan tidak ditemukan');
ok(T.bodySiap().includes('checkbox') && T.bodyGejala().includes('checkbox'), 'daftar periksa dan gejala dirender');
console.log(`publik: ${lulus} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
