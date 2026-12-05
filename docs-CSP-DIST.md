# Penerbitan: dist/ dan Content-Security-Policy

**Alur build (juga dijalankan `.github/workflows/pages.yml`):**

    node tools/periksa.mjs        # sintaks, SRI, rahasia
    node tools/rilis.mjs          # versi ?v=, daftar dan nama cache service worker
    node tools/audit-izin.mjs
    node tools/uji-semua.mjs      # semua uji tools/uji-*.mjs (+ --peramban untuk uji Playwright *.py)
    node tools/bangun-dist.mjs    # dist/ = berkas publik + CSP di tiap halaman HTML

Yang diunggah ke Pages hanya `dist/`. Berkas baru yang harus terbit (mis. folder atau jenis berkas baru) ditambahkan ke `POLA_PUBLIK` di `tools/bangun-dist.mjs`; `tools/uji-csp.mjs` memeriksa bahwa `fetch()` lokal, ikon manifest, dan daftar cache service worker semuanya ada di `dist/`.

**Bila menambah sumber luar** (CDN, API, gambar dari host baru): tambahkan ke `tools/csp.mjs`. `tools/uji-csp.mjs` gagal bila kode memakai host yang belum ada di kebijakan dan belum didaftarkan sebagai tautan biasa (`TAUTAN_BIASA`).

**Jangan** menulis `onclick="..."` atau atribut event lain, baik di HTML maupun di string JS; CSP memblokirnya. Pakai `addEventListener` atau delegasi seperti di `js/awal.js` dan `js/ui.js`.

Batas: `style-src` masih `'unsafe-inline'` karena aplikasi membuat atribut `style=""`. `frame-ancestors` tidak bisa lewat `<meta>`; hanya header HTTP (Firebase Hosting) yang bisa memasangnya.

## Modul malas
Skrip berat yang hanya punya satu pintu masuk bisa dimuat saat dipakai: tambahkan jalurnya ke JSON `id="muat-malas"` di `index.html`, hapus tag `<script>` berurutannya, dan pasang stub di `js/muat-malas.js` (lihat `pkScan`). Syarat: tidak menimpa fungsi inti (`render`, `viewKatalog`), tidak dibaca berkas lain saat dimuat. `node tools/rilis.mjs` mengisi hash dan cache offline; `tools/uji-malas.mjs` memeriksanya.
