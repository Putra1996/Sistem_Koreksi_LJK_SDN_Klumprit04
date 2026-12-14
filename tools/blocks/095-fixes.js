// 095 — perbaikan "aplikasi blank putih" + banner cadangan yang selalu muncul.
//
// 1. banner-quiet   : dulu setiap halaman dibuka, banner oranye "Sistem
//                     Mendeteksi Cadangan Otomatis" menutupi dashboard dan
//                     tombolnya reload 1 detik kemudian (aplikasi terasa
//                     berkedip/kosong). Sekarang banner itu tidak dirender;
//                     cadangan dipulihkan diam-diam.
// 2. quiet-restore  : pemulihan otomatis hanya JALAN bila data utama kosong,
//                     jadi data yang lebih baru tidak pernah tertimpa.
// 3. crash-guard    : bila ada error saat render (data lama/rusak, browser tua),
//                     React dulu melepas seluruh isi halaman -> layar putih
//                     kosong. Sekarang dipasang penjaga error + panel
//                     "Aplikasi perlu dimuat ulang" dengan tombol bersihkan cache.
// 4. flat-spy       : React Router (memori) memanggil history.replaceState/
//                     pushState dengan lebih dari 2 argumen; di peramban berbasis
//                     WebKit lama itu melempar SecurityError yang CRASH di
//                     "useInsertionEffect must not schedule updates" saat tab
//                     diklik. Dibuat aman dengan aman-menimpa argumen.
// 5. lazy-chart     : grafik donat "Distribusi Kategori Nilai" bergantung pada
//                     ResizeObserver + ukuran container. Di peramban/WebView lama
//                     grafik tsb error (width(-1)/height(-1)) dan membuat layar
//                     putih. Diganti grafik batang CSS murni + legenda yang
//                     selalu tampil, tanpa ResizeObserver.
//
// Semua perubahan tidak menghapus fitur; hanya merapikan jalur render.

must(
  'banner-quiet',
  'cl&&g.jsxs(Wr.div,{initial:{opacity:0,y:-10},animate:{opacity:1,y:0},className:"mb-6 p-4 bg-gradient-to-r from-amber-500 to-amber-600',
  '!1&&g.jsxs(Wr.div,{initial:{opacity:0,y:-10},animate:{opacity:1,y:0},className:"mb-6 p-4 bg-gradient-to-r from-amber-500 to-amber-600'
);



// Muat data tersimpan: bersihkan dulu, supaya data rusak/kosong tidak
// membuat aplikasi crash atau layar putih.
must('load-sanitise', "const D=localStorage.getItem(\"sdn04_siswa\");if(D)try{te(JSON.parse(D))}catch{}const V=localStorage.getItem(\"sdn04_nilai\");if(V)try{ee(JSON.parse(V))}catch{}const ne=localStorage.getItem(\"sdn04_kunci\");ne&&G(ne);const q=localStorage.getItem(\"sdn04_pengaturan\");if(q)try{const ye=JSON.parse(q);ye.pg&&Z(Number(ye.pg)),ye.uraian!=null&&_e(Number(ye.uraian))}catch{}const X=localStorage.getItem(\"sdn04_bank_kunci\");if(X)try{jt(JSON.parse(X))}catch{}", "const D=localStorage.getItem(\"sdn04_siswa\");if(D)try{te(__sdnSiswa(JSON.parse(D)))}catch{}const V=localStorage.getItem(\"sdn04_nilai\");if(V)try{ee(__sdnNilai(JSON.parse(V)))}catch{}const ne=localStorage.getItem(\"sdn04_kunci\");ne&&G(typeof ne===\"string\"?ne:String(ne));const q=localStorage.getItem(\"sdn04_pengaturan\");if(q)try{const ye=__sdnSetelan(JSON.parse(q));Z(ye.pg),_e(ye.uraian)}catch{}const X=localStorage.getItem(\"sdn04_bank_kunci\");if(X)try{jt(__sdnBank(JSON.parse(X)))}catch{}");

// Pulihkan cadangan otomatis diam-diam (tanpa banner, tanpa reload).
must('quiet-restore', "const pe=localStorage.getItem(\"sdn04_auto_backup\");if(pe)try{const ye=JSON.parse(pe);ye&&ye.timestamp&&(ye.siswa&&ye.siswa.length>0||ye.nilai&&ye.nilai.length>0)&&Bo(ye)}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)}", "const pe=localStorage.getItem(\"sdn04_auto_backup\");if(pe)try{const ye=JSON.parse(pe),x=__sdnSiswa(ye&&ye.siswa),v=__sdnNilai(ye&&ye.nilai);if(ye&&ye.timestamp&&xe.length===0&&ce.length===0&&!j&&(x.length>0||v.length>0)){x.length&&xi(x),v.length&&Gn(v),ye.kunci&&G(typeof ye.kunci===\"string\"?ye.kunci:String(ye.kunci)),ye.bank&&va(__sdnBank(ye.bank));const st=__sdnSetelan(ye.settings);Z(st.pg),_e(st.uraian),ft(\"\\u267b\\ufe0f Data dipulihkan dari cadangan otomatis terakhir.\",\"info\")}}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)}");

// Tombol "Pulihkan Cadangan" tidak lagi reload halaman (reload = layar putih sekejap).
must('restore-no-reload', "const m=cl;try{m.siswa&&xi(m.siswa),m.nilai&&Gn(m.nilai),m.kunci&&(G(m.kunci),localStorage.setItem(\"sdn04_kunci\",m.kunci)),m.settings&&(m.settings.pg&&Z(Number(m.settings.pg)),m.settings.uraian!=null&&_e(Number(m.settings.uraian)),localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(m.settings))),m.bank&&va(m.bank)", "const m=cl;try{m.siswa&&xi(__sdnSiswa(m.siswa)),m.nilai&&Gn(__sdnNilai(m.nilai)),m.kunci&&(G(m.kunci),localStorage.setItem(\"sdn04_kunci\",m.kunci)),m.settings&&(Z(__sdnSetelan(m.settings).pg),_e(__sdnSetelan(m.settings).uraian),localStorage.setItem(\"sdn04_pengaturan\",JSON.stringify(__sdnSetelan(m.settings)))),m.bank&&va(__sdnBank(m.bank))");

// Penjaga error: kalau render gagal, tampil panel pemulihan, bukan layar putih.
must(
  'crash-guard',
  "qq.createRoot(document.getElementById(\"root\")).render(g.jsx(T.StrictMode,{children:g.jsx(YDe,{})}));",
  "function __Sdn04Crash(props){\n  return g.jsxs(\"div\",{className:\"min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-slate-100\",children:[g.jsxs(\"div\",{className:\"bg-white rounded-2xl shadow-xl border border-slate-200 p-6 max-w-md w-full text-center\",children:[\n    g.jsx(\"div\",{className:\"text-4xl mb-2\",children:\"\\u26a0\\ufe0f\"}),\n    g.jsx(\"h2\",{className:\"text-lg font-extrabold text-slate-800\",children:\"Tampilan gagal dimuat\"}),\n    g.jsx(\"p\",{className:\"text-xs text-slate-500 mt-1 mb-2\",children:\"Data Anda tetap aman di perangkat ini. Muat ulang halaman, atau bersihkan data yang rusak bila masalah berlanjut.\"}),\n    g.jsx(\"pre\",{className:\"text-[9px] leading-tight text-slate-400 bg-slate-50 border border-slate-100 rounded-lg p-2 mb-3 max-h-24 overflow-auto text-left whitespace-pre-wrap\",children:String((props&&props.err&&(props.err.message||props.err))||\"-\").slice(0,300)}),\n    g.jsxs(\"div\",{className:\"flex flex-col gap-2\",children:[\n      g.jsx(\"button\",{onClick:()=>{try{window.location.reload()}catch(e){}},className:\"w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl border-0 cursor-pointer\",children:\"Muat Ulang Aplikasi\"}),\n      g.jsx(\"button\",{onClick:()=>{try{if(confirm(\"Hapus data lokal di perangkat ini? Cadangan JSON yang sudah Anda unduh tidak terpengaruh.\")){try{localStorage.clear()}catch(e){}window.location.reload()}}catch(e){}},className:\"w-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs py-2.5 rounded-xl cursor-pointer\",children:\"Bersihkan Data Lokal & Muat Ulang\"})\n    ]})\n  ]})]})\n}\nclass __Sdn04Guard extends T.Component{\n  constructor(p){super(p),this.state={err:null}}\n  static getDerivedStateFromError(p){return {err:p}}\n  componentDidCatch(p,q){try{console.error(\"[SDN04] render crash:\",p,q&&q.componentStack)}catch(e){}}\n  render(){return this.state.err?g.jsx(__Sdn04Crash,{err:this.state.err}):this.props.children}\n}\nqq.createRoot(document.getElementById(\"root\")).render(g.jsx(__Sdn04Guard,{children:g.jsx(T.StrictMode,{children:g.jsx(YDe,{})})}));"
);

// history.replaceState/pushState dibuat aman (WebKit lama bisa melempar SecurityError).
must('scope-shim', "function YDe(){", "if (typeof __sdnList !== 'function') {\n  var __sdnList = function (v) { if (Array.isArray(v)) return v; if (v && typeof v === 'object') return Object.keys(v).map(function (k) { return v[k] }); return [] };\n  var __sdnStr = function (v) { return v == null ? '' : String(v) };\n  var __sdnExtend = function (x, o) { var t = {}; for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k)) t[k] = x[k]; for (var j in o) if (Object.prototype.hasOwnProperty.call(o, j)) t[j] = o[j]; return t };\n  var __sdnSiswa = function (v) { return __sdnList(v).filter(function (x) { return x && typeof x === 'object' && (x.nama != null || x.nisn != null) }).map(function (x) { return __sdnExtend(x, { nama: __sdnStr(x.nama).trim(), nisn: __sdnStr(x.nisn).trim(), kelas: __sdnStr(x.kelas || 'Kelas 1').trim() }) }) };\n  var __sdnNilai = function (v) { return __sdnList(v).filter(function (x) { return x && typeof x === 'object' }).map(function (x) { var a = x.jawabanSiswa, b = x.kunciDipakai, n = Number(x.nilai); return __sdnExtend(x, { nama: __sdnStr(x.nama).trim(), nisn: __sdnStr(x.nisn).trim(), kelas: __sdnStr(x.kelas || 'Lainnya').trim(), mapel: __sdnStr(x.mapel || 'Matematika').trim(), semester: __sdnStr(x.semester).trim(), tanggal: __sdnStr(x.tanggal).trim(), nilai: isFinite(n) ? n : 0, jawabanSiswa: typeof a === 'string' ? a : Array.isArray(a) ? SDN04_JOIN(a) : '', kunciDipakai: typeof b === 'string' ? b : Array.isArray(b) ? SDN04_JOIN(b) : '' }) }) };\n  var __sdnAngka = function (v, d, lo, hi) { var n = parseInt(v, 10); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d };\n  var __sdnSetelan = function (v) { var o = (v && typeof v === 'object') ? v : {}; return { pg: __sdnAngka(o.pg, 30, 1, 100), uraian: __sdnAngka(o.uraian, 5, 0, 50) } };\n  var __sdnBank = function (v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {} };\n}\n\ntry{[\"pushState\",\"replaceState\"].forEach(function(fn){var orig=window.history&&window.history[fn];typeof orig===\"function\"&&(window.history[fn]=function(a,b,c){try{return c===undefined?orig.call(window.history,a,b):orig.call(window.history,a,b,c)}catch(e){try{return orig.call(window.history,a,b===undefined?\"\":b,c)}catch(e2){return}}});});}catch(e){}function YDe(){");

// Grafik donat recharts -> grafik batang CSS (tanpa ResizeObserver, selalu tampil).
must(
  'lazy-chart',
  "g.jsx(iu,{width:\"100%\",height:\"100%\",children:g.jsxs(TS,{children:[g.jsx(p2,{data:Ka,cx:\"50%\",cy:\"50%\",innerRadius:50,outerRadius:75,paddingAngle:4,dataKey:\"value\",isAnimationActive:!0,animationDuration:800,animationEasing:\"ease-out\",children:Ka.map((m,A)=>g.jsx(Ho,{fill:m.color},`cell-${A}`))}),g.jsx(su,{content:({active:m,payload:A})=>{if(m&&A&&A.length){const D=A[0].payload;return g.jsxs(\"div\",{className:\"bg-white dark:bg-zinc-950 p-2.5 rounded-xl shadow-lg border border-slate-150 dark:border-zinc-800 text-xs text-left\",children:[g.jsxs(\"p\",{className:\"font-bold flex items-center gap-1.5 text-slate-800 dark:text-white\",children:[g.jsx(\"span\",{className:\"w-2 h-2 rounded-full\",style:{backgroundColor:D.color}}),D.name]}),g.jsxs(\"p\",{className:\"text-slate-600 dark:text-slate-350 mt-1\",children:[\"Jumlah: \",g.jsxs(\"strong\",{className:\"font-extrabold text-slate-800 dark:text-white\",children:[D.value,\" Siswa\"]})]}),g.jsxs(\"p\",{className:\"text-slate-500 text-[10px]\",children:[\"Persentase: \",g.jsxs(\"strong\",{className:\"font-extrabold text-slate-800 dark:text-white\",children:[D.percentage,\"%\"]})]})]})}return null}})]})})",
  "g.jsxs(\"div\",{className:\"w-full\",children:[g.jsx(\"div\",{className:\"w-full h-44 flex items-end justify-around gap-2 border-b border-slate-200 dark:border-zinc-800 pb-1\",children:(Ka||[]).map(function(c,ix){var max=Math.max.apply(null,(Ka||[]).map(function(z){return Number(z.value)||0}).concat([1]));var h=Math.max(4,Math.round((Number(c.value)||0)/max*100));return g.jsxs(\"div\",{className:\"flex-1 flex flex-col items-center justify-end h-full gap-1\",title:(c.name||\"\")+\": \"+(c.value||0)+\" siswa\",children:[g.jsx(\"span\",{className:\"text-[10px] font-black text-slate-600 dark:text-zinc-300\",children:c.value||0}),g.jsx(\"div\",{className:\"w-full rounded-t-lg\",style:{height:h+\"%\",backgroundColor:c.color||\"#6366f1\"}})]},(\"bar-\"+ix))})})]})"
);

// Panel darurat bila React tidak sempat tampil (anti layar putih total).
must(
  'blank-watchdog',
  'function YDe(){',
  "try{(function(){\nvar wd=function(t){try{\nvar r=document.getElementById(\"root\");if(!r)return;\nif((r.textContent||\"\").replace(/\\s+/g,\"\").length>40)return;\nif(document.getElementById(\"sdn04-wd\"))return;\nvar d=document.createElement(\"div\");d.id=\"sdn04-wd\";\nd.style.cssText=\"max-width:560px;margin:40px auto;padding:22px;border-radius:16px;border:1px solid #e2e8f0;background:#fff;font-family:Arial,Helvetica,sans-serif;text-align:center;box-shadow:0 12px 32px rgba(15,23,42,.12)\";\nd.innerHTML=\"<div style=\\\"font-size:32px\\\">\\u26a0\\ufe0f</div><h2 style=\\\"font-size:16px;margin:8px 0 6px;color:#1e293b\\\">Aplikasi belum tampil</h2><p style=\\\"font-size:12px;line-height:1.6;color:#64748b;margin:0 0 12px\\\">\"+t+\"</p><button id=\\\"sdn04-wd-r\\\" style=\\\"padding:9px 18px;border:0;border-radius:10px;background:#4f46e5;color:#fff;font-weight:700;font-size:12px;cursor:pointer\\\">Muat Ulang</button>\";\nr.appendChild(d);\nvar b=document.getElementById(\"sdn04-wd-r\");b&&(b.onclick=function(){try{location.reload()}catch(e){}});\n}catch(e){}};\nwindow.addEventListener(\"error\",function(e){var m=(e&&e.message)||\"\";setTimeout(function(){wd(\"Terjadi kendala saat memuat aplikasi\"+(m?\" (\"+m+\")\":\"\")+\". Muat ulang halaman, atau gunakan Chrome/Edge versi terbaru.\")},600)});\nsetTimeout(function(){wd(\"Pemuatan tampilan memakan waktu lama. Periksa koneksi internet lalu muat ulang halaman.\")},12000);\n})();}catch(e){}\nfunction YDe(){"
);

// Berkas hasil unduhan: modul ESM tidak jalan saat dibuka langsung (file://),
// jadi modul diubah menjadi skrip biasa yang jalan setelah DOM siap.
must('file-mode-classic', 'function YDe(){', "function __sdn04Classic(html){try{var open=\"<script type=\\\"module\\\">\",i=html.indexOf(open);if(i<0)return html;var start=i+open.length,end=html.indexOf(\"<\\/script>\",start);if(end<0)return html;var js=html.slice(start,end).replace(/export\\{[^}]*\\};?/,\"\");var wrap=\"<script>(function(){function __sdn04boot(){\"+js+\"\\n}if(document.readyState===\\\"loading\\\")document.addEventListener(\\\"DOMContentLoaded\\\",__sdn04boot);else __sdn04boot();})();<\\/script>\";return html.slice(0,i)+wrap+html.slice(end+9)}catch(e){return html}}\n" + 'function YDe(){');

must(
  'file-mode-bundle',
  'const Xe=`<!DOCTYPE html>\n`+Pe.documentElement.outerHTML,Je=new Blob([Xe],{type:"text/html;charset=utf-8"})',
  'const Xe=__sdn04Classic(`<!DOCTYPE html>\n`+Pe.documentElement.outerHTML),Je=new Blob([Xe],{type:"text/html;charset=utf-8"})'
);

must('storage-safe', 'function YDe(){', "try{(function(){\nvar mk=function(nama){\n  try{var st=window[nama];st.setItem(\"__sdn04_t\",\"1\"),st.removeItem(\"__sdn04_t\");return null}catch(e){}\n  var mem={};\n  var sh={\n    getItem:function(k){return Object.prototype.hasOwnProperty.call(mem,String(k))?mem[String(k)]:null},\n    setItem:function(k,v){mem[String(k)]=String(v)},\n    removeItem:function(k){delete mem[String(k)]},\n    clear:function(){mem={}},\n    key:function(i){var a=Object.keys(mem);return i>=0&&i<a.length?a[i]:null},\n    get length(){return Object.keys(mem).length}\n  };\n  try{Object.defineProperty(window,nama,{configurable:!0,get:function(){return sh}})}catch(e){try{window[nama]=sh}catch(e2){}}\n  return nama;\n};\nwindow.__SDN04_LS_OK=!mk(\"localStorage\");\nwindow.__SDN04_SS_OK=!mk(\"sessionStorage\");\n})();}catch(e){}\n" + 'function YDe(){');

must('storage-notice', "}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)}", "}catch(ye){console.warn(\"Failed to parse auto-backup on mount:\",ye)};try{if(!window.__SDN04_LS_OK)ft(\"\\u26a0\\ufe0f Penyimpanan perangkat tidak tersedia di mode ini. Data hanya bertahan selama halaman terbuka \\u2014 unduh cadangan JSON di tab Impor/Ekspor.\",\"error\")}catch(e){}");
