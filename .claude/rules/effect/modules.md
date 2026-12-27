---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Effect: the module for a shape, a pipeable function, plain values

### effect-module-for-the-shape
- **Subject:** code over a value, or for a purpose, that an Effect module names. An Effect module
  is a namespace the `effect` library exports (`Array`, `Option`, `Struct`).
- **Requirement:** it calls that Effect module's function, never a hand-written equivalent:
  - **over a value:** its type's Effect module (`Array as Arr`, `String as Str`, `Number as Num`,
    `Struct`, `Record`, `Option`, `DateTime`, `UndefinedOr`), and in place of a global function of
    the language that does the same work, the module's (`Num.min`, not `Math.min`; `Struct.keys`,
    not `Object.keys`; `Record.toEntries`, not `Object.entries`); an `Option` read by its
    combinators; an append `Arr.append`; filter then map `Arr.filterMap`;
    `flatMap(Option.toArray)` as `Arr.getSomes`; a nested update `Optic` or `Struct`, never a
    spread that rebuilds the nested object; named fields copied by `Struct.pick`;
  - **for a purpose:** a check of a value's type or property that the `Predicate` module names
    (`Predicate.isString`, `Predicate.hasProperty`) by its function; a predicate of one value made
    of two predicates of that value `Predicate.and` or `Predicate.or`, never `&&` or `||` between
    their calls; a check that narrows or maps `Filter`;
    a total choice of behaviour over a closed set: over a `_tag` union, a `Data.taggedEnum`
    included, `Match.valueTags`; over another discriminator the union's own `match` that
    `Schema.toTaggedUnion` adds, else `Match.discriminatorsExhaustive`; over a literal, or a
    union with no discriminator, `Match.value` with a `Match.when` per case and
    `Match.exhaustive`; over an `Option` or a `Result` `Option.match`, `Result.match`
    (`Match.orElse`, `Match.orElseAbsurd`, `Match.option`, `Match.result`, a union's
    `matchOrElse`, a `Match.not` arm and the `orElse` argument of `Effect.catchTag`, `catchTags`,
    `catchReason` and `catchReasons` are the library's default arms); a choice of three arms
    or more over conditions `Match`; a setting read only while its toggle is on: the one reader the
    project's instructions name, else `Config.flatMap` over the toggle with `Boolean.match` in it,
    never a union of the two shapes; sorting and extremes `Order`; sameness `Equivalence`, a value
    with a schema by `Schema.toEquivalence(…)`, never `===` on records; merging two values of one
    type by a rule of how they combine `Combiner`, folding many `Reducer`, never an accumulator
    loop or `reduce`; success or failure as data `Result`, `Result.liftPredicate` where a predicate
    decides it; a value a predicate keeps or drops `Option.liftPredicate`; text for a log
    `Formatter`, never `JSON.stringify`; composing `Function`;
  - **types:** a utility type from `Types`, then from the utility-type library the project's
    instructions name; an intersection of object types, and a named type alias whose own
    expression is a `Pick`, an `Omit` or a `Partial`, wrapped in `Types.Simplify`;
  - **effect operations:** an effect per element of a list `Effect.forEach` (`Effect.validate` where
    each runs though one fails, `Effect.partition` where the failures are part of the answer), with
    `{ discard: true }` where its results are not read, never `Effect.all` over the list mapped to
    effects; a refusal of the domain on a piped effect's result `Effect.tap` into the check, or
    `Effect.flatMap` where it answers a value, and a check of open data (an outside answer, a row
    count) `Effect.filterOrFail` over a named predicate
    (`(page) => Arr.isReadonlyArrayNonEmpty(page.items)`); an absence that fails
    `Effect.fromOption`; failures settled by tag `Effect.catchTag` or `catchTags`, kinds under one
    `reason` `Effect.catchReason` or `catchReasons`; a `Cause` read by its predicates and finders,
    never by walking it.
- **Applicability:** code written with Effect 4; where no Effect module names the shape, plain
  code stands.
  - The language's own operators and property reads (`text.length`, `a + b`, `a < b`) stay, and
    so does a global function no module repeats (`Math.ceil`).
  - A lone default stays `??`; a branch on a `null` that a library returns stays a ternary.
  - A choice written as a table keyed by the literal, its rows functions or effects included, is
    outside the `Match.value` clause; whether a choice is a match or a table is not decided here.
  - A condition whose later part reads what an earlier part proved present
    (`hasProperty(order, 'lines') && hasProperty(order.lines, 'total')`) is one predicate, written
    with `&&`: `Predicate.and` hands its second predicate the first one's input, not its
    narrowed value. A condition over two values (`isDone(a) && isDone(b)`) is no predicate of one.
    A predicate handed to a combinator is a callback, written as callbacks are, outside this
    clause; the sentence binds the argument written at the call, not the body of a predicate
    declared under a name, which this clause binds:
    `const isActive = (order: Order) => isPaid(order) && isOpen(order)` →
    `const isActive = Predicate.and((order: Order) => isPaid(order), (order: Order) => isOpen(order))`.
  - `Types.Simplify` maps an object type's keys and drops call and construct signatures: an inline
    `Pick`, `Omit` or `Partial` alone, a `satisfies` target, an `interface … extends`, a generic
    helper's own mapped or conditional type, alone or in an intersection, an alias of another
    named generic or of a union (its members are wrapped each), and an intersection with a type
    that has signatures or with a library's own interface (an `Effect`, a class) take none.
  - A generator leaves early on `Option.isNone` or `Option.isSome` where that side only leaves,
    and a condition over open data that only leaves ends it by an early return, not by
    `filterOrFail`.
  - A `for … of` around `yield*` stays where the loop exits early.
  - `Struct.pick` copies own fields only: a value a class computes by a getter is set by hand.
  - A test's assertion takes the comparator its runner offers for its kind of value; it is no
    sameness check of the code.
  - An Effect module the project's instructions leave out on purpose is not asked for.
- **Purpose:** each shape is an Effect module's function under another name; that function
  handles every case in one expression and names what it does (a loop's concurrency and whether it
  returns, the tags a catch may settle), and a built type shows its fields where it is read. `===`
  on two records compares their references, so two equal records read as different, and
  `JSON.stringify` throws on a value it cannot print (a cycle, a `bigint`), so a log line can
  fail the work it reports.
- **Tier:** strict: never `===` on records, never `JSON.stringify` for a log's text (a wrong
  answer, a throw on a value it cannot print); form: every other clause.

### pipeable-function-takes-its-subject-last
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** its options come first and curried, its subject last and alone, so the partial
  call is itself the step (`pipe(price, roundTo(cents))`); `dual` only where both call forms are
  used.
- **Applicability:** Effect 4's `pipe`, only where the partial call reads as a whole step. A
  function a flow calls with its record (`ship(order, carrier)`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.
- **Tier:** form

### pure-code-returns-plain-values
- **Subject:** a computation that reads no service and performs no effect (a builder that
  generates nothing, a mapper, a business rule over values, a check that refuses).
- **Requirement:** it returns its value, not an `Effect`; one that can refuse returns an effect
  that only succeeds with what it answers, if anything, or fails with its refusal, or, where no
  caller settles that refusal, dies of it; its caller yields it as it is
  (`yield* Effect.fromResult(OrderPolicy.ensureOpen(order))` →
  `yield* OrderPolicy.ensureOpen(order)`). It returns a `Result` only where its caller reads
  success and failure both as data in one flow (a list parted into the orders kept and refused).
- **Applicability:** code written with Effect 4. A function whose type another API fixes
  (effectful: a service's shape, a framework's handler; a `Result`: the callback of
  `Arr.filterMap` or `Arr.partition`) keeps that type, whatever its body.
- **Purpose:** an effect around a value that cannot fail makes every caller yield for nothing and
  hides that the code is pure; a refusal in the error channel shows in its caller's type, and the
  Effect language service refuses a check left as a statement, where a dropped `Result` compiles.
- **Tier:** form
