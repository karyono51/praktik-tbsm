#!/usr/bin/env node
/* Bangun halaman panduan statis untuk SEO dari data js/publik.js (satu sumber: TOOLS, PAGES, FAQ, SV, G, KM, SP, TIPS).
   node tools/bangun-seo.mjs   menulis: kalkulator-motor.html, cek-gejala-motor.html, siap-berkendara.html, kamus-otomotif.html, tips-rawat-motor.html dan sitemap.xml
   Jalankan lagi setiap data di publik.js berubah, lalu commit hasilnya. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'js/publik.js'), 'utf8');
const bagian = src.slice(src.indexOf('var TOOLS='), src.indexOf('function f(x,d)'));
const D = {}; vm.createContext(D);
vm.runInContext(bagian + ';this.D={TOOLS:TOOLS,SV:SV,SP:SP,G:G,KM:KM,TIPS:TIPS,PAGES:PAGES,FAQ:FAQ}', D);
const { SV, SP, G, KM, TIPS, PAGES, FAQ } = D.D;
const BASE = 'https://karyono51.github.io/praktik-tbsm/', TGL = '2026-12-01';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (x, d = 2) => x.toLocaleString('id-ID', { maximumFractionDigits: d });
const SEK = [['SMKS Darul Fatwa', 'Jl. Letda Lukito No. 90, Jatiroke, Kec. Jatinangor, Kab. Sumedang, Jawa Barat 45363'], ['SMKS Medina Bandung', 'Jl. K.H. Ahmad Dahlan No. 13–15, Kel. Burangrang, Kec. Lengkong, Kota Bandung, Jawa Barat 40262']];

const isi = {
  'kalkulator-motor.html': () => {
    const cc = Math.PI / 4 * 52.4 ** 2 * 57.9 / 1000, kr = (124.8 + 13.3) / 13.3;
    return `<p>Empat hitungan dasar yang sering dibutuhkan pemilik motor, siswa, dan mekanik. Semua dapat dicoba langsung di kalkulator interaktif, gratis dan tanpa login.</p>
<h2>Volume silinder (cc)</h2><p>Rumus: <b>π/4 × bore² × stroke × jumlah silinder</b>, dengan bore dan stroke dalam milimeter, hasil dibagi 1.000 untuk mendapat cc. Contoh: bore 52,4 mm dan stroke 57,9 mm pada mesin satu silinder menghasilkan sekitar <b>${f(cc, 1)} cc</b>. Bore yang lebih besar dari stroke disebut oversquare (cenderung berkarakter putaran tinggi), sebaliknya undersquare (cenderung torsi bawah).</p>
<h2>Rasio kompresi</h2><p>Rumus: <b>(Vs + Vc) / Vc</b>. Vs adalah volume langkah silinder dan Vc volume ruang bakar. Contoh: Vs 124,8 cc dan Vc 13,3 cc memberi rasio sekitar <b>${f(kr)} : 1</b>. Rasio yang makin tinggi menambah tenaga, tetapi bahan bakar harus beroktan sesuai agar tidak terjadi ketukan.</p>
<h2>Konsumsi bahan bakar</h2><p>Isi tangki penuh, catat odometer, jalan seperti biasa, lalu isi penuh lagi. Konsumsi = <b>jarak tempuh (km) / BBM yang terisi (liter)</b>. Contoh: 180 km dengan 4 liter berarti <b>${f(180 / 4)} km/liter</b>. Dengan harga BBM per liter, biaya per km = harga × liter / jarak.</p>
<h2>Jadwal servis berkala</h2><p>Catat odometer saat servis terakhir, tambahkan interval tiap komponen. Interval di bawah hanya acuan umum, bukan angka pabrikan; ikuti buku manual motor Anda.</p>
<table><thead><tr><th>Komponen</th><th>Acuan interval</th></tr></thead><tbody>${SV.map((x) => `<tr><td>${e(x[0])}</td><td>${f(x[1], 0)} km</td></tr>`).join('')}</tbody></table>`;
  },
  'cek-gejala-motor.html': () => `<p>Urutan periksa untuk gejala yang paling sering dialami, dari penyebab yang paling umum dan paling mudah dicek. Untuk bagian yang berisiko seperti rem, percayakan pada mekanik.</p>` + G.map((g) => `<h2>${e(g[0])}</h2><ol>${g[1].map((s) => `<li>${e(s)}</li>`).join('')}</ol>`).join(''),
  'siap-berkendara.html': () => `<p>Lakukan pemeriksaan singkat ini sebelum berangkat, terutama untuk perjalanan jauh. Bila ada butir yang meragukan, periksakan ke bengkel lebih dulu.</p><ol>${SP.map((s) => `<li>${e(s)}</li>`).join('')}</ol>`,
  'kamus-otomotif.html': () => `<p>${KM.length} istilah yang sering muncul pada mesin, CVT, kelistrikan, dan oli sepeda motor.</p><dl>${KM.map((k) => `<dt id="${e(k[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}">${e(k[0])}</dt><dd>${e(k[1])}</dd>`).join('')}</dl>`,
  'tips-rawat-motor.html': () => `<p>Kebiasaan sederhana yang membuat motor lebih awet dan irit bahan bakar.</p><ul>${TIPS.map((t) => `<li><b>${e(t[0])}.</b> ${e(t[1])}</li>`).join('')}</ul>`
};
const CSS = ':root{color-scheme:light dark;--bg:#F3F7F4;--sf:#fff;--ink:#14201A;--mu:#5C6C63;--ln:#DCE5DF;--ac:#0B6B3A;--rd:#D0101E}@media(prefers-color-scheme:dark){:root{--bg:#0B130F;--sf:#121C17;--ink:#E7F0EA;--mu:#9DB0A5;--ln:#22322A;--ac:#3DD68C;--rd:#FF6B76}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Plus Jakarta Sans",system-ui,sans-serif}a{color:var(--ac)}header{border-bottom:2px solid transparent;border-image:linear-gradient(90deg,var(--ac) 0 72%,var(--rd) 72% 100%) 1;background:var(--sf)}.w{max-width:680px;margin:0 auto;padding:0 18px}header .w{display:flex;align-items:center;gap:10px;padding-top:10px;padding-bottom:10px}header b{flex:1;font-size:15px}header img{width:34px;height:34px}.btn{display:inline-block;padding:10px 16px;border-radius:12px;background:var(--ac);color:var(--bg);font-weight:700;text-decoration:none}nav.bc{font-size:13px;color:var(--mu);padding:14px 0 0}h1{font-size:clamp(25px,6vw,32px);line-height:1.2;margin:10px 0 12px;letter-spacing:-.02em}h2{font-size:20px;margin:30px 0 8px;padding-top:18px;border-top:1px solid var(--ln)}li{margin:6px 0}dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0;color:var(--mu)}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 10px;border-bottom:1px solid var(--ln)}.cta{margin:30px 0;padding:18px;border-radius:18px;background:var(--sf);border:1px solid var(--ln)}.cta p{margin:0 0 12px}footer{margin-top:36px;padding:20px 0 40px;border-top:1px solid var(--ln);font-size:13.5px;color:var(--mu)}address{font-style:normal;margin:4px 0 10px}ul.l{list-style:none;padding:0}ul.l li{margin:8px 0}';
function halaman(p) {
  const [file, judul, desk, alat] = p, url = BASE + file, ttl = judul + ' | KBM Praktik TBSM';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': file === 'kamus-otomotif.html' ? 'DefinedTermSet' : 'Article', '@id': url + '#halaman', name: judul, headline: judul, description: desk, url, inLanguage: 'id', datePublished: TGL, dateModified: TGL, isPartOf: { '@type': 'WebSite', name: 'KBM Praktik TBSM', url: BASE }, author: { '@type': 'Organization', name: 'SMKS Darul Fatwa dan SMKS Medina Bandung, Teknik Sepeda Motor' }, publisher: { '@type': 'Organization', name: 'KBM Praktik TBSM', logo: { '@type': 'ImageObject', url: BASE + 'assets/icon-512.png' } },
      ...(file === 'kamus-otomotif.html' ? { hasDefinedTerm: KM.map((k) => ({ '@type': 'DefinedTerm', name: k[0], description: k[1] })) } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: BASE }, { '@type': 'ListItem', position: 2, name: judul, item: url }] }] };
  const lain = PAGES.filter((x) => x[0] !== file).map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('');
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(ttl)}</title>
<meta name="description" content="${e(desk)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${e(ttl)}"><meta property="og:description" content="${e(desk)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="KBM Praktik TBSM"><meta property="og:locale" content="id_ID"><meta property="og:image" content="${BASE}assets/icon-512.png">
<meta name="twitter:card" content="summary"><meta name="theme-color" content="#0B6B3A">
<link rel="icon" href="assets/logo.jpg">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${CSS}</style>
</head>
<body>
<header><div class="w"><img src="assets/icon-192.png" alt="" width="34" height="34"><b>KBM Praktik TBSM</b><a class="btn" href="./">Beranda</a></div></header>
<main class="w">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › ${e(judul)}</nav>
<h1>${e(judul)}</h1>
${isi[file]()}
${alat ? `<div class="cta"><p><b>Lebih cepat dengan versi interaktif.</b> Gratis, tanpa login, berjalan di ponsel.</p><a class="btn" href="./#alat-${alat}">Buka alatnya</a></div>` : `<div class="cta"><p><b>Alat bantu otomotif lainnya</b> tersedia gratis di beranda.</p><a class="btn" href="./">Buka beranda</a></div>`}
<h2>Panduan lainnya</h2><ul class="l">${lain}</ul>
</main>
<footer><div class="w"><b>KBM Praktik TBSM</b>: pembelajaran dan penilaian praktik Teknik Sepeda Motor.${SEK.map((s) => `<address><b>${e(s[0])}</b><br>${e(s[1])}</address>`).join('')}<a href="tentang.html">Tentang aplikasi</a> · © 2026 SMKS Darul Fatwa · SMKS Medina Bandung | supported by @pakar1501</div></footer>
</body>
</html>
`;
}
for (const p of PAGES) fs.writeFileSync(path.join(root, p[0]), halaman(p));
const urls = [BASE, BASE + 'tentang.html', ...PAGES.map((p) => BASE + p[0])];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => ` <url><loc>${u}</loc><lastmod>${TGL}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Dibuat: ' + PAGES.map((p) => p[0]).join(', ') + ' dan sitemap.xml');
