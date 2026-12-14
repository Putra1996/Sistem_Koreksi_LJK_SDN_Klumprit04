// Uji server bersama (Firebase): helper + kartu UI + mode luring tetap aman.
const boot = require('./harness');
const fs = require('fs');
const path = require('path');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));

(async () => {
  const out = [];
  const log = (...a) => out.push(a.join(' '));
  const src = fs.readFileSync(path.join(__dirname, 'index.patched.html'), 'utf8');
  const w = await boot();
  const d = w.document;

  click(w, btn(d, /Impor\/Ekspor/));
  await wait(600);
  const t = txt(d.getElementById('root'));
  log('kartu server ada        :', /Server Sekolah/.test(t));
  log('tombol Deteksi Server   :', !!btn(d, /Deteksi Server/));
  log('keterangan mode lokal   :', /tersimpan di perangkat ini/.test(t));
  log('helper kode KELAS       :', /sdn04-kelas-/.test(src.replace(/\\/g, '')) || /SDN04_KODE/.test(src));
  log('endpoint Firestore REST :', /firestore\.googleapis\.com/.test(src));
  log('cakupan Drive tetap ada  :', /SDN04_DRIVE_NAME/.test(src));
  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => /: false/.test(l)) ? 1 : 0);
})();
