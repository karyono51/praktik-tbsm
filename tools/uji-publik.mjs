#!/usr/bin/env node
/* Uji Beranda publik (js/publik.js, css/publik.css).   node tools/uji-publik.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), js = r('js/publik.js'), css = r('css/publik.css'), sw = r('service-worker.js');
ok(idx.indexOf('js/ux.js') < idx.indexOf('js/publik.js') && idx.indexOf('js/publik.js') < idx.indexOf('js/rute.js'), 'publik.js sesudah ux.js, sebelum rute.js');
ok(/css\/publik\.css\?v=[0-9a-f]+/.test(idx) && sw.includes('js/publik.js') && sw.includes('css/publik.css'), 'index dan service worker memuat publik');
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'kurung kurawal css seimbang');
ok(css.includes('prefers-reduced-motion'), 'css menghormati reduced-motion');
ok(!/localStorage|fetch\(|Appwrite|Cloud\./.test(js.replace(/Cloud\.\w+/g, '')), 'publik.js tidak memanggil server');
const els = {};
const el = (id) => els[id] || (els[id] = { id, innerHTML: '', value: '', insertAdjacentHTML() {}, remove() {} });
const inputs = {};
const doc = { body: { style: {} }, addEventListener() {}, getElementById: el, querySelector: (s) => { const m = /data-k="(\w+)"/.exec(s); return m ? (inputs[m[1]] || null) : null; } };
const ctx = {
  document: doc, S: { user: null }, A: { err: '', reg: false }, location: { hash: '', pathname: '/', search: '', origin: 'http://x' },
  history: { state: null, pushState() {}, replaceState() {}, back() {} }, navigator: {},
  window: { addEventListener() {}, scrollTo() {} }, esc: (s) => String(s), svg: () => '<svg></svg>', toast() {},
  schParam: () => ctx._sp || '', schSimpan() {}, schTerap() {}, render() {},
  LOGO_DF: 'df.png', LOGO_MEDINA: 'md.png',
  SCH_URUT: ['DF', 'MEDINA'], SCH_LIST: { DF: { nama: 'SMKS Darul Fatwa', alamat: 'Jatinangor', npsn: '1', program: 'TSM', logo: 'a' }, MEDINA: { nama: 'SMKS Medina Bandung', alamat: 'Bandung', npsn: '2', program: 'TSM', logo: 'b' } },
  viewLogin: () => '<div class="auth">login</div>'
};
ctx.window.document = doc; vm.createContext(ctx);
vm.runInContext(js, ctx);
let h = ctx.viewLogin();
ok(h.includes('<main>') && h.includes('kamus-otomotif.html') && h.includes('<details '), 'beranda semantik: main, tautan panduan, FAQ');
ok(/class="pb( pb-pribadi)?"/.test(h) && (h.match(/<form/g) || []).length <= 1 && !h.includes('name="nama"'), 'awal: beranda publik hanya memuat form masuk (tanpa formulir daftar)');
ok(['kalk', 'siap', 'gejala', 'kamus'].every((t) => h.includes('data-v="' + t + '"')), 'empat alat bantu tampil');
ok(h.includes('data-pb="masuk"') && !h.includes('google.com/maps') && !h.includes('Anak sekolah') && !h.includes('class="pb-sk"'), 'beranda pribadi: tombol Masuk ada; bagian "Anak sekolah?" dan kartu sekolah dihapus');
ok(h.includes('assets/kang-nono.jpg') && fs.existsSync(root + '/assets/kang-nono.jpg'), 'profil Kang Nono: foto figur tampil dan berkasnya ada');
ok(h.includes('class="pb-qt"') && h.includes('<dl class="pb-fk">') && h.includes('SMKS Darul Fatwa<br>SMKS Medina Bandung') && h.includes('class="pb-fc"'), 'profil Kang Nono: kutipan, daftar fakta rapi, sekolah per baris, chip fokus');
ok((h.match(/<details class="pb-fq" name="pb-faq">/g) || []).length === 8 && h.includes('class="pb-pl"'), 'lipatan FAQ: 8 butir, satu terbuka sekaligus, tanda plus berputar');
ok(h.includes('Darul Fatwa') && h.includes('Medina') && !h.includes('Tips rawat') === false, 'tanpa link sekolah: dua sekolah tampil, ada tips');
ok(!h.includes('Untuk warga sekolah') && !h.includes('Lampu indikator'), 'bagian lama sudah diganti');
ok(!/<section class="pb-hero"[^>]*>(?:(?!<\/section>)[^])*<img/.test(h), 'kartu utama (dua sekolah): tidak ada <img> logo');
ok(h.includes('class="pb-pts"') && h.includes('Tanpa login') && h.includes('data-pb="pasang"'), 'chip keunggulan dan tombol Pasang tampil');
ok(!fs.readdirSync(root).filter((f) => /^(kalkulator|cek-gejala|siap|kamus|tips).*\.html$/.test(f)).some((f) => /<header>[^]*?<img/.test(r(f).split('</header>')[0] + '</header>')), 'header halaman panduan statis tanpa logo');
/* tombol login dikurangi: satu tombol besar di kartu utama + satu tombol kecil di bilah atas (hanya tampak setelah kartu utama tergulir) */
{ const n = (h.match(/data-pb="masuk"/g) || []).length;
  ok(n === 1, 'beranda pribadi (tanpa ?s=): satu tombol Masuk di bilah atas yang selalu tampak (ada ' + n + ')');
  ok(!h.includes('Masuk warga sekolah') && !h.includes('masuksek'), 'tombol Masuk di kartu sekolah dihapus');
  ok((h.match(/class="pb-w"|pb-w"/g) || []).length === 1, 'hanya satu tombol Masuk besar');
  ok(/class="pb-top"[^>]*id="pb-top"|id="pb-top"/.test(h) && css.includes('.pb-top.on') && js.includes("getBoundingClientRect().bottom<0"), 'bilah atas muncul setelah kartu utama tergulir');
  ok(!h.includes('pb-fab') && !css.includes('pb-fab'), 'tombol melayang lama sudah dibuang');
  ok(h.includes('data-pb="alat"') && h.includes('class="pb-tips"') && h.includes('class="pb-nav"'), 'tautan ke alat, tips geser, dan daftar panduan ada');
  ok(h.includes('pb-pribadi') && h.includes('Injeksi, listrik, dan fitur pintar: otaknya motor zaman now.') && h.includes('Kang Nono, orang di balik Pakar1501') && !h.includes('class="pb-stat"'), 'tanpa ?s=: profil Kang Nono dan judul tema utama tampil, statistik sekolah tidak');
  ok((h.match(/class="pb-tk"/g) || []).length === 16 && h.indexOf('id="teknologi"') < h.indexOf('id="alat"') && ['injeksi', 'listrik', 'keselamatan', 'pintar'].every((c) => h.includes('data-v="' + c + '"')), 'bagian teknologi: 16 topik, filter kategori, tampil di atas alat bantu');
  ok(h.indexOf('data-pb="pasang"') > h.indexOf('</main>'), 'tombol Pasang di HP pindah ke kaki halaman'); }
/* tautan sekolah (?s=): tema, nama, dan kartu utama sekolah tetap; profil pribadi tidak tampil */
{ ctx._sp = 'MEDINA'; const hs = ctx.viewLogin(); ctx._sp = '';
  ok(!hs.includes('pb-pribadi') && hs.includes('KBM Praktik TBSM') && hs.includes('Masuk aplikasi sekolah') && hs.includes('class="pb-stat"'), '?s=: tampilan sekolah tetap (nama KBM Praktik TBSM, kartu utama, statistik)');
  ok(!hs.includes('Kang Nono, orang di balik Pakar1501') && (hs.match(/data-pb="masuk"/g) || []).length === 2, '?s=: tanpa profil pribadi, dua tombol Masuk seperti semula');
  ok(hs.includes('id="teknologi"') && (hs.match(/class="pb-tk"/g) || []).length === 16, '?s=: bagian teknologi ikut tampil'); }
ctx._sp = 'MEDINA'; h = ctx.viewLogin();
ok(!/<section class="pb-hero"[^>]*>(?:(?!<\/section>)[^])*<img/.test(h), 'kartu utama (satu sekolah): tidak ada <img> logo');
ok(h.includes('<b>SMKS Medina Bandung</b>') && !h.includes('<b>SMKS Darul Fatwa</b>'), 'link ?s=medina: hanya kartu Medina tampil');
ok(h.includes('google.com/maps'), 'link ?s=: kartu sekolah dengan tautan peta tetap ada');
ctx._sp = 'DF'; h = ctx.viewLogin();
ok(h.includes('<b>SMKS Darul Fatwa</b>') && !h.includes('<b>SMKS Medina Bandung</b>'), 'link ?s=df: hanya kartu Darul Fatwa tampil');
ctx._sp = '';
ctx.location.hash = '#masuk';
h = ctx.viewLogin();
ok(h.includes('login') && h.includes('data-pb="beranda"'), '#masuk: layar login dengan tombol kembali ke Beranda');
ctx.location.hash = ''; ctx.A.err = 'salah';
ok(ctx.viewLogin().includes('login'), 'galat login tetap di layar login');
/* kalkulator: jalankan hitung() lewat pembungkus kecil di konteks yang sama */
const jalan = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; vm.runInContext(`P.tab='${tab}'`, ctx); };
vm.runInContext(js.replace('(function(){', 'var __pb=(function(){').replace(/\}\)\(\);\s*$/, 'return {P:P,hitung:hitung,bodyKalk:bodyKalk,bodySiap:bodySiap,bodyGejala:bodyGejala,listKamus:listKamus,konvAll:konvAll,isi:isi,tabAwal:tabAwal,KV:KV,TOOLS:TOOLS,PAGES:PAGES,FAQ:FAQ}})();'), ctx);
const T = ctx.__pb;
/* popup masuk (beranda pribadi): tanpa subjudul peran, form ringkas, animasi, galat tampil di dalam popup */
{ ctx.A.err = ''; ctx.location.hash = ''; T.P.lg = 0; T.P.id = '';
  let b = ctx.viewLogin();
  ok(!b.includes('Untuk guru, siswa') && !b.includes('id="pb-login"') && !b.includes('class="pb-mdl'), 'beranda pribadi: tidak ada form login di halaman dan subjudul peran dihapus; popup tertutup di awal');
  T.P.lg = 1; b = ctx.viewLogin();
  ok(b.includes('class="pb-mdl') && b.includes('id="pb-login"') && b.includes('data-form="login"') && b.includes('role="dialog"') && b.includes('aria-modal="true"') && !b.includes('Untuk guru, siswa') && !b.includes('penguji eksternal'), 'popup masuk terbuka: dialog dengan form login, tanpa subjudul peran');
  ok((b.slice(b.indexOf('class="pb-mdl')).match(/<input /g) || []).length === 2 && b.includes('name="id"') && b.includes('name="pw"') && b.includes('type="password"'), 'popup masuk ringkas: hanya kolom email dan kata sandi');
  ok(T.P.lg === 2 && !ctx.viewLogin().includes('class="pb-lgw pb-pribadi"'), 'render ulang popup: tidak beranimasi masuk lagi (class still)');
  ctx.A.err = 'Email atau kata sandi salah'; T.P.bf = 1; /* bf: penanda form beranda dikirim, seperti saat submit sungguhan */
  b = ctx.viewLogin(); ok(b.includes('pb-mdl shake') && b.includes('role="alert"') && b.includes('Email atau kata sandi salah'), 'galat login tampil di dalam popup dengan animasi getar');
  ctx.A.err = ''; T.P.lg = 0; T.P.bf = 0;
  ok(css.includes('.pb-lgw') && css.includes('@keyframes pbpop') && css.includes('@keyframes pbshake') && css.includes('.pb-lgw.out') && !css.includes('.pb-pribadi .pb-lg'), 'css popup: animasi buka, tutup, getar; gaya form lama dibuang');
  ok(js.includes("data-pb=\"lgx\"") && js.includes('function bukaLg') && js.includes('function tutupLg') && /Escape'&&P\.lg/.test(js), 'popup ditutup lewat tombol X dan Esc (ketuk latar tidak menutup); posisi mengikuti area di atas keyboard'); }
const hit = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; T.P.tab = tab; T.hitung(); return els['pb-out'].innerHTML; };
ok(/124,9 cc/.test(hit('cc', { b: '52,4', s: '57,9', n: '1' })), 'cc: bore 52,4 x stroke 57,9 = 124,9 cc');
ok(/10,38 : 1/.test(hit('kr', { vs: '124,8', vc: '13,3' })), 'rasio kompresi (124,8+13,3)/13,3 = 10,38 : 1');
ok(/45 km\/liter/.test(hit('bbm', { km: '180', l: '4', hg: '13000' })) && /Rp 289/.test(els['pb-out'].innerHTML), 'BBM: 45 km/liter, biaya per km');
const sv = hit('sv', { now: '15200', last: '12000' });
ok(/Lewat 200 km/.test(sv) && /Sisa 8\.800 km/.test(sv), 'servis: oli mesin lewat 200 km, busi sisa 8.800 km');
ok(hit('cc', { b: '', s: '' }).includes('Isi data'), 'input kosong: pesan awal, tanpa NaN');
ok(T.listKamus('cvt').includes('CVT') && T.listKamus('zzzz').includes('tidak ditemukan'), 'kamus: cari dan tidak ditemukan');
ok(T.bodySiap().includes('checkbox') && T.bodyGejala().includes('checkbox'), 'daftar periksa dan gejala dirender');
/* SEO: halaman statis hasil tools/bangun-seo.mjs */
const idxJ = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(idx)[1]);
ok(idxJ['@graph'].some((x) => x['@type'] === 'WebSite') && idxJ['@graph'].some((x) => x['@type'] === 'CollectionPage'), 'JSON-LD beranda: WebSite dan CollectionPage');
const smap = r('sitemap.xml'), judulSemua = [];
for (const f of ['teknologi-motor.html', 'kalkulator-motor.html', 'cek-gejala-motor.html', 'siap-berkendara.html', 'kamus-otomotif.html', 'cek-aki-motor.html', 'rasio-gir-motor.html', 'torsi-tenaga-motor.html', 'konversi-satuan-motor.html', 'tips-rawat-motor.html']) {
  const p = r(f), t = /<title>(.*?)<\/title>/.exec(p)[1], d = /name="description" content="(.*?)"/.exec(p)[1];
  ok(p.includes('<link rel="canonical" href="https://karyono51.github.io/praktik-tbsm/' + f + '">'), f + ': canonical');
  ok((p.match(/<h1>/g) || []).length === 1, f + ': satu h1');
  const tt = t.replace(/&amp;/g, '&');
  ok(tt.length <= 60 && d.length >= 110 && d.length <= 160, f + ': judul <= 60 dan deskripsi 110 sampai 160 huruf (' + tt.length + '/' + d.length + ')');
  ok(/<meta property="og:image" content="https:\/\/karyono51\.github\.io\/praktik-tbsm\/assets\/og-pakar1501\.jpg">/.test(p) && p.includes('og:image:width" content="1200"') && p.includes('og:image:height" content="630"') && p.includes('og:image:alt'), f + ': og:image 1200x630 dengan teks alternatif');
  ok(p.includes('twitter:card" content="summary_large_image"') && p.includes('twitter:image"') && p.includes('twitter:title') && p.includes('twitter:description'), f + ': kartu Twitter besar lengkap');
  ok(p.includes('hreflang="id"') && p.includes('hreflang="x-default"') && /max-snippet:-1/.test(p), f + ': hreflang dan robots max-snippet');
  { const ids = [...p.matchAll(/<h2 id="([^"]+)"/g)].map((x) => x[1]), tocs = [...p.matchAll(/<nav class="toc"[\s\S]*?<\/nav>/g)];
    ok(new Set(ids).size === ids.length && (!tocs.length || [...tocs[0][0].matchAll(/href="#([^"]+)"/g)].every((x) => ids.includes(x[1]))), f + ': id h2 unik dan tiap tautan daftar isi punya tujuan'); }
  ok(/<time datetime="2026-12-04">4 Desember 2026<\/time>/.test(p) && /Kang Nono/.test(p), f + ': penulis dan tanggal pembaruan tampil');
  { const j = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(p)[1])['@graph'], fq = j.find((x) => x['@type'] === 'FAQPage');
    ok(j.some((x) => x['@type'] === 'Person') && j.some((x) => x['@type'] === 'BreadcrumbList') && j[0].image && j[0].author, f + ': JSON-LD memuat penulis, breadcrumb, dan gambar');
    ok(!fq || fq.mainEntity.every((q) => p.includes('<h3>' + q.name.replace(/&/g, '&amp;') + '</h3>')), f + ': tiap pertanyaan FAQPage tampil di halaman'); }
  try { JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(p)[1]); ok(true, ''); } catch (x) { ok(false, f + ': JSON-LD tidak valid'); }
  ok(smap.includes('/praktik-tbsm/' + f) && sw.includes("'" + f + "'") && idx.includes(f), f + ': ada di sitemap, service worker, dan index');
  judulSemua.push(t);
}
ok(new Set(judulSemua).size === judulSemua.length, 'judul halaman unik');
ok(r('kalkulator-motor.html').includes('124,9 cc') && r('kalkulator-motor.html').includes('10,38 : 1'), 'contoh hitung di halaman kalkulator sama dengan alat');
{ const a = r('cek-aki-motor.html'), g = r('rasio-gir-motor.html'), q = r('torsi-tenaga-motor.html'), k = r('konversi-satuan-motor.html');
  ok(a.includes('13,5 sampai 15 V') && a.includes('kamus-otomotif.html#kiprok') && a.includes('#alat-aki'), 'halaman aki: batas tegangan, tautan ke kamus, tombol ke alat');
  ok(g.includes('57,9 km/jam') && g.includes('8.292 rpm') && g.includes('1,809 m') && g.includes('#alat-gear'), 'halaman gir: contoh hitung sama dengan alat');
  ok(q.includes('8,5 PS') && q.includes('6,28 kW') && q.includes('#alat-daya'), 'halaman tenaga: contoh hitung sama dengan alat');
  ok(k.includes('1,0197 kgf·m') && k.includes('206,8427') && k.includes('#alat-konv'), 'halaman konversi: angka dari tabel KV yang sama dengan alat');
  const idj = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(idx)[1])['@graph'].find((x) => x['@type'] === 'CollectionPage').mainEntity.itemListElement;
  ok(idj.length === T.PAGES.length && idj.length === 10 && idj.every((x, i) => x.position === i + 1 && x.url.endsWith(T.PAGES[i][0])), 'ItemList beranda: 10 panduan sama dengan PAGES, posisi berurutan');
  ok(!/Lewat 200|NaN|undefined/.test(a + g + q + k), 'halaman baru tanpa NaN atau undefined');
  ok((smap.match(/<loc>/g) || []).length === 12 && (smap.match(/<lastmod>2026-12-04<\/lastmod>/g) || []).length === 12 && !smap.includes('404.html'), 'sitemap: 12 alamat (beranda, tentang, 10 panduan), tanggal sama, tanpa 404'); }
{ /* beranda, tentang, 404 */
  const hd = (x) => x.split('</head>')[0];
  const tI = /<title>(.*?)<\/title>/.exec(idx)[1].replace(/&amp;/g, '&'), dI = /name="description" content="(.*?)"/.exec(idx)[1];
  ok(tI.length <= 60 && dI.length >= 110 && dI.length <= 160, 'beranda: judul <= 60 dan deskripsi 110 sampai 160 huruf (' + tI.length + '/' + dI.length + ')');
  ok(hd(idx).includes('og:image" content="https://karyono51.github.io/praktik-tbsm/assets/og-pakar1501.jpg"') && hd(idx).includes('summary_large_image') && hd(idx).includes('twitter:image"') && hd(idx).includes('og:image:alt') && hd(idx).includes('hreflang="x-default"'), 'beranda: gambar pratinjau besar, Twitter, hreflang');
  const gi = idxJ['@graph'], fqI = gi.find((x) => x['@type'] === 'FAQPage');
  ok(gi.some((x) => x['@type'] === 'Person') && gi.some((x) => x['@type'] === 'WebPage') && fqI && fqI.mainEntity.length === T.FAQ.length, 'beranda: JSON-LD memuat Person, WebPage, dan FAQPage dari FAQ');
  ok(!fs.readFileSync(root + '/assets/og-pakar1501.jpg').slice(0, 2).equals(Buffer.from([0x89, 0x50])) && fs.statSync(root + '/assets/og-pakar1501.jpg').size < 300000, 'gambar pratinjau JPEG, di bawah 300 KB');
  const ns = /<noscript><main[\s\S]*?<\/noscript>/.exec(idx)[0];
  ok(T.PAGES.every((x) => ns.includes('href="' + x[0] + '"')) && ns.includes('tentang.html'), 'noscript beranda menaut ke semua panduan dan tentang');
  const tg = r('tentang.html'), e404 = r('404.html');
  ok(T.PAGES.every((x) => tg.includes('href="' + x[0] + '"')) && tg.includes('NPSN 20253021') && tg.includes('NPSN 20219163') && hd(tg).includes('canonical') && /"AboutPage"/.test(tg) && tg.includes('summary_large_image'), 'tentang: semua panduan tertaut, NPSN, AboutPage, kartu pratinjau');
  ok(e404.includes('noindex,follow') && !e404.includes('canonical') && !/href="(?!https?:|#)[^"]*"/.test(e404.replace(/<style>[\s\S]*?<\/style>/, '')) && T.PAGES.every((x) => e404.includes('https://karyono51.github.io/praktik-tbsm/' + x[0])), '404: noindex, semua tautan absolut, memuat daftar panduan'); }
/* alat baru: aki, gir, tenaga, konversi, pencarian */
ctx.A.err = ''; ctx.location.hash = '';
ok(T.TOOLS.length === 8 && T.TOOLS.every((x) => x.length === 4), 'delapan alat, tiap alat punya kata kunci pencarian');
ok(['aki', 'gear', 'daya', 'konv'].every((x) => h.includes('data-v="' + x + '"') || ctx.viewLogin().includes('data-v="' + x + '"')), 'beranda menampilkan alat aki, gir, tenaga, konversi');
{ const b = ctx.viewLogin(); ok(b.includes('id="pb-cari"') && b.includes('data-cari="') && b.includes('data-pb="gj"') && b.includes('id="pb-top"') && b.includes('id="alat"') && b.includes('data-pb="saran"'), 'pencarian cepat, saran kata, pintasan gejala, bilah atas, dan jangkar alat tampil'); }
const aki = hit('aki', { vo: '12,3', vn: '14,2', vst: '8,7' });
ok(/Lemah, isi ulang/.test(aki) && /Pengisian normal/.test(aki) && /Jatuh, aki lemah/.test(aki), 'aki: 12,3 V lemah, 14,2 V normal, 8,7 V saat starter jatuh');
ok(/Terlalu tinggi/.test(hit('aki', { vn: '15,6' })) && /Tidak mengisi/.test(hit('aki', { vn: '12,2' })) && /Penuh/.test(hit('aki', { vo: '12,7' })), 'aki: batas kiprok dan aki penuh');
ok(hit('aki', {}).includes('Isi data'), 'aki: kosong tidak menampilkan NaN');
const gr = hit('gear', { gd: '14', gb: '42', lb: '80', pr: '90', vg: '17', rt: '5', rpm: '8000' });
ok(/3 : 1/.test(gr) && /1,809 m/.test(gr) && /Kecepatan pada 8\.000 rpm/.test(gr) && /57,9 km\/jam/.test(gr), 'gir 14/42, ban 80/90-17, rasio transmisi 5, 8000 rpm: 3 : 1, 1,809 m, 57,9 km/jam');
ok(/8\.292 rpm/.test(gr), 'gir: putaran mesin pada 60 km/jam');
ok(/3 : 1/.test(hit('gear', { gd: '14', gb: '42' })) && !/NaN/.test(els['pb-out'].innerHTML), 'gir: tanpa data ban hanya menampilkan rasio akhir');
ok(/8,5 PS/.test(hit('tq', { tq: '10', rpm: '6000' })) && /6,28 kW/.test(els['pb-out'].innerHTML) && /8,4 HP/.test(els['pb-out'].innerHTML), 'torsi 10 Nm di 6000 rpm: 8,5 PS, 6,28 kW, 8,4 HP');
ok(/10,0 Nm/.test(hit('pw', { ps: '8,5', rpm: '6000' })) || /9,9 Nm/.test(els['pb-out'].innerHTML), 'tenaga 8,5 PS di 6000 rpm: sekitar 10 Nm');
ok(T.konvAll(0, 0, '10')[1] === '1,0197' && T.konvAll(1, 1, '30')[0] === '206,8427' && T.konvAll(2, 2, '17')[0] === '431,8', 'konversi: 10 Nm = 1,0197 kgf·m, 30 psi = 206,8427 kPa, 17 inci = 431,8 mm');
ok(T.konvAll(0, 0, 'abc').every((x) => x === ''), 'konversi: input bukan angka dikosongkan');
ok(T.tabAwal('daya') === 'tq' && T.tabAwal('aki') === 'aki' && T.tabAwal('kalk') === 'cc', 'tab awal tiap alat benar');
ok(['aki', 'gear', 'daya', 'konv'].every((x) => { T.P.tool = x; T.P.tab = T.tabAwal(x); return T.isi().length > 200; }), 'isi lembar tiap alat baru terbentuk');
ok(/kaki|pointerdown/.test(js) && js.includes('scroll') && !/localStorage/.test(js), 'geser tutup lembar dan tombol melayang ada, tanpa penyimpanan');
console.log(`publik dan SEO: ${lulus} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);