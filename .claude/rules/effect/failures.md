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
+ readonly getOne: (where: OrderWhere) => Effect.Effect<Order, OrderError>
```

### failure-raised-with-return
- **Subject:** a failure raised in a generator.
- **Requirement:** `return yield* new <Module>Error({ reason: new <Model><Problem>Error(…) })`,
  always behind `return`.
- **Purpose:** TypeScript then knows the function does not continue past it
  (`repos/effect/LLMS.md › Using Effect.gen`: "Always return when raising an error").

### not-found-is-a-value-below-its-reader
- **Subject:** not-found from a repository or a port.
- **Requirement:** a value (`Option`, an id left out); its reader turns it into the
  `*NotFoundError` reason that carries the key of its read alone, one error whichever key the read
  takes.
- **Purpose:** the store answers what it holds, and the unit that owns the records says what an
  absence means.

### failure-and-option-cross-once
- **Subject:** a value that passes between a failure and an `Option`.
- **Requirement:** they cross once: an absent value that fails is
  `Effect.fromOption(found, () => new <Module>Error({ reason: new <Model>NotFoundError(…) }))`,
  never an `Option.match` whose arms are `Effect.fail` and `Effect.succeed` alone; a failure is
  recovered in its flow's tail ([errors-and-logs.md](errors-and-logs.md#failures-in-one-tail)),
  never turned into an `Option` its own flow then branches on.
- **Purpose:** the main path reads one way, with no branch that converts a failure back.

### client-failure-is-a-defect
- **Subject:** a client's failure, or a stored value that no longer decodes.
- **Requirement:** a defect where it is read.
- **Purpose:** no caller can settle it, so it stays out of every error type.

### cause-by-its-predicates
- **Subject:** a `Cause`.
- **Requirement:** inspect it by its predicates, never by walking it.
- **Purpose:** the predicates are the form Effect 4 keeps (`repos/effect/migration/cause.md`).
