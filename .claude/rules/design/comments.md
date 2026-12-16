---
paths:
  - "**/*.ts"
  - "Makefile"
  - "**/package.json"
---

# What stays as a comment

The sentence a doc holds is that of question 6 of [name-and-body.md](name-and-body.md).

### comment-says-why
- **Subject:** a comment or a doc in code.
- **Requirement:** none by default. The sentence of 6 stays as a TSDoc `/** … */` only when a
  caller cannot get it from the name, the types or a rule; an optional second paragraph says why.
  A comment says why, never what: a decision and its rejected alternative, a gotcha or a coupling
  surprising from a distance, an invariant the type cannot express (once, on the port or the
  repository), a usage constraint. Its form: a TSDoc `/** … */` on a declaration, a `/* … */`
  block for one of several lines in a body, `//` for one line, a pragma and a `WORKAROUND(`.
- **Applicability:** a test-support export's TSDoc names its role (a Mock, a Fake, a fixture, a
  util) and what it stands in for, which a test's writer cannot get from its name.
- **Purpose:** a stale comment is acted on with full confidence.

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a message twice, so this write must stay idempotent
```

### what-a-comment-never-holds
- **Subject:** what a comment never holds.
- **Requirement:** never step markers, a doc that repeats the name, a `@param` that restates a
  type, `@since`, `@category`, layering or a ticket id (the commit's `Refs:`). A change that
  makes a comment wrong shows it restated code: delete it.
- **Applicability:** `biome-ignore`, `@ts-expect-error` and pragmas are code: keep.
- **Purpose:** each repeats what the code, the types or the commit already say, and goes stale
  with them.

### workaround-is-labelled
- **Subject:** a comment on code that works around a defect or a limit of a tool (not a choice of
  ours), in code, the `Makefile` or a script.
- **Requirement:** it opens with `WORKAROUND(<owner>/<repo>#<number>):`, the upstream issue or
  pull request (several, comma-separated, when it waits on each), or `WORKAROUND(no issue):`, and
  says what it works around and when it can go; an
  upstream reference there is no ticket id. `git grep -n "WORKAROUND("` lists them all.
- **Purpose:** each workaround is found by one search and removed at the release that fixes it.
