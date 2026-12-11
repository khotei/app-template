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

### errors-flat-and-declared
- **Subject:** a new error, and the error type of a service, a use case or a port.
- **Requirement:** each failure a caller settles is a tagged error of its own, beside its model,
  raised bare; a method's type is the union of exactly the errors its body raises. A caller
  settles one with `Effect.catchTag`, several with `Effect.catchTags`, which refuses a case for
  an error the flow cannot raise; an api handler passes the errors its endpoint lists as they
  are, and a worker's handler settles each in its tail. A wrapper whose `reason` is a
  `Schema.Union` only for kinds of one source that share fields or behaviour and that some
  caller handles as one, as Effect's `AiError` and `SqlError`, settled by `Effect.catchReason(s)`.
  The error type of a unit no caller answers (a queue message's handler, a process's main) is
  `never`: each error settled in its tail, or died on there, which reports the record; `unknown`
  or `any` in a channel fails `make typecheck`. When a probe shows a type can refuse a mistake,
  the check is made in code; a check given up, or one no type makes, is a question to the owner
  in the step's report, not only a `Decision:` line.
- **Purpose:** a signature names what its caller must settle, so a new error is a `tsc` error
  at each endpoint and queue handler that leaves it out
  ([decision](../../../docs/knowledge/decisions.md#errors-flat-and-declared)). `tsc` refuses a
  body that raises more than its `Shape`, but passes a wider `Shape` up to the first caller typed
  narrower.

```ts
readonly ship: (where: OrderWhere) => Effect.Effect<Order, OrderNotFoundError | OrderShippedError>
// a worker handler's tail, after its body:
Effect.catchTags({
  OrderNotFoundError: (error) => Effect.logInfo('shipment skipped', Cause.fail(error)),
  OrderShippedError: (error) => Effect.logWarning('shipment failed', Cause.fail(error)),
})
```

### error-an-operator-reads-has-a-message
- **Subject:** an error an operator reads: in a log, a defect or a failed record's text.
- **Requirement:** its class overrides `message` with a getter, a sentence naming its key
  (`` override get message() { return `no order ${this.id}` } ``), which the wire never encodes; a
  `Data.TaggedError` that carries only text takes it as its `message` field.
- **Purpose:** every log and record of the error says what failed and for which key, so the line
  that logs it needs no text of its own.

### one-name-per-failure
- **Subject:** the names of a failure and of a value.
- **Requirement:** one name each: never an error that only wraps another, a wrapper of kinds of one
  source aside; never a table from error tags to a second list or a schema alias; a field
  nobody reads (no branch, no operator) is not written.
- **Purpose:** a second name for one thing is a second place to keep in step.

### failed-record-keeps-its-text
- **Subject:** a failed record.
- **Requirement:** it keeps the full text of what ended it, for operators, and every wire shape
  omits it.
- **Purpose:** an operator reads the cause on the record, and no client sees it
  ([decision](../../../docs/knowledge/decisions.md#a-failed-run-keeps-its-text)).
