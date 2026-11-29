# Tombol Kembali terpusat

Satu aturan untuk "kembali satu tingkat", dipakai bersama oleh tombol back HP dan tombol **Kembali** di bawah breadcrumb. Halaman tidak lagi membuat tombol Kembali sendiri-sendiri.

## Cara kerja
- `js/back.js` memegang tabel `BK_LANGKAH`. Tiap baris = satu tingkat: `{l: nama tujuan, a: sedang aktif?, n: cara naik, f: layar formulir?, top: halaman utama menu?}`. Urutan baris = prioritas; baris pertama yang aktif berlaku.
- `bkLangkah()` mengembalikan langkah yang berlaku. `bkBack()` menjalankannya (setelah menutup dialog yang terbuka, memeriksa mode ujian, dan penilaian/hasil yang belum disimpan).
- `bkKlik(atribut, nilai)` menjalankan handler tombol lama tanpa perlu tombolnya ada (mis. `lks-list`, `abback`), jadi konfirmasi dan pembersihan status yang sudah ada tetap dipakai.
- `js/breadcrumb.js` menampilkan tombol `‹ <tujuan>` tepat di bawah breadcrumb. Halaman dalam tanpa breadcrumb (rekap absensi, detail observasi, dst.) mendapat tombol yang sama di paling atas.
- Beberapa modul (observasi-ukk, ukk-kelola, pkl, cek-sinkron, lkpd-staff, lkpd-samakan, observasi-editor) membungkus `bkBack` untuk pemeriksaan draf yang belum disimpan. Pembungkus itu berjalan lebih dulu; barisnya tetap ada di tabel agar nama tujuan benar.

## Kapan tombol tampil
| Keadaan | Tombol |
|---|---|
| Beranda | tidak ada |
| Halaman utama sebuah menu | `‹ Beranda` |
| Halaman dalam (detail, rekap, hub, pratinjau) | `‹ <tingkat di atasnya>`, mis. `‹ Daftar LKPD`, `‹ Kelola unit`, `‹ Absensi` |
| Formulir/editor (soal, LKPD, unit UKK, PKL, observasi) | tidak ada; memakai Batal/Simpan di formulir, back HP tetap berfungsi dengan konfirmasi |
| Layar penilaian dan hasil penilaian | tombol Kembali sendiri (memeriksa isian belum disimpan) |
| Siswa sedang ujian | tidak ada; back HP dinonaktifkan |

## Yang dihapus dari halaman (karena ganda)
`lka-close`, `lks-list`, `lkc-list`, `ukm-list`, `ukm-prev-close`, `lk-back`, `ob-back`, `obu-back`, `kp-back`, `abback`, `al-batal`, serta tombol `Kembali` (`data-bs="home"`) di Riwayat, Atur latihan, Hasil, dan hasil CBT. Tombol `Kembali` pada soal berurutan diganti nama menjadi **Sebelumnya** karena itu bukan navigasi halaman.

Sengaja dipertahankan: `Kembali` pada layar gagal kirim CBT (back HP dinonaktifkan selama kirim), layar penilaian/hasil, `Batal` di formulir, `Sebelumnya/Berikutnya` pada soal, `Kembalikan bawaan` (reset), dan sakelar `Kembali ke daftar soal`.

## Menambah halaman dalam baru
1. Tambahkan satu baris di `BK_LANGKAH` (sebelum baris Beranda): predikat `a`, nama tujuan `l`, dan `n` (boleh `bkKlik('data-act','nama-aksi')` memakai handler yang sudah ada).
2. Jangan membuat tombol Kembali di halaman itu.
3. Jalankan `node tools/uji-back.mjs`; uji ini juga memeriksa bahwa handler yang dipanggil `bkKlik` masih ada.

Uji: `tools/uji-back.mjs`.
