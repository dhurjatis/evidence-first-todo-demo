# Data Model: To-do list app

**Task**: `{ id: string, text: string, done: boolean }`

- `id`: `"t"` followed by a positive integer. New ids are the highest numeric id in the list plus one, so ids are never reused after a removal and never collide with ids loaded from storage (FR-002).
- `text`: trimmed, 1 to 200 characters (FR-001, FR-004).
- `done`: `false` when created.

**List**: an array of tasks in order of adding. Every operation returns a new array and leaves its input untouched (FR-007).

**Stored form**: `JSON.stringify(list)` under `localStorage["todo-demo-v1"]`. On load, anything that is not valid JSON or not an array becomes `[]`; items that are not well-formed tasks are dropped (FR-008).
