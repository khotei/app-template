Loads on the project's own TypeScript source in every folder that may import Effect, tests included, and never on a vendored library's source: `paths:` `application/**/*.ts`, `apps/**/*.ts`, `kernel/**/*.ts`, `packages/**/*.ts`, `runtime/**/*.ts`, `scripts/**/*.ts` (one scope for the whole folder; `json-schema-annotation-on-the-encoded-side` and `effect-write-to-its-follow-up-uninterruptible` could move to files of narrower scope, schemas and flows, at no change of text).

# Effect

The idioms of Effect 4: each adds only the library's form of a principle the set states elsewhere.

### effect-module-for-the-shape
- **Subject:** code over a value, or for a purpose, that an Effect module names. An Effect module
  is a namespace the `effect` library exports (`Array`, `Option`, `Struct`).
- **Requirement:** it calls that Effect module's function, never a hand-written equivalent:
  - **over a value:** its type's Effect module (`Array as Arr`, `String as Str`, `Struct`, `Option`,
    `DateTime`, `UndefinedOr`); an `Option` read by its combinators; an append `Arr.append`;
    filter then map `Arr.filterMap`; `flatMap(Option.toArray)` as `Arr.getSomes`; a nested update
    `Optic` or `Struct`, never a spread that rebuilds the nested object; named fields copied by
    `Struct.pick`;
  - **for a purpose:** a condition passed on or named `Predicate`, and a predicate built of two
    predicates `Predicate.and`, never `&&` between them; a check that narrows or maps `Filter`;
    a choice of three arms or more over a tagged union's variants or over conditions `Match`;
    sorting and extremes `Order`; sameness `Equivalence`, a value with a schema by
    `Schema.toEquivalence(…)`, never `===` on records; merging two values of one
    type by a rule of how they combine `Combiner`, folding many `Reducer`, never an accumulator
    loop or `reduce`; success or failure as data
    `Result`; text for a log `Formatter`, never `JSON.stringify`; composing `Function`; a utility
    type from `Types`, then from the project's utility-type library;
  - **effect operations:** an effect per element `Effect.forEach`; a check on a piped effect's
    result `Effect.filterOrFail`, its predicate
    called in a lambda; an absent value that fails `Effect.fromOption`; failures settled by tag
    `Effect.catchTag` or `catchTags`, kinds under one `reason` `Effect.catchReason` or
    `catchReasons`; a `Cause` read by its predicates and finders, never by walking it.
- **Applicability:** code written with Effect; where no Effect module names the shape, plain code
  stands.
  - A lone default stays `??`; a branch on a `null` that a library returns stays a ternary.
  - A choice by a literal of a closed set (a status, a stage) is no `Match`: the literal selects
    a row of a table keyed by the set.
  - A generator returns early on `Option.isSome` or `Option.isNone`, and a condition its body
    tests ends it by an early return, not by `filterOrFail`.
  - A `for … of` around `yield*` stays where the loop exits early.
  - `Struct.pick` copies own fields only: a value a class computes by a getter is set by hand.
  - A test's assertion takes the comparator its runner offers for its kind of value; it is no
    sameness check of the code.
  - An Effect module the project's instructions leave out on purpose is not asked for.
- **Purpose:** each shape is an Effect module's function under another name; that
  function handles every case in one expression and names what it does (a loop's concurrency,
  the tags a catch may settle).

### invariant-lives-in-the-schema
- **Subject:** a constraint on one value: a format, a range, a closed set and its subsets, a brand
  that keeps one identity from mixing with another of the same primitive, a default.
- **Requirement:** it is declared on the value's Effect schema, in the form for its kind, so that
  construction and every decode enforce it:
  - a check is a schema check (`Schema.isTrimmed()`, `Schema.isPattern(…)`);
  - a brand is `Schema.brand`, never the `Brand` module, and a constrained value a port or a use
    case takes (a file name, a size) is branded;
  - a closed set is `Schema.Literals([...])`; a subset tested on a value is `.pick([...])` of it,
    tested with `Schema.is(Subset)`; a list of its members passed on as data is typed against
    the set (`as const satisfies ReadonlyArray<OrderStatus>`);
  - a default is the schema's constructor default, never a builder's.

  A value past its schema's decode is not checked again by hand.
- **Applicability:** a value's own constraints. A rule that relates several records or needs a
  read (a limit across a user's records) is a check in code. A storage's own declaration of a set
  (a database enum, the list an index's predicate reads) takes the storage's form; the row's
  decode carries it into the value's schema.
- **Purpose:** one definition holds for every path that makes the value, a value past its decode
  is known valid, and a subset cannot name a value the set lacks.

### absence-spelled-by-its-kind
- **Subject:** a value that may be absent.
- **Requirement:** each kind of absence has its one spelling:
  - a model's value that may be missing is an `Option`, `Schema.OptionFromNullOr(…)` where the
    row holds `null`; `null` exists only in a row and on the wire;
  - a narrowing a caller may leave out is an absent key (`key?: T`), never an `Option`;
  - an object is built without the key by `UndefinedOr.map`
    (`{ id, ...UndefinedOr.map(note, (note) => ({ note })) }`), never with `{ note: undefined }`,
    a ternary on `undefined`, a cast or `!`;
  - a value always present is a required field, never `?` or `| undefined`.
- **Applicability:** TypeScript under `exactOptionalPropertyTypes`, with Effect's `Option`. A
  library's own types keep the spelling its API demands.
  - An object built as a library's input keeps the spelling the library's type declares: where
    that type admits `undefined` on a key (`key?: T | undefined`), the key may carry `undefined`,
    which the library accepts as no value. An object of the codebase's own type never does, as a
    key set to `undefined` is seen by `in`, by a listing of keys and by a spread, which overwrites
    a present value.
  - The cast and the `!` it bans are those that drop from a value's type an absence the type
    checker sees (`undefined`, `null`, an optional key), by `as`, `!` or a library's own cast. A
    cast that only restores keys a generic type loses, and makes present no key or value the
    checked type held as possibly absent, spells no absence and is outside this rule.
- **Purpose:** `null`, `undefined` and `Option` never stand for each other, so a reader knows
  from the spelling which kind of absence a value has.

### json-schema-annotation-on-the-encoded-side
- **Subject:** an annotation that a generated JSON Schema or API document must carry.
- **Requirement:** it sits on the encoded side: `.annotate` on a schema with no transformation of
  its own, `Schema.annotateKey` on the key of a checked field, `Schema.annotateEncoded` on a
  transformation; a test reads it back from the generated document.
- **Applicability:** schemas a JSON Schema or an API document is generated from.
- **Purpose:** an annotation on a check or on a transformation's decoded side is dropped from the
  document without an error.

### effect-function-form
- **Subject:** a function that returns an effect and is called by its name.
- **Requirement:**
  - It is `Effect.fn('<Holder>.<name>')`, which opens a tracing span, when it is a service's
    method other than a wrap's own implementation of an operation, a handler's operation for one
    route or one message, a status move, the step a wrap adds, or a step a process or a
    deployment runs once from start to end (applying migrations, declaring a stack's resources).
    Every other is `Effect.fnUntraced`: a check (a pure business rule that refuses), a helper (a
    function that computes or selects a value for its caller) that runs inside a traced
    function, a loop that runs for its process's life (a consumer's poll), a construction (a
    service's `make`, a handler group's builder), a wrap's own implementation of an operation, a
    test's helper.
  - `<Holder>` is the class or constant that holds the function, left out where none does;
    `<name>` is the operation as its callers call it. The variable that holds the function takes
    the same name, except a reserved word (`const remove = Effect.fn('OrderStore.delete')`) and an
    implementation handed to a builder that installs it under the operation's name, which is
    named for its own act (`const recordCharge = Effect.fn('PaymentGateway.charge')`).
  - A function another module composes states its type as `Effect.fn.Return<A, E, R>` on its
    generator, never on the variable that holds it.
  - Its body is a generator, or a lambda over the one call it starts from; it never only wraps
    and returns `Effect.gen`.
  - What serves its whole result is passed as `Effect.fn`'s further arguments, never as `.pipe`
    on it or around its body. Where the body is a lambda over the one call it starts from, each
    later step that takes only the result before it and the function's arguments (a decode, an
    absence turned into a not-found failure, a response's body read and parsed) is a further
    argument too, in the order they run; a generator body may keep such a step as a statement.
    A step that reads two earlier results is in a generator body.
- **Applicability:** inline effect code that no caller calls by name is `Effect.gen`.
  - An operation whose body is one constant effect (a fixed answer, a die for an operation it
    never serves) is a plain function with no span.
  - A middleware's operation, which hands on the effect it wraps with a value provided, adds no
    span: the wrapped handler's span shows the call.
  - A function of no kind the Requirement traces, whose body is one expression over the call it
    hands on (`(id: InvoiceId) => bucket.url(InvoiceFile.buildKey(id), lifetime)`), may stay a
    plain arrow wherever it is declared: it adds no step a trace would show. An arrow whose body
    is `Effect.gen` is no such function, and a factory that returns a class is no function that
    returns an effect, even when the class runs as an effect once yielded.
- **Purpose:** one form reads alike everywhere. A trace shows once each operation a caller
  invokes, each status move and each step a process or a deployment runs: a check's failure and a
  helper's work show on the span of the function that runs them, a wrap's own operation calls an
  inner method that opens its own span, and a loop for a process's life would hold one span open
  that long while each piece of work it runs opens its own. The span's name finds the operation
  its caller called, and the stated type sits on the generator, the form the library's own
  guide shows (`function* (n: number): Effect.fn.Return<string, SomeError>`).

### effect-generator-form
- **Subject:** Effect code whose later steps read several earlier values, or that takes a
  service from the context (`yield* OrderStore`).
- **Requirement:** it is a generator (`Effect.gen`, or the body of `Effect.fn`), never
  `Effect.Do`. Each step is a `yield*`. A service is read by `yield*` at the top of the generator
  that uses it, never by `use`, `useSync` or a combinator over the service. A failure is raised
  as `return yield* new OrderShippedError({ id })`.
- **Applicability:** a function whose every step feeds only the next, and that takes no service
  from the context, is one `pipe` of those steps instead (in an `Effect.fn`, its further
  arguments), unless the pipe costs a cast, an annotation, or a lost error or requirement type,
  or a step reads an argument beside the step before it.
  Calling a method of a service its construction already took is no such read.
- **Purpose:** the flow reads top to bottom, TypeScript knows the body stops at a raised failure,
  and a dependency shows where it is read.

### callback-is-a-lambda
- **Subject:** a function passed to a combinator, which the combinator calls on each value or
  outcome it handles (a map, a catch's handler, a predicate).
- **Requirement:** it is written at the call: a lambda (`Effect.flatMap((row) => decode(row))`),
  or a named function expression whose name says what a lambda would not. It is never a function
  passed by the name it is declared under elsewhere, nor one built by `flow`.
- **Applicability:**
  - A function named as a whole step of a pipe, the library's or the codebase's
    (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`, `pipe(lines, OrderTotal.build)`),
    is the pipe's own call.
  - An effect handed to a combinator (`Effect.andThen(next)`) is no function.
  - A partial call of a library's data-last function (`Arr.map(lines, Arr.take(2))`) keeps its
    generics and may be passed as it is.
  - An implementation handed over as an operation of a service's shape, or to a builder that
    installs it as a method, is no callback.
- **Purpose:** a function passed by its name can lose its generics where it has overloads or
  optional parameters, infers worse and leaves a poorer stack trace; the library's authors advise
  against such tacit use.

### pipeable-function-takes-its-subject-last
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** its options come first and curried, its subject last and alone, so the partial
  call is itself the step (`pipe(message, encode(codec))`); `dual` only where both call forms are
  used.
- **Applicability:** only where the partial call reads as a whole step. A function a flow calls
  with its record (`ship(order, carrier)`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.

### pure-code-returns-plain-values
- **Subject:** a computation that cannot fail, reads no service and performs no effect (a
  builder, a mapper, a business rule over values).
- **Requirement:** it returns its value, not an `Effect`.
- **Applicability:** a function whose type another API fixes as effectful (a service's shape, a
  framework's handler) stays effectful, whatever its body.
- **Purpose:** an effect around a value that cannot fail makes every caller yield for nothing and
  hides that the code is pure.

### service-key-is-unique-by-its-path
- **Subject:** the key of a service or of a context reference.
- **Requirement:** it is the package scope, the folder path of its file from the repository's
  root, and its name: `'@<scope>/<folder>/<Name>'`.
- **Applicability:** services and references the codebase declares; a library's keep the
  library's keys.
- **Purpose:** the context finds a service by its key string, so two services with one key share
  one slot without an error; a key built from the path is unique and says where to look.

### layers-are-statics-of-their-service
- **Subject:** the name and the place of an Effect `Layer`, and of a program a host runs.
- **Requirement:** each `Layer` sits and is named by its kind:
  - a service of ours: statics of its class, `layerNoDeps = Layer.effect(this, <its
    construction>)` (`this.make` where the class declares one) with every dependency open, and
    `layer = this.layerNoDeps.pipe(Layer.provide([...]))` closed over it; a service whose every
    dependency stays open in every construction (it reads none, or only what the composition
    root provides: a client, a platform service, a per-stage setting, an implementation the
    process picks) has `layer = Layer.effect(this, <its construction>)` alone, never a
    `layerNoDeps` equal to it;
  - a variant of it (another implementation, a wrap, a setting read from configuration, a test's
    double): `static layer<Variant>` (`layerWithLimit`, `layerFromConfig`, `layerTest`), a
    function when it takes options, and `layer<Variant>NoDeps` for its open twin;
  - a library's client: statics of a class of ours named for that client, one per source of its
    settings (`GatewayClient.layerClientFromConfig`, `GatewayClient.layerClientFromKey(key)`);
  - a process's assembly: statics of one class of its own named for the process (`ShopApp.layer`,
    the same on every host; `layer<Host>` for a host's variant);
  - a `Layer` no class of ours owns (one for a service declared elsewhere, a library's or a
    contract's middleware, or the group a framework's builder returns): a constant beside the
    code that implements it, named for what it provides (`OrdersHandler`, `AuthMiddlewareLayer`,
    `LogLevelFromConfig`);
  - a part of a process's assembly that a test recomposes: a constant beside the class that
    assembles it (`ShopRoutesLayer`);
  - a test's assembly of real `Layer`s over doubles: a constant `<Subject>Test`, or
    `layer<Subject>Test(…)` when it takes options;
  - a `Layer` or a program that runs work: named for that work, never `run`.
- **Applicability:** where a wrap every host takes is a unit's only closed construction, the
  wrap's variant stands in for `layer`, and no `layer` stands beside it.
- **Purpose:** the wiring sits with what it builds, a variant beside its class needs no file that
  imports the class back (a cycle), a double sits with what it stands in for, and a runner's word
  never names what it runs.

### provide-from-the-nearest-dependency
- **Subject:** how Effect `Layer`s are provided to each other.
- **Requirement:** a chain of `Layer.provide`, from the nearest dependency outward.
  `Layer.provide([a, b])` is only for siblings that cannot feed each other. `Layer.provideMerge`
  is only where the consumer also reads what it provides: a client it opens transactions on or
  builds services on per run, a test's `Layer` whose cases read what it merges, a composition root
  whose runner reads the same services.
- **Applicability:** Effect `Layer`s. Services set side by side, none feeding another, are merged
  (`Layer.mergeAll`), which provides nothing.
- **Purpose:** `Layer.provideMerge` publishes internals, and a chain reads in the order `Layer`s
  build.

### wire-error-is-a-schema-tagged-error
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class name;
  one that never reaches the wire is a `Data.TaggedError`.
- **Applicability:** errors declared in the codebase; a library's errors stay its own. An error a
  transport only prints as text (a command line's message) is not encoded, so it is a
  `Data.TaggedError`.
- **Purpose:** a wire error is encoded by its schema and served as it is, with the status its
  class carries, and an internal error cannot be encoded by accident.

### error-carries-what-its-readers-read
- **Subject:** an error class. Its readers are the branches that settle it and the people who read
  its text: an operator, the person who runs the deployed system and reads its logs and records,
  or a user a transport prints it to.
- **Requirement:**
  - It carries the record key of the operation that failed and the fields its readers read (a
    branch that settles it, or its text for an operator or a user), nothing else.
  - Its text is a sentence that names that record key, by a getter on the field its reader reads:
    `message` for an operator, a wire error included
    (`` override get message() { return `no invoice ${this.id}` } ``), or the field of its own
    that a transport prints to a user (a command line's user message).
  - An error that re-types an outside client's failure carries the client's report: its text as
    `message`, or its error as `cause`.
- **Applicability:** errors declared in the codebase.
  - An operation that acts on no one record has no record key; its error's text names what
    failed.
  - A refusal sent back to the caller whose own identity is the record key may leave that key
    out of its fields and its text: the caller holds it.
- **Purpose:** every log and record of the error says what failed and for which record, so the line
  that logs it needs no text of its own; a getter is never encoded, so the wire carries the
  fields alone; a field no reader reads is one more thing to keep in step.

### log-recover-annotate-apart
- **Subject:** the logging, recovery and annotation of failures in an Effect flow.
- **Requirement:**
  - A failure the flow passes on is logged, if at all, by a tap (`Effect.tapError`,
    `Effect.tapCauseIf`) that passes it as the line's `Cause`; a tap settles nothing.
  - Recovery is a `catch*`. A catch that settles a failure into an outcome no caller receives as
    its answer (a delivery's end, a skipped step) logs each outcome in its own case, at that
    outcome's level, with a text that names the work and its outcome alone, never what went
    wrong, which the error's own text says:
    `Effect.catchTags({ OrderShippedError: (error) => Effect.logInfo('shipment skipped', Cause.fail(error)) })`.
  - A delivery handler's tail ends each expected error by its tag (`Effect.catchTags`) and lets a
    defect through: never `Effect.catchCause`, `Effect.catchDefect`, a catch of every error, or
    `Effect.ignore`.
  - The ids every line of a flow shares are annotated once, at its end (`Effect.annotateLogs`); a
    value only one line names is annotated on that line.
- **Applicability:**
  - Outside a delivery handler's tail, a failure no one waits on may end by `Effect.ignore`: with
    `{ log, message }`, as any catch whose outcome no caller receives logs; bare only where a
    loop repeats the step that failed.
  - The transport's own consumer, which runs a handler on each delivery and returns a failed one
    for redelivery, is no delivery handler.
  - A catch that turns a failure into an answer its caller receives (an absence into an empty
    value, an unknown caller into a new record, a refused send into the record's failed status),
    wherever it sits in the flow, is asked for no line.
  - A failure the code that passed it on already logged still gets the outcome's line of a catch
    that drops it; that line names the outcome alone.
  - An interrupt from outside skips every catch and tap of an interruptible region; where it is
    logged, a finalizer logs it (`Effect.onErrorIf((cause) => Cause.hasInterrupts(cause), …)`).
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place, and the level and the text tell the outcome; in a delivery, a defect returns the message
  for redelivery or a dead letter, and an expected failure ends exactly once.

### wrap-provides-the-same-tag
- **Subject:** a wrap of an Effect service.
- **Requirement:** it is a `Layer` of the same service's tag, built over the inner
  implementation's open construction (`Layer.provide(this.layerNoDeps)`): it reads that
  implementation by `yield*` and provides the tag again (`OrderAggregator.of({ … })`), so every
  holder of its `Layer` gets the wrapped service and the inner `make` stays unedited.
- **Applicability:** Effect services wrapped for every holder. A unit composed over a service for
  some of its callers is a service of its own, under its own tag.
- **Purpose:** every holder of the wrapped layer gets the behaviour, and the inner implementation
  stays as it was tested.

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)

static readonly layerWithLimitNoDeps = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* OrderAggregator
    const orders = yield* OrderStore
    const ensureBelowLimit = Effect.fn('OrderAggregator.ensureBelowLimit')(
      (customerId: CustomerId) => orders.count({ customerId, status: 'placed' }),
      Effect.flatMap((open) => OrderPolicy.ensureBelowLimit(open)),
    )
    const place = Effect.fnUntraced(function* (order: Order) {
      yield* ensureBelowLimit(order.customerId)
      return yield* inner.place(order)
    })
    const reorder = Effect.fnUntraced(function* (order: Order) {
      yield* ensureBelowLimit(order.customerId)
      return yield* inner.reorder(order)
    })
    return OrderAggregator.of({ place, reorder })
  }),
).pipe(Layer.provide(this.layerNoDeps))

// the only closed construction, so no holder reaches the Aggregator without the limit
static readonly layerWithLimit = this.layerWithLimitNoDeps.pipe(
  Layer.provide([OrderStore.layer, OrderLineStore.layer, Transaction.layer]),
)
```

### effect-write-to-its-follow-up-uninterruptible
- **Subject:** an Effect flow that writes a status a later step must follow up: a commit and the
  send that announces it, a start and the tail that ends its work.
- **Requirement:** the region from that write through its follow-up is uninterruptible as a
  whole: `Effect.uninterruptible` is the last argument of the flow's `Effect.fn`, a long outside
  call inside it is `Effect.interruptible` on its own, and the tail that ends started work
  (`Effect.onError`) wraps every step after the start.
- **Applicability:** Effect code that follows up a write; a flow with nothing after its write
  needs none. A start's own read and write sit inside the region of the flow that calls them.
- **Purpose:** an interrupt (a shutdown, a timeout, a caller's abort) waits for the region to
  end, so it never lands between a write and its follow-up; only the long call stays cancellable.

## Derived, not written

- A builder that only fills defaults and copies fields: `invariant-lives-in-the-schema` (the
  constructor default) + `effect-module-for-the-shape` (`Struct.pick`).
- A key from outside that picks a row of a total table: the principle of a total table keyed by a
  closed set + `invariant-lives-in-the-schema` (the key decoded against the closed set's schema).
- A piped result's check: `effect-module-for-the-shape` (`filterOrFail`, predicate in a lambda) +
  the principle that a piece of a business rule leaves the flow under a name.
- An absence that fails, then recovered: `effect-module-for-the-shape` (`Effect.fromOption`) + the
  principle that each failure is settled once, in a tail, never turned back into an `Option`.
- A decode whose result a generator's later step reads: `effect-generator-form` (its own
  `yield*`) + the principle that plumbing sits on the step it serves.
- Plumbing over a method's whole result: `effect-function-form` (further arguments) + the same
  plumbing principle.
- A service built beside its declaration: the principle that a composed function states its type
  (the shape) + `layers-are-statics-of-their-service` (`Layer.effect(this, this.make)`).
- A wrap's spans: `wrap-provides-the-same-tag` + `effect-function-form` (its added step traced,
  its own operations untraced).
- A library client's secret: the principle that a setting is supplied by the first who knows it +
  `layers-are-statics-of-their-service` (`layerClientFromConfig` reads it, `layerClientFromKey(key)`
  takes it for tests).
- A message handler's tail: the principle that a unit no caller answers declares no error +
  `log-recover-annotate-apart` (each expected error ended by its tag, a defect let through).
- A test double's name and place: `layers-are-statics-of-their-service` (`layerTest`) + the test
  idiom that a double is a layer given to open constructions.
- A started record ended on an interrupt: `effect-write-to-its-follow-up-uninterruptible` + the
  principle that started work always ends.

## Left out

- **The outer-site provide** (DS hand-off, owner point P10): not written, as the allocation's code
  form says; every closed construction provides its own, and Effect 4 builds one layer once per
  memo map.
- **The fitted exemption of `error-carries-what-its-readers-read`** ("a wire error a handler
  returns and no tail logs is read by its client alone", owner point P6): dropped; the rule
  follows the code's majority (10 of the 13 error classes under `application/` have the getter).
- **The generator idiom's code block** (`orders.getOne(where).pipe(Effect.retry(schedule))`, CG
  defect 4): dropped with its `policy` word. It showed where plumbing sits, which is the plumbing
  principle's matter, not the generator's form; the failure line stays inline.
- **`<Owner><What>Layer` for every layer constant** (from `effect-layer-names`): replaced by
  "named for what it provides". The code's constants for groups, middleware and a library's
  reference do not end in `Layer` (`ChatHandler`, `MinimumLogLevelFromConfig`), and "owner" keeps
  only the person's sense.
- **The span bullet of `wrap-provides-the-same-tag`** (RD A13, RC S17): moved into
  `effect-function-form`, its one home.
- **`effect-delivery-tail-ends-by-tag` as a rule of its own:** merged into
  `log-recover-annotate-apart` as its delivery bullet, as the allocation says.
- **Probe P4 left open as a probe:** the interrupt clause rests on the pinned source, read, not
  run. While a fiber holds an interrupt and is interruptible, the run loop pops every failure
  continuation (each catch and tap) without calling it
  (`repos/effect/packages/effect/src/internal/core.ts:640-655`), while `onError`'s continuation
  turns interruptibility off first and so runs (`internal/effect.ts:4309-4313`). So the clause
  is written for an interruptible region only.
- **`Types.Simplify` on built types** and the blank-line paragraphs of a generator: stay dropped,
  as the basis dropped them.
