#!/usr/bin/env node
/* Uji kartu Capaian per elemen CP + Refleksiku (js/capaian-cp.js).   node tools/uji-capaian-cp.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), js = r('js/capaian-cp.js'), sw = r('service-worker.js');
ok(/js\/capaian-cp\.js\?v=[0-9a-f]+/.test(idx), 'index memuat capaian-cp.js berversi');
ok(idx.indexOf('js/cbt.js') < idx.indexOf('js/capaian-cp.js') && idx.indexOf('js/bank-cp.js') < idx.indexOf('js/capaian-cp.js') && idx.indexOf('js/capaian-cp.js') < idx.indexOf('js/rute.js'), 'urutan: cbt.js dan bank-cp.js dulu, rute.js sesudahnya');
ok(sw.includes('js/capaian-cp.js'), 'service worker menyimpan capaian-cp.js');
ok(!/fetch\(|XMLHttpRequest|bsPut|Cloud\./.test(js), 'tidak menulis ke server');
ok(!/innerHTML\s*=|location\.hash/.test(js), 'tidak memakai innerHTML= dan tidak menyentuh rute');
const store = {};
const hasil = { id: 'h1', mode: 'latihan', order: ['a', 'b', 'c', 'd', 'e'], ans: {}, kkm: 75 };
const peta = { a: 'E2', b: 'E2', c: 'F1', d: 'F1', e: '' };
const frac = { a: 1, b: 0, c: 0, d: 0, e: 1 };
const ctx = { console, document: { addEventListener() {}, querySelector: () => null },
  localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  isStaff: () => false, S: { kkm: 75 }, BS: { D: { hasil: [hasil] }, res: 'h1' },
  BSCP: { info: (id) => peta[id] ? { e: peta[id] } : null, NM: { E2: 'K3 dan Budaya Kerja', F1: 'Engine' } },
  bsSoalById: (id) => ({ id }), bsFracH: (q) => frac[q.id] };
let tampilReview = true;
ctx.bsViewResult = function () { return '<h2>Hasil</h2>' + (tampilReview ? '<div class="card"><div class="bs-rv">soal</div></div>' : '<p>Pembahasan nanti</p>'); };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(js, ctx);
const T = ctx.TBSM_CAPAIAN;
const d = T.hitung(hasil.order, (id) => peta[id], (id) => frac[id], ctx.BSCP.NM);
ok(d.length === 2 && d[0].e === 'E2' && d[0].pct === 50 && d[1].pct === 0, 'hitung per elemen, soal tanpa pemetaan dilewati');
ok(T.hitung(['a'], (id) => 'E2', () => null).length === 0, 'uraian belum dinilai (null) dilewati');
ok(T.hitung([], () => 'E2', () => 1).length === 0 && T.kartu([], 75) === '', 'kosong tidak menampilkan kartu');
ok(T.status(80, 75).k === 'ok' && T.status(60, 75).k === 'warn' && T.status(20, 75).k === 'bad', 'status ambang KKM');
const k = T.kartu(d, 75);
ok(/Capaian per elemen CP/.test(k) && /role="progressbar"/.test(k) && /Perlu diulang/.test(k) && /ulangi latihan untuk/.test(k), 'kartu memuat bilah, status, saran');
ok(T.kartu(T.hitung(['a'], () => 'E2', () => 1, {}), 75).includes('Semua elemen'), 'semua baik: saran lanjut');
ok(/<script|onerror/i.test(T.kartu(T.hitung(['a'], () => '<script>', () => 1, {}), 75)) === false, 'nama elemen di-escape');
const rf = T.refleksi('h1', { skala: 'ragu', teks: 'x"y<z' });
ok(/value="ragu"[^>]*checked/.test(rf) && !/value="paham"[^>]*checked/.test(rf) && /x&quot;y&lt;z/.test(rf), 'refleksi memuat pilihan tersimpan dan escape');
let v = ctx.bsViewResult();
ok(v.indexOf('cp-capaian') > 0 && v.indexOf('cp-capaian') < v.indexOf('bs-rv') && v.includes('cp-refleksi'), 'kartu disisipkan sebelum daftar pembahasan');
tampilReview = false; v = ctx.bsViewResult();
ok(!v.includes('cp-capaian') && !v.includes('cp-refleksi'), 'tanpa pembahasan (ujian disembunyikan) kartu tidak muncul');
tampilReview = true; hasil.mode = 'ujian'; v = ctx.bsViewResult();
ok(v.includes('cp-capaian') && !v.includes('cp-refleksi'), 'ujian: capaian tampil, refleksi hanya untuk latihan');
ctx.isStaff = () => true; v = ctx.bsViewResult();
ok(!v.includes('cp-capaian'), 'guru/admin tidak mendapat kartu siswa');
ctx.isStaff = () => false; ctx.BS.D = null; v = ctx.bsViewResult();
ok(v.includes('bs-rv') && !v.includes('cp-capaian'), 'galat internal: layar asli tetap tampil');
const n = ctx.bsViewResult; ctx.TBSM_CAPAIAN.pasang(); ok(ctx.bsViewResult === n, 'pasang idempoten');
console.log('uji-capaian-cp: ' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
