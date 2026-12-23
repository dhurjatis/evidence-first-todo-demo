# Walkthrough

Two features, each taken through Spec Kit's flow with the evidence layer added. Every stage left a commit, so `git log` is the walkthrough.

**0. Init.** `specify init --integration claude`, then the evidence kit's `install.sh` (extension, preset, workflow).
**1. Constitution.** Eight evidence principles plus four project rules (zero dependencies, `textContent` only, pure logic, corrupt data gives an empty list).
**2. Specify.** `specs/001-todo-app/spec.md`: three user stories, FR-001 to FR-010, plus the preset's Operating Constraints (tier T1, budget, rollback) and a Verification Plan table.
**3. Plan and tasks.** The wrapped tasks command makes tests mandatory, test-first, and named by requirement id.
**4. Tests first, then lock.** `evidence/02-tests-red.txt` shows the failure (module missing). `lock` then fingerprints the spec, tests and check scripts so an edit to what defines done is detected. (It is a tripwire, not a security boundary; see the kit's METHOD.md.)
**5. Build.** `todo.js` and `index.html`. 9 of 9 tests pass; trace shows all 10 requirements cited.
**6. Converge.** Spec Kit's converge step compared spec and code and appended task T016: the browser run never exercises "edit to empty text refused". It stays open because the check is locked and only a human may re-lock.
**7. Mutate.** 17 injected bugs: 14 killed, 3 survived (id reuse after remove, toggle mutating its input, loader accepting a non-array). Two were real test gaps; one was an equivalent mutant.
**8. Learn, re-lock, pack.** Two tests close the gaps. Before the second lock the pack **refused** (protected files changed, `evidence/08-pack-before-relock.txt`). After it: 16 killed, 1 equivalent, 0 survived.
**9. Spec 002, Docker.** Same flow. `deploy/check-deploy.js` (FR-001 to FR-006, FR-008) and `deploy/smoke.sh` (FR-007) were written and locked before the Dockerfile, compose file and nginx config. The static checks pass. **The smoke test was not run** (no Docker daemon where this was made).

## What was not done
No human approved any gate (`GATES.md`). No independent verifier ran. One agent session did all the work, following the generated Spec Kit commands rather than running the workflow end to end. The code, tests and mutations were carried over from an earlier version of this demo so the numbers are comparable.
