# Portability audit: tests, drizzle, alchemy rules

Slice: `.claude/rules/effect/{tests,test-writing,test-doubles,test-fixtures,test-support}.md`,
`.claude/rules/drizzle/*.md`, `.claude/rules/alchemy/alchemy.md` on branch `docs/rules-cleanup`
(2026-12-16). 54 `###` blocks.

Class rule used: a block with any project tie that must be cut is `portable-after-trim` even when
it still names a library's API (the library is named in the note); `stack-pattern` = no project
tie, only a library's API; `mixed` = the cut would remove something the block cannot act without
(our helper, our folder), so that part must be rehoused or shipped with the rule.

Symbol checks: `git grep -nE '<symbol>' -- '*.ts' ':!repos'`. Found in this tree (app symbols):
`PgClientTest` (apps/e2e/testing/stand.test-layer.ts:8), `DatabaseClientTest`
(application/core/chat/__e2e__/data/chat.repository.e2e.ts:6), `layerS3BucketTest`
(kernel/data/__e2e__/file/file.repository.e2e.ts:6), `assertSchemaEquals`, `epoch`, `isUuidV7`
(packages/testing), `RowCodec`, `SchemaCodec` (packages/schema), `DbFilter`, `Keyed`,
`Transaction` (packages/db/db-transaction.ts:4, `run` :8, `layerTest` :22), `Where`,
`WhereValue`, `SelectOptionsOf`, `EntityOrder` (kernel/data), `ChatStatement.setColumns`
(application/core/chat/data/chat.entity.ts:25), `DownloadedFileEntity`
(kernel/data/file/file.entity.ts:15), `layerNoDeps`, `recordChatWrites`, make target
`vendor-alchemy` (Makefile:199). Neutral examples, found nowhere as app code: `Order`,
`OrderStatement`, `OrderLabel`, `order-policy.ts` (`OrderId` only in a packages/schema test).
Library API confirmed in vendored source: `Model.UuidV7Insert`, `DateTimeInsertFromDate`,
`DateTimeUpdateFromDate`, `Sensitive` (repos/effect/packages/effect/src/schema/Model.ts:939,
577, 685, 314); `Layer.mock` / `UnimplementedError` (repos/effect/packages/effect/src/Layer.ts:2354).

## effect/tests.md (paths: `**/__tests__/**`, `**/__e2e__/**`, `apps/e2e/**`, `packages/testing/**`)

Header (l.11-16): 2 doc links (tooling.md, testing.md), 4 rule links. A project map, not a rule.

| rule id | class | ties (kinds and counts) | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| test-our-code (l.20) | portable-after-trim | app/infra name 1 (`floci`, l.25) | yes | general: what any test checks | cut "AWS or floci" to "a cloud service or its emulator"; Effect, Drizzle, vitest named only as examples of "a library" |
| rule-once-at-its-lowest-seam (l.31) | portable-after-trim | doc link 1 (decisions.md, l.38) | yes | general: where a rule is tested | layer words (domain function, domain service, use case, handler) are generic DDD/ports vocabulary; cut the link |
| bug-fix-lands-with-its-failing-test (l.40) | portable-after-trim | rule link 1 (anchor, l.43) | yes | narrows rule-once-at-its-lowest-seam to a bug fix (declared by link) | replace the link with the rule's id; its e2e list (atomicity, race, database, bucket) is narrower than e2e-proves-a-backend-or-a-flow's (adds queue, flow through the api), undeclared |
| never-assert-the-undefined (l.48) | portable | none | yes | narrows test-our-code to undefined behaviour | |
| no-retry-of-a-failing-test (l.53) | portable-after-trim | history link 1 (roadmap.md "refused", l.58) | yes | narrows never-assert-the-undefined to flaky tests | library: vitest, `@effect/vitest` (`flakyTest`); cut the roadmap link |
| e2e-proves-a-backend-or-a-flow (l.64) | portable-after-trim | infra name 1 (`floci`, l.67), project infra 1 ("the S3 or SQS layer"), rule link 1 (test-doubles anchor, l.69) | yes | general for e2e; narrows rule-once to backends | library: Effect (`Effect.all` concurrency); cut floci, S3/SQS to "a database, bucket or queue" |
| app-layer-ends-in-fresh (l.76) | portable-after-trim | vendored path 1 (`repos/effect/migration/layer-memoization.md`), project naming 1 (`<App>Test`, `<Client>Test`) | no: "shares no layer" does not say that Effect 4 memoizes layers across `provide`, which only the cited file explains | standalone (test wiring) | library: Effect `Layer.fresh`; state the memoization reason in the Purpose instead of the path |

## effect/test-writing.md (same paths)

Header (l.11): 2 rule links.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| test-file-reads-top-down (l.15) | portable-after-trim | rule link 1 (test-doubles anchor, l.22) | yes | general: test file layout | Applicability declares the `afterEach` exception for global stubs: an explicit override, good; `<flow>` effect is a convention named inside the rule itself |
| effect-vitest (l.31) | stack-pattern | none | yes | general: runner API | library: `@effect/vitest`; names only `it.effect`, while test-clock-stands-at-zero and test-returns-its-effect also use `it.live` |
| test-returns-its-effect (l.36) | portable-after-trim | vendored path 1 (`repos/effect/.agents/skills/test-development/runtime.md`) | yes | narrows effect-vitest to how the effect runs | library: `@effect/vitest`; the Purpose already states the fact, the path is a citation only |
| failure-compared-whole (l.43) | mixed | app symbol 1 (`assertSchemaEquals`), package path 1 (`@app-template/packages/testing`), project naming 1 (`<Model><Problem>Error`) | yes (Bun, `deepStrictEqual` by message) | narrows effect-vitest's `assert` to failures | cut: the pattern (compare a failure whole by its schema; `Data.TaggedError` by `instanceOf` + fields; never `Equal.equals` nor `deepStrictEqual`) stays; `assertSchemaEquals` and its package go to the project map or ship with the rule as a 5-line helper |
| cases-run-with-it-each (l.55) | stack-pattern | none | yes | standalone | library: vitest / `@effect/vitest` |
| property-test-is-it-effect-prop (l.61) | portable-after-trim | vendored path 1 (`repos/effect/packages/vitest/README.md`) | yes | narrows effect-vitest to property tests | library: `@effect/vitest`; cut citation |
| log-test-asserts-the-level (l.69) | portable | none | yes | narrows test-our-code to logging | |
| config-from-config-provider (l.74) | portable-after-trim | doc link 1 (tooling.md › Environment) | yes | standalone | library: Effect (`Context.Reference`, `ConfigProvider.fromUnknown`) |

## effect/test-doubles.md (same paths)

Header (l.11-12): 1 rule link, 1 doc link to the glossary, which defines Mock, Fake, leaf, area and
library seam: the four rules below use those words and are not self-sufficient without them.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| double-chosen-by-first-yes (l.16) | mixed | doc link 1 (decision), rule link 1 (anchor), repo folder 1 (`adapters/`), project layout 2 ("testing folder of the area", "package that declares the leaf"), app-symbol pattern 1 (`record<Entity>Writes`, exists as `recordChatWrites`), glossary words 4 | yes | general: which double | library: `HttpClient.make`, `FetchHttpClient.Fetch`, `BunHttpServer.layerTest`; cut: the 5-step ladder is the pattern; `adapters/`, the area's testing folder and the `record<Thing>` helper family are project facts; glossary words must be defined inline |
| unit-test-over-mocked-repositories (l.37) | mixed | project naming 2 (`layerNoDeps`, "the transaction's test layer" = `Transaction.layerTest`), rule link 2 (naming-symbols.md, anchor) | yes, partly | narrows double-chosen-by-first-yes to the unit test per layer | library: `Layer.mock`, `UnimplementedError`; the `layer` vs `layerNoDeps` convention is a project rule the block depends on |
| mock-a-leaf-only (l.52) | portable-after-trim | doc link 1 (database.md › Tests), project architecture 1 ("another module's entry") | no: "a `layer` ignores a double" and "the transaction's test layer takes nothing back" need the project's `layer`/`layerNoDeps` and `Transaction` conventions | narrows double-chosen-by-first-yes to what may be mocked | undeclared override of unit-test-over-mocked-repositories, see below |
| global-stub-only-where-no-seam-reads (l.63) | stack-pattern | none | yes | standalone; the exception test-file-reads-top-down declares | library: vitest (`vi.stubGlobal`, `vi.stubEnv`), Effect `FetchHttpClient.Fetch`, Vite |

## effect/test-fixtures.md (same paths)

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| fixture-builds-the-model (l.15) | stack-pattern | none (`<Model>Id.make` is a branded schema's API) | partly: "a model's encoded side is its row" explains decode, not why the fixture uses `DateTime` | general for fixtures | library: Effect Schema / `Model` |
| fixture-variant-is-a-spread (l.22) | portable-after-trim | project layout 1 ("the area's default", "the area's fixture file") | yes | narrows fixture-builds-the-model to variants | example uses neutral `Order`; "area" is a glossary word of this project |

## effect/test-support.md (same paths)

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| test-code-at-the-bar-of-app-code (l.15) | portable-after-trim | project layout 1 ("the area's testing folder"), "module" | yes | general for test support | its "several tests of the module, not of one file" threshold vs "a second file" in double-chosen-by-first-yes and fixture-variant-is-a-spread: same intent, three phrasings |
| services-read-from-the-context (l.24) | stack-pattern | project naming (`<Model><Role>`, `<Model>Test`, templates only) | yes | standalone | library: Effect |
| test-owns-its-resources (l.32) | mixed | app symbols 3 (`PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest`) | yes | general for resources | cut: "each test owns a scoped resource layer; never clean by hand; a shared one opts out of concurrency" stays; the three layer names go to the project map |
| test-clock-stands-at-zero (l.40) | portable-after-trim | app symbol 1 (`epoch`, packages/testing) | yes | narrows test-owns-its-resources to time; overrides effect-vitest (`it.live`) undeclared | library: Effect `TestClock`, `@effect/vitest` `layer(…)` |
| new-id-asserted-by-its-form (l.49) | portable-after-trim | app symbol 1 (`isUuidV7`) | partly: "read past any `SecureRandom` layer" assumes the reader knows `Model.UuidV7Insert` | standalone | library: `@effect/platform-bun` `BunCrypto.layer`; replace `isUuidV7` by "a UUIDv7 check" |

## drizzle/entities.md (paths: `kernel/data/**`, `application/*/*/data/**`, `application/*/*/services/**`)

Scope: Subjects name entity files and tables, which live under `data/`; `services/**` in `paths:` is wider than the Subjects.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| entity-file-statics (l.12) | mixed | project convention 3 (`<Name>Statement`, `<Name>Object`, "the orders every table shares a static group" = `EntityOrder`), example mirrors an app symbol (`ChatStatement.setColumns`) | no: Purpose explains only why tables are exported (drizzle-kit reads exports), not why statics | general for entity files | cut: "drizzle-kit reads exports alone, so a table and an enum stay exports and helpers stay unexported" is a Drizzle stack-pattern; the Statement/Object statics are this project's file convention |
| table-holds-what-two-writers-could-break (l.23) | portable-after-trim | doc link 1 (database.md › Schema, for constraint names) | yes | general for what tables store | library: Postgres / Drizzle; constraint naming is homeless once the link is cut |
| implied-value-is-a-stored-column (l.34) | portable-after-trim | doc link 1 (decision) | yes | narrows table-holds to derived values; Applicability declared | |

## drizzle/model-rules.md (paths: `application/*/*/domain/**`, `application/*/*/services/**`)

Header (l.10): 1 decision link. No block names Drizzle: the file is Effect Schema domain modelling.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| rules-in-groups-beside-the-model (l.12) | mixed | repo path 1 (`domain/<model>/`), file naming 1 (`order-policy.ts`, `.model`), rule links 2 (modules.md, naming-symbols.md) | yes | general for model rules | library: Effect `Effect.fn`/`fnUntraced`; cut: Policy/Move/State/Value groups and their method names are the pattern; the folder is the project map |
| rule-typed-over-its-fields (l.28) | stack-pattern | none | yes | narrows rules-in-groups to a rule's parameter type | library: Effect Schema (`Schema.Struct.Type`) |

## drizzle/models.md (paths: domain, services)

Header (l.11): 1 decision link. No block names Drizzle: Effect `Model`.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| model-class-with-variants (l.13) | stack-pattern | none | yes | general for models | library: `effect/schema` `Model` |
| unstable-model-api-checked-at-upgrade (l.35) | portable-after-trim | rule link 1 (effect/core.md, "the vendored module") | yes | standalone (upgrade procedure) | assumes a vendored copy exists |
| id-and-times-by-variant (l.41) | stack-pattern | none | yes | narrows model-class-with-variants to id and times | |
| field-written-once (l.48) | stack-pattern | none | yes | narrows model-class-with-variants to write-once and secret fields | |
| record-of-another-table (l.57) | portable-after-trim | repo path 1 (`apps/CLAUDE.md`) | yes | narrows model-class-with-variants to nested records | |

## drizzle/repositories.md (paths: data, services, kernel/data)

Header (l.10): 1 rule link. The unnamed code block (l.25-34) uses `SelectOptionsOf<'<table>'>`, an app type.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| drizzle-questions-go-to-its-skill (l.12) | mixed | vendored paths 2, rule link 1 (effect/core.md), doc link 1 (database.md › Migrations), make target 1 (generic) | yes | general: where Drizzle facts come from (parallels alchemy's vendored-source-first and effect/core.md) | cut: Applicability (make targets, migration procedure) is project fact |
| one-method-per-verb (l.36) | portable-after-trim | app symbol 1 in its code block (`SelectOptionsOf`) | yes | general for repository methods | |
| bucket-derived-value-and-payload (l.43) | portable | template `Downloaded<Name>Entity` (instance exists: `DownloadedFileEntity`) | yes | narrows one-shape-per-entity to buckets | not Drizzle: object storage |
| write-returns-void (l.51) | portable | none | yes | general for writes; Applicability (bucket, measure) declared | |
| write-is-one-statement (l.58) | mixed | app symbol 1 (`Transaction`'s `run`, packages/db), rule link 1 (writes-and-sends.md), doc link 1 (decision) | yes | narrows write-returns-void to transactions | cut: "a repository write opens no transaction; the service composes them" stays; "the one way is `Transaction.run`" is project fact |
| one-shape-per-entity (l.67) | portable-after-trim | rule link 1 (models.md), project naming (`<Name>Columns`) | yes | general for read types; its Applicability (totals read) is declared and echoed by rows-through-row-codec | |
| filter-in-the-where (l.76) | portable | none | yes | standalone | |

## drizzle/row-codec.md (paths: domain, services)

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| rows-through-row-codec (l.11) | mixed | app symbols 2 (`RowCodec`, `SchemaCodec`), package path 1 (`@app-template/packages/schema`), rule link 1 (repositories anchor), doc link 1 (decision) | yes | narrows model-class-with-variants to services' encode/decode | cut: "the variant makes ids and times; a service never builds one by hand; update renews `updatedAt`" is the pattern; `RowCodec`'s statics are our helper's API: ship the helper or rehouse |
| update-passes-changed-fields (l.34) | portable-after-trim | app symbol 1 in its example (`RowCodec.makeUpdate`) | yes | narrows rows-through-row-codec to updates; its Applicability interacts with one-method-per-verb ("a write finds its row by the key") without naming it | |

## drizzle/where.md (paths: data, services, kernel/data)

Header (l.10-12): 2 doc links (database.md, decision).

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| repository-where-is-drizzles-filter (l.14) | mixed | app symbols 2 (`Keyed`, `DbFilter.encode`) | yes | general for the repository form | library: Drizzle relational query filter (`db.query.<table>`) |
| service-where-is-model-values (l.21) | mixed | app symbol 1 (`WhereValue<T>`), rule link 1 (effect/schemas.md anchor) | yes | general for the service form | |
| where-encoded-once (l.30) | mixed | app symbols 3 (`Where.encode`, `DbFilter.encode`, `Keyed`) | partly | binds the two forms | most of the Requirement documents our encoder's mapping (none → isNull, list → in, range → gte/lte): project fact; the pattern is "callers write a where literal; no method writes an operator or copies fields"; its "a where per key" narrows one-method-per-verb's "reads that filter alike share one where", undeclared |

## alchemy/alchemy.md (paths: `runtime/**`)

The "Where to look" table (l.17-27) is no `###` block: 14 paths into `repos/alchemy`, a map of the
vendored library, valid in any project that vendors Alchemy at `repos/alchemy`.

| rule id | class | ties | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| vendored-source-first (l.8) | portable-after-trim | vendored path 1, make target 1 (`make vendor-alchemy`, Makefile:199), "the catalog's version" | yes | general for Alchemy | library: Alchemy; Subject covers "a change writes or states" (plans, docs) but `paths:` loads it only under `runtime/` |
| source-outranks-guide (l.31) | stack-pattern | none | yes | narrows vendored-source-first to guide vs source | |
| nearest-example-first (l.37) | stack-pattern | none | yes | narrows vendored-source-first to reading order | |
| emulator-read-at-its-tag (l.43) | portable-after-trim | vendored path via "the `Local/` folder named above" (depends on the table) | yes | narrows vendored-source-first; its exception (not vendored) declared in Purpose | not self-sufficient: refers to the table |
| lambda-init-acquires-nothing-disposable (l.49) | portable-after-trim | vendored path 1 (`repos/alchemy/AGENTS.md`), owner workflow ("the owner's question") | yes | standalone | library: Effect + AWS Lambda; Lambda init layers live in `apps/api/api.layer.ts`, `apps/workers/workers.layer.ts` (git grep -li lambda), outside `paths: runtime/**` |
| bump-in-three-moves (l.62) | mixed | make target 1, vendored path 1, repo path 2 (`runtime/`) | yes | standalone (procedure) | cut: "on a bump, revendor and read the changelog for breaks in names you use" is the pattern; catalog, make target and `runtime/` are this repo's |

## Project facts to rehouse

- `floci` is the AWS emulator the e2e run and `alchemy dev` use — now in tests.md#test-our-code, #e2e-proves-a-backend-or-a-flow.
- `PgClientTest`, `DatabaseClientTest`, `layerS3BucketTest` give a test its own database and bucket — now in test-support.md#test-owns-its-resources.
- `assertSchemaEquals`, `epoch`, `isUuidV7` live in `@app-template/packages/testing` — now in test-writing.md#failure-compared-whole, test-support.md#test-clock-stands-at-zero, #new-id-asserted-by-its-form.
- A service over a library's client lives in a module's `adapters/`; shared fakes and fixtures live in an area's testing folder; `record<Entity>Writes` is the repository Fake family — now in test-doubles.md#double-chosen-by-first-yes.
- Service layers come as `layer` and `layerNoDeps`; the transaction has a test layer (`Transaction.layerTest`) — now in test-doubles.md#unit-test-over-mocked-repositories, #mock-a-leaf-only.
- An app's test layer is `<App>Test`, a client's `<Client>Test` — now in tests.md#app-layer-ends-in-fresh.
- `RowCodec` (and `SchemaCodec`) of `@app-template/packages/schema` with `decodeOne/decodeMany/makeInsert/makeUpdate` — now in row-codec.md#rows-through-row-codec.
- `DbFilter.encode`, `Keyed` (packages/db), `Where.encode`, `WhereValue` (kernel/data) and the encoder's mapping — now in where.md#repository-where-is-drizzles-filter, #service-where-is-model-values, #where-encoded-once.
- `Transaction`'s `run` is the one way to open a transaction — now in repositories.md#write-is-one-statement.
- `SelectOptionsOf<'<table>'>` (kernel/data) — now in the repositories.md code block.
- An entity file's statics `<Name>Statement`, `<Name>Object`, and the shared orders group (`EntityOrder`) — now in entities.md#entity-file-statics.
- Model rules live in `domain/<model>/<model>-policy.ts` beside `<model>.model.ts` — now in model-rules.md#rules-in-groups-beside-the-model.
- The API contract adds a nested record's wire shape (`apps/CLAUDE.md`) — now in models.md#record-of-another-table.
- Drizzle commands run through `make` targets; migrations follow database.md — now in repositories.md#drizzle-questions-go-to-its-skill.
- `make vendor-alchemy` pins `repos/alchemy` to the catalog's version; `runtime/` is the Alchemy user — now in alchemy.md#vendored-source-first, #bump-in-three-moves.
- The words Mock, Fake, leaf, area, library seam are defined only in docs/knowledge/glossary.md — now in the test-doubles.md header.

## Groups and undeclared overrides

**Tests** (5 files, one `paths:` set). General: test-our-code (what), rule-once-at-its-lowest-seam
(where), double-chosen-by-first-yes (which double), test-code-at-the-bar-of-app-code (support),
effect-vitest (runner). Narrowers: bug-fix (fixes), e2e-proves (e2e), unit-test-over-mocked-repositories
(unit per layer), mock-a-leaf-only (what is mocked), test-owns-its-resources / test-clock (resources, time),
fixture-variant (variants), failure-compared-whole / property-test / test-returns (runner details).
Undeclared overrides:
1. mock-a-leaf-only (l.55: "a service's test mocks a service it reads that another module's entry
   exports") vs unit-test-over-mocked-repositories (l.40: "a service's ... test runs the real services,
   each by its `layerNoDeps`"). Neither names the other.
2. bug-fix-lands-with-its-failing-test (l.43-44: e2e "only for atomicity, a race or the code over a
   database or a bucket") vs e2e-proves-a-backend-or-a-flow (l.66-67: also a queue and "a flow through the api").
3. test-clock-stands-at-zero (l.43: `it.live`) vs effect-vitest (l.33: `it.effect` only).
4. Helper threshold said three ways: test-code-at-the-bar-of-app-code ("several tests of the module,
   not of one file"), double-chosen-by-first-yes ("once a second file needs it"), fixture-variant-is-a-spread
   ("two files give one meaning"). Same intent, no shared statement.
Declared (good): test-file-reads-top-down's Applicability → global-stub-only-where-no-seam-reads;
bug-fix → rule-once (link); e2e-proves → double-chosen (link).
Scope vs `paths:`: bug-fix-lands-with-its-failing-test and test-our-code have Subjects ("the fix of
a bug", "what a test checks") that arise while editing source or planning, but load only under test folders.

**Models and repositories** (drizzle/). General: model-class-with-variants; rules-in-groups-beside-the-model;
one-method-per-verb; one-shape-per-entity; write-returns-void; table-holds-what-two-writers-could-break;
repository-where / service-where. Narrowers: id-and-times, field-written-once, record-of-another-table
(model fields); rows-through-row-codec, update-passes-changed-fields (service's encode); write-is-one-statement;
bucket-derived-value-and-payload; where-encoded-once.
Undeclared overrides:
1. where-encoded-once (l.37-38: "a read by either of two keys ... takes a where per key") vs
   one-method-per-verb (l.38-39: "reads that filter alike share one `where`").
2. update-passes-changed-fields Applicability (l.37-38: a where on the status) vs one-method-per-verb
   (l.39-40: "a write finds its row by the key"): compatible but unlinked.
Declared (good): one-shape-per-entity ↔ rows-through-row-codec (totals read model), write-returns-void's bucket Applicability.
Scope vs `paths:`: models.md and model-rules.md hold no Drizzle API (Effect `Model`, Schema) yet sit
in `drizzle/`; entities.md loads on `services/**` though its Subjects are entity files and tables;
bucket rules (bucket-derived-value-and-payload, write-returns-void's Applicability) are not Drizzle.
Cross-group: drizzle-questions-go-to-its-skill and alchemy's vendored-source-first restate one general
rule ("a library's facts come from its vendored source at the pinned version") that effect/core.md
also holds; none of the three declares the general one.

**Alchemy**. General: vendored-source-first. Narrowers: source-outranks-guide, nearest-example-first,
emulator-read-at-its-tag (exception declared in its Purpose). Standalone: lambda-init-acquires-nothing-disposable,
bump-in-three-moves. No undeclared override inside the file.
Scope vs `paths: runtime/**`: lambda-init's Subject (a Lambda's init and every layer built in it)
covers `apps/api/api.layer.ts` and `apps/workers/workers.layer.ts`; vendored-source-first's Subject
covers plans and docs. Both fall outside `runtime/**`.
