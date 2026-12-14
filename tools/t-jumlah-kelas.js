// 099 — jumlah soal PG/uraian & bobot per butir uraian per kelas (Kelas 1–6).
const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype
    : el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
};
const numInputs = (d) => Array.from(d.querySelectorAll('input[type="number"]'));
const hasil = [];
const cek = (nama, ok, info) => { hasil.push(ok); console.log((ok ? 'OK  ' : 'FAIL') + ' ' + nama + (info !== undefined ? ' -> ' + info : '')); };

(async () => {
  // 1) data lama {pg,uraian} tetap berlaku untuk semua kelas, bobot bawaan 3
  const w0 = await boot('tools/index.patched.html', { sdn04_pengaturan: JSON.stringify({ pg: 20, uraian: 4 }) });
  const d0 = w0.document;
  click(w0, btn(d0, /^🗝 Kunci Jawaban$/)); await wait(500);
  cek('data lama {pg:20, uraian:4} terbaca', numInputs(d0).slice(0, 2).map((i) => i.value).join('/') === '20/4', numInputs(d0).slice(0, 2).map((i) => i.value).join('/'));
  cek('bobot bawaan 3', /Nilai maksimal: 32 poin/.test(txt(d0.getElementById('root'))), (txt(d0.getElementById('root')).match(/Nilai maksimal: \d+ poin/) || [])[0]);

  // 2) atur Kelas 1 lalu Kelas 2 secara terpisah
  const w = await boot('tools/index.patched.html', { sdn04_pengaturan: JSON.stringify({ kelas: { 'Kelas 2': { pg: 8, uraian: 2, bobot: 5 } } }) });
  const d = w.document, root = d.getElementById('root');
  click(w, btn(d, /^🗝 Kunci Jawaban$/)); await wait(500);
  // kotak "Jumlah Soal Satu Kelas": input ke-1 PG, ke-2 uraian, ke-3 bobot per butir
  const bobotInput = () => numInputs(d)[2];
  // Kelas 1 default 30/5/3
  cek('Kelas 1 awal 30/5/3', numInputs(d).slice(0, 2).map((i) => i.value).join('/') === '30/5' && bobotInput().value === '3', numInputs(d).slice(0, 2).map((i) => i.value).join('/') + ' bobot ' + bobotInput().value);

  setVal(w, numInputs(d)[0], '12'); await wait(250);
  setVal(w, numInputs(d)[1], '3'); await wait(250);
  setVal(w, bobotInput(), '6'); await wait(250);
  cek('total poin Kelas 1 = 12 + 3x6 = 30', /Nilai maksimal: 30 poin/.test(txt(root)), (txt(root).match(/Nilai maksimal: \d+ poin/) || [])[0]);
  click(w, btn(d, /Simpan Jumlah Soal/)); await wait(400);
  const st1 = JSON.parse(w.localStorage.getItem('sdn04_pengaturan') || '{}');
  cek('Kelas 1 tersimpan', st1.kelas && st1.kelas['Kelas 1'].pg === 12 && st1.kelas['Kelas 1'].uraian === 3 && st1.kelas['Kelas 1'].bobot === 6, JSON.stringify(st1.kelas && st1.kelas['Kelas 1']));
  cek('Kelas 2 tidak berubah', st1.kelas && st1.kelas['Kelas 2'].pg === 8 && st1.kelas['Kelas 2'].bobot === 5, JSON.stringify(st1.kelas && st1.kelas['Kelas 2']));

  // pindah ke Kelas 2 lewat select "Simpan/Muat untuk Kelas"
  const kelasSel = Array.from(root.querySelectorAll('select')).find((s) => /Simpan\/Muat untuk Kelas|Kelas 1/.test(txt(s)) && /Kelas 3/.test(txt(s)));
  const selKelas = kelasSel || Array.from(root.querySelectorAll('select')).find((s) => Array.from(s.options || []).some((o) => o.value === 'Kelas 2'));
  setVal(w, selKelas, 'Kelas 2'); await wait(400);
  cek('Kelas 2 tampil 8/2/5', numInputs(d).slice(0, 2).map((i) => i.value).join('/') === '8/2' && bobotInput().value === '5', numInputs(d).slice(0, 2).map((i) => i.value).join('/') + ' bobot ' + bobotInput().value);
  cek('total poin Kelas 2 = 8 + 2x5 = 18', /Nilai maksimal: 18 poin/.test(txt(root)), (txt(root).match(/Nilai maksimal: \d+ poin/) || [])[0]);

  // 3) simpan & buka ulang -> Kelas 2 tetap 8/2/5, Kelas 1 tetap 12/3/6
  const w2 = await boot('tools/index.patched.html', { sdn04_pengaturan: JSON.stringify(st1) });
  const d2 = w2.document, root2 = d2.getElementById('root');
  click(w2, btn(d2, /^🗝 Kunci Jawaban$/)); await wait(500);
  const sel2 = Array.from(root2.querySelectorAll('select')).find((s) => Array.from(s.options || []).some((o) => o.value === 'Kelas 2'));
  setVal(w2, sel2, 'Kelas 2'); await wait(400);
  cek('Kelas 2 dipulihkan setelah reload', numInputs(d2).slice(0, 2).map((i) => i.value).join('/') === '8/2' && numInputs(d2)[2].value === '5', numInputs(d2).slice(0, 2).map((i) => i.value).join('/') + ' bobot ' + numInputs(d2)[2].value);

  // 4) nilai maksimal & skor uraian mengikuti bobot kelas aktif
  const w3 = await boot('tools/index.patched.html', {
    sdn04_pengaturan: JSON.stringify({ kelas: { 'Kelas 1': { pg: 5, uraian: 2, bobot: 10 } } }),
    sdn04_siswa: JSON.stringify([{ nisn: '', nama: 'SISWA SATU', kelas: 'Kelas 1' }]),
  });
  const d3 = w3.document, root3 = d3.getElementById('root');
  click(w3, btn(d3, /^🗝 Kunci Jawaban$/)); await wait(500);
  setVal(w3, d3.querySelector('textarea'), 'A B C D E'); await wait(400);
  click(w3, btn(d3, /Koreksi & Nilai/)); await wait(800);
  setVal(w3, d3.querySelector('input[placeholder*="Rentetan"]'), 'A B C D E'); await wait(600);
  const cards = Array.from(root3.querySelectorAll('div')).filter((el) => /^Uraian #/.test(txt(el)) && el.querySelectorAll('input').length === 2);
  cek('2 kartu uraian', cards.length === 2, String(cards.length));
  cek('maks tiap uraian = bobot 10', cards.length === 2 && cards.every((c) => c.querySelectorAll('input')[1].value === '10'), cards.length ? JSON.stringify(cards.map((c) => Array.from(c.querySelectorAll('input')).map((i) => i.value))) : '');
  if (cards.length) { setVal(w3, cards[0].querySelectorAll('input')[0], '10'); await wait(300); }
  click(w3, btn(d3, /Simpan Nilai Siswa/)); await wait(900);
  const rec = JSON.parse(w3.localStorage.getItem('sdn04_nilai') || '[]')[0] || {};
  cek('nilai (5 PG + 10 uraian)/(5 + 2x10) = 60', rec.nilai === 60 && rec.maksUraian === 20 && rec.uraian === 10, JSON.stringify({ pg: rec.pg, uraian: rec.uraian, maksUraian: rec.maksUraian, nilai: rec.nilai }));

  const gagal = hasil.filter((x) => !x).length;
  console.log(hasil.filter((x) => x).length + '/' + hasil.length + ' OK');
  process.exit(gagal ? 1 : 0);
})();
