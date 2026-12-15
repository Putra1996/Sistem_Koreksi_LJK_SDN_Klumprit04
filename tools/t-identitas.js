// t-identitas.js — identitas sekolah benar di seluruh artefak + teks jsPDF bebas "≥".
// Laporan/cetak salah menampilkan Sukoharjo/Mojolaban & NPSN lama; juga label
// "Tuntas Belajar (≥ 70)" tumpang tindih di PDF karena ≥ ditulis UTF-16BE.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

let gagal = 0;
function ok(cond, label, extra) {
  if (cond) {
    console.log('OK  ' + label);
  } else {
    gagal++;
    console.log('FAIL ' + label + (extra !== undefined ? ' -> ' + extra : ''));
  }
}
const hit = (s) => html.split(s).length - 1;

// 1) identitas lama tidak boleh tersisa
for (const s of [
  'Sukoharjo',
  'SUKOHARJO',
  'Mojolaban',
  'MOJOLABAN',
  '201031102005',
  '57541',
]) {
  ok(hit(s) === 0, `sisa lama ${JSON.stringify(s)} = 0`, hit(s));
}

// 2) identitas baru lengkap
ok(hit('PEMERINTAH KABUPATEN CILACAP') === 6, 'kop PEMERINTAH KABUPATEN CILACAP x6', hit('PEMERINTAH KABUPATEN CILACAP'));
ok(
  hit('Nusawungu, Kabupaten Cilacap • Akreditasi A • NPSN 20301194') === 2,
  'sub kop Nusawungu/Cilacap/NPSN 20301194 x2',
  hit('Nusawungu, Kabupaten Cilacap • Akreditasi A • NPSN 20301194')
);
ok(
  hit('Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah') === 5,
  'alamat baru x5',
  hit('Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah')
);
ok(hit('Cilacap, "+new Date()') === 6, 'tanda tangan PDF "Cilacap, " x6', hit('Cilacap, "+new Date()'));
ok(hit('["Cilacap, ",new Date(oo)') === 1, 'tanda tangan JSX "Cilacap, " x1', hit('["Cilacap, ",new Date(oo)'));
ok(hit('<p>Cilacap, ${new Date()') === 1, 'tanda tangan print template x1', hit('<p>Cilacap, ${new Date()'));
ok(hit('AT-STP-SDN04-NUSAWUNGU') === 1, 'footer laporan NUSAWUNGU', hit('AT-STP-SDN04-NUSAWUNGU'));
ok(
  hit('lembaga:"SD Negeri Klumprit 04, Kec. Nusawungu, Kab. Cilacap"') === 1,
  'meta lembaga cadangan JSON',
  hit('lembaga:"SD Negeri Klumprit 04, Kec. Nusawungu, Kab. Cilacap"')
);

// 3) jsPDF: tidak ada string literal .text(...) berisi karakter non-WinAnsi
//    (≥/≤ dll membuat jsPDF menulis UTF-16BE -> teks tumpang tindih di PDF)
const re = /\.text\(\s*(["\x60])((?:\\.|(?!\1)[^\\])*)\1/g;
let m;
const nonAscii = [];
while ((m = re.exec(html))) {
  if (/[^\x00-\x7F]/.test(m[2])) nonAscii.push(m[2]);
}
const berbahaya = nonAscii.filter((t) => /[≥≤]/.test(t));
ok(berbahaya.length === 0, 'tidak ada ≥/≤ di teks jsPDF .text(...)', JSON.stringify(berbahaya));

// 4) label tuntaskan versi ASCII + rekomendasi KKM ASCII
ok(hit('Tuntas Belajar (>= 70)') === 2, 'Tuntas Belajar (>= 70) x2', hit('Tuntas Belajar (>= 70)'));
ok(hit('ketetapan KKM >= 70') === 2, 'rekomendasi KKM >= 70 x2', hit('ketetapan KKM >= 70'));

// 5) blok 100 ikut terpasang di patch pipeline
const blk = fs.readFileSync(path.join(ROOT, 'tools', 'blocks', '100-identitas.js'), 'utf8');
const musts = blk.split('must(').length - 1;
ok(musts === 28, 'blok 100 punya 28 must()', musts);

console.log(gagal ? `${gagal}/GAGAL` : 'ALL OK');
process.exit(gagal ? 1 : 0);
