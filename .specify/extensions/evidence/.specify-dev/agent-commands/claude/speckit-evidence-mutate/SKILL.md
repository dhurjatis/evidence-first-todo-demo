---
name: speckit-evidence-mutate
description: Break the code on purpose and see whether the tests notice; close real gaps, name equivalent mutants
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: Sudheer Dhurjati
  source: evidence:commands/mutate.md
  version: 0.1.0
user-invocable: true
disable-model-invocation: false
---

# Mutation check

Passing tests only show that the tests agree with the code. A mutation check shows whether they would disagree with a bug.

## User Input

```text
$ARGUMENTS
```

## Steps

1. For the source file under test, write 10 to 20 plausible bugs in `mutations.json`: `{ "name", "from", "to" }`, where `from` is exact text in the source. Think: off-by-one limits, inverted conditions, skipped validation, shared-state mutation, id reuse, swallowed errors, wrong default.
2. Run:

   ```bash
   node .specify/extensions/evidence/scripts/evidence.js mutate --src <file> --tests <test file> --mutations mutations.json
   ```

3. For each **survivor** decide, and say which:
   - **Real gap**: add a test (cite the requirement ID) that kills it. Add the test *as a new locked-file change approved by a human*, because tests are protected.
   - **Equivalent mutant**: the change cannot alter observable behaviour. Pass its name with `--allow` and write one sentence of reasoning in the evidence pack.
4. Rerun until every survivor is explained.
5. Ask a human to approve the added tests and `mutations.json`, then re-lock (see `/speckit-evidence-lock`, second lock).

## Rules

- Never weaken a mutation to make it die and never delete one that survives.
- Report honest counts: injected, killed, equivalent, survived.
- The tool uses plain text replacement on one file. For a large codebase use a mature mutation tool and record its report instead.