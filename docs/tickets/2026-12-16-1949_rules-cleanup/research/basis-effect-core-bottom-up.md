# Basis, bottom-up: group effect-core

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` (`docs/rules-cleanup`), read-only.
Inputs: the 12 files whole (59 `###` blocks, 754 lines), `matrix-effect-core.md`, `portability-effect-core.md`, `merged.md` (A7, A12, A16, A17, A18, A19, A20, A21, L6, the "contradicts a resolution" list), `format.md`.
Checked at the source for this derivation:
- `repos/effect/LLMS.md:14-17,51-85`: `Effect.fn("name")` "when tracing is useful", `Effect.fnUntraced` otherwise; "The name string should match the function name"; "Do not use .pipe with Effect.fn"; "Always return when raising an error"; "Avoid functions that only wrap and return `Effect.gen`".
- `repos/effect/packages/effect/src/Context.ts:485,1033`: a context is a `ReadonlyMap<string, any>` looked up by `key.key`, so two services with one key string share one slot.
- `repos/effect/packages/effect/src/` holds `UndefinedOr.ts`, `Optic.ts`, `Reducer.ts`, `Combiner.ts`, `Formatter.ts`, `Filter.ts`; `kernel/data/data-where.ts:1,47-48` uses `UndefinedOr.map` (A16's form).
- `docs/knowledge/roadmap.md:880-881`: `Struct.pick` "returned `{}` for an `LlmError`'s `message`" (a getter on the prototype).

Method as briefed: each block stripped to one bare requirement, clustered by what it protects, one general rule per cluster, each member then absorbed, derived from two rules, kept as a narrower rule, moved to project facts, or dropped with a reason.

## 1. Bare requirements, clustered by what they protect

| Cluster (what it protects) | Members (bare requirement) |
|---|---|
| K. The library as it is, not as remembered | C1 check an Effect API at its source; C2 check any other package at its source; C6 copy a precedent's mechanisms |
| R. What a library already holds is not rewritten | C3 use the module named for the value or purpose; C4 native shapes map to modules; C5 utility types from the library; S5 read an Option by its combinators; S6 a loop of effects is `forEach`; S7 a check on a result is `filterOrFail`; FA6 inspect a Cause by its predicates; EL4 sameness by the model's equivalence |
| T. An invariant is enforced in one place, by the type | SC1 invariant in the schema; SC2 brands by `Schema.brand`, constrained inputs branded; SC4 closed set is literals, subset by pick; SC5 one spelling per kind of absence; SC3 annotations survive into the generated document; S8 a key-varying rule is a total table; S3 a default is the schema's |
| S. A signature tells the caller the truth | S1 at most two positional; S2 smallest whole value; B2 pipeable functions take the subject last; F4 cross-module functions state their return; F5 pure code returns a value; SV4 methods require nothing |
| F. A flow reads as its steps, in run order | S4 a flat generator; K1 logic in a generator, plumbing piped; F2 whole-result plumbing as `Effect.fn` arguments; K4 no call as another's subject; K2 a step used once stays inline; K3 a service read by `yield*`; FA2 a failure raised with `return`; B1 callbacks are lambdas; K5 shared plumbing as parts and a preset; F1 one form of effectful function; F3 the variable named after the span; B3 one frame takes the varying step |
| D. Dependencies are wired once, beside the unit | SV1 a service only for what the context gives; SV3 no port before a second implementation; SV5 a key that names its folder; SV6 declared with its Shape; L1 a layer closes its dependencies; L2 a handler group provides its services; L3 variants as statics; L4 provide from the nearest dependency |
| C. A setting is read where its value is known | SV2 the ladder by who knows it; LC1 a client takes settings from its caller |
| E. A failure reaches exactly the caller that settles it | FA1 a refusal is a typed failure; FA3 not-found is a value below its reader; FA4 failure and Option cross once; FA5 an unsettled client failure is a defect; E2 a class per settlement; E3 the error type is exactly what the body raises; E5 one name per failure; EL3 handled once, in a tail |
| O. An operator can read what failed, a client cannot | E1 wire errors are schema errors; E4 the message names the key; E6 a failed record keeps its text; EL1 log, recover, annotate apart; EL2 the log line names work and outcome |

## 2. The basis

35 rules: 20 principles, 15 idioms (Effect, with TypeScript where the idiom is the language's). Every rule below is written to the paste test: no link, no path, no symbol of this application; examples use `Order`, `Payment`, `Invoice`.

### Principles

#### library-api-checked-at-its-source
- **Subject:** an API of a library a plan or code names.
- **Requirement:** it is checked against the source of the version the project installs (its code, its own guides and migration notes), never recalled from memory.
- **Applicability:** every package from outside the codebase, in a plan as in code. Not the codebase's own modules, which are read where they are declared.
- **Purpose:** a library's API changes between major versions; a name remembered from an older one fails to compile at best and compiles with other behaviour at worst.

#### new-abstraction-copies-its-precedent
- **Subject:** a new abstraction other code plugs into: a registry or group of handlers, a builder, a family of errors, a client.
- **Requirement:** before it is drafted, the nearest construct in the libraries the project uses is found, and its mechanisms are listed (what it brands, what it refuses at compile time, which context it captures at build and which per run, what its error says when a piece is missing, what it provides itself); the design copies each one or states why it departs.
- **Applicability:** not a function over one value, nor a kind of unit whose form a rule already fixes (a service, a layer, a schema, an error class). When nothing is found, the design names what was searched.
- **Purpose:** a precedent copied by name only reopens the holes its mechanisms close, which the library has already paid for.

#### library-function-before-hand-written
- **Subject:** code that does what a library in use names: a fold, a filter then map, a nested update, a comparison, an ordering, a merge, a check, a loop of effects, a walk of a library's structure, text for a log, a utility type.
- **Requirement:** it calls the library's named function or type, never a hand-written equivalent (an accumulator loop, a spread that rebuilds a nested object, `===` on records, a walk of a library's internal structure, `JSON.stringify` into a log).
- **Applicability:** a lone default stays `??` and a null branch a ternary; where no library in use names the shape, plain code stands. A library's field picker copies own fields only: a value a class computes by a getter is set by hand.
- **Purpose:** what a library holds, tested and named, is not written again, and its name tells the reader the shape at once.

#### invariant-lives-in-the-type
- **Subject:** a constraint a value must meet: a format, a range, a closed set, whether it may be absent, an identity that must not mix with another of the same primitive, a default.
- **Requirement:** it is stated in the value's type or schema, so that constructing the value and decoding it both enforce it; data from outside (a request, a row, a setting, a name in configuration) enters through that decode once, at the entry, and is not checked again by hand further in.
- **Applicability:** a value's own constraints. A rule that relates several records or needs a read (a limit across an owner's records) is a check in code.
- **Purpose:** one place enforces the constraint for every path that makes the value, and a value past the entry is known valid.

#### variation-by-a-closed-key-is-a-total-table
- **Subject:** behaviour or a value that varies by a key from a closed set (a stage, a status, a kind, a mode).
- **Requirement:** a table keyed by the set's literal union and checked total (`as const satisfies Record<Stage, Row>`), built from the list that defines the keys, its rows' types stated in full (never `unknown`); the varying part is data in a row (a level, a limit), not a choice between two functions or a chain of `if`s.
- **Applicability:** only where a closed key selects the variant. A step each caller writes for itself over open data is no row of a table.
- **Purpose:** a new key fails typecheck until its row exists, and so does a wrong name.

#### parameters-readable-at-the-call
- **Subject:** a function's parameters.
- **Requirement:** the smallest whole values that hold what it reads (the nested record, not its holder), at most two positional; a third parameter or any flag goes into one trailing options object, destructured where it is taken: `cancelOrder(order, { reason, refund })`.
- **Applicability:** more positional parameters where distinct branded types tell them apart. A function written to be one step of a pipe orders its parameters for that.
- **Purpose:** a call reads without its signature, two arguments of one type cannot swap unseen, and any caller holding the value can call it.

#### boundary-function-states-its-type
- **Subject:** the return type of a function another module composes.
- **Requirement:** stated in full in its declaration, its failures and requirements included where the type carries them.
- **Applicability:** a helper used inside its own module, or a function whose type another API checks where it is registered, stays inferred.
- **Purpose:** a change of the body that changes its failures or requirements fails at the function, not at a caller in another module.

#### flow-reads-in-run-order
- **Subject:** business logic: a body whose later steps read earlier values.
- **Requirement:** a flat sequence of steps in the order they run, one step per line with its value named, guards as early exits; no nested ternary, and no call takes another call's result as its subject.
- **Applicability:** a one-step transformation is one expression. What serves a step without being logic (encoding, retries, logging) is not a step.
- **Purpose:** the logic reads top to bottom, a step a line, not inside out.

#### plumbing-sits-on-the-step-it-serves
- **Subject:** what serves a step without being business logic: encoding, decoding, error mapping, logging, retries, timeouts, a transaction, tracing.
- **Requirement:** attached to the step it serves, or to the function as a whole when it serves the whole result; never a wrapper call around the step (`withRetry(step)`), never a branch in the logic (`if (…) return die(…)`).
- **Applicability:** a call that makes a new value the logic then reads is a step, not plumbing.
- **Purpose:** the logic reads as its steps, and what serves one step sits on that step.

#### policy-is-parts-and-a-preset
- **Subject:** plumbing that the call sites of one client or flow need in different sets: a retry, an error mapping, a check of the result, a value provided to the calls under it.
- **Requirement:** each part is a function of its own from a step to a step, one purpose each, its type stated so that each part takes what the one before leaves and a wrong order fails to compile; the default set is a preset that applies the parts in their one valid order; a site takes the preset or lists the parts it needs, never a flag on a shared function, and never adds a part after the preset.
- **Applicability:** plumbing two or more sites share. One site writes its combinators in place. A part takes options only when a second site needs another value; a list two sites share becomes a second preset.
- **Purpose:** a site changes its behaviour by the list it writes, and a part changes in one place for every site that lists it.

#### step-used-once-stays-in-its-flow
- **Subject:** where a step of a flow is written.
- **Requirement:** a step used once stays in the flow that orders it: statements in the body, or a named function expression in the pipe when its name says what a lambda would not; a step used in two places becomes a declaration.
- **Applicability:** a piece of a model's rule (a check, a limit) leaves the flow under a name in its model's group however few its callers, and so does a recovery at a flow's tail.
- **Purpose:** the flow reads whole, without a jump to a name used once.

#### service-only-for-what-the-context-gives
- **Subject:** whether a unit is a context service or a plain function or constant.
- **Requirement:** a service only when the context gives its holders something an import cannot: an implementation a test or a second host stands in for, one build shared by every holder (a client), a unit that reads other services when it is built, or a value a caller provides to the calls beneath it, with a default where none is provided; anything else is a plain function or constant.
- **Applicability:** every unit a module declares.
- **Purpose:** each kind is something only the context gives; anything else in the context adds a provide and a name for nothing.

#### no-interface-before-a-second-implementation
- **Subject:** a service over a client (a language model, a bucket, a payment gateway).
- **Requirement:** no separate interface in front of its one implementation: it is its own class with its construction, and a test provides a construction of that class; the interface comes with the second real implementation.
- **Applicability:** a generic base that several modules extend, each under its own key, is no interface over one implementation.
- **Purpose:** an interface over one implementation repeats its methods and gains no substitution a test does not already have.

#### unit-closes-over-its-own-dependencies
- **Subject:** where a unit's dependencies are provided.
- **Requirement:** a unit takes its dependencies when it is built, so its operations require nothing of their callers; its closed construction provides the units it is composed over, each by its own closed construction, and its open twin leaves them for a test's doubles; an entry point provides only what no unit builds for itself (clients, the host's resources, the implementation the process picks).
- **Applicability:** an implementation the process picks, a platform service and a client stay open in every construction over them. A unit every host must take wrapped has the wrap as its only closed construction. An operation that is handed an effect passes that effect's requirements through and adds none.
- **Purpose:** the wiring sits with the unit, so no entry point repeats the graph, no caller inherits a unit's dependencies, and a test of one unit reaches nothing past its doubles.

#### setting-read-by-who-knows-it
- **Subject:** a value code reads that is not its argument: a limit, a timeout, an address, a key, a level.
- **Requirement:** placed by the first who knows it: the code (a limit, a model's name) → an argument, or a provided value with its default; the owner, per stage → a setting the unit's own construction reads, declared beside it; the deployment stack or host (an address, a queue's URL) → passed in by the root that receives it; nobody but the operator (a secret, a log level) → configuration read where it is used.
- **Applicability:** a reusable client takes every value the stack or host knows from its caller (options, or configuration values the caller names), never by a variable name of its own; a secret only the operator knows is read by the client's own construction, which also offers a variant that takes the value, for tests.
- **Purpose:** a configuration read of a value the stack knows reads it where the code runs, which may not be where the stack set it; a client that names no variable stays reusable and testable.

#### error-channel-holds-what-callers-settle
- **Subject:** a failure: a refused operation, a client's error, a stored value that no longer decodes.
- **Requirement:** a failure some caller settles (fails a record, answers a status, chooses another path) is a typed failure, one class per distinct settlement, raised after the call's own retries; a failure no caller settles is a defect where it is read; never a `throw`, and never an empty "nothing" that carries no reason.
- **Applicability:** an answer that may be empty (a lookup that finds nothing) is no refusal; whether it fails is decided above the source.
- **Purpose:** only a failure some branch reads is typed, a settled failure is never a defect retried forever, and a refusal carries its reason to the caller and the log.

#### not-found-is-a-value-below-its-reader
- **Subject:** an absence from a repository, a port or another data source.
- **Requirement:** the source returns it as a value (an empty `Option`, an id left out); the unit that owns the records turns it into one not-found failure carrying the key of its read alone, the same failure whichever key the read takes.
- **Applicability:** a read by a credential fails without the key, which must not echo the credential.
- **Purpose:** the store answers what it holds, and the unit that owns the records says what an absence means.

#### error-type-is-exactly-what-it-raises
- **Subject:** the declared error type of an operation a caller calls.
- **Requirement:** the union of exactly the distinct failures its body raises, each one flat class of its own, declared beside its model and raised as it is, never wrapped in another; a unit no caller answers (a message handler, a program's main) declares none, each failure settled or made a defect in its tail; never `unknown` or `any` in the error type.
- **Applicability:** one error whose `reason` is a union of kinds from one source is right where the kinds share fields or behaviour and some caller handles them as one. A wrap installed on its service's own key declares the failures it adds on the service's shared shape.
- **Purpose:** a signature names what its caller must settle, so a new failure is a compile error at each entry that leaves it out.

#### failures-handled-once-in-a-tail
- **Subject:** where a flow handles its failures.
- **Requirement:** each failure once, in a tail at the end of the smallest flow that knows what it means for the outcome, beside the logic it ends; never mid-flow. A service fails its own record and passes the failure on; what a request or a delivery makes of it (a status, a skip, a log level) is its entry's tail.
- **Applicability:** a request handler passes the failures its endpoint declares as they are; a unit no caller answers settles each one in its own tail.
- **Purpose:** the main path reads as if nothing fails, with no branch around a failure.

#### failed-record-keeps-its-text
- **Subject:** a stored record of work that failed.
- **Requirement:** it keeps the full text of what ended it, for operators, and every shape served to a client omits it.
- **Applicability:** records that store a failure's outcome; not a log line, which carries the failure as it is.
- **Purpose:** an operator reads the cause on the record, and no client sees internal detail.

### Idioms (Effect)

#### effect-module-for-the-shape
- **Subject:** code over a value, or for a purpose, that a module of Effect names.
- **Requirement:** the module named for it: over a value, its type's module (`Array as Arr`, `String as Str`, `Struct`, `Option`, `DateTime`, `UndefinedOr`); a condition `Predicate` (two joined by `Predicate.and`, not an inline `&&`); a check that narrows or maps `Filter`, filter then map `Arr.filterMap`, `flatMap(Option.toArray)` `Arr.getSomes`; three arms or more `Match`; sorting and extremes `Order`; sameness `Equivalence`, a value with a schema by its schema's (`Schema.toEquivalence`), never `===`; merging two `Combiner`, folding many `Reducer`; a nested update `Optic`; copying named fields `Struct.pick`; success or failure as data `Result`; text for a log `Formatter`; composing `Function`; an effect per element `Effect.forEach` (`{ discard: true }` when nothing returns); a check on a piped effect's result `Effect.filterOrFail` over a named predicate; an absent value that fails `Effect.fromOption`; an `Option` read by its combinators; failures settled by tag `Effect.catchTag`/`catchTags`, kinds under one `reason` `Effect.catchReason(s)`; a `Cause` by its predicates and finders; a utility type from `Types`, then type-fest.
- **Applicability:** code written with Effect. A `for … of` around `yield*` stays where the loop exits early; a generator may return early on `Option.isSome`/`isNone`; a guard in a generator's body is that body's early return.
- **Purpose:** each shape is a module's function under another name; the module's function handles every case in one expression and names what it does (a loop's concurrency, a check's rule, the tags a catch may settle).

#### effect-schema-states-the-invariant
- **Subject:** a constraint written with Effect Schema.
- **Requirement:** a check is a schema check (`Schema.isTrimmed()`, `Schema.isPattern(…)`); a brand is `Schema.brand`, never the `Brand` module, and a constrained value an operation takes (a file name, a size) is branded; a closed set is `Schema.Literals([...])`, a subset `.pick([...])` of it, tested with `Schema.is(Subset)`; a field's default is the schema's constructor default, not a builder's.
- **Applicability:** Effect Schema models and values. A builder stays only for a rule of its own beyond construction.
- **Purpose:** the constructor, every decode and the wire agree on one schema, and a subset picked from a set cannot name a value the set lacks.

#### json-schema-annotation-on-the-encoded-side
- **Subject:** an annotation a generated JSON Schema or API document must carry.
- **Requirement:** it sits on the encoded side: on the key of a checked field (`annotateKey`), or as `annotateEncoded` on a transformation; its test reads it back from the generated document.
- **Applicability:** schemas a JSON Schema or API document is generated from.
- **Purpose:** `annotate` on a check or on a transformation's decoded side is dropped from the document without an error.

#### absence-spelled-by-its-kind
- **Subject:** a value that may be absent.
- **Requirement:** a model's value that may be missing is an `Option` (`Schema.OptionFromNullOr(…)` where the row is null), `null` existing only in a row and on the wire; a narrowing a caller may leave out is an absent key (`key?: T`), never an `Option`; an object is built without the key (`{ id, ...UndefinedOr.map(note, (note) => ({ note })) }`), never `{ note: undefined }`, a cast or `!`; a value always present is a required field, never `?` or `| undefined`.
- **Applicability:** TypeScript with `exactOptionalPropertyTypes`, and Effect's `Option`.
- **Purpose:** each kind of absence has one spelling, so `null`, `undefined` and `Option` never stand for each other.

#### pipeable-function-takes-its-subject-last
- **Subject:** a function written to be one step of a pipe.
- **Requirement:** options first and curried, the subject last and alone, so that the partial call is itself the step (`pipe(message, encode(codec))`); `dual` only where both call forms are used.
- **Applicability:** only where the partial call reads as a whole step. A function a flow calls with its record (a state change of an `Order`) takes the record first.
- **Purpose:** the partial call is the step a pipe takes, with no lambda around it.

#### effect-function-form
- **Subject:** a reusable function that returns an effect.
- **Requirement:** `Effect.fn('<Owner>.<name>')`, the span named after the variable that holds it, where a span is useful (a service's method, a function another module calls), else `Effect.fnUntraced`; its body a generator, or a lambda over the one call it delegates to; what serves its whole result passed as `Effect.fn`'s further arguments, never `.pipe` on it or around its body; never a function that only wraps and returns `Effect.gen`.
- **Applicability:** inline effect code that is no reusable function is `Effect.gen`.
- **Purpose:** one form reads alike everywhere, a trace names each method by its owner, and the body holds the steps while the arguments after it hold what wraps them all.

#### effect-generator-form
- **Subject:** the body of an Effect generator.
- **Requirement:** each step one `yield*` whose value is named, a service read the same way at the top; a failure raised as `return yield* new OrderShippedError(…)`; a call that makes the next effect from a step's value (`flatMap`) is the next `yield*`, not piped on the step; logic that reads several earlier values is a generator, never `Effect.Do`.
- **Applicability:** not a function whose every step feeds only the next and that reads no service: that one is a single `pipe`, unless the pipe costs a cast, an annotation, or a lost error or requirement type.
- **Purpose:** the flow reads top to bottom, a step a line; TypeScript knows the body stops at a raised failure; a dependency shows where it is read.

#### callback-is-a-lambda
- **Subject:** a function passed to a combinator.
- **Requirement:** a lambda written at the call, never a function passed by its name nor one built by `flow`.
- **Applicability:** a combinator named as a whole step of a pipe is the pipe's own call, not a callback (`effect.pipe(Effect.orDie)`, `pipe(prices, Num.sumAll)`).
- **Purpose:** a function passed by its name can lose its generics where it has overloads or optional parameters, infers worse and leaves a poorer stack trace (the Effect team's guideline against tacit usage).

#### service-key-is-unique-by-its-path
- **Subject:** a service's key.
- **Requirement:** the package scope, the folder path of its file and its name: `'@<scope>/<folder>/<Name>'`.
- **Applicability:** services declared in the codebase; a library's services keep the library's keys.
- **Purpose:** the context stores services by their key string, so two services with one key share one slot; a key built from the path is unique and says where to look.

#### layers-are-statics-of-their-service
- **Subject:** a service's layers and their variants.
- **Requirement:** statics on its class: `layerNoDeps = Layer.effect(this, this.make)` with every dependency open, and `layer = this.layerNoDeps.pipe(Layer.provide([...]))` closed; a service that yields nothing has `layer` alone; a variant (another implementation of a dependency, a wrap) is `static layer<Variant>`, a function when it takes options; a layer for a service declared in another package is a constant in the package that implements it.
- **Applicability:** a layer that must read what the service's own file may not import lives as a constant beside the code that may.
- **Purpose:** the wiring sits with the service, and a variant beside it needs no file that imports the class back, which would be a cycle.

#### provide-from-the-nearest-dependency
- **Subject:** how layers are provided to each other.
- **Requirement:** a chain of `Layer.provide` from the nearest dependency outward; `Layer.provide([a, b])` only for siblings that cannot feed each other; `Layer.provideMerge` only where the consumer also reads what it provides (a client it opens transactions on or builds services on per run, a test layer whose cases read what it merges, a program root whose runner reads the same services).
- **Applicability:** Effect layers.
- **Purpose:** `Layer.provideMerge` publishes internals, and a chain reads in the order layers build.

#### wire-error-is-a-schema-tagged-error
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class name; one that never reaches the wire is a `Data.TaggedError`.
- **Applicability:** errors declared in the codebase.
- **Purpose:** a wire error is encoded by its schema and served as it is, with the status its class carries, and an internal error cannot be encoded by accident.

#### error-carries-what-its-readers-read
- **Subject:** an error an operator reads: in a log, a defect, a failed record's text.
- **Requirement:** its class carries the fields some branch reads and its key, nothing else, and overrides `message` with a getter, a sentence naming the key (`` override get message() { return `no order ${this.id}` } ``), which the wire never encodes; a `Data.TaggedError` that carries only text takes it as its `message` field.
- **Applicability:** open, see section 5: whether a wire error that a handler returns and nobody logs is "read by an operator".
- **Purpose:** every log and record of the error says what failed and for which key, so the line that logs it needs no text of its own.

#### log-recover-annotate-apart
- **Subject:** logging, recovery and annotation in an Effect flow.
- **Requirement:** a log of a failure is a tap (`Effect.tapError`, `Effect.tapCauseIf`) passing the `Cause` (`Effect.logError('payment failed', cause)`); recovery is a `catch*`; annotation is `Effect.annotateLogs`, the flow's ids once at its end; a catch that ends the flow logs each outcome in its own case at that outcome's level (`Effect.catchTags({ OrderShippedError: (error) => Effect.logInfo('shipment skipped', Cause.fail(error)) })`).
- **Applicability:** `Effect.ignore({ log, message })` is such an ending catch only outside a message handler, whose tail settles each failure by its tag.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one place.

#### pure-code-returns-plain-values
- **Subject:** a computation that cannot fail, reads no service and performs no effect (a builder, a mapper, a policy over values).
- **Requirement:** it returns its value, not an `Effect`.
- **Applicability:** a method a service shape declares as effectful stays effectful, whatever its body.
- **Purpose:** an effect around a value that cannot fail makes every caller yield for nothing and hides that the code is pure.

## 3. Mapping: every block of today

Fate: **absorbed** (one rule states it), **derived** (two rules combined yield it), **narrower** (kept as its own narrower rule), **fact** (leaves the rule set for the project's map), **dropped**. A block split across fates lists each part.

| Block of today | Worth | Fate | By which rule(s) |
|---|---|---|---|
| core › api-checked-against-the-vendored-source | A | absorbed + fact | library-api-checked-at-its-source; fact: Effect 4 and where its source and guides live |
| core › other-packages-checked-at-their-source | A | absorbed + fact | library-api-checked-at-its-source; fact: Drizzle and Alchemy vendored paths, `node_modules` per workspace under the isolated linker |
| core › module-named-for-the-value-or-the-purpose | C | absorbed + fact | library-function-before-hand-written (principle), effect-module-for-the-shape (table); fact: lookup paths in the vendored source |
| core › native-code-to-the-module-it-misses | C | absorbed | effect-module-for-the-shape (its rows), library-function-before-hand-written (its Applicability: `??`, ternary) |
| core › utility-types-from-types | C | absorbed (half) + dropped (half) | `Types` then type-fest: effect-module-for-the-shape; `Types.Simplify` on built types: dropped |
| core › shape-copies-its-precedents-mechanisms | B | absorbed + fact | new-abstraction-copies-its-precedent; fact: the precedents live in the vendored Effect and Alchemy sources; listing in a plan or commit body is lab process |
| style › parameters-positional-up-to-two | C | absorbed | parameters-readable-at-the-call |
| style › smallest-whole-value | C | absorbed | parameters-readable-at-the-call |
| style › builder-for-a-rule-of-its-own | C | absorbed (split) + dropped (part) | default in the schema, builder only for a rule: effect-schema-states-the-invariant; copy by `Struct.pick`: effect-module-for-the-shape, with the getter caveat in library-function-before-hand-written; "a renamed field by hand": dropped |
| style › generator-stays-flat | C | absorbed + dropped (part) | flow-reads-in-run-order, effect-generator-form; blank-line paragraphs: dropped |
| style › option-read-by-its-combinators | C | absorbed | effect-module-for-the-shape (row and Applicability) |
| style › effect-per-element-is-for-each | C | absorbed | effect-module-for-the-shape (row and Applicability) |
| style › check-is-filter-or-fail | C | derived | effect-module-for-the-shape + step-used-once-stays-in-its-flow |
| style › rule-by-key-indexes-a-table | B | narrower + derived (part) + fact | variation-by-a-closed-key-is-a-total-table (L6's reword: its Applicability bounds it to a key-chosen step); "a name from outside decoded once at the entry": invariant-lives-in-the-type; fact: `make lint` flags a lookup piped into `orDie` |
| functions › effectful-function-follows-llms | C | absorbed + fact | effect-function-form (LLMS.md's section inlined, plus a stated tracing criterion); fact: the LLMS.md section |
| functions › whole-result-is-an-effect-fn-argument | C | absorbed | effect-function-form (idiom of plumbing-sits-on-the-step-it-serves) |
| functions › variable-named-after-the-span | C | absorbed + fact + dropped (part) | effect-function-form (span named after its variable); fact: the role exceptions (`<Root>Aggregator`, `<Actor><Root>Controller`); "never a model suffix": dropped |
| functions › composed-function-states-its-return | B | absorbed + fact | boundary-function-states-its-type; fact: the queue list's `handle` checks a handler's `never` |
| functions › pure-builder-returns-the-model | C | absorbed | pure-code-returns-plain-values |
| composing › logic-in-a-generator-plumbing-piped | C | absorbed (split) | flow-reads-in-run-order, plumbing-sits-on-the-step-it-serves, effect-generator-form (not `Effect.Do`) |
| composing › step-used-once-stays-in-its-flow | C | narrower + fact | step-used-once-stays-in-its-flow, A7's exception in its Applicability; fact: a transaction's writes piped on its `run`, an Aggregator's writes |
| composing › service-read-with-yield | C | absorbed + fact | effect-generator-form; fact: `make lint` refuses `use`, `useSync` and combinators on a capitalised name |
| composing › subject-is-never-another-call | C | absorbed + fact + dropped (part) | flow-reads-in-run-order; fact: `make lint` holds the listed combinators; `.pipe` vs `pipe(value, …)`: dropped |
| composing › policy-is-parts-and-a-preset | B | narrower | policy-is-parts-and-a-preset |
| callbacks › callback-is-a-lambda | C | absorbed (split) | callback-is-a-lambda; "a chain of steps is one pipe": effect-generator-form's Applicability |
| callbacks › composable-function-takes-its-subject-last | C | narrower | pipeable-function-takes-its-subject-last |
| callbacks › one-frame-takes-the-step | C | dropped | see section 4 |
| schemas › invariant-in-the-schema | A | absorbed | invariant-lives-in-the-type, effect-schema-states-the-invariant |
| schemas › brand-with-schema-brand | B | absorbed + fact | effect-schema-states-the-invariant; fact: ids as branded UUIDs by `SchemaId.build`, generated by the model's insert variant |
| schemas › json-schema-annotation-on-the-encoded-side | C | narrower | json-schema-annotation-on-the-encoded-side (adds `annotateEncoded`, the live case) |
| schemas › closed-set-is-literals | B | absorbed | effect-schema-states-the-invariant |
| schemas › absence-has-one-spelling | A | narrower + fact | absence-spelled-by-its-kind (A16's `UndefinedOr.map` example); fact: the service `where` object and the api schema's `Schema.optional` |
| services › service-is-one-of-five-kinds | B | absorbed + fact | service-only-for-what-the-context-gives (bullets 3 and 5 are one kind); fact: `Transaction`, `<Message>Queue`, `layerFromConfig`, the token limit, domain services and use cases as roles |
| services › setting-by-who-knows-it | A | absorbed + fact | setting-read-by-who-knows-it; fact: `AppEnv` in a process, bindings in a Lambda, the `layerFromConfig` name, tooling.md's how-to |
| services › no-port-before-one-implementation | B | narrower + fact | no-interface-before-a-second-implementation (owner override 63b07afc3a as Applicability); fact: `LlmUsageMeter.Class` |
| services › service-method-requires-nothing | B | absorbed | unit-closes-over-its-own-dependencies (requirement and Applicability) |
| services › service-key-names-its-folder | C | absorbed + fact | service-key-is-unique-by-its-path; fact: scope `@app-template` |
| services › service-built-beside-its-declaration | C | derived + dropped (part) | boundary-function-states-its-type + layers-are-statics-of-their-service (an explicit Shape beside `make`, built by `Layer.effect(this, this.make)`); "a one-expression build goes straight into `Layer.effect`": dropped |
| layers › layer-provides-its-dependencies | B | absorbed + fact | unit-closes-over-its-own-dependencies, layers-are-statics-of-their-service; fact: `adapters/`, `queues/`, `services/`, the import guard, clients from Alchemy bindings |
| layers › handler-group-provides-its-services | B | absorbed + fact | unit-closes-over-its-own-dependencies (a handler group is a unit; A12's wrap in its Applicability); fact: `<App>ServicesLayer`, `<App>RoutesLayer`, `<App>Queues`, the platform list |
| layers › layer-variant-is-a-static | B | absorbed + fact | layers-are-statics-of-their-service; fact: host variants, `<App>AppLambda`, Alchemy's init at plan, middleware layer file; see section 5 for the Lambda clause |
| layers › provide-from-the-nearest-dependency | C | narrower + fact | provide-from-the-nearest-dependency (A20's program root in the requirement); fact: `DatabaseClientTest`, `HandledQueue.poll`, `scripts/main.ts` |
| layers-clients › client-takes-settings-from-its-caller | B | absorbed + fact | setting-read-by-who-knows-it, its Applicability as A18 resolves; fact: `LlmClient.layerClientFromConfig`, `ANTHROPIC_API_KEY` |
| failures › refused-operation-is-a-typed-failure | A | absorbed | error-channel-holds-what-callers-settle (override A closed by its Applicability) |
| failures › failure-raised-with-return | C | absorbed + fact | effect-generator-form; fact: tsgo `missingReturnYieldStar` holds it in this project |
| failures › not-found-is-a-value-below-its-reader | B | narrower | not-found-is-a-value-below-its-reader (a credential's read carries no key) |
| failures › failure-and-option-cross-once | C | derived | effect-module-for-the-shape + failures-handled-once-in-a-tail |
| failures › client-failure-no-caller-settles-is-a-defect | A | absorbed | error-channel-holds-what-callers-settle |
| failures › cause-by-its-predicates | D | absorbed | effect-module-for-the-shape (row); its stale "the form Effect 4 keeps" reason dropped |
| error-classes › wire-error-is-a-schema-tagged-error | A | narrower + fact | wire-error-is-a-schema-tagged-error; fact: the api serves a wire error with its class's status |
| error-classes › class-per-failure-a-caller-settles | B | absorbed | error-channel-holds-what-callers-settle |
| error-classes › errors-flat-and-declared | A | absorbed (split) + fact | error-type-is-exactly-what-it-raises (A21 in Applicability); catch forms: effect-module-for-the-shape; handler tails: failures-handled-once-in-a-tail; "a check a type can make is made in code": invariant-lives-in-the-type; fact: `make typecheck`, the lab's report question, the decision link |
| error-classes › error-an-operator-reads-has-a-message | C | narrower (open) | error-carries-what-its-readers-read |
| error-classes › one-name-per-failure | C | absorbed (split) + dropped (part) | wrapper clause: error-type-is-exactly-what-it-raises; "a field nobody reads": error-carries-what-its-readers-read; "no table from tags to a second list or alias": dropped |
| error-classes › failed-record-keeps-its-text | A | absorbed + fact | failed-record-keeps-its-text; fact: a Run's failure text, `ApiRun` omits it |
| errors-and-logs › one-purpose-per-combinator | C | narrower | log-recover-annotate-apart (`Effect.ignore` bounded, as the matrix asked) |
| errors-and-logs › log-names-the-work-and-its-outcome | C | derived | error-carries-what-its-readers-read + log-recover-annotate-apart |
| errors-and-logs › failures-in-one-tail | B | absorbed | failures-handled-once-in-a-tail |
| errors-and-logs › nothing-changed-compares-with-equal | C | absorbed + fact | effect-module-for-the-shape (sameness by the schema's equivalence, A19); fact: how tests compare models |

Count: 59 blocks. 0 left unaccounted.

## 4. Derived by combination

- style › check-is-filter-or-fail = effect-module-for-the-shape + step-used-once-stays-in-its-flow: a piped result check is `filterOrFail` over the rule's named predicate.
- failures › failure-and-option-cross-once = effect-module-for-the-shape + failures-handled-once-in-a-tail: absence fails by `fromOption`; recovery waits for the tail.
- errors-and-logs › log-names-the-work-and-its-outcome = error-carries-what-its-readers-read + log-recover-annotate-apart: the class describes the failure, the line passes it and names the outcome.
- services › service-built-beside-its-declaration = boundary-function-states-its-type + layers-are-statics-of-their-service: an explicit Shape beside `make`, built by `Layer.effect`.
- style › rule-by-key-indexes-a-table (its last clause) = variation-by-a-closed-key-is-a-total-table + invariant-lives-in-the-type: an outside key is decoded to the union once, at the entry.

## 5. Dropped, and why nothing of worth A or B is lost

- callbacks › one-frame-takes-the-step (C): no instance in the code (matrix); L6 resolved its pull with style › rule-by-key by bounding the table to key-chosen steps, which variation-by-a-closed-key-is-a-total-table's Applicability now does; a duplicated frame is a duplication question for the design group.
- core › utility-types-from-types, the `Types.Simplify` half (C): the code is mixed (28 built types unwrapped, matrix); a break costs a hover, no bug.
- style › generator-stays-flat, the blank-line paragraphs (C): layout the code shows; no bug.
- style › builder-for-a-rule-of-its-own, "a renamed field by hand" (C): follows from the copy row (only same-named fields are picked).
- composing › subject-is-never-another-call, `.pipe` vs `pipe(value, …)` never both (C): reading order the code shows; no bug.
- functions › variable-named-after-the-span, "never a model suffix" (C): a naming heuristic for the design group's method names.
- services › service-built-beside-its-declaration, a one-expression build into `Layer.effect` (C): the code shows it (30+ services, 0 breaks).
- error-classes › one-name-per-failure, "no table from error tags to a second list or alias" (C): a one-home-per-fact matter for the design group.
- failures › cause-by-its-predicates, its reason (D): stale for v4 (the Cause is a flat list); the requirement itself lives on as a row of effect-module-for-the-shape.

## 6. Not covered (worth A or B the basis does not yield)

- layers › layer-variant-is-a-static, the Lambda clause (B): "a Lambda's layer is built on `layer`, never a host variant, since Alchemy runs its init at the plan on Bun, opening nothing and reading no `Config` the stack owns". It costs a bug when broken, but it is Alchemy's idiom, not Effect's; it belongs in the Alchemy group's basis. Until that group takes it, it has no home.
- layers › layer-variant-is-a-static, the middleware layer file (B): forced by this project's guard on contract files. A project fact that changes where code goes; the map must state it, or an agent will put the layer beside its class.

## 7. Open, for the owner or a later run

- error-carries-what-its-readers-read: three wire errors lack the getter (`run.model.ts:65,71`, `identity.model.ts:13`, matrix). Is a 401 or 409 error that a handler returns, and nobody logs, "read by an operator"? The Applicability waits on that answer. Not marked for the owner in merged.md; the matrix asked it as "sharpen".
- setting-read-by-who-knows-it: its client clause is A18's resolution, which merged.md says reopens only if the owner rejects the proposed No-go "a rule is fitted to the code". The No-go is not yet confirmed.
- effect-function-form: the tracing criterion ("a service's method, or a function another module calls") is my reading of LLMS.md's "when tracing is useful". Sweep #84 found both forms in the code (`queue-poll.ts:101` untraced, `app-env.ts:98` traced); no count shows the majority.
- effect-module-for-the-shape: A19 says "errors by their encoded form"; I folded errors into "a value with a schema by its schema's equivalence". A `Data.TaggedError` has no schema; its comparison is not stated.
- effect-generator-form resolves override D (no `flatMap` piped on a `yield*` vs plumbing piped on its step) by the line "a call that makes a new value the logic reads is a step". That is my reading, consistent with A17 (decodes as `Effect.fn` arguments), not a recorded decision.

## 8. Where the cascade model does not fit this group

1. **A general rule must name the scope it does not cover.** "A general rule never lists its exceptions" fails where the narrower rule asks the opposite. error-channel-holds-what-callers-settle says "never an empty nothing"; not-found-is-a-value-below-its-reader asks for exactly that, below the reader. Read alone, the general rule flags correct code. So its Applicability names the excluded case by its kind ("an answer that may be empty"), not by the rule's name. The same holds for flow-reads-in-run-order and plumbing, the generator form and the pipe form, and parameters-readable-at-the-call and pipeable functions. Override A came from exactly this.
2. **Principle and idiom can state one requirement twice.** library-function-before-hand-written and effect-module-for-the-shape, invariant-lives-in-the-type and effect-schema-states-the-invariant, and flow-reads-in-run-order and effect-generator-form each hold one requirement written at two levels. They stay apart only if the idiom holds the library mapping alone. In a group that is entirely one library, the principle adds little here; it pays only when other groups' idioms (Drizzle, the test runner) hang from it. Claude Code concatenates both with no precedence, so a reviewer must not count one break as two findings.
3. **A requirement the project's tools already enforce has no layer.** `make lint` holds composing › service-read-with-yield and part of subject-is-never-another-call, and tsgo holds failure-raised-with-return. Here they are redundant; pasted into another project, they are needed. I kept the requirement as an idiom and moved "a tool checks it here" to the facts. The model has no slot for "enforced here".
4. **Some project facts choose which rule applies.** Roles such as "the unit that owns the records", "a unit no caller answers", "a handler group" and "a failed record" are generic in the rules. Which class plays each role (Aggregator, Controller, Messager, a Run) is a project fact, and without it an agent cannot bind the rule to the code. The map must carry a role table, or the portable rule is unreadable here. The model files these facts as "not a rule", but they decide the rule's reach.
5. **"One requirement per trait" against a small basis.** effect-module-for-the-shape (a lookup table), effect-generator-form, layers-are-statics-of-their-service, error-carries-what-its-readers-read and unit-closes-over-its-own-dependencies each bundle clauses under one subject. traits.sh's decomposability check would split them, giving about 45 rules. I bundled by subject to keep the count low.
6. **Applicability sometimes says what holds instead.** "A chain of steps is one pipe" (effect-generator-form) and "a secret is read by the client's own layer" (setting-read-by-who-knows-it) state a requirement inside a boundary. Splitting them out adds two rules. Leaving them in breaks "Applicability is where, not what".
7. **A Purpose without its source.** callback-is-a-lambda and the services rules cited the Effect team's guidelines by URL. After the paste test, the Purpose keeps the reason and loses the citation, so it can no longer be checked from the rule.

## 9. A lighter option

Drop the six worth-C rules the code shows with no break: parameters-readable-at-the-call, pipeable-function-takes-its-subject-last, callback-is-a-lambda, provide-from-the-nearest-dependency, pure-code-returns-plain-values, json-schema-annotation-on-the-encoded-side. That leaves 29 rules. The cost:
- no reviewer finding on these points, so the agent copies neighbours (matrix: 33/0 lambdas, 13/0 `forEach`);
- the annotation rule records a library trap that only one code site shows, so it is the one most worth keeping of the six.
