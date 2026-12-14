import json, re

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    assert APP.count(s) == 1, (APP.count(s), s[:70])
    return s

def span(start, end):
    i = APP.index(start)
    assert APP.count(start) == 1, ('ambiguous', start[:50])
    j = APP.index(end, i)
    return APP[i:j]

# ------------------------------------------------------------------ panel ---
orig_textarea = span('g.jsx("textarea",{value:j,onChange:m=>G(m.target.value',
                     'rows:3})') + 'rows:3})'

STRIP = (
    'g.jsx("div",{className:"mb-3 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700",'
    'children:[g.jsx("div",{className:"flex flex-wrap gap-1.5 items-start",children:['
    'g.jsx("span",{className:"text-[10px] font-black uppercase tracking-wider text-slate-400 pt-1",children:"Per nomor:"}),'
    'SDN04_SPLIT(j,Math.max(F,SDN04_KEYLEN(j))).map(function(aam,aan){var aao=SDN04_CANON(aam);'
    'return g.jsxs("div",{className:(aao!=="-"?'
    '"bg-white dark:bg-zinc-900 border-slate-300 dark:border-zinc-600":'
    '"bg-slate-100 dark:bg-zinc-800 border-dashed border-slate-300 dark:border-zinc-700")'
    '+" border rounded-lg px-1.5 py-1 text-[10px] font-bold leading-tight text-center min-w-[34px]",'
    'title:"Nomor "+(aan+1)+" = "+SDN04_ANS(aao),children:['
    'g.jsx("span",{className:"block text-[8px] text-slate-400 font-black leading-none",children:aan+1}),'
    'g.jsx("span",{className:aao!=="-"?'
    '"text-slate-700 dark:text-zinc-100 font-black":"text-slate-400 dark:text-zinc-500",children:SDN04_ANS(aao)})'
    ']},aan)})]}),'
    'g.jsx("p",{className:"text-[10px] text-slate-400 mt-1.5",'
    'children:"Tanda + berarti nomor itu punya lebih dari satu jawaban benar."})]}),'
)

TOGGLE = (
    'g.jsxs("button",{type:"button",onClick:function(){aal(function(x){return !x})},'
    'className:"w-full mb-2 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 underline",'
    'children:[aak?"▲ Sembunyikan papan pilih per nomor":"▼ Isi kunci dengan klik huruf per nomor (tanpa ketik)"]}),'
)

BOARD = (
    'aak&&g.jsx("div",{className:"mb-3 grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1",'
    'children:Array.from({length:Math.max(F,SDN04_KEYLEN(j))}).map(function(aap,aaq){'
    'var aar=SDN04_CANON(SDN04_SPLIT(j,Math.max(F,SDN04_KEYLEN(j)))[aaq]||"-"),aas=SDN04_OPTIONS(aar);'
    'return g.jsxs("div",{className:"border border-slate-200 dark:border-zinc-700 rounded-xl p-1.5 bg-white dark:bg-zinc-900",children:['
    'g.jsx("div",{className:"text-[9px] font-black text-slate-400 mb-1",children:"No. "+(aaq+1)}),'
    'g.jsx("div",{className:"flex flex-wrap gap-1",children:["A","B","C","D","E"].map(function(aat){'
    'var aau=aas.indexOf(aat)>=0;'
    'return g.jsx("button",{type:"button",onClick:function(){G(SDN04_SET(j,Math.max(F,SDN04_KEYLEN(j)),aaq+1,aat))},'
    'className:(aau?"bg-indigo-600 text-white":"bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300")'
    '+" w-5 h-5 rounded-md text-[9px] font-black cursor-pointer border-0",children:aat},aat)})}),'
    'g.jsx("button",{type:"button",onClick:function(){G(SDN04_SET(j,Math.max(F,SDN04_KEYLEN(j)),aaq+1,"-"))},'
    'className:"mt-1 w-full text-[8px] font-bold text-slate-400 hover:text-rose-500 uppercase",children:"kosong"})'
    ']},aaq)})}),'
)

NEW_TEXTAREA = (
    'g.jsx("textarea",{value:j,onChange:m=>G(SDN04_KEYIN(m.target.value)),'
    'className:"w-full tracking-widest font-mono bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 '
    'p-3 rounded-xl text-center text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500",'
    'placeholder:"Contoh: ABCCD+E (C+D = dua jawaban pada nomor 4), atau tempel A, B, C / A dan C",rows:3})'
)

edits = [
    ('key-panel', orig_textarea, STRIP + TOGGLE + BOARD + NEW_TEXTAREA),

    ('key-counter',
     one('"Terisi: ",g.jsxs("strong",{className:j.length===F?"text-emerald-600 dark:text-emerald-400 font-extrabold":'
         '"text-amber-600 dark:text-amber-400 font-extrabold",children:[j.length," / ",F]})," huruf"]}),'
         'g.jsx("span",{children:"Hanya huruf A, B, C, D, E"})'),
     '"Terisi: ",g.jsxs("strong",{className:SDN04_FILLED(j,F)?"text-emerald-600 dark:text-emerald-400 font-extrabold":'
     '"text-amber-600 dark:text-amber-400 font-extrabold",children:[SDN04_SPLIT(j,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length," / ",F]}),'
     '" nomor"]}),g.jsx("span",{children:"Huruf A-E; pakai + untuk jawaban ganda (mis. C+D)"})'),

    ('key-warning-open',
     one('j.length>0&&g.jsxs("div",{className:"mt-3 space-y-2",children:[j.length<F&&'),
     'SDN04_SPLIT(j,Math.max(F,SDN04_KEYLEN(j))).some(function(x){return SDN04_CANON(x)!=="-"})&&'
     'g.jsxs("div",{className:"mt-3 space-y-2",children:[!SDN04_FILLED(j,F)&&'),

    ('key-warning-short',
     one('"Jumlah terisi (",j.length," huruf) kurang dari target konfigurasi ("'),
     '"Jumlah nomor terisi (",SDN04_SPLIT(j,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length,'
     '") kurang dari target konfigurasi ("'),

    ('key-warning-long',
     one('j.length>F&&g.jsxs(Wr.div'), 'SDN04_KEYLEN(j)>F&&g.jsxs(Wr.div'),

    ('key-warning-long-body',
     one('"Jumlah terisi (",j.length," huruf) melebihi target konfigurasi ("'),
     '"Jumlah nomor (",SDN04_KEYLEN(j),") melebihi target konfigurasi ("'),

    ('key-warning-perfect',
     one('j.length===F&&g.jsxs(Wr.div'), 'SDN04_FILLED(j,F)&&SDN04_KEYLEN(j)===F&&g.jsxs(Wr.div'),

    ('key-warning-perfect-body',
     one('"Panjang kunci (",j.length," huruf) sangat pas'),
     '"Panjang kunci (",F," nomor) sangat pas'),

    ('key-dup-compare',
     one('if(V===j&&(m!==It||D!==Ft))return{kelas:m,mapel:D}'),
     'if(SDN04_PAD(V,Math.max(F,SDN04_KEYLEN(j)))===SDN04_PAD(j,Math.max(F,SDN04_KEYLEN(j)))&&(m!==It||D!==Ft))return{kelas:m,mapel:D}'),

    ('key-bank-row-value',
     one('className:"font-mono text-[10px] break-all tracking-wider text-slate-500",children:D}'),
     'className:"font-mono text-[10px] break-all tracking-wider text-slate-500",'
     'children:SDN04_HUMAN(D,Math.max(F,SDN04_KEYLEN(D)))}'),

    ('key-bank-load-alert',
     one('alert(`✔ Berhasil memuat kunci ${It} - ${Ft} (${m.length} nomor).`)'),
     'alert(`✔ Berhasil memuat kunci ${It} - ${Ft} (${SDN04_SPLIT(m,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length} nomor).`)'),

    ('key-bank-dup-guard',
     one('for(const[ne,q]of Object.entries(wt[It]))if(q===j&&ne!==Ft){A=ne;break}'),
     'for(const[ne,q]of Object.entries(wt[It]))if(SDN04_PAD(q,Math.max(F,SDN04_KEYLEN(q)))'
     '===SDN04_PAD(j,Math.max(F,SDN04_KEYLEN(j)))&&ne!==Ft){A=ne;break}'),
]

out = ['// Manual key editor: multi-answer input, per-number strip and A-E board.', '']
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/030-keypage.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote', len(edits), 'edits')
