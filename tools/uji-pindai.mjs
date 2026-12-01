/* Uji pemindai dokumen (js/pindai.js): node tools/uji-pindai.mjs
   Bagian 1: inti pengolah gambar dengan foto sintetis (kertas miring berperspektif, bayangan, teks, cap warna).
   Bagian 2: alur antarmuka dengan DOM dan canvas tiruan (foto masuk, edit, simpan, urut, hapus, PDF, batas ukuran). */
import fs from 'node:fs'; import vm from 'node:vm';
let pass = 0, fail = 0;
const T = (n, c, i) => { if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' ' + JSON.stringify(i))); };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { console, Math, JSON, Object, Array, Number, String, Date, Promise, Uint8ClampedArray, Uint8Array, Int32Array, Float32Array, setTimeout, clearTimeout };
vm.createContext(ctx); vm.runInContext(baca('js/pindai.js') + '\n;this.PD={pdGeser,pdHaluskan,pdRapikan,pdPangkas,pdMiringTeks,pdRotasi,pdRasioSejati,pdRapikanTepi,pdCanny,pdHough,pdGradien,pdImg,pdKecilkan,pdLuma,pdOtsu,pdDeteksi,pdHomografi,pdWarp,pdUkuran,pdFilter,pdKuadSah,pdKonveks,pdLuas,PD_PENUH};', ctx);
const P = ctx.PD;

/* ---- foto sintetis ---- */
const PW = 300, PH = 420, W = 480, H = 360;
const halamanPutih = (u, v) => {               // isi halaman datar: 255, baris teks tiap 28 px (tebal 6 px), cap merah di pojok
  if (u > 200 && u < 270 && v > 340 && v < 400) return [200, 30, 30];
  if (u > 20 && u < PW - 20 && v >= 30 && v < PH - 80 && ((v - 30) % 28) < 6) return [25, 25, 25];
  return [255, 255, 255];
};
function foto({ q, terang = true, bayangan = true, kotak = [] }) {
  const im = P.pdImg(W, H), Hm = P.pdHomografi([{ x: 0, y: 0 }, { x: PW, y: 0 }, { x: PW, y: PH }, { x: 0, y: PH }], q);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dn = Hm[6] * x + Hm[7] * y + 1, u = (Hm[0] * x + Hm[1] * y + Hm[2]) / dn, v = (Hm[3] * x + Hm[4] * y + Hm[5]) / dn, i = (y * W + x) * 4;
    let c;
    if (u >= 0 && u < PW && v >= 0 && v < PH) { c = halamanPutih(u, v).slice(); const sh = bayangan ? 1 - 0.32 * (u / PW) : 1; c = c.map((k) => k * sh * (terang ? 0.92 : 1)); if (!terang) c = c.map((k) => 255 - k); }
    else c = terang ? [70, 72, 68] : [225, 224, 226];
    for (const b of kotak) if (x >= b[0] && x < b[2] && y >= b[1] && y < b[3]) c = [b[4], b[4], b[4] - 4];   // benda terang (kotak plastik) di atas foto
    const n = ((x * 7 + y * 13) % 5) - 2;      // derau ringan
    im.data[i] = c[0] + n; im.data[i + 1] = c[1] + n; im.data[i + 2] = c[2] + n; im.data[i + 3] = 255;
  }
  return im;
}
const Q = [{ x: 80, y: 40 }, { x: 410, y: 62 }, { x: 392, y: 322 }, { x: 58, y: 296 }];
const dekat = (r, q, tol) => r.c.every((p, i) => Math.hypot(p.x * W - q[i].x, p.y * H - q[i].y) <= tol);

console.log('Deteksi kertas');
let im = foto({ q: Q });
let r = P.pdDeteksi(im);
T('kertas terang di alas gelap: terdeteksi kasar, empat sudut dalam 7 px', r.ok && dekat(r, Q, 7), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
r = P.pdDeteksi(im, false, true);
T('dengan perapian tepi: empat sudut dalam 2 px', r.ok && dekat(r, Q, 2), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
r = P.pdDeteksi(foto({ q: Q, terang: false }));
T('kertas gelap di alas terang (kebalikan): terdeteksi', r.ok && dekat(r, Q, 5));
const kosong = P.pdImg(W, H); kosong.data.fill(128);
r = P.pdDeteksi(kosong);
T('foto seragam: tidak yakin, hasil seluruh foto', r.ok === false && r.c.length === 4 && r.c[0].x === P.PD_PENUH[0].x);
// kertas di atas meja, ditambah kotak plastik yang lebih terang dari kertas (kasus dari HP: deteksi menangkap kotaknya)
const QB = [{ x: 150, y: 30 }, { x: 400, y: 45 }, { x: 392, y: 330 }, { x: 140, y: 318 }];
r = P.pdDeteksi(foto({ q: QB, kotak: [[0, 60, 110, 300, 250]] }));
T('kotak terang terpisah di samping kertas: yang dipilih kertasnya', r.ok && dekat(r, QB, 8), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
r = P.pdDeteksi(foto({ q: QB, kotak: [[0, 150, 140, 300, 250], [130, 170, 155, 175, 250]] }));
T('kotak terang menempel langsung di sisi kertas (ada jembatan): kertasnya yang dipilih', r.ok && dekat(r, QB, 8), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
r = P.pdDeteksi(foto({ q: QB, kotak: [[60, 334, 480, 360, 250], [250, 324, 260, 334, 250]] }));
T('kotak terang lebar di bawah kertas, tersambung: kertasnya yang dipilih', r.ok && dekat(r, QB, 8), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
T('kuadrilateral bersilang ditolak, normal diterima', P.pdKuadSah([{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 100, y: 0 }, { x: 0, y: 100 }], 200, 200) === false && P.pdKuadSah([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }], 200, 200) === true);
T('empat titik berimpit ditolak', P.pdKuadSah([{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 5, y: 6 }], 400, 400) === false);
const GQ1 = [{ x: .1, y: .1 }, { x: .9, y: .1 }, { x: .9, y: .9 }, { x: .1, y: .9 }];
T('pdGeser: sudut sama = 0, geser 0,1 = 0,1, jumlah titik salah = 1', P.pdGeser(GQ1, GQ1) === 0 && Math.abs(P.pdGeser(GQ1, GQ1.map((p) => ({ x: p.x + .1, y: p.y }))) - .1) < 1e-9 && P.pdGeser(GQ1, null) === 1 && P.pdGeser(GQ1, GQ1.slice(0, 3)) === 1);
const GQ2 = GQ1.map((p) => ({ x: p.x + .04, y: p.y }));
const GH = P.pdHaluskan(GQ1, GQ2);
T('pdHaluskan: geser kecil diperhalus (di antara lama dan baru), lompatan besar mengikuti baru', GH[0].x > GQ1[0].x && GH[0].x < GQ2[0].x && P.pdHaluskan(GQ1, GQ1.map((p) => ({ x: p.x + .3, y: p.y })))[0].x === GQ1[0].x + .3 && P.pdHaluskan(null, GQ2)[0].x === GQ2[0].x, [GH[0].x]);

console.log('Geometri');
const idn = P.pdHomografi([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }], [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]);
T('homografi identitas', Math.abs(idn[0] - 1) < 1e-9 && Math.abs(idn[4] - 1) < 1e-9 && Math.abs(idn[2]) < 1e-9 && Math.abs(idn[6]) < 1e-9);
T('homografi singular (titik segaris) menghasilkan null', P.pdHomografi([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }], [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]) === null);
let u = P.pdUkuran([{ x: 0, y: 0 }, { x: 600, y: 0 }, { x: 600, y: 845 }, { x: 0, y: 845 }], 5000);
T('rasio mendekati A4 dibulatkan ke 1,4142', Math.abs(u.h / u.w - 1.4142) < .003, u);
u = P.pdUkuran([{ x: 0, y: 0 }, { x: 600, y: 0 }, { x: 600, y: 1000 }, { x: 0, y: 1000 }], 5000);
T('rasio lain tidak diubah', u.w === 600 && u.h === 1000, u);
u = P.pdUkuran([{ x: 0, y: 0 }, { x: 850, y: 0 }, { x: 850, y: 600 }, { x: 0, y: 600 }], 5000);
T('A4 landscape: rasio lebar/tinggi 1,4142', Math.abs(u.w / u.h - 1.4142) < .003, u);
u = P.pdUkuran([{ x: 0, y: 0 }, { x: 3000, y: 0 }, { x: 3000, y: 4000 }, { x: 0, y: 4000 }], 2000);
T('ukuran dibatasi sisi terpanjang', Math.max(u.w, u.h) === 2000);
const bl = P.pdKecilkan({ width: 2, height: 2, data: new Uint8ClampedArray([0, 0, 0, 255, 100, 100, 100, 255, 200, 200, 200, 255, 100, 100, 100, 255]) }, 1, 1);
T('perkecil dengan rata-rata blok', bl.data[0] === 100 && bl.data[3] === 255);

console.log('Luruskan dan filter');
r = P.pdDeteksi(foto({ q: Q }));
const pts = r.c.map((p) => ({ x: p.x * W, y: p.y * H }));
const wr = P.pdWarp(im, pts, PW, PH);
T('hasil luruskan berukuran sesuai', wr && wr.width === PW && wr.height === PH);
const rataBaris = (g, v0, v1, u0, u1, ch = 0) => { let s = 0, n = 0; for (let v = v0; v < v1; v++) for (let uu = u0; uu < u1; uu++) { s += g.data[(v * g.width + uu) * 4 + ch]; n++ } return s / n; };
const teksY = 30 + 3, antarY = 30 + 14;           // tengah baris teks dan celah antar baris
T('teks terbaca kembali setelah diluruskan (baris gelap, celah terang)', rataBaris(wr, teksY - 1, teksY + 1, 40, 260) < 90 && rataBaris(wr, antarY, antarY + 2, 40, 260) > 130, [rataBaris(wr, teksY - 1, teksY + 1, 40, 260), rataBaris(wr, antarY, antarY + 2, 40, 260)]);
const kiri = rataBaris(wr, antarY, antarY + 2, 30, 70), kanan = rataBaris(wr, antarY, antarY + 2, 230, 270);
T('sebelum filter: bayangan terlihat (kiri jauh lebih terang dari kanan)', kiri - kanan > 40, [kiri, kanan]);
const t0 = Date.now();
const dk = P.pdFilter(wr, 'dok', 0, 0);
const kiriD = rataBaris(dk, antarY, antarY + 2, 30, 70), kananD = rataBaris(dk, antarY, antarY + 2, 230, 270);
T('Dokumen: kertas jadi putih rata kiri dan kanan (bayangan hilang)', kiriD >= 250 && kananD >= 250, [kiriD, kananD]);
T('Dokumen: teks tetap gelap', rataBaris(dk, teksY - 1, teksY + 1, 40, 260) < 110, rataBaris(dk, teksY - 1, teksY + 1, 40, 260));
T('Dokumen: warna cap merah dipertahankan (R jauh di atas G)', rataBaris(dk, 345, 395, 205, 265, 0) - rataBaris(dk, 345, 395, 205, 265, 1) > 60, [rataBaris(dk, 345, 395, 205, 265, 0), rataBaris(dk, 345, 395, 205, 265, 1)]);
const bw = P.pdFilter(wr, 'bw', 0, 0);
let hanya = true, hitamTeks = 0, nT = 0, putihCelah = 0, nC = 0;
for (let i = 0; i < bw.data.length; i += 4) if (bw.data[i] !== 0 && bw.data[i] !== 255) hanya = false;
let vMin = teksY, mMin = 1e9; for (let v = 26; v < 40; v++) { const m = rataBaris(wr, v, v + 1, 40, 260); if (m < mMin) { mMin = m; vMin = v } }   // pita teks: sudut hasil deteksi resolusi rendah bisa meleset 1-2 piksel
for (let uu = 40; uu < 260; uu++) { for (let v = vMin; v <= vMin + 2; v++) { nT++; if (bw.data[(v * PW + uu) * 4] === 0) hitamTeks++ } for (let v = antarY + 4; v < antarY + 7; v++) { nC++; if (bw.data[(v * PW + uu) * 4] === 255) putihCelah++ } }
T('Hitam putih: hanya 0 dan 255', hanya);
T('Hitam putih: teks hitam (>90%) dan celah putih (>98%) walau ada bayangan', hitamTeks / nT > .9 && putihCelah / nC > .98, [hitamTeks / nT, putihCelah / nC]);
const ab = P.pdFilter(wr, 'abu', 0, 0); let abuOk = true; for (let i = 0; i < ab.data.length; i += 4) if (ab.data[i] !== ab.data[i + 1] || ab.data[i] !== ab.data[i + 2]) abuOk = false;
T('Abu-abu: R=G=B', abuOk);
const w0 = P.pdFilter(wr, 'warna', 0, 0), w1 = P.pdFilter(wr, 'warna', 30, 0);
T('Warna asli tanpa geser = tidak berubah; kecerahan naik menambah terang', w0.data[400] === Math.max(0, Math.min(255, 1.0 * (wr.data[400] - 128) + 128)) && rataBaris(w1, 100, 110, 20, 60) > rataBaris(w0, 100, 110, 20, 60));
const bwT = P.pdFilter(wr, 'bw', -40, 0), bwC = P.pdFilter(wr, 'bw', 40, 0); const itm = (g) => { let n = 0; for (let i = 0; i < g.data.length; i += 4) if (g.data[i] === 0) n++; return n };
T('Hitam putih: kecerahan tinggi mengurangi piksel hitam', itm(bwC) < itm(bwT), [itm(bwC), itm(bwT)]);
const besar = P.pdImg(1000, 1400); for (let i = 0; i < besar.data.length; i += 4) { besar.data[i] = 220; besar.data[i + 1] = 220; besar.data[i + 2] = 210; besar.data[i + 3] = 255 }
const tt = Date.now(); P.pdFilter(besar, 'dok', 0, 0);
T('filter Dokumen 1000x1400 selesai < 4 dtk', Date.now() - tt < 4000, Date.now() - tt);
T('filter semua mode pada gambar mungil 8x8 tidak melempar galat', ['dok', 'abu', 'bw', 'warna'].every((m) => { try { P.pdFilter(P.pdImg(8, 8), m, 0, 0); return true } catch (e) { return false } }));

console.log('Deteksi v3 (Canny, Hough, perapian), pangkas, luruskan, rasio, filter teks pucat');
const HIJAU = [60, 130, 70];
const fotoB = (o) => { const im = foto(o); if (o.alas) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { /* ganti alas gelap bawaan dengan warna alas */
  const i = (y * W + x) * 4; if (im.data[i] < 80 && im.data[i + 1] < 80 && im.data[i + 2] < 80) { const n = ((x * 7 + y * 13) % 5) - 2; im.data[i] = o.alas[0] + n; im.data[i + 1] = o.alas[1] + n; im.data[i + 2] = o.alas[2] + n } } return im };
const Q2 = [{ x: 70, y: 30 }, { x: 420, y: 48 }, { x: 402, y: 330 }, { x: 50, y: 312 }];
r = P.pdDeteksi(fotoB({ q: Q2, alas: HIJAU }), false, true);
T('kertas di alas hijau: sudut dalam 2 px', r.ok && dekat(r, Q2, 2), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
const Q3 = [{ x: 60, y: -60 }, { x: 430, y: -40 }, { x: 420, y: 330 }, { x: 40, y: 318 }];
r = P.pdDeteksi(fotoB({ q: Q3, alas: HIJAU }), false, true);
T('foto terlalu dekat (atas kertas terpotong): sisi bawah, kiri, kanan tepat; sudut atas di tepi foto', r.ok && Math.hypot(r.c[2].x * W - 420, r.c[2].y * H - 330) <= 3 && Math.hypot(r.c[3].x * W - 40, r.c[3].y * H - 318) <= 3 && r.c[0].y * H <= 3 && r.c[1].y * H <= 3 && Math.abs(r.c[0].x * W - 57) <= 6 && Math.abs(r.c[1].x * W - 429) <= 6, r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
const Q4 = [{ x: 10, y: 12 }, { x: 470, y: 8 }, { x: 476, y: 350 }, { x: 6, y: 352 }];
r = P.pdDeteksi(fotoB({ q: Q4, alas: HIJAU }), false, true);
T('kertas hampir memenuhi bingkai: tepi asli dipilih, bukan tepi foto (dalam 3 px)', r.ok && dekat(r, Q4, 3), r.c.map((p) => [Math.round(p.x * W), Math.round(p.y * H)]));
r = P.pdDeteksi(fotoB({ q: Q, alas: [225, 224, 226], terang: false }), false, true);
const tm0 = Date.now(); for (let n = 0; n < 5; n++) P.pdDeteksi(im, false); const tp = (Date.now() - tm0) / 5;
const tm1 = Date.now(); for (let n = 0; n < 5; n++) P.pdDeteksi(im, true); const tr = (Date.now() - tm1) / 5;
T('kecepatan deteksi (foto 480x360): penuh < 400 ms, ringan < 200 ms', tp < 400 && tr < 200, [tp, tr]);

/* kamera lubang jarum: kertas 210x297 mm diputar lalu diproyeksikan (f = 1000 px, foto 1200x900) */
function kamera(rx, ry, rz, tx, ty, tz) {
  const cA = Math.cos(rx), sA = Math.sin(rx), cB = Math.cos(ry), sB = Math.sin(ry), cC = Math.cos(rz), sC = Math.sin(rz), f = 1000;
  return [[-105, -148.5], [105, -148.5], [105, 148.5], [-105, 148.5]].map(([X, Y]) => {
    let x = X * cC - Y * sC, y = X * sC + Y * cC, z = 0;
    let y1 = y * cA - z * sA, z1 = y * sA + z * cA; y = y1; z = z1;
    let x1 = x * cB + z * sB, z2 = -x * sB + z * cB; x = x1; z = z2;
    x += tx; y += ty; z += tz; return { x: 600 + f * x / z, y: 450 + f * y / z };
  });
}
let galatRasio = 0, naifJelek = 0;
for (const pose of [[.5, .2, .1, 0, 0, 900], [.7, -.3, 0, 20, -10, 1000], [-.4, .5, .15, -30, 10, 1000], [.3, .6, -.1, 0, 0, 1200]]) {
  const pp = kamera(...pose), w = (Math.hypot(pp[1].x - pp[0].x, pp[1].y - pp[0].y) + Math.hypot(pp[2].x - pp[3].x, pp[2].y - pp[3].y)) / 2, h = (Math.hypot(pp[3].x - pp[0].x, pp[3].y - pp[0].y) + Math.hypot(pp[2].x - pp[1].x, pp[2].y - pp[1].y)) / 2;
  const rs = P.pdRasioSejati(pp, 600, 450); galatRasio = Math.max(galatRasio, Math.abs(rs / (210 / 297) - 1)); naifJelek = Math.max(naifJelek, Math.abs((w / h) / (210 / 297) - 1));
  const u = P.pdUkuran(pp, 5000, { x: 600, y: 450 });
  T('perspektif keras: ukuran hasil memakai rasio A4 sebenarnya (tinggi/lebar 1,4142)', Math.abs(u.h / u.w - 1.4142) < .01, [u.w, u.h, rs]);
}
T('rasio sejati dari perspektif akurat dalam 2% pada 4 pose, padahal rasio sisi mentah meleset > 5%', galatRasio < .02 && naifJelek > .05, [galatRasio, naifJelek]);
T('kertas sejajar kamera: rasio sejati tidak dihitung (0) dan ukuran memakai sisi', P.pdRasioSejati([{ x: 100, y: 100 }, { x: 400, y: 100 }, { x: 400, y: 524 }, { x: 100, y: 524 }], 250, 300) === 0);

/* pangkas sisa latar */
const hal = (w, h, f) => { const m = P.pdImg(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), i = (y * w + x) * 4; m.data[i] = c[0]; m.data[i + 1] = c[1]; m.data[i + 2] = c[2]; m.data[i + 3] = 255 } return m };
const teksMiring = (deg) => (x, y) => { const v = (y - x * Math.tan(deg * Math.PI / 180) + 4000) % 28; return (x > 40 && x < 560 && y > 40 && y < 760 && v < 6) ? [30, 30, 30] : [250, 250, 250] };
const dgBorder = hal(600, 800, (x, y) => (y < 14 || x < 10) ? HIJAU : teksMiring(0)(x, y));
const pg = P.pdPangkas(dgBorder);
const yg = (m) => { const a = []; for (let i = 0; i < m.width * m.height; i++) a.push(.299 * m.data[i * 4] + .587 * m.data[i * 4 + 1] + .114 * m.data[i * 4 + 2]); return a };
const barisTepi = (m) => { const a = yg(m); let g = 0; for (let x = 0; x < m.width; x++) { if (a[x] < 150) g++; if (a[(m.height - 1) * m.width + x] < 150) g++ } for (let y = 0; y < m.height; y++) { if (a[y * m.width] < 150) g++; if (a[y * m.width + m.width - 1] < 150) g++ } return g };
T('pangkas: pita hijau di atas dan kiri terbuang, tepi tak lagi gelap', pg.height <= 800 - 14 && pg.width <= 600 - 10 && pg.height >= 770 && barisTepi(pg) === 0, [pg.width, pg.height, barisTepi(pg)]);
/* latar berwarna terang (kain/dinding biru-hijau) yang melengkung di atas dan menyempit di kanan, serta pita gelap pendek di bawah */
const TEAL = [90, 170, 190];
const dgLengkung = hal(600, 800, (x, y) => (y < 26 * Math.sin(Math.PI * Math.min(1, x / 300)) && x < 320) ? TEAL : (x > 586 && y > 300 && y < 420) ? TEAL : (y > 790 && x > 130 && x < 330) ? [20, 20, 20] : teksMiring(0)(x, y));
const pl = P.pdPangkas(dgLengkung);
const warnaTepi = (m) => { let g = 0; const c = (i) => { const r = m.data[i], gg = m.data[i + 1], b = m.data[i + 2], mk = Math.max(r, gg, b), mn = Math.min(r, gg, b); if ((mk > 60 && mk - mn >= mk * .3) || (.299 * r + .587 * gg + .114 * b) < 150) g++ }; for (let x = 0; x < m.width; x++) { c(x * 4); c(((m.height - 1) * m.width + x) * 4) } for (let y = 0; y < m.height; y++) { c(y * m.width * 4); c((y * m.width + m.width - 1) * 4) } return g };
T('pangkas: latar berwarna terang melengkung dan pita gelap pendek terbuang, isi tetap utuh', pl.height < 800 && pl.width < 600 && pl.height >= 745 && pl.width >= 540 && warnaTepi(pl) === 0, [pl.width, pl.height, warnaTepi(pl)]);
const dgKop = hal(600, 800, (x, y) => (y >= 30 && y < 70 && x > 60 && x < 540) ? HIJAU : teksMiring(0)(x, y));
const pk = P.pdPangkas(dgKop);
T('pangkas: kop berwarna yang tidak menempel tepi foto tidak dipangkas', pk.width === 600 && pk.height === 800, [pk.width, pk.height]);
const bersih = hal(600, 800, teksMiring(0));
T('pangkas: halaman tanpa sisa latar tidak berubah', P.pdPangkas(bersih) === bersih);
const tabelGelap = hal(600, 800, (x, y) => (y > 790) ? [20, 20, 20] : [250, 250, 250]);
T('pangkas: pita gelap tipis (di bawah 2 px) tidak memangkas apa pun, tinggi tetap 800', P.pdPangkas(hal(600, 800, (x, y) => (y > 798) ? [20, 20, 20] : [250, 250, 250])).height >= 797);

/* luruskan teks miring */
let mk = P.pdMiringTeks(hal(600, 800, teksMiring(2.5)));
T('teks miring +2,5 derajat: sudut koreksi sekitar -2,5', Math.abs(mk + 2.5) <= .3, mk);
mk = P.pdMiringTeks(hal(600, 800, teksMiring(-3.2)));
T('teks miring -3,2 derajat: sudut koreksi sekitar +3,2', Math.abs(mk - 3.2) <= .3, mk);
T('teks sudah lurus: tidak diputar', P.pdMiringTeks(hal(600, 800, teksMiring(0))) === 0);
T('foto tanpa teks (gradasi mulus): tidak diputar', P.pdMiringTeks(hal(600, 800, (x, y) => { const v = 200 + 40 * Math.sin(x / 90) * Math.cos(y / 120); return [v, v, v] })) === 0);
const tajam = (m) => { const a = yg(m), w = m.width, h = m.height, x0 = Math.round(w * .2), x1 = Math.round(w * .8); const rs = []; for (let y = Math.round(h * .2); y < Math.round(h * .8); y++) { let s = 0; for (let x = x0; x < x1; x++) s += a[y * w + x]; rs.push(s / (x1 - x0)) } const mu = rs.reduce((p, c) => p + c, 0) / rs.length; return rs.reduce((p, c) => p + (c - mu) * (c - mu), 0) / rs.length };
const miring = hal(600, 800, teksMiring(2.5)), lurus = P.pdRapikan(miring);
T('pdRapikan: baris teks jadi mendatar (ketajaman profil baris naik > 2x)', tajam(lurus) > 2 * tajam(miring), [tajam(miring), tajam(lurus)]);
const rt = P.pdRotasi(P.pdRotasi(hal(300, 300, (x, y) => (x > 100 && x < 200 && y > 120 && y < 180) ? [0, 0, 0] : [255, 255, 255]), 20), -20); let kembali = 0; for (let y = 120; y < 180; y += 4) for (let x = 110; x < 190; x += 4) if (rt.data[(y * 300 + x) * 4] < 60) kembali++;
T('pdRotasi: putar 20 lalu -20 mengembalikan isi', kembali > 260, kembali);

/* teks pucat pada kolom kanan */
const pucat = hal(600, 800, (x, y) => { const baris = ((y - 40) % 28) < 6 && y > 40 && y < 760; const sh = 1 - .25 * (x / 600); let v = 250 * sh; if (baris && x > 40 && x < 300) v = 150 * sh; else if (baris && x >= 340 && x < 560) v = 185 * sh; return [v, v, v] });
const dkP = P.pdFilter(pucat, 'dok', 0, 0), bwP = P.pdFilter(pucat, 'bw', 0, 0);
const rata = (m, x0, x1, kondisi) => { let s = 0, n = 0; for (let y = 60; y < 740; y++) { if (!(((y - 40) % 28) >= 1 && ((y - 40) % 28) <= 4)) continue; for (let x = x0; x < x1; x++) { s += m.data[(y * m.width + x) * 4]; n++ } } return s / n };
T('Dokumen: teks abu sedang (150) digelapkan jauh (rata-rata < 110)', rata(dkP, 60, 280) < 110, rata(dkP, 60, 280));
T('Dokumen: teks pucat di kolom kanan (185 di bawah bayangan) cukup gelap (rata-rata < 150)', rata(dkP, 350, 540) < 150, rata(dkP, 350, 540));
T('Dokumen: kertas tetap putih bersih di sela baris', (() => { let s = 0, n = 0; for (let y = 55; y < 740; y++) { if (((y - 40) % 28) < 10) continue; for (let x = 60; x < 540; x += 3) { s += dkP.data[(y * 600 + x) * 4]; n++ } } return s / n })() > 252);
T('Hitam putih: teks pucat (185) di kolom kanan menjadi hitam (> 90% piksel inti baris)', (() => { let h = 0, n = 0; for (let y = 60; y < 740; y++) { if (!(((y - 40) % 28) >= 1 && ((y - 40) % 28) <= 4)) continue; for (let x = 350; x < 540; x++) { n++; if (bwP.data[(y * 600 + x) * 4] === 0) h++ } } return h / n })() > .9);

/* ---- filter Dokumen setia ke asli: tinta tipis tidak menebal berlebihan ---- */
{ const W2 = 600, H2 = 800, im = P.pdImg(W2, H2); let ref = 0;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let k = 0; if (x > 40 && x < 560 && y > 40 && y < 760) { const v = y % 24; k = v < 2 ? 1 : v < 3 ? .5 : 0; if ((x % 37) < 2) k = Math.max(k, .7) } ref += k * 225 / 255; const L = (255 - k * 225) * (1 - .25 * (x / W2)) * .9, i = (y * W2 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = L; im.data[i + 3] = 255 }
  const o = P.pdFilter(im, 'dok', 0, 0); let cv = 0; for (let i = 0; i < W2 * H2; i++) cv += (255 - o.data[i * 4 + 1]) / 255;
  T('Dokumen: cakupan tinta hasil tidak lebih dari 1,3 kali aslinya, dan kertas tetap putih bersih', cv / ref <= 1.3 && cv / ref >= .9 && o.data[(20 * W2 + 20) * 4] === 255, [cv / ref, o.data[(20 * W2 + 20) * 4]]); }

/* ================= Bagian 2: antarmuka dengan DOM tiruan ================= */
console.log('Alur antarmuka (DOM dan canvas tiruan)');
function dunia(opt = {}) {
  const log = { toast: [], confirm: [], pdf: [], addPage: [], added: [], props: null, encode: [], removed: 0, stop: 0, down: [], teks: [], ocr: { dibuat: 0, kenal: 0, henti: 0, bhs: null }, skrip: [] };
  const elemen = {};
  const mkEl = (tag) => {
    const e = { tag, attrs: {}, hidden: false, disabled: false, textContent: '', style: {}, ls: {}, files: [], value: '', _html: '',
      classList: { add() {}, remove() {} },
      get innerHTML() { return this._html }, set innerHTML(v) { this._html = v },
      setAttribute(k, v) { this.attrs[k] = String(v) }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null }, hasAttribute(k) { return k in this.attrs },
      addEventListener(t, f) { (this.ls[t] = this.ls[t] || []).push(f) }, appendChild() {}, remove() { log.removed++ }, click() { (this.ls.click || []).forEach((f) => f({ target: this })) },
      scrollTo() {}, play() { return Promise.resolve() }, closest() { return null }, contains: () => true, getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }),
      setPointerCapture() {}, parentNode: { clientWidth: 400, clientHeight: 600 }, clientWidth: 400, clientHeight: 600,
      toBlob(cb) { cb({ fake: 'blob' }) }, toDataURL(t, q) { log.encode.push([this.width, this.height, q]); return 'data:image/jpeg;base64,' + 'A'.repeat(opt.ukuranHal || 5000) },
      width: 0, height: 0 };
    if (tag === 'canvas') e.getContext = () => ({ drawImage() {}, fillRect() {}, clearRect() {}, getImageData: (x, y, w, h) => { const im = { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; im.data.fill(opt.isi ?? 128); return im },
      putImageData() {}, translate() {}, rotate() {}, save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {}, fill() {}, rect() {}, arc() {}, clip() {}, createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) });
    return e;
  };
  const ov = mkEl('div'); let ovHtml = '';
  Object.defineProperty(ov, 'innerHTML', { get() { return ovHtml }, set(v) { ovHtml = v } });
  ov.querySelector = (sel) => { const m = /data-sc="([^"]+)"/.exec(sel); const k = m ? m[1] : sel; return elemen[k] || (elemen[k] = mkEl(k === 'vid' ? 'video' : k === 'cv' || k === 'gar' ? 'canvas' : 'div')) };
  ov.querySelectorAll = () => [];
  const hs = {};
  const doc = { addEventListener(t, f) { (hs[t] = hs[t] || []).push(f) }, removeEventListener(t, f) { hs[t] = (hs[t] || []).filter((x) => x !== f) }, getElementById: () => null, querySelector: () => null,
    createElement: (t) => t === 'div' ? ov : mkEl(t), head: { appendChild(sc) { log.skrip.push(sc.src); Promise.resolve().then(() => opt.ocrMuat === false ? sc.onerror && sc.onerror() : sc.onload && sc.onload()) } }, body: { appendChild() {}, contains: () => true } };
  const fakeJsPDF = function (o) { log.pdf.push(o); this.addPage = (f, ori) => log.addPage.push([f, ori]); this.addImage = (...a) => log.added.push(a); this.setProperties = (p) => { log.props = p }; this.setFont = () => {}; this.setFontSize = (v) => { this._fs = v }; this.getTextWidth = (t) => t.length * (this._fs || 10) * 0.2; this.text = (t, x, y, o) => log.teks.push([t, x, y, o, this._fs]);
    this.output = () => 'data:application/pdf;filename=generated.pdf;base64,' + 'B'.repeat((opt.pdfUkuran || 100000) / (this._k = 1)); };
  const c = { console, Math, JSON, Object, Array, Number, String, Date, Promise, Uint8ClampedArray, Uint8Array, Int32Array, Float32Array, setTimeout: (f) => { Promise.resolve().then(f); return 1 }, clearTimeout() {},
    document: doc, navigator: { mediaDevices: undefined }, window: { jspdf: { jsPDF: fakeJsPDF }, addEventListener() {}, Tesseract: opt.ocr ? { createWorker: async (bhs) => { log.ocr.dibuat++; log.ocr.bhs = bhs; return { recognize: async () => { log.ocr.kenal++; if (opt.ocr === 'gagal') throw new Error('x'); return { data: { text: 'Halo dunia\nrendah', words: [{ text: 'Halo', bbox: { x0: 100, y0: 200, x1: 300, y1: 260 }, confidence: 92 }, { text: 'dunia', bbox: { x0: 320, y0: 200, x1: 540, y1: 260 }, confidence: 88 }, { text: 'rendah', bbox: { x0: 100, y0: 300, x1: 200, y1: 340 }, confidence: 10 }, { text: '', bbox: { x0: 0, y0: 0, x1: 5, y1: 5 }, confidence: 99 }] } } }, terminate() { log.ocr.henti++ } } } } : undefined }, ImageData: function (d, w, h) { return { data: d, width: w, height: h } },
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, Image: function () { setTimeout(() => {}); Object.defineProperty(this, 'src', { set: (v) => { Promise.resolve().then(() => this.onload && this.onload()) } }); this.naturalWidth = opt.lebar || 800; this.naturalHeight = opt.tinggi || 1100 },
    esc: (s) => String(s), toast: (m) => log.toast.push(m), uiConfirm: async (m) => { log.confirm.push(m); return opt.ya !== false }, render() {}, PK: {} };
  vm.createContext(c); vm.runInContext(baca('js/pindai.js'), c);
  const tunggu = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setImmediate(r)) };
  const klikAtr = (atr, val, tag = 'a') => { const el = { attrs: { ['data-sc-' + tag]: val }, hasAttribute: (k) => k === 'data-sc-' + tag, getAttribute: (k) => k === 'data-sc-' + tag ? val : null };
    (ov.ls.click || []).forEach((f) => f({ target: { closest: (s) => el } })); };
  return { c, log, ov, el: elemen, doc, hs, tunggu, klikAtr, pilih: async (n) => { const fg = elemen.fg; (fg.ls.change || []).forEach((f) => f({ target: { files: Array.from({ length: n }, () => ({ fake: 1 })), value: 'x' } })); await tunggu(); } };
}
let d = dunia(); d.c.pkScan({ judul: 'Uji', onPdf: (u, n) => { d.hasil = [u, n] } }); await d.tunggu();
T('tanpa kamera: panel cadangan tampil, kamera langsung nonaktif', /Buka kamera perangkat/.test(d.el.off.innerHTML) && d.el.off.hidden === false);
T('markup memuat kamera, edit, filter, urutan, ukuran PDF', ['cam', 'ed', 'cv', 'tools', 'pgbar', 'strip', 'ukuran', 'tinjau', 'cepat', 'pdf', 'edok'].every((k) => d.ov.innerHTML.includes('data-sc="' + k + '"')) && /data-sc-tab="filter"/.test(d.ov.innerHTML));
await d.pilih(1);
T('foto dari galeri membuka layar edit (tab Potong)', d.el.ed.hidden === false && d.el.cam.hidden === true && /Deteksi otomatis/.test(d.el.tools.innerHTML), d.el.tools.innerHTML.slice(0, 120));
d.klikAtr('t', 'filter', 'tab'); await d.tunggu();
T('tab Filter menampilkan pilihan filter dan penggeser', /data-sc-f="bw"/.test(d.el.tools.innerHTML) && /data-sc="kec"/.test(d.el.tools.innerHTML) && /data-sc="kon"/.test(d.el.tools.innerHTML));
d.klikAtr('t', 'bw', 'f'); d.klikAtr('t', 'rot'); await d.tunggu();
d.el.edok.click(); await d.tunggu();
T('Simpan halaman: kembali ke kamera, 1 halaman, galat tidak ada', d.el.cam.hidden === false && d.el.ed.hidden === true && /1 dari 8 halaman/.test(d.el.cnt.textContent), [d.el.cnt.textContent, d.log.toast]);
T('thumbnail halaman tampil di daftar', /data-sc-pg="0"/.test(d.el.strip.innerHTML) && /<img src="data:image\/jpeg/.test(d.el.strip.innerHTML));
await d.pilih(2); d.el.edok.click(); await d.tunggu(); d.el.edok.click(); await d.tunggu();
T('dua foto sekaligus: diedit bergiliran lalu tersimpan semua (3 halaman)', /3 dari 8 halaman/.test(d.el.cnt.textContent), d.el.cnt.textContent);
d.klikAtr('t', '0', 'pg'); T('ketuk thumbnail memunculkan bilah Edit/Geser/Hapus', d.el.pgbar.hidden === false);
const urut0 = d.el.strip.innerHTML; d.klikAtr('t', 'pkanan'); T('geser ke kanan mengubah urutan (halaman terpilih pindah)', d.el.strip.innerHTML !== urut0 && /data-sc-pg="1" aria-pressed="true"/.test(d.el.strip.innerHTML), d.el.strip.innerHTML.slice(0, 300));
d.klikAtr('t', 'phapus'); T('hapus halaman terpilih (tersisa 2)', /2 dari 8 halaman/.test(d.el.cnt.textContent));
d.klikAtr('t', 'pedit'); await d.tunggu();
T('Edit membuka kembali halaman dari foto asli (judul Edit halaman)', d.el.ed.hidden === false && /Edit halaman/.test(d.el.edjd.textContent), d.el.edjd.textContent);
d.el.edok.click(); await d.tunggu();
T('menyimpan hasil edit mengganti halaman, jumlah tetap 2', /2 dari 8 halaman/.test(d.el.cnt.textContent));
d.el.auto.click();
T('tombol Auto menyalakan foto otomatis (aria-pressed) dan memberi tahu', d.el.auto.attrs['aria-pressed'] === 'true' && d.log.toast.some((m) => /Foto otomatis aktif/.test(m)), [d.el.auto.attrs, d.log.toast]);
d.el.auto.click();
T('Auto dimatikan lagi', d.el.auto.attrs['aria-pressed'] === 'false');
d.klikAtr('t', '0', 'pg'); d.klikAtr('t', 'pputar'); await d.tunggu();
T('Putar: halaman tetap 2 dan tidak ada galat', /2 dari 8 halaman/.test(d.el.cnt.textContent) && !d.log.toast.some((m) => /gagal diputar/.test(m)), [d.el.cnt.textContent, d.log.toast]);
d.el.ukuran.ls.change[0]({ target: { value: 'asli' } });
d.el.pdf.click();
T('Buat PDF membuka pratinjau dulu: belum ada PDF, layar kamera tersembunyi', d.el.pv.hidden === false && d.el.cam.hidden === true && !d.hasil && d.log.pdf.length === 0, [d.el.pv.hidden, d.el.cam.hidden, d.log.pdf.length]);
T('pratinjau memuat 2 halaman dan keterangan ukuran yang dipilih', (d.el.pvlist.innerHTML.match(/data-sc-pv=/g) || []).length === 2 && /2 halaman/.test(d.el.pvsub.textContent) && /sesuai halaman/.test(d.el.pvsub.textContent), [d.el.pvsub.textContent]);
d.el.pvback.click();
T('Kembali dari pratinjau: kamera tampil lagi, 2 halaman tetap ada', d.el.cam.hidden === false && d.el.pv.hidden === true && /2 dari 8 halaman/.test(d.el.cnt.textContent), [d.el.cam.hidden, d.el.cnt.textContent]);
d.el.pdf.click(); d.klikAtr('t', '1', 'pv');
T('ketuk halaman di pratinjau: kembali ke kamera dengan halaman itu terpilih', d.el.cam.hidden === false && d.el.pgbar.hidden === false && /data-sc-pg="1" aria-pressed="true"/.test(d.el.strip.innerHTML), [d.el.pgbar.hidden]);
d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('Buat PDF: onPdf menerima data PDF dan jumlah halaman', d.hasil && /^data:application\/pdf;base64,/.test(d.hasil[0]) && d.hasil[1] === 2, d.hasil && d.hasil[1]);
T('ukuran Sesuai halaman: halaman PDF 210 mm lebar dan tinggi mengikuti foto', d.log.pdf[0] && Array.isArray(d.log.pdf[0].format) && d.log.pdf[0].format[0] === 210 && d.log.added.length === 2, d.log.pdf[0]);
T('PDF diberi judul dan pencipta', d.log.props && d.log.props.title === 'Uji' && /TBSM/.test(d.log.props.creator));
T('pemindai ditutup setelah PDF dibuat', d.log.removed >= 1);

/* A4, kompres ulang bila melewati batas */
d = dunia({ pdfUkuran: 900000 }); d.c.pkScan({ batas: 500000, onPdf: (u, n) => { d.hasil = [u, n] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('PDF melewati batas: halaman dikecilkan lalu dicoba lagi, akhirnya gagal dengan pesan bila tetap besar', d.log.toast.some((m) => /terlalu besar/.test(m)) && !d.hasil, d.log.toast);
d = dunia({ pdfUkuran: 100000 }); d.c.pkScan({ onPdf: (u, n) => { d.hasil = [u, n] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('ukuran A4 (bawaan): format a4, orientasi portrait untuk halaman tegak', d.hasil && d.log.pdf[0].format === 'a4' && d.log.pdf[0].orientation === 'p', d.log.pdf[0]);
/* mode Cepat */
d = dunia(); d.c.pkScan(); await d.tunggu(); d.el.cepat.click(); await d.pilih(3);
T('mode Cepat: tiga foto langsung jadi halaman tanpa layar edit', d.el.ed.hidden === true && /3 dari 8 halaman/.test(d.el.cnt.textContent), [d.el.ed.hidden, d.el.cnt.textContent]);
await d.pilih(7);
T('batas 8 halaman: kelebihan foto dibuang dengan pesan', /8 dari 8 halaman/.test(d.el.cnt.textContent) && d.log.toast.some((m) => /Maksimal 8/.test(m)), [d.el.cnt.textContent, d.log.toast]);
/* tutup */
d = dunia({ ya: false }); d.c.pkScan(); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); const rm0 = d.log.removed; d.el.x.click(); await d.tunggu();
T('tutup dengan halaman tersimpan: minta konfirmasi; dibatalkan = tetap terbuka', d.log.confirm.length === 1 && d.log.removed === rm0, d.log);
d = dunia(); d.c.pkScan(); await d.tunggu(); d.el.x.click(); await d.tunggu();
T('tutup tanpa halaman: langsung tertutup tanpa konfirmasi', d.log.confirm.length === 0 && d.log.removed === 1);
d = dunia(); d.c.pkScan(); await d.tunggu(); (d.hs.keydown || []).forEach((f) => f({ key: 'Escape' })); await d.tunggu();
T('tombol Escape menutup pemindai kosong dan melepas pendengar papan ketik', d.log.removed === 1 && (d.hs.keydown || []).length === 0);
d = dunia(); d.c.window.jspdf = undefined; d.c.pkScan(); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('PDF tanpa pustaka jsPDF: pesan jelas dan tombol aktif kembali', d.log.toast.some((m) => /Pustaka PDF/.test(m)) && d.el.pdf.disabled === false, d.log.toast);

/* ---- OCR ---- */
const pilihOcr = (d) => { (d.el.ocr.ls.change || []).forEach((f) => f({ target: { value: '1' } })) };
d = dunia({ ocr: true }); d.c.pkScan({ judul: 'Uji', onPdf: (u, n, t) => { d.hasil = [u, n, t] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu();
T('markup memuat pilihan OCR (bawaan mati)', d.ov.innerHTML.includes('data-sc="ocr"') && /value="0">Mati/.test(d.ov.innerHTML));
d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('OCR mati: Tesseract tidak dipanggil, PDF tanpa lapisan teks', d.log.ocr.kenal === 0 && d.log.teks.length === 0 && d.hasil && d.hasil[2] === '', [d.log.ocr, d.log.teks.length, d.hasil && d.hasil[2]]);
d = dunia({ ocr: true }); d.c.pkScan({ judul: 'Uji', onPdf: (u, n, t) => { d.hasil = [u, n, t] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); pilihOcr(d); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('OCR hidup: bahasa Indonesia, tiap halaman dikenali sekali', d.log.ocr.bhs === 'ind' && d.log.ocr.dibuat === 1 && d.log.ocr.kenal === 1, d.log.ocr);
T('OCR: lapisan teks tak terlihat; kata yakin rendah dan kata kosong dibuang', d.log.teks.length === 2 && d.log.teks.every((t) => t[3] && t[3].renderingMode === 'invisible') && d.log.teks.map((t) => t[0]).join(' ') === 'Halo dunia', d.log.teks);
T('OCR: kotak kata dipetakan ke halaman PDF (kata kedua di kanan kata pertama, ukuran huruf wajar)', d.log.teks[1][1] > d.log.teks[0][1] && d.log.teks.every((t) => t[4] >= 2 && t[4] < 80), d.log.teks.map((t) => [t[1], t[2], t[4]]));
T('OCR: teks lengkap diteruskan ke onPdf dan pekerja dihentikan saat pemindai tertutup', d.hasil && d.hasil[1] === 1 && /Halo dunia/.test(d.hasil[2]) && d.log.ocr.henti === 1, [d.hasil && d.hasil[2], d.log.ocr.henti]);
d = dunia({ ocr: true, pdfUkuran: 9000000 }); d.c.pkScan({ judul: 'Uji', batas: 5000000, onPdf: (u, n, t) => { d.hasil = [u, n, t] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); pilihOcr(d); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('OCR: halaman dikecilkan karena PDF besar tetap membawa kata (koordinat relatif) dan tidak dikenali ulang', d.log.ocr.kenal === 1 && d.log.teks.length >= 2 * 2, [d.log.ocr, d.log.teks.length]);
d = dunia({ ocr: true, ocrMuat: false }); d.c.pkScan({ judul: 'Uji', onPdf: (u, n, t) => { d.hasil = [u, n, t] } }); await d.tunggu(); d.c.window.Tesseract = undefined; await d.pilih(1); d.el.edok.click(); await d.tunggu(); pilihOcr(d); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('OCR tidak bisa dimuat: pesan jelas, PDF tetap jadi tanpa teks', d.log.toast.some((m) => /OCR tidak bisa dimuat/.test(m)) && d.hasil && d.hasil[1] === 1 && d.log.teks.length === 0 && d.log.skrip.some((u) => /tesseract\.js\/5\.0\.2\/tesseract\.min\.js/.test(u)), [d.log.toast, d.log.skrip]);
d = dunia({ ocr: 'gagal' }); d.c.pkScan({ judul: 'Uji', onPdf: (u, n, t) => { d.hasil = [u, n, t] } }); await d.tunggu(); await d.pilih(1); d.el.edok.click(); await d.tunggu(); pilihOcr(d); d.el.pdf.click(); d.el.pvok.click(); await d.tunggu();
T('OCR gagal di satu halaman: PDF tetap dibuat tanpa teks halaman itu', d.hasil && d.hasil[1] === 1 && d.log.teks.length === 0, [d.hasil, d.log.teks]);

console.log(`\nUji pindai: ${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
