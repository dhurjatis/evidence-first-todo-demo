---
name: speckit-evidence-pack
description: Generate the evidence pack (EVIDENCE.md) a human reviews at the ship gate
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/pack.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Evidence pack

The reviewer reads evidence, not the agent's confidence.

## User Input

```text
$ARGUMENTS
```

## Steps

1. Run the pack for the active feature:

   ```bash
   node .specify/extensions/evidence/scripts/evidence.js pack --config specs/<feature>/evidence.config.json
   ```

   It runs every check in the config, verifies that the protected files are unchanged, lists what was not checked and writes `specs/<feature>/EVIDENCE.md`. It exits non-zero if anything failed.
2. If it failed, do not edit `EVIDENCE.md` or soften the result. Fix the cause, or stop and report.
3. Put what a tool cannot know in the notes file named by `notes` in `evidence.config.json` (for example `specs/<feature>/EVIDENCE-notes.md`): diff size against the plan's change budget, browser or API traces with what was tried and seen, any policy violations, and the rollback steps with whether they were tried. The pack includes that file under `## Added by hand` and keeps it when regenerated. Never edit the generated `EVIDENCE.md` itself.
4. Hand `EVIDENCE.md` to the person for the ship decision. Do not mark the gate as approved yourself.