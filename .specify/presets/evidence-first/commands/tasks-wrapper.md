---
description: "Generate tasks with mandatory, test-first, requirement-tagged tests (evidence-first preset)"
---

## Evidence-first rules (these take priority over the notes below about optional tests)

- Tests are **mandatory**. Ignore any note that says tests are optional.
- For every functional requirement `FR-nnn` in `spec.md`, generate at least one test task, and require the test's name to start with that ID (for example `FR-004 edit follows the add rules`). The evidence layer traces requirements to tests by this ID.
- Order each user story: test tasks first, then implementation. Add a checkpoint after the last test task that says: *tests must fail for the right reason, then a human runs the evidence lock before implementation starts.*
- Add final tasks, in this order: run the requirement trace, write `mutations.json` and run the mutation check, run the evidence pack.
- Respect the spec's **Change budget** and **Out of scope**. If the plan cannot fit the budget, say so in `tasks.md` instead of exceeding it.
- Never create a task that edits `spec.md`, the constitution or an already-locked test.

{CORE_TEMPLATE}
