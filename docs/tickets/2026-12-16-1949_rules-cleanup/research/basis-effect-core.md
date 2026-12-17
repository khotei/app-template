# Basis: group effect-core (merged)

Lab `rules-cleanup`, step L1. Researcher (judge), 2026-12-16. Tree `/Users/v/lab/app-template`,
branch `docs/rules-cleanup`, read-only. Inputs, each read whole: `basis-effect-core-bottom-up.md`
(35 rules), `basis-effect-core-top-down.md` (10 rules), the 12 rule files of the group (754 lines,
59 `###` blocks), `matrix-effect-core.md`, `portability-effect-core.md`, `format.md`, `merged.md`
(A7, A12, A16-A21, L6, L9, B1, root causes), `history.md` sections 3A-3C.

**In short.** 33 rules: 18 principles and 15 Effect idioms. They take the bottom-up grain: one
Subject per trait, so a reviewer answers yes or no from a diff. Two changes from that grain:
- two principle/idiom pairs that asked for the same code at the same place are merged into one
  idiom each;
- three idioms no longer repeat the principle they spell in Effect.

The top-down rules 4, 9 and 10 bundle 5-8 independent requirements each. Its own section 5.5
flags that its worth-A combinations are at risk. So I kept a rule of its own wherever a worth-A or
worth-B requirement would otherwise rest on inference. Of the 59 blocks, every one has a fate.
Every worth-A/B requirement survives except two:
- the Lambda clause of `layer-variant-is-a-static`, which is Alchemy's;
- the process sentence of `errors-flat-and-declared`, which is the lab's.

Facts checked at their source for this merge:
- `repos/effect/LLMS.md`:
  - :15 "`Effect.fn("name")` when tracing is useful and `Effect.fnUntraced` when it is not";
  - :56 "when the function should create a tracing span";
  - :60 "Avoid creating functions that only wrap and return an `Effect.gen`";
  - :68 "The name string should match the function name";
  - :76 "Always return when raising an error";
  - :81 "**Do not** use .pipe with Effect.fn".
- `repos/effect/packages/effect/src/Context.ts`: :485 `mapUnsafe: ReadonlyMap<string, any>`;
  :1033 `lookup(self, key.key)`. A service is found by its key string.
- Every Effect name the basis uses is exported in the vendored `effect` 4.2.1 (`package.json:4`):
  - `Schema`: `annotateKey` :752, `annotateEncoded` :717, `Literals` :5091, `brand` :5370,
    `isTrimmed` :6909, `isPattern` :6947, `OptionFromNullOr` :16106, `TaggedError` :17763,
    `toEquivalence` :17876;
  - `Effect`: `catchReason(s)`, `catchTags`, `tapCauseIf`, `tapError`, `ignore`, `annotateLogs`,
    `filterOrFail`, `fromOption`, `forEach`, `fnUntraced`;
  - others: `Layer.provideMerge` :1606, `Context.Reference` :1568, `Struct.pick` :226,
    `UndefinedOr.map` :33, `Config.Literals` :1147, `Data.TaggedError` :777;
  - the modules `Optic`, `Reducer`, `Combiner`, `Formatter`, `Filter`, `Equivalence`, `Match`,
    `Order`, `Result`, `Types`, `Predicate`.
- Code, override D (a `flatMap` piped on a `yield*`):
  - `git grep -E 'yield\* .*\.pipe\(Effect\.flatMap'` over source, tests and `repos/` excluded,
    finds 0;
  - `yield* … .pipe(` finds 22, all plumbing (`onError`, `catchTag`, `orDie`, a meter), e.g.
    `application/core/chat/services/chat/chat-aggregator.service.ts:114`.
- Owner overrides:
  - `80afa5ff77`: one options object, `WebSite({ apiUrl })`, against "up to two positional";
  - history 3A row 4: a port's `billTo` kept against "never a model suffix";
  - history 3A row 10: `isSecret` used once against "a named predicate", rejected twice.

---

## 1. The basis

Neutral examples only. No link, no path, no rule naming another rule. Layer: **P** principle,
**I** idiom (Effect, with TypeScript where the idiom is the language's).

### Principles

#### library-api-checked-at-its-source (P)
- **Subject:** an API of a library that a plan or code names.
- **Requirement:** it is checked against the source of the version the project installs (its
  code, its own guides, its migration notes) before it is written down, never recalled from
  memory.
- **Applicability:** every package from outside the codebase, in a plan as in code, most of all
  one whose installed major version is newer than common knowledge. Not the codebase's own
  modules, which are read where they are declared.
- **Purpose:** a library's API changes between major versions; a name remembered from an older one
  fails to compile at best, and at worst compiles with other behaviour.

#### new-abstraction-copies-its-precedent (P)
- **Subject:** a new abstraction other code plugs into: a registry or group of handlers, a
  builder, a family of errors, a client.
- **Requirement:** before it is drafted, the nearest construct of a library the project uses is
  found and its mechanisms are listed in the design: what it brands, what it refuses at compile
  time, which context it captures at build and which per run, what its error says when a piece is
  missing, what it provides itself. The design copies each one or states why it departs.
- **Applicability:** not a function over one value, nor a kind of unit whose form a rule already
  fixes (a service, a layer, a schema, an error class). When nothing is found, the design names
  what was searched.
- **Purpose:** a precedent copied by name only reopens the holes its mechanisms close, which the
  library has already paid for.

#### parameters-readable-at-the-call (P)
- **Subject:** a function's parameters.
- **Requirement:** the smallest whole values that hold what it reads (the nested record, not its
  holder), at most two of them positional; a third parameter or any flag goes into one trailing
  options object, destructured where it is taken: `cancelOrder(order, { reason, refund })`.
- **Applicability:** more positional parameters where distinct branded types tell them apart
  (`placeOrder(customerId, cartId, input)`). An options object in place of fewer positional
  parameters is no break. A function written to be one step of a pipe orders its parameters for
  the pipe.
- **Purpose:** a call reads without its signature, two arguments of one type cannot swap unseen,
  and any caller holding the value can call it.

#### boundary-function-states-its-type (P)
- **Subject:** the type of a function, or of a service's method, that another module composes.
- **Requirement:** it is stated in full in its declaration, its failure and requirement types too
  where the type carries them.
- **Applicability:** a helper used inside its own module stays inferred, and so does a function
  whose type another API checks where it is registered.
- **Purpose:** a change of the body that changes its failures or requirements fails at the
  function, not at a caller in another module.

#### flow-reads-in-run-order (P)
- **Subject:** a function made of steps.
- **Requirement:** its steps read in the order they run, never inside out: no call takes another
  call's result as its subject (`ship(load(id))`), no nested ternary; where later steps read
  several earlier values, one step per line with its value named, and a guard is an early exit.
- **Applicability:** a one-step transformation is one expression. What serves a step without
  being logic (encoding, retries, logging) is no step.
- **Purpose:** the code reads top to bottom as it runs, a step a line.

#### plumbing-sits-on-the-step-it-serves (P)
- **Subject:** what serves a step without being business logic: encoding, decoding, error mapping
  (a failure re-typed, not settled), logging, retries, timeouts, a transaction, tracing.
- **Requirement:** it is attached to the step it serves, or to the function as a whole when it
  serves the whole result; never a wrapper call around the step (`withRetry(step)`), never a
  branch in the logic (`if (failed) return die(…)`).
- **Applicability:** a call whose result later steps of the logic read is a step, not plumbing,
  even when it decodes; the same call over the function's whole result is plumbing on the
  function.
- **Purpose:** the logic reads as its steps, and what serves one step is found on that step.

#### step-used-once-stays-in-its-flow (P)
- **Subject:** where a step of a flow is written.
- **Requirement:** a step used once stays in the flow that orders it: statements in the body, or
  a named function expression in the pipeline when its name says what a lambda would not
  (`pipe(rows, function dropStale(rows) { … })`); a step used in two places becomes a declaration.
- **Applicability:** a piece of a model's rule (a check, a limit) leaves the flow under a name in
  its model's group, however few its callers; so does the recovery at a flow's tail.
- **Purpose:** the flow reads whole, without a jump to a name used once.

#### policy-is-parts-and-a-preset (P)
- **Subject:** plumbing that the call sites of one client or flow need in different sets: a retry,
  an error mapping, a check of the result, a value provided to the calls under it.
- **Requirement:** each part is a function of its own from a step to a step, with one purpose. Its
  type is stated so that it takes what the part before it leaves, and a wrong order fails to
  compile. The default set is a preset that applies the parts in their one valid order. A site
  takes the preset or lists the parts it needs. A site never chooses the set by a flag on a shared
  function, and never adds a part after the preset.
- **Applicability:** plumbing two or more sites share; one site writes its combinators in place. A
  part takes options only when a second site needs another value; a list two sites share becomes a
  second preset.
- **Purpose:** a site changes its behaviour by the list it writes, and a part changes in one place
  for every site that lists it.

#### variation-by-a-closed-key-is-a-total-table (P)
- **Subject:** behaviour or a value that varies by a key from a closed set (a stage, a status, a
  kind, a mode).
- **Requirement:** a table keyed by the set's literal union and checked total
  (`as const satisfies Record<Stage, Row>`), built from the list that defines the keys (never a
  map built from entries, whose keys widen to `string`). Its rows are typed in full, never
  `unknown`. What varies is data in a row (a level, a limit), never a choice between two
  functions or a chain of `if`s on the key.
- **Applicability:** only where a closed key selects the variant; a step each caller writes for
  itself over open data is no row of a table.
- **Purpose:** a new key fails typecheck until its row exists, and so does a wrong name.

#### service-only-for-what-the-context-gives (P)
- **Subject:** whether a unit is a context service or a plain function or constant.
- **Requirement:** it is a service only when the context gives its holders something an import
  cannot:
  - an implementation a test or another host stands in for;
  - one build every holder shares (a client);
  - a unit that reads other services when it is built;
  - a value provided to the units beneath it (a per-stage setting, or a per-call value with a
    default where none is provided).

  Anything else is a plain function or constant.
- **Applicability:** every unit a module declares.
- **Purpose:** each kind is something only the context gives; anything else in the context adds a
  provide and a name for nothing.

#### no-interface-before-a-second-implementation (P)
- **Subject:** a service over a client (a language model, a bucket, a payment gateway).
- **Requirement:** no separate interface in front of its one implementation: it is its own service
  with its construction, and a test provides another construction of that service; the interface
  comes with the second real implementation.
- **Applicability:** a generic base that several modules extend, each under its own key, is no
  interface over one implementation.
- **Purpose:** an interface over one implementation repeats its methods and gains no substitution a
  test does not already have.

#### unit-closes-over-its-own-dependencies (P)
- **Subject:** where a unit's dependencies are provided.
- **Requirement:** a unit takes its dependencies when it is built, so its operations require
  nothing of their callers. Its closed construction provides the units it is composed over, each
  by that unit's own closed construction. Its open twin leaves them open for a test's doubles. An
  entry point provides only what no unit builds for itself: clients, the host's resources, the
  implementation the process picks.
- **Applicability:**
  - An implementation the process picks, a platform service and a client stay open in every
    construction over them.
  - A unit every host must take wrapped has the wrap as its only closed construction.
  - An operation handed an effect passes that effect's requirements through and adds none.
  - A per-call value with a default is no requirement.
- **Purpose:** the wiring sits with the unit, so no entry point repeats the graph, no caller
  inherits a unit's dependencies, and a test of one unit reaches nothing past its doubles.

#### setting-read-by-who-knows-it (P)
- **Subject:** a value code reads that is not its argument: a limit, a timeout, an address, a
  key, a log level.
- **Requirement:** it is supplied by the first who knows it:
  - the code (a limit, a model's name): an argument, or a per-call value with its default;
  - the owner, per stage: a setting the unit's own construction reads from configuration,
    declared beside the unit;
  - the deployment stack or host (an address, a queue's URL): passed in by the root that receives
    it, never read by a variable name inside the unit;
  - only the operator (a secret, a log level): configuration read by the construction that uses
    it, which also offers a variant that takes the value, for tests.
- **Applicability:** every unit, a reusable client included.
- **Purpose:** a configuration read of a value the stack knows reads it where the code runs, which
  may not be where the stack set it; a client that names no variable of the stack's stays
  reusable and testable.

#### error-channel-holds-what-callers-settle (P)
- **Subject:** a failure: a refused operation, a client's error, a stored value that no longer
  decodes.
- **Requirement:** a failure some caller settles (fails a record, answers a status, takes another
  path) is a typed failure. Each distinct settlement gets its own class, raised after the call's
  own retries. A failure no caller settles is a defect where it is read. A failure is never a
  `throw`, and never an empty value that carries no reason.
- **Applicability:** an answer that may be empty (a lookup that finds nothing) is no failure at its
  source; whether it fails is decided above the source.
- **Purpose:** only a failure some branch reads is typed, a settled failure is never a defect
  retried forever, and a refusal carries its reason to the caller and the log.

#### not-found-is-a-value-below-its-reader (P)
- **Subject:** an absence from a repository, a port or another data source.
- **Requirement:** the source returns it as a value (an empty option, an id left out of a list).
  The unit that owns the records turns it into one not-found failure that carries the key of its
  read alone. It is the same failure whichever key the read takes.
- **Applicability:** a read by a credential fails without the key, which must not echo the
  credential. A read whose absence is an answer (the earliest record, if any) stays a value to its
  caller.
- **Purpose:** the store answers what it holds, and the unit that owns the records says what an
  absence means.

#### error-type-is-exactly-what-it-raises (P)
- **Subject:** the declared error type of an operation a caller calls.
- **Requirement:** it is the union of exactly the distinct failures its body raises. Each failure
  is a flat class of its own, declared beside its model, raised as it is and never wrapped in
  another. A unit no caller answers (a message handler, a program's main) declares none. The error
  type is never `unknown` or `any`.
- **Applicability:**
  - One error whose `reason` is a union of kinds from one source is right where the kinds share
    fields or behaviour and some caller handles them as one.
  - A wrap installed under its service's own key declares the failures it adds on the service's
    shared shape. The inner implementation's type is then wider than its body.
- **Purpose:** a signature names what its caller must settle, so a new failure is a compile error
  at each entry that leaves it out.

#### failures-handled-once-in-a-tail (P)
- **Subject:** where a flow settles its failures.
- **Requirement:** each failure is settled once, in a tail at the end of the smallest flow that
  knows what it means for the outcome, beside the logic it ends, never mid-flow. A service fails
  its own record and passes the failure on. What a request or a delivery makes of it (a status, a
  skip, a log level) is its entry's tail.
- **Applicability:** a request handler whose framework serves the failures its endpoint declares
  passes them on as they are; a unit no caller answers settles each failure, or makes it a
  defect, in its own tail.
- **Purpose:** the main path reads as if nothing fails, with no branch around a failure.

#### failed-record-keeps-its-text (P)
- **Subject:** a stored record of work that failed.
- **Requirement:** it keeps the full text of what ended it, for operators, and every shape served
  to a client omits it.
- **Applicability:** records that store a failure's outcome; not a log line, which carries the
  failure as it is.
- **Purpose:** an operator reads the cause on the record, and no client sees internal detail.

### Idioms (Effect)

#### effect-module-for-the-shape (I)
- **Subject:** code over a value, or for a purpose, that a module of Effect names.
- **Requirement:** it calls that module, never a hand-written equivalent:
  - **Over a value:**
    - its type's module: `Array as Arr`, `String as Str`, `Struct`, `Option`, `DateTime`,
      `UndefinedOr`;
    - an `Option` read by its combinators;
    - an append `Arr.append`; filter then map `Arr.filterMap`; `flatMap(Option.toArray)` is
      `Arr.getSomes`;
    - a nested update `Optic` or `Struct`, never a spread that rebuilds the nested object;
    - copying named fields `Struct.pick`.
  - **For a purpose:**
    - a condition `Predicate`, two joined by `Predicate.and`, never an inline `&&`;
    - a check that narrows or maps `Filter`; three arms or more `Match`;
    - sorting and extremes `Order`;
    - sameness `Equivalence`, a value with a schema by `Schema.toEquivalence(…)`, never `===` on
      records;
    - merging two `Combiner`, folding many `Reducer`, never an accumulator loop or `reduce`;
    - success or failure as data `Result`; text for a log `Formatter`, never `JSON.stringify`;
    - composing `Function`; a utility type from `Types`, then type-fest.
  - **Effect operations:**
    - an effect per element `Effect.forEach`, with `{ discard: true }` when nothing returns;
    - a check on a piped effect's result `Effect.filterOrFail`, its predicate called in a lambda;
    - an absent value that fails `Effect.fromOption`;
    - failures settled by tag `Effect.catchTag` or `catchTags`; kinds under one `reason`
      `Effect.catchReason` or `catchReasons`;
    - a `Cause` read by its predicates and finders, never by walking it.
- **Applicability:**
  - Code written with Effect.
  - A lone default stays `??`, a null branch stays a ternary.
  - A generator may return early on `Option.isSome` or `isNone`. A guard in a generator's body is
    its early return, not `filterOrFail`.
  - A `for … of` around `yield*` stays where the loop exits early.
  - `Struct.pick` copies own fields only: a value a class computes by a getter is set by hand.
  - Where no module names the shape, plain code stands.
- **Purpose:** each shape is a module's function under another name. The module's function handles
  every case in one expression and names what it does: a loop's concurrency, the tags a catch may
  settle.

#### invariant-lives-in-the-schema (I)
- **Subject:** a constraint on one value: a format, a range, a closed set and its subsets, a brand
  that keeps one identity from mixing with another of the same primitive, a default.
- **Requirement:** it is declared on the value's Effect schema, in the form for its kind, so that
  construction and every decode enforce it:
  - a check is a schema check: `Schema.isTrimmed()`, `Schema.isPattern(…)`;
  - a brand is `Schema.brand`, never the `Brand` module; a constrained value an operation takes
    (a file name, a size) is branded;
  - a closed set is `Schema.Literals([...])`; a subset is `.pick([...])` of it, tested with
    `Schema.is(Subset)`;
  - a default is the schema's constructor default, not a builder's.

  Data from outside (a request, a row, a setting, a key in configuration) enters through that
  decode once, at the entry. It is not checked again by hand further in.
- **Applicability:** a value's own constraints. A rule that relates several records or needs a read
  (a limit across an owner's records) is a check in code.
- **Purpose:** one definition is enforced for every path that makes the value, a value past the
  entry is known valid, and a subset picked from the set cannot name a value the set lacks.

#### absence-spelled-by-its-kind (I)
- **Subject:** a value that may be absent.
- **Requirement:** each kind of absence has its own spelling:
  - A model's value that may be missing is an `Option`: `Schema.OptionFromNullOr(…)` where the row
    holds `null`. `null` exists only in a row and on the wire.
  - A narrowing a caller may leave out is an absent key (`key?: T`), never an `Option`.
  - An object is built without the key, never with `{ note: undefined }`, a cast or `!`:
    `{ id, ...UndefinedOr.map(note, (note) => ({ note })) }`.
  - A value always present is a required field, never `?` or `| undefined`.
- **Applicability:** TypeScript with `exactOptionalPropertyTypes`, and Effect's `Option`. A
  library's own types keep the spelling its API demands.
- **Purpose:** each kind of absence has one spelling, so `null`, `undefined` and `Option` never
  stand for each other.

#### json-schema-annotation-on-the-encoded-side (I)
- **Subject:** an annotation a generated JSON Schema or API document must carry.
- **Requirement:** it sits on the encoded side: on the key of a checked field
  (`Schema.annotateKey`), or as `Schema.annotateEncoded` on a transformation. A test reads it back
  from the generated document.
- **Applicability:** schemas a JSON Schema or an API document is generated from.
- **Purpose:** `annotate` on a check or on a transformation's decoded side is dropped from the
  document without an error.

#### effect-function-form (I)
- **Subject:** a reusable function that returns an effect.
- **Requirement:**
  - It is `Effect.fn('<Owner>.<name>')` when it should create a tracing span, and a service's
    method always does; otherwise it is `Effect.fnUntraced`.
  - The span's last segment is the name of the variable that holds the function.
  - Its body is a generator, or a lambda over the one call it delegates to.
  - What serves its whole result is passed as `Effect.fn`'s further arguments, never as `.pipe`
    on it or around its body.
  - It is never a function that only wraps and returns `Effect.gen`.
- **Applicability:** inline effect code that is no reusable function is `Effect.gen`. Where the
  name is a reserved word (`delete`), the variable takes its plain synonym (`remove`) and the span
  keeps the word.
- **Purpose:** one form reads alike everywhere, a trace names each method by its owner, and the
  body holds the steps while the arguments after it hold what wraps them all.

#### effect-generator-form (I)
- **Subject:** Effect code whose later steps read several earlier values, or that reads a service.
- **Requirement:** it is a generator (`Effect.gen`, or the body of `Effect.fn`), never `Effect.Do`.
  Each step is a `yield*`. A service is read by `yield*` at the top, never by `use`, `useSync` or
  a combinator over the service. A failure is raised as `return yield* new OrderShippedError(…)`.
- **Applicability:** a function whose every step feeds only the next, and that reads no service,
  is one `pipe` of those steps instead. The exception is when the pipe costs a cast, an
  annotation, or a lost error or requirement type.
- **Purpose:** the flow reads top to bottom, TypeScript knows the body stops at a raised failure,
  and a dependency shows where it is read.

```ts
const order = yield* orders.getOne(where).pipe(Effect.retry(policy)) // plumbing on its step
const shipped = yield* ship(order)                                   // the next step: its own line
```

#### callback-is-a-lambda (I)
- **Subject:** a function passed to a combinator.
- **Requirement:** it is written at the call: a lambda (`Effect.flatMap((row) => decode(row))`), or
  a named function expression whose name says what a lambda would not. It is never a function
  passed by the name it is declared under elsewhere, nor one built by `flow`.
- **Applicability:** a combinator named as a whole step of a pipe is the pipe's own call, not a
  callback (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`).
- **Purpose:** a function passed by its name can lose its generics where it has overloads or
  optional parameters, infers worse, and leaves a poorer stack trace. This is the Effect team's
  guidance against tacit usage.

#### pipeable-function-takes-its-subject-last (I)
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** options first and curried, the subject last and alone, so the partial call is
  itself the step (`pipe(message, encode(codec))`); `dual` only where both call forms are used.
- **Applicability:** only where the partial call reads as a whole step. A function a flow calls
  with its record (a state change, `ship(order, carrier)`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.

#### pure-code-returns-plain-values (I)
- **Subject:** a computation that cannot fail, reads no service and performs no effect (a builder,
  a mapper, a policy over values).
- **Requirement:** it returns its value, not an `Effect`.
- **Applicability:** a method a service's shape declares effectful stays effectful, whatever its
  body.
- **Purpose:** an effect around a value that cannot fail makes every caller yield for nothing and
  hides that the code is pure.

#### service-key-is-unique-by-its-path (I)
- **Subject:** a service's key.
- **Requirement:** the package scope, the folder path of its file and its name:
  `'@<scope>/<folder>/<Name>'`.
- **Applicability:** services declared in the codebase; a library's services keep the library's
  keys.
- **Purpose:** the context stores services by their key string, so two services with one key share
  one slot without an error; a key built from the path is unique and says where to look.

#### layers-are-statics-of-their-service (I)
- **Subject:** a service's layers and their variants.
- **Requirement:** they are statics on the service's class:
  - `layerNoDeps = Layer.effect(this, this.make)`, with every dependency open;
  - `layer = this.layerNoDeps.pipe(Layer.provide([...]))`, closed over it;
  - a service that yields nothing has `layer = Layer.effect(this, this.make)` alone, never a
    `layerNoDeps` equal to it;
  - a variant (another implementation of a dependency, a wrap, a test's double) is
    `static layer<Variant>`, a function when it takes options.
- **Applicability:** where a variant is the unit's only closed construction, it stands in for
  `layer`. A layer for a service declared in another package, or one that must read what the
  service's own file may not import, is a constant beside the code that implements it.
- **Purpose:** the wiring sits with the service, and a variant beside it needs no file that imports
  the class back, which would be a cycle.

#### provide-from-the-nearest-dependency (I)
- **Subject:** how layers are provided to each other.
- **Requirement:** a chain of `Layer.provide` from the nearest dependency outward.
  `Layer.provide([a, b])` is only for siblings that cannot feed each other. `Layer.provideMerge`
  is only where the consumer also reads what it provides:
  - a client it opens transactions on, or builds services on per run;
  - a test layer whose cases read what it merges;
  - a program root whose runner reads the same services.
- **Applicability:** Effect layers.
- **Purpose:** `Layer.provideMerge` publishes internals, and a chain reads in the order layers
  build.

#### wire-error-is-a-schema-tagged-error (I)
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class name;
  one that never reaches the wire is a `Data.TaggedError`.
- **Applicability:** errors declared in the codebase; a library's errors stay its own.
- **Purpose:** a wire error is encoded by its schema and served as it is, with the status its class
  carries, and an internal error cannot be encoded by accident.

#### error-carries-what-its-readers-read (I)
- **Subject:** an error class.
- **Requirement:**
  - It carries the fields some branch reads and the key of the failed operation, nothing else.
  - Where an operator reads it, it overrides `message` with a getter: a sentence that names the
    key, which the wire never encodes
    (`` override get message() { return `no order ${this.id}` } ``).
  - A `Data.TaggedError` that carries only text takes that text as its `message` field.
- **Applicability:** an operator reads an error that a tail logs, one that becomes a defect, and
  one whose text a failed record keeps. A wire error that a handler returns and no tail logs is
  read by its client alone. (Proposed, see section 4.)
- **Purpose:** every log and record of the error says what failed and for which key, so the line
  that logs it needs no text of its own; a field no branch reads is one more thing to keep in step.

#### log-recover-annotate-apart (I)
- **Subject:** logging, recovery and annotation of failures in an Effect flow.
- **Requirement:**
  - A failure the flow passes on is logged, if at all, by a tap (`Effect.tapError`,
    `Effect.tapCauseIf`) that passes it as the line's `Cause`.
  - Recovery is a `catch*`.
  - Annotation is `Effect.annotateLogs`, with the flow's ids once at its end.
  - A catch that ends the flow logs each outcome in its own case, at that outcome's level.
  - The line's text names the work and its outcome alone (`'shipment skipped'`), never what went
    wrong, which the error's message says:
    `Effect.catchTags({ OrderShippedError: (error) => Effect.logInfo('shipment skipped', Cause.fail(error)) })`.
- **Applicability:** `Effect.ignore({ log, message })` is such an ending catch only outside a
  message handler, whose tail settles each failure by its tag.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place, and the level and the text tell the outcome.

### The checks run on the basis

1. **Paste test, rule by rule.** Every rule passes. None holds a link, a path, a symbol of this
   application or another rule's name. The examples (`Order`, `OrderShippedError`, `Stage`,
   `prices`, `encode(codec)`, `dropStale`, `'@<scope>/<folder>/<Name>'`) match nothing in the
   tree. The library APIs they name are checked above. Three rules lean on vocabulary that a
   paste must bring with it (section 5.4):
   - step-used-once-stays-in-its-flow: "a model's rule", "its model's group";
   - unit-closes-over-its-own-dependencies: "a wrap";
   - log-recover-annotate-apart and failures-handled-once-in-a-tail: "a message handler", "an
     entry".
2. **Pairwise, the same Subject, one situation each.** Ten pairs disagreed under the inputs as
   written. Each now agrees by its wording, shown in the table below.
3. **Every block has a fate:** 59 rows in section 2.
4. **Every worth-A/B requirement survives:** 10 A blocks and 16 B blocks, each absorbed by a rule
   that states it, except the two parts listed in section 2's "Not covered".

| Pair | Situation | How they agree |
|---|---|---|
| flow-reads-in-run-order / effect-generator-form | Effect logic that reads several earlier values | The principle asks for named lines and early-exit guards; the idiom asks for a generator. One code form satisfies both. A chain with no service falls outside the principle's named-line clause, and the idiom makes it one `pipe` |
| flow-reads-in-run-order / plumbing-sits-on-the-step-it-serves | `yield* get(id).pipe(Effect.flatMap(decode))`, the decoded value read later (override D) | Plumbing's Applicability makes the decode a step, so it takes its own line. A retry on the same step stays piped. The code agrees: 0 `flatMap` and 22 plumbing combinators piped on a `yield*` |
| plumbing-sits-on-the-step-it-serves / effect-function-form | a decode or a retry over a method's whole result | The principle attaches it to the function; the idiom fixes how: as `Effect.fn`'s further arguments, never `.pipe` (`LLMS.md:81`) |
| plumbing-sits-on-the-step-it-serves / failures-handled-once-in-a-tail | `mapError` on a client call mid-flow | Mapping re-types a failure and does not settle it (plumbing's Subject). Settling waits for the tail |
| step-used-once-stays-in-its-flow / effect-module-for-the-shape | a predicate given to `filterOrFail` and used once | The module rule no longer asks for a *named* predicate. It is named only when it is a piece of a model's rule (history 3A row 10: `isSecret`, rejected twice) |
| step-used-once-stays-in-its-flow / callback-is-a-lambda | `pipe(rows, function dropStale(rows) {…})` | The callback rule admits a named function expression written at the call; it refuses only a reference to one declared elsewhere |
| parameters-readable-at-the-call / pipeable-function-takes-its-subject-last | `encode(codec)(message)` | The parameters rule's Applicability gives a pipe step its own order. "At most two positional" admits the owner's `WebSite({ apiUrl })` (`80afa5ff77`) |
| unit-closes-over-its-own-dependencies / layers-are-statics-of-their-service | a service every host takes wrapped, with no plain `layer` (A12) | Both Applicabilities make the wrap's `layer<Variant>` its only closed construction |
| error-type-is-exactly-what-it-raises / failures-handled-once-in-a-tail | a message handler | The first fixes its type (none declared); the second fixes where it settles (its own tail). The bottom-up draft said "settled in its tail" in both rules, and the merge keeps that sentence in the tail rule only |
| error-channel-holds-what-callers-settle / not-found-is-a-value-below-its-reader / absence-spelled-by-its-kind | a repository read that finds nothing | Source: an empty option (an absent-value spelling). Owner unit: a not-found failure. The channel rule's Applicability excludes an answer that may be empty |
| failures-handled-once-in-a-tail / log-recover-annotate-apart | a failure passed on, then settled | A passed-on failure may be logged by a tap. The ending catch logs each outcome in its case. A tap logs and does not settle |
| setting-read-by-who-knows-it / unit-closes-over-its-own-dependencies | a client's URL and its secret | The client stays open (unit-closes). The URL comes from its caller and the secret from its own construction (settings) |
| variation-by-a-closed-key-is-a-total-table / policy-is-parts-and-a-preset | a log level by stage against a retry per call site | Disjoint by what selects the variant: a key gives a row, a site gives a list |
| service-only-for-what-the-context-gives / no-interface-before-a-second-implementation | a client a test stands in for | A service, with no interface: the test provides another construction of the same service |

---

## 2. Every block of today

Fate: **absorbed** (one rule states it), **split** (each part absorbed by one rule),
**combination** (two rules together yield it), **fact** (it leaves for the project's map),
**dropped**, **not covered**.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| core › api-checked-against-the-vendored-source | A | absorbed + fact | library-api-checked-at-its-source |
| core › other-packages-checked-at-their-source | A | absorbed + fact | library-api-checked-at-its-source |
| core › module-named-for-the-value-or-the-purpose | C | absorbed + fact | effect-module-for-the-shape |
| core › native-code-to-the-module-it-misses | C | absorbed | effect-module-for-the-shape (its rows, its `??` and ternary Applicability) |
| core › utility-types-from-types | C | absorbed (half) + dropped (half) | `Types`, then type-fest: effect-module-for-the-shape; `Types.Simplify` on built types: dropped |
| core › shape-copies-its-precedents-mechanisms | B | absorbed | new-abstraction-copies-its-precedent; "the plan or the commit body lists each" is the lab's process |
| style › parameters-positional-up-to-two | C | absorbed | parameters-readable-at-the-call |
| style › smallest-whole-value | C | absorbed | parameters-readable-at-the-call |
| style › builder-for-a-rule-of-its-own | C | combination + dropped (part) | invariant-lives-in-the-schema + effect-module-for-the-shape |
| style › generator-stays-flat | C | split + combination + dropped (part) | flat, guards, no nested ternary: flow-reads-in-run-order; `yield*` per step: effect-generator-form; no `flatMap` piped on a `yield*`: flow-reads-in-run-order + plumbing-sits-on-the-step-it-serves; blank-line paragraphs: dropped |
| style › option-read-by-its-combinators | C | absorbed | effect-module-for-the-shape |
| style › effect-per-element-is-for-each | C | absorbed | effect-module-for-the-shape |
| style › check-is-filter-or-fail | C | combination | effect-module-for-the-shape + step-used-once-stays-in-its-flow |
| style › rule-by-key-indexes-a-table | B | absorbed + combination (part) + fact | variation-by-a-closed-key-is-a-total-table; a key from outside: + invariant-lives-in-the-schema |
| functions › effectful-function-follows-llms | C | absorbed + fact | effect-function-form (LLMS.md's section written into the rule) |
| functions › whole-result-is-an-effect-fn-argument | C | absorbed | effect-function-form |
| functions › variable-named-after-the-span | C | absorbed (part) + dropped (part) | span matches variable, reserved-word synonym: effect-function-form; "never a model suffix" and its role exceptions: dropped |
| functions › composed-function-states-its-return | B | absorbed + fact | boundary-function-states-its-type |
| functions › pure-builder-returns-the-model | C | absorbed | pure-code-returns-plain-values |
| composing › logic-in-a-generator-plumbing-piped | C | split | plumbing on its step, no wrapper, no dying branch: plumbing-sits-on-the-step-it-serves; generator, never `Effect.Do`: effect-generator-form; `Effect.fn`'s pipeables: effect-function-form; a part piped on its step: policy-is-parts-and-a-preset |
| composing › step-used-once-stays-in-its-flow | C | absorbed + fact | step-used-once-stays-in-its-flow (A7's exception and the tail's recovery in its Applicability) |
| composing › service-read-with-yield | C | absorbed + fact | effect-generator-form |
| composing › subject-is-never-another-call | C | absorbed + fact + dropped (part) | flow-reads-in-run-order (mixing `.pipe` and `pipe(…)` nests a call as another's subject); the choice of form for a value that has `.pipe`: dropped |
| composing › policy-is-parts-and-a-preset | B | absorbed | policy-is-parts-and-a-preset |
| callbacks › callback-is-a-lambda | C | split | callback-is-a-lambda; "a chain of steps is one pipe": effect-generator-form's Applicability |
| callbacks › composable-function-takes-its-subject-last | C | absorbed | pipeable-function-takes-its-subject-last |
| callbacks › one-frame-takes-the-step | C | dropped | see Dropped |
| schemas › invariant-in-the-schema | A | absorbed | invariant-lives-in-the-schema |
| schemas › brand-with-schema-brand | B | absorbed + fact | invariant-lives-in-the-schema |
| schemas › json-schema-annotation-on-the-encoded-side | C | absorbed | json-schema-annotation-on-the-encoded-side (names `annotateEncoded`, the live case) |
| schemas › closed-set-is-literals | B | absorbed | invariant-lives-in-the-schema |
| schemas › absence-has-one-spelling | A | absorbed + fact | absence-spelled-by-its-kind (A16's `UndefinedOr.map` example) |
| services › service-is-one-of-five-kinds | B | absorbed + fact | service-only-for-what-the-context-gives (bullets 3 and 5 are one kind) |
| services › setting-by-who-knows-it | A | absorbed + fact | setting-read-by-who-knows-it |
| services › no-port-before-one-implementation | B | absorbed + fact | no-interface-before-a-second-implementation (override `63b07afc3a` as its Applicability) |
| services › service-method-requires-nothing | B | absorbed | unit-closes-over-its-own-dependencies |
| services › service-key-names-its-folder | C | absorbed + fact | service-key-is-unique-by-its-path |
| services › service-built-beside-its-declaration | C | combination + dropped (part) | boundary-function-states-its-type + layers-are-statics-of-their-service |
| layers › layer-provides-its-dependencies | B | split + fact | what is closed and what open: unit-closes-over-its-own-dependencies; `layerNoDeps` and `layer`: layers-are-statics-of-their-service |
| layers › handler-group-provides-its-services | B | absorbed + fact | unit-closes-over-its-own-dependencies (A12's wrap in its Applicability) |
| layers › layer-variant-is-a-static | B | absorbed + fact + not covered (Lambda clause) | layers-are-statics-of-their-service |
| layers › provide-from-the-nearest-dependency | C | absorbed + fact | provide-from-the-nearest-dependency (A20's program root) |
| layers-clients › client-takes-settings-from-its-caller | B | absorbed + fact | setting-read-by-who-knows-it (as A18 fitted it) |
| failures › refused-operation-is-a-typed-failure | A | absorbed | error-channel-holds-what-callers-settle (override A closed by its Applicability) |
| failures › failure-raised-with-return | C | absorbed + fact | effect-generator-form |
| failures › not-found-is-a-value-below-its-reader | B | absorbed | not-found-is-a-value-below-its-reader |
| failures › failure-and-option-cross-once | C | combination | effect-module-for-the-shape + failures-handled-once-in-a-tail |
| failures › client-failure-no-caller-settles-is-a-defect | A | absorbed | error-channel-holds-what-callers-settle |
| failures › cause-by-its-predicates | D | absorbed (requirement) + dropped (reason) | effect-module-for-the-shape |
| error-classes › wire-error-is-a-schema-tagged-error | A | absorbed + fact | wire-error-is-a-schema-tagged-error |
| error-classes › class-per-failure-a-caller-settles | B | absorbed | error-channel-holds-what-callers-settle |
| error-classes › errors-flat-and-declared | A | split + fact + not covered (process part) | exact union, flat, beside its model, none for an unanswered unit, `reason` union, A21's wrap: error-type-is-exactly-what-it-raises; catch forms: effect-module-for-the-shape; handler tails: failures-handled-once-in-a-tail |
| error-classes › error-an-operator-reads-has-a-message | C | absorbed | error-carries-what-its-readers-read |
| error-classes › one-name-per-failure | C | split + dropped (part) | no wrapper: error-type-is-exactly-what-it-raises; no field nobody reads: error-carries-what-its-readers-read; no second list of tags: dropped |
| error-classes › failed-record-keeps-its-text | A | absorbed + fact | failed-record-keeps-its-text |
| errors-and-logs › one-purpose-per-combinator | C | absorbed | log-recover-annotate-apart (`Effect.ignore` bounded) |
| errors-and-logs › log-names-the-work-and-its-outcome | C | absorbed | log-recover-annotate-apart (its text clause) |
| errors-and-logs › failures-in-one-tail | B | absorbed | failures-handled-once-in-a-tail |
| errors-and-logs › nothing-changed-compares-with-equal | C | absorbed + fact | effect-module-for-the-shape (`Schema.toEquivalence`, never `===`; A19) |

59 rows. A: 10 blocks, B: 16, C: 32, D: 1.

### Derived by combination
- style › builder-for-a-rule-of-its-own = invariant-lives-in-the-schema + effect-module-for-the-shape:
  defaults on the schema, fields copied by `Struct.pick`; a builder only adds a rule.
- style › check-is-filter-or-fail = effect-module-for-the-shape + step-used-once-stays-in-its-flow:
  a piped result's check is `filterOrFail`, its predicate named when it is a model's rule.
- style › generator-stays-flat (its `flatMap` clause) = flow-reads-in-run-order +
  plumbing-sits-on-the-step-it-serves: a `flatMap` making a value the logic reads is its own line.
- style › rule-by-key-indexes-a-table (its key from outside) = variation-by-a-closed-key-is-a-total-table
  + invariant-lives-in-the-schema: an outside key is decoded against the closed set once, at the
  entry.
- failures › failure-and-option-cross-once = effect-module-for-the-shape + failures-handled-once-in-a-tail:
  an absence fails by `fromOption`; a failure is recovered in the tail, never re-made an `Option`.
- services › service-built-beside-its-declaration = boundary-function-states-its-type +
  layers-are-statics-of-their-service: an explicit Shape beside `make`, built by `Layer.effect`.

### Dropped, and why nothing is lost
- **core › utility-types-from-types, the `Types.Simplify` half** (C). The code is mixed: 28 built
  types are left unwrapped (matrix). A break costs a hover, not a bug. The top-down draft derived
  Simplify from its contract rule, which never names it.
- **style › generator-stays-flat, blank-line paragraphs** (C). Layout the code shows; no bug.
- **style › builder-for-a-rule-of-its-own, "a builder spreads one `Pick`" and "a renamed field set
  by hand"** (C). Both follow from the `Struct.pick` row: only fields under the same name are
  picked. A builder that only constructs is a pass-through, which the design group's
  `deletion-test` removes.
- **composing › subject-is-never-another-call, which form a value with `.pipe` takes** (C). Plain
  data has no `.pipe`, so it can only go through `pipe(value, …)`. Mixing both in one chain nests
  one call as another's subject, which flow-reads-in-run-order refuses. Only the choice for a value
  that has `.pipe` is dropped, and that is a matter of reading.
- **functions › variable-named-after-the-span, "never a model suffix" with its role exceptions**
  (C). It met a port's own method name and lost (history 3A row 4, kept `record`). The design
  group's `role-has-its-verbs` already holds each role's method names (`create<Child>`,
  `get<Child>`).
- **services › service-built-beside-its-declaration, a one-expression build straight into
  `Layer.effect`** (C). The code shows it: 30+ services, 0 breaks (matrix).
- **callbacks › one-frame-takes-the-step** (C).
  - No instance in the code (matrix).
  - Its pull with the key table (L6, refuted as a conflict) is now settled by the table rule's
    Applicability: a step each caller writes is no row.
  - Its requirement, "one function over the varying step, never a copy per variant", is the
    design group's `what-still-goes`: "a copy per variant, which becomes one unit over the varying
    value".
- **error-classes › one-name-per-failure, "no table from error tags to a second list or an
  alias"** (C). The design group's `one-definition-per-fact` holds it.
- **failures › cause-by-its-predicates, its reason** (D). The reason, "the form Effect 4 keeps", is
  stale: a v4 `Cause` is a flat list of reasons (`repos/effect/migration/cause.md:13-20`, via the
  matrix). The requirement lives on as a row of effect-module-for-the-shape.

### Not covered (worth A or B with no derivation)
- **layers › layer-variant-is-a-static, the Lambda clause** (B). "A Lambda's layer is built on
  `layer`, never a host variant: Alchemy runs its init at the plan, on Bun, so it opens nothing and
  reads no `Config` the stack owns." A break opens connections at plan time.
  - setting-read-by-who-knows-it gives half of it: the stack's values come from the root.
  - "Init runs at the plan" is Alchemy's behaviour, so it is an Alchemy idiom.
  - Its home is the Alchemy group's basis; until that group takes it, it has none.
- **error-classes › errors-flat-and-declared, its last sentence** (inside an A block). "When a
  probe shows a type can refuse a mistake, the check is made in code; a check given up, or one no
  type makes, is a question to the owner in the step's report."
  - The second half is the lab's process: the workflow group.
  - The first half, "a mistake a type can refuse is refused by the type", is a general principle
    the basis does not state. The basis covers its two known cases: a total table and a schema
    check.
  - Whether it becomes a design principle is a decision for the owner.

---

## 3. Project facts to rehouse

They are not rules. They are names, places and tool settings of this application, for the
project's map. Each binds where its row says, so the map must load where those files are edited
(section 5.3).

- **core › api-checked-against-the-vendored-source:**
  - Effect 4 is vendored at `repos/effect` (`effect` 4.2.1); reading starts at
    `repos/effect/LLMS.md`.
  - A remembered v3 name is looked up in `repos/effect/migration/v3-to-v4.md`; the concept guides
    are in `repos/effect/migration/` and `packages/effect/{SCHEMA,HTTPAPI,CONFIG}.md`.
  - What a release may break: `repos/effect/MIGRATION.md › Unstable Module System`.
- **core › other-packages-checked-at-their-source:** Drizzle's source is at
  `repos/drizzle/drizzle-orm/src`, Alchemy's at `repos/alchemy`. Any other package is in
  `<workspace>/node_modules/<pkg>`, because Bun's isolated linker leaves the root without a
  workspace's packages.
- **core › module-named-for-the-value-or-the-purpose:** look a module up in
  `repos/effect/packages/effect/src/<Module>.ts`; uses are in `repos/effect/ai-docs/src/`.
- **functions › effectful-function-follows-llms:** the Effect team's form is
  `repos/effect/LLMS.md › Using Effect.fn and Effect.fnUntraced`.
- **functions › composed-function-states-its-return:** the queue list's `handle` checks a queue
  handler's `never` error, so a handler's type stays inferred.
- **composing › step-used-once-stays-in-its-flow:**
  - A transaction's writes are piped on `Transaction.run`.
  - An aggregate's writes belong to its `<Root>Aggregator`, a method there however few its
    callers (the design group's layering).
- **composing › service-read-with-yield, composing › subject-is-never-another-call and style ›
  rule-by-key-indexes-a-table:** `make lint` (Biome GritQL) refuses:
  - `use`, `useSync` and `flatMap`/`map`/`andThen`/`tap` on a capitalised name;
  - a nested call of the combinators it lists;
  - a lookup piped into `Effect.orDie`.
- **failures › failure-raised-with-return:** tsgo's `missingReturnYieldStar` is reported to refuse
  a bare `yield* new …Error()` (matrix; not probed).
- **error-classes › errors-flat-and-declared:** `make typecheck` fails on `unknown` or `any` in an
  error channel.
- **schemas › brand-with-schema-brand:** an id is a branded UUID built by `SchemaId.build` of
  `@app-template/packages/schema`, generated by its model's insert variant.
- **schemas › absence-has-one-spelling, row 2:** a service's `where` object takes its narrowings
  as absent keys; the api schema's `Schema.optional(…)` feeds them.
- **services › service-is-one-of-five-kinds:** this application's services, by kind:
  - `Transaction`;
  - a queue's send, `<Message>Queue`;
  - a per-stage setting, by `layerFromConfig`;
  - a chat context's token limit, a `Context.Reference`;
  - domain services and use cases.
- **services › setting-by-who-knows-it:**
  - The stack's values reach a process through `AppEnv` and a Lambda through its binding.
  - A per-stage setting's layer is named `layerFromConfig`.
  - The how-to is `docs/knowledge/tooling.md › service-reads-its-settings`.
- **services › no-port-before-one-implementation:** `LlmUsageMeter.Class` is the generic base each
  module extends under its own key.
- **services › service-key-names-its-folder:** the scope is `@app-template`, and `<folder>` runs
  from the repository root.
- **layers › layer-provides-its-dependencies:**
  - A module's `adapters/` and `queues/` hold the implementations a process picks; `services/`
    may not import them (the import guard).
  - A database's or bucket's client is built by an app's layer, or by its root over Alchemy's
    binding.
- **layers › handler-group-provides-its-services:**
  - The api's `<App>ServicesLayer` sits beside `<App>RoutesLayer`; the routes stay open for
    `Layer.mock`.
  - The queues provide their services by `.provide(…)` at the end of `<App>Queues`.
  - The root provides the platform: the database's client, the queues' sends and the assistant.
- **layers › layer-variant-is-a-static:**
  - Host layers: a client's per host, `<Client>.layerClientFrom<Source>` (a library's `PgClient`
    included); `<App>App.layer`, `layer<Host>`, and `<work><Host>` for a host's program, never
    `run`.
  - A Lambda's layer is the constant `<App>AppLambda` beside its function in the stack.
  - A middleware's layer is the constant `<Service>Layer` in `<folder>-middleware.layer.ts`,
    because the contract file's guard refuses the module entry that the layer reads. This fact
    decides where code goes.
- **layers › provide-from-the-nearest-dependency:** the three `Layer.provideMerge` sites are
  `DatabaseClientTest`, the workers' pool each `HandledQueue.poll` builds on, and the root of
  `scripts/main.ts` (A20).
- **layers-clients › client-takes-settings-from-its-caller:**
  - `LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY` itself; `layerClientFromKey`
    takes the key, for tests.
  - `DatabaseClient` takes the stack's URL from its caller.
- **error-classes › wire-error-is-a-schema-tagged-error:** the api serves a wire error as it is,
  with its class's status.
- **error-classes › failed-record-keeps-its-text:** a Run keeps its failure's text, and `ApiRun`
  omits it.
- **errors-and-logs › nothing-changed-compares-with-equal:** how tests compare models and errors
  (`docs/knowledge/tooling.md › Tests`).
- **The role table.** The rules name roles; the map says which class plays each, or an agent
  cannot bind a rule to the code:

  | Role in a rule | This application's class |
  |---|---|
  | the unit that owns the records | a `<Model>Store` |
  | a unit no caller answers | a queue message's handler, a process's main |
  | a handler group | the api's routes, the app's queues |
  | a wrap installed under its service's key | a `layerWith<X>` |
  | a failed record | a Run |
  | a piece of a model's rule | a policy's `ensure*` |

---

## 4. Where the two derivations disagreed, and what held

| # | Point | Bottom-up | Top-down | Held, and why |
|---|---|---|---|---|
| 1 | Grain | 35 rules, about one Subject each | 10 rules; rules 4, 9 and 10 bundle 5-8 requirements | Bottom-up, with merges (item 3), giving 33. The output asks for "one requirement, yes/no from a diff". traits.sh splits independent rules (`Trait.ts:77`). Top-down section 5.5 flags its own worth-A combinations |
| 2 | Library check and precedent | two rules | one | Two: independent requirements of worth A and B; a plan can owe one without the other |
| 3 | Principle beside its idiom | `library-function-before-hand-written` + `effect-module-for-the-shape`; `invariant-lives-in-the-type` + `effect-schema-states-the-invariant` | one idiom each | One idiom each. In this group both apply at one diff site, so a break would count twice; bottom-up section 8.2 says so itself |
| 4 | Absence (A) | own idiom | rule 3 + rule 4 | Own rule. The top-down derivation needs rule 3's Applicability plus rule 4, and loses the construction form (`{ note: undefined }`, cast, `!`) entirely |
| 5 | Wire error (A), failed record (A) | own rules | 3 + 10, 10 + 4 | Own rules: worth A would rest on inference |
| 6 | Policy (B) | own rule | 7 + 4 | Own rule: "never adds a part after the preset" and "options only when a second site needs them" appear in no top-down rule |
| 7 | `effectful-function-follows-llms` | LLMS.md's section written into the rule | dropped | Kept in effect-function-form. Top-down derives the whole-result form from "once after the body", which permits `.pipe` after the body, the form `LLMS.md:81` forbids and A17 settled (9/9 decodes are `Effect.fn` arguments) |
| 8 | Tracing criterion | "a service's method, or a function another module calls" | a decision, not a derivation | LLMS.md's own words (`:56`) plus "a service's method always does" (today's text). The rest stays open (section 5.9): bottom-up's extra clause would be a new decision |
| 9 | `variable-named-after-the-span` | span matches variable; suffix clause dropped | dropped whole | Bottom-up: `LLMS.md:68` "The name string should match the function name"; the suffix clause lost to the owner (history 3A row 4) |
| 10 | `service-read-with-yield` | absorbed by the generator idiom | 5 + 2 | The generator idiom. Neither top-down rule 5 nor rule 2 says `yield*` |
| 11 | `failure-raised-with-return` | kept | dropped: tsgo holds it | Kept (`LLMS.md:76`). It fails the paste test without it, since another project may not run tsgo |
| 12 | Service key | idiom, the scope a fact | project fact whole | Idiom. A key string is the lookup (`Context.ts:485,1033`), so a copied key shares a slot without an error; the path form is portable with `@<scope>` |
| 13 | `layer-variant-is-a-static` | idiom | project fact, its placement to design's naming | Idiom. Its form (`layerNoDeps`, `layer`, `layer<Variant>`) is Effect's, and the Effect team names variants so (`test-layer-is-a-layer-test-static`'s quote). It duplicates `naming-groups`' layer sentence: section 5.6 |
| 14 | `provide-from-the-nearest-dependency` | idiom | 5 + 4 | Idiom. Neither top-down rule names `Layer.provide` or `provideMerge` |
| 15 | `json-schema-annotation-on-the-encoded-side` | kept | dropped: "the test catches it" | Kept. That test is the rule's own requirement, and the drop it guards against is silent |
| 16 | `one-frame-takes-the-step` | dropped | absorbed into rule 7 | Dropped: no instance; its requirement is the design group's `what-still-goes` |
| 17 | `utility-types-from-types` | `Types` kept, Simplify dropped | 2 + 4, Simplify included | Bottom-up. Rule 4 never names Simplify, and the code is mixed |
| 18 | Parameters | "at most two positional", kept | count dropped | Kept, worded so the owner's `WebSite({ apiUrl })` (`80afa5ff77`) passes |
| 19 | `log-names-the-work-and-its-outcome` | derived | absorbed by 10 | Absorbed by log-recover-annotate-apart. The bottom-up derivation rested on another rule's Purpose, which binds nothing |
| 20 | `check-is-filter-or-fail` | the module table asked for a *named* predicate | 2 + 5 | "Named" removed from the table. step-used-once decides naming, which ends history 3A row 10 |
| 21 | Repeats inside bottom-up | the generator idiom repeated "one named `yield*` per step" and "a `flatMap` is the next `yield*`"; `error-type…` repeated "settled in its tail" | n/a | Each requirement now sits in one rule: flow-reads-in-run-order, plumbing's Applicability, failures-handled-once-in-a-tail |
| 22 | Builder | split, with a dropped part | 3 + 2 | Combination (invariant-lives-in-the-schema + effect-module-for-the-shape). A builder that only constructs falls to design's `deletion-test` |

**Open, for the owner** (facts are given; I do not decide them):
1. **`Effect.fn` against `Effect.fnUntraced` for a function that is no service's method.** The
   code has both: `queue-poll.ts:101` untraced, `app-env.ts:98` traced (sweep #84). Options:
   - (a) LLMS.md's words as written. Cost: two agents may differ.
   - (b) Bottom-up's "a function another module calls is traced". Cost: a new decision.
   - (c) "Only a service's method is traced". Cost: it changes one site.
2. **error-carries-what-its-readers-read's Applicability.** Three wire errors lack the getter
   (`run.model.ts:65,71`, `identity.model.ts:13`). The Applicability proposed above fits the rule
   to the code; it rests on the unconfirmed No-go "a rule is fitted to the code".
3. **A recovery to a default on one step:** `user-llm-usage-meter.service.ts:71-77`, a
   `catchTag` that prices an unknown model by the defaults.
   - Reading A: that step is "the smallest flow that knows the outcome", so
     failures-handled-once-in-a-tail holds.
   - Reading B: it is mid-flow, so it is a finding.
   - Not written into the basis, as either reading would be a new decision.

---

## 5. Where the cascade model does not fit this group

1. **A general rule must name, by kind, the case it does not cover.** Read alone,
   error-channel-holds-what-callers-settle ("never an empty value") flags the correct code of
   not-found-is-a-value-below-its-reader. The same holds for parameters against pipeable functions
   and for plumbing against a decode the logic reads. So each general rule's Applicability names
   the excluded case by its kind, never by a rule's name. Override A came from exactly this. The
   model fits only if "never lists its exceptions by name" means a rule's name, not the case.
2. **A principle and its idiom can state one requirement twice.** In a group that is all one
   library, both apply at the same diff site, and Claude Code joins them with no precedence. I
   merged two such pairs into idioms. I kept a principle only where its idiom holds Effect-only
   clauses (flow and generator; unit-closes and layer statics). The cost: a Drizzle group that
   wants "a library's function before a hand-written one" must state that principle itself, or
   share one across groups.
3. **A project fact can bind.** The model files a fact as "no rule". Several here are decisions
   with a cost:
   - the Lambda's layer at plan time;
   - the middleware layer's file, forced by a guard;
   - the three allowed `provideMerge` sites;
   - the role table, without which no rule can be bound to a class.

   They need a home that loads where they bind (merged root cause 4), not only a map an agent may
   not open.
4. **Settled exceptions borrow another group's words.** A7 (a piece of a model's rule), A12 and
   A21 (a wrap), and the handler tails (a message handler, an entry) become Applicabilities here.
   So a rule is self-sufficient only together with the design group's vocabulary.
5. **A requirement this project's tools enforce has no layer.** `make lint` holds
   `service-read-with-yield` and part of `subject-is-never-another-call`; tsgo holds
   `failure-raised-with-return`. Pasted elsewhere they are needed, so the requirement stays in
   the portable rule and "a tool checks it here" goes to the facts. The model has no slot for
   "enforced here".
6. **"Two rules never state one requirement" holds per set, not per group.** These design rules
   state the same requirement as a rule of this basis:
   - `naming-groups` › `exported-function-is-a-static-of-its-group` ("a layer is a static on the
     class it provides") and layers-are-statics-of-their-service;
   - `what-still-goes` and the dropped one-frame block;
   - `deletion-test` and the builder.

   Two design rules ask for different code:
   - `one-definition-per-fact` ("a layer is provided once per graph; the outer site provides it")
     against unit-closes-over-its-own-dependencies, where each unit's closed layer provides its
     own;
   - `static-called-by-class-name` ("never `this`") against `Layer.effect(this, this.make)` (A5
     settled it by a boundary in the design rule).

   One group must own each, and the main session's cross-group pass must check it.
7. **A lookup table against one requirement per trait.** effect-module-for-the-shape,
   invariant-lives-in-the-schema and absence-spelled-by-its-kind each answer one yes/no per site
   ("is this the form for its kind?"). traits.sh's decomposability check would still split each
   into its rows, about 30 traits.
8. **An Applicability sometimes says what holds instead.** effect-generator-form's pipe, and the
   chosen layer in layers-are-statics-of-their-service, state a requirement inside a boundary.
   Splitting them out adds two rules. Leaving them breaks "Applicability is where, not what".
9. **A Purpose loses its source.** callback-is-a-lambda and the tracing clause rest on the Effect
   team's guidance. After the paste test, the Purpose keeps the reason without the citation, so
   the reason can no longer be checked from the rule.
10. **A worth-A requirement derived by combination is the goal's weak point.** An implementer and
    a reviewer may derive it differently, so absence, wire errors and failed records keep rules
    of their own. Every combination left in this basis yields a worth-C block, or a C clause of a
    B block, in one step.

## Unverified
- That `annotate` on a check is dropped from the generated document: from today's rule, not run.
- That `Struct.pick` misses a getter: from the record at `docs/knowledge/roadmap.md:880-881`, not
  run.
- That tsgo `missingReturnYieldStar` fires on a bare `yield* new …Error()` (matrix, from its doc).
- That yielding a `Context.Reference` with a default adds no requirement: from today's
  `services.md`, not probed.
- The outcome of the owner's override in spend-limits-5 (`service-method-requires-nothing`). In
  `860de6555b` the agent recommended keeping `R = never`, and the owner overrode it. `LlmCaller`
  is in no source file now (`git log -S` finds it only in the lab docs). The per-call recorder is
  a `Context.Reference` with a default (`kernel/llm/llm-request-usage.ts:27`), which keeps
  `R = never`. What the owner decided is not read.
- Every code count not re-run here is the matrix's.
- No run of two agents on this basis, so it is not shown that they derive the six combinations
  alike.
