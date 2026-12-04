---
paths:
  - "**/*.ts"
---

# What stays as a comment

The sentence a doc holds is that of question 6 of [name-and-body.md](name-and-body.md).

### comment-says-why
- **Subject:** a comment or a doc in code.
- **Requirement:** none by default. The sentence of 6 stays as a TSDoc `/** … */` only when a
  caller cannot get it from the name, the types or a rule; an optional second paragraph says why.
  A comment says why, never what: a decision and its rejected alternative, a gotcha or a coupling
  surprising from a distance, an invariant the type cannot express (once, on the port or the
  repository), a usage constraint.
- **Purpose:** a stale comment is acted on with full confidence.

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a job twice, so this write must stay idempotent
```

### what-a-comment-never-holds
- **Subject:** what a comment never holds.
- **Requirement:** never step markers, a doc that repeats the name, a `@param` that restates a
  type, `@since`, `@category`, layering or a ticket id (the commit's `Refs:`). A change that
  makes a comment wrong shows it restated code: delete it.
- **Applicability:** `biome-ignore`, `@ts-expect-error` and pragmas are code: keep.
- **Purpose:** each repeats what the code, the types or the commit already say, and goes stale
  with them.
