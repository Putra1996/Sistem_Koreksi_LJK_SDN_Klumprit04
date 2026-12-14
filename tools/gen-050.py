import json

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    assert APP.count(s) == 1, (APP.count(s), s[:70])
    return s

VALID = '["A","B","C","D","E","-"].includes(m)'

edits = []

# ---- token strip: one span per number, multi answers folded --------------
edits.append((
    'scan-strip',
    one('uppercase break-all",children:$e.map((m,A)=>{const D=' + VALID + ';'),
    'uppercase break-all",children:$e.map((m,A)=>{const D=!SDN04_IS_EMPTY(m);'
))

edits.append((
    'scan-strip-text',
    one('children:m},A)})}),$e.some(m=>!' + VALID + ')'),
    'children:SDN04_ANS(m)},A)})}),$e.some(function(m){return SDN04_IS_EMPTY(m)})'
))

edits.append((
    'scan-strip-title',
    one('title:D?"":`Karakter aneh "${m}" terdeteksi! Klik pada kotak nomor di bawah untuk mengoreksinya.`'),
    'title:D?"":`Nomor ini belum terbaca. Klik kotak bernomor di bawah untuk mengisinya.`'
))

# ---- invalid banner copy -------------------------------------------------
edits.append((
    'scan-banner',
    one('children:"Beberapa karakter hasil pembacaan bukan huruf pilihan ganda yang valid '
        '(A, B, C, D, E, -). Klik langsung pada kotak kuning di bawah untuk memperbaikinya."'),
    'children:"Ada nomor yang belum terbaca. Klik kotak bernomor di bawah untuk mengisinya; '
    'bila satu soal punya beberapa jawaban benar, tulis A+C."'
))

# ---- verification grid ---------------------------------------------------
edits.append((
    'scan-grid',
    one('children:$e.map((m,A)=>{const D=' + VALID + ';return g.jsxs("button",{type:"button",'
        'onClick:()=>{const V=prompt(`Koreksi jawaban nomor ${A+1} (Ketik A/B/C/D/E atau -):`,m);'),
    'children:$e.map((m,A)=>{const D=!SDN04_IS_EMPTY(m);return g.jsxs("button",{type:"button",'
    'onClick:()=>{const V=prompt(`Koreksi jawaban nomor ${A+1} (ketik A-E; gabung dengan + mis. A+C; '
    '- untuk kosong):`,SDN04_ANS(m));'
))

edits.append((
    'scan-grid-apply',
    one('if(V!==null){const ne=V.toUpperCase().replace(/[^ABCDE-]/g,"").trim(),q=ne?ne[0]:"-",X=[...$e];'
        'X[A]=q,He(X),ft(`Nomor ${A+1} berhasil diubah menjadi ${q}!`,"success")}'),
    'if(V!==null){const q=SDN04_CANON(SDN04_SANITIZE(V)),X=SDN04_SPLIT(SDN04_JOIN($e),Math.max(F,SDN04_KEYLEN(SDN04_JOIN($e))));'
    'X[A]=q,He(X),ft(`Nomor ${A+1} diubah menjadi ${SDN04_ANS(q)}!`,"success")}'
))

edits.append((
    'scan-grid-cell',
    one('children:[g.jsxs("span",{className:"text-[9px] text-slate-400 dark:text-zinc-500 block font-bold leading-none mb-1",'
        'children:["No ",A+1]}),g.jsx("span",{className:`text-base font-black ${D?"text-slate-800 dark:text-zinc-100":'
        '"text-amber-600 dark:text-amber-400"}`,children:m}'),
    'children:[g.jsxs("span",{className:"text-[9px] text-slate-400 dark:text-zinc-500 block font-bold leading-none mb-1",'
    'children:["No ",A+1]}),g.jsx("span",{className:`text-base font-black ${D?"text-slate-800 dark:text-zinc-100":'
    '"text-amber-600 dark:text-amber-400"}`,children:SDN04_ANS(m)}'
))

edits.append((
    'scan-hint',
    one('children:"Cukup klik nomor di atas jika ada karakter aneh seperti tanda tanya (?) atau simbol angka. '
        'Koreksi Anda akan disimpan ke sistem setelah mengetuk tombol hijau di bawah."'),
    'children:"Klik nomor di atas bila hasil pindai salah baca. Bila satu soal punya lebih dari satu jawaban '
    'benar, tulis dengan tanda + (mis. A+C). Koreksi disimpan setelah menekan tombol hijau di bawah."'
))

# ---- applying the scan to the scoring panel ------------------------------
edits.append((
    'scan-apply',
    one('Bd=()=>{const m=$e.join("").padEnd(F,"-");tt(m);'),
    'Bd=()=>{const m=SDN04_PAD(SDN04_JOIN($e),F);tt(m);'
))

# ---- PDF report: "Salah" chip counted characters, not numbers -----------
edits.append((
    'pdf-chip-salah',
    one('" Salah (",F-jr.pg-(((qe=jr.jawabanSiswa)==null?void 0:qe.split("-").length)||1)+1,")'),
    '" Salah (",jr.jawabanSiswa?SDN04_SPLIT(jr.jawabanSiswa,F).filter(function(x,i2){'
    'var kk=SDN04_ROW(jr.kunciDipakai||"",i2);return x!=="-"&&!SDN04_CHECK(kk,x)}).length:0,")'
))

# ---- PDF per-number comparison table ------------------------------------
edits.append((
    'pdf-rows',
    one('const Fe=Le+1,qe=ye[Le]||"-",Xe=Pe[Le]||"-";let Je="Salah",nt=[220,38,38];'
        'qe==="-"?(Je="Lewat",nt=[100,116,139]):qe===Xe&&(Je="Benar",nt=[16,185,129]);'),
    'const Fe=Le+1,qe=SDN04_ROW(ye,Le),Xe=SDN04_ROW(Pe,Le);let Je="Salah",nt=[220,38,38];'
    'qe==="-"?(Je="Lewat",nt=[100,116,139]):SDN04_CHECK(Xe,qe)&&(Je="Benar",nt=[16,185,129]);'
))

out = ['// Scan (LJK) page + PDF report: multi-answer aware.', '']
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/050-scan-pdf.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote', len(edits))
