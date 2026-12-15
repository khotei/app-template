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
  ([functions.md](functions.md#whole-result-is-an-effect-fn-argument)), never called around the
  step (`withRetry(step)`) nor a branch that dies (`if (…) return yield* Effect.die(…)`); a part
  that takes the step as its subject is piped onto it
  ([policy-is-parts-and-a-preset](#policy-is-parts-and-a-preset)).
- **Purpose:** the logic reads as its steps, and what serves one step sits on that step.

### step-used-once-stays-in-its-flow
- **Subject:** a step and where it is written.
- **Requirement:** used once, it stays in its flow: statements in a generator, or a named
  function expression in the `pipe` or combinator that orders the steps, when its name says what
  a lambda would not (`pipe(rows, function dropStale(rows) { … })`); so do a transaction's
  writes, piped on its `run`, but a write its aggregate's `Aggregate<Root>Service` owns, a method
  there however few its callers
  ([layering.md](../design/layering.md#aggregate-service-writes-its-models)). Used twice: a
  declaration or an arrow constant, as is a tail's recovery.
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

### policy-is-parts-and-a-preset
- **Subject:** plumbing that call sites of one client or flow need in different sets: a retry, an
  error mapping, a check of the result, a value provided to the calls under it.
- **Requirement:** each part is a pipeable of its own, a static of the client's group taking the
  step as its subject, its return stated, one purpose each; the default set is a preset, a static
  that pipes the parts in their one valid order. A site takes the preset, or lists the parts it
  needs in its `pipe` or as `Effect.fn`'s arguments, its own steps between them where it needs
  one; it never adds a part to the preset, whose result is past what a part takes. The types
  order the parts: each takes the error or value the one before leaves, so a wrong order fails
  `tsc`. A list two sites share becomes a second preset beside the default; a part takes options
  only when a second site needs another value.
- **Applicability:** one site: the combinators in place, no parts.
- **Purpose:** a site changes its behaviour by the list it writes, never by a flag or an option on
  a shared function, and a part changes in one place for every site that lists it.

```ts
class PaymentCall {
  static readonly retry = <A, R>(self: Effect.Effect<A, GatewayError, R>): Effect.Effect<A, GatewayError, R> => …
  static readonly failAsPaymentError = <A, R>(self: Effect.Effect<A, GatewayError, R>): Effect.Effect<A, PaymentError, R> => …
  static readonly ensureSettled = <A extends Receipt, E, R>(self: Effect.Effect<A, E, R>): Effect.Effect<A, E | PaymentError, R> => …
  /** The default policy, its parts in their one valid order. */
  static readonly send = <A extends Receipt, R>(self: Effect.Effect<A, GatewayError, R>): Effect.Effect<A, PaymentError, R> =>
    self.pipe(PaymentCall.retry, PaymentCall.failAsPaymentError, PaymentCall.ensureSettled)
}
const charge = Effect.fn('Payments.charge')((order: Order) => gateway.charge(order), PaymentCall.send)
const probe = Effect.fn('Payments.probe')((order: Order) => gateway.charge(order), PaymentCall.failAsPaymentError)
```
