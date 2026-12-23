---
name: speckit-evidence-learn
description: Turn an escaped defect into a failing test, a mutation and a constitution amendment proposal
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/learn.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Learn from an escape

An escape is a defect that got past the checks. The goal is that the same kind of defect cannot get past again.

## User Input

```text
$ARGUMENTS
```

## Steps

1. Describe the escape in two sentences: what happened, which requirement it violates (or that none covered it).
2. If no requirement covers it, propose a new `FR-` line for the spec. A human approves spec changes.
3. Write a failing test that reproduces it, citing the requirement ID. Confirm it fails.
4. Fix it in a small change, then rerun the tests, trace and mutation checks.
5. Ask why the checks missed it. Add a mutation to `mutations.json` that mimics the bug and confirm it is killed.
6. If a rule would have prevented it, propose a one-line, testable amendment to the constitution. Do not edit the constitution yourself; present the proposed text for human approval.
7. Say whether the change type that allowed the escape should be demoted to a lower autonomy tier.