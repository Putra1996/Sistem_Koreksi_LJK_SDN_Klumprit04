// Generator untuk tools/blocks/101-erapor.js
// Fitur: setelah Simpan Nilai, nilai akhir (0-100) per siswa untuk kelas+mapel
// aktif dikirim otomatis ke e-Rapor SD 2025.1 lewat bridge lokal (erapor-bridge/).
// Kartu pengaturan "e-Rapor SD 2025.1" ditambahkan di tab Pengaturan:
//   - sakelar aktif (default MATI -> perilaku lama 100% tidak berubah)
//   - alamat bridge (default http://localhost:8787), ambang TP T/R (tpMin)
//   - dropdown kelas & mapel hasil GET /probe (daftar dari e-Rapor)
//   - tombol Uji Koneksi + status
// Kirim nilai memakai alur resmi e-Rapor: login -> Import Nilai Rapor ->
// Download Format -> isi nilai + T/R -> unggah (deskripsi digenerate e-Rapor).
//
// Cara pakai: node tools/gen-101-erapor.js lalu node tools/patch.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
const w = html.slice(start, end);

/* ------------------------------------------------------------- pasangan -- */
const STATE_FIND = '[It,Ht]=T.useState("Kelas 1"),';
const STATE_REPLACE =
  '[It,Ht]=T.useState("Kelas 1"),[SdEr,SdSetEr]=T.useState(function(){var d={enabled:!1,url:"http://localhost:8787",kelas:"",mapel:"",tpMin:70,busy:!1,msg:"",kelasList:[],mapelList:[]};try{var v=JSON.parse(localStorage.getItem("sdn04_erapor")||"null");if(v&&typeof v==="object"){d=Object.assign(d,v);d.busy=!1}}catch(e){}return d}),';

const HELPERS_FIND = 'va=m=>{jt(m),localStorage.setItem("sdn04_bank_kunci",JSON.stringify(m))};';
const HELPERS_REPLACE = HELPERS_FIND + String.raw`
var SdErSimpan=function(p){SdSetEr(function(o){var n=Object.assign({},o,p);try{var s=Object.assign({},n);delete s.busy;delete s.msg;localStorage.setItem("sdn04_erapor",JSON.stringify(s))}catch(e){}return n})};
var SdErProbe=async function(){
  try{
    SdErSimpan({busy:!0,msg:"Menguji koneksi bridge e-Rapor..."});
    var base=(SdEr.url||"http://localhost:8787").replace(/\/+$/,"");
    var r=await fetch(base+"/probe");
    var j=await r.json();
    if(j&&j.ok){
      var kl=j.kelasList||[],ml=j.mapelList||[];
      var kg=(SdEr.kelas&&kl.indexOf(SdEr.kelas)>=0)?SdEr.kelas:(kl[0]||"");
      var mg=(SdEr.mapel&&ml.indexOf(SdEr.mapel)>=0)?SdEr.mapel:(ml[0]||"");
      SdErSimpan({busy:!1,msg:"✔ Bridge terhubung ke "+(j.base||"e-Rapor")+". Pilih kelas & mapel e-Rapor.",kelasList:kl,mapelList:ml,columns:j.columns||[],kelas:kg,mapel:mg});
    }else{SdErSimpan({busy:!1,msg:"⚠ "+((j&&j.error)||"probe gagal")})}
  }catch(e){SdErSimpan({busy:!1,msg:"ℹ️ Bridge e-Rapor tidak aktif ("+((e&&e.message)||"koneksi ditolak")+")."})}
};
var SdErKirim=async function(rows,kelasApp,mapelApp,semester){
  var cfg=SdEr;
  if(!cfg||!cfg.enabled)return;
  try{
    var byNama={};
    for(var i=0;i<rows.length;i++){var r=rows[i];if(r&&r.mapel===mapelApp&&r.kelas===kelasApp)byNama[String(r.nama)]=r}
    var siswa=[];
    for(var nm in byNama){var r2=byNama[nm];var x=null;for(var k=0;k<xe.length;k++){if(String(xe[k].nama)===nm){x=xe[k];break}}
      var v=Number(r2.nilai);
      siswa.push({nisn:(x&&x.nisn)||r2.nisn||"",nama:nm,nilai:Number.isFinite(v)?v:0})}
    if(!siswa.length)return;
    var payload={semester:semester||"",kelas:cfg.kelas||kelasApp,mapel:cfg.mapel||mapelApp,kelasApp:kelasApp,mapelApp:mapelApp,tpMin:Number(cfg.tpMin)||70,siswa:siswa};
    SdErSimpan({busy:!0,msg:"Mengirim "+siswa.length+" nilai ke e-Rapor..."});
    var base=(cfg.url||"http://localhost:8787").replace(/\/+$/,"");
    var resp=await fetch(base+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    var j=await resp.json();
    if(j&&j.ok){
      var n=j.imported!=null?j.imported:siswa.length;
      var extra=(j.unmatched&&j.unmatched.length)?" ("+j.unmatched.length+" siswa tidak cocok)":"";
      SdErSimpan({busy:!1,msg:"✔ "+n+" nilai masuk e-Rapor"+extra});
      ft("🎓 Nilai "+payload.mapel+" ("+payload.kelas+") otomatis masuk e-Rapor — "+n+" siswa terimpor.","success");
    }else{
      SdErSimpan({busy:!1,msg:"⚠ e-Rapor: "+((j&&j.error)||"gagal menerima data")});
      ft("⚠ e-Rapor belum menerima data: "+((j&&j.error)||"periksa bridge"),"info");
    }
  }catch(e){
    SdErSimpan({busy:!1,msg:"ℹ️ Bridge e-Rapor tidak aktif — nilai tetap tersimpan lokal."});
    ft("ℹ️ Bridge e-Rapor tidak aktif — nilai tetap tersimpan lokal.","info");
  }
};`;

const FC_FIND = 'oc(!0),ft(`✔ Nilai ${ge} untuk Mapel ${Te} berhasil disimpan! Nilai akhir: ${$o}`,"success"),';
const FC_REPLACE = FC_FIND + 'SdErKirim(D,(m&&m.kelas)||"",Te,ae),';

/* ------------------------------------------------- kartu pengaturan JSX -- */
const selCls = 'w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-2 py-1.5 rounded-lg text-xs text-slate-800 dark:text-zinc-100';
const lblCls = 'text-[10px] font-black uppercase tracking-wide text-slate-400 block mb-1';

const CARD = `g.jsxs("div",{className:"bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-slate-200 dark:border-zinc-800 shadow-sm",children:[g.jsxs("div",{className:"flex items-center gap-2 mb-1",children:[g.jsx("span",{className:"text-lg",children:"🎓"}),g.jsx("h3",{className:"font-black text-slate-800 dark:text-zinc-100 text-sm",children:"e-Rapor SD 2025.1 — kirim nilai otomatis"})]}),g.jsx("p",{className:"text-[11px] text-slate-500 dark:text-zinc-400 mb-3",children:"Setelah Simpan Nilai, nilai kelas+mapel ini dikirim ke e-Rapor lewat bridge di komputer e-Rapor (folder erapor-bridge). Bridge mati? Nilai tetap tersimpan lokal."}),g.jsxs("div",{className:"space-y-2.5",children:[g.jsxs("label",{className:"flex items-center gap-2 cursor-pointer",children:[g.jsx("input",{type:"checkbox",checked:!!SdEr.enabled,onChange:m=>SdErSimpan({enabled:m.target.checked}),className:"w-4 h-4 rounded accent-indigo-600"}),g.jsx("span",{className:"text-xs font-bold text-slate-700 dark:text-zinc-200",children:"Aktifkan pengiriman otomatis ke e-Rapor"})]}),g.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[g.jsxs("div",{children:[g.jsx("label",{className:${JSON.stringify(lblCls)},children:"Alamat bridge"}),g.jsx("input",{value:SdEr.url,onChange:m=>SdErSimpan({url:m.target.value}),placeholder:"http://localhost:8787",className:${JSON.stringify(selCls)}})]}),g.jsxs("div",{children:[g.jsx("label",{className:${JSON.stringify(lblCls)},children:"Ambang TP (nilai >= ini = T, selain itu R)"}),g.jsx("input",{type:"number",min:"0",max:"100",value:String(SdEr.tpMin==null?70:SdEr.tpMin),onChange:m=>SdErSimpan({tpMin:Number(m.target.value)||0}),className:${JSON.stringify(selCls)}})]})]}),g.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[g.jsxs("div",{children:[g.jsx("label",{className:${JSON.stringify(lblCls)},children:"Kelas di e-Rapor"}),(SdEr.kelasList&&SdEr.kelasList.length)?g.jsx("select",{value:SdEr.kelas||SdEr.kelasList[0]||"",onChange:m=>SdErSimpan({kelas:m.target.value}),className:${JSON.stringify(selCls)},children:(SdEr.kelasList||[]).map(x=>g.jsx("option",{value:x,children:x},x))}):g.jsx("input",{value:SdEr.kelas||"",placeholder:"tekan Uji Koneksi",onChange:m=>SdErSimpan({kelas:m.target.value}),className:${JSON.stringify(selCls)}})]}),g.jsxs("div",{children:[g.jsx("label",{className:${JSON.stringify(lblCls)},children:"Mata Pelajaran di e-Rapor"}),(SdEr.mapelList&&SdEr.mapelList.length)?g.jsx("select",{value:SdEr.mapel||SdEr.mapelList[0]||"",onChange:m=>SdErSimpan({mapel:m.target.value}),className:${JSON.stringify(selCls)},children:(SdEr.mapelList||[]).map(x=>g.jsx("option",{value:x,children:x},x))}):g.jsx("input",{value:SdEr.mapel||"",placeholder:"tekan Uji Koneksi",onChange:m=>SdErSimpan({mapel:m.target.value}),className:${JSON.stringify(selCls)}})]})]}),g.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[g.jsx("button",{type:"button",disabled:!!SdEr.busy,onClick:()=>SdErProbe(),className:"px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer disabled:opacity-50",children:SdEr.busy?"⏳ Memproses...":"🔍 Uji Koneksi e-Rapor"}),g.jsx("span",{className:"text-[11px] font-semibold text-slate-500 dark:text-zinc-400",children:SdEr.msg||""})]})]})]})`;

const CARD_FIND = 'children:"⚡ Simpan Konfigurasi"})';
const CARD_REPLACE = CARD_FIND + ',' + CARD;

/* --------------------------------------------------------------- tulis -- */
const PAIRS = [
  ['erapor-state', STATE_FIND, STATE_REPLACE],
  ['erapor-helpers', HELPERS_FIND, HELPERS_REPLACE],
  ['erapor-fc-hook', FC_FIND, FC_REPLACE],
  ['erapor-card', CARD_FIND, CARD_REPLACE],
];

for (const [name, find] of PAIRS) {
  const n = w.split(find).length - 1;
  if (n !== 1) throw new Error(`[${name}] expected 1 match, found ${n}`);
}

const out = [
  '// 101 — sinkron nilai otomatis ke e-Rapor SD 2025.1 (alur Import Nilai Rapor resmi).',
  '// Dibuat oleh tools/gen-101-erapor.js (jangan diedit tangan).',
  '//',
  '// - Kartu "e-Rapor SD 2025.1" di tab Pengaturan: sakelar (default MATI), alamat',
  '//   bridge http://localhost:8787, ambang TP T/R, dropdown kelas+mapel hasil /probe.',
  '// - Setelah Simpan Nilai (fc): SdErKirim(...) POST /sync berisi nilai akhir 0-100',
  '//   per siswa untuk kelas+mapel aktif. Bridge mengisi format resmi e-Rapor',
  '//   (NILAI RAPOR + T/R per TP) lalu mengunggahnya — deskripsi capaian tertinggi/',
  '//   terendah digenerate e-Rapor seperti input manual.',
  '// - Bridge mati / fetch gagal -> pesan info saja; penyimpanan nilai TIDAK terganggu.',
  '',
];
for (const [name, find, replace] of PAIRS) {
  out.push(`must(\n  ${JSON.stringify(name)},\n  ${JSON.stringify(find)},\n  ${JSON.stringify(replace)}\n);\n`);
}

const dest = path.join(ROOT, 'tools', 'blocks', '101-erapor.js');
fs.writeFileSync(dest, out.join('\n') + '\n');
console.log(`wrote ${dest} with ${PAIRS.length} must() calls`);
