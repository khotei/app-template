---
paths:
  - "**/*.ts"
---

# Effect: error classes

How a failure is raised and crossed: [failures.md](failures.md).

### wire-error-is-a-schema-tagged-error
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class
  name; one that never reaches the wire is a `Data.TaggedError`.
- **Purpose:** the api serves a wire error as it is, with the status its class carries
  (`application/CLAUDE.md`).

### class-per-failure-a-caller-settles
- **Subject:** the failures of a client call.
- **Requirement:** failures a caller settles differently get a class each, raised after the
  client call's retries; failures it does not tell apart, one.
- **Purpose:** a class exists for a branch some caller takes.

### one-name-per-failure
- **Subject:** the names of a failure and of a value.
- **Requirement:** one name each: never an error that only wraps another, a table from error tags
  to a second list or a schema alias; a field nobody reads (no branch, no operator) is not
  written.
- **Purpose:** a second name for one thing is a second place to keep in step.

### failed-record-keeps-its-text
- **Subject:** a failed record.
- **Requirement:** it keeps the full text of what ended it, for operators, and every wire shape
  omits it.
- **Purpose:** an operator reads the cause on the record, and no client sees it
  ([decision](../../../docs/knowledge/decisions.md#a-failed-run-keeps-its-text)).
