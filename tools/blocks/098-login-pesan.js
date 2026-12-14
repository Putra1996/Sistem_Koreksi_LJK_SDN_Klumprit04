// 098 — pesan jelas saat login Google ditolak Firebase (auth/unauthorized-domain).
// Penyebab paling umum: domain aplikasi (mis. koreksi-ljk-sdn-klumprit-04.vercel.app)
// belum ditambahkan di Firebase Console → Authentication → Settings → Authorized domains.
// Perbaikan ini tidak mengubah alur login; hanya menjelaskan penyebab + langkah perbaikan
// dan memberi tahu domain mana yang harus didaftarkan.

must(
  'google-login-pesan-domain',
  "}catch(m){console.error(\"Login error:\",m),ft(`\u274c Gagal masuk Google: ${m.message||m}`,\"error\")}finally{no(!1)}return null},rl=async()=>{",
  "}catch(m){console.error(\"Login error:\",m);var __msg=(m&&m.message)||String(m);if(/auth\\/unauthorized-domain/i.test(__msg)){ft(\"\u274c Gagal masuk Google: domain \\\"\"+location.hostname+\"\\\" belum diizinkan di Firebase. Tambahkan domain ini di Firebase Console \u2192 Authentication \u2192 Settings \u2192 Authorized domains, lalu muat ulang.\",\"error\");}else if(/auth\\/operation-not-allowed/i.test(__msg)){ft(\"\u274c Gagal masuk Google: provider Google belum diaktifkan di Firebase Console \u2192 Authentication \u2192 Sign-in method.\",\"error\");}else if(/auth\\/popup-blocked|popup/i.test(__msg)){ft(\"\u274c Gagal masuk Google: jendela login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.\",\"error\");}else if(/auth\\/unauthorized|invalid_client|403/i.test(__msg)){ft(\"\u274c Gagal masuk Google: server menolak akun ini. Pastikan email guru terdaftar di aturan Firestore dan provider Google aktif.\",\"error\");}else{ft(\"\u274c Gagal masuk Google: \"+__msg,\"error\")}}finally{no(!1)}return null},rl=async()=>{"
);

// Kode login lewat redirect (bila popup diblokir) tidak dipakai fitur ini;
// tetap pakai popup agar token akses Drive dikembalikan langsung.