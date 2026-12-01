#!/usr/bin/env node
/* Uji lapisan UI/UX (css/ux.css + js/ux.js).   node tools/uji-ux.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), css = r('css/ux.css'), js = r('js/ux.js'), sw = r('service-worker.js');
ok(/css\/ux\.css\?v=[0-9a-f]+/.test(idx), 'index memuat ux.css berversi');
ok(/js\/ux\.js\?v=[0-9a-f]+/.test(idx), 'index memuat ux.js berversi');
ok(idx.indexOf('js/breadcrumb.js') < idx.indexOf('js/ux.js') && idx.indexOf('js/ux.js') < idx.indexOf('js/rute.js'), 'ux.js sesudah breadcrumb.js, sebelum rute.js');
ok(idx.indexOf('css/tampilan.css') < idx.indexOf('css/ux.css'), 'ux.css dimuat terakhir');
ok(sw.includes('css/ux.css') && sw.includes('js/ux.js'), 'service worker menyimpan ux.css dan ux.js');
try { new vm.Script(js); ok(true, ''); } catch (e) { ok(false, 'sintaks ux.js: ' + e.message); }
for (const k of ['font-size:16px', '--tap:44px', '.bc-row', '.ux-pw-btn', 'prefers-reduced-motion', 'min-width:1024px', 'kc-mine', 'ux-kosong', '.ex-foot .ex-list', 'body.bs-run .ex-qh', '.pd-baris .pill', 'svg.moto{display:none}', '.bs-acts', 'data-geser="tengah"', '.tiles.n10 .tile:last-child', 'details>summary.note', '.btn:disabled']) ok(css.includes(k), 'ux.css memuat ' + k);
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'kurung kurawal ux.css seimbang');
ok(/function aksiBank/.test(js)&&/function petunjukGeser/.test(js)&&/aksiBank,petunjukGeser/.test(js), 'ux.js memuat aksiBank dan petunjukGeser dalam daftar langkah');
ok(/V\.mode==='exam'/.test(js), 'ux.js melewati layar ujian');
ok(!/location\.hash|history\./.test(js), 'ux.js tidak menyentuh rute/hash');
ok(!/innerHTML\s*=/.test(js.replace(/insertAdjacentHTML/g, '')), 'ux.js tidak memakai innerHTML=');
/* perilaku toast dan pembungkus baris navigasi pada DOM tiruan minimal */
const els = [];
const mk = (tag) => ({ tag, children: [], attrs: {}, classList: { s: new Set(), add(c) { this.s.add(c); }, contains(c) { return this.s.has(c); } }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] || null; }, appendChild(c) { this.children.push(c); c.parentNode = this; return c; }, addEventListener() {} });
const body = mk('body'); body.insertBefore = (n) => body.appendChild(n);
const doc = { body, createElement: mk, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
const ctx = { document: doc, window: {}, setTimeout: (f) => 0, S: {}, V: { mode: 'list' } };
ctx.window = ctx; vm.createContext(ctx);
try { vm.runInContext(js, ctx); ok(typeof ctx.toast === 'function', 'toast terpasang'); ctx.toast('halo'); ctx.toast('dua'); ok(body.children.length >= 1, 'toast membuat elemen'); const t = body.children[body.children.length - 1]; ok(t.attrs.role === 'status' && t.textContent === 'dua', 'toast role=status dan isi benar'); } catch (e) { ok(false, 'ux.js gagal dijalankan tanpa browser: ' + e.message); }
console.log(lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);
