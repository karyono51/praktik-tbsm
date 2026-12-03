/* Uji halaman laporan orangtua (laporan.html): mode Harian (hanya siswa yang masuk), Mingguan, dan Bulanan.
   Server tiruan: satu fungsi 'laporan' per minggu, sama seperti functions/foto-drive/src/laporan.js. */
import fs from 'node:fs';
import vm from 'node:vm';
let gagal = 0;
const T = (n, ok, info) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n + (ok ? '' : ' ' + JSON.stringify(info))); if (!ok) { gagal++; process.exitCode = 1; } };
const html = fs.readFileSync(new URL('../laporan.html', import.meta.url), 'utf8');
const js = html.slice(html.indexOf('<script>\n(function') + 9, html.lastIndexOf('</script>'));
const SEKARANG = Date.parse('2026-12-03T00:00:00Z'); // Kamis 3 Des 2026, 07.00 WIB
class Tgl extends Date { constructor(...a) { if (a.length) super(...a); else super(SEKARANG); } static now() { return SEKARANG; } }
const nama = ['SISWA A', 'SISWA B', 'SISWA C'];
const rc = (s, tgl, tipe, jam, tl = 0, f = 0) => ({ i: 'r' + s + tgl + tipe, s, tgl, tipe, jam, tl, lok: '', f });
const MINGGU = {
  '2026-11-30': [rc(0, '2026-11-30', 'masuk', '06:50'), rc(0, '2026-11-30', 'pulang', '14:05', 0, 1), rc(1, '2026-11-30', 'masuk', '07:10', 1), rc(2, '2026-11-30', 'izin', '07:00'),
    rc(0, '2026-12-01', 'masuk', '06:55'), rc(1, '2026-12-01', 'masuk', '06:58'), rc(0, '2026-12-03', 'masuk', '06:45', 0, 1), rc(2, '2026-12-03', 'masuk', '07:20', 1)],
  '2026-11-23': [rc(0, '2026-11-24', 'masuk', '06:40'), rc(1, '2026-11-25', 'izin', '07:00')]
};
const panggilan = [];
const gel = { aktif: 0, maks: 0 };
function boot(token) {
  const app = { innerHTML: '', querySelectorAll: () => [] };
  panggilan.length = 0;
  const ctx = {
    window: { APP_CONFIG: { APPWRITE_ENDPOINT: 'https://x/v1', APPWRITE_PROJECT: 'p' } }, location: { search: '?t=' + token }, URLSearchParams, console, Date: Tgl, encodeURIComponent, JSON, Object, Array, String, Math, Promise, setTimeout,
    document: { getElementById: () => ({}), createElement: () => ({}), body: { appendChild() {} } },
    fetch: async (u, o) => {
      const p = JSON.parse(JSON.parse(o.body).body);
      panggilan.push(p);
      gel.aktif++; gel.maks = Math.max(gel.maks, gel.aktif); await new Promise((r) => setTimeout(r, 5)); gel.aktif--;
      const ortu = token === 'ortu';
      const minggu = (m) => ({ ok: true, rn: 'X TSM-1', minggu: m, ortu, hari: 0, exp: Date.parse('2027-01-01'), siswa: (ortu ? [nama[0]] : nama).map((n) => ({ n, H: 0, T: 0, I: 0, S: 0, A: 0 })), rec: (MINGGU[m] || []).filter((r) => !ortu || r.s === 0) });
      let out;
      if (p.action === 'bulan') out = gel.tanpaBulan ? { ok: false, error: 'Aksi tidak dikenal.' } : { ok: true, rn: 'X TSM-1', ortu, exp: Date.parse('2027-01-01'), minggu: p.minggu.map(minggu) };
      else out = minggu(p.minggu);
      return { ok: true, json: async () => ({ responseBody: JSON.stringify(out) }) };
    }
  };
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  ctx.document.getElementById = (id) => (id === 'app' ? app : {});
  vm.runInContext(js, ctx);
  return { X: ctx.window.LAPX, app };
}
const tunggu = async (X) => { await X.siap; };

console.log('Laporan: harian');
{
  const { X, app } = boot('kelas'); await tunggu(X);
  let h = app.innerHTML;
  T('default harian, tanggal hari ini (Kamis, 3 Desember 2026)', X.ST.mode === 'hari' && h.includes('Kamis, 3 Desember 2026'), X.ST.tgl);
  T('hanya siswa yang masuk: A dan C tampil, B tidak', h.includes('SISWA A') && h.includes('SISWA C') && !h.includes('SISWA B'), null);
  T('ringkasan 2 dari 3 siswa masuk, 1 terlambat', h.includes('2 dari 3') && /<b>1<\/b><span>terlambat/.test(h), null);
  T('urut jam masuk: A (06.45) sebelum C (07.20); C ditandai terlambat', h.indexOf('SISWA A') < h.indexOf('SISWA C') && h.includes('Terlambat 07:20') && h.includes('Masuk 06:45'), null);
  T('tombol berikutnya nonaktif pada hari ini', /id="nx"[^>]*disabled/.test(h), null);
  T('tab Harian aktif, ada tab Mingguan dan Bulanan', /data-mode="hari" class="on"/.test(h) && h.includes('Mingguan') && h.includes('Bulanan'), null);
  X.ST.tgl = '2026-12-01'; await X.muat(); h = app.innerHTML;
  T('1 Des: A dan B masuk, C tidak', h.includes('SISWA A') && h.includes('SISWA B') && !h.includes('SISWA C') && h.includes('2 dari 3'), null);
  T('1 Des: pulang tidak ada, tidak ada chip Pulang', !h.includes('Pulang '), null);
  X.ST.tgl = '2026-11-30'; await X.muat(); h = app.innerHTML;
  T('harian ringkas: satu baris per siswa (jam masuk di kanan, pulang di bawah nama), tanpa kumpulan chip terpisah', !/class="chips"/.test(h) && /class="ss">Pulang 14:05/.test(h), null);
  T('30 Nov: A masuk dan pulang 14.05, B terlambat; C (hanya izin) tidak tampil', h.includes('Pulang 14:05') && h.includes('Terlambat 07:10') && !h.includes('SISWA C'), null);
  X.ST.tgl = '2026-12-02'; await X.muat(); h = app.innerHTML;
  T('hari tanpa siswa masuk: pesan kosong, tanpa daftar', h.includes('Belum ada siswa yang masuk pada tanggal ini.') && !h.includes('SISWA'), null);
  T('pindah tanggal dalam minggu yang sama tidak memanggil server lagi (hanya 1 panggilan untuk minggu berjalan)', panggilan.filter((p) => p.minggu === '2026-11-30').length === 1, panggilan.length);
}
console.log('Laporan: mingguan');
{
  const { X, app } = boot('kelas'); await tunggu(X);
  X.ST.mode = 'minggu'; await X.muat(); const h = app.innerHTML;
  T('mingguan: judul rentang 30 Nov – 6 Des 2026', h.includes('30 Nov – 6 Des 2026'), null);
  T('mingguan: semua siswa tampil (termasuk yang belum masuk) dengan kartu hari kelas minggu ini', ['SISWA A', 'SISWA B', 'SISWA C'].every((n) => h.includes(n)) && h.includes('hari kelas minggu ini'), null);
}
console.log('Laporan: bulanan');
{
  const { X, app } = boot('kelas'); await tunggu(X);
  const des = X.hitungBulan([{ siswa: nama.map((n) => ({ n })), rec: MINGGU['2026-11-30'] }], '2026-12');
  T('Des: hari kelas 2 (1 dan 3 Des); tanggal 30 Nov tidak ikut', des.hari === 2, des.hari);
  T('Des: A hadir 2; B hadir 1 alpa 1; C hadir 1 terlambat 1 alpa 1', des.siswa[0].H === 2 && des.siswa[1].H === 1 && des.siswa[1].A === 1 && des.siswa[2].H === 1 && des.siswa[2].T === 1 && des.siswa[2].A === 1, des.siswa);
  const nov = X.hitungBulan([{ siswa: nama.map((n) => ({ n })), rec: MINGGU['2026-11-23'] }, { siswa: nama.map((n) => ({ n })), rec: MINGGU['2026-11-30'] }], '2026-11');
  T('Nov: hari kelas 2 (24 dan 30 Nov); B hadir 1 terlambat 1 izin 1 alpa 1; C izin 1', nov.hari === 2 && nov.siswa[1].H === 1 && nov.siswa[1].T === 1 && nov.siswa[1].I === 1 && nov.siswa[1].A === 1 && nov.siswa[2].I === 1, nov.siswa);
  X.ST.mode = 'bulan'; panggilan.length = 0; await X.muat();
  T('bulan berjalan: hanya minggu yang sudah berlalu dibaca (1 panggilan), minggu depan tidak', panggilan.length <= 1 && panggilan.every((p) => p.minggu <= '2026-11-30'), panggilan);
  T('bulanan: judul Desember 2026 dan kartu ringkasan', app.innerHTML.includes('Desember 2026') && app.innerHTML.includes('hari kelas bulan ini'), null);
  X.ST.bln = '2026-11'; panggilan.length = 0; gel.maks = 0; await X.muat();
  T('Nov: satu panggilan aksi bulan untuk 5 minggu (30 Nov sudah di cache)', panggilan.length === 1 && panggilan[0].action === 'bulan' && panggilan[0].minggu.length === 5 && !panggilan[0].minggu.includes('2026-11-30'), panggilan.map((p) => p.action + ':' + [].concat(p.minggu)));
  T('Nov: hasil bulanan benar (hari kelas 2)', X.ST.bulan.hari === 2, X.ST.bulan.hari);
  panggilan.length = 0; await X.muat();
  T('Nov dibuka lagi: tidak ada panggilan baru (minggu lama dari cache)', panggilan.length === 0, panggilan.length);
}
console.log('Laporan: fungsi server belum diperbarui (aksi bulan ditolak)');
{
  const { X, app } = boot('kelas'); await tunggu(X);
  gel.tanpaBulan = true; X.ST.mode = 'bulan'; X.ST.bln = '2026-11'; panggilan.length = 0; gel.maks = 0; await X.muat();
  T('kembali ke satu-satu: 1 percobaan bulan lalu 5 minggu, paling banyak 3 sekaligus', panggilan.filter((p) => p.action === 'bulan').length === 1 && panggilan.filter((p) => p.action === 'laporan').length === 5 && gel.maks <= 3, panggilan.map((p) => p.action));
  T('tetap tampil benar setelah fallback', X.ST.bulan.hari === 2 && app.innerHTML.includes('hari kelas bulan ini'), X.ST.bulan && X.ST.bulan.hari);
  panggilan.length = 0; X.ST.cache = {}; await X.muat();
  T('percobaan bulan tidak diulang pada muat berikutnya', panggilan.every((p) => p.action === 'laporan'), panggilan.map((p) => p.action));
  gel.tanpaBulan = false;
}
console.log('Laporan: link per siswa (ortu)');
{
  const { X, app } = boot('ortu'); await tunggu(X);
  const h = app.innerHTML;
  T('ortu harian: jam masuk 06:45 dan jam pulang tampil sebagai ringkasan, nama anak sebagai judul', h.includes('SISWA A') && h.includes('06:45') && h.includes('jam pulang') && !h.includes('SISWA B'), null);
  X.ST.tgl = '2026-12-02'; await X.muat();
  T('ortu harian tanpa masuk: pesan khusus anak', app.innerHTML.includes('Belum ada catatan masuk pada tanggal ini.'), null);
}
console.log(gagal ? '\nADA YANG GAGAL' : '\nSemua lulus');
