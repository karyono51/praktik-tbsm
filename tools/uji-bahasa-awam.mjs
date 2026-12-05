#!/usr/bin/env node
/* Uji lapisan bahasa awam + aksesibilitas (js/bahasa-awam.js, css/awam.css).   node tools/uji-bahasa-awam.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), js = r('js/bahasa-awam.js'), css = r('css/awam.css'), sw = r('service-worker.js');
ok(/js\/bahasa-awam\.js\?v=[0-9a-f]+/.test(idx), 'index memuat bahasa-awam.js berversi');
ok(/css\/awam\.css\?v=[0-9a-f]+/.test(idx), 'index memuat awam.css berversi');
ok(idx.indexOf('js/ux.js') < idx.indexOf('js/bahasa-awam.js') && idx.indexOf('js/bahasa-awam.js') < idx.indexOf('js/rute.js'), 'urutan: ux.js, bahasa-awam.js, rute.js');
ok(sw.includes('js/bahasa-awam.js') && sw.includes('css/awam.css'), 'service worker menyimpan kedua berkas');
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'kurung kurawal awam.css seimbang');
ok(!/font-size:(?:[0-9]|1[01])(?:\.\d+)?px/.test(css), 'awam.css tidak membuat teks di bawah 12px');
ok(/V\.mode==='exam'/.test(js), 'melewati layar ujian');
ok(!/location\.hash|history\./.test(js) && !/innerHTML\s*=/.test(js), 'tidak menyentuh rute dan tidak memakai innerHTML=');
/* konteks tiruan */
const tampil = [];
const ctx = { console: { warn() {} }, setTimeout: () => 0, S: {}, V: { mode: 'list' }, actRole: () => 'siswa', render: () => {},
  document: { getElementById: () => null, createTreeWalker: () => ({ nextNode: () => null }), body: {} }, NodeFilter: { SHOW_TEXT: 4 },
  toast: (m) => tampil.push(m), MutationObserver: undefined };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(js, ctx);
const t = (m) => { tampil.length = 0; ctx.window.toast(m); return tampil[0]; };
let x = t('Gagal menyimpan ke server: Failed to fetch');
ok(/Menyimpan belum berhasil/.test(x) && /sinyal/i.test(x) && !/Failed|server/i.test(x), 'galat jaringan jadi bahasa awam: ' + x);
x = t('Sinkronisasi gagal: AppwriteException: user_unauthorized (401)');
ok(/masuk lagi/.test(x) && !/Appwrite|401/.test(x), 'galat sesi: ' + x);
x = t('Hapus gagal: Document with the requested ID could not be found (404)');
ok(/tidak ditemukan/.test(x) && !/404/.test(x), 'galat hilang: ' + x);
x = t('Gagal menyimpan: sesuatu yang aneh');
ok(/belum berhasil/.test(x) && /beri tahu/.test(x), 'galat tak dikenal diberi saran umum: ' + x);
x = t('Data tersinkron ke Appwrite'); ok(!/Appwrite/.test(x), 'toast sukses tanpa kata Appwrite');
x = t('Absen masuk tercatat.'); ok(x === 'Absen masuk tercatat.', 'pesan biasa tidak diubah');
ok(ctx.TBSM_GALAT.length === 4, 'detail asli disimpan untuk admin (' + ctx.TBSM_GALAT.length + ')');
ok(ctx.TBSM_GALAT[0].pesan.includes('Failed to fetch'), 'detail asli utuh');
/* Tahap 2: layar ujian CBT (js/cbt.js) */
const cbt = r('js/cbt.js');
ok(!/Belum terkirim ke server|Terkirim ke server/.test(cbt) && /Jawaban belum terkirim/.test(cbt) && /Tidak ada sinyal/.test(cbt), 'status simpan jawaban berbahasa awam');
ok(/nomor '\+nomor\(kos\)/.test(cbt) && /nomor '\+nomor\(rgn\)/.test(cbt), 'konfirmasi kirim menyebut nomor soal kosong dan ragu-ragu');
ok(/cancel:\(un\|\|rg\)\?'Periksa dulu'/.test(cbt), 'tombol Periksa dulu bila ada soal bermasalah');
ok(/Selesai dan kirim<\/button>':'<button type="button" class="btn primary ex-next" data-bs="next"/.test(cbt), 'soal terakhir: tombol "Selesai dan kirim"');
ok(/Sisa waktu 5 menit/.test(cbt) && /Sisa waktu 1 menit/.test(cbt) && /r\.w5/.test(cbt) && /r\.w1/.test(cbt), 'peringatan sisa waktu 5 dan 1 menit, sekali tiap ambang');
ok(/TBSM_TEKNIS/.test(cbt), 'galat mulai ujian lewat penerjemah awam');
ok(ctx.window.TBSM_TEKNIS('TypeError: Failed to fetch') && ctx.window.TBSM_TEKNIS('AppwriteException 401') && !ctx.window.TBSM_TEKNIS('Token salah. Minta token ke pengawas.'), 'pesan teknis dikenali, pesan guru/pengawas tidak diubah');
ok(/sinyal/i.test(ctx.window.TBSM_SARAN('Failed to fetch')), 'saran untuk galat jaringan');
console.log(lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
