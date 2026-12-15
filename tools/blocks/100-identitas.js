// 100 — identitas sekolah benar + perbaikan teks PDF tumpang tindih.
// Dibuat oleh tools/gen-100-identitas.js (konteks kiri unik, jangan diedit tangan).
//
// 1) Kepala sekolah: SD Negeri Klumprit 04, Kecamatan Nusawungu, Kabupaten Cilacap,
//    NPSN 20301194 (sebelumnya salah: Sukoharjo/Mojolaban, NPSN 201031102005).
// 2) Teks jsPDF "Tuntas Belajar (≥ 70)" & "KKM ≥ 70": karakter ≥ tidak ada di WinAnsi,
//    jsPDF menulisnya UTF-16BE sehingga renderer PDF membaca byte per byte -> label
//    "Tuntas Belajar" tumpang tindih dengan nilai "n / m Siswa". Diganti ">=".

must(
  "kop-pemkab-1",
  ">PEMERINTAH KABUPATEN SUKOHARJO",
  ">PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-2",
  ",m.setFont(\"Helvetica\",\"bold\"),m.setFontSize(11),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN SUKOHARJO",
  ",m.setFont(\"Helvetica\",\"bold\"),m.setFontSize(11),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-3",
  "A.text(\"PEMERINTAH KABUPATEN SUKOHARJO",
  "A.text(\"PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-4",
  "1),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN SUKOHARJO",
  "1),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-5",
  "q.text(\"PEMERINTAH KABUPATEN SUKOHARJO",
  "q.text(\"PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-6",
  "PEMERINTAH KABUPATEN SUKOHARJO",
  "PEMERINTAH KABUPATEN CILACAP"
);

must(
  "kop-pemkab-jsx",
  "Pemerintah Kabupaten Sukoharjo",
  "Pemerintah Kabupaten Cilacap"
);

must(
  "kop-sub-npsn-1",
  "(\"Mojolaban, Kabupaten Sukoharjo • Akreditasi A • NSS / NPSN 201031102005",
  "(\"Nusawungu, Kabupaten Cilacap • Akreditasi A • NPSN 20301194"
);

must(
  "kop-sub-npsn-2",
  "Mojolaban, Kabupaten Sukoharjo • Akreditasi A • NSS / NPSN 201031102005",
  "Nusawungu, Kabupaten Cilacap • Akreditasi A • NPSN 20301194"
);

must(
  "alamat-1",
  ">Alamat: Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)",
  ">Alamat: Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah"
);

must(
  "alamat-2",
  ",m.setFont(\"Helvetica\",\"bold\"),m.setFontSize(11),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN CILACAP\",105,14,{align:\"center\"}),m.text(\"DINAS PENDIDIKAN DAN KEBUDAYAAN\",105,19,{align:\"center\"}),m.setFontSize(13),m.text(\"SD NEGERI KLUMPRIT 04\",105,25,{align:\"center\"}),m.setFont(\"Helvetica\",\"normal\"),m.setFontSize(8.5),m.setTextColor(100,116,139),m.text(\"Alamat: Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)",
  ",m.setFont(\"Helvetica\",\"bold\"),m.setFontSize(11),m.setTextColor(30,41,59),m.text(\"PEMERINTAH KABUPATEN CILACAP\",105,14,{align:\"center\"}),m.text(\"DINAS PENDIDIKAN DAN KEBUDAYAAN\",105,19,{align:\"center\"}),m.setFontSize(13),m.text(\"SD NEGERI KLUMPRIT 04\",105,25,{align:\"center\"}),m.setFont(\"Helvetica\",\"normal\"),m.setFontSize(8.5),m.setTextColor(100,116,139),m.text(\"Alamat: Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah"
);

must(
  "alamat-3",
  "A.text(\"Alamat: Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)",
  "A.text(\"Alamat: Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah"
);

must(
  "alamat-4",
  "m.text(\"Alamat: Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)",
  "m.text(\"Alamat: Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah"
);

must(
  "alamat-5",
  "Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)",
  "Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah"
);

must(
  "ttd-pdf-1",
  "8),m.text(\"Mojolaban, \"+new Date()",
  "8),m.text(\"Cilacap, \"+new Date()"
);

must(
  "ttd-pdf-2",
  "A.text(\"Mojolaban, \"+new Date()",
  "A.text(\"Cilacap, \"+new Date()"
);

must(
  "ttd-pdf-3",
  "at+35),m.text(\"Mojolaban, \"+new Date()",
  "at+35),m.text(\"Cilacap, \"+new Date()"
);

must(
  "ttd-pdf-4",
  "t+35),m.text(\"Mojolaban, \"+new Date()",
  "t+35),m.text(\"Cilacap, \"+new Date()"
);

must(
  "ttd-pdf-5",
  "q.text(\"Mojolaban, \"+new Date()",
  "q.text(\"Cilacap, \"+new Date()"
);

must(
  "ttd-pdf-6",
  "Mojolaban, \"+new Date()",
  "Cilacap, \"+new Date()"
);

must(
  "ttd-print",
  "Sukoharjo, ${new Date()",
  "Cilacap, ${new Date()"
);

must(
  "ttd-jsx",
  "[\"Sukoharjo, \",new Date(oo)",
  "[\"Cilacap, \",new Date(oo)"
);

must(
  "footer-report",
  "AT-STP-SDN04-MOJOLABAN",
  "AT-STP-SDN04-NUSAWUNGU"
);

must(
  "lembaga-backup",
  "lembaga:\"SD Negeri Klumprit 04 Mojolaban\"",
  "lembaga:\"SD Negeri Klumprit 04, Kec. Nusawungu, Kab. Cilacap\""
);

must(
  "tuntas-pdf-1",
  "m.text(\"Tuntas Belajar (≥ 70)",
  "m.text(\"Tuntas Belajar (>= 70)"
);

must(
  "tuntas-pdf-2",
  "Tuntas Belajar (≥ 70)",
  "Tuntas Belajar (>= 70)"
);

must(
  "rekomendasi-kkm-1",
  "e}%) telah mencapai ketuntasan ketetapan KKM ≥ 70",
  "e}%) telah mencapai ketuntasan ketetapan KKM >= 70"
);

must(
  "rekomendasi-kkm-2",
  "ketetapan KKM ≥ 70",
  "ketetapan KKM >= 70"
);

