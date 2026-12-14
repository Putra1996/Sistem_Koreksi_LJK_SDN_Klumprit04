const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
// inject answers straight into the scan state by faking an OCR result is not
// possible from outside, so seed localStorage and check the "Pakai Hasil" wiring
// through a real scan is out of reach in jsdom: instead verify the template
// renders multi answers, using the key page's own renderer as reference.
(async () => {
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  click(w, btn(d, /Scan LJK/)); await wait(400);
  console.log('page title present:', /Hasil Pengenalan Karakter/.test(txt(root)));
  const src = require('fs').readFileSync(require('path').join(__dirname, 'index.patched.html'), 'utf8');
  const i = src.indexOf('uppercase break-all",children:');
  console.log('strip uses CANON:', /uppercase break-all",children:\$e\.map\(\(m,A\)=>\{const D=!SDN04_IS_EMPTY\(m\)/.test(src));
  const j = src.indexOf('Pakai Hasil Pindaian');
  console.log('apply wired:', /const m=SDN04_PAD\(SDN04_JOIN\(\$e\),F\)/.test(src));
})();
