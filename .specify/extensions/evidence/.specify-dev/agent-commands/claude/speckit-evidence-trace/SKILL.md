---
name: speckit-evidence-trace
description: Check that every functional requirement in spec.md is cited by a test, and no test cites a missing requirement
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/trace.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Trace requirements to tests

## User Input

```text
$ARGUMENTS
```

## Steps

1. Run the trace check for the active feature, using the spec and test paths from `specs/<feature>/evidence.config.json`:

   ```bash
   node .specify/extensions/evidence/scripts/evidence.js trace --spec specs/<feature>/spec.md --tests <test paths>
   ```

2. Report the matrix it prints. If any requirement is **unmapped**, write the missing test (name it with the requirement ID, for example `FR-004 edit follows the add rules`) and rerun. If a test cites a requirement that is **not in the spec**, the test is stale or the spec lost a requirement; ask the person which.
3. Never edit `spec.md` to delete a requirement so that the trace passes. A requirement can only be removed by a human, as a spec change.
4. A requirement that cannot be checked by a test (for example a visual or operational one) must say how it is checked instead: name the script or manual check in the evidence pack's "Not checked" list.