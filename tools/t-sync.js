// Uji: unduhan otomatis mati + kartu sinkron antar perangkat tampil.
const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
(async () => {
  const w = await boot();
  const out = []; const log = (...a) => out.push(a.join(' '));
  global.__out = out;
  const d = w.document, root = d.getElementById('root');
  // tidak ada unduhan otomatis saat aplikasi dibuka
  log('auto-download flag:', w.localStorage.getItem('sdn04_auto_download'));
  log('last_download_backup:', w.localStorage.getItem('sdn04_last_download_backup'));
  // pindah ke tab Import/Ekspor
  click(w, byText(d, /Impor\/Ekspor/)[0]); await wait(600);
  const t = txt(root);
  log('kartu sinkron ada:', /Sinkron Nilai Antar Perangkat/.test(t));
  log('tombol simpan drive:', !!byText(d, /Simpan ke Drive/)[0]);
  log('tombol muat drive :', !!byText(d, /Muat dari Drive/)[0]);
  log('catatan unduhan    :', /Unduhan otomatis ke folder Download sudah dimatikan/.test(t));
  // helpers Drive tersedia
  log('SDN04_DRIVE_CARI ada:', /async function SDN04_DRIVE_CARI/.test(w.document.documentElement.outerHTML));
  log('nama file Drive     :', /SDN04_DATA_KELAS\.json/.test(w.document.documentElement.outerHTML));
  process.stdout.write(out.join('\n') + '\n');
  process.exit(0);
})();
