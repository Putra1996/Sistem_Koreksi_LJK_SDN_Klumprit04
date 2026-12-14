import json

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    assert APP.count(s) == 1, (APP.count(s), s[:90])
    return s

# ---------------------------------------------------------------------------
# A. Unduhan otomatis .json setiap aplikasi dibuka -> DIMATIKAN.
#    Cadangan lokal (localStorage "sdn04_auto_backup") tetap berjalan.
# ---------------------------------------------------------------------------
AUTO_DL = (
    'T.useEffect(()=>{(xe.length>0||ce.length>0)&&ta()},[xe,ce]),'
    'T.useEffect(()=>{const m=setInterval(()=>{ta()},3e5);return()=>clearInterval(m)},[xe,ce]);'
)

AUTO_DL_OFF = (
    'T.useEffect(()=>{try{localStorage.removeItem("sdn04_last_download_backup"),'
    'localStorage.setItem("sdn04_auto_download","off")}catch{}},[xe,ce]);'
)

# ---------------------------------------------------------------------------
# B. Pustaka Google Drive (satu file tetap, ditimpa bukan menumpuk).
# ---------------------------------------------------------------------------
LIB = r'''
var SDN04_DRIVE_NAME = "SDN04_DATA_KELAS.json";

function SDN04_DRIVE_QUERY(folder) {
  var q = "name='" + SDN04_DRIVE_NAME + "' and trashed=false";
  if (folder) q += " and '" + folder + "' in parents";
  return "?q=" + encodeURIComponent(q) +
    "&fields=" + encodeURIComponent("files(id,name,modifiedTime,webViewLink)") +
    "&orderBy=" + encodeURIComponent("modifiedTime desc") + "&pageSize=1";
}

async function SDN04_DRIVE_CARI(token, folder) {
  var r = await fetch("https://www.googleapis.com/drive/v3/files" + SDN04_DRIVE_QUERY(folder), {
    headers: { Authorization: "Bearer " + token }
  });
  if (!r.ok) throw new Error("Drive menolak permintaan (" + r.status + ")");
  var d = await r.json();
  return (d.files && d.files[0]) || null;
}

async function SDN04_DRIVE_BACA(token, id) {
  var r = await fetch(
    "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(id) + "?alt=media",
    { headers: { Authorization: "Bearer " + token } }
  );
  if (!r.ok) throw new Error("Gagal membaca file (" + r.status + ")");
  return await r.json();
}

async function SDN04_DRIVE_BUAT(token, isi, folder) {
  var meta = { name: SDN04_DRIVE_NAME, mimeType: "application/json" };
  if (folder) meta.parents = [folder];
  var b = "sdn04-boundary";
  var body = "--" + b + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(meta) + "\r\n--" + b + "\r\nContent-Type: application/json\r\n\r\n" +
    JSON.stringify(isi) + "\r\n--" + b + "--";
  var r = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart" +
    "&fields=" + encodeURIComponent("id,name,modifiedTime,webViewLink"),
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "multipart/related; boundary=" + b
      },
      body: body
    }
  );
  if (!r.ok) throw new Error("Gagal membuat file (" + r.status + ")");
  return await r.json();
}

async function SDN04_DRIVE_TIMPA(token, id, isi) {
  var r = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files/" + encodeURIComponent(id) +
    "?uploadType=media&fields=" + encodeURIComponent("id,name,modifiedTime,webViewLink"),
    {
      method: "PATCH",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(isi)
    }
  );
  if (!r.ok) throw new Error("Gagal menyimpan file (" + r.status + ")");
  return await r.json();
}
'''

# ---------------------------------------------------------------------------
# C. State untuk kotak sinkron.
# ---------------------------------------------------------------------------
HOOKS_ANCHOR = (
    '[Ir,mn]=T.useState(()=>{const m=localStorage.getItem("sdn04_google_token_time");'
    'return m?Number(m):null}),[Pi,no]=T.useState(!1),[ms,Ds]=T.useState(!1),'
)

HOOKS = (
    HOOKS_ANCHOR +
    '[SdSyncInfo,SdSetSyncInfo]=T.useState(null),[SdBusy,SdSetBusy]=T.useState(!1),'
    '[SdMsg,SdSetMsg]=T.useState(""),'
)

# ---------------------------------------------------------------------------
# D. Aksi simpan / muat memakai token Google yang sudah ada di aplikasi.
# ---------------------------------------------------------------------------
LOCAL_HELPERS = (
    'xi=m=>{te(m),localStorage.setItem("sdn04_siswa",JSON.stringify(m))},'
    'Gn=m=>{ee(m),localStorage.setItem("sdn04_nilai",JSON.stringify(m))},'
    'va=m=>{jt(m),localStorage.setItem("sdn04_bank_kunci",JSON.stringify(m))};'
)

ACTIONS = r'''
xi=m=>{te(m),localStorage.setItem("sdn04_siswa",JSON.stringify(m))},
Gn=m=>{ee(m),localStorage.setItem("sdn04_nilai",JSON.stringify(m))},
va=m=>{jt(m),localStorage.setItem("sdn04_bank_kunci",JSON.stringify(m))};
SdToken=async()=>{if(At)return At;var t=await ji();if(!t)throw new Error("Login Google belum berhasil.");return t};
SdSimpan=async()=>{
  SdSetBusy(!0),SdSetMsg("\u23f3 Menyimpan ke Google Drive...");
  try{
    var t=await SdToken();
    var isi={aplikasi:"SDN04-KLUMPRIT-04",versi:1,updatedAt:Date.now(),
      siswa:xe,nilai:ce,kunci:j,settings:{pg:F,uraian:ue},bank:wt};
    var f=await SDN04_DRIVE_CARI(t,Nl);
    var hasil=f?await SDN04_DRIVE_TIMPA(t,f.id,isi):await SDN04_DRIVE_BUAT(t,isi,Nl);
    SdSetSyncInfo({at:Date.now(),count:ce.length,siswa:xe.length,url:hasil.webViewLink||""});
    SdSetMsg("\ud83d\udfe2 Tersimpan di Google Drive: "+ce.length+" nilai, "+xe.length+" siswa.");
  }catch(e){SdSetMsg("\u274c Gagal simpan: "+((e&&e.message)||e));}
  finally{SdSetBusy(!1);}
};
SdMuat=async()=>{
  if(!window.confirm("Muat data dari Google Drive? Data siswa & nilai di perangkat ini akan DIGANTI dengan data terakhir di Drive."))return;
  SdSetBusy(!0),SdSetMsg("\u23f3 Mengambil data dari Google Drive...");
  try{
    var t=await SdToken();
    var f=await SDN04_DRIVE_CARI(t,Nl);
    if(!f){SdSetMsg("\u2139\ufe0f Belum ada file "+SDN04_DRIVE_NAME+" di Drive ini. Klik Simpan ke Drive dulu.");return;}
    var d=await SDN04_DRIVE_BACA(t,f.id);
    if(!d||(!Array.isArray(d.nilai)&&!Array.isArray(d.siswa)))throw new Error("Isi file tidak dikenali.");
    if(Array.isArray(d.siswa))xi(d.siswa);
    if(Array.isArray(d.nilai))Gn(d.nilai);
    if(typeof d.kunci==="string"&&d.kunci){G(d.kunci),localStorage.setItem("sdn04_kunci",d.kunci);}
    if(d.bank)va(d.bank);
    if(d.settings){
      if(d.settings.pg)Z(Number(d.settings.pg));
      if(d.settings.uraian!=null)_e(Number(d.settings.uraian));
      localStorage.setItem("sdn04_pengaturan",JSON.stringify(d.settings));
    }
    SdSetSyncInfo({at:Date.now(),count:(d.nilai||[]).length,siswa:(d.siswa||[]).length,url:f.webViewLink||""});
    SdSetMsg("\ud83d\udfe2 Berhasil dimuat: "+(d.nilai||[]).length+" nilai, "+(d.siswa||[]).length+" siswa.");
  }catch(e){SdSetMsg("\u274c Gagal muat: "+((e&&e.message)||e));}
  finally{SdSetBusy(!1);}
};
'''

# ---------------------------------------------------------------------------
# E. Kotak UI "Sinkron Nilai Antar Perangkat".
# ---------------------------------------------------------------------------
CARD_ANCHOR = (
    'g.jsxs("div",{className:"bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 '
    'p-5 rounded-2xl shadow-sm h-fit",children:[g.jsx("h3",{className:"font-bold text-base text-indigo-700 '
    'dark:text-indigo-400 mb-2 pb-2 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-1.5",'
    'children:"\u2601\ufe0f Integrasi Google Cloud Workspace & Backup"})'
)

CARD = r'''
g.jsxs("div",{className:"bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm h-fit",children:[
g.jsxs("h3",{className:"font-bold text-base text-emerald-700 dark:text-emerald-400 mb-2 pb-2 border-b border-slate-100 dark:border-zinc-800 flex items-center gap-1.5",children:[g.jsx("span",{children:"\ud83d\udd04"})," Sinkron Nilai Antar Perangkat"]}),
g.jsx("p",{className:"text-xs text-slate-500 leading-relaxed mb-3",children:"Nilai disimpan ke akun Google guru (Google Drive). Buka aplikasi di HP/komputer lain, login dengan akun Google YANG SAMA, lalu klik Muat dari Drive \u2014 daftar siswa dan nilai jadi sama."}),
At
  ?g.jsxs("p",{className:"text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mb-2",children:["\ud83d\udfe2 Akun Google aktif: ",(gt&&gt.email)||"terhubung"]})
  :g.jsx("p",{className:"text-[10px] font-bold text-amber-600 dark:text-amber-400 mb-2",children:"\ud83d\udd34 Belum login Google. Tombol di bawah akan meminta login sekali."}),
g.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[
  g.jsx("button",{type:"button",onClick:SdSimpan,disabled:SdBusy,className:"bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-[11px] py-2.5 rounded-xl shadow transition border-0 cursor-pointer",children:SdBusy?"\u23f3 Proses...":"\u2b06\ufe0f Simpan ke Drive"}),
  g.jsx("button",{type:"button",onClick:SdMuat,disabled:SdBusy,className:"bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-50 text-slate-700 dark:text-zinc-200 font-bold text-[11px] py-2.5 rounded-xl shadow-sm transition border border-slate-200 dark:border-zinc-700 cursor-pointer",children:SdBusy?"\u23f3 Proses...":"\u2b07\ufe0f Muat dari Drive"})
]}),
SdMsg&&g.jsx("p",{className:"mt-2 text-[11px] font-semibold leading-snug text-slate-600 dark:text-zinc-300",children:SdMsg}),
SdSyncInfo&&g.jsxs("p",{className:"mt-1 text-[10px] text-slate-400",children:["Terakhir sinkron: ",new Date(SdSyncInfo.at).toLocaleString("id-ID")," \u00b7 ",SdSyncInfo.count," nilai \u00b7 ",SdSyncInfo.siswa," siswa ",SdSyncInfo.url?g.jsx("a",{href:SdSyncInfo.url,target:"_blank",rel:"noreferrer",className:"text-indigo-600 dark:text-indigo-400 underline ml-1",children:"buka file"}):null]}),
g.jsx("p",{className:"text-[10px] text-slate-400 mt-3 pt-2 border-t border-slate-100 dark:border-zinc-800",children:"Tersimpan sebagai SDN04_DATA_KELAS.json di Google Drive. Unduhan otomatis ke folder Download sudah dimatikan agar tidak mengganggu."})
]}),
'''

edits = [
    ('auto-download-off', one(AUTO_DL), AUTO_DL_OFF),
    ('drive-lib', one('function YDe(){'), LIB.strip() + '\nfunction YDe(){'),
    ('sync-hooks', one(HOOKS_ANCHOR), HOOKS),
    ('sync-actions', one(LOCAL_HELPERS), ACTIONS.strip()),
    ('sync-card', one(CARD_ANCHOR), CARD.strip() + CARD_ANCHOR),
]

out = ['// Unduhan otomatis dimatikan + sinkron data antar perangkat via Google Drive.', '']
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/045-cloud.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote', len(edits), 'edits')
