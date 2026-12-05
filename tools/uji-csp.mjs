/* Uji CSP dan isi dist/ (tanpa peramban): node tools/uji-csp.mjs
   Membangun dist/ lalu memeriksa: (1) hanya berkas publik yang terbit, (2) setiap halaman HTML ber-CSP dan semua skrip inline
   punya hash di kebijakannya, (3) tidak ada atribut event inline (onclick dst.) atau javascript: di HTML maupun yang dibuat
   js/*.js, (4) setiap host luar yang dipakai kode ada di kebijakan atau sengaja didaftarkan sebagai tautan biasa,
   (5) berkas lokal yang dibaca saat runtime (fetch, ikon, cache service worker) ada di dist/. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bangun } from './bangun-dist.mjs';
import { hashSkripInline, bangunCsp, HALAMAN_APLIKASI, sisipCsp } from './csp.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
let gagal = 0;
const T = (n, c, info) => { console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : (info ? '  -> ' + (Array.isArray(info) ? info.slice(0, 8).join(', ') : info) : ''))); if (!c) gagal++; };
const baca = (p) => fs.readFileSync(p, 'utf8');
function* walk(d, awal = '') { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const r = awal ? awal + '/' + f.name : f.name; if (f.isDirectory()) yield* walk(path.join(d, f.name), r); else yield r; } }

bangun();
const isiDist = [...walk(dist)];

/* 1. yang terbit */
const DILARANG = [/^appwrite\.json$/, /^functions\//, /^tools\//, /\.sql$/, /^up\.sh$/, /^docs-.*\.md$/, /^README\.md$/, /^CHANGELOG\.md$/, /^\.github\//, /^node_modules\//, /\.zip$/];
T('dist/: tidak ada berkas internal (skema Appwrite, fungsi, alat, SQL, docs, README)', !isiDist.some((f) => DILARANG.some((re) => re.test(f))), isiDist.filter((f) => DILARANG.some((re) => re.test(f))));
T('dist/: index.html, service-worker.js, manifest.json, 404.html ada', ['index.html', 'service-worker.js', 'manifest.json', '404.html'].every((f) => isiDist.includes(f)));
T('dist/: .nojekyll ada', isiDist.includes('.nojekyll'));
T('dist/: semua berkas js/ dan css/ sumber ikut terbit', [...walk(path.join(root, 'js'), 'js'), ...walk(path.join(root, 'css'), 'css')].every((f) => isiDist.includes(f)));

/* 2. CSP per halaman */
const halaman = isiDist.filter((f) => /^[^/]+\.html$/.test(f) && !f.startsWith('google'));
for (const h of halaman) {
  const t = baca(path.join(dist, h));
  const m = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(t);
  const kebijakan = m ? m[1].replace(/&quot;/g, '"') : '';
  const awal = t.search(/<(script|link|style|img)\b/i);
  T(h + ': CSP terpasang sebelum skrip/CSS/gambar pertama', !!m && t.indexOf(m[0]) < awal);
  T(h + ': semua skrip inline punya hash di CSP', hashSkripInline(t).every((x) => kebijakan.includes("'" + x + "'")));
  T(h + ': skrip tanpa unsafe-inline/unsafe-eval', !/script-src[^;]*'unsafe-(inline|eval)'/.test(kebijakan));
  T(h + ': isi CSP sama dengan hasil bangunCsp', kebijakan === bangunCsp(t.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, ''), h));
  T(h + ': halaman statis tidak boleh memuat skrip CDN', HALAMAN_APLIKASI.has(h) || !/script-src[^;]*https:/.test(kebijakan));
  T(h + ': tanpa atribut event inline / javascript:', !/<[a-z][^>]*\son[a-z]+\s*=/i.test(t.replace(/<script\b[\s\S]*?<\/script>/gi, '')) && !/\b(?:href|src|action)\s*=\s*["']\s*javascript:/i.test(t));
}
T('sisipCsp idempoten (dua kali = sekali)', (() => { const a = baca(path.join(root, 'index.html')); return sisipCsp(sisipCsp(a, 'index.html'), 'index.html') === sisipCsp(a, 'index.html'); })());

/* 3. markup buatan JS: tanpa atribut event inline */
const inline = [];
for (const f of isiDist.filter((x) => /^js\/.*\.js$/.test(x))) {
  baca(path.join(dist, f)).split('\n').forEach((b, i) => { if (/['"`<][a-z][a-z0-9-]*\s[^<>]*\bon(click|change|input|submit|load|error|keydown|keyup|focus|blur|mouse[a-z]+|touch[a-z]+)\s*=\s*\\?["']/i.test(b)) inline.push(f + ':' + (i + 1)); });
}
T('js/: tidak ada markup dengan atribut event inline (akan diblokir CSP)', inline.length === 0, inline);
const evalPakai = [];
for (const f of isiDist.filter((x) => /^js\/.*\.js$/.test(x) && !x.startsWith('js/vendor/'))) if (/\beval\(|new Function\(|setTimeout\(\s*['"`]/.test(baca(path.join(dist, f)))) evalPakai.push(f);
T('js/: tanpa eval/new Function/setTimeout(string)', evalPakai.length === 0, evalPakai);

/* 4. host luar */
const TAUTAN_BIASA = new Set(['schema.org', 'www.w3.org', 'wa.me', 'www.google.com', 'www.komunitasbelajar.id', 'tracervokasi.kemendikdasmen.go.id', 'kurikulum.kemdikbud.go.id', 'en.wikipedia.org', 'karyono51.github.io', 'id.wikipedia.org']);
const kebAplikasi = bangunCsp(baca(path.join(root, 'index.html')), 'index.html');
const hostTerizin = new Set([...kebAplikasi.matchAll(/(?:https|wss):\/\/([a-z0-9.-]+)/g)].map((m) => m[1]));
const tidakTerdaftar = new Set();
for (const f of [...halaman, ...isiDist.filter((x) => /^js\/.*\.js$/.test(x) && !x.startsWith('js/vendor/'))]) {
  for (const m of baca(path.join(dist, f)).matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) {
    const h = m[1].toLowerCase();
    if (!hostTerizin.has(h) && !TAUTAN_BIASA.has(h)) tidakTerdaftar.add(h + ' (' + f + ')');
  }
}
T('host luar yang dipakai kode: ada di CSP atau terdaftar sebagai tautan biasa', tidakTerdaftar.size === 0, [...tidakTerdaftar]);

/* 5. berkas lokal yang dibaca saat runtime */
const hilang = [];
for (const f of isiDist.filter((x) => /^js\/.*\.js$/.test(x) || /\.html$/.test(x))) {
  for (const m of baca(path.join(dist, f)).matchAll(/\bfetch\(\s*['"]((?!https?:)[^'"?#]+)/g)) if (!isiDist.includes(m[1])) hilang.push(m[1] + ' (' + f + ')');
}
T('fetch() ke berkas lokal: semua ada di dist/', hilang.length === 0, hilang);
const manifestHilang = [];
for (const f of isiDist.filter((x) => /^manifest.*\.json$/.test(x))) for (const ic of JSON.parse(baca(path.join(dist, f))).icons || []) if (!isiDist.includes(ic.src.replace(/^\.?\//, ''))) manifestHilang.push(f + ':' + ic.src);
T('manifest: semua ikon ada di dist/', manifestHilang.length === 0, manifestHilang);
const sw = baca(path.join(dist, 'service-worker.js'));
const lokal = new Function('return ' + /^var LOCAL=(\[.*\]);$/m.exec(sw)[1])().map((u) => u.split('?')[0]).filter((u) => u !== './');
T('service worker: semua berkas cache ada di dist/', lokal.every((u) => isiDist.includes(u)), lokal.filter((u) => !isiDist.includes(u)));
const idx = baca(path.join(dist, 'index.html'));
const rujukan = [...idx.matchAll(/(?:src|href)="((?:js|css|assets)\/[^"?#'+]+)(?=["?#])/g)].map((m) => m[1]);
T('index.html: semua js/css/assets yang dirujuk ada di dist/', rujukan.every((u) => isiDist.includes(u)), rujukan.filter((u) => !isiDist.includes(u)));
T('service worker: nama cache memuat penanda build (CSP ikut menggantinya)', /\/\*build:[0-9a-f]{12}\*\//.test(sw) && /^var CACHE='tbsm-v\d+';$/m.test(sw));

console.log(gagal ? '\n' + gagal + ' pemeriksaan GAGAL' : '\nSemua pemeriksaan CSP dan dist lolos');
process.exit(gagal ? 1 : 0);
