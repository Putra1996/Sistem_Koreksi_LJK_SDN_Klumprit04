// 099 — jumlah soal PG, jumlah uraian & BOBOT per butir uraian diatur terpisah per kelas (Kelas 1–6).
//
// Pengaturan disimpan sebagai { pg, uraian, bobot, kelas: { "Kelas 1": {pg, uraian, bobot}, ... } }
// di localStorage "sdn04_pengaturan". Data lama { pg, uraian } tetap terbaca:
// bobot bawaan 3 poin/butir, dan nilai lama diterapkan ke semua kelas.
// F (PG), ue (uraian) dan SdBobot (poin per butir uraian) mengikuti KELAS AKTIF (It),
// sehingga panjang kunci, skor, nilai maksimal, PDF, ekspor & cadangan otomatis ikut kelas.

must("soal-per-kelas-shim",
  "  var __sdnSetelan = function (v) { var o = (v && typeof v === 'object') ? v : {}; return { pg: __sdnAngka(o.pg, 30, 1, 100), uraian: __sdnAngka(o.uraian, 5, 0, 50) } };",
  "  var __sdnSetelan = function (v) { var o = (v && typeof v === 'object') ? v : {}; return { pg: __sdnAngka(o.pg, 30, 1, 100), uraian: __sdnAngka(o.uraian, 5, 0, 50) } };\n  var __sdnKelasList = [\"Kelas 1\",\"Kelas 2\",\"Kelas 3\",\"Kelas 4\",\"Kelas 5\",\"Kelas 6\"];\n  var __sdnBobot = function (v, d) { return __sdnAngka(v, d, 1, 100) };\n  var __sdnPetaSoal = function (v) {\n    var o = (v && typeof v === 'object') ? v : {};\n    var dasar = __sdnSetelan(o);\n    var bobotDasar = __sdnBobot(o.bobot, 3);\n    var src = (o.kelas && typeof o.kelas === 'object' && !Array.isArray(o.kelas)) ? o.kelas : null;\n    var out = {};\n    __sdnKelasList.forEach(function (k) {\n      var s = (src && src[k] && typeof src[k] === 'object') ? src[k] : dasar;\n      out[k] = { pg: __sdnAngka(s.pg, dasar.pg, 1, 100), uraian: __sdnAngka(s.uraian, dasar.uraian, 0, 50), bobot: __sdnBobot(s.bobot, bobotDasar) };\n    });\n    return out;\n  };\n  var __sdnSetelanMap = function (p, pg, uraian, bobot) {\n    var base = { pg: __sdnAngka(pg, 30, 1, 100), uraian: __sdnAngka(uraian, 5, 0, 50), bobot: __sdnBobot(bobot, 3) };\n    var out = {};\n    __sdnKelasList.forEach(function (k) {\n      var s = (p && p[k] && typeof p[k] === 'object') ? p[k] : base;\n      out[k] = { pg: __sdnAngka(s.pg, base.pg, 1, 100), uraian: __sdnAngka(s.uraian, base.uraian, 0, 50), bobot: __sdnBobot(s.bobot, base.bobot) };\n    });\n    return { pg: base.pg, uraian: base.uraian, bobot: base.bobot, kelas: out };\n  };"
);

must("soal-per-kelas-state",
  "[F,Z]=T.useState(30),[ue,_e]=T.useState(5),",
  "[It,Ht]=T.useState(\"Kelas 1\"),[SdPeta,SdSetPeta]=T.useState(function(){try{return __sdnPetaSoal(JSON.parse(localStorage.getItem(\"sdn04_pengaturan\")||\"{}\"))}catch(e){return __sdnPetaSoal({})}}),F=(SdPeta[It]&&SdPeta[It].pg!=null)?SdPeta[It].pg:30,ue=(SdPeta[It]&&SdPeta[It].uraian!=null)?SdPeta[It].uraian:5,SdBobot=(SdPeta[It]&&SdPeta[It].bobot!=null)?SdPeta[It].bobot:3,Z=m=>{var q=Object.assign({},SdPeta);q[It]=Object.assign({},q[It]||{},{pg:m});SdSetPeta(q);try{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelanMap(q,(q[It]||{}).pg,(q[It]||{}).uraian,(q[It]||{}).bobot)))}catch(e){}},_e=m=>{var q=Object.assign({},SdPeta);q[It]=Object.assign({},q[It]||{},{uraian:m});SdSetPeta(q);try{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelanMap(q,(q[It]||{}).pg,(q[It]||{}).uraian,(q[It]||{}).bobot)))}catch(e){}},SdSetBobot=m=>{var q=Object.assign({},SdPeta);q[It]=Object.assign({},q[It]||{},{bobot:m});SdSetPeta(q);try{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelanMap(q,(q[It]||{}).pg,(q[It]||{}).uraian,(q[It]||{}).bobot)))}catch(e){}},"
);

must("kelas-state-once",
  "[It,Ht]=T.useState(\"Kelas 1\"),[Ft,fr]=T.useState(\"Matematika\"),",
  "[Ft,fr]=T.useState(\"Matematika\"),"
);

must("setelan-helper",
  "Ca=T.useMemo(()=>{const m=If.indexOf(Df);return If.indexOf(e)>=m?1:-1},[e,Df]);",
  "Ca=T.useMemo(()=>{const m=If.indexOf(Df);return If.indexOf(e)>=m?1:-1},[e,Df]);var SdTerapkanSetelan=function(v){var p=__sdnPetaSoal(v);SdSetPeta(p);try{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelanMap(p,p[It]?p[It].pg:30,p[It]?p[It].uraian:5,p[It]?p[It].bobot:3)))}catch(e){}};var SdPgSiswa=function(kelas){var v=SdPeta[kelas];return v&&v.pg?v.pg:F};var SdBobotSiswa=function(kelas){var v=SdPeta[kelas];return v&&v.bobot?v.bobot:SdBobot};"
);

must("simpan-soal-per-kelas",
  "lo=(m,A)=>{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify({pg:m,uraian:A})),alert(\"✔ Tersimpan: \"+m+\" soal PG + \"+A+\" soal uraian = total bobot \"+(m+3*A)+\" poin.\")}",
  "lo=(m,A,B)=>{var q=Object.assign({},SdPeta);q[It]=Object.assign({},q[It]||{},{pg:m,uraian:A,bobot:B});SdSetPeta(q);try{localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelanMap(q,m,A,B)))}catch(e){}alert(\"✔ Tersimpan untuk \"+It+\": \"+m+\" soal PG + \"+A+\" soal uraian (bobot \"+B+\" poin/butir) = total bobot \"+(m+B*A)+\" poin.\")}"
);

must("restore-boot-per-kelas",
  "const q=localStorage.getItem(\"sdn04_pengaturan\");if(q)try{const ye=__sdnSetelan(JSON.parse(q));Z(ye.pg),_e(ye.uraian)}catch{}",
  "const q=localStorage.getItem(\"sdn04_pengaturan\");if(q)try{SdTerapkanSetelan(JSON.parse(q))}catch{}"
);

must("restore-auto-per-kelas",
  "const st=__sdnSetelan(ye.settings);Z(st.pg),_e(st.uraian),ft(",
  "SdTerapkanSetelan(ye.settings),ft("
);

must("restore-zo-per-kelas",
  "m.settings&&(Z(__sdnSetelan(m.settings).pg),_e(__sdnSetelan(m.settings).uraian),localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelan(m.settings))))",
  "m.settings&&SdTerapkanSetelan(m.settings)"
);

must("restore-drive-per-kelas",
  "if(d.settings){\n      if(d.settings.pg)Z(Number(d.settings.pg));\n      if(d.settings.uraian!=null)_e(Number(d.settings.uraian));\n      localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(d.settings));\n    }",
  "if(d.settings){SdTerapkanSetelan(d.settings);}"
);

must("restore-file-per-kelas",
  "X.settings&&(X.settings.pg&&Z(Number(X.settings.pg)),X.settings.uraian!=null&&_e(Number(X.settings.uraian)),localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(X.settings)))",
  "X.settings&&SdTerapkanSetelan(X.settings)"
);

must("restore-server-per-kelas",
  "d.settings&&(Z(__sdnSetelan(d.settings).pg),_e(__sdnSetelan(d.settings).uraian),localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelan(d.settings))))",
  "d.settings&&SdTerapkanSetelan(d.settings)"
);

must("autobackup-ref-peta",
  "const cc=T.useRef({siswaList:xe,nilaiList:ce,kunciJawaban:j,jumlahPG:F,jumlahUraian:ue,kunciBank:wt});T.useEffect(()=>{cc.current={siswaList:xe,nilaiList:ce,kunciJawaban:j,jumlahPG:F,jumlahUraian:ue,kunciBank:wt}},[xe,ce,j,F,ue,wt]);",
  "const cc=T.useRef({siswaList:xe,nilaiList:ce,kunciJawaban:j,jumlahPG:F,jumlahUraian:ue,bobotUraian:SdBobot,petaSoal:SdPeta,kunciBank:wt});T.useEffect(()=>{cc.current={siswaList:xe,nilaiList:ce,kunciJawaban:j,jumlahPG:F,jumlahUraian:ue,bobotUraian:SdBobot,petaSoal:SdPeta,kunciBank:wt}},[xe,ce,j,F,ue,SdBobot,SdPeta,wt]);"
);

must("autobackup-payload-peta",
  "const{siswaList:m,nilaiList:A,kunciJawaban:D,jumlahPG:V,jumlahUraian:ne,kunciBank:q}=cc.current;if(m.length===0&&A.length===0&&!D)return;const X={siswa:m,nilai:A,kunci:D,settings:{pg:V,uraian:ne},bank:q,timestamp:Date.now()};",
  "const{siswaList:m,nilaiList:A,kunciJawaban:D,jumlahPG:V,jumlahUraian:ne,bobotUraian:psb,petaSoal:ps,kunciBank:q}=cc.current;if(m.length===0&&A.length===0&&!D)return;const X={siswa:m,nilai:A,kunci:D,settings:__sdnSetelanMap(ps,V,ne,psb),bank:q,timestamp:Date.now()};"
);

must("export-server-settings",
  "kode:SdKode,siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt};var hasil=await SDN04_SRV_TULIS",
  "kode:SdKode,siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt};var hasil=await SDN04_SRV_TULIS"
);

must("export-drive-settings",
  "kodeServer:SdKode,\n      siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt};",
  "kodeServer:SdKode,\n      siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt};"
);

must("export-drivebackup-settings",
  "const D={siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt,timestamp:Date.now()},V=JSON.stringify(D,null,2)",
  "const D={siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt,timestamp:Date.now()},V=JSON.stringify(D,null,2)"
);

must("export-arsip-settings",
  "ri=()=>{const m={siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt,info:{",
  "ri=()=>{const m={siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt,info:{"
);

must("export-all-settings",
  "Gr=async()=>{var V,ne;const m={siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt,timestamp:Date.now()}",
  "Gr=async()=>{var V,ne;const m={siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt,timestamp:Date.now()}"
);

must("export-auto24-settings",
  "Ri=()=>{if(xe.length===0&&ce.length===0)return;const m={siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt,download_timestamp",
  "Ri=()=>{if(xe.length===0&&ce.length===0)return;const m={siswa:xe,nilai:ce,kunci:j,settings:__sdnSetelanMap(SdPeta,F,ue,SdBobot),bank:wt,download_timestamp"
);

must("koreksi-ikuti-kelas-siswa",
  "T.useEffect(()=>{xe.length>0&&!ge&&Ie(xe[0].nama)},[xe,ge]),",
  "T.useEffect(()=>{if(!ge)return;var m=xe.find(function(x){return x.nama===ge}),k=m&&m.kelas;k&&SdPeta[k]&&k!==It&&Ht(k)},[ge,xe]),T.useEffect(()=>{xe.length>0&&!ge&&Ie(xe[0].nama)},[xe,ge]),"
);

must("kartu-pengaturan-kelas",
  "g.jsx(LDe,{className:\"w-5 h-5\"}),\" Atur Jumlah Soal Aktif\"]}),g.jsxs(\"div\",{className:\"space-y-4\",children:[g.jsxs(\"div\",{className:\"grid grid-cols-2 gap-3\",children:[g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Jumlah Soal PG\"})",
  "g.jsx(LDe,{className:\"w-5 h-5\"}),\" Atur Jumlah Soal Aktif\"]}),g.jsxs(\"div\",{className:\"space-y-4\",children:[g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Kelas (jumlah soal & bobot diatur per kelas)\"}),g.jsx(\"select\",{value:It,onChange:m=>Ht(m.target.value),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm text-slate-800 dark:text-zinc-100 font-medium\",children:[\"Kelas 1\",\"Kelas 2\",\"Kelas 3\",\"Kelas 4\",\"Kelas 5\",\"Kelas 6\"].map(m=>g.jsx(\"option\",{value:m,className:\"bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-150\",children:m},m))})]}),g.jsxs(\"div\",{className:\"grid grid-cols-2 gap-3\",children:[g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Jumlah Soal PG\"})"
);

must("kartu-pengaturan-bobot",
  "g.jsx(\"input\",{type:\"number\",min:1,max:100,value:F,onChange:m=>Z(Math.max(Number(m.target.value||1),1)),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm\"})]}),g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Jumlah Soal Uraian (Essay)\"}),g.jsx(\"input\",{type:\"number\",min:0,max:20,value:ue,onChange:m=>_e(Math.max(Number(m.target.value||0),0)),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm\"})]})]}),g.jsx(li,{onClick:()=>lo(F,ue)",
  "g.jsx(\"input\",{type:\"number\",min:1,max:100,value:F,onChange:m=>Z(Math.max(Number(m.target.value||1),1)),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm\"})]}),g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Jumlah Soal Uraian (Essay)\"}),g.jsx(\"input\",{type:\"number\",min:0,max:20,value:ue,onChange:m=>_e(Math.max(Number(m.target.value||0),0)),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm\"})]}),g.jsxs(\"div\",{children:[g.jsx(\"label\",{className:\"text-xs font-bold text-slate-500 block mb-1\",children:\"Bobot per Soal Uraian (poin)\"}),g.jsx(\"input\",{type:\"number\",min:1,max:100,value:SdBobot,onChange:m=>SdSetBobot(Math.min(Math.max(Number(m.target.value||1),1),100)),className:\"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-3 py-2 rounded-xl text-sm\"}),g.jsx(\"span\",{className:\"text-[10px] text-slate-400\",children:\"1 \\u2013 100 poin per butir (bawaan 3)\"})]})]}),g.jsx(li,{onClick:()=>lo(F,ue,SdBobot)"
);

must("kartu-pengaturan-ringkasan",
  "children:\"⚡ Simpan Konfigurasi\"})",
  "children:\"⚡ Simpan Konfigurasi\"}),g.jsxs(\"div\",{className:\"pt-2 border-t border-slate-100 dark:border-zinc-800\",children:[g.jsx(\"p\",{className:\"text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5\",children:\"Ringkasan jumlah soal & bobot tiap kelas\"}),g.jsxs(\"div\",{className:\"grid grid-cols-2 sm:grid-cols-3 gap-1.5\",children:[\"Kelas 1\",\"Kelas 2\",\"Kelas 3\",\"Kelas 4\",\"Kelas 5\",\"Kelas 6\"].map(m=>{var A=SdPeta[m]||{pg:30,uraian:5,bobot:3},D=It===m;return g.jsxs(\"button\",{type:\"button\",onClick:()=>Ht(m),className:\"rounded-xl border px-2 py-1.5 text-left cursor-pointer \"+(D?\"bg-indigo-600 text-white border-indigo-600\":\"bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700\"),children:[g.jsx(\"span\",{className:\"block text-[10px] font-black\",children:m}),g.jsxs(\"span\",{className:\"block text-[10px] font-bold opacity-80\",children:[A.pg,\" PG \\u00b7 \",A.uraian,\" uraian \\u00d7 \",A.bobot]}),g.jsxs(\"span\",{className:\"block text-[10px] font-semibold opacity-70\",children:[\"maks \",A.pg+A.bobot*(A.uraian||0),\" poin\"]})]},m)})})]})"
);

must("kotak-kunci-label-kelas",
  "children:\"\\ud83d\\udcdd Jumlah Soal Satu Kelas\"",
  "children:[\"\\ud83d\\udcdd Jumlah Soal Satu Kelas\",\" \\u00b7 \",It]"
);

must("kotak-kunci-total-bobot",
  "children:[\"Nilai maksimal: \",F+3*(ue||0),\" poin\"]",
  "children:[\"Nilai maksimal: \",F+SdBobot*(ue||0),\" poin\"]"
);

must("kotak-kunci-bobot-input",
  "g.jsx(\"span\",{className:\"text-[10px] text-slate-400\",children:\"0 \\u2013 20 butir uraian (3 poin/butir)\"})",
  "g.jsxs(\"div\",{className:\"flex items-center gap-1.5 mt-1\",children:[g.jsx(\"span\",{className:\"text-[10px] text-slate-400\",children:\"Bobot per butir:\"}),g.jsx(\"input\",{type:\"number\",inputMode:\"numeric\",min:1,max:100,step:1,value:SdBobot,onChange:m=>SdSetBobot(Math.min(Math.max(Number(m.target.value||1),1),100)),className:\"w-16 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-2 py-1 rounded-lg text-xs text-center\"}),g.jsx(\"span\",{className:\"text-[10px] text-slate-400\",children:\"poin/butir (1\\u2013100)\"})]})"
);

must("kotak-kunci-simpan-bobot",
  "onClick:()=>lo(F,ue),className:\"bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-2",
  "onClick:()=>lo(F,ue,SdBobot),className:\"bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-2"
);

must("kotak-kunci-catatan-kelas",
  "children:\"Berlaku untuk kunci, koreksi, dan nilai. Tersimpan di perangkat ini.\"",
  "children:[\"Berlaku untuk \",It,\": kunci, koreksi, dan nilai. Jumlah soal & bobot diatur terpisah tiap kelas. Tersimpan di perangkat ini.\"]"
);

must("uraian-init-bobot",
  "T.useEffect(()=>{const m=[];for(let A=0;A<ue;A++)m.push({skor:0,maks:3});ve(m)},[ue]),",
  "T.useEffect(()=>{ve(function(m){var A=[];for(var D=0;D<ue;D++){var V=m&&m[D];A.push({skor:Math.min(Number(V&&V.skor||0),SdBobot),maks:SdBobot})}return A})},[ue,SdBobot]),"
);

must("uraian-maks-bobot",
  "bi=T.useMemo(()=>Ye.reduce((m,A)=>m+Number(A.maks||3),0),[Ye]),",
  "bi=T.useMemo(()=>Ye.reduce((m,A)=>m+Number(A.maks||SdBobot),0),[Ye,SdBobot]),"
);

must("ranking-tabel-pg-per-kelas",
  "children:[m.pg,\" / \",F]",
  "children:[m.pg,\" / \",SdPgSiswa(m.kelas)]"
);

must("detail-pg-benar-per-kelas",
  "children:[\"/ \",F,\" Benar\"]",
  "children:[\"/ \",SdPgSiswa(jr.kelas),\" Benar\"]"
);

must("detail-persen-pg-per-kelas",
  "children:[Math.round(jr.pg/(F||1)*100),\"%\"]",
  "children:[Math.round(jr.pg/(SdPgSiswa(jr.kelas)||1)*100),\"%\"]"
);

must("detail-salah-pg-per-kelas",
  "jr.jawabanSiswa?SDN04_SPLIT(jr.jawabanSiswa,F).filter(",
  "jr.jawabanSiswa?SDN04_SPLIT(jr.jawabanSiswa,SdPgSiswa(jr.kelas)).filter("
);

must("detail-kisi-per-kelas",
  "Y=(m,A)=>{const V=[];for(let ne=0;ne<F;ne++){",
  "Y=(m,A)=>{const V=[];for(let ne=0;ne<SdPgSiswa(m.kelas);ne++){"
);

must("banding-ringkas-per-kelas",
  "(()=>{let m=0,A=0;const D=F;for(let X=0;X<D;X++){",
  "(()=>{let m=0,A=0;const D=SdPgSiswa(ba.kelas);for(let X=0;X<D;X++){"
);

must("banding-tabel-per-kelas",
  "children:Array.from({length:F}).map((m,A)=>{const D=A+1,V=SDN04_ROW(ba.jawabanSiswa||\"\",A)",
  "children:Array.from({length:SdPgSiswa(ba.kelas)}).map((m,A)=>{const D=A+1,V=SDN04_ROW(ba.jawabanSiswa||\"\",A)"
);

must("pdf-gabungan-pg-per-kelas",
  "m.text(`${F} Soal`,140,108,{align:\"center\"}),m.text(`${Math.round(A.pg/(F||1)*100)}%`,180,108,{align:\"center\"})",
  "m.text(`${SdPgSiswa(A.kelas)} Soal`,140,108,{align:\"center\"}),m.text(`${Math.round(A.pg/(SdPgSiswa(A.kelas)||1)*100)}%`,180,108,{align:\"center\"})"
);

must("pdf-satuan-pg-per-kelas",
  "A.text(`${F} Soal`,140,108,{align:\"center\"}),A.text(`${Math.round(m.pg/(F||1)*100)}%`,180,108,{align:\"center\"})",
  "A.text(`${SdPgSiswa(m.kelas)} Soal`,140,108,{align:\"center\"}),A.text(`${Math.round(m.pg/(SdPgSiswa(m.kelas)||1)*100)}%`,180,108,{align:\"center\"})"
);

must("pdf-gabungan-kisi-per-kelas",
  "let je=Math.ceil(F/4);for(let Le=0;Le<F;Le++){const Fe=Le+1,qe=SDN04_ROW(ye,Le),Xe=SDN04_ROW(Pe,Le);",
  "let je=Math.ceil(SdPgSiswa(A.kelas)/4);for(let Le=0;Le<SdPgSiswa(A.kelas);Le++){const Fe=Le+1,qe=SDN04_ROW(ye,Le),Xe=SDN04_ROW(Pe,Le);"
);

must("pdf-satuan-kisi-per-kelas",
  "let Pe=Math.ceil(F/4);for(let je=0;je<F;je++){const Le=je+1,Fe=SDN04_ROW(pe,je),qe=SDN04_ROW(ye,je);",
  "let Pe=Math.ceil(SdPgSiswa(m.kelas)/4);for(let je=0;je<SdPgSiswa(m.kelas);je++){const Le=je+1,Fe=SDN04_ROW(pe,je),qe=SDN04_ROW(ye,je);"
);

must("pdf-rekap-pg-per-kelas",
  "m.text(`${xt.pg}/${F}`,129,nt+5,{align:\"center\"})",
  "m.text(`${xt.pg}/${SdPgSiswa(xt.kelas)}`,129,nt+5,{align:\"center\"})"
);

must("pdf-rekap-pisah-pg-per-kelas",
  "q.text(`${vt.pg}/${F}`,119,kt+5,{align:\"center\"})",
  "q.text(`${vt.pg}/${SdPgSiswa(vt.kelas)}`,119,kt+5,{align:\"center\"})"
);

must("ubah-nilai-manual-per-kelas",
  "Ud=m=>{const A=ce[m];if(!A)return;const D=prompt(`Ubah jawaban PG siswa (${F} nomor; pakai + untuk jawaban ganda, mis. A+C):`,SDN04_HUMAN(A.jawabanSiswa||\"\",F));if(D===null)return;const V=prompt(`Ubah Total Skor Uraian (Skor Anda: ${A.uraian} dari total maks ${A.maksUraian}):`,String(A.uraian));if(V===null)return;const ne=SDN04_PAD(D,F);let q=0;for(let je=0;je<F;je++)SDN04_CHECK(SDN04_ROW(Pr,je),SDN04_ROW(ne,je))&&q++;const X=Number(V),pe=F+A.maksUraian,ye=pe>0?Number(((q+X)/pe*100).toFixed(2)):0,Pe=[...ce];Pe[m]={...A,jawabanSiswa:ne,pg:q,uraian:X,nilai:ye},Gn(Pe),alert(\"✔ Nilai siswa diperbarui!\")",
  "Ud=m=>{const A=ce[m];if(!A)return;const kF=SdPgSiswa(A.kelas),kunciA=SDN04_PAD(A.kunciDipakai||Pr,kF);const D=prompt(`Ubah jawaban PG siswa (${kF} nomor; pakai + untuk jawaban ganda, mis. A+C):`,SDN04_HUMAN(A.jawabanSiswa||\"\",kF));if(D===null)return;const V=prompt(`Ubah Total Skor Uraian (Skor Anda: ${A.uraian} dari total maks ${A.maksUraian}):`,String(A.uraian));if(V===null)return;const ne=SDN04_PAD(D,kF);let q=0;for(let je=0;je<kF;je++)SDN04_CHECK(SDN04_ROW(kunciA,je),SDN04_ROW(ne,je))&&q++;const X=Number(V),pe=kF+A.maksUraian,ye=pe>0?Number(((q+X)/pe*100).toFixed(2)):0,Pe=[...ce];Pe[m]={...A,jawabanSiswa:ne,pg:q,uraian:X,nilai:ye},Gn(Pe),alert(\"✔ Nilai siswa diperbarui!\")"
);
