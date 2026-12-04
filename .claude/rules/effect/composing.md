---
paths:
  - "**/*.ts"
---

# Effect: composing steps

Signatures and control flow: [style.md](style.md).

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

### point-free-when-each-step-feeds-the-next
- **Subject:** a function whose every step feeds only the next.
- **Requirement:** point-free (`flow(…)`, or an arrow whose body is one `.pipe`), never at the
  cost of a cast, an annotation or a lost `E` or `R`.
- **Purpose:** a parameter named only to be passed on adds a name and no meaning.

### composable-function-takes-its-subject-last
- **Subject:** the argument order of a composable function.
- **Requirement:** its subject last and alone, options first and curried
  (`pipe(message, SchemaCodec.encode(codec))`), when its partial call reads as a whole step
  (`Effect.tap(Arr.match({ … }))`); a move stays plain, its record first
  (`OrderMove.ship(order, carrier)`); a lambda only adds an argument or a name; `dual` only for
  both ways.
- **Purpose:** the partial call is itself the step a pipe takes.

### one-frame-takes-the-step
- **Subject:** helpers that differ only by a step inside one frame (a predicate, a mapper).
- **Requirement:** one function taking that step, each caller passing its own in place, never a
  named alias per variant.
- **Purpose:** the frame is written once, and a new variant adds no name.

```ts
// don't: a copy of the frame per field
const sumTotal = (xs: ReadonlyArray<Order>) => pipe(xs, Arr.map((o) => o.total), Num.sumAll)
const sumRefunded = (xs: ReadonlyArray<Order>) => pipe(xs, Arr.map((o) => o.refunded), Num.sumAll)
// do: one frame, the step passed where it is used
const sumBy = <A>(amount: (a: A) => number) => (xs: ReadonlyArray<A>) =>
  pipe(xs, Arr.map(amount), Num.sumAll)
pipe(orders, sumBy((order) => order.refunded))
```
