#!/usr/bin/env node
/* Bangun folder dist/ = hanya berkas yang memang dibutuhkan situs publik, dengan CSP terpasang di tiap halaman HTML.
   node tools/bangun-dist.mjs
   Dipakai .github/workflows/pages.yml: yang diunggah ke GitHub Pages adalah dist/, bukan seluruh repo, sehingga
   appwrite.json (skema dan izin), functions/, tools/, *.sql, up.sh, docs-*.md, README dan CHANGELOG tidak ikut terbit.
   Jalankan node tools/rilis.mjs lebih dulu (versi ?v= dan daftar cache), lalu skrip ini. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sisipCsp } from './csp.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

/* daftar putih: apa pun yang tidak cocok di sini tidak diterbitkan */
export const POLA_PUBLIK = [
  /^[^/]+\.html$/,                    // halaman (index, panduan, 404, verifikasi Google)
  /^manifest[^/]*\.json$/,
  /^(service-worker\.js|sitemap\.xml|robots\.txt|CNAME|\.nojekyll)$/,
  /^(js|css|assets)\/.+/,
  /^templates\/Template_Impor_[^/]+\.xlsx$/   // diunduh aplikasi lewat fetch (impor akun, bank soal, LKPD)
];

function* walk(d, awal = '') {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const rel = awal ? awal + '/' + f.name : f.name;
    if (f.isDirectory()) { if (!['node_modules', '.git', 'dist', '.github'].includes(f.name)) yield* walk(path.join(d, f.name), rel); }
    else yield rel;
  }
}

export function bangun() {
  fs.rmSync(dist, { recursive: true, force: true });
  let n = 0, html = 0;
  for (const rel of walk(root)) {
    if (!POLA_PUBLIK.some((re) => re.test(rel))) continue;
    const tujuan = path.join(dist, rel);
    fs.mkdirSync(path.dirname(tujuan), { recursive: true });
    if (/^[^/]+\.html$/.test(rel) && !rel.startsWith('google')) {
      fs.writeFileSync(tujuan, sisipCsp(fs.readFileSync(path.join(root, rel), 'utf8'), rel)); html++;
    } else fs.copyFileSync(path.join(root, rel), tujuan);
    n++;
  }
  /* GitHub Pages memakai Jekyll bila tidak ada .nojekyll; Jekyll bisa membuang berkas berawalan _ atau mengolah Markdown */
  fs.writeFileSync(path.join(dist, '.nojekyll'), '');
  return { n, html };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { n, html } = bangun();
  console.log('dist/ siap: ' + n + ' berkas (' + html + ' halaman HTML ber-CSP).');
}
