/* Uji susunan menu (js/menu-peta.js): node tools/uji-menu.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/menu-peta.js', import.meta.url), 'utf8'), ctx);
let gagal = 0;
const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const slug = Object.values(ctx.MENU_ITEM).map((x) => x[0]).filter(Boolean);
T('alamat menu unik', new Set(slug).size === slug.length);
T('alamat hanya huruf kecil, angka, tanda hubung', slug.every((s) => /^[a-z0-9-]+$/.test(s)));
T('setiap menu beralamat punya kelompok', Object.keys(ctx.MENU_ITEM).every((id) => ctx.menuKelompok(id, false)));
T('menu per kelas masuk kelompoknya', ctx.menuKelompok('lkpd:X').key === 'ajar' && ctx.menuKelompok('kelas:XI').key === 'ukk');
T('acuan: staf di Sistem dan acuan, siswa di Nilai dan acuan', ctx.menuKelompok('acuan', false).key === 'sys' && ctx.menuKelompok('acuan', true).key === 'nilai');
const kel = (k) => ctx.MENU_KELOMPOK.find((g) => g.key === k);
T('kelompok sys bernama "Sistem dan acuan", kelompok app bernama "Pengaturan"', kel('sys').label === 'Sistem dan acuan' && kel('app').label === 'Pengaturan' && kel('app').ic === 'gear');
T('Pengaturan berisi Tampilan, ganti sandi, segarkan, perbarui; tidak berisi urusan data sekolah', ['tampilan', 'gantisandi', 'segarkan', 'perbarui'].every((k) => kel('app').keys.includes(k)) && !kel('app').keys.some((k) => ['akun', 'hapusnilai', 'logaudit', 'sinkron', 'acuan'].includes(k)));
T('Sistem dan acuan berisi akun, hapus nilai, log audit, sinkron, acuan', ['acuan', 'akun', 'hapusnilai', 'logaudit', 'sinkron'].every((k) => kel('sys').keys.includes(k)));
{ const ada = new Set([...Object.keys(ctx.MENU_ITEM), 'tampilan', 'gantisandi', 'segarkan', 'perbarui', ...ctx.MENU_KELOMPOK.flatMap((g) => [...(g.keys || []), ...(g.post || [])])]);
  T('MENU_KATA hanya untuk menu yang ada, tiap isi berupa kata kunci', Object.entries(ctx.MENU_KATA).every(([k, v]) => ada.has(k) && /^[a-z0-9 ]+$/.test(v) && v.split(' ').length >= 2));
  T('Tampilan dan Ganti sandi bisa dicari dengan kata lain (tema gelap, password)', /gelap/.test(ctx.MENU_KATA.tampilan) && /password/.test(ctx.MENU_KATA.gantisandi)); }
const md = fs.readFileSync(new URL('../js/menu-dasbor.js', import.meta.url), 'utf8');
T('laci: subjudul kelompok, aria-controls, Buka semua, Enter dan Esc di kotak cari', /class="gs"/.test(md) && /aria-controls/.test(md) && /mn-semua/.test(md) && /e\.key==='Enter'/.test(md) && /e\.key==='Escape'/.test(md));
const idx = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const at = (f) => idx.indexOf('js/' + f + '.js');
T('urutan muat: menu-peta sebelum menu-dasbor, rute paling akhir', at('menu-peta') > 0 && at('menu-peta') < at('menu-dasbor') && [...idx.matchAll(/<script src="js\/([^"?]+)\.js/g)].pop()[1] === 'rute');
process.exit(gagal ? 1 : 0);
