// 097 — data siswa/nilai yang sudah dihapus tidak boleh muncul kembali saat refresh.
//
// Penyebab lama:
//  a) <script id="sdn04-embedded-state"> (snapshot 151 siswa dari berkas ekspor awal)
//     disalin ke localStorage pada SETIAP pemuatan halaman tanpa syarat. Jadi
//     menekan Hapus pada daftar siswa lalu refresh -> data lama kembali lagi.
//     Kini snapshot hanya dipakai sekali, dan hanya jika perangkat belum punya
//     data sendiri (perangkat baru / cache kosong). Penghapusan dihormati.
//  b) Pemulih cadangan otomatis (sdn04_auto_backup) juga memulihkan data ketika
//     daftar siswa kosong — termasuk saat dikosongkan dengan sengaja. Kini hanya
//     dipulihkan pada perangkat yang benar-benar belum pernah punya data.
//  c) Data kosong yang disimpan (sdn04_siswa=[""]) tetap ditulis apa adanya dan
//     tidak lagi diisi ulang oleh cadangan otomatis.

must('embed-once',
  "T.useEffect(()=>{const m=document.getElementById(\"sdn04-embedded-state\");if(m&&m.textContent)try{const ye=decodeURIComponent(escape(atob(m.textContent.trim()))),Pe=JSON.parse(ye);console.log(\"[DEEP-LOG] Found embedded state in offline file:\",Pe),Pe.siswa&&Array.isArray(Pe.siswa)&&localStorage.setItem(\"sdn04_siswa\",JSON.stringify(Pe.siswa)),Pe.nilai&&Array.isArray(Pe.nilai)&&localStorage.setItem(\"sdn04_nilai\",JSON.stringify(Pe.nilai)),Pe.kunci&&localStorage.setItem(\"sdn04_kunci\",Pe.kunci),Pe.settings&&localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(Pe.settings)),Pe.bank&&localStorage.setItem(\"sdn04_bank_kunci\",JSON.stringify(Pe.bank)),console.log(\"[DEEP-LOG] Embedded state extracted and written to LocalStorage successfully.\")}catch(ye){console.error(\"[DEEP-LOG] Error restoring embedded SDN 04 layout:\",ye)}",
  "T.useEffect(()=>{const m=document.getElementById(\"sdn04-embedded-state\");if(m&&m.textContent)try{const __raw=m.textContent.trim(),ye=decodeURIComponent(escape(atob(__raw))),Pe=JSON.parse(ye);const __k=\"sdn04_embedded_used\";let __fp=0;for(var __i=0;__i<__raw.length;__i+=7)__fp=(__fp*31+__raw.charCodeAt(__i))>>>0;__fp=__raw.length+\":\"+__fp;let __adaSiswa=null,__adaNilai=null;try{__adaSiswa=localStorage.getItem(\"sdn04_siswa\");__adaNilai=localStorage.getItem(\"sdn04_nilai\")}catch(e){}const __belumPernah=__adaSiswa===null&&__adaNilai===null;if(localStorage.getItem(__k)!==__fp&&__belumPernah){Pe.siswa&&Array.isArray(Pe.siswa)&&localStorage.setItem(\"sdn04_siswa\",JSON.stringify(Pe.siswa));Pe.nilai&&Array.isArray(Pe.nilai)&&localStorage.setItem(\"sdn04_nilai\",JSON.stringify(Pe.nilai));Pe.kunci&&localStorage.setItem(\"sdn04_kunci\",Pe.kunci);Pe.settings&&localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(Pe.settings));Pe.bank&&localStorage.setItem(\"sdn04_bank_kunci\",JSON.stringify(Pe.bank));}localStorage.setItem(__k,__fp);}catch(ye){console.error(\"[DEEP-LOG] Error restoring embedded SDN 04 layout:\",ye)}"
);

must('backup-restore-only-new-device',
  "const pe=localStorage.getItem(\"sdn04_auto_backup\");if(pe)try{const ye=JSON.parse(pe),x=__sdnSiswa(ye&&ye.siswa),v=__sdnNilai(ye&&ye.nilai);if(ye&&ye.timestamp&&xe.length===0&&ce.length===0&&!j&&(x.length>0||v.length>0)){x.length&&xi(x),v.length&&Gn(v),ye.kunci&&G(typeof ye.kunci===\"string\"?ye.kunci:String(ye.kunci)),ye.bank&&va(__sdnBank(ye.bank));const st=__sdnSetelan(ye.settings);Z(st.pg),_e(st.uraian),ft(\"\\u267b\\ufe0f Data dipulihkan dari cadangan otomatis terakhir.\",\"info\")}}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)}",
  "const pe=localStorage.getItem(\"sdn04_auto_backup\");if(pe)try{const ye=JSON.parse(pe),x=__sdnSiswa(ye&&ye.siswa),v=__sdnNilai(ye&&ye.nilai);const __kosongBaru=localStorage.getItem(\"sdn04_siswa\")===null&&localStorage.getItem(\"sdn04_nilai\")===null;if(ye&&ye.timestamp&&__kosongBaru&&xe.length===0&&ce.length===0&&!j&&(x.length>0||v.length>0)){x.length&&xi(x),v.length&&Gn(v),ye.kunci&&G(typeof ye.kunci===\"string\"?ye.kunci:String(ye.kunci)),ye.bank&&va(__sdnBank(ye.bank));const st=__sdnSetelan(ye.settings);Z(st.pg),_e(st.uraian),ft(\"\\u267b\\ufe0f Data dipulihkan dari cadangan otomatis terakhir.\",\"info\")}}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)}"
);
