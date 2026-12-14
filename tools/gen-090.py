import json

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    assert APP.count(s) == 1, (APP.count(s), s[:90])
    return s

CLASS = ('"w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 '
         'dark:border-zinc-700 px-3 py-2 rounded-xl text-sm"')

# Anchor: the opening of the "Kelola Kunci Jawaban" card body.
ANCHOR = (
    'children:[g.jsx(SDe,{className:"w-5 h-5"})," Kelola Kunci Jawaban"]}),'
    'g.jsxs("div",{className:"space-y-4",children:['
)

COUNT_CARD = (
    'g.jsxs("div",{className:"mb-1 p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/25 '
    'border border-indigo-200/70 dark:border-indigo-900/40",children:['

    'g.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 mb-2",children:['
    'g.jsx("span",{className:"text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300",'
    'children:"\\ud83d\\udcdd Jumlah Soal Satu Kelas"}),'
    'g.jsxs("span",{className:"text-[10px] font-semibold text-indigo-600 dark:text-indigo-300",'
    'children:["Nilai maksimal: ",F+3*(ue||0)," poin"]})]}),'

    'g.jsxs("div",{className:"grid grid-cols-2 gap-3",children:['

    'g.jsxs("div",{children:['
    'g.jsx("label",{className:"text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1",'
    'children:"Jumlah Soal PG"}),'
    'g.jsx("input",{type:"number",inputMode:"numeric",min:1,max:100,step:1,value:F,'
    'onChange:m=>Z(Math.min(Math.max(Number(m.target.value||1),1),100)),'
    'className:' + CLASS + '}),'
    'g.jsx("span",{className:"text-[10px] text-slate-400",children:"1 \\u2013 100 butir pilihan ganda"})]}),'

    'g.jsxs("div",{children:['
    'g.jsx("label",{className:"text-xs font-bold text-slate-600 dark:text-zinc-300 block mb-1",'
    'children:"Jumlah Soal Uraian"}),'
    'g.jsx("input",{type:"number",inputMode:"numeric",min:0,max:20,step:1,value:ue,'
    'onChange:m=>_e(Math.min(Math.max(Number(m.target.value||0),0),20)),'
    'className:' + CLASS + '}),'
    'g.jsx("span",{className:"text-[10px] text-slate-400",children:"0 \\u2013 20 butir uraian (3 poin/butir)"})]})]}),'

    'g.jsxs("div",{className:"mt-3 flex flex-wrap items-center gap-2",children:['
    'g.jsx("button",{type:"button",onClick:()=>lo(F,ue),'
    'className:"bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-2 '
    'rounded-xl shadow transition border-0 cursor-pointer",children:"\\u26a1 Simpan Jumlah Soal"}),'
    'g.jsx("span",{className:"text-[10px] text-slate-500 dark:text-zinc-400 leading-snug flex-1 min-w-[140px]",'
    'children:"Berlaku untuk kunci, koreksi, dan nilai. Tersimpan di perangkat ini."})]})'
    ']}),'
)

edits = [
    ('key-count-card', one(ANCHOR), ANCHOR + COUNT_CARD),

    # uraian = 0 must survive a reload / backup restore (0 is falsy).
    ('boot-restore-uraian',
     one('ye.pg&&Z(Number(ye.pg)),ye.uraian&&_e(Number(ye.uraian))'),
     'ye.pg&&Z(Number(ye.pg)),ye.uraian!=null&&_e(Number(ye.uraian))'),

    ('restore-auto-uraian',
     one('m.settings.pg&&Z(Number(m.settings.pg)),m.settings.uraian&&_e(Number(m.settings.uraian))'),
     'm.settings.pg&&Z(Number(m.settings.pg)),m.settings.uraian!=null&&_e(Number(m.settings.uraian))'),

    ('restore-file-uraian',
     one('X.settings.pg&&Z(Number(X.settings.pg)),X.settings.uraian&&_e(Number(X.settings.uraian))'),
     'X.settings.pg&&Z(Number(X.settings.pg)),X.settings.uraian!=null&&_e(Number(X.settings.uraian))'),

    # every save of the settings shows the numbers back to the teacher.
    ('save-alert-body',
     one('alert("\u2714 Pengaturan (PG & Uraian) berhasil disimpan.")'),
     'alert("\u2714 Tersimpan: "+m+" soal PG + "+A+" soal uraian = total bobot "+(m+3*A)+" poin.")'),
]

out = ['// Explicit "jumlah soal PG / uraian" inputs on the Kelola Kunci Jawaban card.', '']
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/090-counts.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote', len(edits), 'edits')
