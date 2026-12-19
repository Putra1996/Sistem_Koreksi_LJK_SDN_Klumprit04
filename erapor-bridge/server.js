// Bridge lokal e-Rapor SD 2025.1 — server HTTP kecil untuk halaman
// https://koreksi-ljk-sdn-klumprit-04.vercel.app (sinkron nilai otomatis).
//
//   node server.js            -> jalan dengan config.json / config.example.json
//   node server.js --config path
//
// Endpoint:
//   GET  /        status + konfigurasi (tanpa password)
//   GET  /probe   uji: login + buka import + unduh format (daftar kelas/mapel/TP)
//   POST /sync    kirim nilai {kelas,mapel,tpMin,siswa:[{nisn,nama,nilai}]}
//   GET  /log     100 log terakhir
//
// CORS + Private Network Access dijawab di SEMUA respons agar halaman Vercel
// (https, origin publik) boleh memanggil http://localhost:8787 dari browser.
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { EraporClient } = require('./erapor');

// Installer e-Rapor kadang menyajikan https self-signed (localhost:8535/5732)
// yang ditolak Node secara default; bridge hanya bicara ke localhost,
// jadi longgarkan TLS untuk proses ini.
if (process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '1') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const LOG_MAX = 200;
const logs = [];
function log(level, msg) {
  const line = '[' + new Date().toISOString() + '] [' + level + '] ' + msg;
  logs.push(line);
  if (logs.length > LOG_MAX) logs.shift();
  console.log(line);
}

function loadConfig(overrides) {
  const dir = __dirname;
  const file = process.env.ERAPOR_BRIDGE_CONFIG || path.join(dir, 'config.json');
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(dir, 'config.example.json'), 'utf8'));
  } catch (e) { /* default nanti */ }
  try {
    if (fs.existsSync(file)) Object.assign(cfg, JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch (e) {
    log('warn', 'config tidak terbaca (' + file + '): ' + e.message);
  }
  if (overrides) Object.assign(cfg, overrides);
  return cfg;
}

function cors(req, res) {
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  const allow = (process.env.ERAPOR_ALLOW_ORIGIN || '').trim();
  if (allow && origin && allow !== '*' && origin !== allow) {
    res.setHeader('Access-Control-Allow-Origin', allow);
  }
}

function sendJson(req, res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let n = 0;
    req.on('data', (c) => {
      n += c.length;
      if (n > limit) { reject(new Error('body terlalu besar')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function start(overrides) {
  const cfg = loadConfig(overrides);
  const server = http.createServer(async (req, res) => {
    cors(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    try {
      if (req.method === 'GET' && url.pathname === '/') {
        sendJson(req, res, 200, {
          ok: true,
          name: 'erapor-bridge',
          version: '1.0.0',
          config: {
            host: cfg.host || '127.0.0.1',
            port: cfg.port ?? 8787,
            eraporUrl: cfg.eraporUrl || '',
            username: cfg.username || '',
            sekolah: cfg.sekolah || '',
            semester: cfg.semester || '',
            kelas: cfg.kelas || '',
            mapel: cfg.mapel || '',
            tpMin: cfg.tpMin || 70,
            hasPassword: !!cfg.password,
          },
          logTail: logs.slice(-8),
        });
        return;
      }
      if (req.method === 'GET' && url.pathname === '/log') {
        sendJson(req, res, 200, { ok: true, logs: logs.slice(-100) });
        return;
      }
      if (req.method === 'GET' && url.pathname === '/probe') {
        log('info', 'PROBE dimulai');
        try {
          const client = new EraporClient(cfg, log);
          const result = await client.probe();
          log('info', 'PROBE sukses: ' + JSON.stringify({ kelas: result.kelas, mapel: result.mapel, kolom: result.columns.length }));
          sendJson(req, res, 200, result);
        } catch (e) {
          log('warn', 'PROBE gagal: ' + e.message);
          sendJson(req, res, 200, { ok: false, error: e.message });
        }
        return;
      }
      if (req.method === 'POST' && url.pathname === '/sync') {
        const raw = await readBody(req, 2 * 1024 * 1024);
        let payload;
        try {
          payload = JSON.parse(raw.toString('utf8'));
        } catch (e) {
          sendJson(req, res, 400, { ok: false, error: 'JSON tidak valid' });
          return;
        }
        log('info', 'SYNC ' + (payload.kelas || '?') + ' / ' + (payload.mapel || '?') + ' — ' + ((payload.siswa || []).length) + ' siswa');
        try {
          const client = new EraporClient(cfg, log);
          const result = await client.sync(payload);
          log('info', 'SYNC selesai: ' + JSON.stringify({ ok: result.ok, imported: result.imported, error: result.error }));
          sendJson(req, res, 200, result);
        } catch (e) {
          log('warn', 'SYNC gagal: ' + e.message);
          sendJson(req, res, 200, { ok: false, error: e.message });
        }
        return;
      }
      sendJson(req, res, 404, { ok: false, error: 'tidak ditemukan' });
    } catch (e) {
      log('error', 'server: ' + e.message);
      try { sendJson(req, res, 500, { ok: false, error: e.message }); } catch (_) { /* noop */ }
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(cfg.port ?? 8787, cfg.host || '127.0.0.1', () => {
      const addr = server.address();
      log('info', 'erapor-bridge jalan di http://' + (cfg.host || '127.0.0.1') + ':' + addr.port);
      resolve({ port: addr.port, server, cfg });
    });
  });
}

module.exports = { start, loadConfig };

if (require.main === module) {
  start().then(({ port }) => {
    console.log('Siap. Aplikasi Koreksi LJK akan mengirim nilai ke http://localhost:' + port + '/sync');
  }).catch((e) => {
    console.error('Gagal menjalankan bridge:', e.message);
    process.exit(1);
  });
}
