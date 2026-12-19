# erapor-bridge — pengirim nilai otomatis ke e-Rapor SD 2025.1

Bridge kecil (Node.js) yang dijalankan **di komputer yang sama dengan e-Rapor**
(mis. `http://localhost:8535`). Halaman [Koreksi LJK SDN Klumprit 04](https://koreksi-ljk-sdn-klumprit-04.vercel.app)
mengirim nilai setelah tombol **Simpan Nilai** ditekan; bridge meneruskannya ke
e-Rapor lewat alur resmi aplikasi: **login → Import Nilai Rapor → Download Format
Nilai → isi (nilai + T/R) → unggah**. Tidak ada impor manual.

## Prasyarat

- Node.js **18 atau lebih baru** di komputer e-Rapor (<https://nodejs.org>, versi LTS).
- e-Rapor SD 2025.1 bisa dibuka dari komputer itu (mis. `http://localhost:8535`).
- Akun e-Rapor untuk guru/wali kelas (atau administrator).

## Pemasangan (sekali saja)

```bat
cd folder-bridge        (erapor-bridge/ dari repo ini)
copy config.example.json config.json
notepad config.json     (isi username & password e-Rapor)
npm install             (hanya sekali, mengunduh paket "xlsx")
node server.js
```

Isi `config.json` yang penting:

| Kunci | Isi |
|---|---|
| `eraporUrl` | Alamat e-Rapor, default `http://localhost:8535` (port bawaan installer SD 2025.1; `https://localhost:5732` juga dicoba oleh `discover`) |
| `username` / `password` | Akun e-Rapor (guru/wali kelas atau administrator) |
| `sekolah` / `semester` | Teks persis seperti di dropdown login (opsional; opsi pertama dipakai bila kosong) |
| `kelas` / `mapel` | Nilai awal pilihan kelas & mata pelajaran (bisa diatur dari aplikasi) |
| `tpMin` | Ambang nilai untuk menandai TP `T` (≥) atau `R` (<), default `70` |
| `port` / `host` | Default `8787` / `127.0.0.1` |

Biarkan `config.json` di komputer sekolah — berkas ini TIDAK di-commit (ada di `.gitignore`).

## Menjalankan saat startup Windows (opsional)

Agar bridge selalu hidup bersama e-Rapor:

```bat
schtasks /create /tn "erapor-bridge" /tr "node C:\path\erapor-bridge\server.js" /sc onlogon /rl limited
```

## Uji koneksi (wajib sekali)

Buka <http://localhost:8787/> → harus `{"ok":true,...}`.
Lalu <http://localhost:8787/probe> → jika `ok:true`, bridge melaporkan daftar
**kelas**, **mata pelajaran**, **kolom TP**, dan status form unggah. Jika `ok:false`,
kirimkan pesan `error`-nya (biasanya pilihan kelas/mapel tidak cocok atau halaman
login berubah) — sesuaikan `config.json` atau kabari untuk penyesuaian.

## Endpoint

| Method | Fungsi |
|---|---|
| `GET /` | Status + konfigurasi (password disembunyikan) |
| `GET /probe` | Uji alur penuh tanpa mengubah data (login + unduh format) |
| `POST /sync` | Terima `{kelas,mapel,tpMin,siswa:[{nisn,nama,nilai}]}` lalu import |
| `GET /log` | 100 log terakhir |

Semua respons menyertakan `Access-Control-Allow-Origin` dan
`Access-Control-Allow-Private-Network: true` sehingga halaman https Vercel boleh
memanggil `http://localhost:8787` dari browser (Chrome/Edge/Firefox).

## Perilaku saat bridge mati

Aplikasi Koreksi LJK **tetap menyimpan nilai seperti biasa**; hanya pesan info
"Bridge e-Rapor tidak aktif" yang muncul. Tidak ada error, tidak ada data hilang.

## Alur data (sinkronisasi)

1. Guru menekan **Simpan Nilai Siswa** di aplikasi.
2. Aplikasi mengirim daftar nilai **seluruh siswa untuk kelas + mapel tersebut** ke `POST /sync`.
3. Bridge login ke e-Rapor (cookie dijaga), membuka **Import Nilai Rapor**,
   memilih kelas & mapel, mengunduh **Format Nilai Kelas ini**.
4. Format diisi: kolom **NILAI RAPOR** = nilai akhir 0–100; setiap kolom **TP** diisi
   `T` bila nilai ≥ `tpMin`, selain itu `R`.
5. File diunggah lewat form import e-Rapor; e-Rapor memprosesnya seperti impor manual
   (deskripsi capaian tertinggi/terendah digenerate e-Rapor dari T/R, sama seperti input manual).
6. Hasil (`imported`, siswa yang tidak cocok, pesan e-Rapor) dikembalikan ke aplikasi
   dan ditampilkan sebagai toast.

## Catatan

- Bridge **hanya** membaca/menulis lewat alur resmi e-Rapor (tidak menyentuh database).
- Kredensial disimpan di `config.json` lokal komputer sekolah, bukan di web.
- Sinkronisasi bersifat idempotent: mengirim ulang data yang sama aman (impor menimpa).
