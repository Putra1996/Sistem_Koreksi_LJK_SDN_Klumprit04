const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const answers = 'A B B A A C B A B C A D B D B C D A B C B D B A C B A D AC BD';
const KEY = 'A-B-B-A-A-C-B-A-B-C-A-D-B-D-B-C-D-A-B-C-B-D-B-A-C-B-A-D-AC-BD';
(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');

  // 1) key from the sheet paste
  click(w, byText(d, /^🗝 Kunci Jawaban$/)[0]); await wait(400);
  setVal(w, d.querySelector('textarea'),
    '1. A 6. C 11. A 16. C 21. B 26. B\n2. B 7. B 12. D 17. D 22. D 27. A\n3. B 8. A 13. B 18. A 23. B 28. D\n4. A 9. B 14. D 19. B 24. A 29. A dan C\n5. A 10. C 15. B 20. C 25. C 30. B dan D');
  await wait(400);
  console.log('key stored:', d.querySelector('textarea').value);

  // 2) add a student
  click(w, byText(d, /Data Siswa/)[0]); await wait(400);
  const nameInput = Array.from(d.querySelectorAll('input')).find((i) => /Nama/i.test(i.placeholder || ''));
  setVal(w, nameInput, 'SITI RAHAYU'); await wait(200);
  click(w, byText(d, /Tambah Siswa/)[0]); await wait(500);
  console.log('students:', w.localStorage.getItem('sdn04_siswa'));

  // 3) score + save
  click(w, byText(d, /Koreksi & Nilai/)[0]); await wait(600);
  const inp = d.querySelector('input[placeholder*="Rentetan"]');
  setVal(w, inp, answers); await wait(500);
  console.log('BENAR:', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], '/30');
  click(w, byText(d, /Simpan Nilai Siswa/)[0]); await wait(800);
  const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
  console.log('saved:', JSON.stringify(saved.map((r) => ({ nama: r.nama, pg: r.pg, nilai: r.nilai, jawaban: r.jawabanSiswa }))));

  // 4) ranking shows it
  click(w, byText(d, /Ranking Nilai/)[0]); await wait(600);
  console.log('ranking has SITI:', /SITI/.test(txt(root)));
  const row = txt(root).match(/SITI RAHAYU([\s\S]{0,80})/);
  console.log('ranking row:', row && row[1].trim().slice(0, 60));
})();
