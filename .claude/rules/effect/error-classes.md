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
- **Applicability:** a module's error and each of its reasons is a `Schema.TaggedError` whether
  or not it reaches the wire, as `Schema.Union` takes schemas.
- **Purpose:** the api serves a wire error as it is, with the status its class carries
  (`application/CLAUDE.md`).

### class-per-failure-a-caller-settles
- **Subject:** the failures of a client call.
- **Requirement:** failures a caller settles differently get a class each, raised after the
  client call's retries; failures it does not tell apart, one.
- **Purpose:** a class exists for a branch some caller takes.

### module-error-with-reasons
- **Subject:** a new error of a module.
- **Requirement:** it is a reason of the module's one error: `<Module>Error` is a
  `Schema.TaggedError` whose `reason` field is the `Schema.Union` of the module's reason classes,
  each a `Schema.TaggedError` of its own. A new failure adds its class to the union and is raised
  as `new <Module>Error({ reason: new <Reason>(…) })`. A caller settles one reason with
  `Effect.catchReason`, several with `Effect.catchReasons`; a handler that serves the reasons
  moves them into the error channel with `Effect.unwrapReason`.
- **Applicability:** an error written from now on; a class that exists keeps its form.
- **Purpose:** a service's error type names one class per module, not one per failure, while an
  endpoint lists the reasons it serves: `UserErrors.ts` in
  `repos/effect/ai-docs/src/51_http-server/fixtures/domain/` and `20_reason-errors.ts` in
  `repos/effect/ai-docs/src/01_effect/04_errors/`.

```ts
export class OrderError extends Schema.TaggedError<OrderError>()('OrderError', {
  reason: Schema.Union([OrderNotFoundError, OrderShippedError]),
}) {}
// in a generator: return yield* new OrderError({ reason: new OrderShippedError({ id }) })
```

### one-name-per-failure
- **Subject:** the names of a failure and of a value.
- **Requirement:** one name each: never an error that only wraps another, a module's error over
  its reasons aside; never a table from error tags to a second list or a schema alias; a field
  nobody reads (no branch, no operator) is not written.
- **Purpose:** a second name for one thing is a second place to keep in step.

### failed-record-keeps-its-text
- **Subject:** a failed record.
- **Requirement:** it keeps the full text of what ended it, for operators, and every wire shape
  omits it.
- **Purpose:** an operator reads the cause on the record, and no client sees it
  ([decision](../../../docs/knowledge/decisions.md#a-failed-run-keeps-its-text)).
