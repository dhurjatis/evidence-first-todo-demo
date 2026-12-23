# Independent verification: not run

`/speckit-evidence-verify` is meant to run in a fresh session, preferably on a different model than the builder (the workflow's `verifier_model` input). In this demo the same agent session wrote the spec, the tests, the checks and the code, and no second model was used.

That means the review that *would* sit here is missing, and the mutation check plus the lock are the only independent-ish evidence. A reader should treat this change as **unverified by a second party**.
