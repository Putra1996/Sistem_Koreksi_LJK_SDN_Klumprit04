// Generator untuk tools/blocks/100-identitas.js
// Mengganti identitas sekolah lama (Sukoharjo/Mojolaban/NPSN lama) dengan identitas
// sebenarnya: SD Negeri Klumprit 04, Kec. Nusawungu, Kab. Cilacap, NPSN 20301194,
// plus perbaikan teks jsPDF "≥" yang ditulis UTF-16BE sehingga tumpang tindih di PDF.
//
// Cara kerja: meniru urutan patch.js — telusuri js modul dari index.html (hasil blok 045..099),
// untuk tiap temuan bangun konteks kiri terkecil yang membuatnya unik, lalu tulis must().
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
let w = html.slice(start, end);

const RULES = [
  // --- identitas kop / laporan ---
  ['PEMERINTAH KABUPATEN SUKOHARJO', 'PEMERINTAH KABUPATEN CILACAP', 'kop-pemkab'],
  ['Pemerintah Kabupaten Sukoharjo', 'Pemerintah Kabupaten Cilacap', 'kop-pemkab-jsx'],
  [
    'Mojolaban, Kabupaten Sukoharjo • Akreditasi A • NSS / NPSN 201031102005',
    'Nusawungu, Kabupaten Cilacap • Akreditasi A • NPSN 20301194',
    'kop-sub-npsn',
  ],
  [
    'Klumprit, Mojolaban, Kabupaten Sukoharjo, Jawa Tengah (Kode Pos: 57541)',
    'Klumprit, Kec. Nusawungu, Kab. Cilacap, Jawa Tengah',
    'alamat',
  ],
  ['Mojolaban, "+new Date()', 'Cilacap, "+new Date()', 'ttd-pdf'],
  ['Sukoharjo, ${new Date()', 'Cilacap, ${new Date()', 'ttd-print'],
  ['["Sukoharjo, ",new Date(oo)', '["Cilacap, ",new Date(oo)', 'ttd-jsx'],
  ['AT-STP-SDN04-MOJOLABAN', 'AT-STP-SDN04-NUSAWUNGU', 'footer-report'],
  [
    'lembaga:"SD Negeri Klumprit 04 Mojolaban"',
    'lembaga:"SD Negeri Klumprit 04, Kec. Nusawungu, Kab. Cilacap"',
    'lembaga-backup',
  ],
  // --- jsPDF: karakter "≥" di luar WinAnsi ditulis UTF-16BE -> teks tumpang tindih ---
  ['Tuntas Belajar (≥ 70)', 'Tuntas Belajar (>= 70)', 'tuntas-pdf'],
  ['ketetapan KKM ≥ 70', 'ketetapan KKM >= 70', 'rekomendasi-kkm'],
];

const out = [];
out.push(
  '// 100 — identitas sekolah benar + perbaikan teks PDF tumpang tindih.',
  '// Dibuat oleh tools/gen-100-identitas.js (konteks kiri unik, jangan diedit tangan).',
  '//',
  '// 1) Kepala sekolah: SD Negeri Klumprit 04, Kecamatan Nusawungu, Kabupaten Cilacap,',
  '//    NPSN 20301194 (sebelumnya salah: Sukoharjo/Mojolaban, NPSN 201031102005).',
  '// 2) Teks jsPDF "Tuntas Belajar (≥ 70)" & "KKM ≥ 70": karakter ≥ tidak ada di WinAnsi,',
  '//    jsPDF menulisnya UTF-16BE sehingga renderer PDF membaca byte per byte -> label',
  '//    "Tuntas Belajar" tumpang tindih dengan nilai "n / m Siswa". Diganti ">=".',
  ''
);

let total = 0;
for (const [find, replace, name] of RULES) {
  const n = w.split(find).length - 1;
  if (n === 0) throw new Error(`[${name}] tidak ditemukan: ${JSON.stringify(find)}`);
  for (let k = 0; k < n; k++) {
    const i = w.indexOf(find);
    if (i < 0) throw new Error(`[${name}] ke-${k + 1} hilang setelah penerapan sebelumnya`);
    // bangun konteks kiri terkecil agar temuan unik di seluruh js
    let ctx = '';
    for (let len = 0; len < 600; len++) {
      ctx = w.slice(Math.max(0, i - len), i);
      if (w.split(ctx + find).length - 1 === 1) break;
      if (i - len <= 0 && w.split(ctx + find).length - 1 !== 1) {
        throw new Error(`[${name}] konteks kiri tidak cukup untuk unik`);
      }
    }
    if (w.split(ctx + find).length - 1 !== 1) {
      throw new Error(`[${name}] gagal unik untuk ke-${k + 1}`);
    }
    const jname = n > 1 ? `${name}-${k + 1}` : name;
    out.push(
      `must(\n  ${JSON.stringify(jname)},\n  ${JSON.stringify(ctx + find)},\n  ${JSON.stringify(ctx + replace)}\n);\n`
    );
    w = w.replace(ctx + find, () => ctx + replace);
    total++;
  }
}

// verifikasi akhir: tidak ada sisa identitas lama / ≥ di jsPDF
const sisa = [
  'PEMERINTAH KABUPATEN SUKOHARJO',
  'Pemerintah Kabupaten Sukoharjo',
  'Sukoharjo',
  'SUKOHARJO',
  'Mojolaban',
  'MOJOLABAN',
  '201031102005',
  '57541',
];
for (const s of sisa) {
  const c = w.split(s).length - 1;
  if (c !== 0) throw new Error(`verifikasi: sisa ${JSON.stringify(s)} = ${c}`);
}
if (w.split('Tuntas Belajar (>= 70)').length - 1 !== 2) throw new Error('verifikasi: Tuntas ascii != 2');
if (w.split('ketetapan KKM >= 70').length - 1 !== 2) throw new Error('verifikasi: KKM ascii != 2');

const dest = path.join(ROOT, 'tools', 'blocks', '100-identitas.js');
fs.writeFileSync(dest, out.join('\n') + '\n');
console.log(`wrote ${dest} with ${total} must() calls`);
