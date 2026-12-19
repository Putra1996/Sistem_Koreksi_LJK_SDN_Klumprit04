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
node tools/t-counts.js   # input jumlah soal PG & uraian di halaman kunci
node tools/t-sync.js     # unduhan otomatis mati + kartu sinkron antar perangkat
node tools/t-guard.js    # banner cadangan tidak menutupi layar + penjaga error
node tools/t-blank.js    # data rusak/kosong tetap menampilkan dashboard
node tools/t-delete.js   # siswa terhapus tidak kembali; incognito mulai kosong
node tools/t-embed.js    # snapshot tertanam di index.html harus kosong
node tools/t-loginmsg.js # pesan login Google (termasuk auth/unauthorized-domain)
node tools/check-strict.js  # tidak ada assignment implisit (penyebab layar putih di browser)
```

Catatan: `Not implemented: navigation to another Document` dan peringatan
`chart width/height` berasal dari jsdom, bukan dari aplikasi.

## Anti layar putih

Beberapa penyebab layar putih kosong sudah ditutup:

- **Data rusak/kosong** (`sdn04_nilai`, `sdn04_siswa`, `sdn04_pengaturan`, JSON
  tidak valid) dibersihkan saat dibuka, bukan dibiarkan membuat React gagal
  render. `Total Siswa` dan daftar siswa kini tetap tampil.
- **Penjaga error**: kalau ada bagian tampilan yang gagal dirender, muncul panel
  "Tampilan gagal dimuat" dengan tombol *Muat Ulang* dan *Bersihkan Data Lokal*,
  bukan halaman kosong.
- **Panel darurat** (12 detik): kalau skrip utama lambat/gagal dimuat (internet
  lambat, CDN diblokir), muncul pesan + tombol muat ulang di dalam halaman.
- **Banner cadangan** tidak lagi muncul terus-menerus di atas dashboard; data
  dari cadangan otomatis hanya dipulihkan bila data utama kosong, tanpa reload.
- **Grafik distribusi nilai** memakai grafik batang CSS, tidak lagi bergantung
  pada `ResizeObserver` (penyebab `width(-1)/height(-1)` di WebView lama).
- **Mode tanpa penyimpanan terdeteksi**: berkas `index.html` yang dibuka langsung
  (klik dua kali, alamat `file://`) atau mode privat tidak mengizinkan
  `localStorage`/`sessionStorage` — dulu ini membuat seluruh halaman putih. Kini
  aplikasi memakai penyimpanan sementara di memori dan menampilkan peringatan
  agar guru mengunduh cadangan JSON.
- **Berkas hasil "Unduh File HTML Utama"** diubah menjadi skrip biasa (bukan
  `type="module"` yang diblokir di `file://`) sehingga tetap tampil saat dibuka
  offline tanpa server.

## Riwayat perbaikan layar putih

Dua bug nyata yang sudah diperbaiki (keduanya membuat halaman benar-benar kosong):

1. **`SdToken is not defined`** — fungsi sinkron Google Drive ditulis sebagai
   `SdToken=async()=>{...}` (tanpa `var`). Di jsdom (non-strict) ini lolos, tetapi
   berkas modul ES di browser berjalan **strict mode**, sehingga seluruh skrip
   berhenti dengan `ReferenceError` sebelum React menggambar apa pun. Sekarang
   memakai `var` dan dijaga oleh `node tools/check-strict.js` (acorn: mencari
   assignment implisit).
2. **Penyimpanan diblokir** — `WebkitUserdata`/mode privat/`file://` membuat
   `localStorage`/`sessionStorage` melempar `SecurityError` saat React membaca
   tema. Aplikasi kini memasang penyimpanan sementara di memori dan tetap tampil.

Selain itu ada jaring pengaman: penjaga error React (panel "Tampilan gagal
dimuat" + pesan error), panel darurat setelah 12 detik, serta grafis batang CSS
pengganti donat recharts.

## Tanpa unduhan otomatis

Sejak versi ini aplikasi **tidak lagi mengunduh file .json sendiri** setiap kali
dibuka (dulu memicu "Auto_Backup_24Jam_...json" di folder Download). Cadangan
lokal tetap dibuat diam-diam di `localStorage` (`sdn04_auto_backup`) setiap 5
menit, dan file cadangan hanya diunduh kalau tombol unduh ditekan sendiri.

## Server sekolah sendiri (Firebase Firestore)

Tab **⚙ Impor/Ekspor & Cadangan** → kartu Google Cloud Workspace punya blok
**🏫 Server Sekolah**:

- **🆕 Kode Baru** membuat kode kelas (`SDN04-XXXXXX`) yang disimpan di perangkat.
- **📡 Deteksi Server** memeriksa Firestore bisa dijangkau + login Google aktif.
- **⬆️ Unggah ke Server** menyimpan siswa, nilai, kunci, pengaturan, bank soal ke
  dokumen `sdn04_kelas/{kode}`.
- **⬇️ Unduh dari Server** mengambil data kelas di perangkat lain.
- Kolom **Gabung** untuk memakai kode kelas milik guru lain.

Tidak ada kredensial tulis di dalam aplikasi: penyimpanan memakai ID token
Google dari login yang sudah ada, dan hak tulis diatur oleh `firestore.rules`
(hanya email guru terdaftar). Langkah pengaturan Firestore ada di
[`SERVER.md`](SERVER.md). Tanpa kode kelas, aplikasi tetap berjalan luring
seperti sebelumnya; sinkron Google Drive tidak berubah.

## Login Google & `auth/unauthorized-domain`

Login Google memakai Firebase Auth proyek `impactful-curve-v07pf`. Bila domain
aplikasi belum terdaftar di **Firebase Console → Authentication → Settings →
Authorized domains**, login gagal dengan `Firebase: Error
(auth/unauthorized-domain)`. Aplikasi kini menjelaskan penyebabnya dan menyebut
domain yang perlu didaftarkan (`tools/blocks/098-login-pesan.js`, uji
`tools/t-loginmsg.js`). Daftar domain yang diizinkan saat ini bisa dibaca di
`https://identitytoolkit.googleapis.com/v1/projects?key=AIzaSyBGeOYpt4qLXBTgcNqN2p38_PSABIJpekM`.

## Data yang dihapus tidak kembali saat refresh

Sebelumnya, daftar siswa yang sudah dikosongkan muncul lagi setelah halaman
dimuat ulang. Penyebabnya dua hal di bundel lama:

1. `<script id="sdn04-embedded-state">` (snapshot 151 siswa dari berkas ekspor
   awal) disalin ke `localStorage` pada setiap kali halaman dimuat, tanpa syarat.
2. Pemulih cadangan otomatis (`sdn04_auto_backup`) ikut mengembalikan data saat
   daftar siswa kosong — termasuk saat dikosongkan dengan sengaja.

Perbaikan (`tools/blocks/097-data-delete.js`):

- Snapshot tertanam hanya dipakai **sekali** (`sdn04_embedded_used`), dan hanya
  bila perangkat belum punya `sdn04_siswa`/`sdn04_nilai` sama sekali (perangkat
  baru). Setelah itu ia tidak pernah menimpa apa pun.
- Cadangan otomatis hanya dipulihkan pada perangkat baru yang belum punya kunci
  data; bila `sdn04_siswa`/`sdn04_nilai` ada (termasuk berisi `[]`), tidak
  dipulihkan.
- Snapshot tertanam `<script id="sdn04-embedded-state">` di **index.html sudah
  dikosongkan** (`siswa: []`, `nilai: []`, `kunci: ""`) memakai
  `node tools/blank-embed.js`. Jadi mode incognito, HP siswa, atau perangkat lain
  mulai dari daftar kosong dan data hanya masuk lewat impor / unduh dari server /
  Drive. Snapshot lama 151 siswa + kunci contoh tidak lagi ikut terbawa.
- Uji: `tools/t-delete.js` (hapus lewat UI → refresh → tetap kosong; perangkat
  baru / incognito mulai kosong) dan `tools/t-embed.js` (memeriksa isi snapshot
  di `index.html` dan `tools/index.patched.html`).

## Sinkron nilai antar perangkat

Tab **⚙ Impor/Ekspor & Cadangan** punya kartu **🔄 Sinkron Nilai Antar Perangkat**:

1. Di perangkat pertama (mis. laptop), klik **⬆️ Simpan ke Drive** — data siswa,
   nilai, kunci, dan jumlah soal dikirim ke akun Google guru sebagai satu file
   tetap bernama `SDN04_DATA_KELAS.json` (file ditimpa, tidak menumpuk).
2. Di perangkat lain (mis. HP), buka aplikasi yang sama, klik **Login Google**
   dengan **akun yang sama**, lalu **⬇️ Muat dari Drive**.

Data yang dikirim: daftar siswa, seluruh rekaman nilai, kunci jawaban, bank kunci,
serta jumlah soal PG/uraian. Karena memakai `drive.file`, aplikasi hanya bisa
melihat file yang dibuatnya sendiri. Pakai kata sandi akun Google yang kuat —
siapa pun yang bisa login ke akun itu bisa membuka data nilai.

## Jumlah soal per kelas

Setiap kelas (Kelas 1–6) punya komposisi ujian sendiri, jadi jumlah soal PG,
jumlah soal uraian, dan **bobot per butir uraian** diatur terpisah per kelas.
Pilih kelas aktif lewat daftar **Kelas** di kartu **⚙ Atur Jumlah Soal Aktif**
(tab ⚙ Impor/Ekspor & Cadangan) atau lewat daftar **Simpan/Muat untuk Kelas**
di kartu **🗝 Kelola Kunci Jawaban**. Saat memilih siswa di menu
**✏ Koreksi & Nilai**, kelas aktif otomatis mengikuti kelas siswa tersebut.

Di kartu **🗝 Kelola Kunci Jawaban** ada kotak **📝 Jumlah Soal Satu Kelas · Kelas N**
berisi:

* **Jumlah Soal PG** — 1 sampai 100 butir. Menentukan panjang kunci, jumlah kolom
  "PER NOMOR", target penghitung "Terisi: n / N nomor", dan pembagi nilai PG.
* **Jumlah Soal Uraian** — 0 sampai 20 butir.
* **Bobot per butir uraian** — 1 sampai 100 poin (bawaan 3). Total bobot uraian =
  bobot × jumlah uraian, dan nilai maksimal = jumlah PG + bobot × jumlah uraian
  (tertulis di sebelah judul kotak dan di ringkasan tiap kelas pada tab ⚙).

Tombol **⚡ Simpan Jumlah Soal** (atau **⚡ Simpan Konfigurasi** di tab ⚙)
menyimpan pengaturan kelas aktif ke `localStorage`:

```json
{
  "pg": 30, "uraian": 5, "bobot": 3,
  "kelas": {
    "Kelas 1": { "pg": 12, "uraian": 3, "bobot": 6 },
    "Kelas 2": { "pg": 8,  "uraian": 2, "bobot": 5 }
  }
}
```

Data lama yang hanya berisi `{pg, uraian}` (satu kelas) tetap terbaca dan
diterapkan ke semua kelas dengan bobot bawaan 3 poin/butir, jadi tidak ada
pengaturan yang hilang setelah pembaruan. Nilai `0` pada kolom uraian tetap
dipulihkan. Pengaturan per kelas ikut terkirim pada ekspor JSON, sinkron Drive,
server sekolah, dan cadangan otomatis.

Contoh: Kelas 4 diatur PG 25, uraian 5, bobot 4 → nilai maksimal
25 + 5 × 4 = **45 poin**; siswa dengan 25 PG benar dan skor uraian 16 mendapat
(25 + 16) / 45 × 100 = 91,1. Di menu Koreksi, tiap butir uraian punya kotak
skor dan kotak maksimal yang mengikuti bobot kelas tersebut, jadi skor tiap
butir bisa dirinci sampai bobot penuh.

## Nilai otomatis ke e-Rapor SD 2025.1

Setelah nilai disimpan, data bisa langsung masuk **e-Rapor SD 2025.1**
(mis. `https://localhost:5732` di komputer guru) **tanpa impor manual**.
Cara kerjanya memakai alur resmi e-Rapor: *login → Import Nilai Rapor →
Download Format Nilai → isi NILAI RAPOR + T/R per TP → unggah*; deskripsi
capaian tertinggi/terendah digenerate e-Rapor seperti input manual.

1. **Pasang bridge sekali** di komputer e-Rapor — ikuti
   [`erapor-bridge/README.md`](erapor-bridge/README.md)
   (butuh Node.js ≥ 18: `copy config.example.json config.json`, isi akun
   e-Rapor, `npm install`, `node server.js`).
2. Buka aplikasi → tab **⚙ Impor/Ekspor & Cadangan** → kartu
   **🎓 e-Rapor SD 2025.1 — kirim nilai otomatis**:
   * centang **Aktifkan pengiriman otomatis ke e-Rapor**,
   * klik **🔍 Uji Koneksi e-Rapor** — daftar **kelas** & **mata pelajaran**
     e-Rapor muncul di dropdown (hasil `GET /probe`), lalu pilih yang sesuai,
   * atur **Ambang TP**: nilai ≥ ambang → kolom TP diisi `T`, selain itu `R`
     (bawaan 70).
3. Setiap **Simpan Nilai Siswa**, seluruh nilai kelas + mapel aktif dikirim ke
   `POST http://localhost:8787/sync` berisi `{kelas, mapel, tpMin,
   siswa:[{nisn, nama, nilai}]}`. Bridge mengisi format e-Rapor per NISN
   (impor menimpa — kirim ulang aman) lalu menampilkan hasilnya sebagai toast
   (`🎓 … otomatis masuk e-Rapor — n siswa terimpor`).

Catatan:

* **Bridge mati? Aplikasi tetap seperti biasa.** Nilai tersimpan lokal, hanya
  muncul info `Bridge e-Rapor tidak aktif — nilai tetap tersimpan lokal`.
  Sakelar default **MATI**, jadi pengguna yang tidak memakai e-Rapor tidak
  terpengaruh sama sekali (nol panggilan jaringan).
* Bridge hanya menjawab `Access-Control-Allow-Origin` +
  `Access-Control-Allow-Private-Network` sehingga halaman https Vercel boleh
  memanggil `http://localhost:8787` (Chrome/Edge/Firefox).
* Kredensial e-Rapor disimpan di `config.json` komputer sekolah (git-ignored),
  bukan di web. Uji dulu lewat <http://localhost:8787/probe> — kalau `ok:false`,
  pesan `error` menjelaskan langkah mana yang perlu disesuaikan.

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
* Berkas `index.html`: <https://github.com/Putra1996/Sistem_Koreksi_LJK_SDN_Klumprit04/blob/arena/9866734f-sistem-koreksi-ljk-sdn-klumpri/index.html>
* Unduh langsung: <https://github.com/Putra1996/Sistem_Koreksi_LJK_SDN_Klumprit04/raw/arena/9866734f-sistem-koreksi-ljk-sdn-klumpri/index.html>

Deploy memakai Vercel (proyek `koreksi-ljk-sdn-klumprit-04`, branch
`arena/9866734f-sistem-koreksi-ljk-sdn-klumpri`) dengan `vercel.json` statis:
`outputDirectory: "."`, tanpa build & install command. Integrasi git Vercel
untuk proyek ini disetel *no automatic deployment*, jadi setelah push perlu
deploy ulang manual dari dashboard Vercel (atau lewat API).
