#!/usr/bin/env node
/* Uji fungsi akun-admin: WAJIB_VERIF=1 menolak claim/profil untuk email belum terverifikasi; setpw menandai terverifikasi.
   node-appwrite diganti tiruan di folder sementara (tanpa jaringan). node tools/uji-verifikasi-email.mjs */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let lulus = 0, gagal = 0;
const ok = (n, c, x) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-verif-'));
fs.cpSync(path.join(root, 'functions/akun-admin'), path.join(tmp, 'fn'), { recursive: true });
fs.mkdirSync(path.join(tmp, 'fn/node_modules/node-appwrite'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'fn/node_modules/node-appwrite/package.json'), '{"name":"node-appwrite","type":"module","main":"i.js"}');
fs.writeFileSync(path.join(tmp, 'fn/node_modules/node-appwrite/i.js'), `
export const ID = { unique: () => 'U-NEW' };
export const Query = { equal: () => 1, limit: () => 1 };
export class Client { setEndpoint() { return this; } setProject() { return this; } setKey() { return this; } }
export class Users {
  async get(id) { globalThis.__GET = (globalThis.__GET || 0) + 1; return globalThis.__U[id]; }
  async list() { const e = globalThis.__LIST; return { total: e.length, users: e }; }
  async updatePassword() { globalThis.__LOG.push('pw'); }
  async updateEmailVerification(id, v) { globalThis.__LOG.push('verif:' + id + ':' + v); }
  async create() { globalThis.__LOG.push('create'); return { $id: 'U-NEW' }; }
}
export class Databases {
  async listDocuments() { return { total: 1, documents: [{ $id: 'A1', email: 'a@x.id', peran: 'siswa', aktif: true }] }; }
  async createDocument() {} async updateDocument() {}
}`);
const main = (await import(pathToFileURL(path.join(tmp, 'fn/src/main.js')).href)).default;
const call = async (uid, body, env) => {
  Object.keys(process.env).filter((k) => k === 'WAJIB_VERIF').forEach((k) => delete process.env[k]); Object.assign(process.env, env || {});
  process.env.APPWRITE_FUNCTION_API_ENDPOINT = 'e'; process.env.APPWRITE_FUNCTION_PROJECT_ID = 'p';
  let out; const res = { json: (b, s) => { out = { b, s: s || 200 }; return out; } };
  await main({ req: { headers: { 'x-appwrite-key': 'k', 'x-appwrite-user-id': uid }, bodyJson: body }, res, error() {} });
  return out;
};
globalThis.__LOG = []; globalThis.__LIST = [];
globalThis.__U = { V: { $id: 'V', email: 'a@x.id', emailVerification: true, labels: [] }, N: { $id: 'N', email: 'a@x.id', emailVerification: false, labels: [] }, ADM: { $id: 'ADM', email: 'adm@x.id', emailVerification: false, labels: ['admin'] } };
let r;
console.log('WAJIB_VERIF mati (bawaan)');
r = await call('N', { action: 'profil' }); ok('profil: email belum terverifikasi masih lolos', r.s === 200 && r.b.ok);
console.log('WAJIB_VERIF=1');
r = await call('N', { action: 'profil' }, { WAJIB_VERIF: '1' }); ok('profil: ditolak 403', r.s === 403 && /terverifikasi/.test(r.b.error), r);
r = await call('N', { action: 'claim' }, { WAJIB_VERIF: '1' }); ok('claim: ditolak 403', r.s === 403, r);
r = await call('V', { action: 'profil' }, { WAJIB_VERIF: '1' }); ok('profil: email terverifikasi lolos', r.s === 200 && r.b.ok, r);
console.log('setpw menandai terverifikasi');
globalThis.__LOG.length = 0; globalThis.__LIST = [];
r = await call('ADM', { action: 'setpw', email: 'baru@x.id', password: 'sandi-12345' });
ok('akun baru: dibuat lalu ditandai terverifikasi', r.b.ok && r.b.created && globalThis.__LOG.join() === 'create,verif:U-NEW:true', globalThis.__LOG);
globalThis.__LOG.length = 0; globalThis.__LIST = [{ $id: 'E1', emailVerification: false }];
r = await call('ADM', { action: 'setpw', email: 'a@x.id', password: 'sandi-12345' });
ok('akun lama belum terverifikasi: sandi diganti dan ditandai', r.b.ok && globalThis.__LOG.join() === 'pw,verif:E1:true', globalThis.__LOG);
globalThis.__LOG.length = 0; globalThis.__LIST = [{ $id: 'E2', emailVerification: true }];
r = await call('ADM', { action: 'setpw', email: 'a@x.id', password: 'sandi-12345' });
ok('akun lama sudah terverifikasi: tidak diubah lagi', globalThis.__LOG.join() === 'pw', globalThis.__LOG);
console.log('Aksi CBT tidak memanggil users.get di main.js');
globalThis.__GET = 0; await call('V', { action: 'pantau', sesiId: 'S1' });
ok('aksi CBT: users.get dari main.js tidak dipanggil', globalThis.__GET === 0, globalThis.__GET);
globalThis.__GET = 0; await call('V', { action: 'profil' });
ok('aksi non-CBT (profil): users.get tetap sekali', globalThis.__GET === 1, globalThis.__GET);
const cbt = fs.readFileSync(path.join(root, 'functions/cbt/src/main.js'), 'utf8');
ok('whoami CBT memeriksa WAJIB_VERIF', /WAJIB_VERIF === '1' && u\.emailVerification !== true/.test(cbt));
ok('salinan cbt.js di akun-admin sama dengan sumber', cbt === fs.readFileSync(path.join(root, 'functions/akun-admin/src/cbt.js'), 'utf8'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('\nUji verifikasi email: ' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
