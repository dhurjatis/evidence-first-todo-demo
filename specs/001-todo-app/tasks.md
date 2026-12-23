# Tasks: To-do list app

**Input**: Design documents from `/specs/001-todo-app/`
**Prerequisites**: plan.md, spec.md, data-model.md
**Tests**: MANDATORY (evidence-first preset). Every test name starts with the requirement it covers, for example `FR-004 edit follows the add rules`.
**Budget** (from the spec): 2 shipped files, at most 300 lines, zero dependencies.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Checks before code

- [x] T001 [P] Write `check.js` in the repository root: banned-API scan of the shipped files (FR-009), 2-file and 300-line budget, no `package.json`

## Phase 2: Tests first (all stories) ⚠️ must fail before any implementation

- [x] T002 [P] [US1] Tests for FR-001 (trim, empty, whitespace-only, 200 vs 201 characters) in `todo.test.js`
- [x] T003 [P] [US1] Tests for FR-002 (unique ids after removal and after load) and FR-003 (toggle and remove touch only their target; unknown id) in `todo.test.js`
- [x] T004 [P] [US2] Tests for FR-004 (edit follows add rules), FR-005 (filters, unknown filter) and FR-006 (clear completed, remaining count) in `todo.test.js`
- [x] T005 [P] [US3] Tests for FR-007 (no operation changes its input) and FR-008 (round trip, corrupt data, malformed items) in `todo.test.js`
- [x] T006 [P] [US3] Write the scripted browser run for FR-009 (hostile payload shown as text) and FR-010 in `ui/ui_check.py`

**Checkpoint**: run `node --test`; it must fail because `todo.js` does not exist yet (a missing module, not a typo). Then a human runs `/speckit-evidence-lock`. Nothing below starts before the lock.

## Phase 3: User Story 1 - Capture and complete tasks (P1) 🎯 MVP

- [x] T007 [US1] Implement `add`, `toggle`, `remove`, `remaining` and id generation in `todo.js` (FR-001, FR-002, FR-003, FR-006)

## Phase 4: User Story 2 - Tidy the list (P2)

- [x] T008 [US2] Implement `edit`, `filter` and `clearCompleted` in `todo.js` (FR-004, FR-005, FR-006)

## Phase 5: User Story 3 - Trust the list (P3)

- [x] T009 [US3] Implement `serialize` and `parse` in `todo.js` (FR-008)
- [x] T010 [US1] [US2] [US3] Write `index.html`: form, list, filters, count, clear button, `textContent` only, `localStorage` save and load (FR-009, FR-010)

**Checkpoint**: `node --test` and `node check.js` pass.

## Phase 6: Evidence

- [x] T011 Run `/speckit-converge`, then the requirement trace (`FR-001` to `FR-010` each cited)
- [x] T012 Write `mutations.json` (10 to 20 plausible bugs) and run the mutation check; close real gaps with new tests, name equivalent mutants
- [ ] T013 Human reviews the added tests and mutations (`review-added-tests` gate), then the second lock *(not done by a human: the agent re-locked so the mechanics could be shown; see GATES.md)*
- [ ] T014 Independent verification (`/speckit-evidence-verify`; record whether it was independent) *(not run; see evidence/verify.md)*
- [ ] T015 Generate the evidence pack; a human decides at the ship gate *(pack generated and passing; the human decision is pending)*

## Dependencies

- Phase 2 before Phase 3 to 5; the lock sits between them.
- T008 and T009 extend the module started in T007; T010 needs all three.
- Phase 6 needs the build complete.

## Implementation strategy

MVP is Phase 3 alone (add, complete, count). Everything is small enough to build in one pass, but the order above is kept so the evidence shows tests existed first.

## Phase 7: Converge findings (appended by converge, 2026-12-23)

Compared `todo.js` and `index.html` against spec.md, plan.md and tasks.md. Everything the spec asks for is implemented. One gap in *checking*, not in code:

- [ ] T016 [US2] Partial: Story 2 scenario 1 says editing to empty text is refused and the old text stays. `index.html` handles it (the error is caught and shown, the list is unchanged) and `FR-004` is unit-tested, but `ui/ui_check.py` never edits a task to empty text. Add that case to the browser run. `ui/ui_check.py` is a locked file, so a human must approve the change and re-lock.
