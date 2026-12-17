Placement, not rule text: loads on the project's own TypeScript source in every folder that may import Effect, tests included, and never on a vendored library's source; the `paths:` patterns are the project's, kept with its lines and rewritten when the set is pasted elsewhere. Placed as five files of at most 120 lines each: `effect/modules.md` (`effect-module-for-the-shape`, `pipeable-function-takes-its-subject-last`, `pure-code-returns-plain-values`), `effect/schemas.md` (`invariant-lives-in-the-schema`, `absence-spelled-by-its-kind`, `json-schema-annotation-on-the-encoded-side`), `effect/functions.md` (`effect-function-form`, `effect-generator-form`, `callback-is-a-lambda`), `effect/layers.md` (`service-key-is-unique-by-its-path`, `layers-are-statics-of-their-service`, `provide-from-the-nearest-dependency`, `wrap-provides-the-same-tag`), `effect/errors.md` (`wire-error-is-a-schema-tagged-error`, `error-carries-what-its-readers-read`, `log-recover-annotate-apart`, `effect-write-to-its-follow-up-uninterruptible`).

# Effect

The idioms of Effect 4: each adds only the library's form of a principle the set states elsewhere.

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
    a choice over a tagged union's variants `Match.valueTags`, whose arms, keyed by tag, the
    library checks total; a choice of three arms or more over conditions `Match`; sorting and
    extremes `Order`; sameness `Equivalence`, a value with a schema by `Schema.toEquivalence(…)`,
    never `===` on records; merging two values of one type by a rule of how they combine
    `Combiner`, folding many `Reducer`, never an accumulator loop or `reduce`; success or failure
    as data `Result`; text for a log `Formatter`, never `JSON.stringify`; composing `Function`;
  - **types:** a utility type from `Types`, then from the utility-type library the project's
    instructions name; a named type alias whose own expression is a `Pick`, an `Omit`, a
    `Partial` or an intersection of object types wrapped in `Types.Simplify`;
  - **effect operations:** an effect per element of a list `Effect.forEach`, with
    `{ discard: true }` where its results are not read, never `Effect.all` over the list mapped
    to effects; a check on a piped effect's result `Effect.filterOrFail` over a named predicate
    (`(order) => !OrderPolicy.isShipped(order)`); an absence that fails `Effect.fromOption`;
    failures settled by tag `Effect.catchTag` or `catchTags`, kinds under one `reason`
    `Effect.catchReason` or `catchReasons`; a `Cause` read by its predicates and finders, never
    by walking it.
- **Applicability:** code written with Effect; where no Effect module names the shape, plain code
  stands.
  - The language's own operators and property reads (`text.length`, `a + b`, `a < b`) stay, and
    so does a global function no module repeats (`Math.ceil`).
  - A lone default stays `??`; a branch on a `null` that a library returns stays a ternary.
  - A condition whose later part reads what an earlier part proved present
    (`hasProperty(order, 'lines') && hasProperty(order.lines, 'total')`) is one predicate, written
    with `&&`: `Predicate.and` hands its second predicate the first one's input, not its
    narrowed value. A condition over two values (`isDone(a) && isDone(b)`) is no predicate of one.
  - A choice by a literal of a closed set (a status, a stage) is no `Match`: the literal selects
    a row of a table keyed by the set.
  - `Types.Simplify` maps an object type's keys and drops call and construct signatures: an inline
    parameter type, a `satisfies` target, an `interface … extends`, a generic helper's own mapped
    or conditional type, an alias whose own expression is another named generic or a union (its
    members are wrapped each), and an intersection with a type that has signatures or with a
    library's own interface (an `Effect`, a class) take none.
  - A generator returns early on `Option.isSome` or `Option.isNone`, and a condition its body
    tests ends it by an early return, not by `filterOrFail`.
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
  - A union of literals that only checks literals the code writes (`'reply' satisfies Purpose`),
    with no value of it decoded from input or computed at run time, is a type, as the library
    writes its own sets of options; once any value of it is decoded or computed, it is the
    schema's `Literals`.
- **Purpose:** one definition holds for every path that makes the value, a value past its decode
  is known valid, and a subset cannot name a value the set lacks. A constraint kept off the schema
  is checked on one path and skipped on another, which builds an invalid value.
- **Tier:** strict: the check, the brand, the closed set and the default declared on the schema
  (else another path builds an invalid value); form: which spelling holds them (`Schema.brand`,
  `Literals`, `.pick`, the typed list).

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
  - Where the type admits an absence the code knows cannot occur (an element read by index after
    a length check, a value a library types as optional), the value is read as an `Option`
    (`Arr.get`) or narrowed by a check the type checker follows, never by `!` or a cast.
- **Purpose:** `null`, `undefined` and `Option` never stand for each other, so a reader knows
  from the spelling which kind of absence a value has. A key set to `undefined` overwrites a
  present value in a spread, and a cast or `!` that drops an absence the type checker sees fails
  only at run time, where the value is used.
- **Tier:** strict: never `{ key: undefined }` on an object of the codebase's own type, never a
  cast or `!` that drops an absence the type checker sees, and a value always present is
  required; form: the `Option`, absent-key and `UndefinedOr.map` spellings.

### json-schema-annotation-on-the-encoded-side
- **Subject:** an annotation that a generated JSON Schema or API document must carry.
- **Requirement:** it sits on the encoded side: `.annotate` on a schema with no transformation of
  its own, `Schema.annotateKey` on the key of a checked field, `Schema.annotateEncoded` on a
  transformation; a test reads it back from the generated document.
- **Applicability:** schemas a JSON Schema or an API document is generated from.
- **Purpose:** an annotation on a check or on a transformation's decoded side is dropped from the
  document without an error.
- **Tier:** form

### effect-function-form
- **Subject:** a function that returns an effect and is called by its name.
- **Requirement:**
  - It is `Effect.fn('<Holder>.<name>')`, which opens a tracing span, when it is a service's
    method other than a wrap's own implementation of an operation, a handler's operation for one
    route or one message, a status move, the step a wrap adds, or a step a process or a
    deployment runs once from start to end (applying migrations, declaring a stack's resources).
    Every other is `Effect.fnUntraced`, among them a check (a pure business rule that refuses), a
    helper (a function that computes, reads or selects a value for the function that calls it),
    a loop that runs for its process's life (a consumer's poll), a construction (a service's
    `make`, a handler group's builder), a wrap's own implementation of an operation, and a test's
    helper.
  - `<Holder>` is the class or constant that holds the function, left out where none does;
    `<name>` is the operation as its callers call it. The variable that holds the function takes
    the same name, except a reserved word (`const remove = Effect.fn('OrderStore.delete')`) and an
    implementation handed to a builder that installs it under the operation's name, which is
    named for its own act (`const recordCharge = Effect.fn('PaymentGateway.charge')`).
  - Where its type is stated, it is `Effect.fn.Return<A, E, R>` on its generator, never on the
    variable that holds it.
  - Its body is a generator, or a lambda over the one call it starts from; it never only wraps
    and returns `Effect.gen`.
  - What serves its whole result is passed as `Effect.fn`'s further arguments, never as `.pipe`
    on it or around its body. Where the body is a lambda over the one call it starts from, each
    later step that takes only the result before it and the function's arguments (a decode, an
    absence turned into a not-found failure, a response's body read and parsed) is a further
    argument too, in the order they run.
- **Applicability:** inline effect code that no caller calls by name is `Effect.gen`.
  - An operation whose body only builds its answer, a success or a failure of a value it computes
    from its arguments (`Effect.succeed`, `Effect.fail`, `Effect.fromOption`, mapped as it needs)
    or a die for an operation it never serves, and runs nothing else (no read, no write, no call
    of a service, a reference or a client) is a plain function with no span.
  - A middleware's operation, which hands on the effect it wraps with a value provided, adds no
    span: the wrapped handler's span shows the call.
  - A combinator, a function whose subject is an effect and whose body pipes that effect through
    further steps (`(self) => self.pipe(Effect.retry(policy))`), is a step of a pipe, as the
    library's own combinators are, and stays a plain function.
  - An operation written inline in the object a test hands to `Layer.mock`
    (`Layer.mock(OrderStore, { getOne: (where) => … })`) stays a lambda, as the library's own
    example of `Layer.mock` writes it; a double built as a whole implementation, which returns
    its service's shape from a construction, follows this rule as any service does.
  - A function that returns a function, a class, a `Layer` or a stream is outside this rule, even
    where what it returns runs as an effect once yielded. An arrow whose body is `Effect.gen` is
    inside it.
- **Purpose:** one form reads alike everywhere. A trace shows once each operation a caller
  invokes, each status move and each step a process or a deployment runs: a check's failure and a
  helper's work show on the span of the function that runs them, a wrap's own operation calls an
  inner method that opens its own span, and a loop for a process's life would hold one span open
  that long while each piece of work it runs opens its own. The span's name finds the operation
  its caller called, and the stated type sits on the generator, the form the library's own
  guide shows (`function* (n: number): Effect.fn.Return<string, SomeError>`).
- **Tier:** form

### effect-generator-form
- **Subject:** Effect code whose later steps read several earlier values, or that takes a
  service from the context (`yield* OrderStore`).
- **Requirement:** it is a generator (`Effect.gen`, or the body of `Effect.fn`), never
  `Effect.Do`. Each step is a `yield*`. A service is read by `yield*` at the top of the generator
  that uses it, before any other statement, an early return included, never by `use`, `useSync`
  or a combinator over the service. A failure is raised as
  `return yield* new OrderShippedError({ id })`.
- **Applicability:** a function whose every step feeds only the next, and that takes no service
  from the context, is one `pipe` of those steps instead (in an `Effect.fn`, its further
  arguments), unless the pipe costs a cast, an annotation, or a lost error or requirement type,
  or a step reads an argument beside the step before it.
  Calling a method of a service its construction already took is no such read.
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
- **Applicability:**
  - A function named as a whole step of a pipe, the library's or the codebase's
    (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`, `pipe(lines, OrderTotal.build)`),
    is the pipe's own call, and so is a partial call that is a whole step
    (`pipe(price, roundTo(cents))`).
  - An effect handed to a combinator (`Effect.andThen(next)`) is no function.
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
  overloaded or generic one can lose its type parameters; a lambda names at the call what it
  passes.
- **Tier:** strict: never a function whose optional or rest parameter sits where the combinator
  passes an extra argument (a silent wrong value); form: every other callback passed by its name,
  as a partial call or built by a combinator.

### pipeable-function-takes-its-subject-last
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** its options come first and curried, its subject last and alone, so the partial
  call is itself the step (`pipe(price, roundTo(cents))`); `dual` only where both call forms are
  used.
- **Applicability:** only where the partial call reads as a whole step. A function a flow calls
  with its record (`ship(order, carrier)`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.
- **Tier:** form

### pure-code-returns-plain-values
- **Subject:** a computation that cannot fail, reads no service and performs no effect (a
  builder, a mapper, a business rule over values).
- **Requirement:** it returns its value, not an `Effect`.
- **Applicability:** a function whose type another API fixes as effectful (a service's shape, a
  framework's handler) stays effectful, whatever its body.
- **Purpose:** an effect around a value that cannot fail makes every caller yield for nothing and
  hides that the code is pure.
- **Tier:** form

### service-key-is-unique-by-its-path
- **Subject:** the key of a service or of a context reference.
- **Requirement:** it is the package scope the project's instructions name, the folder path of
  the file that declares it from the repository's root, and its name:
  `'@<scope>/<folder>/<Name>'`.
- **Applicability:** services and references the codebase declares, those a test declares
  included; a library's keep the library's keys.
- **Purpose:** the context finds a service by its key string, so two services with one key share
  one slot without an error; a key built from the path is unique and says where to look.
- **Tier:** strict: no two keys equal; form: the path's spelling.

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
  - a variant of it (another implementation, a wrap, a setting read from configuration):
    `static layer<Variant>` (`layerWithLimit`, `layerFromConfig`), and `layer<Variant>NoDeps` for
    its open twin; its double that tests in more than one file use: `static layerTest`, a second
    one `layerTest<Variant>`;
  - a library's client: statics of a class of ours named for that client, one per source of its
    settings, the source named even where there is one (`GatewayClient.layerClientFromConfig`,
    `GatewayClient.layerClientFromToken(token)`, `QueueClient.layerClientFromEnvironment`);
  - a process's assembly: statics of one class of its own named for the process (`ShopApp.layer`,
    the same on every host; `layer<Host>` for a host's variant);
  - a `Layer` no class of ours owns (one for a service declared elsewhere, a library's or a
    contract's middleware, or the group a framework's builder returns): a constant beside the
    code that implements it, named for what it provides (`OrdersHandler`, `AuthMiddlewareLayer`,
    `LogLevelFromConfig`);
  - a part of a process's assembly that a test recomposes: a constant beside the class that
    assembles it (`ShopRoutesLayer`);
  - a test's `Layer` that no class outside the test owns (a double of a library's service, a
    layer of a service the test declares, an assembly of real `Layer`s over doubles), and a
    double one test file or one test assembly builds for its own cases: a constant
    `<Subject>Test`, or `layer<Subject>Test(…)` when it takes options;
  - a `Layer` or a program that runs work: named for that work, never `run`.

  A static `Layer` whose construction takes options is a function of them (`layer(options)`).
- **Applicability:** Effect `Layer`s. A service whose only closed construction is a wrap has no
  `layer`: the wrap's variant keeps its name (`layerWithLimit`) and is not renamed `layer`.
- **Purpose:** the wiring sits with what it builds, a variant beside its class needs no file that
  imports the class back (a cycle), a double sits with what it stands in for, and a runner's word
  never names what it runs.
- **Tier:** form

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
- **Tier:** form

### wire-error-is-a-schema-tagged-error
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class name;
  one that never reaches the wire is a `Data.TaggedError`.
- **Applicability:** errors declared in the codebase; a library's errors stay its own. An error a
  transport only prints as text (a command line's message) is not encoded, so it is a
  `Data.TaggedError`.
- **Purpose:** a wire error is encoded by its schema and served as it is, with the status its
  class carries, and an internal error cannot be encoded by accident.
- **Tier:** strict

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
  - Which key a failure for an absent record carries, and whether it carries one, is outside
    this rule; its text names the key it carries, else what failed.
- **Purpose:** every log and record of the error says what failed and for which record, so the line
  that logs it needs no text of its own; a getter is never encoded, so the wire carries the
  fields alone; a field no reader reads is one more thing to keep in step. An outside client's
  report dropped when its failure is re-typed is lost for good: it is the only evidence of what
  failed outside.
- **Tier:** strict: an error that re-types an outside client's failure keeps the client's report
  as text or `cause` (the only evidence of that failure); form: the record key and the other
  fields, the text's wording and its getter.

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
- **Applicability:** Effect flows.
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
  - A test case that raises a failure to see what the code left behind drops it as its checks
    need: a line there serves no operator.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place, and the level and the text tell the outcome; in a delivery, a defect returns the message
  for redelivery or a dead letter, and an expected failure ends exactly once.
- **Tier:** strict: a delivery handler's tail never swallows a defect (`catchCause`, a catch of
  every error, `ignore`); form: the taps, the levels, the text and where ids are annotated.

### wrap-provides-the-same-tag
- **Subject:** a wrap of an Effect service.
- **Requirement:** it is a `Layer` of the same service's tag, built over the inner
  implementation's open construction (`Layer.provide(this.layerNoDeps)`): it reads that
  implementation by `yield*` and provides the tag again (`OrderAggregator.of({ … })`), so every
  holder of its `Layer` gets the wrapped service and the inner `make` stays unedited.
- **Applicability:** Effect services wrapped for every holder. A unit composed over a service for
  some of its callers is a service of its own, under its own tag.
- **Purpose:** every holder of the wrapped layer gets the behaviour, and the inner implementation
  stays as it was tested; a wrap under another tag leaves every holder of the service's own tag
  unwrapped, with no error.
- **Tier:** strict: the wrap provides the same tag (another tag leaves its holders unwrapped);
  form: the `layerNoDeps` it is built over and the `.of` spelling.

```ts
static readonly layerNoDeps = Layer.effect(this, this.make)

static readonly layerWithLimitNoDeps = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* OrderAggregator
    const orders = yield* OrderStore
    const ensureWithinQuota = Effect.fn('OrderAggregator.ensureWithinQuota')(
      (customerId: CustomerId) => orders.count({ customerId, status: 'placed' }),
      Effect.flatMap((open) => OrderPolicy.ensureWithinQuota(open)),
    )
    const place = Effect.fnUntraced(function* (order: Order) {
      yield* ensureWithinQuota(order.customerId)
      return yield* inner.place(order)
    })
    const reorder = Effect.fnUntraced(function* (order: Order) {
      yield* ensureWithinQuota(order.customerId)
      return yield* inner.reorder(order)
    })
    return OrderAggregator.of({ place, reorder })
  }),
).pipe(Layer.provide(this.layerNoDeps))

// the only closed construction, so no holder reaches the Aggregator without the limit
static readonly layerWithLimit = this.layerWithLimitNoDeps.pipe(
  Layer.provide([OrderStore.layer, OrderLineStore.layer, UnitOfWork.layer]),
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
- **Tier:** strict

## Derived, not written

- A builder that only fills defaults and copies fields: `invariant-lives-in-the-schema` (the
  constructor default) + `effect-module-for-the-shape` (`Struct.pick`).
- A key from outside that picks a row of a total table: the principle of a total table keyed by a
  closed set + `invariant-lives-in-the-schema` (the key decoded against the closed set's schema).
- A piped result's check: `effect-module-for-the-shape` (`filterOrFail` over a named predicate) +
  `callback-is-a-lambda` (the predicate called in a lambda) + the principle that a piece of a
  business rule leaves the flow under a name.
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
  `layers-are-statics-of-their-service` (`layerClientFromConfig` reads it, `layerClientFromToken(token)`
  takes it for tests).
- A message handler's tail: the principle that a unit no caller answers declares no error +
  `log-recover-annotate-apart` (each expected error ended by its tag, a defect let through).
- A test double's name and place: `layers-are-statics-of-their-service` (`layerTest`) + the test
  idiom that a double is a layer given to open constructions.
- A started record ended on an interrupt: `effect-write-to-its-follow-up-uninterruptible` + the
  principle that started work always ends.

## Left out

- **The outer-site provide:** not written; every closed construction provides its own, and
  Effect 4 builds one layer once per memo map.
- **A wire error's exemption from the message getter** ("read by its client alone"): dropped;
  every error class names its key in its text.
- **The generator idiom's code block** about where plumbing sits: dropped, as that is the plumbing
  principle's matter; the failure line stays inline.
- **`<Owner><What>Layer` for every layer constant:** replaced by "named for what it provides".
- **The span bullet of `wrap-provides-the-same-tag`:** moved into `effect-function-form`, its one
  home.
- **`effect-delivery-tail-ends-by-tag` as a rule of its own:** merged into
  `log-recover-annotate-apart` as its delivery bullet.
- **A plain arrow for a one-expression function a caller calls by name:** dropped; such a
  function is `Effect.fnUntraced` as any other.
- **A partial call of a library's data-last function passed as a callback:** dropped; a lambda
  calls it.
- **"A generator body may keep such a step as a statement"** in `effect-function-form`: dropped;
  whether a function is a generator or a pipe is `effect-generator-form`'s alone.
- **The interrupt clause** rests on the pinned Effect source, read, not run: while an interrupt is
  pending in an interruptible region, the run loop pops each catch and tap without calling it,
  and `onError` turns interruptibility off before its handler runs.
- **The blank-line paragraphs of a generator:** stay dropped.
