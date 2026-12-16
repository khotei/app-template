# Basis, top-down: tests, Drizzle (data), Alchemy

Lab `rules-cleanup`, L1. Group: every `###` block of `.claude/rules/effect/{tests,test-writing,
test-doubles,test-fixtures,test-support}.md`, `.claude/rules/drizzle/*.md`,
`.claude/rules/alchemy/alchemy.md` (54 blocks, plus alchemy's "Where to look" table).
Inputs read whole: the 12 rule files, `matrix-tests-drizzle-alchemy.md`,
`portability-tests-drizzle-alchemy.md`, `format.md`, `code-tests.md`, `merged.md` (A1, A11,
A16, A17, A19, A38, B1–B3, root causes 3, 4, 7), `code-kernel-data.md` §1.

Method: the basis below was written from the code's consistent decisions (code-tests.md §1,
code-kernel-data.md §1) and the blocks' Purposes, then tested against every block.

**Result.** 12 rules: 10 principles, 2 idioms (Effect's test runner, Effect's `Model`).
- 6 for tests, 4 for data, 2 general (library facts at the pinned source; a disposable
  resource in the scope that closes it).
- Of 54 blocks: 29 absorbed by one rule, 21 derived by a combination of two, 1 a project fact
  (plus alchemy's table), 1 dropped, 2 not covered (they belong to the domain-design group).
  Names of this application inside absorbed blocks go to the project map (section 2 lists them).
- The aim of 5–9 is not reached without losing an A or B requirement: see "Where the model
  fails", item 1.

## 1. The basis

### test-a-requirement-once-where-it-lives
- **Layer:** principle.
- **Subject:** what a test checks, and at which unit.
- **Requirement:** a test checks a requirement of the user or of the business and its boundary
  cases (a limit reached, a race, a rollback, a retry, an interrupt), once, at the lowest unit
  that owns it, and fails without the code it checks: a bug's fix lands with such a test. A unit
  above checks only what it adds: a status, the shape on the wire, the order of its steps, how a
  message's handling ends, what it logs. No test checks what a library, the framework, the type
  checker or the test support guarantees, nor code restated (a wiring, a field-by-field mapping,
  a constant, a log's text).
- **Applicability:** every automated test of the codebase. It stops at checks of a deployed
  environment and contract tests run against another team's service.
- **Purpose:** a requirement's change breaks one test, at the unit that holds it. A test of what
  others guarantee, or of code restated, fails when the code's shape changes and stays green when
  a requirement breaks.

### rely-only-on-what-is-defined
- **Layer:** principle.
- **Subject:** a property the code leaves undefined: the order of rows with equal sort keys, the
  relation between two separate reads of a clock, the value of a generated id or of the current
  time.
- **Requirement:** neither code nor a test relies on it. Where the property matters, the code
  defines it (a tiebreak in the order; one read of the clock shared by both values); otherwise a
  check states only what is defined: a relation (`shipment.sentAt >= order.placedAt`) or a form
  (a UUIDv7), never an instant or a value.
- **Applicability:** any code and its tests. A test that pins time or randomness through a test
  clock or a seeded generator the code reads may assert the pinned value.
- **Purpose:** a check of an undefined property passes or fails by chance, in code as in a test.

### test-case-shares-nothing
- **Layer:** principle.
- **Subject:** the state a test case runs over: stores, built services and their instances,
  globals, clocks, environment variables and configuration.
- **Requirement:** a case's verdict depends only on the code under test and what the case itself
  sets up. It owns its resources and the instances built for it, replaces no global that a
  concurrent case can see, reads no developer's environment (no `.env`), moves no clock other
  cases share, and is never retried to pass: a case that fails at random has its cause found and
  fixed.
- **Applicability:** unit and end-to-end tests whose cases run concurrently. A suite that must
  share one costly resource gives each case its own keys in it, or runs its cases one after
  another and says so.
- **Purpose:** a case that leaks into another, or passes on a retry, fails by timing and hides the
  race it should show.

### double-only-the-direct-boundary
- **Layer:** principle.
- **Subject:** what a unit test replaces, and with what.
- **Requirement:** a unit test replaces only the unit's direct dependencies at its boundary (a
  repository, an outbound client, a service another module exposes, or the library's own seam when
  the unit under test is the adapter over that library), and runs the unit's own collaborators
  real. Each dependency gets the least double its case needs, by the first that fits: canned
  answers; a recorder of what it was handed, when the case asserts that; answers scripted per
  step, when reads change across the case. A double gives only what the flow may call, any other
  call fails the test, and no double interprets a query. What a store accepts, refuses, races or
  rolls back is proved against the real store, in an end-to-end test.
- **Applicability:** unit tests of code whose dependencies are injected. A global (a browser
  value, an environment variable a build tool reads) is stubbed only where no injected seam reads
  it.
- **Purpose:** one job has one double, so a reader learns one vocabulary; no double grows into a
  second database that drifts from the real one; a call the flow should not make fails loudly.

### case-shows-what-it-depends-on
- **Layer:** principle.
- **Subject:** a test file, a case's body, and the fixtures, doubles and helpers a case uses.
- **Requirement:** a case reads alone, top to bottom: given (named values, a fixture written as a
  shared default with only the fields the case is about overridden), when (one call), then (named
  values compared whole: a value, a failure, a log with its level). No setup or teardown hook
  holds state; each row of a table of cases is its own named test, never a loop or a lookup by
  key. A fixture, double or helper one file uses stays in that file; at a second file it moves,
  once, to the shared test support, and is never restated.
- **Applicability:** every test file. A teardown that only undoes a stubbed global may stay a
  hook.
- **Purpose:** a reader sees in one case what it sets, does and checks; a fact has one
  definition; a partial comparison passes on a wrong field.

```diff
- const shipped = new Order({ id: OrderId.make('…'), lines, placedAt, status: 'shipped' })
+ const shipped = new Order({ ...order, status: 'shipped' })
- assert.deepStrictEqual(counts, [[1, 0], [1, 1]])
+ assert.deepStrictEqual(counts, [{ orders: 1, lines: 0 }, { orders: 1, lines: 1 }])
```

### effect-test-runs-as-the-program-runs
- **Layer:** idiom (`@effect/vitest`, Effect).
- **Subject:** a test of Effect code.
- **Requirement:** a case returns its effect from `it.effect` (`it.live` when real time is its
  point; `it.effect.each` for a table, `it.effect.prop` for a property) and reaches what it needs
  as the program does: services by `yield*` from layers the case provides, configuration as a
  layer's argument, a `Context.Reference` or `ConfigProvider.fromUnknown({ … })`. A failure is
  read as a value with `Effect.flip` and compared whole: a schema-backed error by its schema, a
  `Data.TaggedError` by its class and each field read, a model or plain data by
  `assert.deepStrictEqual`. Never `Effect.runSync`, an `Effect.scoped` around the body,
  `Equal.equals` on an error, nor a `_tag` string. A layer that must not share instances with the
  test's own is made `Layer.fresh`.
- **Applicability:** Effect code. A synchronous pure function is tested with plain `it` and
  `it.each`.
- **Purpose:** the runner provides the test services and opens and closes the case's `Scope`;
  Effect memoizes a layer across provides, so only `Layer.fresh` builds a separate instance; an
  error compared by its tag passes for any instance of it.

### store-holds-what-rival-writers-could-break
- **Layer:** principle.
- **Subject:** a rule two concurrent writers could break, and a write to a stored record.
- **Requirement:** the store holds the rule in the write itself: one active record per parent is
  a partial unique index, an owner copied from a parent is a foreign key over the pair, a checked
  value is a check no stricter than the model's; the model's own check still runs first, for a
  typed refusal. A write names its row by key and sets only the columns it changes; a write that
  misses the row it names fails as a defect (a lost race), never answered as a refusal or a
  success.
- **Applicability:** a relational store written by more than one request or process. A count
  across an owner's records fits no constraint: it is checked before the write, and the overshoot
  of concurrent writers is accepted. A write of a record as read sets every column under a
  condition on the field rival writes move (a status). An object store's writes are idempotent
  and do not fail on a missing object.
- **Purpose:** a check before the write lets two concurrent writers through, and the store's
  refusal is the one no path skips; a column a rival changed keeps its value.

### repository-answers-a-question-as-data
- **Layer:** principle.
- **Subject:** a repository's methods, what they take and what they return.
- **Requirement:** one method per verb (select one, select many, insert, update, delete, count),
  each taking its question as data typed from the stored shape with its key required; a new filter
  is a field, never a method. Every read returns the entity's one shape, a related record a field
  the same query fills, and the store answers the question whole: the filter in the query, a
  relation's consequence (a cascade) in the schema, never applied in code after the read. A write
  is one statement and returns nothing.
- **Applicability:** a repository over a database or an object store. A value the store derives
  per record (a signed URL) is a field every read fills; a payload few callers need (an object's
  bytes) is one verb returning the entity extended with it; a totals or count read returns its own
  row; a write that measures what it stores returns the measure; a read by either of two keys
  takes either question.
- **Purpose:** a new question adds no method and no answer type, a caller decodes one type, and
  no caller sees rows it must drop.

```ts
// shallow: a method per question
selectActiveByOwner(ownerId): Effect<Option<ActiveOrder>>
// deep: the question is data typed from the entity
selectOne(where: OrderWhere): Effect<Option<OrderEntity>>
update(set: OrderSet, where: OrderWhere): Effect<void>
```

### domain-and-store-meet-in-one-codec
- **Layer:** principle.
- **Subject:** the boundary between domain values and a store's rows and filters.
- **Requirement:** each stored record is declared once, as one field list in which each field
  says where it flows: generated on create (an id, a time), writable only at insert (an owner, a
  parent), never on the wire (a secret), filled only by a read (a related record). Every row,
  write, wire shape and store filter is derived from that declaration and crosses the boundary
  through one codec per direction. No call site builds an id or a time by hand, encodes a row or
  a filter itself, writes a store's operator, or passes a whole record as a question.
- **Applicability:** code that reads or writes a store. A read model no table holds (totals) is
  built from its row by its own constructor. In-memory values that never reach a store need none.
- **Purpose:** one place decides each field's flow and each translation; a caller asks in the
  model values it holds, and the compiler checks a question written as a literal of its fields.

### effect-model-states-each-flow
- **Layer:** idiom (Effect Schema's `Model`, `effect/schema`).
- **Subject:** a domain model written with Effect Schema.
- **Requirement:** a stored record is a `Model.Class`, an unstored one a `Schema.Class`. Its id is
  `Model.UuidV7Insert(<Id>)`, its times `Model.DateTimeInsertFromDate` and
  `Model.DateTimeUpdateFromDate`; a field written once is `.pipe(Model.FieldExcept(['update',
  'jsonUpdate']))` inline, whether or not the model is updated today; a field no client may see is
  `Model.Sensitive`; a related record is `Model.FieldOnly(['select'])` with a constructor
  default.
- **Applicability:** Effect 4's `Model`, marked `@stability unstable`.
- **Purpose:** the class is what a read decodes, `.insert` and `.update` what a write encodes,
  `.json` what the wire serves, so no write or wire shape repeats a field.

### library-facts-from-its-pinned-source
- **Layer:** principle.
- **Subject:** every name, prop, default and behaviour of a library that a change writes or that
  a plan or a doc states.
- **Requirement:** check it in that library's source at the version the project pins, never in
  memory or on its website. The source outranks the library's guides; start from the nearest
  complete example, then the file that declares the name; a tool not kept as source (an emulator's
  image) is read at its pinned tag. A version bump re-pins the source and reads the changelog for
  every break in a name the project uses.
- **Applicability:** a library that moves between releases (beta, rc, a module marked unstable,
  a new major). A stable platform API needs no source read.
- **Purpose:** memory holds an older release and a website the newest; a guide's snippet can name
  a prop the pinned source lacks.

### disposable-resource-in-the-scope-that-closes-it
- **Layer:** principle.
- **Subject:** a resource with a finalizer (a connection pool, a connection, a stream, a temporary
  database or bucket) and the scope that acquires it.
- **Requirement:** it is acquired in a scope whose close is sure to run and whose life matches the
  resource's use, and released only by that close, never by hand: per invocation in a function
  host whose init may be frozen and never closed (an AWS Lambda's init resolves services, settings
  and bindings, and acquires nothing disposable); per case in a test; the root scope in a
  long-running server.
- **Applicability:** any runtime with scoped acquisition (Effect's `Scope`, `using`,
  `try`/`finally`). A long-running server process may open one pool at start.
- **Purpose:** a finalizer that never runs holds a socket while the function is frozen; a cleanup
  by hand that a failure skips leaves state for the next case.

## 2. Every block of today

Fate: **absorbed** (one rule holds its requirement), **combination** (two rules yield it),
**project fact** (its pattern is held by a rule, its names go to the project map), **dropped**,
**not covered**. Worth from the matrix. Rule names shortened: `requirement-once`, `defined`,
`shares-nothing`, `boundary`, `case-shows`, `effect-test`, `rival-writers`, `question-as-data`,
`one-codec`, `effect-model`, `pinned-source`, `scope`.

| block of today | worth | fate | by which rule(s) |
|---|---|---|---|
| test-our-code | B | absorbed | requirement-once |
| rule-once-at-its-lowest-seam | B | absorbed | requirement-once |
| bug-fix-lands-with-its-failing-test | A | combination | requirement-once (the fix lands with a failing test at the owner) + boundary (an e2e case only for what the store holds) |
| never-assert-the-undefined | A | absorbed | defined |
| no-retry-of-a-failing-test | A | absorbed | shares-nothing ("never retried to pass"; `flakyTest`, vitest `retry` are the instances) |
| e2e-proves-a-backend-or-a-flow | B | combination | requirement-once (the store owns atomicity and races) + boundary (proved against the real store); the race recipe (`Effect.all` unbounded, a probe) goes to context or a doc |
| app-layer-ends-in-fresh | A | combination | shares-nothing + effect-test (`Layer.fresh`, memoization); `<App>Test`, `<Client>Test` are project facts |
| test-file-reads-top-down | C | absorbed | case-shows; the `<flow>` effect and a `describe` per method are project convention |
| effect-vitest | C | absorbed | effect-test |
| test-returns-its-effect | C | combination | effect-test + scope (the runner's case scope closes the resource) |
| failure-compared-whole | B | combination | case-shows (compared whole) + effect-test (by schema, by class and fields; A19's `assert.deepStrictEqual` for models); `assertSchemaEquals` is a project fact |
| cases-run-with-it-each | C | combination | case-shows (each row its own test) + effect-test (`it.effect.each`) |
| property-test-is-it-effect-prop | C | dropped | `effect-test` names `it.effect.prop`; the runner refuses the mismatch at run time (vitest README:81-82, per matrix) |
| log-test-asserts-the-level | C | combination | requirement-once (a log is what a unit adds) + case-shows (compared whole: level with message) |
| config-from-config-provider | B | combination | shares-nothing (no `.env`) + effect-test (layer argument, `Context.Reference`, `ConfigProvider.fromUnknown`) |
| double-chosen-by-first-yes | B | absorbed | boundary; `adapters/`, the area's testing folder, `record<Thing>()` with a `Ref` are project facts |
| unit-test-over-mocked-repositories | B | combination | boundary (direct dependencies only, own collaborators real, an unlisted call fails) + requirement-once (a handler checks what it adds; a use case its order of steps, not the rules); `layerNoDeps`, the transaction's test layer are project facts |
| mock-a-leaf-only | B | absorbed | boundary ("a service another module exposes" is a direct dependency); its database sentence was item 5 of double-chosen; why a `layer` ignores an outer double is a project fact |
| global-stub-only-where-no-seam-reads | A | combination | shares-nothing (a replaced global reaches concurrent cases) + boundary (stub a global only where no injected seam reads it) |
| fixture-builds-the-model | C | combination | case-shows (a fixture is a shared default) + one-codec (a fixture is a model value; a decode test feeds the row's values) |
| fixture-variant-is-a-spread | C | absorbed | case-shows |
| test-code-at-the-bar-of-app-code | C | combination | case-shows (one file's stays, a second file's moves once; A38's settled reading) + boundary (compose the real units, double only the seam); "clearly longer" and "drops the minor assertion" go, as A38 resolves |
| services-read-from-the-context | C | absorbed | effect-test |
| test-owns-its-resources | A | combination | shares-nothing (owns them; a shared suite opts out, or each case uses its own keys) + scope (released by the case's scope, never by hand); `PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest` are project facts |
| test-clock-stands-at-zero | A | combination | defined (assert relations on a live clock) + shares-nothing (move no clock other cases share); `it.live`, `TestClock` in effect-test; `epoch` is a project fact |
| new-id-asserted-by-its-form | C | combination | defined (a form, never a value) + boundary (provide a crypto layer only where a seam reads it); `isUuidV7`, `BunCrypto.layer` are project facts / idiom names |
| entity-file-statics | B | project fact | `<Name>Statement`, `<Name>Object`, the shared orders group, unexported statement helpers; its Purpose is stale (drizzle-kit reads `kernel/data/*/*.table.ts`, per matrix) |
| table-holds-what-two-writers-could-break | A | absorbed | rival-writers, with A1's count-per-owner case in its Applicability; constraint naming is a project fact |
| implied-value-is-a-stored-column | B | combination | question-as-data (one query answers whole, one shape) + rival-writers (the writes that change it move it); its Applicability (derived from a row the read already nests) follows from question-as-data |
| rules-in-groups-beside-the-model | B | not covered | one-codec yields only "the model is its declaration"; where rules go and their kinds belong to the domain-design group |
| rule-typed-over-its-fields | B | not covered | needs "a function takes the narrowest type it reads", a design principle outside this group |
| model-class-with-variants | B | absorbed | effect-model (one-codec is its principle) |
| unstable-model-api-checked-at-upgrade | C | absorbed | pinned-source (a bump re-checks every name used; the Applicability names unstable modules) |
| id-and-times-by-variant | A | combination | effect-model (the defaults) + defined (two separate clock reads bear no relation: no rule compares them) |
| field-written-once | A | absorbed | effect-model (`FieldExcept` inline, `Sensitive`); one-codec states the principle |
| record-of-another-table | B | combination | one-codec (a field only a read fills) + effect-model (`FieldOnly(['select'])`, defaulted); "the API contract adds its wire shape" is a project fact |
| drizzle-questions-go-to-its-skill | B | absorbed | pinned-source; the Drizzle skill's path, the `make` targets and the migration doc are project facts |
| one-method-per-verb | B | absorbed | question-as-data; "a write finds its row by the key" is rival-writers |
| bucket-derived-value-and-payload | C | absorbed | question-as-data (its Applicability) |
| write-returns-void | A | combination | rival-writers (a miss is a lost race, a defect) + question-as-data (a write returns nothing; a measure or an object store's idempotent write as Applicability) |
| write-is-one-statement | B | absorbed | question-as-data ("a write is one statement"); who opens the transaction is the design group's `writes-in-one-transaction`; `Transaction`'s `run` is a project fact |
| one-shape-per-entity | B | absorbed | question-as-data; insert and update variants are no second shape (one-codec); A11's count goes in its Applicability |
| filter-in-the-where | B | absorbed | question-as-data |
| rows-through-row-codec | B | absorbed | one-codec; `RowCodec` and its statics, `SchemaCodec` are project facts; A17's example form is a style matter |
| update-passes-changed-fields | A | absorbed | rival-writers |
| repository-where-is-drizzles-filter | B | combination | question-as-data (typed from the stored shape, key required) + one-codec (the store side speaks its own filter); `Keyed`, `DbFilter.encode` are project facts |
| service-where-is-model-values | B | absorbed | one-codec; `WhereValue` is a project fact; A16's example (`UndefinedOr.map`) is a style matter |
| where-encoded-once | A | combination | one-codec (one encoder; no operator, no hand encoding, no whole record) + question-as-data (a question per key); the encoder's mapping (none → `isNull`, list → `in`, range → `gte`/`lte`) is a project fact |
| vendored-source-first | B | absorbed | pinned-source; `make vendor-alchemy`, the catalog are project facts |
| Where to look (table, no `###`) | B | project fact | a map of `repos/alchemy`; pinned-source holds the rule it serves |
| source-outranks-guide | C | absorbed | pinned-source |
| nearest-example-first | C | absorbed | pinned-source |
| emulator-read-at-its-tag | C | absorbed | pinned-source (a tool not kept as source, at its pinned tag); the tag's file is a project fact |
| lambda-init-acquires-nothing-disposable | A | absorbed | scope; "a departure is the owner's question" is workflow and goes |
| bump-in-three-moves | C | absorbed | pinned-source; the three commands are project facts |

Count: 54 `###` blocks. Absorbed 29, combination 21, project fact 1 (plus the table), dropped 1,
not covered 2. A block whose names alone are project facts is counted by its rule.

## 3. What the basis settles among today's pulls

- mock-a-leaf-only against unit-test-over-mocked-repositories (portability override 1):
  `boundary` names both, a service another module exposes as a direct dependency, the unit's own
  collaborators run real.
- bug-fix's e2e list against e2e-proves' list (override 2): one statement, in `boundary`.
- `it.live` against `it.effect` only (override 3): `effect-test` names both.
- The helper threshold said three ways (override 4): one sentence in `case-shows`, A38's reading.
- "a where per key" against "reads that filter alike share one where" (drizzle override 1):
  `question-as-data`'s Applicability.
- A19 (comparator for models): `effect-test` names `assert.deepStrictEqual`; settled in merged.md.
- A1 (a count per owner): `rival-writers`' Applicability.
- A11 (`count`): a verb in `question-as-data`, its own row in its Applicability.

Still open for the owner, touching this group: none of B1–B3 names a block here. B3 (one floci
per machine) touches only the project fact "floci" of `test-our-code` and `e2e-proves`.

## 4. Where the cascade model fails for this group

1. **Three areas in one group.** Tests, data and a deploy library share no subject. The 12
   rules split 6 / 4 / 2; reaching 9 means dropping an idiom, and then `effect-model`'s A
   requirements (`FieldExcept`, `Sensitive`) and `effect-test`'s comparators become
   underivable: no principle tells an agent that `Model.FieldExcept` exists.
2. **Idioms are not one requirement.** `effect-test` and `effect-model` each bundle several API
   choices. A principle does not yield which API; an idiom is a list of library facts. Either an
   idiom is allowed to list, or it splits into 5–8 traits, against the small basis.
3. **Project conventions carry requirements.** `layer` against `layerNoDeps`, a test-support
   folder, the `record<Thing>()` recorder family, `<Name>Statement`: the model calls these
   project facts, "not a rule". Yet `mock-a-leaf-only`'s Purpose depends on one: a `layer` that
   provides its own dependencies ignores an outer double. The project map must say that, or a
   copied rule set misses why a unit test needs the dependency-free layer.
4. **Derivation is not free.** 8 of the 21 combinations are worth A (bug-fix, app-layer-fresh,
   global-stub, test-owns-resources, test-clock, id-and-times, write-returns-void,
   where-encoded-once). An implementer and a reviewer reach the same answer only if both make the
   same derivation. `app-layer-ends-in-fresh` holds only because `effect-test` states the
   memoization; without it, `shares-nothing` alone would not lead to `Layer.fresh`.
5. **One requirement across groups.** `rival-writers` restates design's `no-lock-in-the-process`;
   `pinned-source` restates effect/core.md's `api-checked-against-the-vendored-source` and
   `other-packages-checked-at-their-source`; `write-is-one-statement` sits on design's
   `writes-in-one-transaction`. "Two rules never state one requirement" holds inside a group,
   while groups are pasted alone; the model does not say which group owns a shared principle.
6. **Loading.** `requirement-once` (a bug's fix), `pinned-source` (plans and docs) and `scope`
   (Lambda init in the apps' layers) bind where their files do not load (`paths:` on test
   folders and `runtime/**`). A cascade written in text does not fix where a file loads.

## 5. Unverified

- "`Equal.equals` on errors fails at random under Bun" (test-writing.md:52): not probed; the
  basis gives "an error compared by its tag passes for any instance" instead.
- That Effect 4 memoizes a layer across provides: taken from the matrix's reading of
  `repos/effect/migration/layer-memoization.md:79-91`, not reread.
- The property runner refusing a mismatched callback: from the matrix (vitest README:81-82), not
  rerun.
