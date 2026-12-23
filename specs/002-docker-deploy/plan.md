# Implementation Plan: Docker deployment

**Spec**: [spec.md](spec.md)

## Summary
Static files behind `nginxinc/nginx-unprivileged:1.27-alpine` (uid 101, port 8080). One nginx config adds the headers and returns 404 for everything except `/`, `/index.html`, `/todo.js` and `/healthz`.

## Constitution Check
| Principle / constraint | Status |
| --- | --- |
| Tests (checks) first, cited by FR id | Planned: `deploy/check-deploy.js` and `deploy/smoke.sh` written before the build files |
| Locked checks | Both scripts and `nginx`-independent config are protected by the lock |
| Zero dependencies in the app | Unchanged: no app file is touched |
| Honest about what was not run | FR-007 is listed as not run in the pack |

No violations.

## Design notes
- CSP: `script-src 'self' 'sha256-<hash of the inline script>'`, `default-src 'none'`, `frame-ancestors 'none'`. The hash is checked against `index.html` by FR-005, so an edit to the script fails the check instead of silently breaking the page.
- `.dockerignore` is deny-all with three allow entries.
- Compose: `read_only`, `tmpfs /tmp`, `cap_drop ALL`, `no-new-privileges`, image tag from `TODO_TAG`.

## Structure
Dockerfile, .dockerignore, docker-compose.yml, deploy/nginx.conf, deploy/check-deploy.js, deploy/smoke.sh.
