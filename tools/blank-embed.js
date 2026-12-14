// Mengosongkan snapshot <script id="sdn04-embedded-state"> di berkas HTML.
// Snapshot ini dulu berisi 151 siswa + kunci jawaban contoh, sehingga setiap
// perangkat baru / mode incognito langsung terisi data lama. Aplikasi harus
// mulai kosong dan data hanya masuk lewat impor / unduh dari server / Drive.
const fs = require('fs');
const path = require('path');

const EMPTY = JSON.stringify({ siswa: [], nilai: [], kunci: '', settings: { pg: 30, uraian: 5 }, bank: {}, timestamp: 0 });
const EMPTY_B64 = Buffer.from(EMPTY, 'utf8').toString('base64');
const RE = /(<script id="sdn04-embedded-state" type="application\/json">)([A-Za-z0-9+/=\s]+)(<\/script>)/g;

function blankFile(file) {
  const p = path.resolve(__dirname, '..', file);
  const html = fs.readFileSync(p, 'utf8');
  let n = 0;
  const out = html.replace(RE, (m, a, b, c) => { n++; return a + EMPTY_B64 + c; });
  if (n) fs.writeFileSync(p, out);
  return n;
}

const targets = process.argv.slice(2);
if (targets.length) targets.forEach((f) => console.log(f, '->', blankFile(f), 'snapshot dikosongkan'));
else {
  ['tools/base.html', 'index.html', 'tools/index.patched.html'].forEach((f) => {
    try { console.log(f, '->', blankFile(f), 'snapshot dikosongkan'); } catch (e) { console.log(f, '->', e.message); }
  });
}
module.exports = { EMPTY_B64 };
