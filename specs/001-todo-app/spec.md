# Feature Specification: To-do list app

**Feature Branch**: `001-todo-app` (no git branch; Spec Kit 1.5.0 makes branches opt-in)

**Created**: 2026-12-23

**Status**: Ready for the `review-spec` gate (see [GATES.md](../../GATES.md): no human has approved it in this demo)

**Input**: User description: "A single-page to-do list that runs offline in a browser. People can add, complete, edit, delete and filter tasks, and their tasks survive a page reload."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Capture and complete tasks (Priority: P1)

A person types a task, adds it, and ticks it off when it is done. The page always says how many tasks are still open.

**Why this priority**: This is the whole point of a to-do list; everything else is convenience.

**Independent Test**: Add three tasks, complete one, and read the "items left" count. Delivers a usable list on its own.

**Acceptance Scenarios**:

1. **Given** an empty list, **When** the person adds "  Buy milk  ", **Then** a task "Buy milk" appears, not completed, and the count reads "1 item left".
2. **Given** three tasks, **When** the person completes the first, **Then** only that task shows as completed and the count reads "2 items left".
3. **Given** any list, **When** the person submits empty or whitespace-only text, **Then** no task is added and a message explains why.

---

### User Story 2 - Tidy the list (Priority: P2)

A person fixes a typo, removes a task, hides finished work, and clears completed tasks in one go.

**Why this priority**: A list that cannot be corrected or cleaned up becomes unusable quickly.

**Independent Test**: With a mix of open and completed tasks, edit one, delete one, switch between All, Active and Completed, then clear completed.

**Acceptance Scenarios**:

1. **Given** a task "Call Sam", **When** the person edits it to "  Call Sam back  ", **Then** the task reads "Call Sam back"; editing to empty text is refused and the old text stays.
2. **Given** a list with open and completed tasks, **When** the person chooses "active", **Then** only open tasks show; "completed" shows only completed ones; "all" shows everything.
3. **Given** completed tasks, **When** the person clears completed, **Then** only completed tasks are removed.

---

### User Story 3 - Trust the list (Priority: P3)

The list is still there after a reload, survives broken stored data, and treats whatever is typed as plain text.

**Why this priority**: Losing tasks, crashing on bad data, or running pasted markup would destroy trust.

**Independent Test**: Add tasks, reload; then corrupt the stored data and reload; then add a task containing an HTML tag.

**Acceptance Scenarios**:

1. **Given** saved tasks, **When** the page is reloaded, **Then** the same tasks are shown in the same order with the same completion state.
2. **Given** stored data that is not valid JSON or not a list, **When** the page loads, **Then** it shows an empty list and no error.
3. **Given** a task typed as `<img src=x onerror=alert(1)>`, **When** it is added, **Then** that exact text is displayed and nothing is executed.

---

### Edge Cases

- Text of exactly 200 characters is accepted; 201 is rejected (add and edit).
- Removing a task from the middle of the list and adding another must never produce a duplicate id.
- Stored items that are malformed (missing id, empty text, text too long, not an object) are dropped; valid neighbours are kept.
- Ids restored from storage must not collide with ids created afterwards.
- An unknown filter name is an error, not "show everything".
- No operation may change the list it was given.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Adding a task MUST trim surrounding whitespace, reject empty or whitespace-only text, and reject text longer than 200 characters (exactly 200 is allowed).
- **FR-002**: Every task MUST have an id that is unique within the list, including after removals and after tasks are loaded from storage.
- **FR-003**: Toggling a task MUST change only the targeted task; removing MUST delete only the targeted task; an unknown id MUST change nothing.
- **FR-004**: Editing a task's text MUST follow the same rules as adding (FR-001).
- **FR-005**: Filtering MUST support `all`, `active` and `completed`, and MUST reject any other filter name.
- **FR-006**: Clearing completed tasks MUST remove only completed tasks; the remaining count MUST count active tasks only.
- **FR-007**: No operation MAY modify the list it receives; each MUST return a new list.
- **FR-008**: Tasks MUST be saved and restored exactly; stored data that is not valid JSON or not a list MUST load as an empty list; malformed items MUST be dropped.
- **FR-009**: Task text MUST be shown as plain text and never interpreted as markup or script.
- **FR-010**: The page MUST let a person add, complete, edit, delete and filter tasks and clear completed ones, show the number of open tasks, and keep its tasks across a reload.

### Key Entities

- **Task**: an id, the text (1 to 200 characters after trimming), and a done flag.
- **List**: an ordered collection of tasks; order is the order of adding.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every functional requirement is cited by at least one automated check or a named browser run, with no unexplained gaps (shown by the requirement trace).
- **SC-002**: The page works with no network access: it makes no network request.
- **SC-003**: Reloading never loses saved tasks and never shows an error, including when stored data is corrupt.

## Assumptions

- A modern desktop browser with local storage is available.
- A single person uses one browser profile; there is no sync or sharing.
- Task order is the order of adding; reordering is not needed.

## Operating Constraints *(evidence-first)*

- **Autonomy tier**: T1 (agent opens a change; a human reviews the evidence and merges). Higher tiers need a recorded reason, per change type.
  - T0 suggest only. T1 branch plus human merge. T2 auto-merge of preclassified, reversible, low-risk change types after automated gates. T3 acts in production inside budgets, human owns the kill switch.
- **Change budget**: at most 2 shipped files (`todo.js`, `index.html`), at most 300 lines in total across them, zero dependencies and no network calls. Tests and check scripts do not count toward the budget.
- **Rollback**: delete the two shipped files, or `git revert` the commit.
- **Out of scope**: accounts, sync, network calls, drag-and-drop, due dates, any dependency or build step.

## Verification Plan *(evidence-first)*

| Requirement | How it is verified | Checked by |
| --- | --- | --- |
| FR-001 | automated test | `todo.test.js` |
| FR-002 | automated test (including after removal and after load) | `todo.test.js` |
| FR-003 | automated test | `todo.test.js` |
| FR-004 | automated test | `todo.test.js` |
| FR-005 | automated test | `todo.test.js` |
| FR-006 | automated test | `todo.test.js` |
| FR-007 | automated test (snapshot before and after every call) | `todo.test.js` |
| FR-008 | automated test | `todo.test.js` |
| FR-009 | static scan for banned APIs, plus a browser run with a hostile payload | `check.js`, `ui/ui_check.py` |
| FR-010 | scripted browser run (not part of the evidence pack) | `ui/ui_check.py` |

**Not verifiable automatically**: layout and usability; behaviour in browsers other than the scripted one; accessibility beyond what the scripted run exercises; real-device storage limits.
