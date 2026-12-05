/* Content-Security-Policy bersama untuk situs (dipakai tools/bangun-dist.mjs dan tools/uji-csp.mjs).
   GitHub Pages tidak bisa mengirim header HTTP, jadi kebijakan dipasang sebagai <meta http-equiv> di tiap halaman HTML
   saat build. Skrip inline diizinkan lewat hash sha256 isinya, bukan 'unsafe-inline', sehingga skrip sisipan penyerang
   tetap diblokir. (frame-ancestors tidak berlaku di meta; itu hanya bisa lewat header HTTP, mis. di Firebase Hosting.)
   Halaman aplikasi (index.html, laporan.html) boleh memuat pustaka CDN dan memanggil Appwrite; halaman panduan statis
   tidak boleh memuat skrip dari luar dan tidak boleh menghubungi server mana pun selain miliknya sendiri. */
import crypto from 'node:crypto';

export const APPWRITE = 'https://sgp.cloud.appwrite.io';
export const HALAMAN_APLIKASI = new Set(['index.html', 'laporan.html']);

const CDN_SKRIP = ['https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com'];

/* hash isi semua <script> inline yang dieksekusi (JSON-LD dan jenis data lain tidak dieksekusi, jadi tidak perlu) */
export function hashSkripInline(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attr = m[1];
    if (/\bsrc\s*=/i.test(attr)) continue;
    const tipe = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attr) || [])[1];
    if (tipe && !/^(text\/javascript|application\/javascript|module)$/i.test(tipe)) continue;
    out.push('sha256-' + crypto.createHash('sha256').update(m[2], 'utf8').digest('base64'));
  }
  return [...new Set(out)];
}

export function bangunCsp(html, nama) {
  const aplikasi = HALAMAN_APLIKASI.has(nama);
  const hash = hashSkripInline(html).map((h) => `'${h}'`);
  const d = {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...hash, ...(aplikasi ? [...CDN_SKRIP, "'wasm-unsafe-eval'"] : [])],
    /* style inline dibutuhkan atribut style="" yang dibuat aplikasi; risikonya jauh lebih kecil daripada skrip inline */
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', ...(aplikasi ? ['https://cdn.jsdelivr.net'] : [])],
    'font-src': ['https://fonts.gstatic.com', 'data:'],
    'img-src': ["'self'", 'data:', 'blob:', 'https://karyono51.github.io', ...(aplikasi ? [APPWRITE, 'https://tile.openstreetmap.org'] : [])],
    'connect-src': ["'self'", ...(aplikasi ? [APPWRITE, APPWRITE.replace('https', 'wss'), 'https://nominatim.openstreetmap.org', ...CDN_SKRIP, 'https://tessdata.projectnaptha.com'] : [])],
    'worker-src': ["'self'", 'blob:'],
    'media-src': ["'self'", 'blob:'],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'frame-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"]
  };
  return Object.entries(d).map(([k, v]) => k + ' ' + v.join(' ')).join('; ');
}

const META = /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>\s*/gi;

/* pasang (atau ganti) meta CSP tepat setelah <head>, supaya berlaku untuk semua elemen di bawahnya */
export function sisipCsp(html, nama) {
  const bersih = html.replace(META, '');
  const kebijakan = bangunCsp(bersih, nama).replace(/"/g, '&quot;');
  const tag = `<meta http-equiv="Content-Security-Policy" content="${kebijakan}">`;
  if (!/<head[^>]*>/i.test(bersih)) throw new Error(nama + ': tag <head> tidak ditemukan');
  /* setelah <meta charset> (harus ada di 1024 byte pertama), sebelum elemen lain yang memuat sumber */
  const cs = /<meta\s+charset=[^>]*>/i.exec(bersih);
  if (cs) return bersih.replace(cs[0], cs[0] + '\n' + tag);
  return bersih.replace(/<head([^>]*)>/i, (m) => m + '\n' + tag);
}
