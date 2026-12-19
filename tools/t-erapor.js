// Uji sisi aplikasi: kartu e-Rapor + kirim nilai otomatis setelah Simpan Nilai.
//   node tools/t-erapor.js
// 1) boot (sakelar HIDUP): kartu tampil, Uji Koneksi mengisi dropdown kelas/mapel,
//    Simpan Nilai -> POST /sync dengan payload benar.
// 2) boot (sakelar MATI): Simpan Nilai TANPA panggilan bridge (perilaku lama utuh).
// 3) boot (bridge mati): Simpan Nilai tetap berhasil, nilai tersimpan, pesan info tampil.
const boot = require('./harness');
const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const byText = (d, re) => Array.from(d.querySelectorAll('button')).filter((b) => re.test(txt(b)));
const setVal = (w, el, v) => {
  el.focus();
  const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
};
const answers = 'A B B A A C B A B C A D B D B C D A B C B D B A C B A D AC BD';

async function doSave(w) {
  const d = w.document;
  click(w, byText(d, /^🗝 Kunci Jawaban$/)[0]); await wait(400);
  setVal(w, d.querySelector('textarea'),
    '1. A 6. C 11. A 16. C 21. B 26. B\n2. B 7. B 12. D 17. D 22. D 27. A\n3. B 8. A 13. B 18. A 23. B 28. D\n4. A 9. B 14. D 19. B 24. A 29. A dan C\n5. A 10. C 15. B 20. C 25. C 30. B dan D');
  await wait(400);
  click(w, byText(d, /Data Siswa/)[0]); await wait(400);
  const nameInput = Array.from(d.querySelectorAll('input')).find((i) => /Nama/i.test(i.placeholder || ''));
  setVal(w, nameInput, 'SITI RAHAYU'); await wait(200);
  click(w, byText(d, /Tambah Siswa/)[0]); await wait(500);
  click(w, byText(d, /Koreksi & Nilai/)[0]); await wait(600);
  const inp = d.querySelector('input[placeholder*="Rentetan"]');
  setVal(w, inp, answers); await wait(500);
  click(w, byText(d, /Simpan Nilai Siswa/)[0]); await wait(900);
}

function seedEraptor(over) {
  return JSON.stringify(Object.assign(
    { enabled: true, url: 'http://bridge.test:8787', kelas: 'Kelas 1', mapel: 'Matematika', tpMin: 70 },
    over || {}
  ));
}

const PROBE_JSON = {
  ok: true,
  base: 'https://localhost:5732',
  kelasList: ['Kelas 1', 'Kelas 2'],
  mapelList: ['Matematika', 'Bahasa Indonesia'],
  columns: ['NO', 'NISN', 'NAMA SISWA', 'NILAI RAPOR', 'TP 1', 'TP 2'],
};

let failed = 0;
const check = (name, cond, extra) => {
  if (cond) console.log('  ok -', name);
  else { failed++; console.log('  FAIL -', name, extra != null ? ':: ' + extra : ''); }
};

(async () => {
  /* ============ 1) sakelar HIDUP: kartu + probe + kirim saat simpan ============ */
  {
    const w = await boot('tools/index.patched.html', { sdn04_erapor: seedEraptor() });
    const d = w.document;
    const calls = [];
    w.fetch = async (url, opts) => {
      const u = String(url);
      if (u.indexOf('http://bridge.test:8787/probe') === 0) {
        calls.push({ kind: 'probe', url: u });
        return { json: async () => PROBE_JSON };
      }
      if (u.indexOf('http://bridge.test:8787/sync') === 0) {
        calls.push({ kind: 'sync', url: u, body: JSON.parse(opts.body) });
        return { json: async () => ({ ok: true, imported: 1 }) };
      }
      throw new Error('fetch tak terduga: ' + u);
    };

    // kartu tampil di tab Impor/Ekspor & Cadangan (id tab: pengaturan)
    click(w, byText(d, /Impor\/Ekspor/)[0]); await wait(500);
    check('kartu e-Rapor tampil', /e-Rapor SD 2025\.1/.test(txt(d.getElementById('root'))));

    // Uji Koneksi -> dropdown terisi dari /probe
    click(w, byText(d, /Uji Koneksi e-Rapor/)[0]); await wait(600);
    check('probe dipanggil', calls.some((c) => c.kind === 'probe'));
    const optTexts = Array.from(d.querySelectorAll('select option')).map((o) => txt(o));
    check('dropdown kelas/mapel terisi', optTexts.includes('Kelas 2') && optTexts.includes('Bahasa Indonesia'), JSON.stringify(optTexts.slice(0, 8)));
    check('status probe sukses', /Bridge terhubung/.test(txt(d.getElementById('root'))));

    // Simpan Nilai -> POST /sync
    await doSave(w);
    const sync = calls.find((c) => c.kind === 'sync');
    check('sync dipanggil setelah simpan', !!sync);
    if (sync) {
      const p = sync.body;
      check('payload.kelas = pilihan e-Rapor', p.kelas === 'Kelas 1', JSON.stringify(p.kelas));
      check('payload.mapel = Matematika', p.mapel === 'Matematika', JSON.stringify(p.mapel));
      check('payload.tpMin = 70', Number(p.tpMin) === 70, String(p.tpMin));
      const s = (p.siswa || [])[0];
      const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
      check('payload berisi SITI + nilai sama dengan tersimpan', !!s && s.nama === 'SITI RAHAYU' && Number(s.nilai) === Number(saved[0] && saved[0].nilai),
        JSON.stringify({ s, saved: saved[0] }));
      check('toast sukses e-Rapor', /otomatis masuk e-Rapor/.test(txt(d.getElementById('root'))));
    }

    // sakelar bisa dimatikan & tersimpan (kembali ke tab setelah doSave)
    click(w, byText(d, /Impor\/Ekspor/)[0]); await wait(500);
    const label = Array.from(d.querySelectorAll('label')).find((l) => /Aktifkan pengiriman otomatis/.test(txt(l)));
    check('label sakelar ada', !!label);
    if (label) {
      click(w, label.querySelector('input[type="checkbox"]')); await wait(400);
      const cfg = JSON.parse(w.localStorage.getItem('sdn04_erapor') || '{}');
      check('sakelar mematikan & tersimpan', cfg.enabled === false, JSON.stringify(cfg.enabled));
    }
    w.close && w.close();
  }

  /* ============ 2) sakelar MATI: tidak ada panggilan bridge ============ */
  {
    const w = await boot('tools/index.patched.html', { sdn04_erapor: seedEraptor({ enabled: false }) });
    const d = w.document;
    const calls = [];
    w.fetch = async (url) => { calls.push(String(url)); throw new Error('fetch tak terduga: ' + url); };
    await doSave(w);
    const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
    check('sakelar mati: nilai tetap tersimpan', saved.length === 1 && saved[0].nama === 'SITI RAHAYU', JSON.stringify(saved.length));
    check('sakelar mati: nol panggilan bridge', calls.length === 0, JSON.stringify(calls));
    w.close && w.close();
  }

  /* ============ 3) bridge mati: simpan tidak terganggu ============ */
  {
    const w = await boot('tools/index.patched.html', { sdn04_erapor: seedEraptor() });
    const d = w.document;
    w.fetch = async (url) => { throw new TypeError('fetch failed: ' + url); };
    await doSave(w);
    const saved = JSON.parse(w.localStorage.getItem('sdn04_nilai') || '[]');
    check('bridge mati: nilai tetap tersimpan', saved.length === 1 && saved[0].nama === 'SITI RAHAYU', JSON.stringify(saved.length));
    check('bridge mati: pesan info tampil', /Bridge e-Rapor tidak aktif/.test(txt(d.getElementById('root'))));
    check('bridge mati: toast simpan tetap ada', /berhasil disimpan/i.test(txt(d.getElementById('root'))));
    w.close && w.close();
  }

  if (failed) {
    console.log('T-ERAPOR: ' + failed + ' gagal');
    process.exit(1);
  }
  console.log('T-ERAPOR: ALL OK');
  process.exit(0);
})().catch((e) => {
  console.error('T-ERAPOR CRASH:', e);
  process.exit(1);
});
