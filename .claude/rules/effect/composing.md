---
paths:
  - "**/*.ts"
---

# Effect: composing steps

Signatures and control flow: [style.md](style.md). Callbacks and composable functions:
[callbacks.md](callbacks.md).

## Composition

### logic-in-a-generator-plumbing-piped
- **Subject:** business logic and the plumbing around a step.
- **Requirement:** business logic (later steps read several earlier values) is `Effect.gen` or
  `Effect.fn`, never `Effect.Do`; a one-step transformation is a combinator. Plumbing (encoding,
  error mapping, logging, retries, transactions, tracing) is piped onto the step it serves, or
  passed as `Effect.fn`'s pipeables
  ([functions.md](functions.md#whole-result-is-an-effect-fn-argument)), never a function taking
  the step (`withRetry(step)`) nor a branch that dies (`if (…) return yield* Effect.die(…)`).
- **Purpose:** the logic reads as its steps, and what serves one step sits on that step.

### step-used-once-stays-in-its-flow
- **Subject:** a step and where it is written.
- **Requirement:** used once, it stays in its flow: statements in a generator, or a named
  function expression in the `pipe` or combinator that orders the steps, when its name says what
  a lambda would not (`pipe(rows, function dropStale(rows) { … })`); so do a transaction's
  writes, piped on its `run`. Used twice: a declaration or an arrow constant, as is a tail's
  recovery.
- **Purpose:** the flow reads whole.

### service-read-with-yield
- **Subject:** how a service is read.
- **Requirement:** with `yield*`, in a generator, never by `use`, `useSync` or a combinator over
  it; `make lint` refuses the two and `Effect.flatMap`, `map`, `andThen` and `tap`, data-first or
  piped, on a capitalised name. A function that opens on a service is a generator.
- **Purpose:** the dependency shows where it is read
  (`repos/effect/migration/services.md`: prefer `yield*` over `use`).

### subject-is-never-another-call
- **Subject:** the subject of a call, and the two forms of a pipe.
- **Requirement:** a call never takes another call's result as its subject; `make lint` refuses
  it for the effect combinators it lists. A value with `.pipe` goes through it, plain data
  through `pipe(value, …)`, never both in one chain.
- **Purpose:** the steps read in the order they run, not inside out.
