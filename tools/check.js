// Parse check for a patched bundle (acorn, script-mode tolerant of JSX-free code).
const fs = require('fs');
const acorn = require('acorn');

const file = process.argv[2] || 'tools/index.patched.html';
const html = fs.readFileSync(file, 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
let js = html.slice(start, end).replace(/export\{[^}]*\};?\s*$/, '');
try {
  acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });
  console.log(`PARSE OK ${js.length}`);
} catch (e) {
  const pos = e.pos || 0;
  console.log(`PARSE FAIL ${e.message}`);
  console.log(JSON.stringify(js.slice(Math.max(0, pos - 260), pos + 120)));
  process.exit(1);
}
