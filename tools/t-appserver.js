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

  // interaksi: Kode Baru -> kode muncul & tersimpan di localStorage
  const kodeBaru = btn(d, /Kode Baru/);
  click(w, kodeBaru);
  await wait(400);
  const kode = w.localStorage.getItem('sdn04_server_kode') || '';
  log('tombol Kode Baru         :', /^SDN04-[A-Z0-9]{6}$/.test(kode));
  log('kode tampil di kartu     :', txt(d.getElementById('root')).includes(kode));
  // Gabung kode guru lain
  const inp = d.querySelector('input[placeholder="Kode dari guru lain"]');
  if (inp) {
    const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set;
    setter.call(inp, 'ab12cd');
    inp.dispatchEvent(new w.Event('input', { bubbles: true }));
    await wait(200);
    click(w, Array.from(d.querySelectorAll('button')).find((b) => /^Gabung$/.test(txt(b))));
    await wait(300);
    log('Gabung kode guru lain    :', w.localStorage.getItem('sdn04_server_kode') === 'SDN04-AB12CD');
  } else log('Gabung kode guru lain    :', false);
  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => /: false/.test(l)) ? 1 : 0);
})();
