## Operating Constraints *(evidence-first)*

<!--
  Filled in by a human or approved by one. The agent proposes; the person decides.
  These bound how much freedom the build gets and how a bad change is undone.
-->

- **Autonomy tier**: T1 (agent opens a change; a human reviews the evidence and merges). Higher tiers need a recorded reason, per change type.
  - T0 suggest only. T1 branch plus human merge. T2 auto-merge of preclassified, reversible, low-risk change types after automated gates. T3 acts in production inside budgets, human owns the kill switch.
- **Change budget**: [max files touched, max lines changed, new dependencies allowed or not, runtime or cost limits]
- **Rollback**: [how to undo this change in one or two steps]
- **Out of scope**: [things the build must not touch or add]

## Verification Plan *(evidence-first)*

<!--
  One line per functional requirement: how will it be checked? A requirement that no command
  or observation can check is not finished; rewrite it until it can be.
-->

| Requirement | How it is verified | Checked by |
| --- | --- | --- |
| FR-001 | [test, script, browser run, or named manual check] | [test file, script, or person] |

**Not verifiable automatically** (listed so the evidence pack can say so instead of implying a check): [layout and usability, anything needing a running production system, ...]
