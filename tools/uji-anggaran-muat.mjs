#!/usr/bin/env node
/* Anggaran muat aplikasi: menjaga agar kunjungan pertama di HP dengan sinyal sekolah tidak makin berat tanpa disadari.
   node tools/uji-anggaran-muat.mjs        (ikut dijalankan tools/regresi.mjs)
   Mengukur berkas JS dan CSS yang dirujuk index.html (ukuran gzip, mendekati yang diunduh dari GitHub Pages) dan melapor
   yang terbesar. Gagal bila melewati anggaran. Naikkan angka ANGGARAN di bawah hanya dengan sengaja. */
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANGGARAN = { jsGzKB: 900, cssGzKB: 60, jumlahJs: 150 };
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = [...idx.matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]);
const css = [...idx.matchAll(/href="(css\/[^"?]+)/g)].map((m) => m[1]);
const ukur = (f) => { const b = fs.readFileSync(path.join(root, f)); return { f, raw: b.length, gz: zlib.gzipSync(b, { level: 6 }).length }; };
const J = js.map(ukur), C = css.map(ukur);
const kb = (n) => Math.round(n / 1024);
const jsGz = J.reduce((t, x) => t + x.gz, 0), cssGz = C.reduce((t, x) => t + x.gz, 0);
console.log(`  JS : ${js.length} berkas, ${kb(J.reduce((t, x) => t + x.raw, 0))} KB mentah, ${kb(jsGz)} KB gzip (anggaran ${ANGGARAN.jsGzKB})`);
console.log(`  CSS: ${css.length} berkas, ${kb(cssGz)} KB gzip (anggaran ${ANGGARAN.cssGzKB})`);
console.log('  Terbesar (gzip): ' + J.slice().sort((a, b) => b.gz - a.gz).slice(0, 5).map((x) => x.f.replace('js/', '') + ' ' + kb(x.gz) + ' KB').join(', '));
ok(jsGz / 1024 <= ANGGARAN.jsGzKB, `JS gzip ${kb(jsGz)} KB melewati anggaran ${ANGGARAN.jsGzKB} KB`);
ok(cssGz / 1024 <= ANGGARAN.cssGzKB, `CSS gzip ${kb(cssGz)} KB melewati anggaran ${ANGGARAN.cssGzKB} KB`);
ok(js.length <= ANGGARAN.jumlahJs, `jumlah skrip ${js.length} melewati ${ANGGARAN.jumlahJs}`);
ok(J.every((x) => x.f.endsWith('.js') && fs.existsSync(path.join(root, x.f))), 'semua skrip yang dirujuk ada');
console.log(lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
