---
paths:
  - "**/*.ts"
---

# Effect: errors and logs

What a failure is: [failures.md](failures.md).

## Errors and logs

### one-purpose-per-combinator
- **Subject:** logging, recovery and annotation in a flow.
- **Requirement:** one purpose per combinator: log in `Effect.tapCauseIf` / `Effect.tapError`,
  passing the `Cause` (`Effect.logError('…', cause)`); recover in `catch*`; annotate in
  `Effect.annotateLogs`, the flow's ids once at its end.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place.

### failures-in-one-tail
- **Subject:** where a flow handles its failures.
- **Requirement:** each failure is handled once, in a tail (`onError`, `catch*`) at the end of
  the smallest flow that owns it, the step whose failure it is, beside the logic it ends; never
  mid-flow.
- **Purpose:** a flow's main path reads as if nothing fails, with no branch around a failure.

### nothing-changed-compares-with-equal
- **Subject:** a "nothing changed" check before a write or a snapshot.
- **Requirement:** it compares models with `Equal.equals`, and errors as tests do
  ([tooling.md › Tests](../../../docs/knowledge/tooling.md#tests)).
- **Purpose:** a model is equal by its fields, which `===` does not see.
