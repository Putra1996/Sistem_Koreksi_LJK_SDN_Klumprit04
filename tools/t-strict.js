// Uji: bundel harus jalan di MODE STRICT (browser memuatnya sebagai modul ES).
// jsdom non-strict menyembunyikan assignment ke variabel tak terdeklarasi,
// yang di browser melempar ReferenceError -> layar putih.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync(path.join(__dirname, 'index.patched.html'), 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
const js = html.slice(start, end).replace(/export\{[^}]*\};?\s*$/, '');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();

(async () => {
  const out = [];
  const log = (...a) => out.push(a.join(' '));
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://contoh.test/',
  });
  const w = dom.window;
  const errs = [];
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.URL.createObjectURL = () => 'b'; w.URL.revokeObjectURL = () => {};
  w.alert = () => {}; w.confirm = () => true; w.prompt = () => null;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.addEventListener('error', (e) => errs.push(String((e && e.message) || e.error)));
  w.console.error = (...a) => errs.push(a.map((x) => (x && x.message) || String(x)).join(' ').slice(0, 160));
  w.eval('"use strict";');
  new w.Function('"use strict";' + js).call(w);
  await new Promise((r) => setTimeout(r, 1800));
  const t = txt(w.document.getElementById('root'));
  const strictErr = errs.find((e) => /is not defined|ReferenceError/.test(e));
  log('mode strict: dashboard tampil :', /Total Siswa|Selamat Datang/.test(t));
  log('mode strict: pesan undefined  :', strictErr || '(tidak ada)');
  log('mode strict: panjang teks     :', t.length);
  process.stdout.write(out.join('\n') + '\n');
  process.exit(strictErr || !/Total Siswa|Selamat Datang/.test(t) ? 1 : 0);
})();
