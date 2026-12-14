# Multi Jawaban untuk LJK SDN Klumprit 04

Patch ini menambahkan dukungan **lebih dari satu pilihan jawaban pada satu nomor
soal pilihan ganda** (mis. nomor 6 = A, B, C atau nomor 29 = A dan C), lalu
membangun ulang `index.html`.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` | aplikasi hasil build (siap dipakai / diunggah) |
| `tools/base.html` | salinan index.html asli, sumber patch (jangan diubah) |
| `tools/app.js` | ekstrak `<script type="module">` dari base.html, untuk pencarian anchor |
| `tools/helpers.js` | fungsi `SDN04_*` (parse, normalisasi, cek jawaban) |
| `tools/blocks/*.js` | daftar edit (`must(nama, cari, ganti)`, anchor harus unik) |
| `tools/gen-0*.py` | pembuat berkas blok dari potongan `tools/app.js` |
| `tools/patch.js` | penerap blok → `tools/index.patched.html` **dan** `index.html` |
| `tools/check.js` | pemeriksa sintaks (acorn) hasil build |

## Perintah

```bash
npm i                      # jsdom + acorn (hanya untuk pengujian)
python3 tools/gen-070.py   # bila blok perlu dibuat ulang
node tools/patch.js        # menulis index.html
node tools/check.js        # PARSE OK
```

## Pengujian

```bash
node tools/t-core.js     # kunci 5 nomor + perhitungan nilai
node tools/t-e2e.js      # enam lembar kunci PJOK kelas I–VI (34 nomor multi)
node tools/t-save.js     # siswa → simpan nilai → peringkat
node tools/t-ui.js       # papan huruf + tombol "Multi Jawaban"
node tools/t-scan.js     # halaman Scan LJK
node tools/t-views.js    # kartu analisis jawaban per nomor
node tools/t-compare.js  # perbandingan LJK 2 siswa
node tools/t-legacy.js   # data lama tanpa pemisah "-" tetap terbaca
node tools/t-pdfsrc.js   # ekspor PDF & penjaga "jawaban belum lengkap"
```

Catatan: `Not implemented: navigation to another Document` dan peringatan
`chart width/height` berasal dari jsdom, bukan dari aplikasi.

## Format penyimpanan jawaban

Satu nomor = satu kolom, dipisah `-`:

```
B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-AB-D-B-A-C-D-B-A-C-D-B-A-ABCDE-D-B-A
```

* `-` berarti kosong / dilewati.
* `ABC` berarti nomor itu dijawab A, B, dan C (urutan tidak penting: `CA` = `AC`).
* Nomor dianggap benar hanya bila **seluruh** pilihan sama dengan kunci.
* Kunci lama berupa rentetan tanpa pemisah (`BABCD...`) tetap dibaca, dan hasil
  simpan baru memakai format `-` di atas.

## Masukan yang diterima saat mengetik / menempel

| Yang diketik | Hasil |
| --- | --- |
| `A B CD E` | nomor 1=A, 2=B, 3=CD, 4=E |
| `A-B-CD` | sama seperti di atas |
| `ABCCD+E` | nomor 1=A, 2=B, 3=C, 4=CD, 5=E |
| `A, B, C` | satu nomor berisi A+B+C |
| `A dan C` | satu nomor berisi A+C |
| `Semua benar` | A+B+C+D+E |
| `1. B  6. A, B, C  11. C` | tempel langsung dari lembar kunci; nomor lain kosong |

## Tautan

* Aplikasi online: <https://koreksi-ljk-sdn-klumprit-04.vercel.app>
* Berkas `index.html`: <https://github.com/Putra1996/Sistem_Koreksi_LJK_SDN_Klumprit04/blob/arena/ac2bd619-sistem-koreksi-ljk-sdn-klumpri/index.html>
* Unduh langsung: <https://github.com/Putra1996/Sistem_Koreksi_LJK_SDN_Klumprit04/raw/arena/ac2bd619-sistem-koreksi-ljk-sdn-klumpri/index.html>

Deploy memakai Vercel (proyek `koreksi-ljk-sdn-klumprit-04`, branch
`arena/ac2bd619-sistem-koreksi-ljk-sdn-klumpri`) dengan `vercel.json` statis:
`outputDirectory: "."`, tanpa build & install command. Integrasi git Vercel
untuk proyek ini disetel *no automatic deployment*, jadi setelah push perlu
deploy ulang manual dari dashboard Vercel (atau lewat API).
