// Writes tools/app.js (the <script type="module"> body) from tools/base.html.
// The generators (gen-0*.py) search that file for their anchors.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'tools', 'base.html'), 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
fs.writeFileSync(path.join(root, 'tools', 'app.js'), html.slice(start, end));
console.log(`tools/app.js: ${end - start} bytes`);
