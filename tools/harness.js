// Boots the patched bundle inside jsdom and returns the window.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

module.exports = async function boot(file, seed, opts) {
  const target = path.resolve(__dirname, '..', file || 'tools/index.patched.html');
  const html = fs.readFileSync(target, 'utf8');
  const open = '<script type="module">';
  const start = html.indexOf(open) + open.length;
  const end = html.indexOf('</script>', start);
  const js = html.slice(start, end).replace(/export\{[^}]*\};?\s*$/, '');

  let shell = '<!DOCTYPE html><html><body><div id="root"></div></body></html>';
  if (opts && opts.embed) {
    // ada dua elemen ber-id sama di berkas: template ekspor (berisi ${D}) dan
    // snapshot base64 yang sebenarnya. Ambil yang isinya base64 murni.
    const all = html.match(/<script id="sdn04-embedded-state"[^>]*>[\s\S]*?<\/script>/g) || [];
    const snap = all.find((x) => /^<script[^>]*>[A-Za-z0-9+/=\s]+<\/script>$/.test(x));
    if (snap) shell = '<!DOCTYPE html><html><body><div id="root"></div>' + snap + '</body></html>';
  }
  const dom = new JSDOM(shell, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'http://localhost/',
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.URL.createObjectURL = () => 'blob:stub';
  w.URL.revokeObjectURL = () => {};
  w.alert = () => {};
  w.confirm = () => true;
  w.prompt = () => null;
  if (!w.navigator.clipboard) {
    Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => {} } });
  }
  if (seed) for (const k of Object.keys(seed)) w.localStorage.setItem(k, seed[k]);
  new w.Function(js).call(w);
  await new Promise((r) => setTimeout(r, 700));
  return w;
};

module.exports.helpers = function () {
  const src = fs
    .readFileSync(path.join(__dirname, 'helpers.js'), 'utf8')
    .split('\n')
    .filter((l) => !/^\s*(\/\*|\*|\/\/)/.test(l))
    .join('\n');
  return new Function(src + ';return {SDN04_KEYIN,SDN04_INPUT,SDN04_TOK,SDN04_KEYLEN,SDN04_HUMAN,SDN04_OCR,SDN04_JOIN,SDN04_SPLIT,SDN04_ANS,SDN04_PAD,SDN04_SET,SDN04_CHECK,SDN04_ROW,SDN04_IS_EMPTY,SDN04_IS_MULTI,SDN04_IS_MULTI_SRC,SDN04_CANON,SDN04_SANITIZE,SDN04_FILLED};')();
};
