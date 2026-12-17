# Basis: tests, Drizzle (data), Alchemy (rules-cleanup L1, one basis from two derivations)

Group: every `###` block of `.claude/rules/effect/{tests,test-writing,test-doubles,test-fixtures,test-support}.md`,
`.claude/rules/drizzle/*.md`, `.claude/rules/alchemy/alchemy.md`. That is 54 blocks plus alchemy's
"Where to look" table, **55 units of today**.

Inputs, all read whole:
- `basis-tests-drizzle-alchemy-bottom-up.md`, which proposes 30 rules;
- `basis-tests-drizzle-alchemy-top-down.md`, which proposes 12 rules;
- the 12 rule files;
- from `research/`: `matrix-tests-drizzle-alchemy.md`, `portability-tests-drizzle-alchemy.md`, `format.md`, `code-tests.md`,
  `code-kernel-data.md` §1, `merged.md` (A1, A11, A16, A17, A19, A38, root causes), and `history.md` §3.

**Result: 30 rules, 24 principles and 6 idioms.**
- 16 rules for tests, 14 for data, and 2 general ones: library facts at the pinned version, and a
  disposable resource in the scope that closes it.
- Every worth-A and worth-B requirement survives, by one rule or by a combination stated in the
  rules' text, apart from the 3 partial items under "Not covered".
- 0 blocks are dropped whole; 9 clauses are dropped, each with its reason. 1 block and the table
  become project facts.

Facts this file rests on, checked at their source this session:

- **`Layer.fresh`.** It "always builds with a fresh memo map, bypassing the shared cache", and v4 shares
  memoization across provides: `repos/effect/migration/layer-memoization.md` § Opting Out of Shared
  Memoization, read at :70-95. The one site that uses it is `apps/e2e/testing/stand.test-layer.ts:57-81`:
  the apps' layer is made `Layer.fresh`, and the clients go in past it through `Layer.provideMerge`.
- **The `@effect/vitest` README** (`repos/effect/packages/vitest/README.md`):
  - `it.effect` and `it.live` each give a test a fresh `Scope` and close it, and "Do not wrap the
    test body in `Effect.scoped`" (:101, :313);
  - the `TestClock` starts at 0 (:173);
  - `flakyTest` retries a failing test (:75);
  - a synchronous `it.prop` callback must return a boolean or `void` (:81);
  - `{ concurrent: false }` runs a suite's tests one after another (:35, :55).
- **Concurrent suites.** The unit project runs each file's cases concurrently:
  `vitest.config.ts:4` sets `sequence = { concurrent: true }`, and :15 uses it.
- **`Layer.mock`.** A method it is not given throws `UnimplementedError`:
  `repos/effect/packages/effect/src/Layer.ts:2354` (example) and :2399 (implementation).
- **`layerNoDeps` is the Effect team's own name, not a project name.**
  `repos/effect/ai-docs/src/01_effect/03_services/20_layer-composition.ts:32` uses it.
- **chai compares an `Error` by `name`, `message` and `code` alone.**
  `node_modules/.bun/chai@6.3.0/node_modules/chai/index.js:1149-1150`: `case "Error": return
  keysEqual(…, ["name", "message", "code"], …)`.
- **Bun's `Error` keys.** The claim that Bun adds keys to an `Error` and so breaks `Equal.equals`
  is stated only in the WORKAROUND comment at `packages/testing/schema.test-util.ts:11-13`. **Not probed.**
- **Lambda init.** A layer built at init "MUST NOT acquire disposable resources … best-effort 500 ms
  SIGTERM window on Lambda": `repos/alchemy/AGENTS.md` § Isolate scope vs request scope.
- **Single-field assertions.** The code asserts one field of a value 46 times, against 313
  `assert.deepStrictEqual` calls, over 99 test files (`grep -hcE 'assert\.(strictEqual|equal)\((yield\* )?[a-z]\w*\.[a-z]\w*[,)]'`).
  Example: `application/core/chat/__tests__/domain/run/run-move.test.ts:43` asserts `moved.status`.
- **No other group says that a function takes only the fields it reads.** `grep -rnE
  'narrow|Pick<|fields it reads|never the class|plain struct' .claude/rules` finds that idea only in
  `drizzle/model-rules.md`.

---

## 1. The basis

Each rule holds one requirement and uses neutral examples (`Order`, `Customer`). No rule carries a
link or a path, and no rule names another. A narrower rule states its own scope in its
Applicability. "Context" lines are examples, not requirements.

### Tests: principles

#### test-checks-a-requirement
- **Layer:** principle
- **Subject:** what a test checks.
- **Requirement:** a requirement of the user or the business, or a rule a unit applies, with the
  cases at its boundary (a limit reached, a race, a rollback, a retry, an interrupt). It never checks
  what a library, the framework, a cloud service or its emulator, the type checker or the test
  support guarantees, nor the code restated (a wiring, a field-by-field mapping, a constant, the
  wording of a log no one acts on).
- **Applicability:** every automated test. A case that holds only compile-time type assertions
  checks the type checker, not a requirement.
- **Purpose:** a test of what others guarantee, or of the code restated, fails when they or the
  code's shape change and stays green when a requirement breaks.

#### rule-tested-once-at-its-lowest-unit
- **Layer:** principle
- **Subject:** where a rule is tested.
- **Requirement:** once, at the lowest unit that owns it: a pure domain function before the service
  that calls it, a service before the flow that composes services, a flow before the transport
  handler. A test of an outer unit checks only what that unit adds:
  - a flow: the order of its steps and what it emits;
  - a handler: the status, the headers, the shape on the wire;
  - a message consumer: how its handling ends and what it logs.
- **Applicability:** units that compose one another. This rule sets where a rule's cases live, not
  whether the test runs over doubles or over a real backend.
- **Purpose:** a change to a rule breaks exactly one test, at the unit that holds the rule.

#### bug-fix-lands-with-its-failing-test
- **Layer:** principle
- **Subject:** the fix of a bug.
- **Requirement:** it lands in the same change as a test that fails without the fix and passes
  with it.
- **Applicability:** every fix of behaviour, whether it is planned in the source or in a test. A
  change of wording, docs or configuration that alters no behaviour is not a fix of a bug.
- **Purpose:** the failing test proves the fix, and if the bug returns, a test breaks.

#### test-verdict-is-determined
- **Layer:** principle
- **Subject:** what decides whether a test passes.
- **Requirement:** only what the code under test determines. What that code leaves open (the
  order of rows with equal sort keys, an instant read from a live clock, a generated id) is
  asserted by a relation or a form (`shipment.sentAt >= order.placedAt`, "a valid UUIDv7"), never
  by a fixed value. A test that fails at random has its cause found and fixed; it is never rerun
  until it passes (a retry helper, a runner's retry setting).
- **Applicability:** every test. Where the code fixes the value itself (an explicit tiebreak, a
  clock the test controls, an id passed in), the value is asserted exactly.
- **Purpose:** an assertion on what the code leaves open passes or fails by chance, and a retry
  hides the race that made the test fail.

#### backend-behaviour-proven-on-the-backend
- **Layer:** principle
- **Subject:** what a database, an object store or a queue decides: what it accepts, refuses,
  races or rolls back.
- **Requirement:** a test proves it by running the code over a real instance of that backend, or
  over the emulator the project runs for it. The test enters at the code that talks to the backend
  or at the public API, never at a unit between them, and never as a unit test over a double.
- **Applicability:** a repository, a storage or queue client, a transaction's atomicity, a guard
  against rival writers. A service built over a library's client is not covered here: it is
  unit-tested at the library's test seam.
- **Context (examples, not requirements):**
  - atomicity: the test makes the backend refuse one write (with a constraint the test adds), then
    finds that no row was kept and no message was sent;
  - a race: the test sends rival requests at once and asserts an outcome that holds whichever
    request wins; the test turns red when the guard is removed.
- **Purpose:** only the real backend refuses, races and rolls back, so a double that imitates it
  proves only the double.

#### unit-test-doubles-only-its-boundaries
- **Layer:** principle
- **Subject:** what a unit test runs for real and what it replaces with a double.
- **Requirement:** it runs the unit and the collaborators from the unit's own module for real. It
  doubles only what the unit reaches across a boundary it does not own:
  - storage: a repository, the transaction runner;
  - an outside service: a model provider, a queue's sender, a library's client;
  - a service that another module exports.

  A transport handler's test doubles the one service the handler calls.
- **Applicability:** unit tests, which reach no real backend. Another module's inner units are
  never doubled; that module's exported service is.
- **Purpose:** the unit's real behaviour runs with its real neighbours, and a change inside
  another module breaks none of this module's tests.

#### double-is-the-plainest-for-its-job
- **Layer:** principle
- **Subject:** the double for each boundary a unit test touches.
- **Requirement:** for each boundary, take the first kind in this list that fits:
  1. the unit under test calls a library's client itself: the library's own test seam (its test
     client or server);
  2. the case needs only canned reads: a stub that returns them;
  3. the case asserts what the boundary was handed: a recorder that keeps each call's arguments;
  4. the reads change across the case's steps: a scripted sequence of answers.

  Each double holds only the operations the case's flow may call, so any other call fails the
  case. No double interprets a query or stores data to read it back; a case asserts what a write
  was handed, never a read-back.
- **Applicability:** doubles in unit tests.
- **Purpose:** one job has one kind of double, so a reader learns one vocabulary; a call the flow
  should not make fails loudly; and no double grows into a second database that drifts from the
  real one.

#### case-owns-its-environment
- **Layer:** principle
- **Subject:** what a test case reads beyond the code under test: a store, configuration, the
  clock, a process global, shared state.
- **Requirement:** each case gets its own instance of each, provided to that case alone. A case
  never reads the ambient environment (an env file, a developer's settings, a global another case
  can change). A suite whose cases must share one stateful resource either gives each case its own
  keys in it, or runs its cases one after another and says so.
- **Applicability:** runners that run a file's cases concurrently.
  - A value carried only by a process global that no injectable seam reads (a browser global, a
    build tool's environment) is stubbed inside the case and restored after it.
  - A value that a seam reads is provided at the seam, never stubbed globally.
  - A clock is moved only in a case about a delay or an expiry, inside that case, never for a whole
    shared block.
- **Purpose:** cases run concurrently, so state that one case sets reaches another, and a case that
  sees another case's rows passes or fails by timing.

#### case-reads-whole
- **Layer:** principle
- **Subject:** a test case, and the cases of one rule.
- **Requirement:** each case is a named test whose body alone shows what it sets, the one call it
  makes and what it checks, in that order and kept apart. No setup or teardown hook does part of a
  case. The cases of one rule are rows of a table that the runner names one by one, never a loop
  around the test and never a lookup by key.
- **Applicability:** every test. A teardown hook that only restores a process global the file's
  cases stub is no part of a case, and it may stay.
- **Purpose:** a reader sees in one case what it sets, does and checks, and each case fails under
  its own name.

#### assertion-sees-what-it-claims
- **Layer:** principle
- **Subject:** an assertion's expected value, and the comparator it uses.
- **Requirement:**
  - the expected value names its parts: an object with named fields, never a bare tuple that a
    comment explains;
  - the comparator sees every field of what it compares;
  - a failure is compared whole, never by its message, its tag or its class alone;
  - a log entry is compared by its level together with its message.
- **Applicability:**
  - a case may assert one field of a model or plain data when that field is what the case is about
    (a status after a transition);
  - a failure that the unit passes on unchanged from a double is compared by identity, which also
    proves it was not rebuilt;
  - a part the code leaves open (a generated id) enters the expected value from the actual one.
- **Purpose:** a comparison that sees only part of a failure passes for any instance of its class;
  a message logged at the wrong level reaches the wrong reader; and a bare tuple hides what each
  number counts.

#### fixture-is-a-default-and-its-variants
- **Layer:** principle
- **Subject:** test data for a domain model.
- **Requirement:** a model has one default fixture: a valid value built through the model's own
  constructor, in its domain types (its branded ids, its time type). A case's variant spreads the
  default and overrides only the fields the case is about.
- **Applicability:** fixtures of domain models. A test of decoding passes the stored form (nulls,
  the storage's date type), because that is what decoding receives.
- **Context:** `new Order({ ...order, status: 'shipped' })`, not a constructor call that restates
  every field.
- **Purpose:** each fact has one definition, and a case states only what it is about.

#### test-support-lives-with-its-users
- **Layer:** principle
- **Subject:** a helper, a double or a fixture variant in test code.
- **Requirement:** one that a single test file uses stays in that file. When a second file needs
  the same one, it moves, once, to the shared test support nearest to both files. That shared
  support is searched before any new helper, double or fixture is written.
- **Applicability:** test code. A library's own test helpers are not the project's test support.
- **Purpose:** each fact has one definition, and a reader finds a shared one in one place instead
  of a near copy.

### Tests: idioms

#### effect-test-is-an-effect
- **Layer:** idiom (Effect 4, `@effect/vitest`)
- **Subject:** a test of Effect code.
- **Requirement:** the case returns an effect to `@effect/vitest`:
  - `it.effect` gives the test services, with its `TestClock` at 0; `it.live` is for a case whose
    point is the real clock; `it.effect.each` runs a table; `it.effect.prop` runs a property;
  - the effect reads its services from the context (`const orders = yield* Orders`) under the
    layers the case provides;
  - it takes a value the code needs as a layer's argument or as a provided `Context.Reference`; a
    `Config` that the test reads itself comes from `ConfigProvider.fromUnknown({ … })`;
  - it reads a failure as a value with `Effect.flip`.

  The case never runs the effect itself (`Effect.runSync`, `Effect.runPromise`) and never wraps
  the body in `Effect.scoped`.
- **Applicability:** Effect code under Vitest. A test of a synchronous function uses `it`,
  `it.each` and `it.prop`.
- **Purpose:**
  - the runner provides the test services and a fresh `Scope` for each case, and it closes that
    scope, so a resource acquired in the body is released with the case;
  - the test reaches its services and settings the way the program does;
  - a synchronous `it.prop` callback must return a boolean or nothing.

#### effect-double-is-a-layer
- **Layer:** idiom (Effect 4)
- **Subject:** a double in a unit test of Effect services.
- **Requirement:** the double of a boundary is a layer of the service it replaces: a
  `Layer.mock(Orders, { … })` (`Layer.mock(Orders, {})` when the case calls none of its methods),
  or a recorder that keeps its calls in a `Ref`. The double is given to the unit under test, and to
  each collaborator that runs for real, each built by its `layerNoDeps`: the layer that leaves its
  dependencies open.
- **Applicability:** services that declare a layer with their dependencies left open, beside the
  layer that provides them. A layer that already provides its own dependencies is never the unit
  under test.
- **Purpose:**
  - `Layer.mock` makes each method it is not given throw `UnimplementedError`, so a call the flow
    should not make fails the case;
  - a layer that provides its own dependencies ignores a double given from outside;
  - every recorder takes one form, read with `yield*` like any other state the case reads.

#### effect-app-layer-fresh-in-a-test
- **Layer:** idiom (Effect 4)
- **Subject:** an application's whole layer, built inside a test that also builds some of the same
  layers (a database's client, an SDK's client).
- **Requirement:** the application's layer is made `Layer.fresh`, and the clients it shares with
  the test are provided past that boundary: `App.pipe(Layer.fresh, Layer.provideMerge(Clients))`.
- **Applicability:** Effect 4, which shares one memo map across `Effect.provide` calls. A test
  that builds no application layer has no need of it.
- **Purpose:** without it, the application reuses the instances the test built, through the shared
  memo map; with it, the two share only the clients given past the boundary.

#### effect-test-comparators
- **Layer:** idiom (Effect 4 under Bun, with Vitest's chai `assert`)
- **Subject:** the comparator an Effect test uses for a failure, a model or plain data.
- **Requirement:**
  - an error of a `Schema` class: encode the actual and the expected through the error's schema,
    and compare the encoded forms (`Schema.Array(OrderNotFoundError)` for a list);
  - a `Data.TaggedError`: `assert.instanceOf`, then `assert.strictEqual` on each field it carries;
  - a model or plain data: `assert.deepStrictEqual`.

  Never use `Equal.equals` (`assertEquals`) on an error, `assert.deepStrictEqual` on an `Error`,
  or the error's `_tag` string.
- **Applicability:** Effect tests run by Bun.
- **Purpose:**
  - Bun puts its own position keys on an `Error` once the JIT compiles the code that builds it, so
    `Equal.equals` on two equal errors fails at random;
  - chai's deep equality compares an `Error` by its name, message and code alone;
  - an encoded form holds only the fields;
  - one comparator for models keeps neighbouring tests alike.

### Data: principles

#### invariant-held-by-the-database
- **Layer:** principle
- **Subject:** a rule over stored rows that two concurrent writers could break, and a child whose
  life is bound to its parent's.
- **Requirement:** the table enforces it with a constraint:
  - one active record per parent: a partial unique index over the active states;
  - an owner copied from the parent: a foreign key over the pair (`(order_id, customer_id)` →
    `orders (id, customer_id)`);
  - a checked value: a `check` no stricter than the model's;
  - a child that dies with its parent: `ON DELETE CASCADE`.

  The model's own check still runs first, so the caller gets a typed refusal.
- **Applicability:** relational storage. A rule that no constraint can express, such as a count
  across an owner's records, gets no constraint: it is checked before the write, and an overshoot
  under a race is accepted.
- **Purpose:** a check before the write lets two concurrent writers through; the table's refusal
  is the one that no path skips.

#### implied-value-is-stored
- **Layer:** principle
- **Subject:** a value that other rows imply, such as a record's state taken from its newest child.
- **Requirement:** it is a column, which the transactions that change those rows also update. It is
  never derived on each read.
- **Applicability:** a value that a model function derives from the one row its read already nests
  stays derived. A value computed for each record without reading another table, such as a signed
  URL, is not such a value.
- **Purpose:** a read costs no second query, and a nested row already holds what can be derived
  from it.

#### model-rules-beside-the-model
- **Layer:** principle
- **Subject:** a domain model's rules, and the type each rule takes.
- **Requirement:** the model holds its fields and no rule. Each rule is a pure function over the
  fields it reads: a pick of those fields, or the model's whole field type for a transition, never
  the model's class. The rules sit beside the model, in a unit named for their kind, which the
  model never imports. Examples of kinds:
  - checks that pass or fail and write nothing: `OrderPolicy.ensureShippable`, or
    `OrderPolicy.isShippable` where a flow only branches;
  - transitions that return the next state: `OrderMove.ship`;
  - what the values say of the record: `OrderState`;
  - a value built from the model for one use: `OrderLabel.build`.
- **Applicability:** domain models that have rules; a model with none has no such unit. A rule's
  unit holds rules of one kind only.
- **Purpose:** the model stays its fields; the unit's name tells a rule's kind at the call; and any
  plain value with those fields (a variant, another module's shape, a spread) can be passed to a
  rule.

#### stored-record-declared-once
- **Layer:** principle
- **Subject:** a stored record's model, and the shapes it takes: the row read, the row inserted,
  the row updated, the wire.
- **Requirement:** one field list states every shape. Each field declares on itself:
  - whether it is generated at insert (an id, a time);
  - which writes may set it: a field set once at insert is excluded from updates, whether or not
    anything updates it today;
  - whether a client may see it;
  - whether only a read from another table fills it.

  No shape is written by hand beside the field list.
- **Applicability:** models of stored records. A record that no table holds (a totals read model,
  a request) is a plain schema class built by its constructor.
- **Purpose:** each field's flow is stated once, so no write shape or wire shape repeats a field's
  rule.

#### storage-crossed-in-one-place
- **Layer:** principle
- **Subject:** a value that crosses between the domain and the store: a record to its row and back,
  a service's where to the store's filter.
- **Requirement:** each crossing goes through one shared function for that direction, which takes
  the model or the where as it is. No call site encodes or decodes a row, writes a storage
  operator, or rebuilds a where (copies, picks or tests its fields) before handing it on.
- **Applicability:** code that reads or writes a store through a model. A read model that no table
  holds is built by its constructor over the repository's row. Values that never reach a store
  cross nothing.
- **Purpose:** one place decides each translation, so a change to how a column is encoded, or to
  the filter's form, lands once; and no caller speaks the store's language.

#### service-where-is-model-values
- **Layer:** principle
- **Subject:** the where that a service's read or write takes.
- **Requirement:** it holds model values alone: a branded id, an optional value, a list, a range.
  - Its key is a required field, and so is the owner on a type that only a user's calls take.
  - A narrowing that a caller may leave out is an absent key.
  - A caller writes the where as a literal of the fields it filters by, never as a whole record
    passed in.
- **Applicability:** services over a repository that takes a storage filter.
- **Purpose:** a caller writes a where from the values it holds, knowing nothing of the storage's
  filter. Every field the where lists becomes a condition, so a whole record passed in would filter
  by every column.

#### repository-question-is-a-where
- **Layer:** principle
- **Subject:** a repository's interface: its methods, what they take and what they return.
- **Requirement:**
  - one method per verb: select one, select many, insert, update, delete, count, aggregate;
  - each method takes its question as data: a where typed from the stored entity, with one of the
    entity's keys required;
  - every read returns the entity's one shape; a related entity is a field that the same query
    fills, one level deep;
  - a new question is a new field of the where, never a new method or a new return type;
  - the database answers the question whole: no filter runs in code after the read.
- **Applicability:**
  - reads that filter alike share one where, and a read by either of two keys takes one where per
    key;
  - an order or a limit is an option of the read and never changes its return type;
  - a value derived for each record (a signed URL) is a field that every read fills;
  - a payload that few callers need (an object's bytes) gets one verb, which returns the entity
    extended with it;
  - an aggregate read returns its read model's row, and a count returns a number.
- **Purpose:** a new question adds no method and no answer type, a caller decodes one type whatever
  it asked, and no caller sees rows it must drop.

#### write-names-its-rows
- **Layer:** principle
- **Subject:** a repository write: which rows it reaches, what it returns, and what happens when a
  row is missing.
- **Requirement:** it reaches only the rows its key names, never through a filter that could match
  every row. It returns nothing, and it fails as a defect when a row it names is missing.
- **Applicability:** writes to object storage are idempotent and never fail on a missing object. A
  write that measures what it stores returns the measure.
- **Purpose:** a write never reaches rows it did not name. The caller checked the rule first, so a
  missing row means a lost race, not an answer.

#### write-opens-no-transaction
- **Layer:** principle
- **Subject:** a repository write, and the transaction around it.
- **Requirement:** a write is one statement and opens no transaction. Rows that must commit together
  are one write per table; the service that orders those writes commits them in one transaction,
  through the one way the codebase opens a transaction.
- **Applicability:** relational writes. Object storage joins no transaction.
- **Purpose:** one place decides what commits together: the service that orders the writes.

#### update-writes-only-what-it-changes
- **Layer:** principle
- **Subject:** what an update passes.
- **Requirement:** only the fields it changes.
- **Applicability:** an update that writes a record as it was read, every column, runs under a
  where on the field that each rival write moves (a status), so that a rival's change makes the
  update miss.
- **Purpose:** a column that a rival changed between the read and the write keeps its value.

### Data: idioms

#### effect-model-variants
- **Layer:** idiom (Effect 4, `effect/schema` `Model`)
- **Subject:** a stored record's model, its id and its times.
- **Requirement:** a stored record is a `Model.Class`; a record no table holds is a
  `Schema.Class`. Its fields use:
  - for the id: `Model.UuidV7Insert(OrderId)`;
  - for the times: `Model.DateTimeInsertFromDate` and `Model.DateTimeUpdateFromDate`;
  - for a set-once field: `CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate']))`, written
    inline;
  - for a secret: `Model.Sensitive`;
  - for a record of another table: `Model.FieldOnly(['select'])`, with a constructor default.

  Ids and times come only from these variants, never from a service (`DateTime.now`, a generator
  of its own). No rule compares a new record's two times.
- **Applicability:** Effect 4's `Model` module, which is marked `@stability unstable`.
- **Purpose:**
  - the class is what a read decodes; `.insert` and `.update` are what a write encodes; `.json` is
    what the wire serves;
  - the variants make the ids and the times, so no service makes one;
  - each time is its own read of the clock, so a new record's two times may differ.

#### drizzle-where-is-its-filter
- **Layer:** idiom (Drizzle ORM v1)
- **Subject:** the where a repository passes to Drizzle.
- **Requirement:** it is Drizzle's own relational filter object over the table. A relational query
  (`db.query.orders.findFirst({ where })`) takes it as it is; a core-builder statement (`update`,
  `delete`, a plain `select`) takes it through one function that the repositories share and that
  renders it to SQL. No other code builds SQL from a where.
- **Applicability:** Drizzle v1's relational filter objects. A store without its own filter object
  needs another idiom.
- **Purpose:** Drizzle types and renders the filter, so no encoder of ours builds SQL.

### General: principles

#### library-facts-from-the-pinned-version
- **Layer:** principle
- **Subject:** every name, prop, default and behaviour of a library or tool that a change writes or
  that a plan or a doc states.
- **Requirement:** it is checked in that library's source at the version the project pins: the
  authors' guidance and examples are read there, and where they differ from the source, the source
  holds. It is never taken from memory or from the library's website.
- **Applicability:**
  - every library and tool the project pins, most of all one in beta, a release candidate, a new
    major version or a module marked unstable; a stable language or platform API is read in its own
    reference;
  - a tool the project does not keep as source (an emulator's image) is read at the tag the project
    pins;
  - after a version bump, the pinned copy is the new version's, and each name the project uses is
    checked against it, with the changelog listing the breaks;
  - where the authors' guidance prescribes a workflow that the project's own conventions settle
    differently (how a command runs, how a migration is made), the project's convention holds.
- **Context:** start from the nearest complete example, then read the file that declares the name.
- **Purpose:** memory holds an older release and the website shows the newest branch, both off the
  pin; and a guide's snippet can name a prop that the pinned source lacks.

#### disposable-resource-in-the-scope-that-closes-it
- **Layer:** principle
- **Subject:** a resource with a finalizer (a pool, a connection, a stream, a temporary database or
  bucket), and the scope that acquires it.
- **Requirement:** it is acquired in a scope whose close is sure to run and which lasts as long as
  the resource is used, and only that close releases it, never code by hand. On a host whose init
  scope may never close (a serverless instance), the init resolves services, settings and bindings
  and acquires nothing with a finalizer; each invocation acquires such a resource in its own scope.
- **Applicability:** any runtime with scoped acquisition (a scope object, `using`,
  `try`/`finally`).
  - In a test, the scope is the case.
  - A long-running server keeps its root scope for its whole life and may open one pool at start.
  - The serverless case covers AWS Lambda and edge workers, and also a process host that moves
    onto one of them.
- **Purpose:** a finalizer that never runs keeps a socket open while the function is frozen, and a
  cleanup by hand that a failure skips leaves state for the next case.

---

## 2. Every block of today

Fates:
- **absorbed:** one rule states it;
- **combined:** two or more rules state it, each part in its text;
- **fact:** it leaves the rule set for the project's map;
- **dropped:** it goes, and the reason says why nothing is lost.

A block may split. The worth column is the matrix's grade.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| tests#test-our-code | B | absorbed; floci → fact | test-checks-a-requirement |
| tests#rule-once-at-its-lowest-seam | B | absorbed | rule-tested-once-at-its-lowest-unit |
| tests#bug-fix-lands-with-its-failing-test | A | combined | bug-fix-lands-with-its-failing-test + rule-tested-once-at-its-lowest-unit (where the test sits) + backend-behaviour-proven-on-the-backend (the e2e clause) |
| tests#never-assert-the-undefined | A | absorbed | test-verdict-is-determined |
| tests#no-retry-of-a-failing-test | A | absorbed (`flakyTest` and vitest's `retry` are instances of "a retry helper, a runner's retry setting") | test-verdict-is-determined |
| tests#e2e-proves-a-backend-or-a-flow | B | absorbed; recipes → Context; `Effect.all(…, { concurrency: 'unbounded' })` dropped (code exemplar); floci, S3/SQS → fact | backend-behaviour-proven-on-the-backend |
| tests#app-layer-ends-in-fresh | A | absorbed; `<App>Test`, `<Client>Test` → fact | effect-app-layer-fresh-in-a-test |
| test-writing#test-file-reads-top-down | C | split: body and hooks; named values; hook exception; file order → fact | case-reads-whole; assertion-sees-what-it-claims; case-owns-its-environment |
| test-writing#effect-vitest | C | absorbed | effect-test-is-an-effect |
| test-writing#test-returns-its-effect | C | absorbed (`Effect.scoped` and `runSync` named) | effect-test-is-an-effect |
| test-writing#failure-compared-whole | B | combined; `assertSchemaEquals` → fact; `Struct.pick` advice dropped | assertion-sees-what-it-claims (whole, identity) + effect-test-comparators (API) |
| test-writing#cases-run-with-it-each | C | combined | case-reads-whole + effect-test-is-an-effect |
| test-writing#property-test-is-it-effect-prop | C | absorbed (`it.effect.prop`, `it.prop` named) | effect-test-is-an-effect |
| test-writing#log-test-asserts-the-level | C | absorbed | assertion-sees-what-it-claims |
| test-writing#config-from-config-provider | B | combined | case-owns-its-environment (no ambient environment) + effect-test-is-an-effect (layer argument, `Context.Reference`, `ConfigProvider.fromUnknown`) |
| test-doubles#double-chosen-by-first-yes | B | split: items 1–4; item 5; the move clause; `Ref`. `adapters/`, the area's testing folder, `record<Thing>`, `record<Entity>Writes` → fact | double-is-the-plainest-for-its-job; backend-behaviour-proven-on-the-backend; test-support-lives-with-its-users; effect-double-is-a-layer |
| test-doubles#unit-test-over-mocked-repositories | B | combined; `Transaction.layerTest` → fact | unit-test-doubles-only-its-boundaries + double-is-the-plainest-for-its-job (only the flow's operations; never a read-back) + effect-double-is-a-layer (`Layer.mock`, `layerNoDeps`) + rule-tested-once-at-its-lowest-unit (the handler and use-case clauses) |
| test-doubles#mock-a-leaf-only | B | combined | unit-test-doubles-only-its-boundaries (another module's exported service) + effect-double-is-a-layer (a closed layer ignores an outer double) + backend-behaviour-proven-on-the-backend (the database sentence) |
| test-doubles#global-stub-only-where-no-seam-reads | A | absorbed (Applicability); the restore hook is allowed by case-reads-whole | case-owns-its-environment |
| test-fixtures#fixture-builds-the-model | C | absorbed | fixture-is-a-default-and-its-variants |
| test-fixtures#fixture-variant-is-a-spread | C | combined | fixture-is-a-default-and-its-variants + test-support-lives-with-its-users |
| test-support#test-code-at-the-bar-of-app-code | C | split: helper placement (merged.md A38, flagged); "compose the real, double only what the seam leaves out"; "clearly longer" and "drops the minor assertion" dropped | test-support-lives-with-its-users; unit-test-doubles-only-its-boundaries |
| test-support#services-read-from-the-context | C | absorbed | effect-test-is-an-effect |
| test-support#test-owns-its-resources | A | combined; `PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest` → fact | case-owns-its-environment + disposable-resource-in-the-scope-that-closes-it |
| test-support#test-clock-stands-at-zero | A | combined; "stands at 0" is the library default; `epoch` → fact | test-verdict-is-determined + case-owns-its-environment + effect-test-is-an-effect |
| test-support#new-id-asserted-by-its-form | C | combined; `isUuidV7` → fact; `BunCrypto.layer` clause dropped | test-verdict-is-determined + assertion-sees-what-it-claims |
| entities#entity-file-statics | B | fact (names); the rest is yielded only by the naming group's rules (see Not covered) | — |
| entities#table-holds-what-two-writers-could-break | A | absorbed; the A1 count case in Applicability; constraint naming → fact | invariant-held-by-the-database |
| entities#implied-value-is-a-stored-column | B | absorbed | implied-value-is-stored |
| model-rules#rules-in-groups-beside-the-model | B | absorbed; folder and file names → fact; spans per kind → Not covered; the fixed-value static dropped | model-rules-beside-the-model |
| model-rules#rule-typed-over-its-fields | B | absorbed | model-rules-beside-the-model |
| models#model-class-with-variants | B | combined | stored-record-declared-once + effect-model-variants |
| models#unstable-model-api-checked-at-upgrade | C | combined | library-facts-from-the-pinned-version + effect-model-variants (Applicability) |
| models#id-and-times-by-variant | A | absorbed | effect-model-variants |
| models#field-written-once | A | combined | stored-record-declared-once ("whether or not anything updates it today", "whether a client may see it") + effect-model-variants (`FieldExcept`, `Sensitive`, inline) |
| models#record-of-another-table | B | combined; "the API contract adds its wire shape" → fact | stored-record-declared-once + effect-model-variants |
| repositories#drizzle-questions-go-to-its-skill | B | absorbed; skill path, `make` targets, migrations doc → fact | library-facts-from-the-pinned-version |
| repositories#one-method-per-verb | B | absorbed; key clause → write-names-its-rows; `SelectOptionsOf` in the fence → fact | repository-question-is-a-where |
| repositories#bucket-derived-value-and-payload | C | absorbed (Applicability) | repository-question-is-a-where |
| repositories#write-returns-void | A | absorbed | write-names-its-rows |
| repositories#write-is-one-statement | B | absorbed; `Transaction`'s `run` → fact | write-opens-no-transaction |
| repositories#one-shape-per-entity | B | absorbed (+ the A11 count) | repository-question-is-a-where |
| repositories#filter-in-the-where | B | combined | repository-question-is-a-where + invariant-held-by-the-database |
| row-codec#rows-through-row-codec | B | combined; `RowCodec` and its statics, `SchemaCodec`, the `updatedAt` renewal → fact; the A17 example dropped | storage-crossed-in-one-place + effect-model-variants + stored-record-declared-once |
| row-codec#update-passes-changed-fields | A | absorbed | update-writes-only-what-it-changes |
| where#repository-where-is-drizzles-filter | B | absorbed; key required → repository-question-is-a-where; `Keyed`, `DbFilter.encode` → fact | drizzle-where-is-its-filter |
| where#service-where-is-model-values | B | absorbed; `WhereValue` → fact | service-where-is-model-values |
| where#where-encoded-once | A | combined; the encoder's mapping and `Where.encode` → fact; the A16 example dropped | storage-crossed-in-one-place + service-where-is-model-values + repository-question-is-a-where |
| alchemy#vendored-source-first | B | absorbed; `make vendor-alchemy` and the catalog → fact | library-facts-from-the-pinned-version |
| alchemy "Where to look" (table, no `###`) | B | fact (a map of the vendored library) | — |
| alchemy#source-outranks-guide | C | absorbed; "quote `path:line`" dropped | library-facts-from-the-pinned-version |
| alchemy#nearest-example-first | C | absorbed (as Context) | library-facts-from-the-pinned-version |
| alchemy#emulator-read-at-its-tag | C | absorbed; where the pin lives → fact | library-facts-from-the-pinned-version |
| alchemy#lambda-init-acquires-nothing-disposable | A | absorbed (stated in the Requirement); "a departure is the owner's question, quoting AGENTS.md" dropped | disposable-resource-in-the-scope-that-closes-it |
| alchemy#bump-in-three-moves | C | absorbed (re-pin, changelog); the three commands → fact | library-facts-from-the-pinned-version |

Count: 26 test blocks + 22 data blocks + 6 Alchemy blocks + 1 table = 55 rows. Every unit has a
fate.

### Combinations: what each yields

- **bug-fix-lands-with-its-failing-test** = bug-fix-lands-with-its-failing-test +
  rule-tested-once-at-its-lowest-unit + backend-behaviour-proven-on-the-backend: the failing test
  sits at the lowest owning unit; an e2e case only for what the backend decides.
- **failure-compared-whole** = assertion-sees-what-it-claims + effect-test-comparators: a failure is
  compared whole, a schema error through its encoding, a tagged error by its class and every field.
- **cases-run-with-it-each** = case-reads-whole + effect-test-is-an-effect: the cases of one rule
  are rows of `it.each` or `it.effect.each`, never a loop.
- **config-from-config-provider** = case-owns-its-environment + effect-test-is-an-effect: no env
  file; configuration from a layer's argument, a `Context.Reference` or
  `ConfigProvider.fromUnknown`.
- **double-chosen-by-first-yes** = double-is-the-plainest-for-its-job +
  backend-behaviour-proven-on-the-backend + test-support-lives-with-its-users +
  effect-double-is-a-layer: the first double that fits each boundary; backend behaviour on the
  backend; a recorder in a `Ref`, shared at the second file.
- **unit-test-over-mocked-repositories** = unit-test-doubles-only-its-boundaries +
  double-is-the-plainest-for-its-job + effect-double-is-a-layer +
  rule-tested-once-at-its-lowest-unit: the real services by their `layerNoDeps` over a `Layer.mock`
  of each repository; the test asserts what a write was handed.
- **mock-a-leaf-only** = unit-test-doubles-only-its-boundaries + effect-double-is-a-layer +
  backend-behaviour-proven-on-the-backend: only boundaries are doubled, another module's exported
  service included; the database's behaviour is tested on the database.
- **fixture-variant-is-a-spread** = fixture-is-a-default-and-its-variants +
  test-support-lives-with-its-users: a variant spreads the default and moves to shared support at
  the second file.
- **test-code-at-the-bar-of-app-code** = test-support-lives-with-its-users +
  unit-test-doubles-only-its-boundaries: a helper stays in its one file; real units are composed and
  only boundaries doubled.
- **test-owns-its-resources** = case-owns-its-environment +
  disposable-resource-in-the-scope-that-closes-it: each case gets its own database or keys,
  released by the case's scope, never by hand.
- **test-clock-stands-at-zero** = test-verdict-is-determined + case-owns-its-environment +
  effect-test-is-an-effect: a live clock is asserted by relations under `it.live`; a clock is moved
  only in a delay case.
- **new-id-asserted-by-its-form** = test-verdict-is-determined + assertion-sees-what-it-claims: a
  new id's form is asserted, then the id enters the whole expected record.
- **test-file-reads-top-down** = case-reads-whole + assertion-sees-what-it-claims: the body sets,
  calls once and checks named values; no hook but a global's restore.
- **model-class-with-variants** = stored-record-declared-once + effect-model-variants: a stored
  record is a `Model.Class` whose variants are every shape.
- **unstable-model-api-checked-at-upgrade** = library-facts-from-the-pinned-version +
  effect-model-variants: after a bump, each `Model` name is checked at the new pinned source.
- **field-written-once** = stored-record-declared-once + effect-model-variants: a set-once field is
  `FieldExcept(['update', 'jsonUpdate'])` inline, whether or not it is updated today; a secret is
  `Sensitive`.
- **record-of-another-table** = stored-record-declared-once + effect-model-variants: a nested record
  is `FieldOnly(['select'])` with a default, so no write and no json shape carries it.
- **filter-in-the-where** = repository-question-is-a-where + invariant-held-by-the-database: the
  filter is in the where, a relation's consequence is `ON DELETE CASCADE`, and neither is in code.
- **rows-through-row-codec** = storage-crossed-in-one-place + effect-model-variants +
  stored-record-declared-once: rows are coded only by the one shared codec, and ids and times come
  only from the variants.
- **where-encoded-once** = storage-crossed-in-one-place + service-where-is-model-values +
  repository-question-is-a-where: one encoder; no operator at a service; the where is a literal;
  one where per key.

---

## 3. Project facts to rehouse

These leave the rule set for the project's own map. None of them is a rule.

1. **floci.** floci is the AWS emulator that the e2e run and `alchemy dev` use; the S3 and SQS layers
   are the bucket and queue code (tests#test-our-code, tests#e2e-proves-a-backend-or-a-flow).
2. **The race exemplar.** A race case sends rival requests with
   `Effect.all(…, { concurrency: 'unbounded' })`; the exemplar is `apps/e2e/api/chat.e2e.ts`
   (tests#e2e-proves-a-backend-or-a-flow).
3. **Test layer names.** An app's test layer is `<App>Test`, a client's is `<Client>Test`
   (tests#app-layer-ends-in-fresh). A model's real services over doubles are `layer<Model>Test(…)`.
4. **Test helpers in `@app-template/packages/testing`.**
   - `assertSchemaEquals` is the schema-encoding comparator (test-writing#failure-compared-whole);
   - `epoch` is the fixtures' time 0 (test-support#test-clock-stands-at-zero);
   - `isUuidV7` checks a UUIDv7 (test-support#new-id-asserted-by-its-form).
5. **The layout of a test file.** Imports, then the file's constants and fixture variants, then one
   `<flow>` effect, then a `describe` per method; a static group's test is titled
   `describe('<Group>.<fn>')` (test-writing#test-file-reads-top-down; the code follows it in 66 of
   70 files).
6. **Log assertions.** A test captures logs with `recordLogs(...)` (test-writing#log-test-asserts-the-level).
7. **Where doubles live** (test-doubles#double-chosen-by-first-yes):
   - a service over a library's client lives in a module's `adapters/`;
   - shared doubles and fixtures live in an area's `__tests__/testing/`;
   - a recorder is named `record<Thing>()` and returns `{ …, layer }`; a repository's recorder is
     `record<Entity>Writes(…)`, and its `mock` also gives the reads.
8. **The transaction's test layer** is `Transaction.layerTest`
   (test-doubles#unit-test-over-mocked-repositories). `layer` closing its dependencies and
   `layerNoDeps` leaving them open are not on this list: they are the Effect team's own names.
9. **Test vocabulary.** The words Mock, Fake, leaf, area and library seam are this project's
   glossary terms (the test-doubles header).
10. **Each case's own resource.** `PgClientTest` and `DatabaseClientTest` give a case its own
    database copy; `layerS3BucketTest` gives it a bucket (test-support#test-owns-its-resources).
11. **Concurrent cases.** `vitest.config.ts` runs each file's cases concurrently. That is the
    condition under which case-owns-its-environment applies here.
12. **Entity files** (entities#entity-file-statics):
    - an entity file holds the statics `<Name>Statement` (`setColumns`) and `<Name>Object` over a
      bucket, and the shared orders group `EntityOrder`;
    - drizzle-kit reads only `kernel/data/*/*.table.ts`; the block's stale Purpose says otherwise.
13. **Constraint names** follow `<table>_<columns>_<kind>`, as database.md › Schema says
    (entities#table-holds-what-two-writers-could-break).
14. **Where model rules live.** They are in `domain/<model>/<model>-<kind>.ts`, beside
    `<model>.model.ts`. The kinds are named `<Model>Policy` (`ensure<Rule>`, `is<Rule>`),
    `<Model>Move`, `<Model>State` and `<Model><Value>` (`build`)
    (model-rules#rules-in-groups-beside-the-model).
15. **The API contract** adds a nested record's wire shape (models#record-of-another-table).
16. **Drizzle's guidance and commands.** Drizzle's skill is at
    `repos/drizzle/drizzle-kit/skills/drizzle/SKILL.md`; Drizzle commands run through `make`
    targets; migrations follow database.md › Migrations
    (repositories#drizzle-questions-go-to-its-skill).
17. **The one codec.** `RowCodec` of `@app-template/packages/schema` is the one codec, with
    `decodeOne`, `decodeMany`, `makeInsert` and `makeUpdate`; `makeUpdate` renews `updatedAt`
    whatever its input holds. `SchemaCodec` is never called at a service
    (row-codec#rows-through-row-codec).
18. **The where helpers** (where#*, and the code fence in repositories.md):
    - `Keyed` and `DbFilter.encode` are in `packages/db`;
    - `Where.encode`, `WhereValue` and `SelectOptionsOf` are in `kernel/data`;
    - the encoder maps none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, and a
      `DateTime` → a `Date`;
    - a required key is typed with `Keyed`, not `SetRequired` (the code is mixed, 7 : 2).
19. **The one way to open a transaction** is `Transaction`'s `run`
    (repositories#write-is-one-statement).
20. **Alchemy's pin and map.**
    - Alchemy is vendored at `repos/alchemy` by `make vendor-alchemy`, at the catalog's version;
    - the "Where to look" table is a map of that copy;
    - floci's pin is in `repos/alchemy/packages/aws/src/Local/Floci.ts`;
    - a bump is three moves: the catalog, then `make vendor-alchemy`, then the CHANGELOG read for
      the names that `runtime/` uses.

    (alchemy#vendored-source-first, the table, #emulator-read-at-its-tag, #bump-in-three-moves.)

---

## 4. Where the two derivations disagreed, and what held

| Topic | Bottom-up | Top-down | What held, and why |
|---|---|---|---|
| Granularity | 30 rules, about one requirement each | 12 rules, several of them bundles (case-shows: 6 requirements; rival-writers: 4; effect-test: runner, comparators and `Layer.fresh`) | **One requirement per rule (bottom-up).** A reviewer answers each yes or no from a diff, and the traits format splits independent rules (format.md, `checkDecomposability`). Merged only where one Purpose and one contract hold: model-rules (placement with type) and repository-question (verbs with one shape; one-method-per-verb's own Purpose already says "no second answer type"). |
| Lambda init | its own rule, `serverless-init-acquires-nothing-disposable` (idiom) | folded into the principle `disposable-resource-in-the-scope-that-closes-it`, with test resources and the server pool | **Top-down's principle.** One rule yields Lambda init, a test's release and the server pool. The Lambda case is written into the Requirement, so the worth-A clause does not depend on the reader's inference. |
| "Undefined" in code | test-only | `rely-only-on-what-is-defined` extends it to code: "the code defines it … one read of the clock shared by both values" | **Test-only (bottom-up).** Top-down's text would ask for a single clock read in a service, against id-and-times-by-variant (A): the variants read the clock themselves, and no service calls `DateTime.now`. The times caveat stays explicit in effect-model-variants. |
| No retry | in test-outcome | in test-case-shares-nothing | **In test-verdict-is-determined.** A retry hides both causes (an undefined order and shared state), and the Purpose ("passes or fails by chance") is the same. |
| What the backend decides (e2e) | its own rule | a sentence inside the doubles rule | **Its own rule.** Its Subject is a backend's behaviour, not a double; a block of worth B and the bug-fix clause (A) rest on it. |
| Global stub | in the environment rule | in the doubles rule's Applicability | **case-owns-its-environment.** The block's Purpose is isolation ("a global one case replaces can reach another's"). |
| Implied value | its own rule | derived from question-as-data + rival-writers | **Its own rule.** The combination also allows an aggregate computed inside the read instead of a stored column, a different answer; a worth-B requirement would rest on inference. |
| Model rules (B, B) | kept | "not covered", left to a design group | **Kept as model-rules-beside-the-model.** No other group states "typed over the fields it reads" (grep above). The placement half overlaps design/domain-rules.md › rule-is-a-pure-function, a cross-group item. The kinds list is now open ("for example"): the code has kinds outside the old list (`…Tokenizer`, `…Pricing`, `…Cost`). |
| entity-file-statics (B) | "not covered" | "project fact" | **Both are right in part.** The names are a project fact. The portable rest ("shaping values are statics of a group named for their meaning"; "a statement's private helper stays unexported") belongs to the naming group's rules, outside this basis, so it is listed as Not covered here. |
| Effect test idiom | 3 traits | 1 bundle | **3 traits:** the runner, `Layer.fresh` (A) and the comparators (B) have distinct Subjects. |
| The Effect API for doubles | an idiom, with "a layer that leaves its dependencies open" | no idiom; `Layer.mock` and `layerNoDeps` treated as project facts | **The idiom, naming `layerNoDeps`.** It is the Effect team's own name (ai-docs `20_layer-composition.ts:32`), not a project fact, as both derivations assumed. Without the idiom, mock-a-leaf-only's Purpose (a closed layer ignores an outer double) has no home. |
| "Compared whole" for every value | both widen it from failures to every value | (same) | **Narrowed to failures and log entries.** The code holds 46 single-field assertions (`run-move.test.ts:43`); the widened rule would flag each one and add findings, against the goal. One field may be asserted when it is the case's point. |
| `deepStrictEqual` on an `Error` | "by its message alone" (today's text) | (same) | **"By its name, message and code alone":** chai 6.3.0 `index.js:1149-1150`. |
| Where (Drizzle) | an idiom | derived, with `Keyed` and `DbFilter` as project facts | **The idiom.** No principle yields "Drizzle's relational filter object", a worth-B choice. |
| Codec and where | declaration + codec in one rule; where in two forms | one rule for all of it | **Three rules:** the declaration (stored-record-declared-once), the crossing for rows and filters alike (storage-crossed-in-one-place), and the shape of the service's where (service-where-is-model-values). Each is one requirement. |
| The project's workflow over Drizzle's | "the project holds where the authors' guidance prescribes a workflow" | missing | **Kept in library-facts.** It is drizzle-questions' worth-B Applicability, and it settles the Drizzle skill against the Makefile (history.md §3B). |
| Bug fix | its own rule | inside requirement-once | **Its own rule.** Its Subject is a change of the source, and it binds while a fix is planned. |
| Rival writers | three rules | one bundle | **Three rules** (invariant, write-names-its-rows, update-writes-only-what-it-changes): three Subjects, each with an A or B worth of its own. |
| `BunCrypto.layer` clause | dropped | derived from the boundary rule | **Dropped.** Once a new id is asserted by its form, nothing invites a layer meant to fix its value; 1 site in the code. |
| property-test | absorbed | dropped | **Same outcome:** effect-test-is-an-effect names `it.effect.prop` and `it.prop`. Recorded as absorbed. |
| A38 (a helper of one file), A1, A19, A11 | applied from merged.md | applied | Both agree. A38 is merged.md's own settlement, **flagged**: the owner may reverse it. |

---

## 5. Self-check

### (1) Paste test, rule by rule

| rule | passes? | note |
|---|---|---|
| test-checks-a-requirement | yes | none |
| rule-tested-once-at-its-lowest-unit | yes | layer words are generic (function, service, flow, handler, consumer) |
| bug-fix-lands-with-its-failing-test | yes | none |
| test-verdict-is-determined | yes | none |
| backend-behaviour-proven-on-the-backend | yes | "the emulator the project runs" is conditional |
| unit-test-doubles-only-its-boundaries | yes | "another module" assumes modules exist; otherwise the clause stays idle |
| double-is-the-plainest-for-its-job | yes | none |
| case-owns-its-environment | yes | the Applicability conditions it on a concurrent runner |
| case-reads-whole | yes | none |
| assertion-sees-what-it-claims | yes | none |
| fixture-is-a-default-and-its-variants | yes | none |
| test-support-lives-with-its-users | yes, weakly | "the shared test support nearest both files" assumes such a place exists or is created |
| effect-test-is-an-effect | yes, for Effect 4 + `@effect/vitest` | version-bound |
| effect-double-is-a-layer | yes | `layerNoDeps` is Effect's own convention; the Applicability conditions it |
| effect-app-layer-fresh-in-a-test | yes, for Effect 4 | version-bound (the shared memo map) |
| effect-test-comparators | yes, for Bun + chai | its Purpose holds Bun's `Error` keys, which were not probed |
| invariant-held-by-the-database | yes | none |
| implied-value-is-stored | yes | none |
| model-rules-beside-the-model | yes | the examples carry this project's naming taste (`…Policy`, `…Move`) |
| stored-record-declared-once | yes | none |
| storage-crossed-in-one-place | yes | none |
| service-where-is-model-values | yes | "the owner on a type only a user's calls take" assumes per-user data |
| repository-question-is-a-where | yes | none |
| write-names-its-rows | yes | none |
| write-opens-no-transaction | yes, weakly | "the one way the codebase opens a transaction" assumes there is one |
| update-writes-only-what-it-changes | yes | none |
| effect-model-variants | yes, for Effect 4 `Model` | none |
| drizzle-where-is-its-filter | yes, for Drizzle v1 | none |
| library-facts-from-the-pinned-version | yes | none |
| disposable-resource-in-the-scope-that-closes-it | yes | none |

No rule names a path, a link, an application symbol or another rule.

### (2) Pairs that touch one Subject: the situation, and whether they agree

1. **test-checks-a-requirement × rule-tested-once × assertion-sees-what-it-claims: a consumer's log.**
   A message consumer logs the outcome of its handling. rule-tested-once has the consumer's test
   check what it logs; assertion-sees-what-it-claims compares that entry by its level with its
   message; test-checks-a-requirement excludes only the wording of a log no one acts on. They
   agree. A service's debug line is tested by none of them.
2. **rule-tested-once × backend-behaviour: a flow whose atomicity matters.** The flow's unit test
   checks the order of its steps; atomicity is tested e2e through the public API.
   rule-tested-once's Applicability says it does not choose doubles or a backend. They agree.
3. **bug-fix × rule-tested-once × backend-behaviour: a bug in a rival-writer guard.** The failing
   test lands with the fix and is an e2e case on the backend, because the backend decides the race.
   They agree.
4. **test-verdict-is-determined × case-owns-its-environment × effect-test-is-an-effect: a moved
   `updatedAt`.** A case that `updatedAt` moves on update: moving the clock is barred, since this
   is not a delay or an expiry, so the case uses `it.live` and asserts a relation. That matches the
   code (`chat-store.service.test.ts:103`). They agree.
5. **test-verdict-is-determined × effect-model-variants: a create's two times.** A test of a create
   under `it.effect` asserts the two times exactly, because the `TestClock` fixes them. A rule
   comparing the two times is barred in code. These are distinct Subjects, and they agree.
6. **case-owns-its-environment × case-reads-whole: a web test.** A web test stubs `location` and
   restores it in an `afterEach`. The first allows the stub, since no seam reads `location`; the
   second allows a hook that only restores it. They agree.
7. **case-owns-its-environment × effect-test-is-an-effect: configuration.** One bars the ambient
   environment; the other says where configuration comes from. They agree.
8. **case-owns-its-environment × disposable-resource: a test database.** One gives each case its
   own copy; the other releases it by the case's scope. They agree.
9. **effect-test-is-an-effect × disposable-resource: the body's scope.** The ban on `Effect.scoped`
   and the runner's per-case scope agree.
10. **unit-test-doubles-only-its-boundaries × double-is-the-plainest × effect-double-is-a-layer: a
    service that writes and reads its repository.** The boundary is the repository. Its kind is a
    recorder, since the case asserts the write. Its form is a layer with a `Ref`, given to the
    service's `layerNoDeps` and to its own module's collaborators built the same way. "Only the
    flow's operations" is stated once, in double-is-the-plainest; the idiom gives the mechanism.
    They agree.
11. **unit-test-doubles-only-its-boundaries × backend-behaviour: a repository.** It is never
    unit-tested over a double; it is tested e2e. They agree.
12. **backend-behaviour × double-is-the-plainest item 1: an adapter over an HTTP client.** The
    adapter's own logic is unit-tested at the library's test seam; what a store decides is tested
    on the store. Both are split by what decides the behaviour. They agree.
13. **assertion-sees-what-it-claims × effect-test-comparators.** A schema error compared through
    its encoding and a tagged error by its class and every field are both compared whole.
    `moved.status` checked with `strictEqual` is allowed: the case is about that field, and it is
    not a model compared whole. A passed-through error compared by identity uses `strictEqual`,
    which is not `deepStrictEqual`. They agree.
14. **fixture-is-a-default × test-support-lives-with-its-users × effect-model-variants: a fixture's
    id.** A fixture builds `new Order({ id: OrderId.make('…') })`. A fixture is test data, not a
    service, so the variant-only rule for ids does not reach it. They agree.
15. **invariant-held-by-the-database × write-names-its-rows × update-writes-only-what-it-changes:
    two writers move one record.** The constraint refuses the second insert. A guarded update
    (key + status) misses, and the miss is a defect, a lost race. The update passes only changed
    fields, or every column under the status guard. They agree.
16. **implied-value-is-stored × repository-question-is-a-where: a signed URL.** A signed URL is
    filled on each read: implied-value-is-stored's Applicability excludes a value computed without
    another table. A chat's state taken from its runs is stored. They agree.
17. **repository-question-is-a-where × write-names-its-rows: a write's key.** The where type
    requires a key; a write reaches only the rows its key names. These are the type and the reach
    of one fact, and they agree.
18. **repository-question-is-a-where × service-where-is-model-values × storage-crossed-in-one-place
    × drizzle-where-is-its-filter.** The service where holds model values; the one shared function
    translates it; the repository where is Drizzle's filter object; one shared function renders it
    for a core-builder statement. The two "one function" clauses cover different crossings (domain
    → store filter, store filter → SQL). They agree.
19. **storage-crossed-in-one-place × service-where-is-model-values: narrowing a where.** A method
    that must narrow a caller's where narrows the type and does not rebuild the where; the caller
    writes a literal. They agree.
20. **stored-record-declared-once × storage-crossed-in-one-place × effect-model-variants.** The
    declaration, the crossing and the API are three layers of one design. They agree.
21. **model-rules-beside-the-model × rule-tested-once: a check.** A check is a pure function beside
    the model, and its cases sit at that function. They agree.
22. **write-opens-no-transaction × disposable-resource.** They share no situation.
23. **library-facts × effect-model-variants: an Effect bump.** `Model`'s names are checked at the
    new pin, and the idiom's Applicability says the module is unstable. They agree.

No pair asks for different code in one situation once the Applicabilities above are applied. Six
of those Applicabilities are new text, each fixing a pull found here or in the code:
- assertion-sees-what-it-claims: one field may be asserted;
- implied-value-is-stored: a signed URL is not an implied value;
- case-reads-whole: a hook that restores a global may stay;
- rule-tested-once: it sets no test kind;
- effect-test-comparators: "each field it carries";
- model-rules-beside-the-model: the kinds are open.

### (3) Every block of today has a fate

55 of 55 rows in section 2.

### (4) Every worth-A and worth-B requirement survives

- **Worth A** (14), all stated in rule text:
  - bug-fix-lands-with-its-failing-test, never-assert-the-undefined, no-retry-of-a-failing-test;
  - app-layer-ends-in-fresh, global-stub-only-where-no-seam-reads, test-owns-its-resources,
    test-clock-stands-at-zero;
  - table-holds-what-two-writers-could-break, id-and-times-by-variant, field-written-once,
    write-returns-void, update-passes-changed-fields, where-encoded-once;
  - lambda-init-acquires-nothing-disposable.

  None depends on the reader's inference: each part of each combination is written in some rule.
- **Worth B** (26): all survive, apart from the partial items under Not covered:
  - entity-file-statics: its names are a project fact, and its residue is held by another group;
  - rules-in-groups-beside-the-model: the clause on spans per kind;
  - the `Keyed` vs `SetRequired` choice inside repository-where-is-drizzles-filter.

### Not covered (worth A or B requirements this basis does not yield)

- **entities#entity-file-statics (B).**
  - Two requirements are portable: "an entity's shaping values are statics of a group named for
    its meaning", and "a helper one statement uses stays unexported in its file". Today the naming
    group states both (design/naming-groups.md › exported-function-is-a-static-of-its-group and its
    Applicability); this basis does not.
  - The names `<Name>Statement` and `<Name>Object` are project facts.
  - If the naming group's basis drops those lines, nothing says where an entity-shaping helper
    goes.
- **model-rules#rules-in-groups-beside-the-model: spans per kind** (checks `Effect.fnUntraced`,
  moves `Effect.fn('<Model>Move.<verb>')`). This is Effect tracing style, and the Effect functions
  group must hold it. Its fixed-value-as-a-static clause is held by
  design/naming-symbols.md › class-fixed-value-is-a-static.
- **Mixed code that a project-named rule used to decide.**
  - drizzle-where-is-its-filter requires the key by type but cannot name `Keyed` over `SetRequired`
    (7 : 2 in the code).
  - effect-double-is-a-layer fixes `Ref` but not the `record<Thing>` family name or its return
    shape.
  - Unless the project map binds these, an implementer and a reviewer copy different neighbours
    (merged.md root cause 7).

---

## 6. Where the cascade model does not fit this group

1. **No layer for a project convention.** `record<Thing>`, `<Name>Statement`, the
   `…Policy`/`…Move`/`…State` suffixes, `Keyed`, and a `describe` per method are neither principles
   nor library idioms. Yet where the code is mixed (`Ref` 38 : push 19; `assertEquals` 46 :
   `deepStrictEqual` 313; `Keyed` 7 : `SetRequired` 2), the rule was what decided. With them moved
   to "project facts, not a rule", the model needs that map to bind, or it needs a fourth layer.
2. **Idioms are version-bound.** Several idioms hold only for one version:
   - `Layer.fresh` exists for Effect 4's shared memo map;
   - the `@effect/vitest` API;
   - `Model`, which is marked unstable;
   - Drizzle v1's filter objects;
   - Bun's `Error` keys, and chai 6's way of comparing an `Error`.

   A pasted idiom is wrong under another version, so its Applicability must carry the version, a
   fact that ages.
3. **"Narrower wins by text" needs both rules loaded, and `paths:` decides loading.** Three rules
   bind where their files do not load today:
   - bug-fix-lands-with-its-failing-test binds while a fix is planned in source;
   - disposable-resource binds `apps/*/` layer files and Lambda init, outside `runtime/**`;
   - library-facts binds plans and docs.

   Text cannot fix where a rule loads.
4. **One requirement across groups.** "Two rules never state one requirement" holds inside a group,
   but groups are cut apart, and the model does not say which group owns a shared principle:
   - library-facts-from-the-pinned-version against effect/core.md › api-checked-against-the-vendored-source
     and › other-packages-checked-at-their-source;
   - write-opens-no-transaction against design/writes-and-sends.md › writes-in-one-transaction;
   - invariant-held-by-the-database, write-names-its-rows and update-writes-only-what-it-changes
     against design/writes-and-sends.md › no-lock-in-the-process (which repeats the A1 count
     sentence);
   - model-rules-beside-the-model against design/domain-rules.md › rule-is-a-pure-function and
     naming-groups' Applicability;
   - rule-tested-once against domain-rules' "pieces tested alone, a combination only for what it
     adds";
   - service-where-is-model-values against naming-symbols › method-argument-types-from-the-model.
5. **A small basis is out of reach for this group.** Tests, data and a deploy library share no
   Subject. At one requirement per rule, 30 rules replace 55 units; the top-down attempt reached 12
   only by bundling 4 to 6 requirements per rule. A target of 5 to 9 would lose A and B
   requirements or bundle them.
6. **"One requirement" bends for gotchas of worth A.** Some sit as a clause or an Applicability:
   - "no rule compares a new record's two times";
   - "a passed-through failure is compared by identity";
   - the Lambda init case.

   test-verdict-is-determined holds two faces of one Purpose (the undefined, the retry), and
   double-is-the-plainest holds the kind and the content of a double. A strict split would add
   about 8 one-line rules.
7. **Self-sufficiency costs words, and some words have no generic form.** Terms the glossary used
   to define (boundary, seam, stub, recorder) are now defined inline. "Area" has no generic
   equivalent ("the shared test support nearest both files"), and "the one way the codebase opens a
   transaction" assumes such a way exists.
8. **"Principle" overstates some data rules.** One method per verb, one shape per entity, a
   service's where of model values, and a stored implied value are portable as text. But "holds in
   any codebase of this style" is the owner's design choice, not a checked fact.
9. **Settled by research, not by the owner.** The basis writes A38 (a one-file helper stays) and A1
   (a count per owner, checked first) as rules, from merged.md's settlements; neither carries the
   owner's word yet.

## Unverified

- Bun's `Error` position keys breaking `Equal.equals`: only the helper's WORKAROUND comment says so;
  not probed.
- That Vitest's `assert` used by `@effect/vitest` resolves to this exact chai 6.3.0 copy: not traced
  through the module graph; several vitest builds sit in `node_modules/.bun`.
- That this basis gives the same verdicts as today's rules on real diffs: no replay was run.
- The worth grades are the matrix's; the 46-assertion count is a regex over call shapes, and it
  misses multi-line calls.
