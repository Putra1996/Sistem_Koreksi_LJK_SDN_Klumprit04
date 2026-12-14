// Uji: siswa yang dihapus TIDAK boleh muncul lagi, termasuk di mode incognito /
// perangkat baru. Snapshot <script id="sdn04-embedded-state"> di index.html
// harus kosong (siswa=[]) dan kode tidak boleh menanam data contoh.
const fs = require('fs');
const path = require('path');
const boot = require('./harness');
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();

(async () => {
  const out = [];
  const ok = (n, c, x) => out.push((c ? 'OK   ' : 'FAIL ') + n + (x ? ' :: ' + x : ''));
  const files = ['index.html', 'tools/index.patched.html'];
  for (const f of files) {
    const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    const all = html.match(/<script id="sdn04-embedded-state"[^>]*>[\s\S]*?<\/script>/g) || [];
    const snap = all.find((x) => /^<script[^>]*>[A-Za-z0-9+/=\s]+<\/script>$/.test(x));
    let j = null;
    if (snap) {
      const body = snap.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
      try { j = JSON.parse(Buffer.from(body.trim(), 'base64').toString('utf8')); } catch (e) {}
    }
    ok(f + ': snapshot siswa kosong', !!j && Array.isArray(j.siswa) && j.siswa.length === 0, j ? 'siswa=' + (j.siswa || []).length : 'tidak ada');
    ok(f + ': snapshot nilai kosong', !!j && Array.isArray(j.nilai) && j.nilai.length === 0, j ? 'nilai=' + (j.nilai || []).length : '-');
    ok(f + ': tidak menanam kunci jawaban contoh', !!j && (j.kunci === '' || j.kunci == null), j ? JSON.stringify(j.kunci) : '-');
  }

  // Simulasi incognito: localStorage kosong + snapshot tertanam.
  const w = await boot(undefined, {}, { embed: true });
  await wait(600);
  const s = JSON.parse(w.localStorage.getItem('sdn04_siswa') || '[]');
  ok('mode incognito mulai tanpa siswa', s.length === 0, 'jumlah=' + s.length);
  const r = txt(w.document.getElementById('root'));
  ok('dashboard incognito Total Siswa 0', /Total Siswa\s*0/.test(r), (r.match(/Total Siswa\s*\d+/) || [''])[0]);
  ok('tidak ada kunci jawaban contoh di localStorage', (w.localStorage.getItem('sdn04_kunci') || '') === '', JSON.stringify(w.localStorage.getItem('sdn04_kunci')));

  // Simulasi HP siswa / perangkat lain buka aplikasi: kosong, tinggal impor.
  const w2 = await boot(undefined, { sdn04_siswa: '[]', sdn04_nilai: '[]' });
  await wait(400);
  ok('perangkat lain juga kosong', JSON.parse(w2.localStorage.getItem('sdn04_siswa') || '[]').length === 0);

  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
