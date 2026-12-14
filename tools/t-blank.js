// Uji anti "layar putih": data rusak/kosong tidak boleh mematikan tampilan.
// Setiap kasus dibuka seperti perangkat pengguna yang sudah lama dipakai.
const boot = require('./harness');

const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const TABS = ['Dashboard', 'Data Siswa', 'Kunci Jawaban', 'Koreksi', 'Ranking', 'Impor/Ekspor'];

const cases = {
  'nilai tanpa kelas/nama': {
    sdn04_nilai: JSON.stringify([{ nisn: '1', nilai: 80, mapel: 'Matematika' }, { nilai: 'x' }, {}]),
    sdn04_siswa: JSON.stringify([{ nisn: '1', nama: 'A', kelas: 'Kelas 6' }, {}]),
  },
  'siswa null/angka': { sdn04_siswa: JSON.stringify([{ nama: null }, null, { nisn: 5, nama: 123, kelas: 4 }]) },
  'json rusak': { sdn04_siswa: '{{bukan json', sdn04_nilai: 'nope', sdn04_pengaturan: 'x', sdn04_bank_kunci: '[]' },
  'cadangan rusak': { sdn04_auto_backup: '{"timestamp":"x","siswa":"a"}' },
};

(async () => {
  const out = [];
  const log = (...a) => out.push(a.join(' '));
  for (const [name, seed] of Object.entries(cases)) {
    const w = await boot(undefined, seed);
    const d = w.document, root = d.getElementById('root');
    const labels = [];
    let ok = txt(root).length > 200;
    for (const t of TABS) {
      const b = byText(d, new RegExp(t))[0];
      if (!b) { ok = false; labels.push(t + ':tombol-hilang'); continue; }
      click(w, b);
      await wait(300);
      if (txt(root).length < 200) { ok = false; labels.push(t + ':kosong'); }
    }
    log(name.padEnd(24), ok ? 'OK' : 'GAGAL', labels.join(' '));
  }
  // data normal tetap tampil utuh
  const w2 = await boot(undefined, {
    sdn04_siswa: JSON.stringify([{ nama: 'SITI', nisn: '1', kelas: 'Kelas 4' }]),
    sdn04_nilai: JSON.stringify([{ nama: 'SITI', nisn: '1', kelas: 'Kelas 4', mapel: 'PJOK', nilai: 90 }]),
  });
  const d2 = w2.document;
  log('data normal'.padEnd(24), /SITI/.test(txt(d2.getElementById('root'))) || /Total Siswa 1|Total Siswa1/.test(txt(d2.getElementById('root'))) ? 'OK' : 'GAGAL');
  process.stdout.write(out.join('\n') + '\n');
  process.exit(0);
})();
