// Uji: aplikasi tidak menampilkan banner cadangan saat dibuka, data selamat,
// dan penjaga error (anti layar putih) terpasang di bundel.
const boot = require('./harness');
const fs = require('fs');
const path = require('path');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
(async () => {
  const out = [];
  const log = (...a) => out.push(a.join(' '));
  const w = await boot();
  const d = w.document, root = d.getElementById('root');
  const src = fs.readFileSync(path.join(__dirname, 'index.patched.html'), 'utf8');
  log('banner pulihkan muncul  :', /Sistem Mendeteksi Cadangan Otomatis/.test(txt(root)));
  log('dashboard tergambar     :', /Selamat Datang|Total Siswa/.test(txt(root)));
  click(w, byText(d, /Kunci Jawaban/)[0]);
  await wait(700);
  log('tab kunci jawaban tampil:', /Kunci Jawaban/.test(txt(root)));
  click(w, byText(d, /Impor\/Ekspor/)[0]);
  await wait(500);
  log('kartu sinkron tetap ada :', /Sinkron Nilai Antar Perangkat/.test(txt(root)));
  log('penjaga error terpasang :', /__Sdn04Guard/.test(src));
  log('panel darurat tersedia  :', /Tampilan gagal dimuat/.test(src));
  log('grafik batang (CSS)     :', /w-full h-44 flex items-end/.test(src));
  log('penyimpanan aman       :', /__SDN04_SS_OK/.test(src));
  log('file unduhan klasik    :', /function __sdn04Classic/.test(src));
  log('sanitasi data          :', /__sdnNilai=function|__sdnNilai = function/.test(src));
  process.stdout.write(out.join('\n') + '\n');
  process.exit(0);
})();
