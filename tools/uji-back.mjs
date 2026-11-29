/* Uji tombol Kembali terpusat (js/back.js + js/breadcrumb.js): node tools/uji-back.mjs
   Memeriksa tabel langkah (tujuan, urutan, layar formulir), baris Kembali di bawah breadcrumb, tidak ada tombol Kembali ganda,
   dan setiap aksi yang dipanggil bkKlik() masih punya penangannya di halaman. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let gagal = 0;
const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };

/* ---------- dunia tiruan minimal ---------- */
const klik = [], renders = { n: 0 }, listeners = {};
const el = () => ({ attrs: {}, hidden: false, parentNode: null, setAttribute(k, v) { this.attrs[k] = v; }, click() { klik.push(Object.assign({}, this.attrs)); } });
const app = { appendChild(e) { e.parentNode = app; }, removeChild(e) { e.parentNode = null; }, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {}, };
const ctx = {
  S: { user: { id: 'u' }, tab: 'beranda', kelas: 'X' }, V: { mode: 'list' },
  LK: { open: false, detail: null, editor: null, preview: false, tab: 'materi' },
  MENU_ITEM: { banksoal: ['bank-soal', 'Bank soal'], absensi: ['absensi', 'Absensi'] },
  render() { renders.n++; }, toast() {}, uiOk: () => true, leaveExam: () => true, isStaff: () => true,
  history: { state: { tbsm: 'base' }, replaceState() {}, pushState() {} },
  document: { querySelector: () => null, getElementById: () => app, createElement: el, body: app,
    addEventListener(t, f) { listeners[t] = f; }, querySelectorAll: () => [] },
};
ctx.window = ctx; ctx.window.scrollTo = () => {}; ctx.window.addEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(baca('js/back.js'), ctx);
const reset = () => {
  Object.assign(ctx.S, { tab: 'beranda', user: { id: 'u' } }); ctx.V.mode = 'list';
  Object.assign(ctx.LK, { open: false, detail: null, editor: null, preview: false, tab: 'materi' });
  for (const k of ['BS', 'LKS', 'LKA', 'OB', 'OU', 'AB', 'ALM', 'KP', 'UKS', 'UR', 'OBE', 'PK']) delete ctx[k];
  klik.length = 0; renders.n = 0;
};
const lab = () => { const s = ctx.bkLangkah(); return s ? ctx.bkLabel(s) : null; };
const form = () => { const s = ctx.bkLangkah(); return s ? ctx.bkFormulir(s) : null; };

/* ---------- 1. tujuan di tiap tingkat ---------- */
reset(); T('Beranda: tidak ada tombol Kembali', ctx.bkLangkah() === null);
ctx.S.tab = 'rekap'; ctx.MENU_ITEM.rekap = ['rekap-nilai', 'Rekap nilai']; T('halaman utama menu: tujuan Beranda', lab() === 'Beranda' && ctx.bkLangkah().top === true);
reset(); ctx.S.tab = 'lkpd'; ctx.LK.open = true; T('LKPD terbuka: tujuan Daftar LKPD', lab() === 'Daftar LKPD');
ctx.LK.detail = {}; T('detail pengumpulan: tujuan LKPD (naik satu tingkat saja)', lab() === 'LKPD');
ctx.LK.detail = null; ctx.LK.editor = {}; T('editor LKPD: layar formulir, tanpa baris Kembali', form() === true);
reset(); ctx.S.tab = 'banksoal'; ctx.BS = { sub: 'riwayat', form: null, sf: null, run: null }; T('Bank soal sub-halaman: tujuan nama menu', lab() === 'Bank soal');
ctx.BS.form = {}; T('formulir soal: tanpa baris Kembali', form() === true);
ctx.BS.form = null; ctx.BS.sub = 'run'; ctx.BS.run = { mode: 'latihan' }; T('latihan berjalan: tanpa baris Kembali', form() === true);
reset(); ctx.S.tab = 'absensi'; ctx.AB = { tab: 'rekap' }; T('rekap absensi: tujuan Absensi', lab() === 'Absensi');
ctx.AB.tab = 'sesi'; T('absensi utama: tujuan Beranda', lab() === 'Beranda');
reset(); ctx.S.tab = 'kompetensi'; ctx.KP = { key: 'abc' }; T('detail kompetensi: tujuan Rekap kompetensi', lab() === 'Rekap kompetensi');
reset(); ctx.S.tab = 'alumni'; ctx.ALM = { v: 'form' }; T('form alumni: tujuan Daftar alumni', lab() === 'Daftar alumni');
reset(); ctx.S.tab = 'katalog'; ctx.UKS = { id: 'u1', prev: null, ed: null }; T('kelola unit UKK: Daftar UKK', lab() === 'Daftar UKK');
ctx.UKS.prev = 'u1'; T('pratinjau unit: Kelola unit (lebih dulu dari Daftar UKK)', lab() === 'Kelola unit');
ctx.UKS.ed = {}; T('editor unit UKK: tanpa baris Kembali', form() === true);
reset(); ctx.S.tab = 'pkl'; ctx.PK = { mode: 'form' }; T('form PKL: tanpa baris Kembali', form() === true);
reset(); ctx.S.tab = 'observasi'; ctx.OB = { mode: 'view' }; T('detail observasi: tujuan Daftar observasi', lab() === 'Daftar observasi' && form() === false);
reset(); ctx.S.tab = 'lkpd'; ctx.LKS = { id: 'm1' }; T('hub LKPD guru: Daftar LKPD', lab() === 'Daftar LKPD');
reset(); ctx.V.mode = 'exam'; ctx.S.tab = 'katalog'; T('layar penilaian/hasil: tombolnya sendiri, bkLangkah kosong', ctx.bkLangkah() === null);
reset(); ctx.S.user = null; T('belum login: kosong', ctx.bkLangkah() === null);

/* ---------- 2. bkBack menjalankan langkah yang sama ---------- */
reset(); ctx.S.tab = 'lkpd'; ctx.LK.open = true; ctx.bkBack();
T('bkBack di LKPD terbuka menutup LKPD dan render', ctx.LK.open === false && renders.n === 1);
reset(); ctx.S.tab = 'rekap'; ctx.bkBack(); T('bkBack di halaman menu pergi ke Beranda', ctx.S.tab === 'beranda');
reset(); ctx.S.tab = 'absensi'; ctx.AB = { tab: 'rekap' }; ctx.bkBack();
T('bkBack memakai handler lama (abback) lewat bkKlik', klik.length === 1 && klik[0]['data-act'] === 'abback');
reset(); ctx.S.tab = 'katalog'; ctx.UKS = { id: 'u1', prev: 'u1', ed: null }; ctx.bkBack();
T('bkBack UKK: pratinjau dulu (ukm-prev-close)', klik.length === 1 && klik[0]['data-act'] === 'ukm-prev-close');
reset(); ctx.S.tab = 'nilai-akhir-ukk'; ctx.bkBack();
T('bkBack nilai akhir UKK: ke Katalog (menu, katalog)', klik[0] && klik[0]['data-act'] === 'menu' && klik[0]['data-v'] === 'katalog');

/* ---------- 3. nonaktif saat ujian ---------- */
reset(); ctx.isStaff = () => false; ctx.S.tab = 'cbtonline'; ctx.BS = { sub: 'run', run: { mode: 'ujian', done: false } };
T('siswa sedang ujian CBT: bkUjian aktif', ctx.bkUjian() === true || ctx.bkCbtUjian() === true);
ctx.isStaff = () => true;

/* ---------- 4. baris di bawah breadcrumb ---------- */
const crumb = { textContent: 'Pembelajaran', parentNode: { querySelector: () => ({ textContent: 'Absensi' }) }, closest: () => null, set outerHTML(v) { this.hasil = v; } };
const app2 = Object.assign({}, app, { querySelectorAll: () => [], querySelector: () => null, insertAdjacentHTML(p, h) { this.solo = h; } });
const bc = {
  S: ctx.S, V: ctx.V, render() {}, esc: (s) => String(s),
  document: { getElementById: () => app2, querySelectorAll: () => [crumb], addEventListener(t, f) { bc.klik = f; } },
  requestAnimationFrame: (f) => f(),
};
for (const k of ['bkLangkah', 'bkLabel', 'bkFormulir', 'bkUjian', 'bkBack']) bc[k] = ctx[k];
bc.window = bc; vm.createContext(bc);
reset(); ctx.S.tab = 'absensi'; ctx.AB = { tab: 'rekap' }; bc.AB = ctx.AB; Object.assign(ctx, {}); bc.S = ctx.S; bc.V = ctx.V;
vm.runInContext(baca('js/breadcrumb.js'), bc);
const out = crumb.hasil || '';
T('breadcrumb memuat satu tombol Kembali tepat setelah </nav>', /<\/nav><div class="bc-back"[^>]*><button[^>]*data-bc-back="1"/.test(out) && (out.match(/data-bc-back/g) || []).length === 1);
T('tombol Kembali menyebut tujuan (Absensi)', /›?\s*Absensi<\/button>/.test(out) || />\s*Absensi<\/button>/.test(out));
reset(); ctx.S.tab = 'rekap'; bc.S = ctx.S; crumb.hasil = ''; vm.runInContext(baca('js/breadcrumb.js'), bc);
T('halaman utama menu: tombol Kembali ke Beranda ikut tampil', /data-bc-back/.test(crumb.hasil) && />\s*Beranda<\/button>/.test(crumb.hasil));
reset(); ctx.S.tab = 'beranda'; bc.S = ctx.S; crumb.hasil = ''; vm.runInContext(baca('js/breadcrumb.js'), bc);
T('Beranda: tidak ada tombol Kembali', !/data-bc-back/.test(crumb.hasil || ''));
T('klik tombol Kembali memanggil bkBack', (() => { let n = 0; bc.bkBack = () => { n++; }; ctx.S.tab = 'rekap'; bc.klik({ target: { closest: () => ({}) }, preventDefault() {} }); return n === 1; })());

/* ---------- 5. tidak ada tombol Kembali ganda + handler tersedia ---------- */
const semua = fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js')).map((f) => [f, baca('js/' + f)]);
const adaTombol = (act) => semua.some(([f, s]) => f !== 'back.js' && new RegExp('<button[^>]*data-(act|ur)="' + act + '"').test(s));
const diganti = ['lka-close', 'lks-list', 'lkc-list', 'ukm-list', 'ukm-prev-close', 'lk-back', 'ob-back', 'obu-back', 'kp-back', 'abback', 'al-batal'];
for (const a of diganti) T('tidak ada tombol di halaman untuk ' + a + ' (diganti Kembali terpusat)', !adaTombol(a));
T('tidak ada tombol Kembali ke menu Beranda/Katalog bawaan halaman', !semua.some(([f, s]) => /data-bs="home">Kembali<\/button>/.test(s) && f !== 'cbt.js') && (baca('js/cbt.js').match(/data-bs="home">Kembali</g) || []).length === 1);
T('soal sebelumnya berlabel Sebelumnya, bukan Kembali', !/data-bs="prev"[^>]*>(?:'\+IC_L\+')?Kembali</.test(baca('js/banksoal.js') + baca('js/cbt.js')));
const back = baca('js/back.js');
for (const m of back.matchAll(/bkKlik\('(data-[a-z-]+)','([a-z-]+)'/g)) {
  const [, atr, nilai] = m;
  const ok = semua.some(([f, s]) => f !== 'back.js' && (s.includes("a==='" + nilai + "'") || s.includes('a===\'' + nilai + '\'')));
  T('handler untuk ' + atr + '=' + nilai + ' masih ada', ok);
}
const idx = baca('index.html');
T('urutan muat: back.js sebelum breadcrumb.js', idx.indexOf('js/back.js') > 0 && idx.indexOf('js/back.js') < idx.indexOf('js/breadcrumb.js'));
T('tabrakan nama LKS diperbaiki (lkpd-v2-struktur memperluas, bukan menimpa)', /var LKS=Object\.assign\(window\.LKS\|\|\{\}/.test(baca('js/lkpd-v2-struktur.js')));
process.exit(gagal ? 1 : 0);
