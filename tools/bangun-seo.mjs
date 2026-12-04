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
vm.runInContext(src.slice(src.indexOf('var TEK='), src.indexOf('function tekHtml')) + ';this.TEK=TEK', D);
const TEK = D.TEK;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* tautan istilah ke kamus: kam('Kiprok') atau kam('Spul / ACG', 'spul') */
const kam = (k, teks) => KM.some((x) => x[0] === k) ? `<a href="kamus-otomotif.html#${slug(k)}">${e(teks || k)}</a>` : e(teks || k);
const BASE = 'https://karyono51.github.io/praktik-tbsm/', TGL = '2026-12-04';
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
  'teknologi-motor.html': () => {
    const URUT = [['injeksi', 'Injeksi dan sensor'], ['listrik', 'Motor listrik dan hybrid'], ['keselamatan', 'Keselamatan aktif'], ['pintar', 'Fitur pintar dan konektivitas']];
    const grup = (t) => URUT.map((u) => u[0]).filter((k) => t[0].split(' ').includes(k)).pop();
    return `<p>Motor masa kini makin bergantung pada komputer dan sensor. Berikut ${TEK.length} teknologi yang paling sering ditemui di bengkel: cara kerjanya secara singkat dan hal yang perlu diperhatikan teknisi. Untuk pemeriksaan dasar, lihat juga <a href="cek-aki-motor.html">cek aki dan pengisian</a> serta <a href="cek-gejala-motor.html">cek gejala kerusakan</a>.</p>`
      + URUT.map(([k, j]) => `<h2>${e(j)}</h2>` + TEK.filter((t) => grup(t) === k).map((t) => `<h3 id="${slug(t[1])}">${e(t[1])}</h3><p>${e(t[2])}</p><p><b>Buat bengkel:</b> ${e(t[3])}</p>`).join('')).join('')
      + `<p><i>Ringkasan umum. Fitur berbeda-beda tiap model dan tahun, dan belum tentu memuat rilis paling baru. Untuk yang pasti, cek buku manual atau dealer resmi.</i></p>`;
  },
  'tips-rawat-motor.html': () => `<p>Kebiasaan sederhana yang membuat motor lebih awet dan irit bahan bakar.</p><ul>${TIPS.map((t) => `<li><b>${e(t[0])}.</b> ${e(t[1])}</li>`).join('')}</ul>`
};
const CSS = ':root{color-scheme:light dark;--bg:#F3F7F4;--sf:#fff;--ink:#14201A;--mu:#5C6C63;--ln:#DCE5DF;--ac:#0B6B3A;--rd:#D0101E}@media(prefers-color-scheme:dark){:root{--bg:#0B130F;--sf:#121C17;--ink:#E7F0EA;--mu:#9DB0A5;--ln:#22322A;--ac:#3DD68C;--rd:#FF6B76}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Plus Jakarta Sans",system-ui,sans-serif}a{color:var(--ac)}header{border-bottom:2px solid transparent;border-image:linear-gradient(90deg,var(--ac) 0 72%,var(--rd) 72% 100%) 1;background:var(--sf)}.w{max-width:680px;margin:0 auto;padding:0 18px}header .w{display:flex;align-items:center;gap:10px;padding-top:10px;padding-bottom:10px}header b{flex:1;font-size:15px}.btn{display:inline-block;padding:10px 16px;border-radius:12px;background:var(--ac);color:var(--bg);font-weight:700;text-decoration:none}nav.bc{font-size:13px;color:var(--mu);padding:14px 0 0}h1{font-size:clamp(25px,6vw,32px);line-height:1.2;margin:10px 0 12px;letter-spacing:-.02em}h2{font-size:20px;margin:30px 0 8px;padding-top:18px;border-top:1px solid var(--ln)}li{margin:6px 0}dt{font-weight:700;margin-top:14px}dd{margin:2px 0 0;color:var(--mu)}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px 10px;border-bottom:1px solid var(--ln)}.cta{margin:30px 0;padding:18px;border-radius:18px;background:var(--sf);border:1px solid var(--ln)}.cta p{margin:0 0 12px}footer{margin-top:36px;padding:20px 0 40px;border-top:1px solid var(--ln);font-size:13.5px;color:var(--mu)}address{font-style:normal;margin:4px 0 10px}ul.l{list-style:none;padding:0}ul.l li{margin:8px 0}';
/* ====================== SEO: judul, deskripsi, penulis, gambar pratinjau ====================== */
const TGL_ID = '4 Desember 2026', TGL_TERBIT = '2026-12-02';
const OG = BASE + 'assets/og-pakar1501.jpg';
const OG_ALT = 'Pakar1501: panduan dan alat bantu motor oleh Kang Nono, guru Teknik Sepeda Motor';
const BRAND = ' | Pakar1501';
const ORG_ID = BASE + '#pakar1501', PERSON_ID = BASE + '#kang-nono', SITUS_ID = BASE + '#situs';
const NPSN = { 'SMKS Darul Fatwa': '20253021', 'SMKS Medina Bandung': '20219163' };
const PENULIS = {
  '@type': 'Person', '@id': PERSON_ID, name: 'Karyono, S.T.', alternateName: ['Kang Nono', '@pakar1501'],
  jobTitle: 'Guru Teknik Bisnis Sepeda Motor', image: BASE + 'assets/kang-nono.jpg', url: BASE + 'tentang.html',
  worksFor: [{ '@type': 'HighSchool', name: 'SMKS Darul Fatwa' }, { '@type': 'HighSchool', name: 'SMKS Medina Bandung' }]
};
const ORG = { '@type': 'Organization', '@id': ORG_ID, name: 'Pakar1501', url: BASE, logo: { '@type': 'ImageObject', url: BASE + 'assets/icon-512.png', width: 512, height: 512 }, founder: { '@id': PERSON_ID } };
const GAMBAR = { '@type': 'ImageObject', url: OG, width: 1200, height: 630 };
/* [judul pendek (+ " | Pakar1501" harus <= 60 huruf), deskripsi 110 sampai 160 huruf]. Judul h1 tetap dari PAGES di js/publik.js */
const SEO = {
  'teknologi-motor.html': ['Teknologi Motor Terbaru: EFI, Listrik, ABS', 'Penjelasan ringkas teknologi motor masa kini: injeksi EFI dan sensor, motor listrik dan BMS, ABS, kopling otomatis, smart key, plus catatan untuk bengkel.'],
  'kalkulator-motor.html': ['Kalkulator Motor: cc, Rasio Kompresi, BBM', 'Hitung cc mesin dari bore dan stroke, rasio kompresi, konsumsi BBM, dan jadwal servis motor. Ada rumus dan contoh hitung, gratis tanpa login.'],
  'cek-gejala-motor.html': ['Cek Gejala Kerusakan Motor: Sulit Hidup, Brebet', 'Langkah periksa berurutan untuk motor sulit hidup, brebet, boros BBM, rem kurang pakem, aki cepat habis, dan knalpot berasap, dari penyebab paling umum.'],
  'siap-berkendara.html': ['Daftar Periksa Sebelum Berkendara Motor', 'Sepuluh butir pemeriksaan singkat sebelum naik motor, dari ban, rem, lampu, dan oli sampai perlengkapan berkendara, agar perjalanan lebih aman.'],
  'kamus-otomotif.html': ['Kamus Istilah Otomotif Sepeda Motor', `${KM.length} istilah otomotif motor dijelaskan singkat: CVT, V-belt, torsi, rasio kompresi, bore dan stroke, kiprok, spul, JASO, dan lainnya.`],
  'cek-aki-motor.html': ['Cek Aki Motor: Batas Tegangan Normal', 'Cara mengukur tegangan aki motor dengan multimeter saat mesin mati, hidup, dan starter, dengan batas normal 12,6 V dan pengisian 13,5 sampai 15 V.'],
  'rasio-gir-motor.html': ['Rasio Gir Motor dan Kecepatan: Cara Hitung', 'Hitung rasio akhir gir depan dan belakang, keliling ban, putaran mesin, dan kecepatan pada rpm tertentu untuk motor berantai, lengkap dengan contoh.'],
  'torsi-tenaga-motor.html': ['Torsi dan Tenaga Motor: Rumus Nm ke PS, HP, kW', 'Rumus mengubah torsi (Nm) dan rpm menjadi tenaga PS, HP, dan kW, serta sebaliknya, lengkap dengan contoh hitung dan tabel kesetaraan satuan tenaga.'],
  'konversi-satuan-motor.html': ['Konversi Satuan Motor: Nm, kgf·m, psi, kPa', 'Tabel konversi torsi (Nm, kgf·m), tekanan ban (psi, kPa, bar), panjang (mm, inci), dan volume (cc, liter) yang sering dipakai di bengkel sepeda motor.'],
  'tips-rawat-motor.html': ['Tips Rawat dan Hemat BBM Motor', 'Enam kebiasaan sederhana agar motor awet dan irit BBM: tekanan ban, oli sesuai jadwal, gas dan rem halus, beban, serta perawatan rantai dan CVT.']
};
const TERBIT = { 'teknologi-motor.html': TGL };
const BAGIAN = { 'teknologi-motor.html': 'Teknologi motor', 'kamus-otomotif.html': 'Kamus', 'cek-gejala-motor.html': 'Perawatan', 'siap-berkendara.html': 'Perawatan', 'tips-rawat-motor.html': 'Perawatan' };
/* pertanyaan umum (indeks FAQ di js/publik.js) yang juga ditampilkan di halaman terkait, dengan markup FAQPage */
const FAQ_HAL = { 'kalkulator-motor.html': [0, 1], 'cek-gejala-motor.html': [2], 'kamus-otomotif.html': [3], 'cek-aki-motor.html': [4], 'rasio-gir-motor.html': [5], 'torsi-tenaga-motor.html': [6] };
const CTA = { 'teknologi-motor.html': ['./#teknologi', 'Lihat dengan filter'] };
for (const p of PAGES) {
  const s = SEO[p[0]];
  if (!s) throw new Error('SEO belum diisi untuk ' + p[0]);
  if ((s[0] + BRAND).length > 60) throw new Error('Judul > 60 huruf: ' + p[0] + ' (' + (s[0] + BRAND).length + ')');
  if (s[1].length < 110 || s[1].length > 160) throw new Error('Deskripsi harus 110 sampai 160 huruf: ' + p[0] + ' (' + s[1].length + ')');
}
const CSS2 = CSS + '.meta{font-size:13px;color:var(--mu);margin:-4px 0 14px}.toc{background:var(--sf);border:1px solid var(--ln);border-radius:14px;padding:12px 16px;margin:16px 0}.toc b{display:block;font-size:13px;color:var(--mu)}.toc ul{margin:6px 0 0;padding-left:18px}h2,h3{scroll-margin-top:12px}.faq h3{font-size:16px;margin:14px 0 2px}.faq p{margin:0 0 8px}main address{font-style:normal}a:focus-visible,.btn:focus-visible{outline:2px solid var(--ac);outline-offset:2px}';

/* satu sumber meta SEO untuk semua halaman dan beranda (dipakai juga untuk menimpa kepala index.html) */
const metaSeo = ({ url, ttl, desk, tipe = 'article', robots = 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1', terbit, bagian }) => [
  `<title>${e(ttl)}</title>`,
  `<meta name="description" content="${e(desk)}">`,
  `<meta name="robots" content="${robots}">`,
  `<meta name="author" content="Karyono, S.T. (Kang Nono)">`,
  `<link rel="canonical" href="${url}">`,
  `<link rel="alternate" hreflang="id" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">`,
  `<meta property="og:type" content="${tipe}"><meta property="og:title" content="${e(ttl)}"><meta property="og:description" content="${e(desk)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Pakar1501"><meta property="og:locale" content="id_ID">`,
  `<meta property="og:image" content="${OG}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(OG_ALT)}">`,
  ...(tipe === 'article' ? [`<meta property="article:published_time" content="${terbit || TGL_TERBIT}"><meta property="article:modified_time" content="${TGL}"><meta property="article:section" content="${e(bagian || 'Panduan motor')}">`] : []),
  `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(ttl)}"><meta name="twitter:description" content="${e(desk)}"><meta name="twitter:image" content="${OG}"><meta name="twitter:image:alt" content="${e(OG_ALT)}">`
].join('\n');

const kakiHalaman = `<footer><div class="w"><b>Pakar1501</b>: alat bantu dan panduan motor oleh Kang Nono (Karyono, S.T.), guru Teknik Bisnis Sepeda Motor.${SEK.map((s) => `<address><b>${e(s[0])}</b><br>${e(s[1])}</address>`).join('')}<a href="./">Beranda</a> · <a href="tentang.html">Tentang aplikasi</a> · <a href="sitemap.xml">Peta situs</a> · © 2026 SMKS Darul Fatwa · SMKS Medina Bandung | supported by @pakar1501</div></footer>`;
const kepalaHalaman = `<header><div class="w"><b>Pakar1501</b><a class="btn" href="./">Beranda</a></div></header>`;
const ikon = '<meta name="theme-color" content="#0B6B3A">\n<link rel="icon" href="assets/logo.jpg">\n<link rel="apple-touch-icon" href="assets/icon-192.png">';
const bungkus = ({ meta, ld, isiBody, css = CSS2, ikonHtml = ikon }) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${meta}
${ikonHtml}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style>
</head>
<body>
${kepalaHalaman}
${isiBody}
${kakiHalaman}
</body>
</html>
`;
const crumbs = (nama, url) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: BASE }, { '@type': 'ListItem', position: 2, name: nama, item: url }] });
const bylineHtml = (tgl = TGL, tglId = TGL_ID) => `<p class="meta">Oleh <a href="tentang.html">Kang Nono (Karyono, S.T.)</a>, guru Teknik Bisnis Sepeda Motor · Diperbarui <time datetime="${tgl}">${tglId}</time></p>`;

function halaman(p) {
  const [file, judul, , alat] = p, url = BASE + file, [jd, desk] = SEO[file], ttl = jd + BRAND;
  /* id pada h2 dan daftar isi (tautan lompat) */
  const ids = new Set(), hs = [];
  const tambahId = (html) => html.replace(/<h2>(.*?)<\/h2>/g, (m, t) => { let id = slug(t.replace(/<[^>]+>/g, '')) || 'bagian', n = 2, b = id; while (ids.has(id)) id = b + '-' + n++; ids.add(id); hs.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const badan = tambahId(isi[file]());
  const fq = (FAQ_HAL[file] || []).map((i) => FAQ[i]).filter(Boolean);
  const faqHtml = fq.length ? tambahId('<h2>Pertanyaan umum</h2>') + `<div class="faq">${fq.map((x) => `<h3>${e(x[0])}</h3><p>${e(x[1])}</p>`).join('')}</div>` : '';
  const toc = hs.length >= 3 ? `<nav class="toc" aria-label="Isi halaman"><b>Isi halaman</b><ul>${hs.map((h) => `<li><a href="#${h[0]}">${h[1]}</a></li>`).join('')}</ul></nav>` : '';
  const terbit = TERBIT[file] || TGL_TERBIT;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': file === 'kamus-otomotif.html' ? 'DefinedTermSet' : 'Article', '@id': url + '#halaman', name: judul, headline: judul, description: desk, url, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, inLanguage: 'id', datePublished: terbit, dateModified: TGL, image: GAMBAR, isPartOf: { '@type': 'WebSite', '@id': SITUS_ID, name: 'Pakar1501', url: BASE }, author: { '@id': PERSON_ID }, publisher: { '@id': ORG_ID }, ...(file === 'kamus-otomotif.html' ? { hasDefinedTerm: KM.map((k) => ({ '@type': 'DefinedTerm', name: k[0], description: k[1] })) } : {}) },
    crumbs(judul, url),
    ...(fq.length ? [{ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: fq.map((x) => ({ '@type': 'Question', name: x[0], acceptedAnswer: { '@type': 'Answer', text: x[1] } })) }] : []),
    PENULIS, ORG] };
  const lain = PAGES.filter((x) => x[0] !== file).map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('') + '<li><a href="tentang.html">Tentang Pakar1501 dan aplikasi KBM Praktik TBSM</a></li>';
  const c = CTA[file], cta = c ? `<div class="cta"><p><b>Versi interaktifnya ada di beranda.</b> Gratis dan berjalan di ponsel.</p><a class="btn" href="${c[0]}">${c[1]}</a></div>`
    : alat ? `<div class="cta"><p><b>Lebih cepat dengan versi interaktif.</b> Gratis, tanpa login, berjalan di ponsel.</p><a class="btn" href="./#alat-${alat}">Buka alatnya</a></div>`
      : `<div class="cta"><p><b>Alat bantu otomotif lainnya</b> tersedia gratis di beranda.</p><a class="btn" href="./">Buka beranda</a></div>`;
  return bungkus({
    meta: metaSeo({ url, ttl, desk, terbit, bagian: BAGIAN[file] || 'Alat hitung motor' }), ld,
    isiBody: `<main class="w">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › ${e(judul)}</nav>
<h1>${e(judul)}</h1>
${bylineHtml()}
${toc}
${badan}
${faqHtml}
${cta}
<h2>Panduan lainnya</h2><ul class="l">${lain}</ul>
</main>`
  });
}
for (const p of PAGES) fs.writeFileSync(path.join(root, p[0]), halaman(p));

/* tentang.html: AboutPage + penulis + dua sekolah, daftar semua panduan dari PAGES */
function tentang() {
  const url = BASE + 'tentang.html', ttl = 'Tentang Pakar1501 dan Aplikasi KBM Praktik TBSM', desk = 'Pakar1501 oleh Kang Nono, guru Teknik Sepeda Motor, dan aplikasi KBM Praktik TBSM untuk LKPD, UKK, CBT, dan PKL di SMKS Darul Fatwa dan SMKS Medina Bandung.';
  if (ttl.length > 60 || desk.length > 160) throw new Error('tentang.html: judul atau deskripsi terlalu panjang');
  const sekolah = SEK.map((s, i) => ({ '@type': 'HighSchool', '@id': BASE + (i ? '#medina' : '#df'), name: s[0], address: s[1], identifier: { '@type': 'PropertyValue', propertyID: 'NPSN', value: NPSN[s[0]] } }));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'AboutPage', '@id': url + '#halaman', name: ttl, description: desk, url, inLanguage: 'id', dateModified: TGL, isPartOf: { '@type': 'WebSite', '@id': SITUS_ID, name: 'Pakar1501', url: BASE }, about: [{ '@id': PERSON_ID }, { '@id': BASE + '#df' }, { '@id': BASE + '#medina' }], primaryImageOfPage: GAMBAR },
    crumbs('Tentang', url), PENULIS, ORG, ...sekolah] };
  const sek = SEK.map((s, i) => `<h3>${e(s[0])}</h3>\n<address>${e(s[1])}<br>NPSN ${NPSN[s[0]]}</address>\n<p><a href="./?s=${i ? 'medina' : 'df'}#masuk">Masuk sebagai warga ${e(s[0])}</a></p>`).join('\n');
  return bungkus({
    meta: metaSeo({ url, ttl, desk, tipe: 'website' }), ld,
    isiBody: `<main class="w">
<nav class="bc" aria-label="Jejak halaman"><a href="./">Beranda</a> › Tentang</nav>
<h1>Tentang Pakar1501 dan KBM Praktik TBSM</h1>
<p>Pakar1501 adalah situs alat bantu dan panduan motor gratis buatan Kang Nono (Karyono, S.T.), guru Teknik Bisnis Sepeda Motor di SMKS Darul Fatwa dan SMKS Medina Bandung. Di dalamnya ada aplikasi KBM Praktik TBSM, yaitu pembelajaran dan penilaian praktik Program Keahlian Teknik Sepeda Motor. Aplikasi dapat dipasang di ponsel.</p>
<p><a href="./#masuk">Masuk ke aplikasi</a> (akun diberikan oleh sekolah) atau <a href="./">buka beranda dengan alat bantu otomotif gratis</a>.</p>
<h2 id="fitur">Fitur</h2>
<ul>
<li>LKPD praktik kelas X, XI, dan XII dengan foto bukti.</li>
<li>Latihan dan penilaian Uji Kompetensi Keahlian (UKK).</li>
<li>Bank soal, latihan soal, dan CBT Online.</li>
<li>Rekap nilai dan kompetensi siswa dengan ekspor Excel dan PDF.</li>
<li>Praktik Kerja Lapangan: penempatan, absensi, jurnal, monitoring, dan nilai.</li>
<li>Absensi barcode, observasi pembelajaran, administrasi akademik, serta tracer alumni.</li>
</ul>
<h2 id="panduan">Panduan dan alat bantu gratis</h2>
<ul>${PAGES.map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('')}</ul>
<h2 id="sekolah">Sekolah</h2>
${sek}
</main>`
  });
}
fs.writeFileSync(path.join(root, 'tentang.html'), tentang());

/* 404.html: GitHub Pages memakainya untuk alamat yang tidak ada. Tautan absolut karena bisa tampil di kedalaman alamat apa pun; noindex agar tidak masuk indeks */
function halaman404() {
  const ttl = 'Halaman tidak ditemukan' + BRAND;
  const meta = `<title>${e(ttl)}</title>\n<meta name="description" content="Halaman yang Anda cari tidak ada. Buka beranda Pakar1501 atau pilih salah satu panduan dan alat bantu motor berikut.">\n<meta name="robots" content="noindex,follow">`;
  const ik = `<meta name="theme-color" content="#0B6B3A">\n<link rel="icon" href="${BASE}assets/logo.jpg">`;
  const lis = PAGES.map((x) => `<li><a href="${BASE}${x[0]}">${e(x[1])}</a></li>`).join('');
  const html = bungkus({ meta, ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Halaman tidak ditemukan', url: BASE }, ikonHtml: ik,
    isiBody: `<main class="w"><h1>Halaman tidak ditemukan</h1><p>Alamat yang Anda buka tidak ada atau sudah dipindah. Mulai dari <a href="${BASE}">beranda Pakar1501</a>, atau pilih panduan berikut.</p><ul class="l">${lis}</ul><p><a class="btn" href="${BASE}">Ke beranda</a></p></main>` });
  return html.replace(/href="(\.\/|tentang\.html|sitemap\.xml)"/g, (m, h) => `href="${BASE}${h === './' ? '' : h}"`);
}
fs.writeFileSync(path.join(root, '404.html'), halaman404());

/* sitemap.xml: beranda, tentang, semua panduan (404.html sengaja tidak ada) */
const urls = [BASE, BASE + 'tentang.html', ...PAGES.map((p) => BASE + p[0])];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => ` <url><loc>${u}</loc><lastmod>${TGL}</lastmod></url>`).join('\n')}\n</urlset>\n`);

/* index.html: kepala SEO, JSON-LD (penulis, FAQ, daftar panduan, halaman) dan isi <noscript> disamakan dengan data di atas. Aman dijalankan berulang */
function patchIndex() {
  const fp = path.join(root, 'index.html');
  let h = fs.readFileSync(fp, 'utf8');
  const ttl = 'Pakar1501: Injeksi, Motor Listrik, dan Kalkulator Motor';
  const desk = 'Bedah injeksi, motor listrik, ABS, dan fitur pintar motor, plus kalkulator cc, cek aki, dan rasio gir. Gratis, bareng Kang Nono, guru Teknik Sepeda Motor.';
  if (ttl.length > 60 || desk.length > 160) throw new Error('index.html: judul atau deskripsi terlalu panjang');
  if (!/<title>[\s\S]*?(?=<script type="application\/ld\+json">)/.test(h)) throw new Error('index.html: blok judul sampai JSON-LD tidak ditemukan');
  h = h.replace(/<title>[\s\S]*?(?=<script type="application\/ld\+json">)/, metaSeo({ url: BASE, ttl, desk, tipe: 'website' }) + '\n');
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h);
  const j = JSON.parse(m[1]);
  const g = j['@graph'].filter((x) => !['Person', 'Organization', 'FAQPage', 'WebPage'].includes(x['@type']));
  const web = g.find((x) => x['@type'] === 'WebSite'); Object.assign(web, { description: desk, publisher: { '@id': ORG_ID }, author: { '@id': PERSON_ID } });
  const app = g.find((x) => x['@type'] === 'WebApplication'); Object.assign(app, { image: OG, author: { '@id': PERSON_ID }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' } });
  const kol = g.find((x) => x['@type'] === 'CollectionPage'); kol.mainEntity.itemListElement = PAGES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[1], url: BASE + x[0] }));
  g.push({ '@type': 'WebPage', '@id': BASE + '#beranda', url: BASE, name: ttl, description: desk, inLanguage: 'id', isPartOf: { '@id': SITUS_ID }, about: { '@id': PERSON_ID }, primaryImageOfPage: GAMBAR, dateModified: TGL, author: { '@id': PERSON_ID } },
    { '@type': 'FAQPage', '@id': BASE + '#faq', mainEntity: FAQ.map((x) => ({ '@type': 'Question', name: x[0], acceptedAnswer: { '@type': 'Answer', text: x[1] } })) },
    PENULIS, ORG);
  j['@graph'] = g;
  h = h.replace(m[0], () => `<script type="application/ld+json">${JSON.stringify(j)}</script>`);
  const ul = '<ul>' + PAGES.map((x) => `<li><a href="${x[0]}">${e(x[1])}</a></li>`).join('') + '<li><a href="tentang.html">Tentang aplikasi dan sekolah</a></li></ul>';
  if (!/(<noscript><main[^>]*><h1>[^<]*<\/h1><p>[\s\S]*?<\/p>)<ul>[\s\S]*?<\/ul>/.test(h)) throw new Error('index.html: isi noscript tidak ditemukan');
  h = h.replace(/(<noscript><main[^>]*><h1>[^<]*<\/h1><p>[\s\S]*?<\/p>)<ul>[\s\S]*?<\/ul>/, (a, b) => b + ul);
  fs.writeFileSync(fp, h);
}
patchIndex();
console.log('Dibuat: ' + PAGES.map((p) => p[0]).join(', ') + ', tentang.html, 404.html, sitemap.xml dan kepala SEO index.html');
