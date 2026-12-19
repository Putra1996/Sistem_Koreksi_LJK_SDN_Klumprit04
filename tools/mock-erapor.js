// Mock e-Rapor SD 2025.1 untuk uji bridge (tools/t-erapor-bridge.js).
// Meniru alur: halaman login -> dashboard (tautan Import Nilai Rapor) ->
// halaman pilih kelas/mapel -> Download Format Nilai -> form unggah.
'use strict';

const http = require('http');
const XLSX = require('xlsx');

const SISWA = [
  { nisn: '0012345678', nama: 'BUDI SANTOSO' },
  { nisn: '0023456789', nama: 'SITI RAHAYU' },
  { nisn: '0034567890', nama: 'AGUS WIBOWO' },
];

function buildTemplate() {
  const aoa = [
    ['DAFTAR NILAI RAPOr — KELAS 1 / MATEMATIKA'],
    ['NO', 'NISN', 'NAMA SISWA', 'NILAI RAPOR', 'TP 1', 'TP 2', 'TP 3', 'VALIDASI NILAI'],
    [1, SISWA[0].nisn, SISWA[0].nama, '', '', '', '', ''],
    [2, SISWA[1].nisn, SISWA[1].nama, '', '', '', '', ''],
    [3, SISWA[2].nisn, SISWA[2].nama, '', '', '', '', ''],
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Nilai');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

function parseMultipart(buf, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || '');
  if (!m) return { fields: {}, file: null };
  const bd = Buffer.from('--' + (m[1] || m[2]));
  const fields = {};
  let file = null;
  let start = buf.indexOf(bd);
  while (start >= 0) {
    start += bd.length;
    if (buf.slice(start, start + 2).toString() === '--') break;
    if (buf.slice(start, start + 2).toString() === '\r\n') start += 2;
    const end = buf.indexOf(Buffer.from('\r\n' + bd.toString()), start);
    if (end < 0) break;
    const part = buf.slice(start, end);
    const headEnd = part.indexOf('\r\n\r\n');
    if (headEnd >= 0) {
      const head = part.slice(0, headEnd).toString();
      const body = part.slice(headEnd + 4);
      const nameM = /name="([^"]+)"/i.exec(head);
      const fileM = /filename="([^"]*)"/i.exec(head);
      if (nameM) {
        if (fileM) file = { name: nameM[1], filename: fileM[1], data: body };
        else fields[nameM[1]] = body.toString('utf8');
      }
    }
    start = end + bd.length;
  }
  return { fields, file };
}

function importFromXlsx(buf) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
  const rows = [];
  for (const r of aoa) {
    const nisn = String(r[1] || '').trim();
    if (!/^\d{6,}$/.test(nisn)) continue;
    rows.push({ nisn, nama: r[2], nilai: r[3], tp: [r[4], r[5], r[6]] });
  }
  return rows;
}

function start() {
  const state = { loggedIn: false, lastImport: null, uploadCount: 0, chosen: null };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const cookie = req.headers.cookie || '';
    const authed = /sid=1/.test(cookie);

    const html = (body) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<html><body>' + body + '</body></html>');
    };

    if (u.pathname === '/' && !authed) {
      html(`
        <h1>e-Rapor SD 2025.1 — Masuk</h1>
        <form action="/login" method="post">
          <input type="hidden" name="csrf_hash" value="tok123">
          <label>Username <input type="text" name="username"></label>
          <label>Password <input type="password" name="password"></label>
          <label>Sekolah <select name="sekolah">
            <option value="s1">SD NEGERI KLUMPRIT 04</option>
            <option value="s2">SD LAIN</option>
          </select></label>
          <label>Semester <select name="semester">
            <option value="2025G">2025/2026 Ganjil</option>
            <option value="2025G2">2025/2026 Genap</option>
          </select></label>
          <button type="submit" name="submit" value="1">Masuk</button>
        </form>`);
      return;
    }
    if (u.pathname === '/login' && req.method === 'POST') {
      state.loggedIn = true;
      res.writeHead(302, { 'Set-Cookie': 'sid=1; Path=/', Location: '/dashboard' });
      res.end();
      return;
    }
    if (!authed) { res.writeHead(401); res.end('belum login'); return; }

    if (u.pathname === '/' || u.pathname === '/dashboard') {
      html(`
        <h1>Dashboard e-Rapor SD</h1>
        <a href="/inputnilai">Input Nilai Rapor</a>
        <a href="/importnilai">Import Nilai Rapor</a>`);
      return;
    }
    if (u.pathname === '/importnilai') {
      const kelas = u.searchParams.get('kelas');
      const mapel = u.searchParams.get('mapel');
      let extra = '';
      if (kelas && mapel) {
        state.chosen = { kelas, mapel };
        extra = `
          <a href="/download?kelas=${encodeURIComponent(kelas)}&mapel=${encodeURIComponent(mapel)}">Download Format Nilai Kelas ini</a>
          <form action="/upload" method="post" enctype="multipart/form-data">
            <input type="hidden" name="csrf_hash" value="tok123">
            <input type="file" name="file_nilai" accept=".xlsx,.xls">
            <button type="submit" name="submit" value="1">Import Nilai</button>
          </form>`;
      }
      html(`
        <h1>Import Nilai Rapor</h1>
        <form action="/importnilai" method="get">
          <select name="kelas">
            <option value="K1">Kelas 1</option>
            <option value="K2">Kelas 2</option>
          </select>
          <select name="mapel">
            <option value="M1">Matematika</option>
            <option value="M2">Bahasa Indonesia</option>
          </select>
          <button type="submit">Tampilkan</button>
        </form>${extra}`);
      return;
    }
    if (u.pathname === '/download') {
      res.writeHead(200, {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="format_nilai.xlsx"',
      });
      res.end(buildTemplate());
      return;
    }
    if (u.pathname === '/upload' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const { fields, file } = parseMultipart(Buffer.concat(chunks), req.headers['content-type']);
        state.uploadCount++;
        if (!file || !file.data || file.data.length < 50) {
          html('Gagal: file tidak terbaca');
          return;
        }
        if (fields.csrf_hash !== 'tok123') { html('Gagal: csrf tidak valid'); return; }
        state.lastImport = importFromXlsx(file.data);
        html('Data berhasil diimport (' + state.lastImport.length + ' baris)');
      });
      return;
    }
    if (u.pathname === '/inputnilai') {
      html('<h1>Input Nilai Rapor</h1><p>halaman input manual</p>');
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, state }));
  });
}

module.exports = { start, SISWA, buildTemplate };
