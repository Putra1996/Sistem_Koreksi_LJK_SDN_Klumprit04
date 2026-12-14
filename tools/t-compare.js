const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const KEY = 'B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-AB-D-B-A-C-D-B-A-C-D-B-A-ABCDE-D-B-A';
const ROWS = [
  { nama: 'SITI RAHAYU', nisn: '001', kelas: 'Kelas 4', mapel: 'PJOK', pg: 30, uraian: 0, nilai: 100, maksUraian: 0,
    jawabanSiswa: KEY, kunciDipakai: KEY, semester: 'Semester Ganjil 2026/2027', tanggal: '2026-12-01' },
  { nama: 'BUDI SANTOSO', nisn: '002', kelas: 'Kelas 4', mapel: 'PJOK', pg: 28, uraian: 0, nilai: 93.3, maksUraian: 0,
    jawabanSiswa: 'B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-A-D-B-A-C-D-B-A-C-D-B-A-AB-D-B-A',
    kunciDipakai: KEY, semester: 'Semester Ganjil 2026/2027', tanggal: '2026-12-03' },
];
(async () => {
  const w = await boot(undefined, {
    sdn04_kunci: KEY,
    sdn04_nilai: JSON.stringify(ROWS),
    sdn04_siswa: JSON.stringify(ROWS.map((r) => ({ nisn: r.nisn, nama: r.nama, kelas: r.kelas }))),
  });
  const d = w.document, root = d.getElementById('root');
  await wait(400);
  click(w, btn(d, /Ranking Nilai/)); await wait(900);
  const boxes = Array.from(d.querySelectorAll('input[type=checkbox]')).filter((c) => c.closest('tbody'));
  console.log('row checkboxes:', boxes.length);
  const boxes2 = boxes.length ? boxes : Array.from(d.querySelectorAll('input[type=checkbox]'));
  click(w, boxes2[0]); await wait(250); click(w, boxes2[1]); await wait(500);
  const b = btn(d, /Bandingkan LJK/);
  console.log('compare button:', !!b);
  if (b) {
    click(w, b); await wait(1200);
    const t = txt(root);
    console.log('modal open:', /Perbandingan Hasil Ujian/.test(t));
    const r2 = txt(root).slice(txt(root).indexOf('Komparasi Lembar Jawaban'));
    console.log('row 6  (multi ABC):', JSON.stringify((r2.match(/#6(.{0,60})/) || [])[1]));
    console.log('row 15 (A vs AB)  :', JSON.stringify((r2.match(/#15(.{0,70})/) || [])[1]));
    console.log('row 27 (ABCDE)    :', JSON.stringify((r2.match(/#27(.{0,70})/) || [])[1]));
    console.log('row 29 (both A)   :', JSON.stringify((r2.match(/#29(.{0,60})/) || [])[1]));
  }
})();
