#!/usr/bin/env node
// evidence.js: deterministic checks for the evidence-first layer on Spec Kit.
// Dependency-free (Node 18+). Every subcommand exits non-zero when its check fails, so a
// workflow shell step or CI job can rely on the exit code instead of an agent's summary.
//
//   evidence.js trace  --spec specs/001-x/spec.md --tests tests,todo.test.js
//   evidence.js mutate --src todo.js --tests todo.test.js --mutations mutations.json [--allow "name,name"] [--cmd "node --test"]
//   evidence.js lock   [--config evidence.config.json]
//   evidence.js pack   [--config evidence.config.json]
//
// See extension/README.md for the config file and the meaning of each check.

'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const crypto = require('crypto');

const SELF = path.resolve(__filename);

// A child `node --test` that inherits NODE_TEST_CONTEXT from an outer test run skips its tests
// and exits 0, which would make every mutant look like it survived (or the control run look green).
function cleanEnv() {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (k.startsWith('NODE_TEST_')) delete env[k];
  return env;
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[k] = true;
      else { out[k] = next; i++; }
    } else out._.push(a);
  }
  return out;
}
const list = (v) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const die = (msg, code = 2) => { console.error(msg); process.exit(code); };

// ---------------------------------------------------------------- trace
// Every functional requirement (FR-001, ...) in spec.md must be cited by at least one test,
// and tests must not cite requirements the spec no longer has.
function walk(p, acc) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(p)) {
      if (n === 'node_modules' || n.startsWith('.')) continue;
      walk(path.join(p, n), acc);
    }
  } else acc.push(p);
  return acc;
}

function trace(args) {
  if (!args.spec || !args.tests) die('trace needs --spec FILE and --tests PATH[,PATH]');
  const spec = fs.readFileSync(args.spec, 'utf8');
  const reqs = new Map();
  for (const m of spec.matchAll(/^[-*]\s+\*\*(FR-\d{3,})\*\*:?\s*(.+)$/gm)) reqs.set(m[1], m[2].trim());
  if (!reqs.size) die('No requirements found in ' + args.spec + '. Expected lines like "- **FR-001**: System MUST ...".');

  const files = [];
  for (const t of list(args.tests)) {
    if (!fs.existsSync(t)) die('Tests path not found: ' + t);
    walk(t, files);
  }
  const cites = new Map(); // FR id -> Set(files)
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/FR-\d{3,}/g)) {
      if (!cites.has(m[0])) cites.set(m[0], new Set());
      cites.get(m[0]).add(f);
    }
  }
  const unmapped = [...reqs.keys()].filter((id) => !cites.has(id));
  const stale = [...cites.keys()].filter((id) => !reqs.has(id));

  console.log('| Requirement | Cited by | Text |');
  console.log('| --- | --- | --- |');
  for (const [id, text] of reqs) {
    const where = cites.has(id) ? [...cites.get(id)].join(', ') : '**NONE**';
    console.log('| ' + id + ' | ' + where + ' | ' + text.replace(/\|/g, '/').slice(0, 90) + ' |');
  }
  console.log('\nrequirements: ' + reqs.size + ', unmapped: ' + unmapped.length + ', stale citations: ' + stale.length);
  if (unmapped.length) console.log('Unmapped: ' + unmapped.join(', '));
  if (stale.length) console.log('Tests cite requirements that are not in the spec: ' + stale.join(', '));
  process.exit(unmapped.length || stale.length ? 1 : 0);
}

// ---------------------------------------------------------------- mutate
// Break the code on purpose; the tests should notice. Plain text replacement on one source file.
function mutate(args) {
  if (!args.src || !args.tests || !args.mutations) die('mutate needs --src FILE --tests FILE[,FILE] --mutations FILE.json');
  const testFiles = list(args.tests);
  const allow = list(args.allow);
  const cmd = typeof args.cmd === 'string' ? args.cmd : process.execPath + ' --test';
  const source = fs.readFileSync(args.src, 'utf8');
  const mutations = JSON.parse(fs.readFileSync(args.mutations, 'utf8'));

  const stage = (code) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mutant-'));
    fs.writeFileSync(path.join(dir, path.basename(args.src)), code);
    for (const t of testFiles) fs.copyFileSync(t, path.join(dir, path.basename(t)));
    return dir;
  };
  const run = (dir) => cp.spawnSync(cmd, { cwd: dir, shell: true, encoding: 'utf8', env: cleanEnv() });

  // Control run: unmodified code must pass, or the whole check means nothing.
  if (run(stage(source)).status !== 0) die('Control run failed: the unmodified code does not pass its tests. Fix that first.');

  const res = { killed: [], survived: [], allowed: [], skipped: [] };
  for (const m of mutations) {
    if (!source.includes(m.from)) { res.skipped.push(m.name); console.log('SKIPPED  ' + m.name + ' (text not found)'); continue; }
    const r = run(stage(source.replace(m.from, m.to)));
    if (r.status !== 0) { res.killed.push(m.name); console.log('killed   ' + m.name); }
    else if (allow.includes(m.name)) { res.allowed.push(m.name); console.log('equivalent ' + m.name + ' (allowed)'); }
    else { res.survived.push(m.name); console.log('SURVIVED ' + m.name); }
  }
  const total = res.killed.length + res.survived.length + res.allowed.length;
  console.log('\nmutants: ' + total + ', killed: ' + res.killed.length + ', survived: ' + res.survived.length +
    ', equivalent (allowed): ' + res.allowed.length + ', skipped: ' + res.skipped.length);
  if (res.skipped.length) console.log('Warning: skipped mutations mean the source changed; update the mutations file.');
  process.exit(res.survived.length || res.skipped.length ? 1 : 0);
}

// ---------------------------------------------------------------- config, lock, pack
function loadConfig(args) {
  const cfgPath = path.resolve(typeof args.config === 'string' ? args.config : 'evidence.config.json');
  if (!fs.existsSync(cfgPath)) die('Config not found: ' + cfgPath + '. Create evidence.config.json (see extension/README.md).');
  const config = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const dir = path.dirname(cfgPath);
  // `root` (relative to the config file) is where protected paths and check commands are resolved.
  // The lock file and EVIDENCE.md stay next to the config, so each feature keeps its own.
  const root = path.resolve(dir, config.root || '.');
  return { config, dir, root, cfgPath };
}

function lock(args) {
  const { config, dir, root } = loadConfig(args);
  const lockFile = path.join(dir, 'protected.lock.json');
  const lockData = {};
  for (const f of config.protected || []) {
    const abs = path.join(root, f);
    if (!fs.existsSync(abs)) die('Protected file missing: ' + f);
    lockData[f] = sha(abs);
  }
  fs.writeFileSync(lockFile, JSON.stringify(lockData, null, 2) + '\n');
  console.log('Locked ' + Object.keys(lockData).length + ' protected files in ' + path.relative(process.cwd(), lockFile));
}

function pack(args) {
  const { config, dir, root } = loadConfig(args);
  const lockFile = path.join(dir, 'protected.lock.json');
  const outFile = path.join(dir, config.output || 'EVIDENCE.md');
  const lines = [];
  let failed = 0;
  lines.push('# Evidence pack: ' + (config.title || 'change'), '', 'Generated: ' + new Date().toISOString(), '');
  lines.push('| Check | Result | Last line of output |', '| --- | --- | --- |');
  for (const c of config.checks || []) {
    const cmd = c.cmd.replace(/\$EVIDENCE/g, JSON.stringify(process.execPath) + ' ' + JSON.stringify(SELF));
    const r = cp.spawnSync(cmd, { cwd: root, shell: true, encoding: 'utf8', env: cleanEnv() });
    const ok = r.status === 0;
    if (!ok) failed++;
    const tail = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').filter(Boolean).pop() || '';
    lines.push('| ' + c.name + ' | ' + (ok ? 'PASS' : 'FAIL') + ' | ' + tail.replace(/\|/g, '/').slice(0, 120) + ' |');
  }
  lines.push('', '## Protected files', '');
  if (!fs.existsSync(lockFile)) {
    lines.push('No protected.lock.json found. Run `lock` before the agent starts building, then rerun.');
    failed++;
  } else {
    const lockData = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
    for (const [f, h] of Object.entries(lockData)) {
      const abs = path.join(root, f);
      const same = fs.existsSync(abs) && sha(abs) === h;
      if (!same) failed++;
      lines.push('- ' + f + ': ' + (same ? 'unchanged' : 'CHANGED OR MISSING'));
    }
  }
  if (config.notes && fs.existsSync(path.join(dir, config.notes))) {
    lines.push('', '## Added by hand', '', fs.readFileSync(path.join(dir, config.notes), 'utf8').trim());
  }
  if ((config.notChecked || []).length) {
    lines.push('', '## Not checked by this pack', '');
    for (const n of config.notChecked) lines.push('- ' + n);
  }
  lines.push('', 'Verdict: ' + (failed ? 'NOT READY. ' + failed + ' problem(s) above.' : 'all automated checks passed. A human still decides at the gate.'));
  fs.writeFileSync(outFile, lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(failed ? 1 : 0);
}

// ---------------------------------------------------------------- main
const [cmd, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
const table = { trace, mutate, lock, pack };
if (!table[cmd]) die('Usage: evidence.js <trace|mutate|lock|pack> [options]\nSee extension/README.md.');
table[cmd](args);
