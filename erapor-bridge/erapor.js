// Klien e-Rapor SD 2025.1: login -> buka Import Nilai Rapor -> unduh format
// -> isi nilai + T/R per TP -> unggah. Semua langkah MENEMUKAN halaman/form
// saat runtime (tautan & nama field dibaca dari HTML), bukan hard-code endpoint.
'use strict';

const XLSX = require('xlsx');

/* ------------------------------------------------------------------ HTML -- */
function attrsOf(tag) {
  const o = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>\/]+))/g;
  let m;
  while ((m = re.exec(tag))) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return o;
}
function stripTags(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}
function findForms(html) {
  const out = [];
  const re = /<form\b([^>]*)>([\s\S]*?)<\/form>/gi;
  let m;
  while ((m = re.exec(html))) out.push({ attrs: attrsOf('<form' + m[1] + '>'), body: m[2], raw: m[0] });
  return out;
}
function findInputs(body) {
  const out = [];
  const re = /<input\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(body))) {
    const a = attrsOf('<input' + m[1] + '>');
    if (a.type === 'submit' || a.type === 'button' || a.type === 'image') { a._isSubmit = true; }
    out.push(a);
  }
  return out;
}
function findSelects(body) {
  const out = [];
  const re = /<select\b([^>]*)>([\s\S]*?)<\/select>/gi;
  let m;
  while ((m = re.exec(body))) {
    const a = attrsOf('<select' + m[1] + '>');
    const opts = [];
    const ore = /<option\b([^>]*)>([\s\S]*?)<\/option>/gi;
    let om;
    while ((om = ore.exec(m[2]))) {
      const oa = attrsOf('<option' + om[1] + '>');
      const text = stripTags(om[2]);
      opts.push({ value: oa.value !== undefined && oa.value !== '' ? oa.value : text, text, selected: 'selected' in oa });
    }
    out.push({ attrs: a, options: opts, raw: m[0] });
  }
  return out;
}
function findAnchors(html) {
  const out = [];
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const a = attrsOf('<a' + m[1] + '>');
    out.push({ href: a.href || '', text: stripTags(m[2]) });
  }
  return out;
}
function pickOption(select, wanted) {
  if (!wanted) return select.options.find((o) => o.selected) || select.options[0];
  const w = String(wanted).trim().toLowerCase();
  return (
    select.options.find((o) => o.text.trim().toLowerCase() === w) ||
    select.options.find((o) => o.value.trim().toLowerCase() === w) ||
    select.options.find((o) => o.text.trim().toLowerCase().includes(w) || w.includes(o.text.trim().toLowerCase())) ||
    null
  );
}

/* --------------------------------------------------------------- Client -- */
class EraporClient {
  constructor(cfg, log) {
    this.cfg = cfg;
    this.log = log || (() => {});
    this.cookies = {};
    this.base = (cfg.eraporUrl || '').replace(/\/+$/, '');
    this.ok = false;
  }

  async req(url, opts) {
    opts = opts || {};
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), this.cfg.timeoutMs || 20000);
    try {
      let currentUrl = url;
      let currentOpts = Object.assign({}, opts, { redirect: 'manual', signal: ctl.signal });
      for (let hop = 0; hop < 12; hop++) {
        const headers = Object.assign({}, currentOpts.headers || {});
        const ck = Object.entries(this.cookies).map(([k, v]) => k + '=' + v).join('; ');
        if (ck) headers.Cookie = ck;
        currentOpts.headers = headers;
        const res = await fetch(currentUrl, currentOpts);
        const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
        for (const sc of setCookies) {
          const pair = sc.split(';')[0];
          const i = pair.indexOf('=');
          if (i > 0) this.cookies[pair.slice(0, i).trim()] = pair.slice(i + 1).trim();
        }
        const loc = res.headers.get('location');
        if (res.status >= 300 && res.status < 400 && loc) {
          currentUrl = new URL(loc, currentUrl).href;
          if ([301, 302, 303].includes(res.status) && currentOpts.method && currentOpts.method.toUpperCase() !== 'GET') {
            currentOpts = { method: 'GET', headers: {}, redirect: 'manual', signal: ctl.signal };
          }
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        return { status: res.status, url: currentUrl, body: buf.toString('utf8'), buf, res };
      }
      throw new Error('Terlalu banyak redirect saat mengakses ' + url);
    } finally {
      clearTimeout(t);
    }
  }

  async discover() {
    const candidates = [];
    if (this.base) candidates.push(this.base);
    if (this.cfg.discover !== false) {
      // Urut: port bawaan installer SD 2025.1 (8535) dulu, lalu 5732 (dokumentasi lama).
      candidates.push(
        'http://localhost:8535', 'https://localhost:8535',
        'http://localhost:5732', 'https://localhost:5732',
        'http://127.0.0.1:8535', 'https://127.0.0.1:8535',
        'http://127.0.0.1:5732', 'https://127.0.0.1:5732'
      );
    }
    const seen = new Set();
    for (const c of candidates) {
      if (!c || seen.has(c)) continue;
      seen.add(c);
      try {
        const r = await this.req(c + '/', {});
        if (r.status < 500 && r.body.length > 0) {
          this.base = c.replace(/\/+$/, '');
          this.log('info', 'base e-Rapor ditemukan: ' + this.base + ' (HTTP ' + r.status + ')');
          return this.base;
        }
      } catch (e) {
        this.log('info', 'kandidat ' + c + ' gagal: ' + e.message);
      }
    }
    throw new Error('e-Rapor tidak terjangkau di ' + (this.base || '(belum diatur)'));
  }

  async ensureLogin() {
    if (this.ok) return true;
    if (!this.base) await this.discover();
    const page = await this.req(this.base + '/', {});
    const forms = findForms(page.body);
    const loginForm = forms.find((f) => findInputs(f.body).some((i) => (i.type || 'text').toLowerCase() === 'password'));
    if (!loginForm) {
      // mungkin sudah login (bukan halaman login)
      if (/Input Nilai Rapor/i.test(page.body)) { this.ok = true; return true; }
      await this.discover();
      return this.ensureLogin();
    }
    const inputs = findInputs(loginForm.body);
    const selects = findSelects(loginForm.body);
    const fields = {};
    for (const i of inputs) {
      if (!i.name || i._isSubmit) continue;
      if ((i.type || 'text').toLowerCase() === 'hidden') fields[i.name] = i.value || '';
      else if ((i.type || 'text').toLowerCase() === 'password') fields[i.name] = this.cfg.password || '';
      else fields[i.name] = i.value || '';
    }
    // username: input non-password non-hidden pertama (text/email)
    const userIn = inputs.find((i) => i.name && !i._isSubmit && ['text', 'email', ''].includes((i.type || 'text').toLowerCase()) && (i.name || '').match(/user|login|nama|email|nip/i));
    const userAny = inputs.find((i) => i.name && !i._isSubmit && ['text', 'email', ''].includes((i.type || 'text').toLowerCase()));
    const userField = userIn || userAny;
    if (userField) fields[userField.name] = this.cfg.username || '';
    for (const s of selects) {
      if (!s.attrs.name) continue;
      const wanted = /sekolah/i.test(s.attrs.name) ? this.cfg.sekolah : /semester/i.test(s.attrs.name) ? this.cfg.semester : null;
      const opt = pickOption(s, wanted) || s.options[0];
      if (opt) fields[s.attrs.name] = opt.value;
    }
    const action = loginForm.attrs.action ? new URL(loginForm.attrs.action, page.url || this.base + '/').href : (page.url || this.base + '/');
    const method = (loginForm.attrs.method || 'post').toLowerCase();
    this.log('info', 'login e-Rapor sebagai "' + (this.cfg.username || '') + '" -> ' + action);
    let res;
    if (method === 'get') {
      const u = new URL(action);
      for (const [k, v] of Object.entries(fields)) u.searchParams.set(k, v);
      res = await this.req(u.href, {});
    } else {
      const body = new URLSearchParams(fields).toString();
      res = await this.req(action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
    }
    // verifikasi: buka lagi halaman utama dengan cookie yang sudah didapat
    const after = await this.req(this.base + '/', {});
    if (!/Input Nilai Rapor|Import Nilai Rapor|Dashboard/i.test(after.body)) {
      const err = stripTags(after.body).slice(0, 240);
      throw new Error('Login e-Rapor gagal atau halaman tidak dikenal. Balasan: ' + err);
    }
    this.ok = true;
    this.log('info', 'login e-Rapor SUKSES');
    return true;
  }

  async openImportPage() {
    await this.ensureLogin();
    const dash = await this.req(this.base + '/', {});
    const link = findAnchors(dash.body).find((a) => /Import Nilai Rapor/i.test(a.text));
    if (!link || !link.href) throw new Error('Tautan "Import Nilai Rapor" tidak ditemukan di menu e-Rapor.');
    const url = new URL(link.href, dash.url || this.base + '/').href;
    const page = await this.req(url, {});
    this.log('info', 'halaman import terbuka: ' + url);
    return page;
  }

  parseImportPage(page) {
    const forms = findForms(page.body);
    const selectsAll = [];
    for (const f of forms) for (const s of findSelects(f.body)) selectsAll.push({ form: f, select: s });
    const download = findAnchors(page.body).find((a) => /Download Format Nilai/i.test(a.text)) ||
      findAnchors(page.body).find((a) => /download.*format.*nilai/i.test(a.text));
    const uploadForm = forms.find((f) => findInputs(f.body).some((i) => (i.type || '').toLowerCase() === 'file'));
    return { selects: selectsAll, download, uploadForm, page };
  }

  async chooseKelasMapel(info, kelas, mapel) {
    const kelasSel = info.selects.find((x) => pickOption(x.select, kelas));
    const mapelSel = info.selects.find((x) => x !== kelasSel && pickOption(x.select, mapel));
    if (!kelasSel || !mapelSel) {
      const avail = info.selects.map((x) => (x.select.attrs.name || '?') + '=' + x.select.options.map((o) => o.text).join('|'));
      throw new Error('Pilihan kelas/mapel "' + kelas + '" / "' + mapel + '" tidak ada di e-Rapor. Tersedia: ' + avail.join('; '));
    }
    const kOpt = pickOption(kelasSel.select, kelas);
    const mOpt = pickOption(mapelSel.select, mapel);
    const form = kelasSel.form;
    const fields = {};
    for (const i of findInputs(form.body)) {
      if (!i.name || i._isSubmit) continue;
      if ((i.type || 'text').toLowerCase() === 'hidden') fields[i.name] = i.value || '';
    }
    for (const { select } of info.selects.filter((x) => x.form === form)) {
      if (!select.attrs.name) continue;
      let opt = null;
      if (select === kelasSel.select) opt = kOpt;
      else if (select === mapelSel.select) opt = mOpt;
      else opt = select.options.find((o) => o.selected) || select.options[0];
      if (opt) fields[select.attrs.name] = opt.value;
    }
    const action = form.attrs.action ? new URL(form.attrs.action, info.page.url || this.base + '/').href : (info.page.url || this.base + '/');
    const method = (form.attrs.method || 'get').toLowerCase();
    this.log('info', 'pilih kelas="' + kOpt.text + '" mapel="' + mOpt.text + '" via ' + method.toUpperCase() + ' ' + action);
    if (method === 'get') {
      const u = new URL(action);
      for (const [k, v] of Object.entries(fields)) u.searchParams.set(k, v);
      return this.req(u.href, {});
    }
    return this.req(action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(fields).toString(),
    });
  }

  async downloadTemplate(page) {
    const info = this.parseImportPage(page);
    if (!info.download || !info.download.href) {
      throw new Error('Tombol "Download Format Nilai Kelas ini" tidak ditemukan setelah memilih kelas/mapel.');
    }
    const url = new URL(info.download.href, page.url || this.base + '/').href;
    const r = await this.req(url, {});
    if (r.status !== 200 || r.buf.length < 100) throw new Error('Unduhan format gagal (HTTP ' + r.status + ').');
    this.log('info', 'format nilai terunduh: ' + r.buf.length + ' byte');
    return { buf: r.buf, info };
  }

  static fillTemplate(buf, payload) {
    const wb = XLSX.read(buf, { type: 'buffer' });
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
    let hRow = -1;
    for (let r = 0; r < Math.min(aoa.length, 15); r++) {
      if ((aoa[r] || []).some((c) => /nisn/i.test(String(c)))) { hRow = r; break; }
    }
    if (hRow < 0) throw new Error('Baris judul (NISN) tidak ditemukan pada format e-Rapor.');
    const head = aoa[hRow].map((c) => String(c || '').trim());
    const colNisn = head.findIndex((c) => /nisn/i.test(c));
    const colNama = head.findIndex((c) => /^nama/i.test(c));
    const colNilai = head.findIndex((c) => /nilai/i.test(c));
    if (colNilai < 0) throw new Error('Kolom NILAI tidak ada pada format e-Rapor.');
    const tpCols = [];
    for (let c = colNilai + 1; c < head.length; c++) {
      const h = head[c];
      if (!h) continue;
      if (/keterangan|validasi|catatan|status|kkm|ket\./i.test(h)) break;
      tpCols.push(c);
    }
    const tpMin = Number(payload.tpMin || 70);
    const rows = [];
    for (let r = hRow + 1; r < aoa.length; r++) rows.push({ r, cells: aoa[r] || [] });
    let matched = 0;
    const unmatched = [];
    const filledRows = new Set();
    for (const s of payload.siswa || []) {
      const nisn = String(s.nisn || '').trim();
      const nama = String(s.nama || '').trim().toUpperCase();
      let hit = null;
      for (const row of rows) {
        const cellNisn = colNisn >= 0 ? String(row.cells[colNisn] || '').trim() : '';
        const cellNama = colNama >= 0 ? String(row.cells[colNama] || '').trim().toUpperCase() : '';
        const byNisn = nisn && cellNisn && (cellNisn === nisn || (Number(cellNisn) && Number(cellNisn) === Number(nisn)));
        const byNama = !nisn && nama && cellNama === nama;
        if (byNisn || byNama) { hit = row; break; }
      }
      if (!hit) { unmatched.push(s.nama || nisn || '?'); continue; }
      const nilai = Number(s.nilai);
      if (!Number.isFinite(nilai)) { unmatched.push(s.nama + ' (nilai tidak valid)'); continue; }
      hit.cells[colNilai] = nilai;
      const t = nilai >= tpMin ? 'T' : 'R';
      for (const c of tpCols) hit.cells[c] = t;
      filledRows.add(hit.r);
      matched++;
    }
    const out = aoa.slice();
    for (const r of filledRows) out[r] = rows.find((x) => x.r === r).cells;
    const ws2 = XLSX.utils.aoa_to_sheet(out);
    wb.Sheets[sheetName] = ws2;
    const newBuf = Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
    return {
      buf: newBuf,
      matched,
      unmatched,
      tpCols: tpCols.length,
      tpHeaders: tpCols.map((c) => head[c]),
      columns: head.filter(Boolean),
    };
  }

  async upload(page, fillResult) {
    const info = this.parseImportPage(page);
    if (!info.uploadForm) throw new Error('Form unggah (choose file) tidak ditemukan di halaman import.');
    const form = info.uploadForm;
    const action = form.attrs.action ? new URL(form.attrs.action, page.url || this.base + '/').href : (page.url || this.base + '/');
    const fd = new FormData();
    let fileField = 'file';
    for (const i of findInputs(form.body)) {
      if (!i.name || i._isSubmit) continue;
      const type = (i.type || 'text').toLowerCase();
      if (type === 'file') { fileField = i.name; continue; }
      fd.append(i.name, i.value || '');
    }
    for (const s of findSelects(form.body)) {
      if (!s.attrs.name) continue;
      const opt = s.options.find((o) => o.selected) || s.options[0];
      if (opt) fd.append(s.attrs.name, opt.value);
    }
    // tombol submit bernama ikut dikirim
    for (const i of findInputs(form.body)) {
      if (i._isSubmit && i.name && i.value) fd.append(i.name, i.value);
    }
    fd.append(fileField, new Blob([fillResult.buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'nilai.xlsx');
    this.log('info', 'unggah format terisi (' + fillResult.matched + ' baris) -> ' + action);
    const r = await this.req(action, { method: 'POST', body: fd });
    const text = stripTags(r.body);
    const lower = text.toLowerCase();
    const hasErr = /(gagal|error|tidak valid|tidak ditemukan|tidak ada)/i.test(text);
    const hasOk = /(berhasil|sukses|success)/i.test(text);
    const ok = hasOk && !hasErr;
    const snippet = text.slice(0, 300);
    if (!ok) this.log('info', 'balasan unggah: ' + snippet);
    return { ok, message: snippet, httpStatus: r.status };
  }

  selectLists(page) {
    const info = this.parseImportPage(page);
    const lists = [];
    for (const { select } of info.selects) {
      lists.push({ name: select.attrs.name || '', label: select.attrs.name || '', options: select.options.map((o) => o.text) });
    }
    return { lists, hasDownload: !!info.download, hasUpload: !!info.uploadForm };
  }

  async probe() {
    const page = await this.openImportPage();
    const sel = this.selectLists(page);
    const kelas = this.cfg.kelas || (sel.lists[0] && sel.lists[0].options[0]) || '';
    const mapel = this.cfg.mapel || (sel.lists[1] && sel.lists[1].options[0]) || '';
    const chosen = await this.chooseKelasMapel(this.parseImportPage(page), kelas, mapel);
    const { buf, info } = await this.downloadTemplate(chosen);
    const wb = XLSX.read(buf, { type: 'buffer' });
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
    let hRow = -1;
    for (let r = 0; r < Math.min(aoa.length, 15); r++) if ((aoa[r] || []).some((c) => /nisn/i.test(String(c)))) { hRow = r; break; }
    const head = hRow >= 0 ? aoa[hRow].map((c) => String(c || '').trim()).filter(Boolean) : [];
    const up = this.parseImportPage(chosen).uploadForm;
    return {
      ok: true,
      base: this.base,
      kelas, mapel,
      kelasList: (sel.lists[0] && sel.lists[0].options) || [],
      mapelList: (sel.lists[1] && sel.lists[1].options) || [],
      selects: sel.lists,
      columns: head,
      hasUpload: !!up,
      templateBytes: buf.length,
    };
  }

  async sync(payload) {
    if (!payload || !Array.isArray(payload.siswa) || payload.siswa.length === 0) {
      return { ok: false, error: 'Payload kosong (tidak ada siswa).' };
    }
    const kelas = payload.kelas || this.cfg.kelas;
    const mapel = payload.mapel || this.cfg.mapel;
    if (!kelas || !mapel) return { ok: false, error: 'kelas/mapel belum dipilih di Pengaturan aplikasi maupun bridge.' };
    const page = await this.openImportPage();
    const chosen = await this.chooseKelasMapel(this.parseImportPage(page), kelas, mapel);
    const { buf } = await this.downloadTemplate(chosen);
    let fill;
    try {
      fill = EraporClient.fillTemplate(buf, payload);
    } catch (e) {
      return { ok: false, error: 'Gagal mengisi format: ' + e.message };
    }
    if (fill.matched === 0) {
      return { ok: false, error: 'Tidak ada baris siswa yang cocok (NISN/NAMA) di format e-Rapor.', unmatched: fill.unmatched };
    }
    const up = await this.upload(chosen, fill);
    return {
      ok: up.ok,
      imported: fill.matched,
      total: payload.siswa.length,
      unmatched: fill.unmatched,
      tpCols: fill.tpCols,
      tpHeaders: fill.tpHeaders,
      message: up.message,
      error: up.ok ? undefined : 'Unggah ditolak e-Rapor: ' + up.message,
    };
  }
}

module.exports = { EraporClient };
