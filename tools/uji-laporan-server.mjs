/* Uji sisi server laporan ortu (functions/foto-drive/src/laporan.js): cache dokumen link 60 detik dan aksi 'bulan'. Server dan Drive tiruan. */
import * as lp from '../functions/foto-drive/src/laporan.js';
let gagal = 0;
const T = (n, ok, info) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n + (ok ? '' : ' ' + JSON.stringify(info))); if (!ok) { gagal++; process.exitCode = 1; } };
class Fail extends Error { constructor(m, c) { super(m); this.status = c; } }
const TOKEN = 'abcdefghij0123456789abcd';
let exp = Date.now() + 3600e3, aktif = true;
const hitung = { tautan: 0, catat: 0 };
const ids = ['s1', 's2'];
const aw = async (path) => {
  if (path.includes('pkl_nilai/documents/')) {
    hitung.tautan++;
    if (!aktif) throw new Error('Appwrite (404) tidak ada');
    return { jenis: 'tautan', payload: JSON.stringify({ rn: 'X TSM-1', exp, ids: ids.map((id, n) => ({ id, nama: 'Siswa ' + n })) }) };
  }
  hitung.catat++;
  return { documents: [{ $id: 'd1', sid: 's1', tanggal: '2026-10-06', payload: JSON.stringify({ tipe: 'masuk', jam: '06:50' }) }] };
};
const h = { aw, Fail, accessToken: async () => 't', folderId: async () => 'f', gfetch: async () => ({ ok: true, status: 200, json: async () => ({ files: [] }) }) };

console.log('Server: cache dokumen link');
{
  await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h);
  await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-12' }, 'k', h);
  await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-19' }, 'k', h);
  T('3 panggilan laporan dengan token sama membaca dokumen link 1 kali', hitung.tautan === 1, hitung.tautan);
  lp.bersihkanCacheTautan(); hitung.tautan = 0;
  exp = Date.now() - 1000;
  let err = null; try { await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h); } catch (e) { err = e; }
  T('link kedaluwarsa ditolak 404', err && err.status === 404, err && err.message);
  exp = Date.now() + 50; lp.bersihkanCacheTautan();
  await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h);
  await new Promise((r) => setTimeout(r, 80));
  err = null; try { await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h); } catch (e) { err = e; }
  T('link yang tersimpan di cache tetap diperiksa masa berlakunya', err && err.status === 404, err && err.message);
  exp = Date.now() + 3600e3; lp.bersihkanCacheTautan(); aktif = false; hitung.tautan = 0;
  err = null; try { await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h); } catch (e) { err = e; }
  err = null; try { await lp.laporanOrtu({ t: TOKEN, minggu: '2026-10-05' }, 'k', h); } catch (e) { err = e; }
  T('galat tidak disimpan di cache (dua percobaan = dua pembacaan)', hitung.tautan === 2 && err && err.status === 404, hitung.tautan);
  aktif = true; lp.bersihkanCacheTautan();
}
console.log('Server: aksi bulan');
{
  hitung.tautan = 0; hitung.catat = 0;
  const w = ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-10-05'];
  const r = await lp.laporanBulan({ t: TOKEN, minggu: w }, 'k', h);
  T('4 minggu unik dibaca, urut, ditandai ok', r.ok && r.minggu.length === 4 && r.minggu.map((x) => x.minggu).join() === '2026-10-05,2026-10-12,2026-10-19,2026-10-26', r.minggu.map((x) => x.minggu));
  T('dokumen link dibaca 1 kali untuk 4 minggu', hitung.tautan === 1, hitung.tautan);
  T('tiap minggu berisi siswa dan rec seperti aksi laporan', r.minggu[0].siswa.length === 2 && Array.isArray(r.minggu[0].rec) && r.minggu[0].sumber === 'appwrite', r.minggu[0].sumber);
  T('rn, ortu, exp di tingkat atas', r.rn === 'X TSM-1' && r.ortu === false && r.exp === exp, r.rn);
  const banyak = [];
  for (let i = 0; i < 9; i++) { const t = new Date(Date.UTC(2026, 0, 5 + 7 * i)); banyak.push(t.toISOString().slice(0, 10)); }
  const r2 = await lp.laporanBulan({ t: TOKEN, minggu: banyak }, 'k', h);
  T('maksimal 6 minggu per panggilan', r2.minggu.length === 6, r2.minggu.length);
  let err = null; try { await lp.laporanBulan({ t: TOKEN, minggu: ['2026-10-06', 'bukan'] }, 'k', h); } catch (e) { err = e; }
  T('bukan hari Senin atau format salah: ditolak 400', err && err.status === 400, err && err.message);
  err = null; try { await lp.laporanBulan({ t: TOKEN, minggu: ['2099-01-05'] }, 'k', h); } catch (e) { err = e; }
  T('minggu yang belum tiba dilewati (tidak ada yang tersisa: 400)', err && err.status === 400, err && err.message);
  err = null; try { await lp.laporanBulan({ t: 'salah', minggu: ['2026-10-05'] }, 'k', h); } catch (e) { err = e; }
  T('token salah ditolak 404 dengan pesan sama seperti aksi laporan', err && err.status === 404 && /Link tidak berlaku/.test(err.message), err && err.message);
}
console.log(gagal ? 'GAGAL: ' + gagal : '\nSemua lulus');
