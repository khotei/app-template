---
paths:
  - "**/*.ts"
---

# Effect: callbacks and composable functions

How steps are composed: [composing.md](composing.md).

### callback-is-a-lambda
- **Subject:** a callback, a function a combinator takes as an argument, and a function made of
  steps.
- **Requirement:** a callback is a lambda written at the call, never a function passed by its
  name nor one built by `flow`; a function whose every step feeds only the next is an arrow whose
  body is one `.pipe` or `pipe`, never at the cost of a cast, an annotation or a lost `E` or `R`.
- **Applicability:** a combinator named as a step of a pipe is the pipe's own call, no callback
  (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`).
- **Purpose:** a function passed by its name can lose its generics where it has overloads or
  optional parameters, infers worse and leaves a poorer stack trace: the Effect team's
  [Avoid Tacit Usage](https://effect.website/docs/code-style/guidelines/#avoid-tacit-usage); the
  examples of `repos/effect/LLMS.md` pass lambdas.

```diff
- Effect.flatMap(RowCodec.decodeOne(Order))                     // a function passed by its name
+ Effect.flatMap((row) => RowCodec.decodeOne(Order)(row))
- const sumPrices = flow(Arr.map((line: Line) => line.price), Num.sumAll)  // `flow` hides `lines`
+ const sumPrices = (lines: ReadonlyArray<Line>) =>
+   pipe(lines, Arr.map((line) => line.price), Num.sumAll)
```

### composable-function-takes-its-subject-last
- **Subject:** the argument order of a composable function.
- **Requirement:** its subject last and alone, options first and curried, when its partial call
  reads as a whole step of a pipe (`pipe(message, SchemaCodec.encode(codec))`); a move stays
  plain, its record first (`OrderMove.ship(order, carrier)`); `dual` only for both ways.
- **Purpose:** the partial call is itself the step a pipe takes; as a callback it is called in a
  lambda.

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
  pipe(xs, Arr.map((x) => amount(x)), Num.sumAll)
pipe(orders, sumBy((order) => order.refunded))
```
