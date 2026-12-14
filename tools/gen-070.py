#!/usr/bin/env python3
"""Emits tools/blocks/070-views.js: components that still walk the answer
string by character even after the main scoring blocks (blank counter under the
save button, upper/lower half comparison, and the raport PDF grid)."""
import json, sys

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    n = APP.count(s)
    if n != 1:
        sys.exit('anchor matched %d times:\n%s' % (n, s[:120]))
    return s

edits = []

# 1. "jawaban kosong" counter under the save button
edits.append((
    'x-blank-count',
    one('for(let pe=0;pe<F;pe++)(re[pe]||"-")==="-"&&A++;'),
    'for(let pe=0;pe<F;pe++)SDN04_CANON(SDN04_ROW(re,pe))==="-"&&A++;',
))

# 2. upper/lower half comparison of per-number correctness
edits.append((
    'x-half-compare',
    one('D.forEach(Xe=>{const Je=Xe.jawabanSiswa||"",nt=Xe.kunciDipakai||"";Je[q]&&nt[q]&&Je[q]===nt[q]&&pe++});let ye=0;V.forEach(Xe=>{const Je=Xe.jawabanSiswa||"",nt=Xe.kunciDipakai||"";Je[q]&&nt[q]&&Je[q]===nt[q]&&ye++});'),
    'var aaz=function(aa1){return SDN04_CHECK(SDN04_ROW(aa1.kunciDipakai||"",q),SDN04_ROW(aa1.jawabanSiswa||"",q))};D.forEach(Xe=>{aaz(Xe)&&pe++});let ye=0;V.forEach(Xe=>{aaz(Xe)&&ye++});',
))

# 3. raport PDF exporter: one row per question number
edits.append((
    'x-pdf-raport-rows',
    one('const Le=je+1,Fe=pe[je]||"-",qe=ye[je]||"-";let Xe="Salah",Je=[220,38,38];Fe==="-"?(Xe="Lewat",Je=[100,116,139]):Fe===qe&&(Xe="Benar",Je=[16,185,129]);'),
    'const Le=je+1,Fe=SDN04_ROW(pe,je),qe=SDN04_ROW(ye,je);let Xe="Salah",Je=[220,38,38];Fe==="-"?(Xe="Lewat",Je=[100,116,139]):SDN04_CHECK(qe,Fe)&&(Xe="Benar",Je=[16,185,129]);',
))

# 4. per-number analysis grid on the ranking detail view (Y)
edits.append((
    'x-detail-grid',
    one('Y=(m,A)=>{const D=m.jawabanSiswa||"",V=[];for(let ne=0;ne<F;ne++){const q=D[ne]||"-",X=A[ne]||"-";let pe="skipped";'),
    'Y=(m,A)=>{const V=[];for(let ne=0;ne<F;ne++){const q=SDN04_ROW(m.jawabanSiswa||"",ne),X=SDN04_ROW(A,ne);let pe=SDN04_IS_EMPTY(q)?"skipped":SDN04_IS_EMPTY(X)?"no_key":SDN04_CHECK(X,q)?"correct":"incorrect";',
))

# 5. keyboard shortcut board: read the field, not a single character
edits.append((
    'x-keyboard-card',
    one('const D=A+1,V=Ut===D,ne=re[A]||"-";'),
    'const D=A+1,V=Ut===D,ne=SDN04_ROW(re,A);',
))

# 6. blank counter in the item analysis header
edits.append((
    'x-item-blank',
    one('let X=0;X<F;X++){const pe=Pr[X];if(!pe||pe==="-")'),
    'let X=0;X<F;X++){const pe=SDN04_ROW(Pr,X);if(SDN04_IS_EMPTY(pe))',
))


out = ["// Leftover per-character views: blank counter, half split, raport PDF grid.", ""]
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/070-views.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote tools/blocks/070-views.js with %d edits' % len(edits))
