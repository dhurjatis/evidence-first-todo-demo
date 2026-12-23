# evidence-first-todo-demo (v2, on GitHub Spec Kit)

A small to-do app taken through [GitHub Spec Kit](https://github.com/github/spec-kit) 1.5.0 with the [evidence-first kit](https://github.com/dhurjatis/evidence-first-agentic-dev) layered on top. Spec Kit supplies the front half (constitution, spec, plan, tasks). The kit adds the back half: locked checks, requirement trace, mutation check, and an evidence pack that lists what was *not* checked.

Independent of GitHub and of Spec Kit's maintainers.

![app](docs/screenshot.png)

## Two features
| Feature | Spec | Result |
| --- | --- | --- |
| To-do app | `specs/001-todo-app/` | 11 tests pass; trace 10/10; 16 of 17 injected bugs caught, 1 equivalent; browser run 12/12 |
| Docker deployment | `specs/002-docker-deploy/` | 8 requirements traced; 7 static checks pass; **smoke test not run** |

Read `specs/*/EVIDENCE.md` first, then [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md).

## Run it
```
make test            # unit tests + static check
make pack1 pack2     # evidence packs (need only Node 20+)
make mutate          # 17 injected bugs
make ui              # browser run (needs Playwright + Chrome; set CHROME_PATH)
make smoke           # Docker host only: FR-007
make up              # docker compose up -d --build, serves :8080
```
Rollback: `TODO_TAG=<previous> docker compose up -d`.

## Honest status
- Produced by **one agent session** following the generated Spec Kit commands. The bundled workflow was **not run end to end**.
- **No human approved any gate** ([GATES.md](GATES.md)).
- **No independent verifier ran** (`evidence/verify.md`). The same session wrote the code, the tests and the mutations.
- **Docker image never built and `deploy/smoke.sh` never run** in the authoring environment. CI runs it.
- Open task T016 (UI path for editing to empty text is unchecked).
- Code, tests and mutations are carried over from an earlier version of this demo (built without Spec Kit), so numbers are comparable.
- This is a worked example of artifacts and checks, not an approved change.

MIT licensed.
