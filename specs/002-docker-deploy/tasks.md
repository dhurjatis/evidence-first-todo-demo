# Tasks: Docker deployment

## Phase 1: Tests first
- [x] T101 [FR-001..FR-006, FR-008] Write `deploy/check-deploy.js`, one named check per requirement
- [x] T102 [FR-007] Write `deploy/smoke.sh`
- [x] T103 Run the checks; they MUST fail (nothing to check yet) and the output is saved to `evidence/12-deploy-red.txt`
- [x] T104 Lock: config `specs/002-docker-deploy/evidence.config.json` and `protected.lock.json`

## Phase 2: Build
- [x] T105 Write `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `deploy/nginx.conf`
- [x] T106 `node deploy/check-deploy.js` passes
- [ ] T107 Run `deploy/smoke.sh` on a host with Docker *(NOT run; no Docker daemon in the authoring sandbox)*

## Phase 3: Evidence
- [x] T108 Trace FR-001..FR-008 to checks
- [ ] T109 Mutation check of the static checks *(not done; the mutation tool targets JS source, not config files)*
- [x] T110 Generate the evidence pack
- [ ] T111 Human ship decision *(pending)*
