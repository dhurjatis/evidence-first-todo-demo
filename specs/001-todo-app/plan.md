# Implementation Plan: To-do list app

**Branch**: `001-todo-app` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-todo-app/spec.md`

## Summary

A single-page, offline to-do list. All behaviour that can be tested without a browser lives in one pure-function module, `todo.js`; `index.html` only wires the DOM to those functions and to local storage. Correctness is checked by node's built-in test runner against the requirement IDs in the spec, by a static scan for banned APIs, and (outside the evidence pack) by a scripted browser run.

## Technical Context

**Language/Version**: JavaScript (ES2020), runs in a modern browser and in Node 18+ for tests

**Primary Dependencies**: none

**Storage**: browser `localStorage`, key `todo-demo-v1`, one JSON array

**Testing**: `node --test` (built in); `check.js` for banned-pattern and line-budget scans; `ui/ui_check.py` (Playwright) for the browser run, optional

**Target Platform**: desktop browsers

**Project Type**: single static page

**Performance Goals**: none beyond "feels instant" for lists of a few hundred tasks

**Constraints**: offline; no network requests; at most 2 shipped files and 300 lines; user text rendered with `textContent` only

**Scale/Scope**: one person, one browser profile, tens to hundreds of tasks

## Constitution Check

| Principle | How this plan satisfies it |
| --- | --- |
| I. Intent approved first | Spec and plan go to the `review-spec` and `review-plan` gates before tasks are generated (see GATES.md for this demo's status). |
| II. Tests first, cited by requirement | `tasks.md` puts every test task before implementation; test names start with `FR-nnn`. |
| III. Edits to what defines done are detected | The evidence lock covers the constitution, `spec.md` and all test and check files. |
| IV. Independent verification | A verifier step runs after the build; this demo records that it was not independent. |
| V. Tests are tested | A mutation check with a hand-written bug list follows the build. |
| VI. Autonomy earned | Tier T1 in the spec. |
| VII. Small, budgeted changes | Two shipped files, at most 300 lines; `check.js` enforces it. |
| VIII. Every escape a test | Survivors of the mutation check are treated as escapes and become tests. |
| Constraint: zero dependencies | No `package.json`; `check.js` fails if one appears. |
| Constraint: user text is data | `textContent` only; `check.js` bans the unsafe APIs. |
| Constraint: logic is pure | All task operations are pure functions in `todo.js`. |

No violations. Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-app/
├── spec.md
├── plan.md
├── data-model.md
├── quickstart.md
├── tasks.md
├── evidence.config.json   # what the evidence pack runs and what is locked
├── protected.lock.json    # hashes of the locked files
└── EVIDENCE.md            # generated; read at the ship gate
```

`research.md` and `contracts/` are not needed: there are no unknowns and no external interface.

### Source Code (repository root)

```text
todo.js              # pure task logic (shipped)
index.html           # UI wiring (shipped)
todo.test.js         # acceptance tests, one or more per FR
check.js             # static scan and budget check
mutations.json       # hand-written bug list for the mutation check
ui/ui_check.py       # optional scripted browser run
```

**Structure Decision**: flat layout. With two shipped files, folders would add navigation and no clarity.

## Complexity Tracking

No constitution violations to justify.
