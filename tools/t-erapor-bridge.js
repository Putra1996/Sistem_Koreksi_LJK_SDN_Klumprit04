// Uji bridge e-Rapor end-to-end terhadap mock e-Rapor (tools/mock-erapor.js):
//   node tools/t-erapor-bridge.js
// Alur: start mock -> start bridge -> GET / -> GET /probe -> POST /sync
//       -> assert isi file yang terunggah ke mock (nilai + T/R per TP).
const assert = require('assert');
const mock = require('./mock-erapor');
const bridge = require('../erapor-bridge/server');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const m = await mock.start();
  const b = await bridge.start({
    host: '127.0.0.1',
    port: 0,
    eraporUrl: 'http://127.0.0.1:' + m.port,
    discover: false,
    username: 'wali',
    password: 'rahasia',
    sekolah: 'SD NEGERI KLUMPRIT 04',
    semester: '2025/2026 Ganjil',
    kelas: 'Kelas 1',
    mapel: 'Matematika',
    tpMin: 70,
    timeoutMs: 8000,
  });
  const base = 'http://127.0.0.1:' + b.port;
  let failed = 0;
  const check = (name, fn) => {
    try { fn(); console.log('  ok -', name); }
    catch (e) { failed++; console.log('  FAIL -', name, '::', e.message); }
  };

  // 1) status
  let r = await fetch(base + '/');
  let j = await r.json();
  check('GET / ok', () => { assert.strictEqual(j.ok, true); assert.strictEqual(j.config.hasPassword, true); });

  // 2) probe
  r = await fetch(base + '/probe');
  j = await r.json();
  check('GET /probe ok', () => {
    assert.strictEqual(j.ok, true, JSON.stringify(j));
    assert.ok(j.kelasList.includes('Kelas 1'), 'kelasList=' + JSON.stringify(j.kelasList));
    assert.ok(j.mapelList.includes('Matematika'), 'mapelList=' + JSON.stringify(j.mapelList));
    assert.deepStrictEqual(j.columns.slice(0, 4), ['NO', 'NISN', 'NAMA SISWA', 'NILAI RAPOR']);
    assert.strictEqual(j.hasUpload, true);
    assert.ok(j.templateBytes > 100);
  });

  // 3) sync dua siswa: BUDI 85 (T) + SITI 60 (R) + satu NISN asing
  const payload = {
    kelas: 'Kelas 1',
    mapel: 'Matematika',
    tpMin: 70,
    siswa: [
      { nisn: '0012345678', nama: 'BUDI SANTOSO', nilai: 85 },
      { nisn: '0023456789', nama: 'SITI RAHAYU', nilai: 60 },
      { nisn: '9999999999', nama: 'TIDAK ADA', nilai: 70 },
    ],
  };
  r = await fetch(base + '/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://koreksi-ljk-sdn-klumprit-04.vercel.app' },
    body: JSON.stringify(payload),
  });
  j = await r.json();
  check('POST /sync ok', () => {
    assert.strictEqual(j.ok, true, JSON.stringify(j));
    assert.strictEqual(j.imported, 2);
    assert.deepStrictEqual(j.unmatched, ['TIDAK ADA']);
    assert.strictEqual(j.tpCols, 3);
  });

  const last = m.state.lastImport || [];
  check('mock menerima nilai BUDI=85 TTT', () => {
    const budi = last.find((x) => x.nisn === '0012345678');
    assert.ok(budi, 'baris BUDI tidak ada: ' + JSON.stringify(last));
    assert.strictEqual(Number(budi.nilai), 85);
    assert.deepStrictEqual(budi.tp, ['T', 'T', 'T']);
  });
  check('mock menerima nilai SITI=60 RRR', () => {
    const siti = last.find((x) => x.nisn === '0023456789');
    assert.ok(siti, 'baris SITI tidak ada');
    assert.strictEqual(Number(siti.nilai), 60);
    assert.deepStrictEqual(siti.tp, ['R', 'R', 'R']);
  });
  check('mock TIDAK menerima baris asing', () => {
    assert.ok(!last.find((x) => x.nisn === '9999999999'));
  });

  // 4) CORS + Private Network Access
  r = await fetch(base + '/probe', { method: 'OPTIONS', headers: { Origin: 'https://koreksi-ljk-sdn-klumprit-04.vercel.app', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Private-Network': 'true' } });
  check('CORS preflight', () => {
    assert.strictEqual(r.status, 204);
    assert.ok(r.headers.get('access-control-allow-origin'));
    assert.strictEqual(r.headers.get('access-control-allow-private-network'), 'true');
  });

  // 5) payload kosong ditolak rapi
  r = await fetch(base + '/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ siswa: [] }) });
  j = await r.json();
  check('payload kosong -> ok:false', () => { assert.strictEqual(j.ok, false); });

  // 6) log tersedia
  r = await fetch(base + '/log');
  j = await r.json();
  check('GET /log', () => { assert.ok(j.ok && j.logs.length > 0); });

  b.server.close();
  m.server.close();
  if (failed) {
    console.log('T-ERAPOR-BRIDGE: ' + failed + ' gagal');
    process.exit(1);
  }
  console.log('T-ERAPOR-BRIDGE: ALL OK');
  process.exit(0);
})().catch((e) => {
  console.error('T-ERAPOR-BRIDGE CRASH:', e);
  process.exit(1);
});
