---
paths:
  - "**/CLAUDE.md"
  - ".claude/**"
  - "docs/knowledge/**"
---

# Maintaining `CLAUDE.md`, rules and docs

A `CLAUDE.md` or rule caches what the **code cannot say**: the *why*, and the constraints that are
not local to one file. Every line is paid for in every matching session, so a line earns its place
only by changing behaviour. How a line names code: [instruction-patterns.md](instruction-patterns.md);
the toolkit's own rules: [toolkit.md](toolkit.md).

## The test, before writing any line

1. **Would Claude get this right anyway** — from the code, the stack or the surrounding style?
   Yes → don't write it (restating a signature goes stale on the next refactor).
2. **Would a reader get this wrong, or waste real time, without it?** Yes → write it.

What passes: binding decisions plus the rejected alternative (the ones a reader would "fix"
back) · invariants types cannot express · cross-workspace coupling · non-obvious gotchas
(ordering, version quirks) · boundaries (import direction, ownership) · one pointer to the file
where a surface lives. What fails: behaviour narration (per-function descriptions, signatures,
test walkthroughs). When in doubt, cut.

## The owner

### one-author-per-fact
- **Subject:** where a fact is written.
- **Requirement:** each fact has one author, its home by the table; every other file links it by
  name and never restates it.
- **Purpose:** a restated fact goes stale in one of its copies.

| Fact | Home |
|---|---|
| Binding constraints of one layer or workspace | `<layer>/CLAUDE.md` |
| Repo-wide conventions | `.claude/rules/<domain>/*.md` |
| How the system works, for humans | `docs/knowledge/*.md` |
| Why a boundary holds, what guards it, what its reversal breaks | `docs/knowledge/decisions.md` |
| One change's intent, steps and decisions | its `lab.md` in `docs/tickets/`, or a micro's first commit |
| What changed and why | `git log` |

### only-the-binding-constraint
- **Subject:** what a `CLAUDE.md` or rule states.
- **Requirement:** only the *currently binding* constraint, with a link to its decision: no
  dates, superseded chains, ticket numbers or tombstones.
- **Purpose:** its history lives in commit `Decision:` paragraphs and the lab's Knowledge.

## The shape of a requirement

### requirement-is-a-traits-block
- **Subject:** a flat requirement of a rule.
- **Requirement:** a block as this one is: `### <kebab-name>`, then `- **Subject:**` what it
  applies to, `- **Requirement:**` what must be true, `- **Applicability:**` when, and the
  exceptions, left out when there is none, `- **Purpose:**` why; its example follows the block.
  Everything that binds is in Requirement or Applicability. A rule that passes its limit as
  blocks splits into files of its folder, each with its own `paths:`.
- **Applicability:** an ordered list of questions, where the first yes decides, stays a list; a
  lookup stays a table.
- **Purpose:** a reader finds what binds, when and why at the same place of every rule; the
  shape is a [traits.sh](https://traits.sh/) trait's, kept inside the rule file, which Claude
  Code loads by its `paths:`.

## The limits and the checks

### size-limits
- **Subject:** the length of a `CLAUDE.md` and of a rule.
- **Requirement:** a `CLAUDE.md` 40 lines, a rule 80, checked by `make doc-lint`.
  Over a limit, cut; never append.
- **Purpose:** a file is paid for in every session it matches, and files grow by appending
  ([why](../../../docs/knowledge/decisions.md#instructions-within-size-limits)).
