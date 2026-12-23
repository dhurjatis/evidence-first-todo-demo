---
name: speckit-evidence-lock
description: After tests exist and fail, lock the spec, constitution, tests and mutations so the build cannot edit them
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/lock.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Lock the protected files

## User Input

```text
$ARGUMENTS
```

## Purpose

The agent that builds must not be able to make a check pass by editing the check. Lock records a hash of every file that defines "done" so the evidence pack can show whether any of them changed.

## Steps

1. Find the active feature directory under `specs/`. Confirm `spec.md` exists and has been approved by a human (the `review-spec` gate, or the person's explicit say-so). If you cannot confirm approval, stop and ask.
2. Confirm tests exist for the requirements and that they **fail now** for the right reason (missing feature, not a typo or a bad import). Run the project's test command and report the result. If the tests pass before anything is built, they test nothing; stop.
3. Create `specs/<feature>/evidence.config.json` from `.specify/extensions/evidence/templates/evidence.config.json` if it does not exist. Each feature has its own config, lock file and pack, because requirement IDs repeat across features. Fill in the real paths (relative to `root`, the repository root). `protected` must include the constitution, the feature's `spec.md` and every test file. Do not list `tasks.md` (it is ticked off during the build), source files, or `mutations.json` (it does not exist yet; it is added at the second lock, below).
4. Run:

   ```bash
   node .specify/extensions/evidence/scripts/evidence.js lock --config specs/<feature>/evidence.config.json
   ```

5. Tell the person which files were locked, and that editing any of them from now on will fail the evidence pack. If a locked file is genuinely wrong, the build stops and a human decides; the agent never re-locks on its own.

## Second lock (after the mutation check)

`mutations.json` is written after the build, so it cannot be locked at the start. After `/speckit-evidence-mutate` has closed the gaps and a human has approved any tests or mutations that were added, run this command again with `mutations.json` and the new tests in `protected`, so the evidence pack covers them. Only a human approves a re-lock.