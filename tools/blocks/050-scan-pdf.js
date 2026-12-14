// Scan (LJK) page + PDF report: multi-answer aware.

must(
  "scan-strip",
  "uppercase break-all\",children:$e.map((m,A)=>{const D=[\"A\",\"B\",\"C\",\"D\",\"E\",\"-\"].includes(m);",
  "uppercase break-all\",children:$e.map((m,A)=>{const D=!SDN04_IS_EMPTY(m);");

must(
  "scan-strip-text",
  "children:m},A)})}),$e.some(m=>![\"A\",\"B\",\"C\",\"D\",\"E\",\"-\"].includes(m))",
  "children:SDN04_ANS(m)},A)})}),$e.some(function(m){return SDN04_IS_EMPTY(m)})");

must(
  "scan-strip-title",
  "title:D?\"\":`Karakter aneh \"${m}\" terdeteksi! Klik pada kotak nomor di bawah untuk mengoreksinya.`",
  "title:D?\"\":`Nomor ini belum terbaca. Klik kotak bernomor di bawah untuk mengisinya.`");

must(
  "scan-banner",
  "children:\"Beberapa karakter hasil pembacaan bukan huruf pilihan ganda yang valid (A, B, C, D, E, -). Klik langsung pada kotak kuning di bawah untuk memperbaikinya.\"",
  "children:\"Ada nomor yang belum terbaca. Klik kotak bernomor di bawah untuk mengisinya; bila satu soal punya beberapa jawaban benar, tulis A+C.\"");

must(
  "scan-grid",
  "children:$e.map((m,A)=>{const D=[\"A\",\"B\",\"C\",\"D\",\"E\",\"-\"].includes(m);return g.jsxs(\"button\",{type:\"button\",onClick:()=>{const V=prompt(`Koreksi jawaban nomor ${A+1} (Ketik A/B/C/D/E atau -):`,m);",
  "children:$e.map((m,A)=>{const D=!SDN04_IS_EMPTY(m);return g.jsxs(\"button\",{type:\"button\",onClick:()=>{const V=prompt(`Koreksi jawaban nomor ${A+1} (ketik A-E; gabung dengan + mis. A+C; - untuk kosong):`,SDN04_ANS(m));");

must(
  "scan-grid-apply",
  "if(V!==null){const ne=V.toUpperCase().replace(/[^ABCDE-]/g,\"\").trim(),q=ne?ne[0]:\"-\",X=[...$e];X[A]=q,He(X),ft(`Nomor ${A+1} berhasil diubah menjadi ${q}!`,\"success\")}",
  "if(V!==null){const q=SDN04_CANON(SDN04_SANITIZE(V)),X=SDN04_SPLIT(SDN04_JOIN($e),Math.max(F,SDN04_KEYLEN(SDN04_JOIN($e))));X[A]=q,He(X),ft(`Nomor ${A+1} diubah menjadi ${SDN04_ANS(q)}!`,\"success\")}");

must(
  "scan-grid-cell",
  "children:[g.jsxs(\"span\",{className:\"text-[9px] text-slate-400 dark:text-zinc-500 block font-bold leading-none mb-1\",children:[\"No \",A+1]}),g.jsx(\"span\",{className:`text-base font-black ${D?\"text-slate-800 dark:text-zinc-100\":\"text-amber-600 dark:text-amber-400\"}`,children:m}",
  "children:[g.jsxs(\"span\",{className:\"text-[9px] text-slate-400 dark:text-zinc-500 block font-bold leading-none mb-1\",children:[\"No \",A+1]}),g.jsx(\"span\",{className:`text-base font-black ${D?\"text-slate-800 dark:text-zinc-100\":\"text-amber-600 dark:text-amber-400\"}`,children:SDN04_ANS(m)}");

must(
  "scan-hint",
  "children:\"Cukup klik nomor di atas jika ada karakter aneh seperti tanda tanya (?) atau simbol angka. Koreksi Anda akan disimpan ke sistem setelah mengetuk tombol hijau di bawah.\"",
  "children:\"Klik nomor di atas bila hasil pindai salah baca. Bila satu soal punya lebih dari satu jawaban benar, tulis dengan tanda + (mis. A+C). Koreksi disimpan setelah menekan tombol hijau di bawah.\"");

must(
  "scan-apply",
  "Bd=()=>{const m=$e.join(\"\").padEnd(F,\"-\");tt(m);",
  "Bd=()=>{const m=SDN04_PAD(SDN04_JOIN($e),F);tt(m);");

must(
  "pdf-chip-salah",
  "\" Salah (\",F-jr.pg-(((qe=jr.jawabanSiswa)==null?void 0:qe.split(\"-\").length)||1)+1,\")",
  "\" Salah (\",jr.jawabanSiswa?SDN04_SPLIT(jr.jawabanSiswa,F).filter(function(x,i2){var kk=SDN04_ROW(jr.kunciDipakai||\"\",i2);return x!==\"-\"&&!SDN04_CHECK(kk,x)}).length:0,\")");

must(
  "pdf-rows",
  "const Fe=Le+1,qe=ye[Le]||\"-\",Xe=Pe[Le]||\"-\";let Je=\"Salah\",nt=[220,38,38];qe===\"-\"?(Je=\"Lewat\",nt=[100,116,139]):qe===Xe&&(Je=\"Benar\",nt=[16,185,129]);",
  "const Fe=Le+1,qe=SDN04_ROW(ye,Le),Xe=SDN04_ROW(Pe,Le);let Je=\"Salah\",nt=[220,38,38];qe===\"-\"?(Je=\"Lewat\",nt=[100,116,139]):SDN04_CHECK(Xe,qe)&&(Je=\"Benar\",nt=[16,185,129]);");
