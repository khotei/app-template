---
paths:
  - "**/*.ts"
---

# Effect: failures

The classes a failure is made of: [error-classes.md](error-classes.md). Where a flow handles
them: [errors-and-logs.md](errors-and-logs.md).

## Failures

### refused-operation-is-a-typed-failure
- **Subject:** a refused operation.
- **Requirement:** a typed failure: never a `throw` nor an `Option.none`.
- **Purpose:** a `throw` is a defect that reads as an infrastructure failure, and an
  `Option.none` holds no detail for the caller or the log.

```diff
- readonly find: (id: OrderId) => Effect.Effect<Order | null>  // absent as null, no reason
+ readonly getOne: (where: OrderWhere) => Effect.Effect<Order, OrderNotFoundError>
```

### failure-raised-with-return
- **Subject:** a failure raised in a generator.
- **Requirement:** `return yield* new <Model><Problem>Error(…)`, always behind `return`.
- **Purpose:** TypeScript then knows the function does not continue past it
  (`repos/effect/LLMS.md › Using Effect.gen`: "Always return when raising an error").

### not-found-is-a-value-below-its-reader
- **Subject:** not-found from a repository or a port.
- **Requirement:** a value (`Option`, an id left out); its reader turns it into the
  `*NotFoundError` that carries the key of its read alone, one error whichever key the read
  takes.
- **Purpose:** the database answers what it holds, and the unit that owns the records says what an
  absence means.

### failure-and-option-cross-once
- **Subject:** a value that passes between a failure and an `Option`.
- **Requirement:** they cross once: an absent value that fails is
  `Effect.fromOption(found, () => new <Model>NotFoundError(…))`, never an `Option.match` whose
  arms are `Effect.fail` and `Effect.succeed` alone; a failure is recovered in its flow's tail
  ([errors-and-logs.md](errors-and-logs.md#failures-in-one-tail)), never turned into an
  `Option` its own flow then branches on.
- **Purpose:** the main path reads one way, with no branch that converts a failure back.

### client-failure-no-caller-settles-is-a-defect
- **Subject:** a client's failure, or a stored value that no longer decodes.
- **Requirement:** a defect where it is read when no caller settles it (a database's error, a row
  that no longer decodes); one some caller settles (fails a record, answers a status) is the
  client's typed error, a class per settlement
  ([error-classes.md](error-classes.md#class-per-failure-a-caller-settles)).
- **Purpose:** only a failure some branch reads is typed, and a settled one is never a defect the
  queue delivers again.

### cause-by-its-predicates
- **Subject:** a `Cause`.
- **Requirement:** inspect it by its predicates, never by walking it.
- **Purpose:** the predicates are the form Effect 4 keeps (`repos/effect/migration/cause.md`).
