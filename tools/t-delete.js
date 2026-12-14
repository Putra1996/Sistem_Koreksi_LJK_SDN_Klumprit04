// Uji: data siswa/nilai yang sudah dihapus tidak boleh kembali setelah refresh.
const boot = require('./harness');
const fs = require('fs');
const path = require('path');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const out = [];
  const ok = (n, c, x) => out.push((c ? 'OK   ' : 'FAIL ') + n + (x ? ' :: ' + x : ''));
  const html = fs.readFileSync(path.join(__dirname, 'index.patched.html'), 'utf8');

  // 1. Setelah dikosongkan (localStorage berisi []), refresh -> tetap kosong.
  const w1 = await boot(undefined, { sdn04_siswa: '[]', sdn04_nilai: '[]' });
  await wait(400);
  const s1 = JSON.parse(w1.localStorage.getItem('sdn04_siswa') || '[]');
  ok('daftar kosong bertahan setelah dibuka ulang', s1.length === 0, 'jumlah=' + s1.length);
  const r1 = txt(w1.document.getElementById('root'));
  ok('dashboard cocok 0 siswa', /Total Siswa\s*0/.test(r1), (r1.match(/Total Siswa\s*\d+/) || [''])[0]);

  // 2. Cadangan otomatis lama TIDAK memunculkan kembali data yang sudah dihapus.
  const backup = JSON.stringify({
    siswa: [{ nama: 'SISWA LAMA', nisn: '9999999999', kelas: 'Kelas 1' }],
    nilai: [{ nama: 'SISWA LAMA', nilai: 80, mapel: 'Matematika' }],
    kunci: '', settings: { pg: 30, uraian: 5 }, bank: {}, timestamp: Date.now() - 5000,
  });
  const w2 = await boot(undefined, { sdn04_siswa: '[]', sdn04_nilai: '[]', sdn04_auto_backup: backup });
  await wait(400);
  const s2 = JSON.parse(w2.localStorage.getItem('sdn04_siswa') || '[]');
  ok('cadangan otomatis tidak menghidupkan data terhapus', s2.length === 0, 'jumlah=' + s2.length);
  ok('pesan "dipulihkan" tidak muncul', !/dipulihkan dari cadangan/.test(txt(w2.document.getElementById('root'))));

  // 3. Setelah data lengkap dihapus (kunci localStorage dihapus user), snapshot
  //    tertanam juga tidak boleh kembali.
  const w3 = await boot(undefined, { sdn04_embedded_used: '1', sdn04_siswa: '[]' });
  await wait(400);
  ok('snapshot tertanam tidak menimpa setelah pernah dipakai',
    JSON.parse(w3.localStorage.getItem('sdn04_siswa') || '[]').length === 0);

  // 4. Perangkat baru (storage benar-benar kosong) tetap mendapat data awal 151 siswa.
  const w4 = await boot(undefined, {}, { embed: true });
  await wait(600);
  const s4 = JSON.parse(w4.localStorage.getItem('sdn04_siswa') || '[]');
  ok('perangkat baru mendapat data awal', s4.length > 100, 'jumlah=' + s4.length + ' (html punya snapshot: ' + /sdn04-embedded-state/.test(html) + ')');
  ok('penanda snapshot dipasang', w4.localStorage.getItem('sdn04_embedded_used') === '1');

  // 5. Alur UI nyata: pilih semua siswa -> Hapus Terpilih -> buka ulang = tetap kosong.
  const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  const ui = await boot(undefined, {
    sdn04_siswa: JSON.stringify([{ nama: 'A', nisn: '1', kelas: 'Kelas 4' }, { nama: 'B', nisn: '2', kelas: 'Kelas 4' }, { nama: 'C', nisn: '3', kelas: 'Kelas 4' }]),
    sdn04_nilai: '[]',
    sdn04_embedded_used: '1',
  });
  const du = ui.document;
  click(ui, Array.from(du.querySelectorAll('button')).find((b) => /Data Siswa/.test(txt(b))));
  await wait(1100);
  const hdr = du.querySelector('thead input[type=checkbox]');
  ok('tabel siswa punya pilih-semua', !!hdr);
  if (hdr) { hdr.click(); await wait(400); }
  const del = Array.from(du.querySelectorAll('button')).find((b) => /Hapus Terpilih/.test(txt(b)));
  ok('tombol Hapus Terpilih muncul', !!del && /3/.test(txt(del || { textContent: '' })), del ? txt(del) : '-');
  if (del) { click(ui, del); await wait(600); }
  ok('semua siswa terhapus di penyimpanan', JSON.parse(ui.localStorage.getItem('sdn04_siswa') || 'null').length === 0);
  const ui2 = await boot(undefined, { sdn04_siswa: ui.localStorage.getItem('sdn04_siswa'), sdn04_nilai: '[]', sdn04_embedded_used: '1' });
  await wait(600);
  ok('setelah refresh tetap kosong (alur UI)', JSON.parse(ui2.localStorage.getItem('sdn04_siswa') || 'null').length === 0);
  ok('dashboard Total Siswa 0', /Total Siswa\s*0/.test(txt(ui2.document.getElementById('root'))));

  // 6. Setelah itu, menghapus siswa (simulasi nilai [] tertulis) lalu buka lagi = kosong.
  w4.localStorage.setItem('sdn04_siswa', '[]');
  w4.localStorage.setItem('sdn04_nilai', '[]');
  const w5 = await boot(undefined, { sdn04_siswa: '[]', sdn04_nilai: '[]', sdn04_embedded_used: '1' });
  await wait(400);
  ok('hapus permanen setelah perangkat terisi', JSON.parse(w5.localStorage.getItem('sdn04_siswa') || '[]').length === 0);

  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
