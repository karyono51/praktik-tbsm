/* Laporan absen selfie kelas untuk orangtua/wali (laporan.html), TANPA login. Dipanggil dari main.js SEBELUM pemeriksaan login, hanya untuk dua aksi:
     laporan:      {action:'laporan', t:'<token>', bulan:'2026-12'} -> {ok, rn, bulan, ortu, hari, exp, siswa:[{n,H,T,I,S,A}], rec:[{i,s,tgl,jam,tipe,tl,lok,f,cat?}]}
                   cat (keterangan izin/sakit) hanya untuk link per siswa; link kelas tidak memuatnya. Koordinat GPS tidak pernah dikirim.
     laporan-foto: {action:'laporan-foto', t:'<token>', docId:'<id catatan>'} -> {ok, data:'data:image/jpeg;base64,...'} (hanya catatan siswa dalam cakupan token)
   Akses = token rahasia: ID dokumen pkl_nilai jenis 'tautan' (hanya terbaca guru/admin) yang dibuat guru di lembar "Absen selfie kelas".
   Dokumen itu menentukan cakupan siswa dan masa berlaku; menghapusnya mencabut link. Pengunjung tidak pernah mengirim ID siswa.
   Semua galat token (salah, dicabut, kedaluwarsa, jenis lain) memakai satu pesan agar token tidak bisa ditebak. */

const ID_RE = /^[A-Za-z0-9_-]{10,100}$/;
const TOKEN_RE = /^[a-z0-9]{20,48}$/;
const DOC_RE = /^[A-Za-z0-9_-]{1,36}$/;
const BULAN_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DB = () => '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
const kode = (e) => { const m = /\((\d{3})\)/.exec(String((e && e.message) || '')); return m ? Number(m[1]) : 0; };

export async function bacaTautan(token, key, h) {
  const { aw, Fail } = h;
  const mati = () => new Fail('Link tidak berlaku. Mintalah link baru kepada wali kelas.', 404);
  if (!TOKEN_RE.test(String(token || ''))) throw mati();
  let d;
  try { d = await aw(DB() + 'pkl_nilai/documents/' + encodeURIComponent(token), { 'X-Appwrite-Key': key || '' }); }
  catch (e) { if (kode(e) === 404) throw mati(); throw e; }
  let p = {};
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw mati(); }
  if (d.jenis !== 'tautan' || p.aktif === false || !p.exp || p.exp < Date.now() || !Array.isArray(p.ids) || !p.ids.length) throw mati();
  return { rn: String(p.rn || ''), ortu: !!p.sid, ids: p.ids.map((x) => ({ id: String(x.id), nama: String(x.nama || '') })), exp: p.exp };
}

/* Catatan absenkelas siswa dalam cakupan, per bulan. Memakai indeks tanggal bila ada; bila belum dibuat, menyaring di sini. */
async function daftarCatatan(ids, bulan, key, h) {
  const awal = bulan + '-01', akhir = bulan + '-32', out = [];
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
        out.push(...part.filter((d) => String(d.tanggal || '').slice(0, 7) === bulan));
        break;
      } catch (e) {
        if (pakaiTgl && kode(e) === 400) continue; // indeks tanggal belum dibuat: ulang tanpa filter tanggal
        throw e;
      }
    }
  }
  return out;
}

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
  let bulan = String(body.bulan || '');
  if (!BULAN_RE.test(bulan)) bulan = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
  const ids = tl.ids.map((x) => x.id), idx = {};
  ids.forEach((id, n) => { idx[id] = n; });
  const docs = await daftarCatatan(ids, bulan, key, h);
  const recs = docs.map((d) => {
    let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { /* payload rusak */ }
    return { i: d.$id, sid: d.sid, tanggal: d.tanggal, tipe: p.tipe, jam: p.jam || '', telat: !!p.telat, lokasi: p.lokasi, foto: !!(p.foto || p.fotoAda), cat: String(p.cat || '') };
  });
  const R = rekap(ids, recs);
  return {
    ok: true, rn: tl.rn, bulan, ortu: tl.ortu, hari: R.hari, exp: tl.exp,
    siswa: tl.ids.map((x) => ({ n: x.nama, ...R.per[x.id] })),
    rec: recs.filter((r) => r.tipe in { masuk: 1, pulang: 1, izin: 1, sakit: 1 })
      .sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || String(a.jam).localeCompare(String(b.jam)))
      .map((r) => {
        const o = { i: r.i, s: idx[r.sid], tgl: r.tanggal, jam: r.jam, tipe: r.tipe, tl: r.telat ? 1 : 0, lok: r.lokasi === 'tidak' ? 'tidak' : '', f: r.foto ? 1 : 0 };
        if (tl.ortu && r.cat) o.cat = r.cat.slice(0, 300); // keterangan izin/sakit hanya untuk link per siswa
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
  catch (e) { if (kode(e) === 404) throw new Fail('Foto tidak ditemukan.', 404); throw e; }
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
