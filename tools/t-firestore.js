// Uji logika Firestore REST (encode/decode + alur tulis/baca) dengan fetch palsu.
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync(__dirname + '/index.patched.html', 'utf8');
const a = src.indexOf('var SDN04_SRV = {');
const b = src.indexOf('function YDe(){', a);
if (a < 0 || b < 0) { console.error('lib server tidak ditemukan'); process.exit(1); }
const lib = src.slice(a, b);

let store = {};
const calls = [];
const sandbox = {
  window: { crypto: { getRandomValues: (u) => { for (let i = 0; i < u.length; i++) u[i] = (i + 7) * 2654435761 % 4294967296; return u; } } },
  fetch: async (url, opts) => {
    calls.push({ url, opts });
    const key = url.split('?')[0];
    if (opts.method === 'POST') {
      const body = JSON.parse(opts.body);
      store[key] = { fields: body.fields, updateTime: '2026-12-13T04:05:06.000Z' };
      return { ok: true, status: 200, json: async () => store[key] };
    }
    if (store[key]) return { ok: true, status: 200, json: async () => store[key] };
    return { ok: false, status: 404, json: async () => ({}) };
  }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(lib + '\nthis.api={SDN04_SRV_URL,SDN04_SRV_TULIS,SDN04_SRV_BACA,SDN04_KODE_BARU,SDN04_KODE_POLOS};', sandbox);
const api = sandbox.api;

(async () => {
  const out = [];
  const ok = (name, cond, extra) => out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra ? ' :: ' + extra : ''));
  const kode = api.SDN04_KODE_BARU();
  ok('kode baru format SDN04-XXXXXX', /^SDN04-[A-Z2-9]{6}$/.test(kode), kode);
  ok('kode polos dinormalisasi', api.SDN04_KODE_POLOS(kode.toLowerCase()) === kode.slice(6), kode);

  const rec = { aplikasi: 'SDN04-KLUMPRIT-04', versi: 1, kode, siswa: [{ nama: 'A', nisn: '1', kelas: 'Kelas 4' }], nilai: [{ nama: 'A', nilai: 88.5, mapel: 'IPAS', multi: ['C', 'D'] }], kunci: 'A-B', settings: { pg: 30, uraian: 5, bobot: 4, kelas: { 'Kelas 1': { pg: 30, uraian: 5, bobot: 4 } } }, bank: { mat: ['x'] } };
  const tulis = await api.SDN04_SRV_TULIS(kode, 'TOKEN', rec);
  ok('tulis POST dgn Authorization', calls[0].opts.method === 'POST' && calls[0].opts.headers.Authorization === 'Bearer TOKEN');
  ok('tulis tanpa apiKey di URL', !calls[0].url.includes('key='), calls[0].url);
  ok('updateTime dikembalikan', tulis.updateTime === '2026-12-13T04:05:06.000Z');

  const baca = await api.SDN04_SRV_BACA(kode, null);
  ok('baca pakai apiKey saat tanpa token', calls[1].url.includes('key=AIza'), calls[1].url);
  ok('baca decode siswa', baca.siswa.length === 1 && baca.siswa[0].nama === 'A' && baca.siswa[0].kelas === 'Kelas 4');
  ok('baca decode nilai angka', baca.nilai[0].nilai === 88.5);
  ok('baca decode array multi', JSON.stringify(baca.nilai[0].multi) === '["C","D"]');
  ok('baca decode settings', baca.settings.pg === 30 && baca.settings.uraian === 5 && baca.settings.bobot === 4 && baca.settings.kelas['Kelas 1'].bobot === 4);
  ok('baca decode bank', JSON.stringify(baca.bank) === '{"mat":["x"]}');
  ok('waktu server terisi', baca.__waktu === '2026-12-13 04:05:06', baca.__waktu);

  const kosong = await api.SDN04_SRV_BACA('SDN04-TIDAK1', null);
  ok('kode tak dikenal -> null (404)', kosong === null);

  let err = '';
  try { await api.SDN04_SRV_TULIS(kode, null, rec); } catch (e) { err = e.message; }
  ok('tulis tanpa token ditolak', /Login Google dulu/.test(err), err);

  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
