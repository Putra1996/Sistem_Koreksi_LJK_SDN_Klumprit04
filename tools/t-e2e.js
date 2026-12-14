const boot = require('./harness');
const H = require('./harness').helpers();
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 260) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};

// PJOK ASS Gasal 2026/2027 - transcribed from the six "KUNCI JAWABAN" sheets
const SHEETS = {
  'Kelas 1': [['1','B'],['2','A'],['3','C'],['4','B'],['5','A.C'],['6','B'],['7','B'],['8','C'],['9','B'],['10','A'],
              ['11','C'],['12','A.B'],['13','A'],['14','B'],['15','B'],['16','C'],['17','B'],['18','A.B'],['19','B'],['20','B'],
              ['21','A'],['22','B'],['23','A.B'],['24','B'],['25','B']],
  'Kelas 2': [['1','B'],['2','A'],['3','B'],['4','B'],['5','B'],['6','A'],['7','C'],['8','A'],['9','A'],['10','C'],
              ['11','B'],['12','C'],['13','A'],['14','A'],['15','C'],['16','A'],['17','B'],['18','A'],['19','C'],['20','A'],
              ['21','B'],['22','C'],['23','C'],['24','B'],['25','C']],
  'Kelas 3': [['1','B'],['2','B'],['3','A'],['4','C'],['5','A'],['6','A'],['7','B'],['8','B'],['9','A'],['10','C'],
              ['11','A'],['12','B'],['13','A'],['14','C'],['15','A'],['16','B'],['17','C'],['18','C'],['19','A'],['20','B'],
              ['21','A'],['22','C'],['23','A'],['24','C'],['25','B']],
  'Kelas 4': [['1','B'],['2','A'],['3','C'],['4','D'],['5','B'],['6','A, B, C'],['7','C'],['8','D'],['9','B'],['10','A'],
              ['11','C'],['12','B'],['13','B'],['14','A'],['15','A, B'],['16','D'],['17','B'],['18','A'],['19','C'],['20','D'],
              ['21','B'],['22','A'],['23','C'],['24','D'],['25','B'],['26','A'],['27','Semua benar'],['28','D'],['29','B'],['30','A']],
  'Kelas 5': [['1','A'],['2','B'],['3','B'],['4','A'],['5','A'],['6','C'],['7','B'],['8','A'],['9','B'],['10','C'],
              ['11','A'],['12','D'],['13','B'],['14','D'],['15','B'],['16','C'],['17','D'],['18','A'],['19','B'],['20','C'],
              ['21','B'],['22','D'],['23','B'],['24','A'],['25','C'],['26','B'],['27','A'],['28','D'],['29','A dan C'],['30','B dan D']],
  'Kelas 6': [['1','A'],['2','A'],['3','C'],['4','D'],['5','C'],['6','A'],['7','C'],['8','B'],['9','C'],['10','C'],
              ['11','B'],['12','B'],['13','D'],['14','A'],['15','B'],['16','B'],['17','A'],['18','C'],['19','D'],['20','B'],
              ['21','D'],['22','C'],['23','B'],['24','B'],['25','D'],['26','B'],['27','A'],['28','B'],['29','C'],['30','D']],
};
const sheetText = (rows) => rows.map(([n, a]) => `${n}. ${a}`).join('  ');
const expectKey = (rows) => rows.map(([, a]) => (/^semua benar$/i.test(a.trim()) ? 'ABCDE' : a.replace(/[.\s]/g, '').replace(/\bDAN\b/i, '').replace(',', ''))).join(' ');

(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  click(w, byText(d, /^🗝 Kunci Jawaban$/)[0]); await wait(400);

  let allOk = true;
  for (const kelas of Object.keys(SHEETS)) {
    const rows = SHEETS[kelas];
    const total = rows.length;
    setVal(w, d.querySelector('textarea'), sheetText(rows)); await wait(320);
    const counter = (txt(root).match(/Terisi: (\d+) \/ (\d+) nomor/) || []).slice(1);
    const parsed = H.SDN04_SPLIT(d.querySelector('textarea').value, total);
    const got = parsed.map((x) => (H.SDN04_ANS(x) === '–' ? '-' : H.SDN04_ANS(x).replace(/\+/g, '')));
    const want = rows.map(([, a]) => (/^semua benar$/i.test(a.trim()) ? 'ABCDE' : a.replace(/[.\s]/g, '').replace(/DAN/gi, '').replace(/,/g, '')));
    const ok = JSON.stringify(got) === JSON.stringify(want) && counter[0] === String(total);
    if (!ok) { allOk = false; console.log(kelas, 'MISMATCH', counter.join('/'), '\n got', got.join(' '), '\n want', want.join(' ')); }
    else console.log(`${kelas}: ${total} nomor OK, multi ${want.filter((w) => w.length > 1).length}`);
  }

  // scoring against the Kelas 5 key (paste the sheet, then use what the app stored)
  const k5 = SHEETS['Kelas 5'];
  const total = k5.length;
  setVal(w, d.querySelector('textarea'), sheetText(k5)); await wait(350);
  const storedKey = d.querySelector('textarea').value;
  const keyRows = H.SDN04_SPLIT(storedKey, total);
  console.log('stored key:', storedKey);
  console.log('key rows  :', keyRows.join(' '));
  click(w, byText(d, /Koreksi & Nilai/)[0]); await wait(500);
  const inp = d.querySelector('input[placeholder*="Rentetan"]');
  setVal(w, inp, keyRows.join(' ')); await wait(420);
  console.log('full correct answers ->', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], `/ ${total} (expect ${total})`);

  setVal(w, inp, keyRows.map((x, i) => (i === 6 ? 'A' : x)).join(' ')); await wait(420);
  console.log('one wrong (no.7) ->', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], `/ ${total} (expect ${total - 1})`);

  setVal(w, inp, keyRows.map((x, i) => (i === 28 ? 'A' : x)).join(' ')); await wait(420);
  console.log('half of multi (no.29) ->', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], `/ ${total} (expect ${total - 1})`);

  // reversed order inside a multi answer must still count
  setVal(w, inp, keyRows.map((x, i) => (i === 29 ? 'DB' : x)).join(' ')); await wait(420);
  console.log('reversed multi (no.30) ->', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], `/ ${total} (expect ${total})`);

  // save + ranking
  setVal(w, inp, keyRows.join(' ')); await wait(420);
  click(w, byText(d, /Data Siswa/)[0]); await wait(420);
  const nameInput = Array.from(d.querySelectorAll('input')).find((i) => /Nama/i.test(i.placeholder || ''));
  setVal(w, nameInput, 'SITI RAHAYU'); await wait(200);
  click(w, byText(d, /Tambah Siswa/)[0]); await wait(420);
  click(w, byText(d, /Koreksi & Nilai/)[0]); await wait(500);
  setVal(w, d.querySelector('input[placeholder*="Rentetan"]'), keyRows.join(' ')); await wait(420);
  click(w, byText(d, /Simpan Nilai Siswa/)[0]); await wait(700);
  const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
  console.log('saved:', saved.map((r) => `${r.nama} pg=${r.pg} nilai=${r.nilai}`).join('; ') || '(none)');
  console.log('stored answer:', saved[0] && saved[0].jawabanSiswa);
  console.log(allOk ? 'ALL SHEETS PARSE' : 'SOME SHEETS FAILED');
})();
