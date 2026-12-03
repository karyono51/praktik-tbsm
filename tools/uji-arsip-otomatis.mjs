/* Uji arsip mingguan otomatis (functions/foto-drive/src/arsip.js: arsipOtomatis). Appwrite dan Drive tiruan. */
import { arsipOtomatis, aturUlangArsipOtomatis } from '../functions/foto-drive/src/arsip.js';
let gagal = 0;
const T = (n, ok, info) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n + (ok ? '' : ' ' + JSON.stringify(info))); if (!ok) { gagal++; process.exitCode = 1; } };
class Fail extends Error { constructor(m, c) { super(m); this.status = c; } }
const SEKARANG = Date.parse('2026-12-06T18:00:00Z'); // Senin 7 Des 2026 01.00 WIB (cron Minggu 18.00 UTC)
const akun = [{ $id: 's1', sekolah: 'DF' }, { $id: 's2', sekolah: 'MEDINA' }, { $id: 's3', sekolah: 'DF' }];
const kelas = [{ $id: 'k1', jenis: 'kelas', sekolah: 'DF', nama: 'X TSM 1', payload: JSON.stringify({ anggota: ['s1', 's3'] }) }, { $id: 'k2', jenis: 'kelas', sekolah: 'MEDINA', nama: 'XI TSM 1', payload: JSON.stringify({ anggota: ['s2'] }) }];
const cat = (id, sid, tanggal) => ({ $id: id, $createdAt: tanggal + 'T01:00:00Z', $updatedAt: tanggal + 'T01:00:00Z', jenis: 'absenkelas', sid, tanggal, payload: JSON.stringify({ tipe: 'masuk', jam: '06:50' }) });
const data = [cat('a1', 's1', '2026-11-30'), cat('a2', 's3', '2026-12-01'), cat('a3', 's2', '2026-12-02'), cat('a4', 's1', '2026-11-24'), cat('a5', 's1', '2026-12-07'), { ...cat('a6', 's1', '2026-12-01'), jenis: 'absen' }];
const hitung = { hapus: 0, aw: [] };
const aw = async (p, hd) => {
  hitung.aw.push(p);
  if (!hd || !hd['X-Appwrite-Key']) throw new Error('tanpa kunci');
  if (p.startsWith('/users')) throw new Error('pemanggil tidak boleh dicari pada arsip terjadwal');
  if (p.includes('/collections/akun/documents?')) return { documents: akun };
  if (p.includes('/collections/akademik/documents?')) return { documents: kelas };
  if (p.includes('/collections/pkl_catat/documents?')) {
    let L = data; const qs = new URL('http://x' + p).searchParams.getAll('queries[]').map((x) => JSON.parse(x));
    qs.forEach((q) => { if (q.method === 'equal') L = L.filter((d) => q.values.includes(d[q.attribute])); if (q.method === 'greaterThanEqual') L = L.filter((d) => String(d[q.attribute]) >= String(q.values[0])); });
    return { documents: L };
  }
  throw new Error('jalur tak dikenal ' + p);
};
const drive = { files: new Map(), seq: 0 };
const res = (b) => ({ ok: true, json: async () => b, text: async () => b });
const gfetch = async (u, o = {}) => {
  const url = new URL(u), id = url.pathname.split('/').pop();
  if (o.method === 'DELETE') { hitung.hapus++; throw new Error('arsip tidak boleh dihapus'); }
  if (o.method === 'POST') { const b = JSON.parse(o.body), nid = 'f' + (++drive.seq); drive.files.set(nid, { id: nid, name: b.name, isi: '' }); return res({ id: nid }); }
  if (o.method === 'PATCH') { drive.files.get(id).isi = o.body; return res({}); }
  if (url.searchParams.get('alt') === 'media') return res(drive.files.get(id).isi);
  const ex = /name='([^']+)'/.exec(url.searchParams.get('q') || '');
  return res({ files: [...drive.files.values()].filter((f) => !ex || f.name === ex[1]).map((f) => ({ id: f.id, name: f.name })) });
};
const h = { aw, gfetch, Fail, accessToken: async () => 't', folderId: async () => 'folder' };
const isi = (n) => { const f = [...drive.files.values()].find((x) => x.name === n); return f && JSON.parse(f.isi); };

console.log('Arsip otomatis');
{
  delete process.env.ARSIP_OTOMATIS_JENIS; aturUlangArsipOtomatis();
  let err = null; try { await arsipOtomatis('', h, SEKARANG); } catch (e) { err = e; }
  T('tanpa kunci fungsi: ditolak', err && err.status === 500, err && err.message);
  const r = await arsipOtomatis('kunci', h, SEKARANG);
  const nama = [...drive.files.values()].map((f) => f.name).sort();
  T('berhasil tanpa galat, hanya jenis selfie bawaan', r.ok === true && r.hasil.every((x) => x.jenis === 'selfie'), r);
  T('dua minggu terakhir yang selesai: 30 Nov dan 23 Nov (bukan minggu berjalan 7 Des)', [...new Set(r.hasil.map((x) => x.minggu))].sort().join() === '2026-11-23,2026-11-30', r.hasil.map((x) => x.minggu));
  T('berkas arsip per sekolah dan rombel (DF X TSM 1 dan MEDINA XI TSM 1)', nama.includes('arsip-absen_selfie_2026-11-30_DF_X-TSM-1.json') && nama.includes('arsip-absen_selfie_2026-11-30_MEDINA_XI-TSM-1.json'), nama);
  const df = isi('arsip-absen_selfie_2026-11-30_DF_X-TSM-1.json'), md = isi('arsip-absen_selfie_2026-11-30_MEDINA_XI-TSM-1.json');
  T('DF memuat a1 dan a2 saja (sekolah lain, jenis absen, dan minggu depan tidak ikut)', df.dokumen.map((d) => d.$id).sort().join() === 'a1,a2', df.dokumen.map((d) => d.$id));
  T('MEDINA memuat a3', md.dokumen.map((d) => d.$id).join() === 'a3', md.dokumen.map((d) => d.$id));
  const lama = isi('arsip-absen_selfie_2026-11-23_DF_X-TSM-1.json');
  T('minggu 23 Nov memuat a4', lama && lama.dokumen.map((d) => d.$id).join() === 'a4', lama);
  T('tidak ada pencarian akun pemanggil (/users) dan tidak ada penghapusan', !hitung.aw.some((p) => p.startsWith('/users')) && hitung.hapus === 0, hitung);
  const n1 = drive.files.size, panggil1 = hitung.aw.length;
  const r2 = await arsipOtomatis('kunci', h, SEKARANG + 3600e3);
  T('dijalankan lagi dalam 6 jam: dilewati tanpa membaca apa pun', r2.dilewati && hitung.aw.length === panggil1, r2);
  const r3 = await arsipOtomatis('kunci', h, SEKARANG + 7 * 24 * 3600e3);
  T('seminggu kemudian: minggu 7 Des ikut diarsipkan (1 berkas baru: a5), minggu 30 Nov diulang tanpa dobel', r3.ok === true && drive.files.size === n1 + 1 && isi('arsip-absen_selfie_2026-12-07_DF_X-TSM-1.json').dokumen.map((d) => d.$id).join() === 'a5' && isi('arsip-absen_selfie_2026-11-30_DF_X-TSM-1.json').dokumen.length === 2, drive.files.size);
}
console.log('Arsip otomatis: jenis dari variabel dan galat sebagian');
{
  aturUlangArsipOtomatis(); process.env.ARSIP_OTOMATIS_JENIS = 'selfie,pkl,ngawur';
  const r = await arsipOtomatis('kunci', h, SEKARANG);
  T('jenis tak dikenal diabaikan; selfie dan pkl diproses', [...new Set(r.hasil.map((x) => x.jenis))].sort().join() === 'pkl,selfie', r.hasil.map((x) => x.jenis));
  aturUlangArsipOtomatis(); process.env.ARSIP_OTOMATIS_JENIS = 'selfie';
  const awRusak = async (p, hd) => { if (p.includes('/collections/pkl_catat/documents?')) throw new Error('Appwrite menolak permintaan (500): galat'); return aw(p, hd); };
  const r2 = await arsipOtomatis('kunci', { ...h, aw: awRusak }, SEKARANG);
  T('galat baca satu minggu dicatat, tidak menghentikan proses lain, ok=false', r2.ok === false && r2.hasil.length === 4 && r2.hasil.every((x) => x.galat), r2.hasil);
  delete process.env.ARSIP_OTOMATIS_JENIS;
}
console.log('Pintu masuk fungsi (main.js)');
{
  const { default: handler } = await import('../functions/foto-drive/src/main.js');
  const panggil = async (headers, body) => { let out = null; await handler({ req: { headers, bodyJson: body, bodyText: JSON.stringify(body) }, res: { json: (b, c) => { out = { b, c: c || 200 }; return out; } }, error() {} }); return out; };
  let r = await panggil({}, {});
  T('tamu tanpa penanda jadwal: ditolak 401 (arsip tidak bisa dipicu tamu)', r && r.c === 401, r);
  r = await panggil({ 'x-appwrite-trigger': 'http' }, {});
  T('penanda bukan jadwal: ditolak 401', r && r.c === 401, r);
  r = await panggil({ 'x-appwrite-trigger': 'schedule' }, { action: 'ping' });
  T('jadwal dengan aksi di isi: tidak masuk jalur otomatis (401)', r && r.c === 401, r);
  r = await panggil({ 'x-appwrite-trigger': 'schedule', 'x-appwrite-user-id': 'u1' }, {});
  T('jadwal dengan pemanggil login: tidak masuk jalur otomatis', !(r && r.b && Array.isArray(r.b.hasil)), r);
  r = await panggil({ 'x-appwrite-trigger': 'schedule' }, {});
  T('jadwal tanpa kunci fungsi: galat jelas, tidak menyentuh data', r && r.b && r.b.ok === false && /Izin fungsi/.test(r.b.error || ''), r);
}
console.log(gagal ? 'GAGAL: ' + gagal : '\nSemua lulus');
