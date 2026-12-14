const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const btns = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const answerInput = (d) => d.querySelector('input[placeholder*="Rentetan"]');
(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  click(w, btn(d, /^🗝 Kunci Jawaban$/)); await wait(400);
  setVal(w, d.querySelector('textarea'), 'A B CD E B'); await wait(400);
  console.log('key textarea:', JSON.stringify(d.querySelector('textarea').value));
  console.log('counter:', (txt(root).match(/Terisi: [\d]+ \/ \d+ nomor/) || ['-'])[0]);
  click(w, btn(d, /Koreksi & Nilai/)); await wait(500);
  setVal(w, answerInput(d), 'A-B-DC-E-B'); await wait(400);
  const t = txt(root);
  console.log('BENAR:', (t.match(/BENAR\s*(\d+)/) || [])[1], '/5 | nilai:', (t.match(/Nilai Akhir Terhitung([\d.]+)/) || [])[1]);
  setVal(w, answerInput(d), 'A-B-C-E-B'); await wait(400);
  console.log('wrong-set BENAR:', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], '/5');
  console.log('multi toggle:', btns(d, /Aktifkan|Matikan Multi/).map(txt)[0]);
})();
