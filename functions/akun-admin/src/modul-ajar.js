/* modul-ajar.js (fungsi akun-admin): simpan Modul Ajar per guru per LKPD di Neon (Postgres), supaya terbuka dari perangkat lain.
   Berdiri sendiri: BUKAN salinan functions/cbt/src, jadi tidak tertimpa oleh tools/gabung-cbt.mjs.
   Aktif bila variabel fungsi NEON_URL terisi (sama dengan yang dipakai CBT); tidak perlu CBT_DB=neon.
   Tabel modul_ajar dibuat otomatis saat pertama dipakai (idempoten). Pemanggil harus berlabel admin atau guru; tiap pengguna hanya
   membaca dan menulis miliknya sendiri (id = ID login + ':' + kode LKPD). */
export const MA_AKSI = new Set(['maSimpan', 'maBaca', 'maDaftar', 'maHapus']);
const KODE = /^LKPD-[A-Z0-9-]{3,40}$/;
const BATAS = 120000;   /* byte JSON per modul */
const SKEMA = [
  `CREATE TABLE IF NOT EXISTS modul_ajar (
     id text PRIMARY KEY, owner text NOT NULL, kode text NOT NULL, nama text, sekolah text,
     data jsonb NOT NULL DEFAULT '{}'::jsonb,
     created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`,
  'CREATE INDEX IF NOT EXISTS idx_modul_ajar_owner ON modul_ajar (owner)'
];
let POOL = null, EXEC = null, SIAP = false;
/* Untuk uji otomatis: ganti pelaksana SQL dengan tiruan. */
export function maPasang(fn) { EXEC = fn; SIAP = false; }
export const maAktif = () => !!EXEC || !!process.env.NEON_URL;
async function exec(text, params) {
  if (EXEC) return EXEC(text, params || []);
  if (!POOL) {
    const mod = await import('pg');
    const Pool = (mod.default && mod.default.Pool) || mod.Pool;
    POOL = new Pool({ connectionString: process.env.NEON_URL, max: 2, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000 });
    POOL.on('error', () => { /* sambungan menganggur putus: pool membuat yang baru */ });
  }
  return POOL.query(text, params || []);
}
async function siap() { if (SIAP) return; for (const q of SKEMA) await exec(q); SIAP = true; }
const ms = (t) => new Date(t).getTime();
const str = (v, n) => (v === undefined || v === null || v === '' ? null : String(v).slice(0, n));

export async function maHandle({ res, error, body, callerId, caller }) {
  const lab = (caller && caller.labels) || [];
  if (!lab.includes('admin') && !lab.includes('guru')) return res.json({ ok: false, error: 'Hanya guru dan admin yang boleh memakai modul ajar.' }, 403);
  if (!maAktif()) return res.json({ ok: false, kode: 'no-neon', error: 'Penyimpanan Neon belum diatur (variabel NEON_URL). Modul ajar tersimpan di perangkat ini saja.' }, 503);
  const a = body.action, owner = String(callerId);
  try {
    await siap();
    if (a === 'maDaftar') {
      const r = await exec('SELECT kode, updated_at FROM modul_ajar WHERE owner = $1 ORDER BY kode LIMIT 500', [owner]);
      return res.json({ ok: true, items: r.rows.map((x) => ({ kode: x.kode, updatedAt: ms(x.updated_at) })) });
    }
    const kode = String(body.kode || '');
    if (!KODE.test(kode)) return res.json({ ok: false, error: 'Kode LKPD tidak valid.' }, 400);
    const id = owner + ':' + kode;
    if (a === 'maBaca') {
      const r = await exec('SELECT data, updated_at FROM modul_ajar WHERE id = $1', [id]);
      if (!r.rows[0]) return res.json({ ok: true, ada: false });
      const d = typeof r.rows[0].data === 'string' ? JSON.parse(r.rows[0].data) : r.rows[0].data;
      return res.json({ ok: true, ada: true, e: d, updatedAt: ms(r.rows[0].updated_at) });
    }
    if (a === 'maHapus') {
      await exec('DELETE FROM modul_ajar WHERE id = $1', [id]);
      return res.json({ ok: true });
    }
    if (a === 'maSimpan') {
      const e = body.e;
      if (!e || typeof e !== 'object' || Array.isArray(e)) return res.json({ ok: false, error: 'Isi modul tidak valid.' }, 400);
      const js = JSON.stringify(e);
      if (js.length > BATAS) return res.json({ ok: false, error: 'Modul terlalu besar (maksimal sekitar 120 KB).' }, 413);
      /* Penguncian ringan: klien mengirim versi server yang ia ketahui (dasar). Bila server sudah lebih baru, tolak (409) kecuali paksa. */
      if (body.dasar !== undefined && !body.paksa) {
        const c = await exec('SELECT updated_at FROM modul_ajar WHERE id = $1', [id]);
        if (c.rows[0] && ms(c.rows[0].updated_at) !== Number(body.dasar)) return res.json({ ok: false, kode: 'konflik', error: 'Versi di server lebih baru.', updatedAt: ms(c.rows[0].updated_at) }, 409);
      }
      const r = await exec('INSERT INTO modul_ajar (id, owner, kode, nama, sekolah, data) VALUES ($1, $2, $3, $4, $5, $6::jsonb) ON CONFLICT (id) DO UPDATE SET nama = EXCLUDED.nama, sekolah = EXCLUDED.sekolah, data = EXCLUDED.data, updated_at = now() RETURNING updated_at',
        [id, owner, kode, str(body.nama, 80), str(body.sekolah, 80), js]);
      return res.json({ ok: true, updatedAt: ms(r.rows[0].updated_at) });
    }
    return res.json({ ok: false, error: 'Aksi tidak dikenal.' }, 400);
  } catch (e) {
    error('modul-ajar: ' + String(e && e.message ? e.message : e));
    return res.json({ ok: false, error: 'Gagal di server: ' + (e && e.message ? e.message : e) }, 500);
  }
}
