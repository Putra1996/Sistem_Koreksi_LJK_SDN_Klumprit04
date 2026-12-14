// Uji: pesan login Google menyesuaikan penyebab (mis. auth/unauthorized-domain).
// Kode login asli ada di dalam bundle; di sini kita ekstrak handler catch-nya
// dan menjalankannya dengan objek error tiruan di sandbox vm.
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync(__dirname + '/index.patched.html', 'utf8');

(async () => {
  const out = [];
  const ok = (n, c, x) => out.push((c ? 'OK   ' : 'FAIL ') + n + (x ? ' :: ' + x : ''));
  const a = src.indexOf('}catch(m){console.error("Login error:",m);var __msg=');
  const b = src.indexOf('}finally{no(!1)}return null},rl=async()=>{', a);
  ok('blok pesan login ditemukan', a > 0 && b > a);
  const body = src.slice(a + 1, b + 1); // 'catch(m){...}'
  const fn = new Function('ft', 'location', 'return function(m){' + body.replace(/^catch\(m\)\{/, '').replace(/\}$/, '') + '}');

  for (const [msg, expect] of [
    ['Firebase: Error (auth/unauthorized-domain).', /belum diizinkan di Firebase/],
    ['Firebase: Error (auth/operation-not-allowed).', /provider Google belum diaktifkan/],
    ['Firebase: Error (auth/popup-blocked).', /pop-up/],
    ['Firebase: Error (auth/network-request-failed).', /Gagal masuk Google: Firebase/],
  ]) {
    const msgs = [];
    const run = fn((t, lvl) => msgs.push([lvl, t]), { hostname: 'koreksi-ljk-sdn-klumprit-04.vercel.app' });
    run({ message: msg });
    const t = msgs.map((x) => x[1]).join(' | ');
    ok('pesan "' + msg.slice(24, 48) + '"', expect.test(t) && msgs.every((x) => x[0] === 'error'), t.slice(0, 150));
    if (/unauthorized-domain/.test(msg)) ok('menyebut domain yang harus didaftarkan', /koreksi-ljk-sdn-klumprit-04\.vercel\.app/.test(t));
  }

  // Alur sukses tidak boleh berubah.
  ok('alur sukses tetap ada', /Berhasil masuk dengan Akun Google/.test(src));
  process.stdout.write(out.join('\n') + '\n');
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
