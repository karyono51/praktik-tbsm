/* Uji sinkron Modul Ajar: klien (js/modul-ajar.js) <-> fungsi (functions/akun-admin/src/modul-ajar.js) dengan Postgres tiruan.
   node tools/uji-modul-ajar-sinkron.mjs
   Catatan: Postgres tiruan hanya mengenali bentuk SQL yang dipakai modul-ajar.js; kebenaran SQL asli dibuktikan di Neon setelah deploy. */
import fs from 'node:fs'; import vm from 'node:vm';
import { maHandle, maPasang, MA_AKSI } from '../functions/akun-admin/src/modul-ajar.js';
let pass = 0, fail = 0;
const T = (n, c, i) => { if (c) pass++; else { fail++; console.log('  GAGAL ' + n + ' ' + JSON.stringify(i)); } };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

/* ---------- Postgres tiruan ---------- */
const rows = new Map(); let tick = 0, sqlCalls = 0, down = false;
maPasang(async (text, p) => {
  sqlCalls++; if (down) throw new Error('koneksi putus');
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.startsWith('CREATE')) return { rows: [] };
  if (t.startsWith('SELECT kode, updated_at')) return { rows: [...rows.values()].filter(r => r.owner === p[0]).sort((a, b) => a.kode.localeCompare(b.kode)).map(r => ({ kode: r.kode, updated_at: r.updated_at })) };
  if (t.startsWith('SELECT data, updated_at')) { const r = rows.get(p[0]); return { rows: r ? [{ data: r.data, updated_at: r.updated_at }] : [] }; }
  if (t.startsWith('SELECT updated_at')) { const r = rows.get(p[0]); return { rows: r ? [{ updated_at: r.updated_at }] : [] }; }
  if (t.startsWith('DELETE FROM modul_ajar')) { rows.delete(p[0]); return { rows: [] }; }
  if (t.startsWith('INSERT INTO modul_ajar')) { const u = new Date(1800000000000 + (++tick) * 1000); rows.set(p[0], { id: p[0], owner: p[1], kode: p[2], nama: p[3], sekolah: p[4], data: JSON.parse(p[5]), updated_at: u }); return { rows: [{ updated_at: u }] }; }
  throw new Error('SQL tidak dikenal: ' + t.slice(0, 60));
});
const panggil = async (body, uid, labels) => {
  let out = null, st = 200;
  await maHandle({ res: { json: (o, s) => { out = o; st = s || 200; return o; } }, error() {}, body, callerId: uid, caller: { labels: labels || ['guru'] } });
  return { o: out, st };
};

/* ---------- Sisi server ---------- */
const E0 = { penyusun: 'Pak Nono', tujuan: ['a'] };
T('aksi dikenal', ['maSimpan', 'maBaca', 'maDaftar', 'maHapus'].every(a => MA_AKSI.has(a)), [...MA_AKSI]);
let r = await panggil({ action: 'maDaftar' }, 'u1', ['siswa']);
T('siswa ditolak 403', r.st === 403, r);
r = await panggil({ action: 'maSimpan', kode: 'lkpd-x', e: E0 }, 'u1');
T('kode tidak valid 400', r.st === 400, r);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-DDO-BIS-01', e: [1] }, 'u1');
T('isi bukan objek 400', r.st === 400, r);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-DDO-BIS-01', e: { x: 'a'.repeat(130000) } }, 'u1');
T('terlalu besar 413', r.st === 413, r.st);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-DDO-BIS-01', e: E0, dasar: 0 }, 'u1');
T('simpan pertama (dasar 0) ok', r.o.ok && r.o.updatedAt > 0, r);
const v1 = r.o.updatedAt;
r = await panggil({ action: 'maBaca', kode: 'LKPD-DDO-BIS-01' }, 'u1');
T('baca kembali sama', r.o.ada && r.o.e.penyusun === 'Pak Nono' && r.o.updatedAt === v1, r);
r = await panggil({ action: 'maBaca', kode: 'LKPD-DDO-BIS-01' }, 'u2', ['admin']);
T('milik pengguna lain tidak terbaca', r.o.ok && r.o.ada === false, r);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-DDO-BIS-01', e: { penyusun: 'B' }, dasar: 0 }, 'u1');
T('dasar usang -> 409 konflik', r.st === 409 && r.o.kode === 'konflik' && r.o.updatedAt === v1, r);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-DDO-BIS-01', e: { penyusun: 'B' }, dasar: 0, paksa: true }, 'u1');
T('paksa menimpa', r.o.ok && r.o.updatedAt > v1, r);
r = await panggil({ action: 'maSimpan', kode: 'LKPD-TSM-ENG-01', e: E0 }, 'u1');
T('tanpa dasar tetap bisa simpan', r.o.ok, r);
r = await panggil({ action: 'maDaftar' }, 'u1');
T('daftar milik sendiri 2', r.o.items.length === 2 && r.o.items[0].kode === 'LKPD-DDO-BIS-01', r);
r = await panggil({ action: 'maDaftar' }, 'u2');
T('daftar pengguna lain kosong', r.o.items.length === 0, r);
r = await panggil({ action: 'maHapus', kode: 'LKPD-TSM-ENG-01' }, 'u1');
r = await panggil({ action: 'maDaftar' }, 'u1');
T('hapus', r.o.items.length === 1, r);
down = true; r = await panggil({ action: 'maDaftar' }, 'u1'); down = false;
T('galat SQL -> 500 bersih', r.st === 500 && /Gagal di server/.test(r.o.error), r);

/* ---------- Klien ---------- */
function klien(uid, opt = {}) {
  const store = opt.store || {};
  const ctx = { console, Math, JSON, Object, Array, Number, String, Date, Promise, setTimeout, clearTimeout,
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    S: { user: { id: uid } }, navigator: { onLine: true }, document: { addEventListener() {}, getElementById: () => null },
    confirm: () => (opt.pakaiServer ?? false), toast() {}, schNama: () => 'SMKS Medina' };
  ctx.window = ctx;
  ctx.cbtFn = async (body) => { if (opt.offline && ctx.navigator.onLine === false) throw new Error('offline'); const x = await panggil(body, uid); if (!x.o.ok) { const e = new Error(x.o.error); e.code = x.st; throw e; } return x.o; };
  vm.createContext(ctx);
  vm.runInContext(baca('js/akademik-data.js'), ctx); vm.runInContext(baca('js/modul-ajar.js'), ctx);
  return { ctx, store, MA: ctx.window.MA };
}
const K = 'LKPD-DDO-BIS-01';
rows.clear();
const A = klien('guru1'), B = klien('guru1');   /* dua perangkat, guru yang sama */
const defA = A.MA.defEdit(A.MA.cari(K));
const eA = Object.assign({}, defA, { penyusun: 'Perangkat A', kesiapan: 'siap' });
A.MA.tulis({ [K]: { e: eA, t: 1, s: 0, d: 1 } });
await A.MA.dorong(K);
let la = A.MA.baca()[K];
T('A: terkirim, tidak kotor, versi server tercatat', la.d === 0 && la.s > 0 && rows.get('guru1:' + K).data.penyusun === 'Perangkat A', la);
T('A: status Tersinkron', A.MA.statusNow().t === 'Tersinkron', A.MA.statusNow());
await B.MA.tarik(K);
let lb = B.MA.baca()[K];
T('B: mengambil dari server', lb && lb.e.penyusun === 'Perangkat A' && lb.e.kesiapan === 'siap' && lb.d === 0 && lb.s === la.s, lb);
/* B mengubah dan mengirim; A kemudian mengubah dari dasar lama: konflik, A memilih timpa */
lb.e.penyusun = 'Perangkat B'; lb.d = 1; B.MA.tulis({ [K]: lb }); await B.MA.dorong(K);
la = A.MA.baca()[K]; la.e.penyusun = 'A lagi'; la.d = 1; A.MA.tulis({ [K]: la });
await A.MA.dorong(K);
T('A timpa server (pilih Batal)', rows.get('guru1:' + K).data.penyusun === 'A lagi' && A.MA.baca()[K].d === 0, rows.get('guru1:' + K).data);
/* sekarang B kotor dengan dasar lama; B memilih pakai server */
const B2 = klien('guru1', { pakaiServer: true, store: B.store });
const lb2 = B2.MA.baca()[K]; lb2.e.penyusun = 'B edit offline'; lb2.d = 1; B2.MA.tulis({ [K]: lb2 });
await B2.MA.dorong(K);
const lb3 = B2.MA.baca()[K];
T('B pakai server: isian B diganti versi server', lb3.e.penyusun === 'A lagi' && lb3.d === 0 && lb3.s === rows.get('guru1:' + K).updated_at.getTime(), lb3);
/* perangkat baru memakai data yang sudah ada tanpa penanda s/d (data dari versi sebelumnya) -> konflik, bukan menimpa diam-diam */
const C = klien('guru1', { pakaiServer: false });
C.MA.tulis({ [K]: { e: Object.assign({}, defA, { penyusun: 'Data lama lokal' }), t: 1 } });
await C.MA.tarik(K);
T('data lama tanpa penanda tidak ditimpa diam-diam', rows.get('guru1:' + K).data.penyusun === 'Data lama lokal', rows.get('guru1:' + K).data.penyusun);
/* server belum punya, lokal ada -> unggah pertama */
rows.clear();
const D = klien('guru1'); D.MA.tulis({ [K]: { e: defA, t: 1, s: 0, d: 0 } });
await D.MA.tarik(K);
T('lokal ada, server kosong: diunggah', rows.has('guru1:' + K) && D.MA.baca()[K].d === 0, null);
/* offline */
const F = klien('guru1'); F.ctx.navigator.onLine = false; F.MA.tulis({ [K]: { e: defA, t: 1, s: 0, d: 1 } });
const before = sqlCalls; await F.MA.dorong(K);
T('offline: tetap kotor, tanpa panggilan server', F.MA.baca()[K].d === 1 && sqlCalls === before && F.MA.statusNow().t === 'Hanya di perangkat ini', F.MA.statusNow());
/* Neon belum diatur -> 503 -> pesan, data lokal aman */
maPasang(null); const envLama = process.env.NEON_URL; delete process.env.NEON_URL;
const G = klien('guru1'); G.MA.tulis({ [K]: { e: defA, t: 1, s: 0, d: 1 } }); await G.MA.dorong(K);
T('tanpa Neon: 503 dan tetap tersimpan lokal', G.MA.baca()[K].d === 1 && /Neon belum diatur/.test(G.MA.statusNow().t), G.MA.statusNow());
if (envLama) process.env.NEON_URL = envLama;

/* ---------- Impor dan sanitasi ---------- */
const H = klien('guru1'), M = H.MA, x0 = M.cari(K), d0 = M.defEdit(x0);
const bad = JSON.parse('{"format":"tbsm-modul-ajar","v":1,"items":{"__proto__":{"e":{"penyusun":"x"}},"LKPD-NGAWUR-99":{"e":{}},"' + K + '":{"e":{"penyusun":123,"tujuan":"bukan larik","dim":["nalar","hacker","nalar"],"per":[{"awal":"x"}],"as":{"awal":"A baru","proses":{"x":1}},"kesiapan":"<b>ok</b>"}}}}');
const ri = M.impor(JSON.stringify(bad));
T('impor: satu diterima, dua dilewati', ri.n === 1 && ri.lewat.length === 2 && ri.kunci[0] === K, ri);
const eh = H.MA.baca()[K].e;
T('impor: jenis salah diganti bawaan', eh.penyusun === d0.penyusun && eh.tujuan.length === d0.tujuan.length, eh.penyusun);
T('impor: dimensi disaring dan unik', JSON.stringify(eh.dim) === '["nalar"]', eh.dim);
T('impor: pertemuan beda panjang -> bawaan', eh.per.length === d0.per.length && eh.per[0].awal === d0.per[0].awal, eh.per.length);
T('impor: asesmen sebagian dipakai', eh.as.awal === 'A baru' && eh.as.proses === d0.as.proses, eh.as);
T('impor: ditandai kotor untuk dikirim', H.MA.baca()[K].d === 1, null);
T('impor: berkas salah ditolak', M.impor('{"a":1}').err && M.impor('bukan json').err, null);
const ex = M.paket(H.MA.baca(), [K]);
T('ekspor memuat format dan modul', ex.format === 'tbsm-modul-ajar' && ex.items[K].e.as.awal === 'A baru', Object.keys(ex.items));
const ri2 = klien('guru1').MA.impor(JSON.stringify(ex));
T('ekspor lalu impor bolak-balik', ri2.n === 1, ri2);
console.log(`\n${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
