#!/usr/bin/env node
/* Jalankan semua uji otomatis (tools/uji-*.mjs) berurutan-paralel; keluar 1 bila ada yang gagal.
   node tools/uji-semua.mjs              (hanya uji tanpa peramban: *.mjs; dipakai GitHub Actions)
   node tools/uji-semua.mjs --peramban   (tambah uji *.py yang butuh Playwright + Chromium; lewati bila belum terpasang)
   node tools/uji-semua.mjs --cocok csp  (hanya uji yang namanya memuat kata itu) */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const cocok = args.includes('--cocok') ? args[args.indexOf('--cocok') + 1] : '';
const BATAS_MS = 120000, PARALEL = 4;

let berkas = fs.readdirSync(path.join(root, 'tools')).filter((f) => /^uji-.+\.mjs$/.test(f) && f !== 'uji-semua.mjs');
const py = [];
if (args.includes('--peramban')) {
  const ada = spawnSync('python3', ['-c', 'import playwright'], { encoding: 'utf8' }).status === 0;
  if (ada) py.push(...fs.readdirSync(path.join(root, 'tools')).filter((f) => /^uji-.+\.py$/.test(f)));
  else console.log('Catatan: Playwright Python belum terpasang, uji *.py dilewati.');
}
const daftar = [...berkas, ...py].filter((f) => !cocok || f.includes(cocok)).sort();
if (!daftar.length) { console.error('Tidak ada uji yang cocok.'); process.exit(1); }

function jalankan(f) {
  return new Promise((ok) => {
    const t0 = Date.now();
    const p = spawn(f.endsWith('.py') ? 'python3' : process.execPath, [path.join('tools', f)], { cwd: root });
    let keluar = '';
    p.stdout.on('data', (d) => (keluar += d)); p.stderr.on('data', (d) => (keluar += d));
    const mati = setTimeout(() => { keluar += '\n(dihentikan: lewat ' + BATAS_MS / 1000 + ' detik)'; p.kill('SIGKILL'); }, BATAS_MS);
    p.on('close', (kode) => { clearTimeout(mati); ok({ f, kode, keluar, ms: Date.now() - t0 }); });
  });
}

const hasil = []; let i = 0;
await Promise.all(Array.from({ length: PARALEL }, async () => {
  while (i < daftar.length) {
    const r = await jalankan(daftar[i++]);
    hasil.push(r);
    console.log((r.kode === 0 ? 'lolos  ' : 'GAGAL  ') + r.f + '  (' + (r.ms / 1000).toFixed(1) + ' dtk)');
  }
}));
const gagal = hasil.filter((r) => r.kode !== 0);
for (const r of gagal) console.error('\n===== ' + r.f + ' (kode ' + r.kode + ') =====\n' + r.keluar.split('\n').slice(-25).join('\n'));
console.log('\n' + (hasil.length - gagal.length) + ' dari ' + hasil.length + ' uji lolos.');
process.exit(gagal.length ? 1 : 0);
