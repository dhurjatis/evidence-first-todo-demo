#!/usr/bin/env node
// Static checks for specs/002-docker-deploy/spec.md (FR-001..FR-006, FR-008). Needs only Node. FR-007 is deploy/smoke.sh (needs Docker).
'use strict';
const fs = require('fs');
const crypto = require('crypto');
const read = (f) => fs.readFileSync(f, 'utf8');
const docker = read('Dockerfile');
const ignore = read('.dockerignore');
const compose = read('docker-compose.yml');
const nginx = read('deploy/nginx.conf');
const html = read('index.html');

let failed = 0;
function check(id, text, ok) { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + text); }

const from = docker.match(/^FROM\s+(\S+)/m);
check('FR-001', 'base image pinned to a version tag', !!from && /:[\w.-]+/.test(from[1]) && !/:latest$/.test(from[1]));
// The unprivileged nginx image runs as uid 101; fail if the Dockerfile switches to root.
check('FR-002', 'runs as non-root (unprivileged base, no USER root)', /nginx-unprivileged/.test(docker) && !/^USER\s+(root|0)\b/m.test(docker));
const copies = [...docker.matchAll(/^COPY\s+(.+)$/gm)].map((m) => m[1].trim().split(/\s+/).slice(0, -1)).flat().sort();
check('FR-003', 'only index.html, todo.js and nginx.conf are copied', JSON.stringify(copies) === JSON.stringify(['deploy/nginx.conf', 'index.html', 'todo.js']));
check('FR-003', '.dockerignore excludes everything by default', /^\*$/m.test(ignore) && !/^!(?!index\.html|todo\.js|deploy\/nginx\.conf)/m.test(ignore));
check('FR-004', 'HEALTHCHECK declared', /^HEALTHCHECK\b/m.test(docker));
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const hash = scripts.length === 1 ? crypto.createHash('sha256').update(scripts[0][1]).digest('base64') : null;
check('FR-005', 'CSP present, pins the one inline script, and the hash matches index.html', !!hash && nginx.includes("'sha256-" + hash + "'") && /Content-Security-Policy/.test(nginx));
check('FR-005', "CSP blocks remote scripts and framing; nosniff set", /default-src 'none'/.test(nginx) && /frame-ancestors 'none'/.test(nginx) && /X-Content-Type-Options "nosniff"/.test(nginx) && !/unsafe-eval|script-src[^;]*\*/.test(nginx));
check('FR-006', 'compose: read-only fs, cap_drop ALL, no-new-privileges', /read_only:\s*true/.test(compose) && /cap_drop:\s*\n\s*-\s*ALL/.test(compose) && /no-new-privileges:true/.test(compose));
check('FR-008', 'image tag comes from TODO_TAG', /\$\{TODO_TAG:-[^}]+\}/.test(compose));
console.log('\n' + (failed ? failed + ' check(s) failed' : 'all static deploy checks passed'));
process.exit(failed ? 1 : 0);
