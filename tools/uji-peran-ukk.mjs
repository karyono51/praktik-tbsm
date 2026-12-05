#!/usr/bin/env node
/* Uji peran Penguji Eksternal UKK dan Pengawas Sekolah (js/peran-ukk.js, isLihat di js/core.js). */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let ok = 0, gagal = 0;
const T = (n, c) => { if (c) ok++; else { gagal++; console.log('  GAGAL', n); } };
function boot(peran) {
  const el = (tag) => ({ tag, removed: false, remove() { this.removed = true; }, classList: { contains: (c) => c === 'chip' && tag === 'chip' }, getAttribute(a) { return this.attrs?.[a] || ''; } });
  const rows = ['beranda', 'rekap', 'observasi', 'observasi-siswa', 'lkpd:X', 'kelas:XII', 'akun', 'observasi-ukk', 'acuan'].map((v) => ({ ...el('srow'), attrs: { 'data-v': v } }));
  const sb = { querySelectorAll: (q) => q.startsWith('.srow') ? rows : [] };
  const ctx = { S: { user: { id: 'u1', peran }, act: peran, tab: 'beranda' }, document: { querySelector: () => sb, addEventListener() {} }, console };
  ctx.window = ctx; ctx.obsBoleh = () => true;
  ctx.render = function () { ctx.dirender = ctx.S.tab; };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/core.js'), 'utf8').split('\n').filter((l) => /^(var PERAN|var PERM|var URUT|function (roleList|hasRole|actRole|can|isLihat)\b)/.test(l)).join('\n'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/peran-ukk.js'), 'utf8'), ctx);
  return { ctx, rows };
}
let b = boot('penguji'); b.ctx.render();
T('penguji: tab dialihkan ke Observasi UKK', b.ctx.dirender === 'observasi-ukk');
T('penguji: menu rekap, akun, LKPD, kelas, observasi guru disembunyikan', b.rows.filter((r) => r.removed).map((r) => r.attrs['data-v']).sort().join() === 'akun,kelas:XII,lkpd:X,observasi,observasi-siswa,rekap');
T('penguji: menu Beranda tetap ada', !b.rows.find((r) => r.attrs['data-v'] === 'beranda').removed);
T('penguji: Observasi UKK dan Acuan tetap ada', !b.rows.find((r) => r.attrs['data-v'] === 'observasi-ukk').removed && !b.rows.find((r) => r.attrs['data-v'] === 'acuan').removed);
T('penguji: boleh observasi, tanpa lihat-semua, tanpa akun', b.ctx.can('observasi') && !b.ctx.can('observasi-semua') && !b.ctx.can('akun') && !b.ctx.can('nilai'));
T('penguji: bukan hanya-lihat', b.ctx.isLihat() === false);
b = boot('pengujiin'); b.ctx.render();
T('penguji internal: label peran', b.ctx.PERAN.pengujiin === 'Penguji Internal UKK' && b.ctx.URUT.includes('pengujiin'));
T('penguji internal: tab dialihkan, menu terlarang disembunyikan seperti eksternal', b.ctx.dirender === 'observasi-ukk' && b.rows.filter((r) => r.removed).map((r) => r.attrs['data-v']).sort().join() === 'akun,kelas:XII,lkpd:X,observasi,observasi-siswa,rekap');
T('penguji internal: hak sama dengan eksternal', b.ctx.can('observasi') && !b.ctx.can('observasi-semua') && !b.ctx.can('akun') && !b.ctx.isLihat());
b = boot('pengawassek'); b.ctx.render();
T('pengawas sekolah: hanya-lihat', b.ctx.isLihat() === true);
T('pengawas sekolah: melihat semua observasi, tidak mengelola akun', b.ctx.can('observasi-semua') && !b.ctx.can('akun') && !b.ctx.can('hapus'));
T('pengawas sekolah: menu tidak diubah', b.rows.every((r) => !r.removed) && b.ctx.dirender === 'beranda');
T('label peran', b.ctx.PERAN.penguji === 'Penguji Eksternal UKK' && b.ctx.PERAN.pengawassek === 'Pengawas Sekolah');
T('pengawas sekolah: hanya mengubah observasi miliknya', b.ctx.obsBoleh({ pengamatId: 'u1' }) === true && b.ctx.obsBoleh({ pengamatId: 'u9' }) === false);
b = boot('guru'); T('guru: aturan obsBoleh bawaan tetap', b.ctx.obsBoleh({ pengamatId: 'u9' }) === true);
b = boot('kepsek'); T('kepala sekolah tetap hanya-lihat', b.ctx.isLihat() === true);
b = boot('guru'); T('guru tidak hanya-lihat', b.ctx.isLihat() === false);
console.log(`Uji peran UKK: ${ok} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
