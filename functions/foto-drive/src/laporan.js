/* Laporan absen selfie kelas untuk orangtua/wali (laporan.html), TANPA login. Dipanggil dari main.js SEBELUM pemeriksaan login, hanya untuk dua aksi:
     laporan:      {action:'laporan', t:'<token>', minggu:'2026-11-30' (Senin)} -> {ok, rn, minggu, sampai, sumber:'drive'|'appwrite', ortu, hari, exp, siswa:[{n,H,T,I,S,A}], rec:[{i,s,tgl,jam,tipe,tl,lok,f,cat?}]}
                   Mingguan: minggu yang sudah diarsipkan (arsip-absen_selfie_*.json di Drive) dibaca dari Drive TANPA membaca absen dari Appwrite;
                   minggu lain (biasanya minggu berjalan) dibaca dari Appwrite, hanya untuk satu minggu itu.
                   cat (keterangan izin/sakit) hanya untuk link per siswa; link kelas tidak memuatnya. Koordinat GPS tidak pernah dikirim.
     laporan-foto: {action:'laporan-foto', t:'<token>', docId:'<id catatan>'} -> {ok, data:'data:image/jpeg;base64,...'} (hanya catatan siswa dalam cakupan token)
   Akses = token rahasia: ID dokumen pkl_nilai jenis 'tautan' (hanya terbaca guru/admin) yang dibuat guru di lembar "Absen selfie kelas".
   Dokumen itu menentukan cakupan siswa dan masa berlaku; menghapusnya mencabut link. Pengunjung tidak pernah mengirim ID siswa.
   Semua galat token (salah, dicabut, kedaluwarsa, jenis lain) memakai satu pesan agar token tidak bisa ditebak. */

import { rentang, arsipSelfieMinggu } from './arsip.js';

const ID_RE = /^[A-Za-z0-9_-]{10,100}$/;
const TOKEN_RE = /^[a-z0-9]{20,48}$/;
const DOC_RE = /^[A-Za-z0-9_-]{1,36}$/;
const DB = () => '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
const kode = (e) => { const m = /\((\d{3})\)/.exec(String((e && e.message) || '')); return m ? Number(m[1]) : 0; };

/* Cache memori 60 detik per token (hemat pembacaan dokumen link; satu bulan = banyak panggilan dengan token yang sama).
   Hanya hasil yang berlaku disimpan, masa berlaku (exp) tetap diperiksa tiap pemakaian. Akibatnya link yang dicabut bisa
   masih terbaca sampai 60 detik pada instans fungsi yang sama. Maksimal 200 token disimpan. */
const CACHE_TAUTAN = new Map();
const TTL_TAUTAN = 60000;
export function bersihkanCacheTautan() { CACHE_TAUTAN.clear(); }

export async function bacaTautan(token, key, h) {
  const { aw, Fail } = h;
  const mati = () => new Fail('Link tidak berlaku. Mintalah link baru kepada wali kelas.', 404);
  if (!TOKEN_RE.test(String(token || ''))) throw mati();
  const c = CACHE_TAUTAN.get(token);
  if (c && Date.now() - c.t < TTL_TAUTAN) { if (c.v.exp < Date.now()) { CACHE_TAUTAN.delete(token); throw mati(); } return c.v; }
  const v = await bacaTautanDb(token, key, h, mati);
  if (CACHE_TAUTAN.size >= 200) CACHE_TAUTAN.delete(CACHE_TAUTAN.keys().next().value);
  CACHE_TAUTAN.set(token, { t: Date.now(), v });
  return v;
}

async function bacaTautanDb(token, key, h, mati) {
  const { aw } = h;
  let d;
  try { d = await aw(DB() + 'pkl_nilai/documents/' + encodeURIComponent(token), { 'X-Appwrite-Key': key || '' }); }
  catch (e) { if (kode(e) === 404) throw mati(); throw e; }
  let p = {};
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw mati(); }
  if (d.jenis !== 'tautan' || p.aktif === false || !p.exp || p.exp < Date.now() || !Array.isArray(p.ids) || !p.ids.length) throw mati();
  return { rn: String(p.rn || ''), ortu: !!p.sid, ids: p.ids.map((x) => ({ id: String(x.id), nama: String(x.nama || '') })), exp: p.exp };
}

/* Catatan absenkelas siswa dalam cakupan untuk satu minggu (Appwrite). Memakai indeks tanggal bila ada; bila belum dibuat, menyaring di sini. */
async function daftarCatatan(ids, awal, akhir, key, h) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    for (const pakaiTgl of [true, false]) {
      try {
        let cursor = null;
        const part = [];
        for (let hal = 0; hal < 40; hal++) {
          const q = new URLSearchParams();
          q.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'jenis', values: ['absenkelas'] }));
          q.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'sid', values: chunk }));
          if (pakaiTgl) {
            q.append('queries[]', JSON.stringify({ method: 'greaterThanEqual', attribute: 'tanggal', values: [awal] }));
            q.append('queries[]', JSON.stringify({ method: 'lessThanEqual', attribute: 'tanggal', values: [akhir] }));
          }
          q.append('queries[]', JSON.stringify({ method: 'limit', values: [100] }));
          if (cursor) q.append('queries[]', JSON.stringify({ method: 'cursorAfter', values: [cursor] }));
          const r = await h.aw(DB() + 'pkl_catat/documents?' + q.toString(), { 'X-Appwrite-Key': key || '' });
          const docs = r.documents || [];
          part.push(...docs);
          if (docs.length < 100) break;
          cursor = docs[docs.length - 1].$id;
        }
        out.push(...part.filter((d) => { const t = String(d.tanggal || '').slice(0, 10); return t >= awal && t <= akhir; }));
        break;
      } catch (e) {
        if (pakaiTgl && kode(e) === 400) continue; // indeks tanggal belum dibuat: ulang tanpa filter tanggal
        throw e;
      }
    }
  }
  return out;
}

/* Senin (YYYY-MM-DD) dari tanggal mana pun, dan Senin minggu berjalan menurut WIB */
export function seninDari(tgl) {
  const t = Date.parse(String(tgl) + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tgl)) || isNaN(t)) return null;
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}
export const seninIni = () => seninDari(new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));

/* Sama dengan aksRekap di js/absen-selfie.js: satu status per siswa per hari (masuk > izin > sakit), alpa = hari kelas tanpa status. */
export function rekap(ids, recs) {
  const rank = { masuk: 3, izin: 2, sakit: 1 }, st = {}, hari = new Set(), per = {};
  ids.forEach((i) => { per[i] = { H: 0, T: 0, I: 0, S: 0, A: 0 }; });
  recs.forEach((r) => {
    if (!per[r.sid] || !rank[r.tipe]) return;
    const k = r.sid + '|' + r.tanggal, c = st[k];
    if (!c || rank[r.tipe] > rank[c.tipe] || (r.tipe === 'masuk' && c.tipe === 'masuk' && r.telat && !c.telat)) st[k] = { tipe: r.tipe, telat: !!r.telat };
    if (r.tipe === 'masuk') hari.add(r.tanggal);
  });
  Object.keys(st).forEach((k) => {
    const sid = k.split('|')[0], c = st[k], p = per[sid];
    if (c.tipe === 'masuk') { p.H++; if (c.telat) p.T++; } else if (c.tipe === 'izin') p.I++; else p.S++;
  });
  ids.forEach((i) => { let n = 0; hari.forEach((t) => { if (st[i + '|' + t]) n++; }); per[i].A = hari.size - n; });
  return { hari: hari.size, per };
}

export async function laporanOrtu(body, key, h) {
  const tl = await bacaTautan(body.t, key, h);
  const sk = String(body.minggu || '');
  return laporanMinggu(tl, rentang(sk) ? sk : seninIni(), key, h);
}

/* Beberapa minggu sekaligus (untuk laporan bulanan): {action:'bulan', t, minggu:['2026-11-02', ...]} maksimal 6 Senin.
   Hasil tiap minggu sama persis dengan aksi 'laporan'. Minggu yang belum tiba dilewati. Dibaca 3 minggu sekaligus. */
export async function laporanBulan(body, key, h) {
  const tl = await bacaTautan(body.t, key, h);
  const sk = Array.isArray(body.minggu) ? body.minggu : [];
  const ini = seninIni();
  const daftar = [...new Set(sk.map(String))].filter((m) => rentang(m) && m <= ini).sort().slice(0, 6);
  if (!daftar.length) throw new h.Fail('Permintaan tidak valid.', 400);
  const out = new Array(daftar.length);
  let n = 0;
  const kerja = async () => { while (n < daftar.length) { const i = n++; out[i] = await laporanMinggu(tl, daftar[i], key, h); } };
  await Promise.all([kerja(), kerja(), kerja()]);
  return { ok: true, rn: tl.rn, ortu: tl.ortu, exp: tl.exp, minggu: out };
}

async function laporanMinggu(tl, minggu, key, h) {
  const r = rentang(minggu);
  const ids = tl.ids.map((x) => x.id), idx = {}, dalam = new Set(ids);
  ids.forEach((id, n) => { idx[id] = n; });
  /* minggu yang sudah diarsipkan dibaca dari Drive saja; Appwrite hanya dibaca untuk minggu yang belum punya arsip */
  const arsip = await arsipSelfieMinggu(minggu, h);
  const docs = arsip ? arsip.filter((d) => d.jenis === 'absenkelas' && dalam.has(d.sid) && String(d.tanggal || '').slice(0, 10) >= r[0] && String(d.tanggal || '').slice(0, 10) <= r[1])
    : await daftarCatatan(ids, r[0], r[1], key, h);
  const recs = docs.map((d) => {
    let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { /* payload rusak */ }
    return { i: d.$id, sid: d.sid, tanggal: d.tanggal, tipe: p.tipe, jam: p.jam || '', telat: !!p.telat, lokasi: p.lokasi, foto: !!(p.foto || p.fotoAda), cat: String(p.cat || '') };
  });
  const R = rekap(ids, recs);
  return {
    ok: true, rn: tl.rn, minggu, sampai: r[1], sumber: arsip ? 'drive' : 'appwrite', ortu: tl.ortu, hari: R.hari, exp: tl.exp,
    siswa: tl.ids.map((x) => ({ n: x.nama, ...R.per[x.id] })),
    rec: recs.filter((x) => x.tipe in { masuk: 1, pulang: 1, izin: 1, sakit: 1 })
      .sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || String(a.jam).localeCompare(String(b.jam)))
      .map((x) => {
        const o = { i: x.i, s: idx[x.sid], tgl: x.tanggal, jam: x.jam, tipe: x.tipe, tl: x.telat ? 1 : 0, lok: x.lokasi === 'tidak' ? 'tidak' : '', f: x.foto ? 1 : 0 };
        if (tl.ortu && x.cat) o.cat = x.cat.slice(0, 300); // keterangan izin/sakit hanya untuk link per siswa
        return o;
      })
  };
}

export async function laporanFoto(body, key, h) {
  const { aw, accessToken, gfetch, Fail } = h;
  const tl = await bacaTautan(body.t, key, h);
  const docId = String(body.docId || '');
  if (!DOC_RE.test(docId)) throw new Fail('Permintaan tidak valid.', 400);
  let d;
  try { d = await aw(DB() + 'pkl_catat/documents/' + encodeURIComponent(docId), { 'X-Appwrite-Key': key || '' }); }
  catch (e) {
    if (kode(e) !== 404) throw e;
    /* sudah dihapus dari Appwrite: cari di arsip minggunya (tgl dikirim halaman laporan; hanya dipakai untuk memilih berkas arsip) */
    const senin = seninDari(String(body.tgl || '')), L = senin && rentang(senin) ? await arsipSelfieMinggu(senin, h) : null;
    d = (L || []).find((x) => x.$id === docId);
    if (!d) throw new Fail('Foto tidak ditemukan.', 404);
  }
  if (d.jenis !== 'absenkelas' || !tl.ids.some((x) => x.id === d.sid)) throw new Fail('Foto tidak ditemukan.', 404);
  let f = '';
  try { f = String(JSON.parse(d.payload || '{}').foto || ''); } catch (e) { /* payload rusak */ }
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f)) return { ok: true, data: f };
  const m = /^drive:([A-Za-z0-9_-]+)$/.exec(f);
  if (!m || !ID_RE.test(m[1])) throw new Fail('Foto tidak ditemukan.', 404);
  const tok = await accessToken();
  const r = await gfetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(m[1]) + '?alt=media', {}, tok);
  if (!r.ok) throw new Fail('Foto tidak bisa diambil dari Drive (' + r.status + ').', r.status === 404 ? 404 : 502);
  const mime = (r.headers.get('content-type') || 'image/jpeg').split(';')[0];
  return { ok: true, data: 'data:' + (/^image\/(jpeg|png|webp)$/.test(mime) ? mime : 'image/jpeg') + ';base64,' + Buffer.from(await r.arrayBuffer()).toString('base64') };
}
