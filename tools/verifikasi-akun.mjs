#!/usr/bin/env node
/* Menandai email akun login sebagai terverifikasi untuk akun yang SUDAH ada di daftar akun aplikasi (koleksi akun).
   Dipakai sekali sebelum WAJIB_VERIF=1 diaktifkan di fungsi akun-admin (lihat docs-VERIFIKASI-EMAIL.md).
   Daftar saja (aman, tidak mengubah apa pun):  node tools/verifikasi-akun.mjs
   Terapkan setelah daftar diperiksa:           node tools/verifikasi-akun.mjs --terapkan
   Hanya email yang ada di koleksi akun yang diproses; akun login yang emailnya tidak ada di daftar diabaikan.
   API key (scope users.read, users.write, databases.read) dibaca dari APPWRITE_API_KEY. Key TIDAK disimpan. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERAPKAN = process.argv.includes('--terapkan');
const cfgSrc = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
const pick = (k) => (cfgSrc.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1];
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
const DB = process.env.DB_ID || pick('DB') || 'tbsm';
const KEY = process.env.APPWRITE_API_KEY;
if (!KEY) { console.error('Isi dulu: export APPWRITE_API_KEY=... (scope users.read, users.write, databases.read)'); process.exit(1); }

async function aw(method, p, body) {
  const r = await fetch(ENDPOINT + p, { method, headers: { 'X-Appwrite-Project': PROJECT, 'X-Appwrite-Key': KEY, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = { message: t }; }
  if (!r.ok) throw new Error(method + ' ' + p + ' -> ' + r.status + ' ' + (j.message || t).slice(0, 160));
  return j;
}
/* Appwrite: Query dikirim sebagai JSON string di parameter queries[] */
const Q = (method, values) => JSON.stringify({ method, values });
async function semua(pathBase, kunci, extra) {
  const out = []; let last = null;
  for (;;) {
    const qs = [Q('limit', [100])].concat(extra || []); if (last) qs.push(Q('cursorAfter', [last]));
    const j = await aw('GET', pathBase + '?' + qs.map((q) => 'queries[]=' + encodeURIComponent(q)).join('&'));
    const arr = j[kunci] || []; out.push(...arr);
    if (arr.length < 100) return out; last = arr[arr.length - 1].$id;
  }
}

const akun = await semua('/databases/' + DB + '/collections/akun/documents', 'documents');
const dikenal = new Set(akun.map((d) => String(d.email || '').trim().toLowerCase()).filter(Boolean));
const users = await semua('/users', 'users');
const belum = users.filter((u) => u.emailVerification !== true && dikenal.has(String(u.email || '').trim().toLowerCase()));
console.log('Akun di daftar aplikasi: ' + dikenal.size + ' email. Akun login: ' + users.length + '. Belum terverifikasi dan ada di daftar: ' + belum.length + '.');
belum.forEach((u) => console.log('  ' + u.email + '  dibuat ' + (u.registration || u.$createdAt) + '  login terakhir ' + (u.accessedAt || '-')));
if (!belum.length) { console.log('Tidak ada yang perlu diverifikasi.'); process.exit(0); }
if (!TERAPKAN) { console.log('\nPeriksa daftar di atas. Email yang tidak dikenal atau dibuat bukan oleh admin: JANGAN diverifikasi, hapus akun itu di Console > Auth. Lalu jalankan lagi dengan --terapkan.'); process.exit(0); }
let n = 0;
for (const u of belum) { await aw('PATCH', '/users/' + u.$id + '/verification', { emailVerification: true }); n++; }
console.log('Selesai: ' + n + ' akun ditandai terverifikasi.');
