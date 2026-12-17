# Basis, bottom-up: tests, Drizzle, Alchemy (rules-cleanup L1)

Group: every `###` block of `.claude/rules/effect/{tests,test-writing,test-doubles,test-fixtures,test-support}.md`,
`.claude/rules/drizzle/*.md`, `.claude/rules/alchemy/alchemy.md` on `docs/rules-cleanup` (HEAD 71d1f51909):
**54 blocks** (26 tests, 22 drizzle, 6 alchemy), plus alchemy's "Where to look" table (no `###`).
Inputs: the 12 files read whole; `research/matrix-tests-drizzle-alchemy.md`,
`research/portability-tests-drizzle-alchemy.md`, `research/merged.md` (A1, A11, A16, A17, A19, A38, B3,
root causes), `research/format.md`.

Result: **30 rules** (23 principles, 7 idioms) replace 54 blocks. Every A/B requirement is kept or
derived, except the ones listed under "Not covered". 16 project facts leave the rule set.

Resolutions followed: A19 (models and plain data by `assert.deepStrictEqual` in tests), A38 (a helper
one file uses stays in it; **settled by merged.md but flagged: the owner may still reverse it**),
A1 (a count per owner fits no constraint: check first, accept the overshoot), A11 (a count's
return), A16 and A17 (the bad examples go; no application code in the new rules). Matrix owner
decision 2 = A19; owner decision 1 = A38. B3 (one floci per machine) touches only a project fact
here.

Library facts the Purposes state, checked at the vendored source:
- `Layer.fresh` "always builds with a fresh memo map, bypassing the shared cache", v4 shares memoization
  across provides: `repos/effect/migration/layer-memoization.md:74-91`.
- `it.effect`/`it.live` give a fresh `Scope` and close it; "Do not wrap the test body in `Effect.scoped`":
  `repos/effect/packages/vitest/README.md:101,313`; `TestClock` starts at 0: `:173`; sync `it.prop` rejects
  an Effect: `:81-82`; `flakyTest` retries: `:75`, `src/internal/internal.ts:498` (`Schedule.recurs(10)`).
- Suites run concurrently here: `vitest.config.ts:4` (`sequence = { concurrent: true }`); `{ concurrent: false }`
  serialises a suite: README `:35,55`.
- Bun's `Error` position keys make `Equal.equals` on equal errors fail at random: stated only in
  `packages/testing/schema.test-util.ts:11-13` (a WORKAROUND comment), **not probed**.
- Lambda init vs request scope: `repos/alchemy/AGENTS.md:712-717` ("MUST NOT acquire disposable
  resources … best-effort 500 ms SIGTERM window on Lambda").

---

## 1. Method, in one pass

Each block → bare requirement → clustered by what it protects (its Purpose):

| Cluster (what it protects) | Members (bare) |
|---|---|
| A test fails exactly when a requirement breaks | test-our-code, never-assert-the-undefined, no-retry, log-test-asserts-the-level, failure-compared-whole, new-id-asserted-by-its-form, test-clock (live-clock half), property-test |
| A rule's change breaks one test, at its unit | rule-once-at-its-lowest-seam, bug-fix-lands-with-its-failing-test, unit-test-over-mocked-repositories (handler and use-case clauses) |
| What only the backend decides is proven on it; doubles never become a second backend | e2e-proves-a-backend-or-a-flow, double-chosen-by-first-yes, mock-a-leaf-only, unit-test-over-mocked-repositories |
| No case sees another's state | test-owns-its-resources, config-from-config-provider, global-stub-only-where-no-seam-reads, test-clock (moved-clock half), app-layer-ends-in-fresh |
| A reader sees a case whole; one fact one definition | test-file-reads-top-down, cases-run-with-it-each, fixture-builds-the-model, fixture-variant-is-a-spread, test-code-at-the-bar-of-app-code |
| The Effect test runner's contract | effect-vitest, test-returns-its-effect, services-read-from-the-context, property-test |
| Stored data stays right under rival writers | table-holds-what-two-writers-could-break, update-passes-changed-fields, write-returns-void, one-method-per-verb (key clause), repository-where (key), write-is-one-statement |
| One statement of each shape | model-class-with-variants, field-written-once, record-of-another-table, id-and-times-by-variant, rows-through-row-codec, rules-in-groups-beside-the-model, rule-typed-over-its-fields |
| A question is data the database answers | one-method-per-verb, filter-in-the-where, one-shape-per-entity, bucket-derived-value-and-payload, the three where blocks, implied-value-is-a-stored-column |
| A library's facts come from its pinned version | vendored-source-first, source-outranks-guide, nearest-example-first, emulator-read-at-its-tag, bump-in-three-moves, unstable-model-api-checked-at-upgrade, drizzle-questions-go-to-its-skill |
| A serverless instance leaks nothing | lambda-init-acquires-nothing-disposable |

---

## 2. The basis, as traits

Each rule: one requirement; Applicability says where it stops; neutral examples (`Order`, `Customer`);
no link, no path, no rule naming another. A narrower rule states its own scope; a general rule lists
no exception by name.

### Tests: principles

#### test-checks-a-requirement
- **Layer:** principle
- **Subject:** what a test checks.
- **Requirement:** a requirement of the user or the business, or a rule a unit applies, with the
  edge cases at its boundary (a limit reached, a race, a rollback, a retry, an interrupt); never what
  a library, the framework, the type checker or the test support guarantees, nor the code restated
  (a wiring, a field-by-field mapping, a constant, a log's wording).
- **Applicability:** every automated test. Where a log line is itself a requirement (someone reads
  it to act), its level and its message are what is checked.
- **Purpose:** a test of what others guarantee, or of the code restated, fails when they or the
  code's shape change and stays green when a requirement breaks.
- **Absorbs:** tests#test-our-code; test-writing#log-test-asserts-the-level (with the next rule but one).

#### rule-tested-once-at-its-lowest-seam
- **Layer:** principle
- **Subject:** where a rule is tested.
- **Requirement:** once, at the lowest unit that owns it — a pure domain function before the service
  that calls it, a service before the flow that composes services, a flow before the transport
  handler; a test of an outer unit checks only what that unit adds (a flow: the order of its steps
  and what it emits; a handler: the status, the headers, the shape on the wire; a message consumer:
  how its handling ends and what it logs).
- **Applicability:** layered code whose outer units compose inner ones. Behaviour that only a
  database, an object store or a queue decides belongs to the code over that backend.
- **Purpose:** a rule's change breaks exactly one test, at the unit that holds the rule.
- **Absorbs:** tests#rule-once-at-its-lowest-seam.

#### bug-fix-carries-its-failing-test
- **Layer:** principle
- **Subject:** the fix of a bug.
- **Requirement:** it lands in the same change as a test that fails without it, at the lowest unit
  that owns the broken rule.
- **Applicability:** every fix of behaviour; not a fix of wording, docs or configuration that
  changes no behaviour.
- **Purpose:** the failing test proves the fix, and the bug's return breaks the unit that holds
  the rule.
- **Absorbs:** tests#bug-fix-lands-with-its-failing-test.

#### test-outcome-is-determined
- **Layer:** principle
- **Subject:** what a test asserts, and a test that fails at random.
- **Requirement:** a test asserts only what the code under test determines: what the code leaves
  open (the order of rows with equal sort keys, an instant read from a live clock, a generated id)
  is asserted by a relation or a form (`shipped.at >= placed.at`, "a valid UUIDv7"), never pinned;
  a test that fails at random has its cause found and fixed, never a retry.
- **Applicability:** every test. Where the code does fix the value (an explicit tiebreak, a clock
  the test controls, an id passed in), it is asserted exactly.
- **Purpose:** an assertion on what the code leaves open passes or fails by chance, and a retry
  hides the race that made it fail.
- **Absorbs:** tests#never-assert-the-undefined, tests#no-retry-of-a-failing-test.

#### backend-behaviour-proven-on-the-backend
- **Layer:** principle
- **Subject:** what a database, an object store or a queue decides: what it accepts, refuses,
  races or rolls back.
- **Requirement:** it is proven by a test that runs the code over a real instance of that backend,
  or the emulator the project runs for it, entering at the code that talks to it or at the public
  API, never by a unit test over a double.
- **Applicability:** a repository, a storage or queue client, a transaction's atomicity, a guard
  against rival writers. A service over a library's client is not this: its test is a unit test.
  Context: atomicity — the backend refuses one write (a constraint the test adds) and no row is kept,
  no message sent; a race — rival requests sent at once, asserting an outcome that holds whichever
  wins, which turns red when the guard is removed.
- **Purpose:** only the real backend refuses, races and rolls back, so a double that imitates it
  proves the double.
- **Absorbs:** tests#e2e-proves-a-backend-or-a-flow; test-doubles#double-chosen-by-first-yes item 5;
  the database sentence of test-doubles#mock-a-leaf-only.

#### unit-test-doubles-only-its-boundaries
- **Layer:** principle
- **Subject:** what a unit test runs real and what it doubles.
- **Requirement:** it runs the unit and the collaborators of its own module real, and doubles only
  what the unit reaches across a boundary it does not own: storage (a repository), an outside
  service (a model provider, a queue's sender), a service another module exports; a transport
  handler's test doubles the one service it calls.
- **Applicability:** unit tests; a unit test reaches no real backend. It never doubles another
  module's inner units.
- **Purpose:** the unit's real behaviour runs with its real neighbours, and a test doubles only its
  neighbour at the boundary, never another module's inside.
- **Absorbs:** test-doubles#unit-test-over-mocked-repositories (its principle),
  test-doubles#mock-a-leaf-only (its principle), the "compose the real, double only what the seam
  leaves out" clause of test-support#test-code-at-the-bar-of-app-code.

#### double-is-the-plainest-for-its-job
- **Layer:** principle
- **Subject:** the double of each boundary a case touches.
- **Requirement:** per boundary, the first fitting kind: (1) a library's client — the library's own
  test seam (its test client or server), only in the test of the unit that calls the library;
  (2) canned reads only — a stub returning them; (3) the case asserts what the boundary was handed —
  a recorder keeping each call's arguments; (4) reads that change across a case's steps — a scripted
  sequence of answers. Never a double that interprets a query or stores and reads back: a case
  asserts what a write was handed, never a read back.
- **Applicability:** doubles in unit tests.
- **Purpose:** one job has one kind of double, so a reader learns one vocabulary, and no double
  grows into a second database that drifts from the real one.
- **Absorbs:** test-doubles#double-chosen-by-first-yes items 1-4; the "asserts the row, set and
  where a write was handed, never a read back" clause of unit-test-over-mocked-repositories.

#### case-owns-its-environment
- **Layer:** principle
- **Subject:** what a test case reads beyond the code: a database, a bucket, configuration, the
  clock, a process global, shared state.
- **Requirement:** each case gets its own instance of each, provided to that case and released by
  whatever provided it, never cleaned up by hand and never read from the ambient environment (an env
  file, a global another case can change); a suite whose cases must share one stateful resource
  partitions it (each case its own keys) or runs its cases one after another.
- **Applicability:** runners that run a file's cases concurrently. A value carried only by a process
  global that no injectable seam reads (a browser global, a build tool's environment) is stubbed in
  the case and restored after it, the one teardown hook a test file may hold; a value a seam reads is
  provided at the seam, never stubbed globally. A clock is moved only in a case about a delay or an
  expiry, inside that case, never for a whole shared block.
- **Purpose:** cases run concurrently, so state one case sets reaches another; the provider that
  built a resource releases it, and no case sees another's rows.
- **Absorbs:** test-support#test-owns-its-resources, test-doubles#global-stub-only-where-no-seam-reads.

#### case-reads-whole
- **Layer:** principle
- **Subject:** a test case.
- **Requirement:** each case is a named test whose body alone shows what it sets, the one call it
  makes and what it checks, in that order and apart; no setup or teardown hook does part of it, and
  the cases of one rule are rows of a table the runner names one by one, never a loop around the
  test nor a lookup by key.
- **Applicability:** every test.
- **Purpose:** a reader sees in one case what it sets, does and checks, and each case fails under its
  own name.
- **Absorbs:** test-writing#test-file-reads-top-down (body and hooks), test-writing#cases-run-with-it-each.

#### assertion-compares-the-whole-value
- **Layer:** principle
- **Subject:** an assertion on a value a case checks.
- **Requirement:** it compares the whole expected value, its parts named (an object with named
  fields, never a bare tuple a comment explains), with a comparator that sees every field; never a
  part alone (an error's message or tag string, a log's message without its level).
- **Applicability:** a value the unit passes on unchanged from a double is compared by identity,
  which also proves it was not rebuilt. A value the code cannot fix (a generated id) has its form
  asserted and then builds the expected value.
- **Purpose:** a comparison that sees part of a value passes a wrong one, and named parts show what
  each number means.
- **Absorbs:** test-writing#failure-compared-whole (its principle and Applicability),
  test-writing#log-test-asserts-the-level, the named-values clause of test-file-reads-top-down.

#### fixture-is-a-default-and-its-variants
- **Layer:** principle
- **Subject:** test data for a domain model.
- **Requirement:** a model has one default fixture, a valid value built through the model's own
  constructor in its domain types (its branded ids, its time type); a case's variant spreads the
  default and overrides only the fields the case is about.
- **Applicability:** fixtures of domain models. A test of decoding passes the stored form (nulls,
  the storage's date type), since that is what decoding receives.
- **Purpose:** a fact has one definition, and a case states only what it is about.
- **Absorbs:** test-fixtures#fixture-builds-the-model, test-fixtures#fixture-variant-is-a-spread.

#### test-support-lives-with-its-users
- **Layer:** principle
- **Subject:** a helper, a double or a fixture variant in test code.
- **Requirement:** one a single test file uses stays in that file; when a second file needs the same
  one, it moves to the shared test support of the area both files belong to, which is read before
  any new helper, double or fixture is written.
- **Applicability:** test code; a library's test helpers are not test support.
- **Purpose:** a fact has one definition, and a reader finds a shared one in one place instead of a
  near copy.
- **Absorbs:** test-support#test-code-at-the-bar-of-app-code (helper part, as merged.md A38 settles
  it, flagged); the move clauses of double-chosen-by-first-yes item 3 and fixture-variant-is-a-spread.

### Tests: idioms

#### effect-test-is-an-effect
- **Layer:** idiom (Effect 4, `@effect/vitest`)
- **Subject:** a test of Effect code.
- **Requirement:** it is an effect returned to `@effect/vitest` — `it.effect` (test services, its
  `TestClock` at 0), `it.live` when the real clock is the point, `it.effect.each` for a table,
  `it.effect.prop` for a property — which reads its services from the context
  (`const orders = yield* Orders`) under the layers it provides, its configuration from a
  `ConfigProvider.fromUnknown({ … })` or the layer's arguments, and a failure as a value
  (`Effect.flip`); it never runs the effect itself (`Effect.runSync`, `Effect.runPromise`) nor
  wraps it in `Effect.scoped`.
- **Applicability:** Effect code under Vitest; a synchronous function's test uses `it`, `it.each`,
  `it.prop`.
- **Purpose:** the runner provides the test services and a fresh `Scope` per test and closes it, and
  the test reads its services as the code under it does.
- **Absorbs:** test-writing#effect-vitest, #test-returns-its-effect, #property-test-is-it-effect-prop,
  test-support#services-read-from-the-context; the API half of cases-run-with-it-each and
  config-from-config-provider.

#### effect-double-is-a-layer
- **Layer:** idiom (Effect 4)
- **Subject:** a double in a unit test of Effect services.
- **Requirement:** a boundary's double is a layer of its service — `Layer.mock(Orders, { … })` with
  only the methods the case's flow may call (`{}` by default), a recorder keeping its calls in a
  `Ref` — given to the unit under test built from a layer that leaves those dependencies open.
- **Applicability:** services whose layer can be built without its dependencies; a layer that
  already provides its own dependencies is never the unit under test.
- **Purpose:** `Layer.mock` makes a method not given die with `UnimplementedError`, so a call the
  flow should not make fails the case; a layer that provided its own dependencies ignores a double
  given from outside.
- **Absorbs:** the API half of unit-test-over-mocked-repositories and mock-a-leaf-only; the `Ref` of
  double-chosen-by-first-yes item 3.

#### effect-app-layer-fresh-in-a-test
- **Layer:** idiom (Effect 4)
- **Subject:** an application's whole layer built inside a test that also provides some of the same
  layers (a database's or an SDK's client).
- **Requirement:** the application's layer is wrapped in `Layer.fresh`, and the clients it shares
  with the test are provided past that boundary: `App.pipe(Layer.fresh, Layer.provideMerge(Clients))`.
- **Applicability:** Effect 4, which shares one memo map across `Effect.provide` calls; a test that
  builds no application layer has no need of it.
- **Purpose:** without it the application reuses the instances the test built through the shared
  memo map; with it they share only the clients given past the boundary.
- **Absorbs:** tests#app-layer-ends-in-fresh.

#### effect-failure-compared-by-its-encoding
- **Layer:** idiom (Effect 4 under Bun)
- **Subject:** the comparator of an assertion in an Effect test.
- **Requirement:** an error of a `Schema` class is compared by encoding the actual and the expected
  through its schema and comparing the encoded forms (`Schema.Array(OrderNotFound)` for a list); a
  `Data.TaggedError` by `assert.instanceOf` and `assert.strictEqual` on each field it reads; a model
  or plain data by `assert.deepStrictEqual`; never `Equal.equals` (`assertEquals`) on an error, nor
  `assert.deepStrictEqual` on an `Error`, nor its `_tag` string.
- **Applicability:** Effect tests run by Bun.
- **Purpose:** Bun adds its own keys to an `Error` once the JIT compiles its builder, so
  `Equal.equals` on two equal errors fails at random (unverified here); `deepStrictEqual` judges an
  `Error` by its message alone; an encoded form holds the fields alone.
- **Absorbs:** test-writing#failure-compared-whole (its API); merged.md A19's model comparator.

### Data: principles

#### invariant-held-by-the-database
- **Layer:** principle
- **Subject:** a rule over stored rows that two concurrent writers could break, and a child's life
  bound to its parent.
- **Requirement:** the table enforces it with a constraint — one active record per parent: a
  partial unique index over the active states; an owner copied from the parent: a foreign key over
  the pair (`(order_id, customer_id)` → `orders (id, customer_id)`); a checked value: a `check` no
  stricter than the model's; a child that dies with its parent: `ON DELETE CASCADE` — and the
  model's check still runs first, for a typed refusal.
- **Applicability:** relational storage. A rule no constraint can express, such as a count across
  an owner's records, has none: it is checked before the write and an overshoot under a race is
  accepted.
- **Purpose:** a check before the write lets two concurrent writers through; the table's refusal is
  the one no path skips.
- **Absorbs:** entities#table-holds-what-two-writers-could-break; the relation half of
  repositories#filter-in-the-where.

#### implied-value-is-stored
- **Layer:** principle
- **Subject:** a value another table's rows imply.
- **Requirement:** a column that the transactions changing those rows also move, not derived on
  each read.
- **Applicability:** a value a model function derives from the one row its read already nests
  stays derived.
- **Purpose:** a read costs no second query, and a nested row already holds what derives from it.
- **Absorbs:** entities#implied-value-is-a-stored-column.

#### model-rules-beside-the-model
- **Layer:** principle
- **Subject:** a domain model's rules.
- **Requirement:** the model holds its fields and no behaviour; each rule is a pure function over the
  fields it reads (a pick of them, or the model's field type for a transition, never the class), in
  a unit named for its kind beside the model — checks that pass or fail and write nothing
  (`OrderPolicy.ensureShippable`, `isShippable` where a flow only branches), transitions returning
  the next state (`OrderMove.ship`), what the values say of the record (`OrderState`), a value built
  for one use (`OrderLabel.build`) — and the model imports none of them.
- **Applicability:** domain models with rules; a model with none has no such unit.
- **Purpose:** the model stays its fields, a rule's unit names its kind at the call, and a plain
  struct (a variant, another module's shape, a spread) passes to a rule.
- **Absorbs:** model-rules#rules-in-groups-beside-the-model, model-rules#rule-typed-over-its-fields.

#### model-states-every-shape
- **Layer:** principle
- **Subject:** a stored record's model and the shapes it takes: the row read, the row written, the
  wire.
- **Requirement:** one field list states them all: each field declares on itself which writes may
  set it (a field set once at insert is excluded from updates whether or not anything updates it
  today), whether a client may see it, and whether it is read only from another table; every shape,
  and every conversion between the model and a row, is derived from it through one shared codec,
  never written or converted by hand at the call.
- **Applicability:** models of stored records. A record no table holds (a totals read model, a
  request) is a plain schema class built by its constructor.
- **Purpose:** each use is stated once, so no write or wire shape repeats a field's rule, and a
  create reads build, encode, insert.
- **Absorbs:** models#model-class-with-variants, #field-written-once, #record-of-another-table (their
  principle); row-codec#rows-through-row-codec (its principle and Applicability).

#### repository-question-is-a-where
- **Layer:** principle
- **Subject:** a repository's methods and the questions they answer.
- **Requirement:** one method per verb (select one, select many, insert, update, delete, count,
  aggregate); each question is data — a where typed from the entity, naming only the fields it
  filters by, answered whole by the database; a new question is a new field of the where, never a
  new method, and no filter runs in code after the read.
- **Applicability:** reads that filter alike share one where; a read by either of two keys takes one
  where per key; an order is an option of the read, not a method.
- **Purpose:** a new question adds no method and no second answer type, and no caller sees rows it
  must drop.
- **Absorbs:** repositories#one-method-per-verb, repositories#filter-in-the-where (filter half); the
  "a where is a literal of its fields, never a record whole" clause of where#where-encoded-once.

#### one-shape-per-entity
- **Layer:** principle
- **Subject:** the type a repository's reads return.
- **Requirement:** one shape per entity: a related entity is a field the same query fills, one level
  deep, and a value derived per record (a signed URL) a field its reads fill; an option never changes
  the return type.
- **Applicability:** a write's insert and update shapes are no second shape; an aggregate read
  returns its read model's row and a count a number; a payload few callers need (an object's bytes)
  is one verb returning the entity extended with it, so only that caller pays for it.
- **Purpose:** a caller decodes one type whatever it asked.
- **Absorbs:** repositories#one-shape-per-entity, repositories#bucket-derived-value-and-payload.

#### write-names-its-rows
- **Layer:** principle
- **Subject:** a repository write: how it finds its rows, what it returns, a miss.
- **Requirement:** it finds its rows by their key, which the where's type requires, never by a filter
  that could match every row; it returns nothing, and it fails as a defect when a row it names is
  missing.
- **Applicability:** object-storage writes are idempotent and never fail on a missing object; a write
  that measures what it stores returns the measure.
- **Purpose:** a write never reaches rows it did not name, and since the caller checked the rule
  first, a miss is a lost race, not an answer.
- **Absorbs:** repositories#write-returns-void; the key clauses of one-method-per-verb and
  where#repository-where-is-drizzles-filter.

#### transaction-belongs-to-the-flow
- **Layer:** principle
- **Subject:** a repository write and the transaction around it.
- **Requirement:** a write is one statement and opens no transaction; rows that commit together are
  one write per table, which the service ordering them commits in one transaction, through the one
  way the project opens one.
- **Applicability:** relational writes; object storage joins no transaction.
- **Purpose:** one place decides what commits together: the service that orders the writes.
- **Absorbs:** repositories#write-is-one-statement.

#### update-writes-only-what-it-changes
- **Layer:** principle
- **Subject:** what an update passes.
- **Requirement:** only the fields it changes.
- **Applicability:** an update that writes a record as read, every column, goes under a where on the
  field each rival write moves (a status), so a rival's change makes it miss.
- **Purpose:** a column a rival changed between the read and the write keeps its value.
- **Absorbs:** row-codec#update-passes-changed-fields.

#### where-in-two-forms
- **Layer:** principle
- **Subject:** a query's where, at the service and at the repository.
- **Requirement:** a service's where is the model's values alone — a branded id, an optional value,
  a list, a range; its key, and the owner on a type only a user's calls take, required; a narrowing a
  caller may leave out an absent key — and one function translates it to the repository's storage
  filter; no service method writes a storage operator, copies a where's field, picks its fields or
  tests which it holds.
- **Applicability:** services over a repository that takes a storage filter.
- **Purpose:** a caller writes a where from the values it holds, knowing nothing of the storage's
  filter, and one function turns the model's values into it.
- **Absorbs:** where#service-where-is-model-values, where#where-encoded-once (its principle).

### Data: idioms

#### effect-model-variants
- **Layer:** idiom (Effect 4 `effect/schema` `Model`)
- **Subject:** a stored record's model, its id and its times.
- **Requirement:** a `Model.Class` (a record no table holds: a `Schema.Class`); id
  `Model.UuidV7Insert(OrderId)`, times `Model.DateTimeInsertFromDate` and
  `Model.DateTimeUpdateFromDate`, a set-once field `CustomerId.pipe(Model.FieldExcept(['update',
  'jsonUpdate']))` inline, a secret `Model.Sensitive`, a record of another table
  `Model.FieldOnly(['select'])` with a constructor default; ids and times come only from these
  variants, never from a service (`DateTime.now`, a generator of its own), and no rule compares a new
  record's two times.
- **Applicability:** `Model` and `VariantSchema` are `@stability unstable`: each name is checked at
  the pinned version.
- **Purpose:** the variants make ids and times, so no service makes one, and each time is its own
  read of the clock, so a new record's two may differ.
- **Absorbs:** models#id-and-times-by-variant; the API of model-class-with-variants,
  field-written-once, record-of-another-table, rows-through-row-codec; models#unstable-model-api-checked-at-upgrade (with the next-but-two rule).

#### drizzle-where-is-its-filter
- **Layer:** idiom (Drizzle ORM v1)
- **Subject:** a repository's where.
- **Requirement:** Drizzle's own filter object over its table; a relational query
  (`db.query.orders.findFirst({ where })`) takes it as it is, a core-builder statement (`update`,
  `delete`, a plain `select`) through one shared function that renders it; no other code builds SQL
  from a where.
- **Applicability:** Drizzle v1's relational-query object filters, checked at the pinned version.
- **Purpose:** Drizzle types and renders the filter, so no encoder of ours builds SQL.
- **Absorbs:** where#repository-where-is-drizzles-filter (minus its key clause).

### Libraries: principle and idiom

#### library-facts-from-the-pinned-version
- **Layer:** principle
- **Subject:** every name, prop, default and behaviour of a library or tool that a change writes or
  states.
- **Requirement:** it is taken from that library at the version the project pins — its authors'
  guidance and nearest working example there, checked against its source — never from memory nor its
  website; where a guide and the source differ, the source holds.
- **Applicability:** every third-party library and tool, most of all one in beta, a release
  candidate, or marked unstable. A tool the project does not vendor (an emulator image) is read at
  the tag the project pins. After a version bump, the pinned copy is the new version's and every
  name in use is checked against it. Where the authors' guidance prescribes a workflow the project's
  conventions settle otherwise (how a command runs, how migrations are made), the project holds.
- **Purpose:** a library that moves between releases differs from what is remembered, and its site
  shows its newest branch, ahead of the pin.
- **Absorbs:** alchemy#vendored-source-first, #source-outranks-guide, #nearest-example-first,
  #emulator-read-at-its-tag, #bump-in-three-moves (its principle);
  repositories#drizzle-questions-go-to-its-skill; models#unstable-model-api-checked-at-upgrade.

#### serverless-init-acquires-nothing-disposable
- **Layer:** idiom (Effect layers on a serverless host)
- **Subject:** a serverless function's init and every layer built in it.
- **Requirement:** it resolves services, settings and bindings and acquires nothing with a finalizer
  (no pool, connection or stream); what needs one is acquired per invocation, in the invocation's
  own `Scope`.
- **Applicability:** hosts that build the layer stack once per instance (AWS Lambda, edge workers),
  including a process host moved onto one; a long-running server process (a container, a task, a
  host process) keeps its root scope for its life and may open one pool at start.
- **Purpose:** an instance's finalizers run at best in a short shutdown window, so a pool opened at
  init outlives the invocation and holds a socket while the function is frozen.
- **Absorbs:** alchemy#lambda-init-acquires-nothing-disposable.

---

## 3. Mapping: every block of today

Fates: **absorbed** (one rule states it), **combined** (two rules give it), **fact** (leaves the rule
set for the project's map), **dropped** (nothing lost, reason given). A block may split.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| tests#test-our-code | B | absorbed | test-checks-a-requirement |
| tests#rule-once-at-its-lowest-seam | B | absorbed | rule-tested-once-at-its-lowest-seam |
| tests#bug-fix-lands-with-its-failing-test | A | absorbed; e2e clause combined | bug-fix-carries-its-failing-test; + backend-behaviour-proven-on-the-backend |
| tests#never-assert-the-undefined | A | absorbed | test-outcome-is-determined |
| tests#no-retry-of-a-failing-test | A | absorbed | test-outcome-is-determined (`flakyTest` named only as a retry) |
| tests#e2e-proves-a-backend-or-a-flow | B | absorbed; "never a call of the use case" combined; floci, S3/SQS → fact | backend-behaviour-proven-on-the-backend; + rule-tested-once-at-its-lowest-seam |
| tests#app-layer-ends-in-fresh | A | absorbed; `<App>Test`/`<Client>Test` → fact | effect-app-layer-fresh-in-a-test |
| test-writing#test-file-reads-top-down | C | split: body and hooks absorbed; named values absorbed; hook exception absorbed; file order dropped | case-reads-whole; assertion-compares-the-whole-value; case-owns-its-environment |
| test-writing#effect-vitest | C | absorbed | effect-test-is-an-effect |
| test-writing#test-returns-its-effect | C | absorbed | effect-test-is-an-effect |
| test-writing#failure-compared-whole | B | split: principle and identity case; API | assertion-compares-the-whole-value; effect-failure-compared-by-its-encoding; `assertSchemaEquals` → fact |
| test-writing#cases-run-with-it-each | C | combined | case-reads-whole + effect-test-is-an-effect |
| test-writing#property-test-is-it-effect-prop | C | absorbed (the library itself refuses the mismatch) | effect-test-is-an-effect |
| test-writing#log-test-asserts-the-level | C | combined | test-checks-a-requirement + assertion-compares-the-whole-value |
| test-writing#config-from-config-provider | B | combined | case-owns-its-environment + effect-test-is-an-effect |
| test-doubles#double-chosen-by-first-yes | B | split: items 1-4; item 5; move clause; `Ref`; `adapters/`, `record<Thing>`, area folder → fact | double-is-the-plainest-for-its-job; backend-behaviour-proven-on-the-backend; test-support-lives-with-its-users; effect-double-is-a-layer |
| test-doubles#unit-test-over-mocked-repositories | B | combined; `layerNoDeps`, `Transaction.layerTest` → fact | unit-test-doubles-only-its-boundaries + effect-double-is-a-layer; handler and use-case clauses: + rule-tested-once-at-its-lowest-seam; "never a read back": double-is-the-plainest-for-its-job |
| test-doubles#mock-a-leaf-only | B | combined; database sentence absorbed | unit-test-doubles-only-its-boundaries + effect-double-is-a-layer; backend-behaviour-proven-on-the-backend |
| test-doubles#global-stub-only-where-no-seam-reads | A | absorbed | case-owns-its-environment (Applicability) |
| test-fixtures#fixture-builds-the-model | C | absorbed | fixture-is-a-default-and-its-variants |
| test-fixtures#fixture-variant-is-a-spread | C | absorbed; move clause combined | fixture-is-a-default-and-its-variants; + test-support-lives-with-its-users |
| test-support#test-code-at-the-bar-of-app-code | C | split: helper → absorbed (A38, flagged); "double only what the seam leaves out" → absorbed; "clearly longer", "drops the minor assertion" dropped | test-support-lives-with-its-users; unit-test-doubles-only-its-boundaries |
| test-support#services-read-from-the-context | C | absorbed | effect-test-is-an-effect |
| test-support#test-owns-its-resources | A | absorbed; `PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest` → fact | case-owns-its-environment |
| test-support#test-clock-stands-at-zero | A | combined; "stands at 0" = library default; `epoch` → fact | test-outcome-is-determined + case-owns-its-environment (+ effect-test-is-an-effect for `it.live`) |
| test-support#new-id-asserted-by-its-form | C | combined; `isUuidV7` → fact; `BunCrypto.layer` clause dropped | test-outcome-is-determined + assertion-compares-the-whole-value |
| entities#entity-file-statics | B | fact (Statement/Object statics, the shared orders group, which files drizzle-kit reads); its local-helper clause dropped | — (see Not covered) |
| entities#table-holds-what-two-writers-could-break | A | absorbed; constraint naming → fact | invariant-held-by-the-database |
| entities#implied-value-is-a-stored-column | B | absorbed | implied-value-is-stored |
| model-rules#rules-in-groups-beside-the-model | B | absorbed; folder and file names → fact; spans per kind dropped | model-rules-beside-the-model |
| model-rules#rule-typed-over-its-fields | B | absorbed | model-rules-beside-the-model |
| models#model-class-with-variants | B | combined | model-states-every-shape + effect-model-variants |
| models#unstable-model-api-checked-at-upgrade | C | combined | library-facts-from-the-pinned-version + effect-model-variants (Applicability) |
| models#id-and-times-by-variant | A | absorbed | effect-model-variants |
| models#field-written-once | A | combined | model-states-every-shape + effect-model-variants |
| models#record-of-another-table | B | combined; "the API contract adds its wire shape" → fact | model-states-every-shape + effect-model-variants |
| repositories#drizzle-questions-go-to-its-skill | B | absorbed; skill path, make targets, migrations doc → fact | library-facts-from-the-pinned-version |
| repositories#one-method-per-verb | B | split | repository-question-is-a-where; key clause: write-names-its-rows |
| repositories#bucket-derived-value-and-payload | C | combined | one-shape-per-entity + repository-question-is-a-where |
| repositories#write-returns-void | A | absorbed | write-names-its-rows |
| repositories#write-is-one-statement | B | absorbed; `Transaction`'s `run` → fact | transaction-belongs-to-the-flow |
| repositories#one-shape-per-entity | B | absorbed (+ A11 count) | one-shape-per-entity |
| repositories#filter-in-the-where | B | combined | repository-question-is-a-where + invariant-held-by-the-database |
| row-codec#rows-through-row-codec | B | combined; `RowCodec`, `SchemaCodec`, its statics → fact | model-states-every-shape + effect-model-variants |
| row-codec#update-passes-changed-fields | A | absorbed | update-writes-only-what-it-changes |
| where#repository-where-is-drizzles-filter | B | combined; `Keyed`, `DbFilter.encode` → fact | drizzle-where-is-its-filter + write-names-its-rows |
| where#service-where-is-model-values | B | absorbed; `WhereValue` → fact | where-in-two-forms |
| where#where-encoded-once | A | combined; the encoder's value mapping, `Where.encode` → fact | where-in-two-forms + repository-question-is-a-where |
| alchemy#vendored-source-first | B | absorbed; `make vendor-alchemy`, catalog → fact | library-facts-from-the-pinned-version |
| alchemy "Where to look" table (no `###`) | B | fact (a map of the vendored library's folders) | — |
| alchemy#source-outranks-guide | C | absorbed ("quote `path:line`" dropped: rejected once, no loss) | library-facts-from-the-pinned-version |
| alchemy#nearest-example-first | C | absorbed | library-facts-from-the-pinned-version |
| alchemy#emulator-read-at-its-tag | C | absorbed; where the pin lives → fact | library-facts-from-the-pinned-version |
| alchemy#lambda-init-acquires-nothing-disposable | A | absorbed; "a departure is the owner's question, quoting AGENTS.md" dropped | serverless-init-acquires-nothing-disposable |
| alchemy#bump-in-three-moves | C | combined/fact: re-vendoring follows from "the pinned copy is the new version's"; the three moves and the changelog read → project's upgrade procedure | library-facts-from-the-pinned-version |

Count: 54 `###` blocks + 1 table = 55 rows; no block of worth A or B is dropped whole.

---

## 4. Project facts that leave the rule set

1. floci is the AWS emulator of the e2e run and of `alchemy dev`; the S3 and SQS layers are the
   bucket and queue code (tests#test-our-code, #e2e-proves-a-backend-or-a-flow).
2. `PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest` give a case its own database and bucket
   (test-support#test-owns-its-resources).
3. `@app-template/packages/testing` holds `assertSchemaEquals` (the schema-encoding comparator),
   `epoch` (the fixtures' time 0), `isUuidV7` (test-writing#failure-compared-whole,
   test-support#test-clock-stands-at-zero, #new-id-asserted-by-its-form).
4. A service over a library's client lives in a module's `adapters/`; shared doubles and fixtures
   live in an area's testing folder; `record<Entity>Writes(…)` is the repository recorder whose
   `mock` also gives the reads (test-doubles#double-chosen-by-first-yes).
5. Services come as `layer` (closed) and `layerNoDeps` (open); the transaction's test layer is
   `Transaction.layerTest` (test-doubles#unit-test-over-mocked-repositories, #mock-a-leaf-only).
6. An app's test layer is `<App>Test`, a client's `<Client>Test` (tests#app-layer-ends-in-fresh).
7. The words Mock, Fake, leaf, area, library seam are this project's (test-doubles header).
8. `RowCodec` of `@app-template/packages/schema` (`decodeOne`, `decodeMany`, `makeInsert`,
   `makeUpdate`) is the one codec; `SchemaCodec` is never called at a service
   (row-codec#rows-through-row-codec).
9. `Keyed` and `DbFilter.encode` (packages/db), `Where.encode`, `WhereValue`, `SelectOptionsOf`
   (kernel/data), and the encoder's mapping (none → `{ isNull: true }`, list → `{ in }`, range →
   `{ gte, lte }`, `DateTime` → `Date`) (where#*, repositories code block).
10. `Transaction`'s `run` is the one way to open a transaction (repositories#write-is-one-statement).
11. An entity file's statics `<Name>Statement` (`setColumns`), `<Name>Object` over a bucket, the
    shared orders group `EntityOrder`; drizzle-kit reads only `kernel/data/*/*.table.ts`
    (entities#entity-file-statics).
12. Constraint names follow database.md › Schema (entities#table-holds-what-two-writers-could-break).
13. Model rules live in `domain/<model>/<model>-<kind>.ts` beside `<model>.model.ts`
    (model-rules#rules-in-groups-beside-the-model).
14. The API contract adds a nested record's wire shape (models#record-of-another-table).
15. Drizzle's skill is at `repos/drizzle/drizzle-kit/skills/drizzle/SKILL.md`; Drizzle commands run
    through `make` targets; migrations follow database.md (repositories#drizzle-questions-go-to-its-skill).
16. Alchemy is vendored at `repos/alchemy` by `make vendor-alchemy` at the catalog's version; the
    "Where to look" map; floci's pin is in `packages/aws/src/Local/`; a bump is catalog → vendor →
    CHANGELOG read for names `runtime/` uses (alchemy#vendored-source-first, table,
    #emulator-read-at-its-tag, #bump-in-three-moves).

---

## 5. Not covered, and where the model does not fit

### Not covered (A or B requirements the basis does not yield)
- **entities#entity-file-statics (B).** "What shapes an entity is a static of `<Name>Statement`"
  is a project convention with no portable why (its Purpose is stale: drizzle-kit reads only the
  `*.table.ts` files, `kernel/data/drizzle.config.ts:9`). No basis rule tells an agent where an
  entity-shaping helper goes; it learns it from the code. Owner's choice: a convention rule, or the
  project map.
- **Mixed code that a project-specific rule used to decide.** With project facts out, no rule picks
  `Keyed` over `SetRequired` (7 : 2, matrix) for a required key: write-names-its-rows requires the
  key by type but cannot name the helper. Same for the recorder family name and the closed/open layer
  names. These need a binding project map or a convention layer.
- **Spans per rule kind** (checks `Effect.fnUntraced`, moves `Effect.fn('<Model>Move.<verb>')`) left
  model-rules-beside-the-model; the Effect group's span rules must hold them, or they are lost.

### Where the cascade model fails here
1. **No layer for a project convention.** Policy/Move/State, Statement statics, `layer`/`layerNoDeps`,
   `record<Thing>` are neither architecture-generic principles nor library idioms, yet where the code
   is mixed (Ref 38 : push 19; `assertEquals` 46 : `deepStrictEqual` 313; `Keyed` 7 : `SetRequired` 2)
   the rule was the decider. Out of the rules, nothing decides, and the implementer and the reviewer
   copy different neighbours (merged.md root cause 7).
2. **Idioms are version-bound.** `Layer.fresh`'s need (Effect 4's shared memo map), the
   `@effect/vitest` API, `Model` (unstable), Drizzle v1 filters, Bun's `Error` keys. A pasted idiom
   is wrong under another version; the Applicability must carry a version, a fact that ages.
3. **Narrower-wins-by-text needs both rules loaded.** Claude Code concatenates by `paths:`. bug-fix
   and test-checks-a-requirement bind while planning source but load only under test folders;
   serverless-init binds `apps/api/api.layer.ts`, `apps/workers/workers.layer.ts`, outside
   `runtime/**`. Text cannot fix loading.
4. **Cross-group duplicates the group cannot remove alone.** library-facts-from-the-pinned-version
   vs effect/core's `api-checked-against-the-vendored-source` and `other-packages-checked-at-their-source`;
   transaction-belongs-to-the-flow vs writes-and-sends `writes-in-one-transaction`;
   update-writes-only-what-it-changes vs `no-lock-in-the-process` ("a write sets only the fields its
   writer owns"); invariant-held-by-the-database's count Applicability vs the same sentence in
   `no-lock-in-the-process`. "Two rules never state one requirement" needs a pass over all groups.
5. **Self-sufficiency costs length in tests.** The test rules lean on words (boundary, seam, area,
   stub, recorder) that a glossary defined; inline, each rule grows. "Area" has no generic
   equivalent: test-support-lives-with-its-users assumes the project has a shared test support per
   area.
6. **One requirement per rule bends for gotchas of worth A.** "No rule compares a new record's two
   times" and "a passed-through failure by identity" are second clauses or Applicabilities, not
   rules of their own; a strict one-requirement split would add rules of one line each.
7. **"Principle" overstates some data rules.** one-method-per-verb, one-shape-per-entity,
   where-in-two-forms and implied-value-is-stored are this project's design choices; portable as
   text, but "holds in any codebase of this style" is the owner's taste, not a checked fact.

## Unverified
- Bun's `Error` keys breaking `Equal.equals` (only the helper's comment says it).
- That the basis yields the same verdicts as today's rules on real diffs: no replay was run.
- Worth grades are the matrix's; the clustering is one reader's.
