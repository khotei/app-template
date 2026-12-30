---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Effect: a callback as a lambda, a pipeable function

### callback-is-a-lambda
- **Subject:** a function passed to a combinator, which the combinator calls on each value or
  outcome it handles (a map, a catch's handler, a predicate, an update of a reference).
- **Requirement:** it is written at the call: a lambda (`Effect.flatMap((row) => decode(row))`),
  or a named function expression whose name says what a lambda would not. It is never a function
  passed by the name it is declared under elsewhere, a partial call of a function that takes its
  subject last (`Arr.take(2)`, `Arr.append(line)`), nor a function another combinator builds from
  functions (`flow(…)`, `Predicate.not(isEmpty)`); a lambda calls it instead
  (`(rows) => Arr.take(rows, 2)`). Above all, it is never a function whose optional or rest
  parameter sits where the combinator passes an argument beyond the value (an index, the whole
  list): `Arr.map(texts, parseInt)` hands each index to the radix.
- **Applicability:** Effect 4's combinators, and any other combinator.
  - A function named as a whole step of a pipe, the library's or the codebase's
    (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`, `pipe(lines, OrderTotal.build)`),
    is the pipe's own call, and so is a partial call that is a whole step
    (`pipe(price, roundTo(cents))`).
  - An effect handed to a combinator (`Effect.andThen(next)`) is no function.
  - A predicate made of two is a lambda that joins their calls with `&&` or `||`:
    `Arr.filter(orders, Predicate.and(isPaid, isOpen))` →
    `Arr.filter(orders, (order) => isPaid(order) && isOpen(order))`.
  - An implementation handed over as an operation of a service's shape, or to a builder that
    installs it as a method, is no callback.
  - An `Order` or an `Equivalence` handed to a sort or a comparison, and a `Struct.lambda` handed
    to `Struct.map`, are values of the library's modules and are passed as they are: a plain
    lambda does not meet the type `Struct.map` takes.
  - A partial call is one whose result only holds its arguments until the subject comes. A
    function another call returns after work of its own (a decoder made, a context merged, as a
    consumer is built over a context) is none: it is passed as the call returns it, since a
    lambda around the building call would build it again for each value.
- **Purpose:** a function passed by its name takes every argument the combinator passes, which an
  optional or rest parameter reads unseen (`['1', '2'].map(parseInt)` gives `[1, NaN]`), and an
  overloaded or generic one can lose its type parameters; a lambda names at the call what it passes.
- **Tier:** strict: never a function whose optional or rest parameter sits where the combinator
  passes an extra argument (a silent wrong value); form: every other callback passed by its name,
  as a partial call or built by a combinator.

### pipeable-function-takes-its-subject-last
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** its options come first and curried, its subject last and alone, so the partial
  call is itself the step (`pipe(price, roundTo(cents))`); `dual` only where both call forms are
  used.
- **Applicability:** Effect 4's `pipe`, only where the partial call reads as a whole step. A
  function a flow calls with its record (`ship(order, carrier)`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.
- **Tier:** form
