const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const numInputs = (d) => Array.from(d.querySelectorAll('input[type="number"]'));
(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  click(w, byText(d, /^🗝 Kunci Jawaban$/)[0]); await wait(500);

  console.log('label jumlah soal ada:', /Jumlah Soal Satu Kelas/.test(txt(root)));
  const before = numInputs(d).map((i) => i.value);
  console.log('nilai awal PG/uraian:', JSON.stringify(before.slice(0, 2)));
  console.log('total poin:', (txt(root).match(/Nilai maksimal: (\d+) poin/) || [])[1]);

  // set PG=10, uraian=2
  setVal(w, numInputs(d)[0], '10'); await wait(250);
  setVal(w, numInputs(d)[1], '2'); await wait(250);
  console.log('setelah ubah:', numInputs(d).slice(0, 2).map((i) => i.value).join('/'));
  console.log('total poin baru:', (txt(root).match(/Nilai maksimal: (\d+) poin/) || [])[1]);
  console.log('counter:', (txt(root).match(/Terisi: [\d]+ \/ [\d]+ nomor/) || [])[0]);
  const cards = (txt(root).match(/Per nomor:([\s\S]{0,90})/) || [])[1] || '';
  console.log('strip nomor terakhir:', (cards.match(/No\.?\s*\d+/g) || []).slice(-1)[0] || 'n/a');

  // simpan
  const simpan = byText(d, /Simpan Jumlah Soal/)[0];
  console.log('tombol simpan ada:', !!simpan);
  click(w, simpan); await wait(300);
  console.log('localStorage:', w.localStorage.getItem('sdn04_pengaturan'));

  // clamp bawah/atas
  setVal(w, numInputs(d)[0], '0'); await wait(200);
  console.log('PG min clamp:', numInputs(d)[0].value);
  setVal(w, numInputs(d)[1], '99'); await wait(200);
  console.log('uraian max clamp:', numInputs(d)[1].value);

  // reload dengan uraian 0 harus tetap 0
  w.localStorage.setItem('sdn04_pengaturan', JSON.stringify({ pg: 20, uraian: 0 }));
  const w2 = await boot('tools/index.patched.html', { sdn04_pengaturan: JSON.stringify({ pg: 20, uraian: 0 }) });
  const d2 = w2.document;
  click(w2, byText(d2, /^🗝 Kunci Jawaban$/)[0]); await wait(500);
  console.log('reload PG/uraian:', numInputs(d2).slice(0, 2).map((i) => i.value).join('/'));
  console.log('reload counter:', (txt(d2.getElementById('root')).match(/Terisi: [\d]+ \/ [\d]+ nomor/) || [])[0]);
})();
