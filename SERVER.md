# Server Sendiri (Firebase) — Panduan Singkat

Aplikasi ini **tidak menyimpan kredensial tulis** di dalam kode. Semua penyimpanan
ke "Server Sekolah" memakai login Google guru yang sudah ada di aplikasi, dan hak
tulis diatur oleh aturan keamanan Firestore.

## 0. Domain yang diizinkan (wajib untuk login Google)

Login Google memakai Firebase Auth proyek `impactful-curve-v07pf`. Domain
aplikasi harus terdaftar di **Firebase Console → Authentication → Settings →
Authorized domains**:

- `koreksi-ljk-sdn-klumprit-04.vercel.app` (produksi)
- `localhost` (uji lokal, biasanya sudah ada)

Daftar domain yang saat ini diizinkan bisa dilihat lewat API publik Firebase
(pakai API key web yang memang ada di aplikasi):

```
https://identitytoolkit.googleapis.com/v1/projects?key=AIzaSyBGeOYpt4qLXBTgcNqN2p38_PSABIJpekM
```

## 1. Siapkan Firestore

1. Buka [Firebase Console](https://console.firebase.google.com/) → proyek yang
   dipakai aplikasi (`impactful-curve-v07pf`, sudah tertanam di aplikasi).
2. **Firestore Database** → *Create database* → mode **Production** → pilih region
   terdekat (mis. `asia-southeast2` / Jakarta).
3. **Authentication → Sign-in method** → aktifkan **Google**.
4. **Authentication → Settings → Authorized domains** → tambahkan
   `koreksi-ljk-sdn-klumprit-04.vercel.app` (dan `localhost` bila uji lokal).
   Tanpa langkah ini, login Google gagal dengan
   `Firebase: Error (auth/unauthorized-domain)` dan aplikasi menampilkan pesan
   yang menyebut domain mana yang harus didaftarkan.
5. **Firestore → Rules** → tempel isi `firestore.rules` dari repo ini, ganti
   daftar email guru dengan email sebenarnya, lalu *Publish*.

## 2. Pakai di aplikasi

Tab **Impor/Ekspor** → kartu **☁️ Integrasi Google Cloud Workspace & Backup** →
blok **🏫 Server Sekolah**:

| Tombol | Fungsi |
| --- | --- |
| 🆕 Kode Baru | membuat kode kelas, mis. `SDN04-7K2M9Q` |
| 📡 Deteksi Server | memeriksa Firestore terjangkau + status login Google |
| ⬆️ Unggah ke Server | menyimpan siswa, nilai, kunci jawaban, pengaturan, bank soal |
| ⬇️ Unduh dari Server | mengambil data kelas (HP kedua / komputer lain) |
| Gabung | memakai kode kelas dari guru lain |

Tanpa kode kelas, aplikasi tetap berjalan sepenuhnya luring (localStorage +
sinkron Google Drive seperti sebelumnya). Tidak ada fitur yang dihapus.

## 3. Struktur data

```
sdn04_kelas/{KODE6}
  aplikasi, versi, diperbarui, kode
  siswa:   [{nama, nisn, kelas, ...}]
  nilai:   [...]
  kunci:   "ABCDE..."
  settings:{pg, uraian}
  bank:    [...]
```

Endpoint yang dipakai: `firestore.googleapis.com/v1/projects/.../documents/sdn04_kelas/{KODE6}`
(dengan `Authorization: Bearer <ID token Google>` untuk tulis).
