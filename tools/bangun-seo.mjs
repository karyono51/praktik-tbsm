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
/* satuan konversi: satu sumber di js/publik.js (KV) */
vm.runInContext(src.slice(src.indexOf('var KV='), src.indexOf('function angka')) + ';this.KV=KV', D);
const KV = D.KV;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* tautan istilah ke kamus: kam('Kiprok') atau kam('Spul / ACG', 'spul') */
const kam = (k, teks) => KM.some((x) => x[0] === k) ? `<a href="kamus-otomotif.html#${slug(k)}">${e(teks || k)}</a>` : e(teks || k);
const BASE = 'https://karyono51.github.io/praktik-tbsm/', TGL = '2026-12-02';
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
  'cek-aki-motor.html': () => `<p>Aki yang lemah atau sistem pengisian yang bermasalah adalah penyebab umum motor sulit hidup. Pemeriksaannya cukup dengan multimeter DC. Masukkan tiga angka di alat interaktif untuk melihat statusnya langsung, gratis dan tanpa login.</p>
<h2>Tegangan aki yang normal</h2><p>Batas di bawah adalah acuan umum untuk aki motor 12 V, bukan angka pabrikan. Ikuti buku manual motor Anda.</p>
<table><thead><tr><th>Kondisi pengukuran</th><th>Tegangan</th><th>Arti</th></tr></thead><tbody>
<tr><td>Mesin mati</td><td>12,6 V ke atas</td><td>Aki penuh</td></tr><tr><td>Mesin mati</td><td>12,4 sampai 12,6 V</td><td>Cukup</td></tr><tr><td>Mesin mati</td><td>12,0 sampai 12,4 V</td><td>Lemah, perlu diisi ulang</td></tr><tr><td>Mesin mati</td><td>Di bawah 12,0 V</td><td>Kosong atau rusak</td></tr>
<tr><td>Mesin hidup, putaran sedang</td><td>13,5 sampai 15 V</td><td>Pengisian normal</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>12,8 sampai 13,5 V</td><td>Pengisian kurang</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>Di bawah 12,8 V</td><td>Tidak mengisi</td></tr><tr><td>Mesin hidup, putaran sedang</td><td>Di atas 15 V</td><td>Terlalu tinggi, curigai ${kam('Kiprok', 'kiprok')}</td></tr>
<tr><td>Saat starter ditekan</td><td>9,6 V ke atas</td><td>Aki kuat</td></tr><tr><td>Saat starter ditekan</td><td>9,0 sampai 9,6 V</td><td>Mulai lemah</td></tr><tr><td>Saat starter ditekan</td><td>Di bawah 9,0 V</td><td>Tegangan jatuh, aki lemah</td></tr></tbody></table>
<h2>Cara mengukur dengan multimeter</h2><ol><li>Matikan mesin dan biarkan aki beristirahat sedikitnya satu jam agar tegangan stabil.</li><li>Putar multimeter ke DC volt, skala 20 V.</li><li>Probe merah ke terminal positif (+), probe hitam ke terminal negatif (−). Catat angkanya sebagai tegangan mesin mati.</li><li>Hidupkan mesin, naikkan ke putaran sedang sekitar 3.000 sampai 4.000 rpm, lalu catat tegangannya.</li><li>Untuk uji starter, pasang probe, minta rekan menekan starter, dan catat tegangan terendah yang terbaca.</li></ol>
<h2>Bila hasilnya di luar batas</h2><ul><li><b>Tegangan mesin mati rendah:</b> isi ulang aki, lalu ukur lagi setelah istirahat. Bila cepat turun, curigai aki yang sudah lama atau arus bocor saat kunci OFF.</li><li><b>Pengisian tidak naik:</b> periksa ${kam('Kiprok', 'kiprok')} (regulator) dan ${kam('Spul / ACG', 'spul')} pengisian, serta kabel dan konektornya.</li><li><b>Tegangan di atas 15 V:</b> kiprok yang tidak membatasi tegangan dapat merusak aki dan lampu. Segera periksakan.</li><li><b>Tegangan jatuh saat starter:</b> bersihkan terminal yang kotor atau kendur, lalu uji ulang. Bila masih jatuh, ganti aki.</li></ul>
<p>Hati-hati: jangan menghubungkan kedua terminal dengan logam, hindari percikan api dekat aki, dan jangan menyentuh cairan aki. Urutan periksa lengkap ada di panduan <a href="cek-gejala-motor.html">cek gejala</a> bagian aki cepat habis.</p>`,
  'rasio-gir-motor.html': () => {
    const gd = 14, gb = 42, lb = 80, pr = 90, vg = 17, rt = 5, rpm = 8000, ra = gb / gd, dm = vg * 25.4 + 2 * lb * pr / 100, kl = Math.PI * dm / 1000;
    const kec = (g2, rp) => rp / (rt * g2 / gd) * kl * 60 / 1000, r60 = (g2) => 60000 / 60 / kl * rt * g2 / gd;
    return `<p>Pada motor berantai atau bergir, mengganti jumlah gigi gir depan dan belakang mengubah karakter motor: lebih galak di tarikan atau lebih panjang di kecepatan. Halaman ini menjelaskan hitungannya, dan alat interaktif di beranda menghitungnya otomatis, gratis dan tanpa login.</p>
<h2>Rasio akhir</h2><p>Rumus: <b>rasio akhir = gigi gir belakang / gigi gir depan</b>. Contoh: gir depan ${gd} dan belakang ${gb} memberi rasio <b>${f(ra, 3)} : 1</b>, artinya roda berputar sekali setiap rantai memutar gir depan ${f(ra, 0)} kali. Rasio lebih besar (gir belakang lebih besar atau gir depan lebih kecil) menambah tarikan awal tetapi menurunkan kecepatan puncak, dan sebaliknya.</p>
<h2>Keliling ban</h2><p>Kode ban seperti <b>${lb}/${pr}-${vg}</b> berarti lebar ${lb} mm, tinggi dinding ${pr}% dari lebar, dan diameter velg ${vg} inci. Diameter ban = velg (inci × 25,4) + 2 × lebar × profil / 100 = ${f(dm, 1)} mm, sehingga keliling = π × diameter = <b>${f(kl, 3)} m</b>.</p>
<h2>Kecepatan dari putaran mesin</h2><p>Rumus: <b>kecepatan (km/jam) = rpm / (rasio transmisi total × rasio akhir) × keliling ban (m) × 60 / 1.000</b>. Rasio transmisi total adalah rasio primer dikali rasio gigi yang dipakai; lihat buku manual motor Anda. Dengan rasio transmisi total ${rt}, putaran ${f(rpm, 0)} rpm menghasilkan sekitar <b>${f(kec(gb, rpm), 1)} km/jam</b>.</p>
<p>Untuk melihat efek ganti gir, hitung putaran mesin pada 60 km/jam: dengan gir belakang ${gb} sekitar <b>${f(r60(gb), 0)} rpm</b>, dengan gir belakang ${gb + 2} sekitar <b>${f(r60(gb + 2), 0)} rpm</b>. Putaran lebih tinggi pada kecepatan yang sama berarti mesin bekerja lebih keras dan biasanya lebih boros.</p>
<h2>Catatan</h2><ul><li>Hasil teoretis: tanpa selip dan tanpa perubahan diameter ban saat melaju. Speedometer asli juga dapat berbeda dari kecepatan sebenarnya.</li><li>Motor matic memakai ${kam('CVT', 'CVT')} yang rasionya berubah otomatis, jadi hitungan ini berlaku untuk motor berantai atau bergir.</li><li>Ganti gir sekaligus dengan rantai agar aus merata, dan pastikan panjang rantai serta setelannya sesuai.</li></ul>`;
  },
  'torsi-tenaga-motor.html': () => {
    const kw1 = 10 * 6000 / 9549.3, ps2 = 8.5, kw2 = ps2 / 1.35962;
    return `<p>Spesifikasi motor biasanya memuat torsi dalam Nm dan tenaga dalam PS, HP, atau kW. Ketiganya berkaitan lewat putaran mesin. Alat interaktif di beranda menghitungnya langsung, gratis dan tanpa login.</p>
<h2>Torsi dan tenaga: apa bedanya</h2><p>${kam('Torsi', 'Torsi')} adalah gaya putar mesin (Nm) yang terasa sebagai tarikan. Tenaga adalah seberapa cepat kerja itu dilakukan, yaitu torsi dikalikan putaran mesin. Karena itu puncak tenaga biasanya tercapai pada rpm lebih tinggi daripada puncak torsi.</p>
<h2>Dari torsi ke tenaga</h2><p>Rumus: <b>tenaga (kW) = torsi (Nm) × rpm / 9.549,3</b>. Kalikan kW dengan 1,35962 untuk PS atau 1,34102 untuk HP. Contoh: torsi 10 Nm pada 6.000 rpm = <b>${f(kw1)} kW</b> = <b>${f(kw1 * 1.35962, 1)} PS</b> = ${f(kw1 * 1.34102, 1)} HP.</p>
<h2>Dari tenaga ke torsi</h2><p>Rumus: <b>torsi (Nm) = tenaga (kW) × 9.549,3 / rpm</b>. Contoh: tenaga ${f(ps2, 1)} PS pada 6.000 rpm = ${f(kw2)} kW, sehingga torsinya sekitar <b>${f(kw2 * 9549.3 / 6000, 1)} Nm</b>.</p>
<h2>Kesetaraan satuan tenaga</h2><table><thead><tr><th>Satuan</th><th>Setara</th></tr></thead><tbody><tr><td>1 PS</td><td>0,7355 kW, atau 0,9863 HP</td></tr><tr><td>1 HP</td><td>0,7457 kW, atau 1,0139 PS</td></tr><tr><td>1 kW</td><td>1,3596 PS, atau 1,3410 HP</td></tr></tbody></table>
<h2>Catatan</h2><p>Angka pabrikan diukur di titik rpm tertentu dan pada kondisi pengujian tertentu. Tenaga yang terbaca di roda (dyno) lebih rendah karena rugi transmisi. Untuk satuan lain seperti kgf·m, lihat <a href="konversi-satuan-motor.html">konversi satuan motor</a>.</p>`;
  },
  'konversi-satuan-motor.html': () => {
    const ek = (c, i, j, v) => f(v * KV[c][1][i][1] / KV[c][1][j][1], 4);
    const baris = (c, i, j, ns) => ns.map((n) => `<tr><td>${f(n, 0)} ${e(KV[c][1][i][0])}</td><td>${ek(c, i, j, n)} ${e(KV[c][1][j][0])}</td></tr>`).join('');
    const kes = (c) => KV[c][1].slice(1).map((u) => `<li>1 ${e(u[0])} = ${f(u[1], 4)} ${e(KV[c][1][0][0])}</li>`).join('');
    return `<p>Buku manual, torsi baut, dan tekanan ban sering memakai satuan berbeda. Berikut konversi yang paling sering dipakai di bengkel. Di beranda, alat konversi interaktif mengubah semua satuan sekaligus, gratis dan tanpa login.</p>
<h2>Torsi: Nm, kgf·m, kgf·cm, lb·ft</h2><ul>${kes(0)}</ul><table><thead><tr><th>Torsi</th><th>Setara</th></tr></thead><tbody>${baris(0, 0, 1, [5, 8, 10, 12, 15, 20, 25, 30])}</tbody></table><p>${e(KV[0][2])}</p>
<h2>Tekanan: kPa, psi, bar, kgf/cm²</h2><ul>${kes(1)}</ul><table><thead><tr><th>Tekanan</th><th>Dalam kPa</th><th>Dalam bar</th></tr></thead><tbody>${[20, 25, 28, 30, 32, 35].map((n) => `<tr><td>${n} psi</td><td>${ek(1, 1, 0, n)}</td><td>${ek(1, 1, 2, n)}</td></tr>`).join('')}</tbody></table><p>${e(KV[1][2])}</p>
<h2>Panjang: mm, cm, inci</h2><ul>${kes(2)}</ul><table><thead><tr><th>Ukuran velg</th><th>Dalam mm</th></tr></thead><tbody>${[14, 17, 18, 21].map((n) => `<tr><td>${n} inci</td><td>${ek(2, 2, 0, n)}</td></tr>`).join('')}</tbody></table><p>${e(KV[2][2])}</p>
<h2>Volume: cc, ml, liter</h2><ul>${kes(3)}</ul><p>${e(KV[3][2])} Misalnya mesin 124,9 cc setara 0,1249 liter. Untuk menghitung cc dari bore dan stroke, lihat <a href="kalkulator-motor.html">kalkulator mesin motor</a>.</p>`;
  },
  'tips-rawat-motor.html': () => `<p>Kebiasaan sederhana yang membuat motor lebih awet dan irit bahan bakar.</p><ul>${TIPS.map((t) => `<li><b>${e(t[0])}.</b> ${e(t[1])}</li>`).join('')}</ul>`
};
const CSS = ':root{color-scheme:light dark;--bg:#F3F7F4;--sf:#fff;--ink:#14201A;--mu:#5C6C63;--ln:#DCE5DF;--ac:#0B6B3A;--rd:#D0101E}@media(prefers-color-scheme:dark){:root{--bg:#0B130F;--sf:#121C17;--ink:#E7F0EA;--mu:#9DB0A5;--ln:#22322A;--ac:#3DD68C;--rd:#FF6B76}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Plus Jakarta Sans",system-ui,sans-serif}a{color:var(--ac)}header{border-bottom:2px solid transparent;border-image:linear-gradient(90deg,var(--ac) 0 72%,var(--rd) 72% 100%) 1;background:var(--sf)}.w{max-width:680px;margin:0 auto;padding:0 18px}header .w{display:flex;align-items:center;gap:10px;padding-top:10px;padding-bottom:10px}header b{flex:1;font-size:15px}.btn{display:inline-block;padding:10px 16px;border-radius:12px;background:var(--ac);color:var(--bg);font-weight:700;text-decoration:none}nav.bc{font-size:13px;color:var(--mu);padding:14px 0 0}h1{font-size:clamp(25px,6vw,32px);line-height:1.2;margin:10px 0 12px;letter-spacing:-.02em}h2{font-size:20px;margin:30px 0 8px;padding-top:18px;border-top:1px solid var(--ln)}li{margin:6px 0}dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0;color:var(--mu)}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 10px;border-bottom:1px solid var(--ln)}.cta{margin:30px 0;padding:18px;border-radius:18px;background:var(--sf);border:1px solid var(--ln)}.cta p{margin:0 0 12px}footer{margin-top:36px;padding:20px 0 40px;border-top:1px solid var(--ln);font-size:13.5px;color:var(--mu)}address{font-style:normal;margin:4px 0 10px}ul.l{list-style:none;padding:0}ul.l li{margin:8px 0}';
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
<header><div class="w"><b>KBM Praktik TBSM</b><a class="btn" href="./">Beranda</a></div></header>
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
