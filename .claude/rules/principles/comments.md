---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
  - "/*.ts"
  - "/Makefile"
  - "/tsconfig.base.json"
  - ".misc/**/*.mjs"
  - "/bunfig.toml"
  - ".misc/**/*.py"
  - ".misc/**/*.sh"
  - ".husky/**"
  - ".claude/hooks/**"
  - ".github/workflows/**"
---

# Comments: why, never what

### comment-says-why
- **Subject:** any comment or doc comment in code, a build file or a script.
- **Requirement:** a comment in a body says why, never what: a decision and the alternative it
  rejected, a coupling surprising from a distance, an invariant a type cannot express, a usage
  constraint. A comment or a doc never restates the code, a name or a type, never marks steps,
  and never carries a ticket id or the change's history. Its form: a doc `/** … */` on a
  declaration or a member, a `/* … */` block for a note of several lines in a body, `//` for a
  one-line note and for a directive; a workaround's note takes the form its place and length give
  it. A comment, or a paragraph of a doc, on code that works around a defect or limit of a tool
  opens with the one fixed, searchable marker the project's instructions name, followed by the
  upstream issue or a word that none exists, then says what it works around and when it can go.
- **Applicability:** all comments and docs; the form clause, in a language whose comments take
  those forms.
  - A declaration, exported or not, or a member of a shape or a class carries a doc only where it
    has something to say that its name, its types and the rules do not (a limit, an order, what it
    leaves open, when each declared failure happens): one sentence in the domain's words that
    stands alone, then only sentences that add a why, a limit, an open case or a failure
    (`The order a customer placed last. Returns an Option.` → `… None once it is archived.`),
    and an optional second paragraph that says why. A workaround's paragraph is outside that count.
    A sentence that says in the domain's words what several declarations do together (what an
    update writes, what no wire shape holds) is no restatement.
  - A test-support export's doc names its role (a test client, a stub, a recorder, a scripted
    sequence, a fixture, a helper) and what it stands in for or builds, which a test's writer
    cannot get from its name.
  - Where a lint fix sorts the members of a type (Bun 1.5's `bun lint --fix` with
    `@typescript-eslint/sort-type-constituents`), a comment on a union or an intersection sits on
    its declaration, above it, never before or between its members:
    `type OrderStatus = 'draft' /* not sent yet */ | 'sent'` →
    `/** A draft is not sent yet. */ type OrderStatus = 'draft' | 'sent'`.
  - Linter and compiler directives are code, not comments. A comment a change makes wrong was
    restating code: it goes.
  - The upstream reference a workaround names is no ticket id and no history of the change.
- **Purpose:** a comment that restates code goes stale with it and is acted on with full
  confidence, while a "why" does not; every workaround is found by one search and removed at the
  release that fixes it. The fix that sorts a type's members leaves a comment that stood before the
  first member before another, and its suggestion deletes one between them; the lint passes after
  either.
- **Tier:** form

```diff
- // loop over the lines and add up the totals
+ // the queue may deliver a message twice, so this write must stay idempotent
+ // <marker>(owner/repo#123): the client drops the header on a redirect; remove at 4.2
```
