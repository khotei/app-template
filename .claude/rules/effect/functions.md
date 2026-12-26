---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Effect: the function form, the generator form, a callback as a lambda

### effect-function-form
- **Subject:** a function that returns an effect and is called by its name.
- **Requirement:**
  - It is `Effect.fn('<Holder>.<name>')`, which opens a tracing span, when it is a service's
    method other than a wrap's own implementation of an operation, a handler's operation for one
    route or one message, a step that writes a status move, the step a wrap adds, or a step a
    process or a deployment runs once from start to end (applying migrations, declaring a
    stack's resources). Every other is `Effect.fnUntraced`, among them a helper (a function that
    computes, reads or selects a value for the function that calls it), a loop that runs for its
    process's life (a consumer's poll), a construction (a service's `make`, a handler group's
    builder), a wrap's own implementation of an operation, and a test's helper.
  - `<Holder>` is the class or constant that holds the function, left out where none does;
    `<name>` is the operation as its callers call it. The variable that holds the function takes
    the same name, except a reserved word (`const remove = Effect.fn('OrderRepository.delete')`)
    and an implementation a builder installs, or an overloaded function calls, under the
    operation's name, named for its own act (`recordCharge = Effect.fn('PaymentGateway.charge')`).
  - A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it.
  - Its body is a generator or, in `Effect.fn` alone, a lambda over the one call it starts from;
    it never only wraps and returns `Effect.gen`, outside the one-call item below.
  - What serves its whole result is passed as `Effect.fn`'s further arguments, never as `.pipe`
    on it or around its body; after such a lambda, so is each later step that takes only the
    result before it and the function's arguments (a decode, an absence turned into a not-found
    failure, a response's body read and parsed), in the order they run.
- **Applicability:** Effect 4. Inline effect code that no caller calls by name is `Effect.gen`.
  - An operation whose body only builds its answer from its arguments, a success or a failure
    (`Effect.succeed`, `Effect.fail`, `Effect.fromOption`, a pure check, piped in turn whichever
    argument a step reads) or a die for an operation it never serves, and runs nothing else (no
    read, no write, no call of a service, a reference or a client) is a plain function, no span.
  - A helper, a test's helper or a construction whose body is one call, alone or piped through
    what it provides (an `Effect.gen` only so piped), or one pipe whose every step feeds only the
    next, is a plain function returning it: `function* () { return yield* f() }` → `() => f()`;
    exported and taking no argument, it is that effect itself.
  - A service's operation that takes no argument is no function: it is the effect itself, its
    span the last step of its pipe where a method would open one:
    `Effect.gen(function* () { … }).pipe(Effect.withSpan('PriceSync.refresh'))`.
  - A middleware's operation, which hands on the effect it wraps with a value provided, adds no
    span: the wrapped handler's span shows the call.
  - A combinator, a function whose subject is an effect and whose body pipes that effect through
    further steps (`(self) => self.pipe(Effect.retry(policy))`), is a step of a pipe, as the
    library's own combinators are, and stays a plain function.
  - An operation whose member is a function, written inline in the object a test hands to
    `Layer.mock` (`Layer.mock(OrderRepository, { getOne: (where) => … })`), stays a lambda, as the
    library's own example of `Layer.mock` writes it; a double built as a whole implementation,
    which returns its service's shape from a construction, follows this rule as any service does.
  - A function that returns a function, a class, a `Layer` or a stream is outside this rule, even
    where what it returns runs as an effect once yielded. An arrow whose body is `Effect.gen` is
    inside it, a piped one as the one-call item above says.
- **Purpose:** one form reads alike everywhere. A trace shows once each operation a caller
  invokes, each written status move and each step a process or a deployment runs: a check's
  failure and a helper's work show on the span of the function that runs them, a wrap's own
  operation calls an inner method that opens its own span, and a loop for a process's life would
  hold one span open that long while each piece of work it runs opens its own. The span's name
  finds the operation its caller called, and the stated type sits on the generator, the form the
  library's own guide shows (`function* (n: number): Effect.fn.Return<string, SomeError>`).
- **Tier:** form

### effect-generator-form
- **Subject:** Effect code whose later steps read several earlier values, or that takes a
  service from the context (`yield* OrderRepository`).
- **Requirement:** it is a generator (`Effect.gen`, or the body of `Effect.fn`), never `Effect.Do`.
  Each step is a `yield*`. A service is read by `yield*` at the top of the generator that uses it,
  before any other statement, an early return included, never by `use`, `useSync` or a combinator
  over the service. A failure is raised as `return yield* new OrderShippedError({ id })`.
- **Applicability:** Effect 4. A function whose every step feeds only the next, and that takes no
  service from the context, is one `pipe` of those steps instead (in an `Effect.fn`, its further
  arguments), unless the pipe costs a cast, an annotation, or a lost error or requirement type, or,
  outside a body that only builds its answer, a step reads an argument beside the step before it.
  Calling a method of a service its construction already took is no such read. A service handed on
  whole, nothing done to it, is its key itself: `Layer.effect(BackupGateway, PaymentGateway)`.
- **Purpose:** the flow reads top to bottom, TypeScript knows the body stops at a raised failure,
  and a dependency shows where it is read.
- **Tier:** form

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
