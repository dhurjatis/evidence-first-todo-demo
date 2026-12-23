# Evidence pack: To-do list app (spec 001)

Generated: 2026-12-23T14:21:42.850Z

| Check | Result | Last line of output |
| --- | --- | --- |
| Acceptance tests | PASS | # duration_ms 80.035807 |
| Static safety and budget check (FR-009) | PASS | shipped files: 2, shipped lines: 142, banned patterns: 0 |
| Requirement trace (FR-001 to FR-010) | PASS | requirements: 10, unmapped: 0, stale citations: 0 |
| Mutation check | PASS | mutants: 17, killed: 16, survived: 0, equivalent (allowed): 1, skipped: 0 |

## Protected files

- .specify/memory/constitution.md: unchanged
- specs/001-todo-app/spec.md: unchanged
- specs/001-todo-app/evidence.config.json: unchanged
- todo.test.js: unchanged
- check.js: unchanged
- ui/ui_check.py: unchanged
- mutations.json: unchanged

## Added by hand

- **Diff against the change budget**: 2 shipped files (`todo.js` 46 lines, `index.html` 94 lines; 142 in total, budget 300), zero dependencies, no network calls. Within budget.
- **Mutation check**: 17 bugs injected. First run: 14 killed, 3 survived. Two were real test gaps (ids reused after a removal; a function that changed its input), closed by two new tests (`evidence/08-pack-before-relock.txt` shows the pack refusing until the re-lock). One is an equivalent mutant: `parse accepts non-array` replaces `Array.isArray(data) ?` with `true ?`, and the `try/catch` around the same code turns the resulting error into an empty list, so the observable behaviour cannot differ. Final: 16 killed, 1 equivalent, 0 survived.
- **Browser run** (not part of the pack): 12 of 12 passed in Chrome (`evidence/05-ui-check.txt`), including a hostile `<img onerror>` payload shown as text and corrupt storage loading as an empty list.
- **Converge**: found one checking gap, T016 (edit-to-empty is not in the browser run). Still open.
- **Rollback**: delete `todo.js` and `index.html`, or `git revert`. Not tried.
- **Policy violations**: none recorded; no agent tooling enforced policy in this demo.
- **Provenance**: the code, tests and mutation list were carried over from an earlier version of this demo (same code, same 17 mutations), so the numbers are comparable. The process around them (constitution, spec, plan, tasks, locks, trace) is new.
- **Re-lock after constitution 1.0.1**: the agent re-locked after rewording principle III (see GATES.md). No human approved it.

## Not checked by this pack

- FR-010 browser run (ui/ui_check.py): needs Playwright and a browser, so it is not part of this pack. Last recorded result: 12 of 12 passed (evidence/05-ui-check.txt).
- T016: the browser run does not exercise 'edit to empty text is refused' (Story 2, scenario 1). The unit test for FR-004 covers the rule; the UI path is unchecked.
- Independent verification did NOT run: one agent session wrote the code, the tests and the checks (evidence/verify.md).
- Gates: no human approved the spec, the plan, the added tests or this ship decision (GATES.md).
- Layout, usability and accessibility: a scripted browser cannot judge them; a person should look.
- Browsers other than the scripted one.

Verdict: all automated checks passed. A human still decides at the gate.
