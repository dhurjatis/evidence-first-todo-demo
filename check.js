// Static checks for FR-009 (user text is never interpreted as markup) and the spec's change budget
// (2 shipped files, at most 300 lines, zero dependencies, no network).
const fs = require('fs');

const shipped = ['todo.js', 'index.html'];
const MAX_LINES = 300;
const banned = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new Function|https?:\/\/|fetch\s*\(|XMLHttpRequest/;

let failures = 0;
let bannedHits = 0;
const fail = (msg) => { failures++; console.log('FAIL ' + msg); };

for (const f of shipped) {
  if (!fs.existsSync(f)) { fail('missing shipped file ' + f); continue; }
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (banned.test(line)) { bannedHits++; fail(`${f}:${i + 1} banned pattern: ${line.trim()}`); }
  });
}
const lines = shipped.filter((f) => fs.existsSync(f)).reduce((n, f) => n + fs.readFileSync(f, 'utf8').split('\n').length, 0);
if (lines > MAX_LINES) fail(`line budget exceeded: ${lines} > ${MAX_LINES}`);
if (fs.existsSync('package.json') || fs.existsSync('node_modules')) fail('dependencies present (package.json or node_modules)');

console.log(`shipped files: ${shipped.length}, shipped lines: ${lines}, banned patterns: ${bannedHits}`);
process.exit(failures ? 1 : 0);
