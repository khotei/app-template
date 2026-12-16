# Audit L1: the library rules (Effect, Drizzle, Alchemy)

Scope: every `###` block of `.claude/rules/effect/` (17 files, 85 blocks), `.claude/rules/drizzle/`
(6 files, 22 blocks) and `.claude/rules/alchemy/alchemy.md` (6 blocks and its "Where to look"
table): 114 units, 1451 lines (`wc -l`). Compared with each other, with
`docs/knowledge/{testing,database,aws,ai,observability}.md`, with the code (`git grep` at
`docs/rules-cleanup`) and with `repos/` (effect 4.2.1, drizzle-orm 1.0.0-rc.6, alchemy
2.0.0-beta.88; each equals its catalog pin, `package.json:36-59`).

Checks run (sample > 1/3 of units):
- every vendored path a rule names exists (48 paths, `test -e`); every `#anchor` a rule links
  resolves (45 links, script over headings; only the two effect.website links were not fetched);
- every Effect/Drizzle API a rule names exists in `repos/effect/packages/effect/src`
  (`Effect.{filterOrFail,forEach,fnUntraced,tapCauseIf,tapError,annotateLogs,catchTag(s),catchReason(s),ignore,logWithLevel,fromOption,flip,provideService,onError}`,
  `Effect.fn.Return` (Effect.ts:1598), `Layer.{mock,fresh,provideMerge,effect}`,
  `Context.{Service,Reference}`, `Schema.{TaggedError,brand,Literals,is,isTrimmed,isPattern,annotateKey,toJsonSchemaDocument,OptionFromNullOr,optional,withConstructorDefault,Class}`,
  `Config.Literals` (Config.ts:1147), `ConfigProvider.fromUnknown` (ConfigProvider.ts:797),
  `Arr.{filterMap,getSomes,append,head}`, `Num.sumAll`, `Struct.pick`, the modules `Filter`,
  `Optic`, `Combiner`, `Reducer`, `Formatter`, `Result`, `Match`, `Order`, `Equivalence`;
  `Model.{Class,UuidV7Insert,DateTimeInsertFromDate,DateTimeUpdateFromDate,FieldExcept,FieldOnly,Sensitive}`
  in `src/schema/Model.ts`, `@stability unstable` at :12; `@effect/vitest`
  `it.prop`/`it.effect.prop`/`flakyTest` (vitest/src/index.ts:141-396), `flakyTest` =
  `Schedule.recurs(10)` (internal.ts:498); `BunHttpServer.layerTest`
  (platform/bun/src/BunHttpServer.ts:467), `FetchHttpClient.Fetch` (http/FetchHttpClient.ts:36),
  `HttpClient.make` (:692), `Layer.mock` dies `UnimplementedError` (Layer.ts:2397-2400).
  None is missing: no rule names an API the vendored version lacks.
- the app symbols rules name exist (`git grep -c`): `DbFilter` 18, `Where.encode` 23,
  `WhereValue` 13, `Keyed<` 8, `RowCodec.*` 36, `SchemaId.build` 8, `assertSchemaEquals` 84,
  `isUuidV7` 13, `PgClientTest` 17, `DatabaseClientTest` 36, `layerS3BucketTest` 8,
  `HandledQueue` 15 (`poll`, queues.ts:147), `ApiServicesLayer`/`ApiRoutesLayer`
  (apps/api/api.layer.ts:29,38), `ApiAppLambda`/`WorkersAppLambda` (runtime/apps/*.app.ts),
  `<folder>-middleware.layer.ts` (apps/api/identity, request), `DownloadedFileEntity`
  (kernel/data/file/file.entity.ts:15), floci pin `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`
  (repos/alchemy/packages/aws/src/Local/Floci.ts:49), `### Isolate scope vs request scope`
  (repos/alchemy/AGENTS.md:712);
- what `make check` already enforces: `.misc/lint/biome-effect.grit` (wired by
  `.misc/lint/biome.base.json:37`), tsgo diagnostics in `tsconfig.base.json:39-69`
  (`make typecheck` = `effect-tsgo -b`, Makefile:171-172) and their defaults in
  `node_modules/.bun/@effect+tsgo@0.77.1/node_modules/@effect/tsgo/docs/rules/*.md`.

Columns: verdict; `hard` (yes/no from a diff) or `judgement`; `bends?` = the text says where it
bends (an Applicability or an explicit boundary).

## Inventory

### effect/core.md (79 lines, `paths: **/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence (≤25 words) |
|---|---|---|---|---|
| api-checked-against-the-vendored-source | keep | judgement | no | All named docs exist (LLMS.md, migration/*, SCHEMA/HTTPAPI/CONFIG.md, MIGRATION.md:40). Home of the "check at source" fact; CLAUDE.md, memory, ai.md:20-22 restate it. |
| other-packages-checked-at-their-source | rewrite | judgement | no | Says Alchemy (an "other package") is checked in `node_modules`; alchemy.md#vendored-source-first says `repos/alchemy`. Drizzle half repeated by repositories.md#drizzle-questions-go-to-its-skill. |
| module-named-for-the-value-or-the-purpose | keep | judgement | no | Modules exist in src/. Lint covers only sort→Order (biome-effect.grit:110-113). Code: Optic/Reducer/Combiner 0 uses (rule says "when it fits"). |
| native-code-to-the-module-it-misses | keep | hard | yes | Code follows: `.reduce(` 0, `for (const` 0, `JSON.stringify` in a log 0 (7 hits: tests, a byte count). No check. |
| utility-types-from-types | rewrite | hard | yes | Widely broken: 33 of 62 source lines with `Pick<|Omit<|Partial<` lack `Simplify` (upper bound, wraps); e.g. chat-store.service.ts:68 `Partial<Pick<Chat,…>>`. Scope too wide. |
| shape-copies-its-precedents-mechanisms | keep | judgement | yes | A planning rule; loads only when a `.ts` is read, so a plan written before reading code may miss it (CLAUDE.md points to core.md). |

### effect/style.md (80 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| parameters-positional-up-to-two | keep | hard | yes | Said nowhere else. |
| smallest-whole-value | keep | judgement | no | Overlaps model-rules#rule-typed-over-its-fields ("a `Pick` of its fields") for rules only. |
| builder-for-a-rule-of-its-own | rewrite | judgement | no | Mixes two requirements (when a builder exists; how a create copies fields). First half is minimal.md#deletion-test's pass-through case. |
| generator-stays-flat | keep | hard | yes | "never a lone `flatMap` piped on one" is contradicted by row-codec.md's example (see Conflicts). |
| option-read-by-its-combinators | keep | hard | yes | tsgo `option-match-to-from-option` is a suggestion only (not in tsc). Overlaps failures#failure-and-option-cross-once. |
| effect-per-element-is-for-each | keep | hard | yes | Code: `for (const` 0 in source. tsgo `for-loop-push-to-for-each` default off. |
| check-is-filter-or-fail | keep | hard | no | Code meets callbacks.md by lambdas inside `Predicate.and` (kernel/llm/llm-call.ts:37-39); `Predicate.and` 1 use. |
| rule-by-key-indexes-a-table | conflict <-> effect/callbacks.md#one-frame-takes-the-step | hard | no | "never a predicate parameter" vs "one function taking that step (a predicate…)". Also mixes four requirements; lint flags only the `orDie` lookup (grit:100-108). |

### effect/functions.md (72 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| effectful-function-follows-llms | rewrite | judgement | no | "follows LLMS.md" cannot be checked from a diff; the span-name part repeats design/handlers.md#handler-span and observability.md:9. |
| whole-result-is-an-effect-fn-argument | keep | hard | yes | Code follows: every store read is this form (chat-store.service.ts:58-65, message-store.service.ts:44-46, llm-price-store.service.ts:49-51). |
| variable-named-after-the-span | keep | hard | yes | Said nowhere else. |
| composed-function-states-its-return | keep | judgement | yes | `Effect.fn.Return` 3 uses (queue-poll.ts:104, db-migrate.ts:15, current-stage.ts:14); how many qualifying functions lack it: not counted. |
| pure-builder-returns-the-model | keep | hard | no | Overlaps naming-verbs `build` (pure) and model-rules `<Model><Value>.build`; short, distinct. |

### effect/composing.md (77 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| logic-in-a-generator-plumbing-piped | keep | judgement | yes | `Effect.Do` 0 uses; tsgo `effect-do-notation` default off, so not a check. Overlaps functions#whole-result-is-an-effect-fn-argument (it links it). |
| step-used-once-stays-in-its-flow | rewrite | judgement | yes | Mixes placement, transaction writes and the Aggregator exception; its pull against name-and-body.md Q4 is settled only in design/rule-conflicts.md. |
| service-read-with-yield | rewrite | hard | no | Its bans are `make lint` (grit:59-92, messages cite composing.md). Only "a function that opens on a service is a generator" is unchecked. |
| subject-is-never-another-call | rewrite | hard | no | First sentence is `make lint` (grit:114-131). Only "`.pipe` vs `pipe(value, …)`, never both in one chain" is unchecked. |
| policy-is-parts-and-a-preset | keep | judgement | yes | Instance: `LlmCall.ask` = retry · failAsLlmError · ensureFinished (ai.md:10-12, kernel/llm/llm-call.ts). |

### effect/callbacks.md (53 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| callback-is-a-lambda | keep | hard | yes | Code: 0 callbacks passed by name to `Effect/Arr/Option.map|flatMap|tap|…` (regex count 1, a false hit); `flow(` 0. No check. |
| composable-function-takes-its-subject-last | keep | judgement | yes | `dual(` 0 uses; example `SchemaCodec.encode(codec)` matches packages/schema. |
| one-frame-takes-the-step | conflict <-> effect/style.md#rule-by-key-indexes-a-table | judgement | no | See Conflicts. |

### effect/failures.md (59 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| refused-operation-is-a-typed-failure | keep | hard | no | Does not say it bends for not-found below its reader (same file) or `getFirst`'s Option (naming-verbs.md). `throw` 2 hits, web boot (apps/web/app/main.ts:11). |
| failure-raised-with-return | delete | hard | no | Restates `make typecheck`: tsgo `missingReturnYieldStar`, default severity `error` (docs/rules/missing-return-yield-star.md:10), not turned off in tsconfig.base.json. |
| not-found-is-a-value-below-its-reader | keep | hard | no | Code: `UserNotFoundError()` carries no key (user-store.service.ts:38, user.model.ts:12): the credential is the key; the rule names no such bend. |
| failure-and-option-cross-once | keep | hard | no | `Option.match` with fail/succeed arms: 0 in source. Overlaps style#option-read-by-its-combinators. |
| client-failure-no-caller-settles-is-a-defect | merge -> effect/error-classes.md#class-per-failure-a-caller-settles | judgement | no | "one some caller settles … is the client's typed error, a class per settlement" ≈ "failures a caller settles differently get a class each". |
| cause-by-its-predicates | rewrite | hard | no | Premise is v3: v4's Cause is a flat `reasons` array (repos/effect/migration/cause.md:13-20), no tree to walk. Code uses `Cause.hasInterrupts`, `findErrorOption`. |

### effect/error-classes.md (72 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| wire-error-is-a-schema-tagged-error | keep | hard | no | `Schema.TaggedError` 11, `Data.TaggedError` 22. apps/CLAUDE.md repeats the status-on-class half. |
| class-per-failure-a-caller-settles | keep | judgement | no | Merge target of failures#client-failure-… and errors-flat-and-declared's first clause. |
| errors-flat-and-declared | rewrite | judgement | yes | Holds ≥6 requirements, one a workflow step ("a question to the owner in the step's report"); "`unknown` … fails make typecheck" restates tsgo `anyUnknownInErrorContext: error` (tsconfig.base.json:45). |
| error-an-operator-reads-has-a-message | keep | hard | yes | `override get message` 10 of 31 error classes; which of the 21 others an operator reads: not checked. |
| one-name-per-failure | rewrite | judgement | yes | Mixes errors with "a field nobody reads is not written" (a general rule); wrapper clause repeats errors-flat-and-declared. |
| failed-record-keeps-its-text | keep | hard | no | Same fact in ai.md:170-172, database.md:354-355 and decisions.md#a-failed-run-keeps-its-text. |

### effect/errors-and-logs.md (43 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| one-purpose-per-combinator | conflict <-> design/handlers.md#message-handled-once | hard | yes | Applicability endorses `Effect.ignore({ log, message })` as a flow's end; handlers bans `Effect.ignore`. Its main arm is unused: `tapCauseIf`/`tapError`/`tapCause` 0 uses. |
| log-names-the-work-and-its-outcome | keep | hard | no | Said nowhere else. |
| failures-in-one-tail | keep | judgement | no | Repeated by error-classes#errors-flat-and-declared ("settles each in its tail") and design/handlers.md#message-handled-once ("ends its work in one tail"). |
| nothing-changed-compares-with-equal | conflict <-> effect/core.md#module-named-for-the-value-or-the-purpose | hard | no | Code's one nothing-changed check uses `Schema.toEquivalence` (llm-price-policy.ts:7); `Equal.equals` 0 in source. "errors as tests do" is vague. |

### effect/schemas.md (50 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| invariant-in-the-schema | keep | hard | no | database.md:37-50 repeats it from the table's side. |
| brand-with-schema-brand | keep | hard | no | `Brand.` only as a type (schema-row-codec.ts:30); `SchemaId.build` 8. Id half repeats models#id-and-times-by-variant. |
| json-schema-annotation-on-the-encoded-side | delete | hard | no | No code it applies to: `annotateKey` 0, `toJsonSchemaDocument` 0; `TitleObject` sends no annotation (chat-assistant.llm.ts:76-79). A library gotcha kept for a future case; owner's call. |
| closed-set-is-literals | keep | hard | no | Code follows: `RunStatus.pick([...])` with `Schema.is` (run-state.ts:13,16). |
| absence-has-one-spelling | conflict <-> .misc/lint/biome-effect.grit:94-98 | hard | no | Its table spells `{ id, ...(note === undefined ? {} : { note }) }`; `make lint` refuses `=== undefined`; code writes `...UndefinedOr.map(…)` (kernel/data/data-where.ts:47). |

### effect/services.md (72 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| service-is-one-of-five-kinds | rewrite | judgement | no | Bullets 3 and 5 both define a `Context.Reference` with a default; bullet 4 ends in "." before bullet 5 (an appended line). |
| setting-by-who-knows-it | merge -> workflow/tooling.md#service-reads-its-settings | judgement | no | "owner sets per stage → `Context.Service` whose static `layerFromConfig` reads its `Config`" ≈ "a setting of the service's own is read by its `layerFromConfig`". |
| no-port-before-one-implementation | keep | judgement | yes | Also in design/layering.md#store-owns-its-records ("no port between") and database.md:159. |
| service-method-requires-nothing | keep | hard | yes | tsgo `leaking-requirements` is a suggestion, excluded from tsc (`includeSuggestionsInTsc: false`, tsconfig.base.json:48). |
| service-key-names-its-folder | keep | hard | no | Code: 46 of 46 keys match their file's folder (script over `git grep`); tsgo `deterministic-keys` default off, so no check. |
| service-built-beside-its-declaration | keep | hard | yes | Said nowhere else. |

### effect/layers.md (80 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| layer-provides-its-dependencies | rewrite | judgement | yes | Code follows (`layerNoDeps` 73). Applicability packs five cases (ports, platform, other modules, import guard, Alchemy client) into one sentence. |
| handler-group-provides-its-services | keep | hard | yes | Names exist (api.layer.ts:29,38). Its quote comes from an `effect/ui` example (ai-docs/src/90_ui/02_composition/70_project-structure.ts:106). |
| layer-variant-is-a-static | rewrite | judgement | yes | Eight requirements; repeats naming-groups#exported-function-is-a-static-of-its-group, naming-symbols#constant-names, naming-verbs `layer<Variant>`, apps/CLAUDE.md:8-13, alchemy#lambda-init. |
| provide-from-the-nearest-dependency | keep | hard | yes | `Layer.provideMerge` 27 sites; one outside its cases: scripts/main.ts:30 (`BunServices.layer`). Workers' pool (workers.layer.ts:53, workers.app.ts:16) is its Applicability. |

### effect/layers-clients.md (17 lines, `**/*.ts`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| client-takes-settings-from-its-caller | conflict <-> workflow/tooling.md#service-reads-its-settings | hard | yes | `LlmClient.layerClientFromConfig` reads `anthropicApiKey` itself (kernel/llm/llm.client.ts:50-54, kernel/config/config.ts:11), as tooling.md permits; this rule forbids. |

### effect/tests.md (80 lines, test paths)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| test-our-code | keep | judgement | no | The `@ts-expect-error` clause repeats memory no-compile-time-tests. testing.md "What not to test" links it. |
| rule-once-at-its-lowest-seam | keep | judgement | no | testing.md:12-30 restates it as a table. |
| bug-fix-lands-with-its-failing-test | keep | judgement | yes | testing.md:154-156 restates. Loads only on test paths, while a fix is planned in source. |
| never-assert-the-undefined | keep | judgement | no | Said nowhere else. |
| no-retry-of-a-failing-test | keep | hard | no | `flakyTest` 0 uses; vitest README confirms recurs(10). Purpose cites the roadmap, history. |
| e2e-proves-a-backend-or-a-flow | rewrite | judgement | no | Mixes what e2e proves with atomicity and race recipes; repeats testing.md:28-29,149-150, tooling.md:54, test-doubles item 5. |
| app-layer-ends-in-fresh | rewrite | hard | no | Its form `<App>Test.pipe(Layer.fresh, Layer.provideMerge(<Client>Test))` exists nowhere; the one `Layer.fresh` is stand.test-layer.ts:62, clients merged at :74-75. |

### effect/test-writing.md (80 lines, test paths)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| test-file-reads-top-down | keep | hard | yes | `beforeEach` 0; `afterEach` 2 files, both `vi.unstubAllGlobals()` (apps/web/__tests__/api.client.test.ts:8). testing.md:116-119 restates. |
| effect-vitest | delete | hard | no | Every test file already imports `@effect/vitest` (100 files; 3 import only `inject` from vitest); Biome restricts module tests to it (biome.base.json:275-278). |
| test-returns-its-effect | keep | hard | no | Code: `Effect.runSync`/`Effect.scoped` 0 in tests. The Scope fact is the library's (vitest README:101). |
| failure-compared-whole | keep | hard | yes | Repeated by tooling.md:157-160 and packages/testing/schema.test-util.ts:12 TSDoc. |
| cases-run-with-it-each | keep | hard | no | `it.effect.each` 70, `it.each` 22. |
| property-test-is-it-effect-prop | delete | hard | no | The library refuses the mismatch: "`it.prop` … rejected; use `it.effect.prop`" (vitest README:82, index.ts:163). The why is in testing.md:121-123. |
| log-test-asserts-the-level | keep | hard | no | Said nowhere else. |
| config-from-config-provider | keep | hard | yes | `ConfigProvider.fromUnknown` 7. Repeats layers-clients' purpose. |

### effect/test-doubles.md (69 lines, test paths)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| double-chosen-by-first-yes | keep | judgement | no | Ordered list (claude-md.md allows). testing.md:42-59 restates it. |
| unit-test-over-mocked-repositories | rewrite | judgement | yes | Mixes handler, service and use-case tests, defaults and assertion style; overlaps mock-a-leaf-only, testing.md:98-102, tooling.md:48,52. |
| mock-a-leaf-only | merge -> effect/test-doubles.md#double-chosen-by-first-yes | judgement | no | "What the database accepts, refuses, races or rolls back has its case on the repository's e2e" = item 5 "…: e2e". |
| global-stub-only-where-no-seam-reads | keep | hard | yes | Code: `vi.stubGlobal` 2, `vi.stubEnv` 2, web only. |

### effect/test-fixtures.md (32 lines, test paths)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| fixture-builds-the-model | keep | hard | no | chat.test-fixture.ts:32 builds with `epoch`; `<Model>Id.make` 7 sites. |
| fixture-variant-is-a-spread | keep | hard | yes | testing.md:106-115 restates with the same example. |

### effect/test-support.md (53 lines, test paths)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| test-code-at-the-bar-of-app-code | rewrite | judgement | no | Mixes four asks; "clearly longer" and "drops the minor assertion" are unmeasurable. |
| services-read-from-the-context | keep | hard | no | Said nowhere else. |
| test-owns-its-resources | keep | hard | yes | `concurrent: false` 1 (apps/e2e/api/chat.e2e.ts:40); tooling.md:137-139 restates the concurrency half. |
| test-clock-stands-at-zero | rewrite | hard | yes | "TestClock stands at 0" is the library default (vitest README:173); rest repeats tooling.md:140-144. |
| new-id-asserted-by-its-form | keep | hard | yes | `isUuidV7` 13, `BunCrypto.layer` 2. |

### drizzle/entities.md (40 lines, `kernel/data/**`, module `data/**`, `services/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| entity-file-statics | keep | hard | no | `Statement.setColumns` 6; database.md:94-97,212-217 restates. |
| table-holds-what-two-writers-could-break | keep | judgement | no | database.md:37-73 restates with the names. |
| implied-value-is-a-stored-column | keep | judgement | yes | Said nowhere else. |

### drizzle/model-rules.md (39 lines, `domain/**`, `services/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| rules-in-groups-beside-the-model | rewrite | judgement | no | One sentence holds four group kinds, spans, statics and imports; overlaps domain-rules#status-move-is-a-pure-transition, naming-verbs. Does not load on `scripts/<topic>/`, where naming.md puts groups. |
| rule-typed-over-its-fields | keep | hard | no | Said nowhere else. |

### drizzle/models.md (62 lines, `domain/**`, `services/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| model-class-with-variants | keep | hard | yes | `Model.Class` 11; example APIs exist (Model.ts). |
| unstable-model-api-checked-at-upgrade | delete | hard | no | Subsumed by core#api-checked-against-the-vendored-source, which binds every API always; `@stability unstable` confirmed (Model.ts:12). |
| id-and-times-by-variant | merge -> drizzle/row-codec.md#rows-through-row-codec | hard | no | "the variants' defaults: `Model.UuidV7Insert`…" ≈ "never `new <Model>(…)` with an id or a time made by hand". Also application/CLAUDE.md, database.md:31-36. |
| field-written-once | keep | hard | yes | `Model.FieldExcept` 12, `Model.Sensitive` 3. |
| record-of-another-table | keep | hard | no | `Model.FieldOnly` 4; database.md:143-147 restates. |

### drizzle/repositories.md (80 lines)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| drizzle-questions-go-to-its-skill | merge -> effect/core.md#other-packages-checked-at-their-source | judgement | yes | "API … checked in `repos/drizzle/drizzle-orm/src`" = "check Drizzle against `repos/drizzle/drizzle-orm/src`". The skill path exists. |
| one-method-per-verb | keep | hard | no | Overlaps design/minimal.md#variation-is-a-value ("a `where` field"). |
| bucket-derived-value-and-payload | keep | hard | no | True of `FileRepository` (file.entity.ts:8,15), which no app provides today (aws.md:225-230). |
| write-returns-void | keep | hard | yes | database.md:231-235 restates the mechanism. |
| write-is-one-statement | merge -> design/writes-and-sends.md#writes-in-one-transaction | hard | no | "commits through `Transaction`'s `run` … the one way to open a transaction" ≈ "`Transaction`'s `run` piped on them". |
| one-shape-per-entity | keep | hard | yes | Said here; database.md:84-86 restates. |
| filter-in-the-where | keep | hard | no | Joins two topics (filter, cascade); short. |

### drizzle/row-codec.md (44 lines, `domain/**`, `services/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| rows-through-row-codec | conflict <-> effect/style.md#generator-stays-flat | hard | yes | Its example `yield* orders.selectOne(…).pipe(Effect.flatMap(decode))` is the shape style.md bans; no store writes it (all use `Effect.fn` arguments). |
| update-passes-changed-fields | keep | hard | yes | database.md:267-276 restates. |

### drizzle/where.md (51 lines)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| repository-where-is-drizzles-filter | keep | hard | no | `DbFilter` 18, `Keyed<` 8; database.md:218-227 restates. |
| service-where-is-model-values | keep | hard | no | database.md:172-180 restates almost word for word. |
| where-encoded-once | conflict <-> .misc/lint/biome-effect.grit:94-98 | hard | no | Its `+` line `...(query.status === undefined ? {} : …)` fails `make lint`. database.md:180-192 restates the rest. |

### alchemy/alchemy.md (67 lines, `paths: runtime/**`)

| unit | verdict | hard/judgement | bends? | evidence |
|---|---|---|---|---|
| vendored-source-first | keep | judgement | no | repos/alchemy is 2.0.0-beta.88 = catalog. Disagrees with core.md#other-packages ("node_modules"). |
| Where to look (table) | keep | judgement | no | All 26 paths exist (`test -e`). |
| source-outranks-guide | merge -> alchemy/alchemy.md#vendored-source-first | judgement | no | "the source outranks the guide" ⊂ "against the vendored `repos/alchemy` … never the website". |
| nearest-example-first | merge -> alchemy/alchemy.md (Where to look, "a whole program that works") | judgement | no | A reading order; the table row already says where examples are. |
| emulator-read-at-its-tag | keep | judgement | no | Pin at repos/alchemy/packages/aws/src/Local/Floci.ts:49. |
| lambda-init-acquires-nothing-disposable | keep | judgement | yes | True (aws.md:319, database.md:399-400 say the same). Bites in kernel/data/database.client.ts:57, which this file's `paths:` misses. |
| bump-in-three-moves | merge -> docs/knowledge/tooling.md#upgrade-versions | hard | no | tooling.md:558 "After an … alchemy catalog bump, run … make vendor-alchemy"; only the CHANGELOG read is new. Loads on `runtime/**`, never on the `package.json` a bump edits. |

## Conflicts

1. **Absent key spelled by `=== undefined`, which `make lint` refuses.**
   - effect/schemas.md:49: "the object built without the key: `{ id, ...(note === undefined ? {} : { note }) }`"
   - drizzle/where.md:46: "`+ orders.getMany({ customerId, ...(query.status === undefined ? {} : { status: query.status }) })`"
   - .misc/lint/biome-effect.grit:94-98: `$value === undefined` → "a check against undefined is spelled by effect's UndefinedOr or Option (effect/core.md)".
   - Situation: an api handler builds a service where from an optional query param. The agent copies the rule's `+` line; `make lint` fails. The code's form is `...UndefinedOr.map(from, (gte) => ({ gte }))` (kernel/data/data-where.ts:47). Also the lint cites effect/core.md, which has no `UndefinedOr` line (`grep -c UndefinedOr .claude/rules/effect/core.md` = 0).
2. **Decode piped on a yielded read vs "never a lone flatMap piped on one".**
   - drizzle/row-codec.md:29-31 (and database.md:113-115): "`const found = yield* orders.selectOne(Where.encode(where)).pipe(Effect.flatMap((row) => RowCodec.decodeOne(Order)(row)))`"
   - effect/style.md:45-46: "one `yield*` per step, its value named, never a lone `flatMap` piped on one".
   - Situation: a store's `getOne` written as a generator. The code settled on a third form, functions.md#whole-result-is-an-effect-fn-argument (chat-store.service.ts:58-65, every store), which neither example shows.
3. **Who reads a client's key.**
   - effect/layers-clients.md:12-14: "a client of ours takes its settings as options, or as `Config` values its caller names …, never a key of its own".
   - workflow/tooling.md:16-20: "a service reads the setting it owns from `Config` in its own layer … one that several layers … read is a `Config` of `@app-template/kernel/config`".
   - Situation: a second model provider's client. `LlmClient.layerClientFromConfig` reads `anthropicApiKey` itself (kernel/llm/llm.client.ts:50-54), following tooling.md and breaking layers-clients.md.
4. **`Effect.ignore` as the end of a flow.**
   - effect/errors-and-logs.md:17-19: "a catch that ends the flow logs its outcome there … `Effect.ignore({ log: 'Warn', message })`".
   - design/handlers.md (message-handled-once): "never `Effect.catchCause`, `catchDefect`, a catch of every error or `Effect.ignore`".
   - Situation: a queue handler's tail that skips a title the model failed to give. Code uses `Effect.ignore({ log: 'Info', … })` only outside handlers (chat-messager.service.ts:112).
5. **What a "nothing changed" check compares with.**
   - effect/errors-and-logs.md:41: "it compares models with `Equal.equals`".
   - effect/core.md:36: "sameness `Equivalence`".
   - Situation: a refresher's diff of stored and wanted records. The code's one diff uses `Schema.toEquivalence` (llm-price-policy.ts:7); `Equal.equals` appears in no source file (2 test lines only).
6. **A varying rule: a table or a passed predicate.**
   - effect/style.md:72: "it indexes a table `as const satisfies Record<Key, …>`, never a predicate parameter".
   - effect/callbacks.md:41-42: "one function taking that step (a predicate, a mapper), each caller passing its own".
   - Situation: counting a user's runs per status kind. One rule asks for `countBy(isActive)`, the other for `countBy(kind)` over a table.
7. **Where a non-Effect library's API is checked.**
   - effect/core.md:24-25: "any other package in `<workspace>/node_modules/<pkg>`".
   - alchemy/alchemy.md:10-11: "check it against the vendored `repos/alchemy` … never memory and never the website".
   - Situation: checking an Alchemy prop in `runtime/`. Both pins are beta.88, so the harm is small, but the two files give two answers. The memory `library-claims-at-their-source` gives a third wording.
8. **`Layer.provideMerge` beyond its two cases (rule vs code).** effect/layers.md:76-78: "only for the client a caller opens transactions on … and a test layer". Code: scripts/main.ts:30 `Layer.provideMerge(BunServices.layer)`.
9. **Refused operation as `Option.none` (bend not stated).** effect/failures.md:15: "never a `throw` nor an `Option.none`". design/naming-verbs.md: "`getFirst`: … an `Option`, its absence an answer, not a failure". failures.md#not-found-is-a-value-below-its-reader allows it too. Situation: a `getFirst` whose caller reads none as a refusal. Settled by the Subject, but refused-operation does not say so.
10. **Settled elsewhere:** composing.md#step-used-once-stays-in-its-flow vs name-and-body.md question 4. design/rule-conflicts.md settles it ("A flow read whole comes before question 4"), so the pull is written in a third file.

## Duplicates across files

- where.md (3 blocks) ↔ database.md:172-192, 218-227: the forms, `Where.encode`'s mapping, `WhereValue`, `Keyed`, `DbFilter.encode`.
- row-codec.md ↔ database.md:99-116 (same example) and 267-276 (changed fields).
- models#id-and-times-by-variant ↔ row-codec#rows-through-row-codec ↔ schemas#brand-with-schema-brand ("generated by its model's insert variant") ↔ application/CLAUDE.md bullet 1 ↔ database.md:31-36.
- models#unstable-model-api-checked-at-upgrade ↔ core#api-checked-against-the-vendored-source ↔ ai.md:20-22 ↔ project CLAUDE.md ("read core.md") ↔ memory library-claims-at-their-source.
- repositories#drizzle-questions-go-to-its-skill ↔ core#other-packages-checked-at-their-source ↔ database.md:363-364.
- repositories#write-is-one-statement ↔ design/writes-and-sends#writes-in-one-transaction ↔ database.md:160-163, 286-293.
- repositories#write-returns-void ↔ database.md:231-235. entities#table-holds-… ↔ database.md:37-73. entities#entity-file-statics ↔ database.md:212-217.
- failures#client-failure-no-caller-settles-is-a-defect ↔ error-classes#class-per-failure-a-caller-settles ↔ error-classes#errors-flat-and-declared, first clause.
- error-classes#errors-flat-and-declared ("a worker's handler settles each in its tail") ↔ errors-and-logs#failures-in-one-tail ↔ design/handlers#message-handled-once.
- error-classes#wire-error-is-a-schema-tagged-error ↔ apps/CLAUDE.md (status on the class, third argument of `Schema.TaggedError`).
- error-classes#failed-record-keeps-its-text ↔ ai.md:170-172 ↔ database.md:354-355 ↔ decisions.md#a-failed-run-keeps-its-text.
- functions#effectful-function-follows-llms (span name) ↔ design/handlers#handler-span ↔ observability.md:9.
- functions#whole-result-is-an-effect-fn-argument ↔ composing#logic-in-a-generator-plumbing-piped ("passed as `Effect.fn`'s pipeables").
- style#option-read-by-its-combinators ↔ failures#failure-and-option-cross-once.
- style#builder-for-a-rule-of-its-own ↔ functions#pure-builder-returns-the-model ↔ design/minimal#deletion-test ↔ model-rules (`<Model><Value>.build`).
- services#setting-by-who-knows-it ↔ services#service-is-one-of-five-kinds bullets 3 and 5 ↔ workflow/tooling#service-reads-its-settings ↔ design/modules#layer-folders-by-entry-and-model (a setting).
- services#no-port-before-one-implementation ↔ design/layering#store-owns-its-records ↔ database.md:159.
- layers#layer-variant-is-a-static ↔ design/naming-groups#exported-function-is-a-static-of-its-group ↔ naming-symbols#constant-names ↔ naming-verbs (`layer<Variant>`) ↔ apps/CLAUDE.md:8-13.
- layers#layer-variant-is-a-static (Alchemy's init at the plan) ↔ alchemy#lambda-init-acquires-nothing-disposable ↔ aws.md:319 ↔ database.md:399-400.
- alchemy#bump-in-three-moves ↔ tooling.md:551-563.
- composing#service-read-with-yield, composing#subject-is-never-another-call, style#rule-by-key (orDie lookup), core (sort → Order) ↔ biome-effect.grit diagnostics. The rule text restates the lint message.
- tests#rule-once-at-its-lowest-seam ↔ testing.md:12-30; tests#bug-fix ↔ testing.md:154-156; tests#no-retry ↔ testing.md:160-162; tests#e2e-proves ↔ testing.md:28-29,149-150 and tooling.md:54.
- test-doubles#double-chosen-by-first-yes ↔ testing.md:42-59; test-doubles#mock-a-leaf-only ↔ double-chosen item 5 ↔ database.md:407-415.
- test-writing#failure-compared-whole ↔ tooling.md:157-160 ↔ packages/testing/schema.test-util.ts:12.
- test-writing#test-file-reads-top-down, test-fixtures#fixture-variant-is-a-spread ↔ testing.md:106-119 (same `shipped` example).
- test-support#test-clock-stands-at-zero ↔ tooling.md:140-144 ↔ vitest README:173. test-support#test-owns-its-resources ↔ tooling.md:137-139.
- tests#test-our-code (`@ts-expect-error`) ↔ memory no-compile-time-tests.
- File splits for size, not topic (claude-md.md#size-limits: 80 lines): tests/test-writing/test-doubles/test-fixtures/test-support (one topic, 314 lines); layers + layers-clients (17 lines, one block); style + functions + composing + callbacks (one topic, "how an effectful function is written").

## `paths:` scope

| files | loads on | right? |
|---|---|---|
| effect/ 12 non-test files | `**/*.ts` | Broad but fits. Core's planning rules (shape-copies-…) load only after a `.ts` is read; CLAUDE.md asks for core.md before naming an API, so that gap is covered. |
| effect/ 5 test files | `**/__tests__/**`, `**/__e2e__/**`, `apps/e2e/**`, `packages/testing/**` | Fits for writing tests. `bug-fix-lands-with-its-failing-test` and `test-our-code` matter while a fix is planned in source, where they do not load. |
| drizzle/entities, repositories, where | `kernel/data/**`, `application/*/*/data/**`, `application/*/*/services/**` | Misses the repository e2e (`application/*/*/__e2e__/data/**`). Misses the callers that build a service `where` in `apps/api/**`; schemas.md's absence table covers only part of where.md there. |
| drizzle/models, model-rules, row-codec | `application/*/*/domain/**`, `application/*/*/services/**` | Misses `scripts/<topic>/` (`.model` files and groups per naming.md; scripts/worktree/worktree.model.ts), `kernel/*/` `.model` files and `apps/rest-api/**`, which reads `<Model>.json`. |
| alchemy/alchemy.md | `runtime/**` | Too narrow. Alchemy is imported in kernel/data (database.client.ts) and packages/aws/queue (`git grep -l` of `alchemy`/`@alchemy.run` imports), where lambda-init bites. Never loads on the `package.json` that bump-in-three-moves edits. |

## Counts

113 rule blocks (`grep -c '^### '`) plus alchemy's table = 114 units: keep 73 (table included),
rewrite 19, merge 9, delete 5, conflict 8 (counted from the tables above by `awk`). Delete or
merge: ≈ 110 lines (≈ 8 % of 1451). Rewrite: ≈ 330 lines (≈ 23 %). Conflict blocks: ≈ 70 lines
(≈ 5 %). Line shares are estimates by block length, not a script.

## Unverified

- The two effect.website pages cited (Avoid Tacit Usage, Avoiding Requirement Leakage): not fetched.
- `missingReturnYieldStar` catching `yield* new XError()` without `return`: from the rule doc, not
  probed with a `make typecheck` run.
- composed-function-states-its-return: how many cross-module functions lack `Effect.fn.Return`.
- error-an-operator-reads-has-a-message: which of the 21 classes without a `message` getter an
  operator reads.
- utility-types-from-types: the 33/62 count is per line, so a multi-line `Types.Simplify<…>` that
  wraps over lines counts as a miss (an upper bound).
- Whether the deferred `ApiServicesLayer` holds every service the handlers read (not traced).
