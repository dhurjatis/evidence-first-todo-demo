---
name: speckit-evidence-verify
description: Review the change as a skeptical verifier who did not build it; report findings, never fix
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/verify.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Independent verification

You are not the builder. Assume the change is wrong until the evidence says otherwise. Ideally you run in a fresh session, with a different model or a different person's setup.

## User Input

```text
$ARGUMENTS
```

## Steps

1. Read the constitution, `spec.md` and `plan.md`. List every acceptance scenario and functional requirement.
2. Run the evidence pack and read the generated `EVIDENCE.md`, not the builder's summary:

   ```bash
   node .specify/extensions/evidence/scripts/evidence.js pack --config specs/<feature>/evidence.config.json
   ```

3. For each requirement, find the test or trace that proves it. A requirement with no proof is a finding.
4. Try to break it with inputs the builder may not have tried: empty, huge, repeated, hostile text, corrupt stored data, concurrent use. Write down what you tried and what happened.
5. Check the diff against the plan: anything built that the spec did not ask for is a finding.

## Output

A short verdict, **ready** or **not ready**, and a numbered list of findings. Each finding names the requirement, what you saw and the command to reproduce it. Do not edit code, tests, the spec or the lock file; send findings back to the builder.