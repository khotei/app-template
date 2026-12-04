---
paths:
  - "**/CLAUDE.md"
  - ".claude/**"
  - "docs/knowledge/**"
---

# Instruction files: the pattern, not the instance

What earns a line and who owns a fact: [claude-md.md](claude-md.md).

### pattern-not-instance
- **Subject:** how a line names code.
- **Requirement:** the pattern, not the instance: placeholders (`<Name>Repository`,
  `<verb>-<object>`) and a short neutral snippet in a fence (an `Order`, not a model of this app).
- **Applicability:** a live name only for a stable anchor: a workspace, a `make` target, a
  library API, the template's own infrastructure (the transaction, the event queue, the test
  harnesses).
- **Purpose:** a refactor leaves the line true
  ([decision](../../../docs/knowledge/decisions.md#instructions-name-patterns)).

### link-the-owner
- **Subject:** a fact about to be stated.
- **Requirement:** grep for it first: when another file owns it, link there. Never list what `ls`
  or `grep` reproduces. If a rename forces a doc edit, delete the line, don't update it.
- **Purpose:** a line a rename breaks held *what*, not *why*, and the code already says what.

### one-example-per-ambiguous-line
- **Subject:** a line a reader could apply two ways.
- **Requirement:** it carries one example in that neutral domain: inline `wrong → right`, or a
  fenced `diff` whose `-` line ends in `// why` and whose `+` line passes; its API is checked
  like code.
- **Applicability:** none where a check prints the fix.
- **Purpose:** the example shows which of the two readings is meant.
