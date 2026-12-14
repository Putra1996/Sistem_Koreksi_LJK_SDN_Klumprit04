const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const btn = (d, re) => Array.from(d.querySelectorAll('button')).find((b) => re.test(txt(b)));
const KEY = 'B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-AB-D-B-A-C-D-B-A-C-D-B-A-ABCDE-D-B-A';
const ANS = 'B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-AB-D-B-A-C-D-B-A-C-D-B-A-ABCDE-D-B-A';
(async () => {
  const ROWS = [
    { nama: 'SITI RAHAYU', nisn: '001', kelas: 'Kelas 4', mapel: 'PJOK', pg: 30, uraian: 0, nilai: 100, maksUraian: 0,
      jawabanSiswa: ANS, kunciDipakai: KEY, semester: 'Semester Ganjil 2026/2027', tanggal: '2026-12-01' },
    { nama: 'BUDI SANTOSO', nisn: '002', kelas: 'Kelas 4', mapel: 'PJOK', pg: 27, uraian: 0, nilai: 90, maksUraian: 0,
      jawabanSiswa: 'B-A-C-D-B-ABC-C-D-B-A-C-B-B-A-AB-D-B-A-C-D-B-A-C-D-B-A-AB-D-B-A',
      kunciDipakai: KEY, semester: 'Semester Ganjil 2026/2027', tanggal: '2026-12-03' },
  ];
  const w = await boot(undefined, {
    sdn04_kunci: KEY,
    sdn04_nilai: JSON.stringify(ROWS),
    sdn04_siswa: JSON.stringify(ROWS.map((r) => ({ nisn: r.nisn, nama: r.nama, kelas: r.kelas }))),
  });
  const d = w.document, root = d.getElementById('root');
  await wait(400);
  // dashboard: item analysis (per-number correct rate)
  click(w, btn(d, /Dashboard/)); await wait(700);
  const dash = txt(root);
  const mud = dash.match(/Mudah|Sedang|Sukar/g) || [];
  console.log('dashboard analysis labels:', JSON.stringify(mud.slice(0, 6)));
  console.log('dashboard shows 100%:', /100%/.test(dash));

  // ranking page: rows + detail
  click(w, btn(d, /Ranking Nilai/)); await wait(800);
  const rank = txt(root);
  console.log('ranking rows:', (rank.match(/SITI RAHAYU/g) || []).length, (rank.match(/BUDI SANTOSO/g) || []).length);
  const detail = Array.from(d.querySelectorAll('button')).filter((b) => txt(b) === 'Detail');
  console.log('detail buttons:', detail.length);
  if (detail[0]) {
    click(w, detail[0]); await wait(900);
    const t = txt(root);
    const chips = t.match(/(Benar|Salah|Dilewati) \(\d+\)/g) || [];
    console.log('legend chips:', JSON.stringify(chips));
    const cell = (n) => {
      const el = Array.from(d.querySelectorAll('div')).filter((x) => txt(x).startsWith('No. ' + n + 'Siswa'));
      return el.length ? txt(el[0]) : 'missing';
    };
    console.log('cell 27 (multi, all correct):', JSON.stringify(cell(27)));
    console.log('cell 6  (multi, all correct):', JSON.stringify(cell(6)));
    const cmp = Array.from(d.querySelectorAll('button')).map(txt).filter((x) => /Banding|Komparasi/i.test(x));
    console.log('compare buttons:', JSON.stringify(cmp.slice(0, 4)));
  }
})();
