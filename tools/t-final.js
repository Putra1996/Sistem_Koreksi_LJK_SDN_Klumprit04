// Final smoke test: boots the shipped index.html (not the intermediate copy).
const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
(async () => {
  const w = await boot('index.html');
  const d = w.document, root = d.getElementById('root');
  console.log('title:', d.title.includes('Koreksi') || /Koreksi PG/.test(txt(root)));
  // key page: paste the Kelas 4 key straight from the sheet (mixed single + multi)
  click(w, btn(d, /Kunci Jawaban/)); await wait(500);
  const ta = d.querySelector('textarea');
  setVal(w, ta, '1. B 2. A 3. C 4. D 5. B 6. A, B, C 7. C 8. D 9. B 10. A 11. C 12. B 13. B 14. A 15. A, B 16. D 17. B 18. A 19. C 20. D 21. B 22. A 23. C 24. D 25. B 26. A 27. Semua benar 28. D 29. B 30. A');
  await wait(500);
  const stored = ta.value;
  console.log('key stored:', stored);
  console.log('counter:', (txt(root).match(/Terisi: \d+ \/ \d+ nomor/) || [])[0]);
  // scoring page: type the same answers and confirm full marks
  click(w, btn(d, /Koreksi & Nilai/)); await wait(600);
  const inp = d.querySelector('input[placeholder*="Rentetan"]');
  setVal(w, inp, 'B A C D B ABC C D B A C B B A AB D B A C D B A C D B A ABCDE D B A');
  await wait(500);
  console.log('BENAR:', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], '/ 30');
  // multi answer by typing "A+C" into one number via the board toggle
  const tog = btn(d, /Aktifkan Multi Jawaban/);
  if (tog) { click(w, tog); await wait(300); }
  console.log('multi mode:', btn(d, /Multi Jawaban: AKTIF/) ? 'ON' : 'OFF');
})();
