import json

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    assert APP.count(s) == 1, (APP.count(s), s[:70])
    return s

CARD_BTN_CLASS = (
    'w-8 h-8 sm:w-10 sm:h-10 lg:w-7 lg:h-7 rounded-full text-xs sm:text-sm lg:text-[10px] '
    'font-black flex items-center justify-center transition active:scale-90 relative '
    'cursor-pointer border-0 '
)

edits = []

# ---- letter buttons on each number card: highlight the whole answer set ----
edits.append((
    'card-letters',
    one('children:["A","B","C","D","E"].map(q=>{const X=ne===q;return g.jsxs("button",{onClick:pe=>{pe.stopPropagation(),Uo(D,q),dr(D===F?D:D+1)},'
        'className:`' + CARD_BTN_CLASS + '${X?"bg-indigo-600 text-white shadow":"bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-slate-300 hover:bg-slate-200"}`'),
    'children:["A","B","C","D","E"].map(aav=>{var aaw=SDN04_OPTIONS(SDN04_ROW(re,A)).indexOf(aav)>=0;'
    'return g.jsxs("button",{onClick:function(aax){aax.stopPropagation(),Uo(D,aav),'
    '!aaa&&!SDN04_IS_MULTI(SDN04_ROW(re,A))&&dr(D===F?D:D+1)},'
    'className:`' + CARD_BTN_CLASS + '${aaw?"bg-indigo-600 text-white shadow":'
    'SDN04_IS_MULTI(SDN04_ROW(re,A))?"bg-fuchsia-50 text-fuchsia-700 ring-1 ring-fuchsia-300 '
    'dark:bg-fuchsia-950/40 dark:text-fuchsia-300 dark:ring-fuchsia-900":'
    '"bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-slate-300 hover:bg-slate-200"}`'
))

# the inner markup of that button still references `X` and `q`
edits.append((
    'card-letter-inner',
    one('title:`Pilih ${q} untuk soal nomor ${D}`,children:[q,g.jsx("span",{className:`absolute -top-1 -right-1 text-[7px] font-bold '
        '${X?"text-white":"text-slate-400"}`,children:D})]},q)})})'),
    'children:[aav,g.jsx("span",{className:`absolute -top-1 -right-1 text-[7px] font-bold '
    '${aaw?"text-white":"text-slate-400"}`,children:D})]},aav)})}),g.jsx("span",{className:"hidden",children:"x"})'
))

# ---- answer input: accept "+" / "dan" and never truncate mid-group --------
edits.append((
    'answer-input',
    one('placeholder:"Rentetan jawaban PG siswa...",onChange:m=>tt(m.target.value.toUpperCase().slice(0,F).padEnd(F,"-"))})'),
    'placeholder:"Rentetan jawaban siswa, mis. ACBD+E, atau A B CD E",'
    'onChange:m=>tt(SDN04_KEYIN(m.target.value))})'
))

edits.append((
    'answer-hint',
    one('children:"Tanda dash (-) menunjukkan jawaban yang dilewati (kosong)."'),
    'children:"Tanda - berarti dilewati. Pakai + untuk jawaban ganda pada satu nomor '
    '(contoh: B+D), atau pisahkan tiap nomor dengan spasi."'
))

# ---- the multi-answer switch above the manual input ----------------------
edits.append((
    'multi-switch',
    one('g.jsx("label",{className:"text-xs font-bold text-slate-500 block mb-1",'
        'children:"Atau Input Manual Rentetan Karakter Terus-Menerus"})'),
    'g.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 mb-1",children:['
    'g.jsx("label",{className:"text-xs font-bold text-slate-500 block",'
    'children:"Atau Input Manual Rentetan Karakter Terus-Menerus"}),'
    'g.jsx("button",{type:"button",onClick:function(){aab(!aaa)},'
    'className:(aaa?"bg-fuchsia-600 hover:bg-fuchsia-700 text-white":"bg-slate-100 dark:bg-zinc-800 '
    'text-slate-600 dark:text-zinc-300 hover:bg-slate-200")+" text-[10px] font-black px-2.5 py-1.5 '
    'rounded-lg border-0 cursor-pointer flex items-center gap-1 transition",'
    'title:"Bila aktif, klik huruf tidak berpindah nomor dan menambah jawaban kedua (mis. C lalu D = C+D)",'
    'children:[aaa?"Multi Jawaban: AKTIF":"Aktifkan Multi Jawaban"]})]}),'
    'g.jsx("p",{className:"text-[10px] text-slate-400 mb-1.5",'
    'children:aaa?"Klik huruf pada satu nomor untuk menambah jawaban (klik lagi untuk membatalkan). '
    'Keyboard tidak berpindah nomor otomatis.":'
    '"Setiap nomor menerima satu jawaban; klik huruf langsung pindah ke nomor berikutnya."})'
))

out = ['// Scoring page: per-number cards honour multi answers, plus a mode switch.', '']
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/040-pernumber.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote', len(edits))

