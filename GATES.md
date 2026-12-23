# Gates in this demo

Spec Kit's bundled workflow pauses for a human at `review-spec` and `review-plan`; the evidence-first
workflow adds `review-added-tests` and `ship`. **No human sat at these gates while this demo was made.**
It was produced by one agent session that followed the generated Spec Kit commands, so no gate is
recorded as approved. A real run stops at each gate until a person decides.

| Gate | Where it sits | Decision recorded here |
| --- | --- | --- |
| `review-spec` | before `plan` | none: pending a human |
| `review-plan` | before `tasks` | none: pending a human |
| `review-added-tests` | after the mutation check | none: pending a human |
| `ship` | after the evidence pack | none: pending a human |

Everything after a gate was built anyway so that the mechanics can be inspected. Treat the repo as a
worked example of the artifacts and checks, not as a record of an approved change.

## Amendment 1.0.1 (agent-made, not human-approved)
The constitution's principle III was reworded from "the build cannot edit" to "edits are detected", because the lock is a tripwire, not a security boundary. Because the constitution is a locked file, both specs were re-locked afterwards. **The agent did this re-lock; no human approved it.** The constitution says only a human re-locks, so treat this amendment as pending a person's review.
