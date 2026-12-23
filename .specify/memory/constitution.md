# To-do Demo Constitution

## Core Principles

### I. Intent is approved before the build starts (NON-NEGOTIABLE)
No production code is written until a human has approved the spec and the plan. Every spec states its operating constraints: autonomy tier, change budget and rollback.

### II. Tests first, and every test cites a requirement
Every functional requirement `FR-nnn` has at least one test whose name starts with that ID. Tests are written first and must fail for the right reason before implementation begins.

### III. Edits to what defines done are detected
The constitution, the approved `spec.md` and the tests are locked before implementation. A locked file that is wrong stops the build; a human decides and only a human re-locks. The lock is a tripwire, not a security boundary: enforcing it needs branch protection, CODEOWNERS and a required CI check.

### IV. Verification is independent
The session that builds a change does not verify it. Verification runs in a fresh session, preferably on a different model, and reports findings without fixing them. When that is not possible, the evidence pack says so.

### V. Tests are tested
Passing tests are not evidence on their own. A mutation check injects plausible bugs; every survivor is either closed by a new test or named as an equivalent mutant with a reason.

### VI. Autonomy is earned, by blast radius
Every change type starts at T1 (the agent opens a change, a human merges). Promotion to T2 is a recorded human decision after a run of clean T1 changes; any escape demotes. An agent never raises its own tier.

### VII. Small, budgeted changes
Each feature states a change budget (files, lines, dependencies). Exceeding it stops the work.

### VIII. Every escape becomes a test
A defect that reaches users gets a failing test first, then a fix, then a mutation that would have caught it and, if a rule would have prevented it, a proposed amendment to this constitution.

## Project Constraints

- **Zero runtime dependencies.** No packages, no network calls, no build step.
- **User text is data.** The UI inserts task text with `textContent` only; `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` and `eval` are banned.
- **Logic is pure.** Task logic lives in `todo.js` as pure functions that never mutate their input; `index.html` holds only UI wiring.
- **Corrupt stored data must not crash the app.** It loads as an empty list.

## Evidence and Gates

The ship decision is made by a human who reads a generated `EVIDENCE.md` listing every check that ran, the status of every locked file and, explicitly, what was not checked. An agent may not edit the pack or mark a gate approved.

## Governance

This constitution supersedes other practices. Amendments are proposed by an agent or a person and approved by a person, with a version bump and date.

**Version**: 1.0.1 | **Ratified**: 2026-12-23 | **Last Amended**: 2026-12-23
