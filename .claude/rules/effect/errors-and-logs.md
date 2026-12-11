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
- **Applicability:** a catch that ends the flow logs its outcome there, one case per outcome
  (`Effect.catchTags({ <Model><Problem>Error: (error) => Effect.logInfo('…', Cause.fail(error)) })`,
  `Effect.ignore({ log: 'Warn', message })`), so each outcome's level sits beside its case.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place.

### log-names-the-work-and-its-outcome
- **Subject:** the text of a log line about a failure.
- **Requirement:** the work and its outcome alone (`'shipment skipped'`, `'shipment failed'`),
  the error passed as the line's `Cause` (`Effect.logInfo('shipment skipped', Cause.fail(error))`);
  what went wrong is the error's message, and why the outcome is right a comment beside the case.
- **Purpose:** the level and the text tell the outcome, and the error is described once, on its
  class ([error-classes.md](error-classes.md#error-an-operator-reads-has-a-message)).

### failures-in-one-tail
- **Subject:** where a flow handles its failures.
- **Requirement:** each failure is handled once, in a tail (`onError`, `catch*`) at the end of
  the smallest flow that knows what it means for the outcome, beside the logic it ends; never
  mid-flow. A service fails its own record and passes the error on; what a request or a delivery
  makes of it (a status, a skip, a log level) is its entry's tail.
- **Purpose:** a flow's main path reads as if nothing fails, with no branch around a failure.

### nothing-changed-compares-with-equal
- **Subject:** a "nothing changed" check before a write or a snapshot.
- **Requirement:** it compares models with `Equal.equals`, and errors as tests do
  ([tooling.md › Tests](../../../docs/knowledge/tooling.md#tests)).
- **Purpose:** a model is equal by its fields, which `===` does not see.
