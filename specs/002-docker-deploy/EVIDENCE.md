# Evidence pack: Docker deployment (spec 002)

Generated: 2026-12-23T14:21:44.860Z

| Check | Result | Last line of output |
| --- | --- | --- |
| Static deploy checks (FR-001..FR-006, FR-008) | PASS | all static deploy checks passed |
| Requirement trace (FR-001 to FR-008) | PASS | requirements: 8, unmapped: 0, stale citations: 0 |

## Protected files

- .specify/memory/constitution.md: unchanged
- specs/002-docker-deploy/spec.md: unchanged
- specs/002-docker-deploy/evidence.config.json: unchanged
- deploy/check-deploy.js: unchanged
- deploy/smoke.sh: unchanged

## Added by hand

- **Provenance**: the Dockerfile, compose file and nginx config are carried over from the earlier demo (old method) so the two runs are comparable. The checks were re-expressed against spec 002 and written and locked before those files were copied in (evidence/12-deploy-red.txt shows the checks failing with no deploy files present).
- **FR-007 was not run.** No Docker daemon in the authoring sandbox. `bash deploy/smoke.sh` is the check; CI runs it too (see `.github/workflows/ci.yml`).
- **Change budget**: new files only (`Dockerfile`, `.dockerignore`, `docker-compose.yml`, `deploy/`). No app file touched.
- **Rollback not tried**: `TODO_TAG=<previous> docker compose up -d`.
- The "red" run failed by crashing on a missing Dockerfile, not by reporting failed checks one by one. It proves the build files did not exist; it is weaker evidence than a clean per-check failure.
- **Re-lock after constitution 1.0.1**: the agent re-locked after rewording principle III (see GATES.md). No human approved it.

## Not checked by this pack

- FR-007 smoke test (deploy/smoke.sh) was NOT run: the authoring sandbox has no Docker daemon. Run it on a Docker host: bash deploy/smoke.sh.
- The image was never built here; the Dockerfile has not been exercised.
- The static checks are regex checks on config text. They were not mutation-tested.
- Independent verification did NOT run: one agent session wrote the checks and the files (evidence/verify.md).
- Gates: no human approved spec 002, its plan, or a ship decision (GATES.md).
- TLS, host hardening and image CVEs are out of scope.

Verdict: all automated checks passed. A human still decides at the gate.
