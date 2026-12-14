// Old data must keep working: a plain 30-character key/answer string (no dashes).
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
const LEGACY = 'BABCDBACABABCBDABCDABCABABCDAB'; // 30 chars, no separators
(async () => {
  const w = await boot('index.html', {
    sdn04_kunci: LEGACY,
    sdn04_siswa: JSON.stringify([{ nisn: '', nama: 'SITI RAHAYU', kelas: 'Kelas 4' }]),
  });
  const d = w.document, root = d.getElementById('root');
  await wait(400);
  click(w, btn(d, /Koreksi & Nilai/)); await wait(600);
  const inp = d.querySelector('input[placeholder*="Rentetan"]');
  setVal(w, inp, LEGACY); await wait(500);
  console.log('legacy key + legacy answers -> BENAR:', (txt(root).match(/BENAR\s*(\d+)/) || [])[1], '/ 30');
  const legacyRows = require('./harness').helpers().SDN04_SPLIT(LEGACY, 30);
  console.log('legacy split length:', legacyRows.length, 'first five:', legacyRows.slice(0, 5).join(' '));
  click(w, btn(d, /Simpan Nilai Siswa/)); await wait(700);
  const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
  console.log('saved:', JSON.stringify(saved.map((r) => ({ nama: r.nama, pg: r.pg, jawaban: r.jawabanSiswa }))));
  click(w, btn(d, /Ranking Nilai/)); await wait(700);
  console.log('ranking row present:', /SITI RAHAYU/.test(txt(root)));
})();
