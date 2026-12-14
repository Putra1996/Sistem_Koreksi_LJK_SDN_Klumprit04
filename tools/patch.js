// Applies tools/blocks/*.js to the bundle inside index.html -> index.patched.html
// Each block calls must(name, find, replace); find must occur exactly once.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
// index.html is the built artefact; the pristine bundle lives in tools/base.html
// so the patch step stays repeatable after index.html has been written.
const SRC = path.join(ROOT, 'tools', 'base.html');
const TARGET = path.join(ROOT, 'index.html');
const OUT = path.join(ROOT, 'tools', 'index.patched.html');

const html = fs.readFileSync(SRC, 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
let js = html.slice(start, end);
const before = js.length;
const applied = [];

function must(name, find, replace) {
  const n = js.split(find).length - 1;
  if (n !== 1) throw new Error(`[${name}] expected 1 match, found ${n}`);
  js = js.replace(find, () => replace);
  applied.push(name);
}

const helpers = fs
  .readFileSync(path.join(__dirname, 'helpers.js'), 'utf8')
  .split('\n')
  .filter((l) => !/^\s*(\/\*|\*|\/\/)/.test(l))
  .join('\n')
  .trim();

must('inject-helpers', 'function YDe(){', helpers + '\nfunction YDe(){');

const dir = path.join(__dirname, 'blocks');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
for (const f of files) {
  const code = fs.readFileSync(path.join(dir, f), 'utf8');
  try {
    new Function('must', 'require', code)(must, require);
  } catch (e) {
    const where = (e.stack || '').split('\n')[1] || '';
    console.error(`block ${f} failed: ${e.message} ${where.trim()}`);
    process.exit(1);
  }
}

console.log(`OK ${applied.length} edits (${files.length} blocks); js ${before} -> ${js.length}`);
const built = html.slice(0, start) + js + html.slice(end);
fs.writeFileSync(OUT, built);
fs.writeFileSync(TARGET, built);
