const fs = require('fs');
const H = require('./harness').helpers();
const KEY = 'A-B-B-A-A-C-B-A-B-C-A-D-B-D-B-C-D-A-B-C-B-D-B-A-C-B-A-D-AC-BD';
const ANS = 'A-B-B-A-A-C-B-A-B-C-A-D-B-D-B-C-D-A-B-C-B-D-B-A-C-B-A-D-CA-DB';
const keyRows = H.SDN04_SPLIT(KEY, 30);
const ansRows = H.SDN04_SPLIT(ANS, 30);
const marks = keyRows.map((k, i) => (ansRows[i] === '-' ? 'Lewat' : H.SDN04_CHECK(k, ansRows[i]) ? 'Benar' : 'Salah'));
console.log('checks   :', marks.join(' '));
console.log('benar    :', marks.filter((m) => m === 'Benar').length, '/ 30');
console.log('salah    :', marks.filter((m) => m === 'Salah').length, '(chip expects 30 - 30 benar = 0)');
const wrongOne = ansRows.slice(); wrongOne[6] = 'C';
const m2 = wrongOne.map((a, i) => (a === '-' ? 'Lewat' : H.SDN04_CHECK(keyRows[i], a) ? 'Benar' : 'Salah'));
console.log('wrong row check:', wrongOne[6], 'vs', keyRows[6]);
// half of the multi on 29 must be Salah, reversed multi on 30 must be Benar
const half = ansRows.slice(); half[28] = 'A';
console.log('half multi 29 :', H.SDN04_CHECK(keyRows[28], half[28]) ? 'Benar (BUG)' : 'Salah (ok)');
console.log('reversed multi:', H.SDN04_CHECK(keyRows[29], 'DB') ? 'Benar (ok)' : 'Salah (BUG)');
console.log('with 1 wrong: benar', m2.filter((x) => x === 'Benar').length, 'salah', m2.filter((x) => x === 'Salah').length);

const src = fs.readFileSync('tools/index.patched.html', 'utf8');
const tests = [
  ['save guard number-based', /const m=\[\];SDN04_SPLIT\(re,F\)\.forEach/],
  ['pdf chip counts numbers', /jr\.jawabanSiswa\?SDN04_SPLIT\(jr\.jawabanSiswa,(F|SdPgSiswa\(jr\.kelas\))\)\.filter/],
  ['pdf rows use SDN04_ROW', /qe=SDN04_ROW\(ye,Le\),Xe=SDN04_ROW\(Pe,Le\)/],
  ['pdf rows use SDN04_CHECK', /SDN04_CHECK\(Xe,qe\)&&\(Je="Benar"/],
  ['scan apply pad', /const m=SDN04_PAD\(SDN04_JOIN\(\$e\),F\)/],
];
for (const [name, re] of tests) console.log((re.test(src) ? 'OK   ' : 'FAIL ') + name);
