// Pemeriksa: assignment ke variabel yang tidak pernah dideklarasikan.
// Browser memuat bundel sebagai modul ES (strict mode) -> ReferenceError ->
// layar putih. jsdom tidak bisa mendeteksinya (proxy global-nya menelan
// assignment implisit), jadi diperiksa secara statis dengan acorn.
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const walk = require('acorn-walk');

const file = process.argv[2] || path.join(__dirname, 'index.patched.html');
const html = fs.readFileSync(file, 'utf8');
const open = '<script type="module">';
const start = html.indexOf(open) + open.length;
const end = html.indexOf('</script>', start);
const js = html.slice(start, end).replace(/export\{[^}]*\};?\s*$/, '');

// Global bawaan browser (assignment ke properti window sah di strict mode) dan
// nama yang memang berada di dalam try/catch sebagai fallback.
const GLOBALS = new Set(['location','regeneratorRuntime','window','document','navigator','history','localStorage','sessionStorage','fetch','Math','JSON','Object','Array','String','Number','Boolean','Date','Promise','Symbol','Map','Set','WeakMap','WeakSet','RegExp','Error','TypeError','undefined','NaN','Infinity','parseInt','parseFloat','isNaN','isFinite','encodeURIComponent','decodeURIComponent','setTimeout','clearTimeout','setInterval','clearInterval','requestAnimationFrame','cancelAnimationFrame','alert','confirm','prompt','Blob','URL','FormData','FileReader','TextEncoder','TextDecoder','HTMLElement','XLSX','ResizeObserver','MutationObserver','getComputedStyle','btoa','atob','queueMicrotask','console','self','globalThis','crypto','performance','matchMedia','structuredClone','AbortController','Image','File','Worker','ServiceWorker']);

const declared = new Set();
const assigned = [];

const ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script' });

function addPattern(p) {
  if (!p) return;
  switch (p.type) {
    case 'Identifier': declared.add(p.name); break;
    case 'ObjectPattern': p.properties.forEach((q) => addPattern(q.value || q.argument)); break;
    case 'ArrayPattern': p.elements.forEach(addPattern); break;
    case 'AssignmentPattern': addPattern(p.left); break;
    case 'RestElement': addPattern(p.argument); break;
  }
}

walk.full(ast, (node) => {
  if (node.type === 'VariableDeclarator') addPattern(node.id);
  if (node.type === 'FunctionDeclaration' && node.id) declared.add(node.id.name);
  if (node.type === 'FunctionExpression' && node.id) declared.add(node.id.name);
  if (node.type === 'ClassDeclaration' && node.id) declared.add(node.id.name);
  if (node.type === 'ClassExpression' && node.id) declared.add(node.id.name);
  if (node.type === 'CatchClause') addPattern(node.param);
  if (node.type === 'ImportDefaultSpecifier' || node.type === 'ImportSpecifier') declared.add(node.local.name);
  if (node.type === 'AssignmentExpression' && node.left.type === 'Identifier') {
    assigned.push({ name: node.left.name, pos: node.left.start });
  }
  if (node.type === 'UpdateExpression' && node.argument.type === 'Identifier') {
    assigned.push({ name: node.argument.name, pos: node.argument.start });
  }
  if (node.type === 'ForInStatement' || node.type === 'ForOfStatement') addPattern(node.left);
});

const seen = new Map();
assigned.forEach((a) => {
  if (!declared.has(a.name) && !GLOBALS.has(a.name) && !seen.has(a.name)) {
    const line = js.slice(0, a.pos).split('\n').length;
    seen.set(a.name, line);
  }
});

if (seen.size === 0) {
  console.log('STRICT OK: semua assignment punya deklarasi');
} else {
  console.log(`STRICT FAIL: ${seen.size} variabel tanpa deklarasi`);
  [...seen.entries()].slice(0, 20).forEach(([n, l]) => console.log(`  - ${n} (baris ${l})`));
  process.exit(1);
}
