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
ok(!/fetch\(|XMLHttpRequest|bsPut|Cloud\.|createDocument|updateDocument/.test(js), 'tidak menulis ke server secara langsung (hanya lewat pkPut)');
ok(/pkPut\('refleksi'/.test(js) && /jenis 'refleksi'/.test(js), 'pengiriman lewat pkPut jenis refleksi (pkl_catat, tanpa koleksi baru)');
ok(!/refleksi/.test(r('appwrite.json')), 'appwrite.json tidak berubah (tanpa koleksi baru)');
ok(/ujianAktif\(\)/.test(js), 'kartu guru tidak muncul saat mode ujian');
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
/* Tahap 6: kirim ke guru */
const doc = T.dokumen('hAb-12_x!y', { id: 'u1', nama: 'Siti', kelas: 'X TSM 1' }, { skala: 'ulang', teks: 'abc' }, 60, ['Engine', 'K3', 'a', 'b'], '2026-12-05');
ok(/^rf[A-Za-z0-9_]+$/.test(doc.id) && doc.id.length <= 36 && doc.sid === 'u1' && doc.lemah.length === 3 && doc.skala === 'ulang', 'dokumen: id valid Appwrite, lemah dibatasi 3');
ok(T.dokumen('x'.repeat(80), {}, { skala: 'ragu', teks: 'y'.repeat(900) }, null, null, '').id.length <= 36 && T.dokumen('h', {}, { skala: 'ragu', teks: 'y'.repeat(900) }).teks.length === 300, 'id dan teks dibatasi panjangnya');
ok(T.refleksi('h1', { skala: 'ragu' }).includes('data-rf="kirim"') && !T.refleksi('h1', { skala: 'ragu', kirim: 1 }).includes('data-rf="kirim"') && T.refleksi('h1', { kirim: 1 }).includes('Sudah dikirim ke guru'), 'tombol Kirim hilang setelah terkirim');
ok(T.kartuGuru([], false).includes('data-rf="muat"') && T.kartuGuru([], false).includes('Lihat refleksi'), 'guru: belum dimuat -> tombol muat, tanpa baca otomatis');
ok(T.kartuGuru([], true).includes('Belum ada refleksi'), 'guru: kosong');
const rows = [{ nama: 'A<img onerror=1>', kelas: 'X', tanggal: '2026-12-01', skala: 'paham', teks: 'ok', ts: 3 }, { nama: 'B', kelas: 'X', tanggal: '2026-12-02', skala: 'ulang', teks: '"><script>', ts: 1, lemah: ['Engine'], skor: 55.4 }, { nama: 'C', skala: 'palsu', ts: 9 }];
const kg = T.kartuGuru(rows, true);
ok(kg.indexOf('>B<') < kg.indexOf('A&lt;img'), 'guru: yang perlu belajar lagi diurutkan lebih dulu');
ok(!/<script|<img/i.test(kg) && !kg.includes('>C<'), 'guru: data siswa di-escape, skala tak dikenal dibuang');
ok(kg.includes('perlu diulang: Engine') && kg.includes('nilai 55') && kg.includes('1 siswa merasa perlu belajar lagi') , 'guru: ringkasan dan elemen lemah');
/* alur klik Kirim ke guru dengan DOM tiruan */
{
  const h = {}; const toasts = []; const puts = []; const st = {};
  const btn = { disabled: false, textContent: 'Kirim ke guru', attrs: { 'data-rf': 'kirim', 'data-rid': 'h1' }, getAttribute(k) { return this.attrs[k]; } };
  const info = { textContent: '' }; const ta = { value: 'belajar manual' };
  const c2 = { console, S: { user: { id: 'u1', nama: 'Siti', kelas: 'X TSM 1' }, kkm: 75 }, V: { mode: 'list' }, actRole: () => 'siswa',
    document: { addEventListener: (t, f) => { h[t] = f; }, querySelector: (q) => q.includes('textarea') ? ta : q.includes('info') ? info : null },
    localStorage: { getItem: (k) => st[k] ?? null, setItem: (k, v) => { st[k] = v; } }, toast: (m) => toasts.push(m),
    BS: { D: { hasil: [{ id: 'h1', order: ['a'], ans: {}, score: 40, kkm: 75 }] } }, BSCP: ctx.BSCP, bsSoalById: (id) => ({ id }), bsFracH: () => 0,
    PK: { D: {} }, PKC: {}, pkToday: () => '2026-12-05', isStaff: () => false,
    pkPut: (k, d) => { puts.push([k, d]); return Promise.resolve(true); }, bsViewResult: () => '' };
  c2.window = c2; vm.createContext(c2); vm.runInContext(js, c2);
  const klik = (b) => h.click({ target: { closest: () => b } });
  klik(btn); ok(puts.length === 0 && /Pilih dulu/.test(toasts[0]), 'kirim tanpa memilih perasaan ditolak');
  st['tbsm_refleksi_h1'] = JSON.stringify({ skala: 'ulang' });
  klik(btn); await new Promise((r) => setTimeout(r, 5));
  ok(puts.length === 1 && puts[0][0] === 'refleksi' && puts[0][1].teks === 'belajar manual' && puts[0][1].skala === 'ulang' && puts[0][1].sid === 'u1', 'kirim: satu dokumen refleksi dengan teks dari kotak');
  ok(c2.PKC.refleksi === 'pkl_catat' && Array.isArray(c2.PK.D.refleksi), 'kirim: PK.D.refleksi dan PKC disiapkan');
  ok(/Sudah dikirim/.test(btn.textContent) && /Terkirim/.test(info.textContent) && JSON.parse(st['tbsm_refleksi_h1']).kirim === 1, 'kirim: tampilan dan tanda lokal terkirim');
  klik(btn); await new Promise((r) => setTimeout(r, 5));
  ok(puts.length === 1, 'kirim kedua tidak mengirim ulang');
}
const n = ctx.bsViewResult; ctx.TBSM_CAPAIAN.pasang(); ok(ctx.bsViewResult === n, 'pasang idempoten');
console.log('uji-capaian-cp: ' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
