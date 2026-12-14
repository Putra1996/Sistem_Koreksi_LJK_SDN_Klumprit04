#!/usr/bin/env python3
"""Emits tools/blocks/080-ocr.js: the OCR paths that still collapse a scanned
answer sheet into one letter per number.

* the key OCR fallback trims the raw text to F *characters* -> use SDN04_PAD
* the "jawaban terbaca" toast prints the character count -> print number count
"""
import json, sys

APP = open('tools/app.js', encoding='utf8').read()

def one(s):
    n = APP.count(s)
    if n != 1:
        sys.exit('anchor matched %d times:\n%s' % (n, s[:120]))
    return s

edits = [
    # key OCR fallback: raw text -> one letter per number
    (
        'ocr-key-fallback',
        one('const Pe=q.data.text.replace(/\\s+/g,"").toUpperCase().replace(/[^ABCDE]/g,"").substring(0,F);'),
        'const Pe=SDN04_PAD(SDN04_KEYIN(q.data.text),F);',
    ),
    # toast after reading the key image
    (
        'ocr-key-toast-a',
        one('Ne(`Berhasil membaca ${Pe.length} jawaban!`)'),
        'Ne(`Berhasil membaca ${SDN04_SPLIT(Pe,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length} nomor!`)',
    ),
    (
        'ocr-key-toast-b',
        one('Ne(`Berhasil membaca ${pe.length} jawaban!`)'),
        'Ne(`Berhasil membaca ${SDN04_SPLIT(pe,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length} nomor!`)',
    ),
]

out = ["// OCR results are stored one field per number, never one character per", "// number, so a scanned key can hold multiple letters on one question.", ""]
for name, find, rep in edits:
    out += ['must(', '  ' + json.dumps(name) + ',', '  ' + json.dumps(find) + ',',
            '  ' + json.dumps(rep) + ');', '']
open('tools/blocks/080-ocr.js', 'w', encoding='utf8').write('\n'.join(out))
print('wrote tools/blocks/080-ocr.js with %d edits' % len(edits))
