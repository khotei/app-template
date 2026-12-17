# Code audit: kernel-data (lab rules-cleanup, L1)

Source: the code alone. Area read in full (66 tracked files of `kernel/`, `packages/db`,
`packages/schema`, all non-generated; plus the 12 data files and 6 data e2e files of
`application/*/*/data` and `__e2e__/data`, as the entities and repositories live there).
`kernel/data/migrations/*` (generated) skipped. There is no telemetry code in the kernel.
Counting shell: `bash -c` (zsh does not split `$S`), run from `/Users/v/lab/app-template`.

`S` below = `git ls-files kernel packages/db packages/schema application | grep -E "^(kernel|packages/db|packages/schema)|/data/" | grep "\.ts$"` (non-test source: add `| grep -v __tests__ | grep -v __e2e__`).

## 1. Conventions (what a newcomer must copy)

| # | Convention | Exemplar | Follow / break | Counted by |
|---|---|---|---|---|
| 1 | Every service (repository, client, `Transaction`) is `export class X extends Context.Service<X, { …inline shape… }>()(key, { make })` with `static readonly layer = Layer.effect(this, this.make)`. | application/core/chat/data/chat.repository.ts:17,75 | 10 / 0 | `git grep -n "extends Context.Service<"` and `git grep -n "static readonly layer = Layer.effect(this, this.make)"` over the area |
| 2 | Service key is `'@app-template/<folder from root>/<ClassName>'`. | application/core/chat/data/chat.repository.ts:32 | 11 / 0 (incl. the `Context.Reference` key, kernel/llm/llm-request-usage.ts:29) | `git grep -nE "'@app-template/(kernel\|packages\|application)/[^']*/[A-Z][A-Za-z]*'"` |
| 3 | A repository's `make` is `Effect.gen(function* () { const db = yield* DatabaseClient; return { … } })`. | application/generic/user/data/user.repository.ts:22-24 | 6 / 0 SQL repositories | read of the 6 `*.repository.ts` under `application/*/*/data` |
| 4 | Each service method is `Effect.fn('<Class>.<method>')(body, …pipeables)`; the span always names class and method. | application/core/chat/data/run.repository.ts:34 | 28 / 0 | `git grep -n "Effect.fn("` over the area |
| 5 | A repository method's body is a lambda returning the Drizzle query; the result's plumbing (`Effect.map`, `filterOrFail`, `asVoid`) goes as `Effect.fn` arguments, and `DbQuery.orDie` is the last argument. | application/core/chat/data/chat.repository.ts:40-50 | 22 / 0 SQL repository methods (22 `Effect.fn`, 22 `DbQuery.orDie,`) | `git grep -c "DbQuery.orDie," -- application/*/*/data` vs `git grep -n "Effect.fn(" -- application` |
| 6 | A guarded write (`update`, `delete`) returns `{ id }`, then `Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows))`, `Effect.asVoid`: writing nothing dies. | application/core/chat/data/chat.repository.ts:46-49 | 4 / 0 update+delete methods | `git grep -n "returning(\|filterOrFail"` |
| 7 | A one-row aggregate reads `Arr.getUnsafe(rows, 0)` with a `//` comment that no `GROUP BY` returns one row. | application/core/chat/data/run.repository.ts:52-53 | 2 / 0 | `git grep -n "getUnsafe(rows, 0)"` |
| 8 | Repositories never fail typed: a database error and a decode failure are defects (`DbQuery.orDie`, `SchemaCodec` `Effect.orDie`, `Transaction` `catchTag('SqlError', die)`). | packages/db/db-query.ts:22-31 | 31 die/orDie sites / 1 `throw` (see inconsistency I10) | `grep -cE "Effect\.die\|orDie"` and `grep -nE "throw \|getOrThrow"` over non-test source |
| 9 | A table lives in `kernel/data/<topic>/<name>.table.ts`, is a plural camelCase const built by `snakeCase.table('<snake plural>', …)`. | kernel/data/chat/message.table.ts:12 | 7 / 0 tables | `grep -c "snakeCase.table("` |
| 10 | Every table uses `DbColumn.id()`, `DbColumn.createdAt()`, `DbColumn.updatedAt()` for those columns, never the raw builder. | kernel/data/llm/llm-price.table.ts:11,18,19 | 15 / 0 (credentials keys by `hash` instead of an id) | `grep -c "DbColumn\.\(id\|createdAt\|updatedAt\)()"`; `grep -n "timestamp({"` (only `periodStartedAt`) |
| 11 | Every constraint is named by hand `<table>_<columns>_<kind>`: `_check`, `_index` (incl. `uniqueIndex`), `_unique`, composite FK `_fk`. | kernel/data/chat/run.table.ts:61-86 | 16 checks + 11 indexes/uniques + 3 composite FKs / 0 (single-column `.references` keep Postgres' default `_fkey`, 4) | `grep -ohE "check\(\s*'[a-z_]+'"`, `grep -ohE "(index\|uniqueIndex\|unique)\('[a-z_]+'\)"` |
| 12 | An enum is `export const <x>s = [...] as const` then `export const <x> = pgEnum('<snake>', <x>s)`. | kernel/data/chat/run.table.ts:40-42 | 4 / 0 | `grep -n "pgEnum("` |
| 13 | A table's row schema is `export const <Name>Columns = createSelectSchema(<table>[, jsonb shapes])` + `export type <Name>Columns = typeof <Name>Columns.Type`, in the table file. | kernel/data/chat/message.table.ts:37-38 | 6 / 1 (`users` has none: inconsistency I3) | `grep -n "createSelectSchema("` |
| 14 | A schema const is paired with a same-named type `export type X = typeof X.Type`. | kernel/config/config-stage.ts:12-13 | 14 / 0 | `grep -nE "^export type (\w+) = typeof \1\.Type"` |
| 15 | An entity file `<name>.entity.ts` beside the repository holds the `<Name>Entity…` types and a `<Name>Statement` class of what the repository builds from; an updatable table has `setColumns = [...] as const satisfies ReadonlyArray<keyof <Name>Columns>` and `<Name>EntitySet = Types.Simplify<Partial<Pick<…,'id'>> & RequireAtLeastOne<Pick<…, setColumns[number]>>>`. | application/core/chat/data/run.entity.ts:19-34 | 3 / 0 updatable tables (chat, run, llm-price) | `git grep -n "setColumns\|EntitySet ="` |
| 16 | An update writes `Struct.pick(set, <Name>Statement.setColumns)`, never `set` whole. | application/core/chat/data/run.repository.ts:38 | 3 / 0 | `git grep -n "Struct.pick(set"` |
| 17 | Every exported non-service function is a `static readonly` of a PascalCase group class (no loose exported function in source). | packages/db/db-filter.ts:20-37 | 20 plain classes / 0 exported functions (loose exported *values*: I1) | `grep -n "^export class"`, `grep -nE "^(export )?function "` over non-test source |
| 18 | A static calls a sibling by its class name, never `this`; `this` appears only in layer statics (`Layer.effect(this, this.make)`, `this.of`). | kernel/llm/llm-call.ts:95 | 47 class-name calls / 0 `this` outside layer statics | `grep -nE "(LlmCall\|LlmClient\|…)\.\w"`, `grep -n "this\."` |
| 19 | Imports run in three groups: external, then `@app-template/*`, then the package's own `#<alias>/…`; no relative imports. | kernel/data/chat/run.table.ts:1-19 | 68 / 0 files in order; 0 relative imports | scratchpad `imports.py` over `S`; `grep -lE "from '\.\.?/"` |
| 20 | `Array` from effect is always imported as `Array as Arr`; effect modules are named imports, never `import * as`. | application/core/chat/data/chat.repository.ts:1 | 12 / 0 | `grep -l "Array as Arr"`; `grep -lE "import \* as \w+ from 'effect"` |
| 21 | A combinator's callback is a lambda at the call (`Effect.map((row) => Option.fromUndefinedOr(row))`), never a function passed by name. | application/core/chat/data/chat.repository.ts:53 | 33 lambdas / 0 callbacks passed by name (point-free *pipe steps* exist: I11) | `grep -cE "(Effect\|Arr\|Option)\.(map\|flatMap\|…)\(\("` |
| 22 | A private helper used inside a body is `Effect.fnUntraced(function* …)`, not `Effect.fn`. | kernel/data/file/file.repository.ts:65 | 11 / 0 | `git grep -n "Effect.fnUntraced"` |
| 23 | A unit test file mirrors its source's name (`<source>.test.ts` in `__tests__/`, `<source>.e2e.ts` in `__e2e__/<same subfolder>`). | kernel/data/__tests__/data-where.test.ts | 20 / 3 (I5) | `git ls-files … \| grep -E "\.(test\|e2e)\.ts$"` vs sources |
| 24 | Tests import `assert, describe, it` from `@effect/vitest` and run effects with `it.effect(…, () => Effect.gen(…).pipe(Effect.provide(<Layer>)))`; no `it.live`. | kernel/data/__e2e__/llm/llm-price.table.e2e.ts:49-60 | 23 / 0 files; 92 `it.effect`, 11 plain `it`, 0 `it.live` | `grep -l "from '@effect/vitest'"`, `grep -cE "it\.effect…"` |
| 25 | A unit test of a static titles its `describe` `'<Class>.<method>'`. | kernel/llm/__tests__/llm-call.test.ts:59 | 17 / 1 (`describe('config')`, kernel/config/__tests__/config.test.ts:6, tests a loose const) | `grep -hoE "^describe\('[^']+'"` |
| 26 | A database test provides a fresh database per test (`DatabaseClientTest`, `PgClientTest`); a constraint is asserted via `flipSqlError(…)`, `error.reason._tag` and the constraint's name in `String(error.reason.cause)`. | kernel/data/__e2e__/chat/chat.entity.e2e.ts:40-43 | 15 / 0 | `grep -c "flipSqlError("`, `grep -c "error.reason._tag"` |
| 27 | Fixture ids are UUIDv7-shaped literals `'0192d4e0-7b3a-7c00-8000-…'`. | kernel/data/__e2e__/chat/run.entity.e2e.ts:17-22 | 13 files / 0 other literal UUIDs | `grep -l "0192d4e0-7b3a-7c00-8000-"`; grep of other UUID literals: none |
| 28 | A test-support folder is `__tests__/testing/e2e/` with an `index.ts`, files `*.test-layer.ts` / `*.test-util.ts`, a layer named `<Service>Test`, exposed by the package's `exports` (`./data/testing/e2e`). | kernel/data/__tests__/testing/e2e/database.test-layer.ts:11 | 2 / 0 packages | `git ls-files \| grep testing/e2e`; kernel/package.json:10 |
| 29 | A workaround comment opens `WORKAROUND(no issue):` and says when it goes. | kernel/llm/llm.client.ts:21-23 | 2 / 0 (form differs: I12) | `git grep -n "WORKAROUND("` |

## 2. Inconsistencies (same job, two ways)

### I1. Where an app setting (`Config`) lives: static of a group vs loose exported const
- A: `static readonly <KEY> = Config.…('<KEY>' satisfies <KeyType>)` on a class, key-named in SCREAMING case. kernel/config/app-env.ts:30 (`AppEnv.DATABASE_URL`). Count 7 (`AppEnv` 3, `AlchemyStage` 4).
- B: loose `export const <camelCase> = Config.…('<KEY>')`, no key type. kernel/config/config.ts:7,11 (`logLevel`, `anthropicApiKey`). Count 3 (incl. the layer `MinimumLogLevelFromConfig`).
- Same job: each reads one environment key for a process. The key-type check (`satisfies AppEnvKey`) is situational (only keys the stack writes), but the holder shape is not.
- Counted: `git grep -n "Config\.\(Redacted\|Port\|Record\|option\|schema\|LogLevel\)" -- kernel/config`.
- Newer: A (`app-env.ts`, `config-stage.ts` created 341ef8c 2026-12-11; `config.ts` created 1bbdd1a 2026-10-16, last touched e059c1c 2026-12-16).
- Copy risk: a new secret or level added as `export const fooKey = Config.Redacted('FOO')` next to `config.ts`, or a new stack key as a loose const without `satisfies AppEnvKey`.

### I2. Barrel (`index.ts`) form: `export *` vs named exports
- A: `export * from '#…'`. kernel/config/index.ts:1-3. Count 8 index files (all of `kernel/`), 21 lines.
- B: `export { Name, type T } from '#…'`. packages/db/index.ts:1-6. Count 3 index files (all of `packages/db`, `packages/schema`, `packages/db` testing).
- Mixed inside one file: kernel/data/index.ts:1-9 (7 `export *`, 2 named).
- Same job: an entry listing what a workspace part publishes.
- Counted: `for f in …index.ts; grep -c "export \*"; grep -c "export {"`.
- Newer: unknown; both last shaped by 4e4c287 2026-11-27, kernel/data/index.ts touched again e059c1c 2026-12-16 with both forms.
- Copy risk: a new kernel part (`kernel/telemetry/index.ts`) as `export *`, publishing private helpers, while a new package uses named exports; or a third mixed barrel.

### I3. An entity's schema: `Struct` over kernel `Columns`, `createSelectSchema` in the module, or none
- A: `export const <Name>Entity = Schema.Struct({ ...<Name>Columns.fields, … })` over the kernel's `<Name>Columns`. application/core/chat/data/chat.entity.ts:10-14. Count 2 (chat, message).
- B: `export const UserEntity = createSelectSchema(users)` inside the module; the kernel has no `UserColumns`. application/generic/user/data/user.entity.ts:7. Count 1.
- C: no entity schema; the repository returns the kernel `<Name>Columns` with a doc line "nests nothing". application/core/chat/data/run.entity.ts:8. Count 3 (run, llm-price, llm-usage).
- (D: `FileEntity` as TS interfaces in the kernel, kernel/data/file/file.entity.ts:3: a bucket has no row to decode, so this one rightly differs.)
- Same job: the shape a SQL repository's reads return. A vs C rightly differ (nesting vs none); B is the odd one (A table without its `Columns` in the kernel, its select schema built in the module).
- Also the insert parameter: `<Name>Columns` in 5 repositories vs `UserEntity` in user.repository.ts:17.
- Counted: `grep -n "createSelectSchema("`, read of the 6 `*.entity.ts`.
- Newer: C (llm-price/llm-usage entities created e059c1c 2026-12-16); B oldest (aaf0334 2026-11-03).
- Copy risk: an agent copying user.entity builds a new table's select schema in its module and skips `<Name>Columns` in the kernel; copying chat.entity, wraps a flat row in a `Struct` for no nesting.

### I4. The `where` type of a single-key read: `Keyed<…>` vs `SetRequired<…>`
- A: `Keyed<Filter, Columns, '<key>' | …>` from `@app-template/packages/db`. application/core/chat/data/run.entity.ts:12-16. Count 7 where-types (chat 2, message 1, run 2, user 1, llm-price write 1).
- B: `Types.Simplify<SetRequired<TableFilter<typeof t>, '<key>'>>` from type-fest. application/supporting/usage/data/llm-price.entity.ts:12-14 (and the union at llm-usage.entity.ts:16-19). Count 2.
- Same job: a read's filter object with one required key. `RunEntitySelectWhere` (Keyed, core builder) and `LlmPriceEntitySelectWhere` (SetRequired, core builder) feed the same `db.select().from(t).where(DbFilter.encode(t, where)).limit(1)`.
- Within A, the filter base also varies: `FilterOf<'<table>'>` for relational reads (3) vs `TableFilter<typeof t>` for core-builder statements (4); that split follows the query kind and is consistent.
- Counted: `git grep -n "Keyed<\|SetRequired<" -- application/*/*/data`.
- Newer: B (both in e059c1c 2026-12-16); A still used in the same commit for `LlmPriceEntityWhere` (llm-price.entity.ts:9).
- Copy risk: two where-types in one new entity file built two ways; a `Keyed` reader expecting `Pick<Row, Key>` typing (row type) meets a `SetRequired` one (filter type) where the key takes `{ gte… }` objects.

### I5. A table's e2e file name: `.entity.e2e.ts` vs `.table.e2e.ts`
- A: `kernel/data/__e2e__/chat/chat.entity.e2e.ts`, `message.entity.e2e.ts`, `run.entity.e2e.ts`, testing `chat.table.ts` etc. (no `chat.entity.ts` exists in the kernel). Count 3.
- B: `kernel/data/__e2e__/llm/llm-price.table.e2e.ts`, `llm-usage.table.e2e.ts`, named for the source. Count 2.
- Same job: the constraint tests of one table file.
- Counted: `git ls-files kernel/data/__e2e__`.
- Newer: B (created e059c1c 2026-12-16; A created aaf0334 2026-11-03 / 0c3a3dd 2026-11-13).
- Copy risk: `kernel/data/__e2e__/user/user.entity.e2e.ts` beside `user.table.ts`, the name pointing at an application-layer entity file.

### I6. A repository's `selectOne`: relational `findFirst` vs core `select().limit(1)`
- A: `db.query.<t>.findFirst({ where … })` then `Effect.map((row) => Option.fromUndefinedOr(row))`. application/core/chat/data/chat.repository.ts:51-55. Count 4 (chat, message, user, llm-usage).
- B: `db.select().from(t).where(DbFilter.encode(t, where)).limit(1)` then `Effect.map((rows) => Arr.head(rows))`. application/core/chat/data/run.repository.ts:45-49. Count 2 (run, llm-price).
- Same job: one row or none. A is forced where the read nests a relation (chat, message) or takes an `orderBy` (llm-usage); `runs` is in `relations` yet run's read uses B, and `llmPrices` is left out of `relations` (kernel/data/relations.ts:15), which forces B there.
- Counted: `git grep -n "findFirst\|limit(1)" -- application`.
- Newer: unknown (both forms in e059c1c 2026-12-16: llm-usage A, llm-price B).
- Copy risk: a new flat table's read picks either form; a table added to `relations` or not by whichever neighbour was copied.

### I7. Repository method parameters: annotated vs inferred from the shape
- A: parameters inferred from the `Context.Service` shape, `(where) => …`. application/core/chat/data/chat.repository.ts:52. Count 19 methods.
- B: parameters annotated again, `(where: UserEntityWhere) => …`. application/generic/user/data/user.repository.ts:26,30,34; kernel/data/file/file.repository.ts:84-97. Count 8 methods.
- Same job: a method of a service whose shape is declared inline above it.
- Counted: `grep -A1 "Effect.fn(" <repo> | grep -cE "\(\w+: \w\|\(\{[^}]*\}: \w\|<E>\("` per repository.
- Newer: A (every repository created in e059c1c 2026-12-16 infers; user/file repositories created aaf0334 2026-11-03).
- Copy risk: the same type written twice in a new repository, drifting from the shape.

### I8. A group class's name vs its file name: owner prefix kept or dropped
- A: class = PascalCase of the file: `db-filter.ts` → `DbFilter`, `schema-codec.ts` → `SchemaCodec`, `llm-call.ts` → `LlmCall`. packages/db/db-filter.ts:20. Count 11 (DbColumn, DbFilter, DbQuery, DbClient, SchemaCodec, SchemaId, DatabaseClient, AppEnv, LlmCall, LlmUsageMeter, LlmClient).
- B: prefix dropped or name changed: `db-transaction.ts` → `Transaction`, `schema-row-codec.ts` → `RowCodec`, `data-where.ts` → `Where`, `data-entity-order.ts` → `EntityOrder`, `db-migrate.ts` → `DbMigration`, `config-stage.ts` → `AlchemyStage`. packages/schema/schema-row-codec.ts:89. Count 6.
- Same job: the one exported group of an `<owner>-<what>.ts` file.
- Counted: `grep -n "^export class"` over non-test source, compared to each file name.
- Newer: unknown; both forms come from 4e4c287 2026-11-27 ("Group loose functions into classes"); B's `AlchemyStage` is from 341ef8c 2026-12-11.
- Copy risk: a new `db-lock.ts` exporting `Lock` or `DbLock`, by whichever neighbour is open; a search for `Db*` misses `Transaction`.

### I9. A group's private helper: `private static` vs module-level `const`
- A: `private static readonly <helper>` on the group. kernel/llm/llm-call.ts:8-48. Count 9 (all in kernel/llm: llm-call 7, llm.client 2).
- B: an unexported module `const` above the class. kernel/data/data-where.ts:33-52, packages/schema/schema-row-codec.ts:40-83. Count 11 in 5 files (data-where 3, schema-row-codec 4, file.repository 2, db-query 1, llm-usage.repository 1).
- Same job: a helper only one group's statics call.
- Counted: `grep -n "private static"`; `grep -nE "^const \w+ =( <[^>]*>)? ?\(\|…"` over non-test source.
- Newer: unknown (llm-call.ts, data-where.ts, schema-row-codec.ts all last shaped by 4e4c287 2026-11-27, touched by e059c1c 2026-12-16).
- Copy risk: a new group in kernel/llm with module consts, or a new package group with `private static`; each side looks wrong to a reviewer of the other.

### I10. A broken invariant in a repository: `throw` vs `Effect.die`
- A: `Effect.die` / `Effect.orDie` / `DbQuery.orDie`. packages/db/db-query.ts:18. Count 31 sites.
- B: `Option.getOrThrowWith(fileName, () => new Error(…))` inside a pure builder. kernel/data/file/file.repository.ts:23. Count 1.
- Same job: a stored object that breaks what the write guaranteed (a row that does not decode is A; an object without a name is B).
- Counted: `grep -cE "Effect\.die\|orDie"` and `grep -nE "throw \|getOrThrow"` over non-test source.
- Newer: A (file.repository.ts:23 dates from its creation, aaf0334 2026-11-03).
- Copy risk: a new repository's mapper throws from a plain function, which escapes as an untyped exception outside the effect's die channel at the same place.

### I11. Plain-data comparison in tests: `assertEquals` vs `assert.deepStrictEqual`
- A: `assertEquals` from `@effect/vitest/utils` (Equal-based) on plain arrays/objects. kernel/llm/__tests__/llm-call.test.ts:80 (`assertEquals(sentAt, expected.sentAt)`). Count 9 in 2 files (both in kernel/llm).
- B: `assert.deepStrictEqual` on plain arrays/objects. packages/db/__e2e__/db-transaction.e2e.ts:33. Count 42 in 13 files.
- (C: `assertSchemaEquals(Schema, actual, expected)` for decoded rows, 34 in 7 files, a different job: values with `Date`/`Option`.)
- Same job: comparing a plain array of numbers or an object literal.
- Counted: `grep -c "assertEquals(\|deepStrictEqual(\|assertSchemaEquals("` over test files.
- Newer: A (llm.client.test.ts created e059c1c 2026-12-16, llm-call.test.ts 1cecad3 2026-12-13).
- Copy risk: a third helper chosen per file; a test of an error compared with `assertEquals` copied from kernel/llm.

### I12. A `Date` in a row fixture: `new Date(…)` vs `DateTime.toDateUtc(DateTime.makeUnsafe(…))`
- A: `new Date('2026-…Z')`. kernel/data/__e2e__/llm/llm-price.table.e2e.ts:17. Count 5 files (every kernel table e2e), 16 sites.
- B: `DateTime.toDateUtc(DateTime.makeUnsafe('2026-…Z'))`. application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:12. Count 6 files (every repository e2e), 21 sites.
- Same job: a timestamp column of a row inserted by a test. The split follows the folder (kernel vs application) exactly, within one commit (e059c1c wrote both llm-price e2e files).
- Counted: `grep -c "new Date("` and `grep -c "DateTime.toDateUtc"` over the e2e files.
- Newer: both (e059c1c 2026-12-16 created one of each).
- Copy risk: either form in the wrong folder; a reviewer flags one as wrong by the neighbour.

### I13. Typing a row fixture: annotation, `satisfies`, alias, or `$inferInsert`
- A: `const sonnet: LlmPriceColumns = {…}` / `(…): ChatEntity => ({…})`. kernel/data/__e2e__/llm/llm-price.table.e2e.ts:10. Count 14 in 6 files.
- B: `{…} satisfies MessageColumns`. kernel/data/__e2e__/chat/message.entity.e2e.ts:25. Count 8 in 4 files.
- C: `type RunRow = RunColumns` then `: RunRow`. kernel/data/__e2e__/chat/run.entity.e2e.ts:32. Count 1.
- D: `satisfies typeof chats.$inferInsert`. kernel/data/__e2e__/chat/chat.entity.e2e.ts:20. Count 1.
- Same job: checking a fixture row against its table's type.
- Counted: `grep -nE "satisfies \w+\|^const \w+: \w+(Columns\|Entity)\|^const \w+ = \([^)]*\): \w+(Columns\|Entity)"`, `grep -n "^type \|inferInsert"`.
- Newer: A (every e2e created in e059c1c 2026-12-16 annotates).
- Copy risk: the Drizzle `$inferInsert` type in a new test where the codebase's `<Name>Columns` exists, or a one-line alias for an existing type.

### I14. Smaller ones (same job, two forms)
- Repository test layer name: `RepositoryTest` 3, `RepositoriesTest` 2, `UserRepositoryDatabaseTest` 1 (application/generic/user/__e2e__/data/user.repository.e2e.ts:22, also the one `Layer.provide` where 5 use `Layer.provideMerge(DatabaseClientTest)`). Counted: `grep -nE "^const \w+Test = "` and the following lines.
- Layer composition in tests: piped `.pipe(Layer.provideMerge(X))` 7 vs data-first `Layer.provideMerge(Transaction.layer, PgClientTest)` 4 (packages/db/__e2e__/db-transaction.e2e.ts:34). Counted: `grep -nE "Layer\.provideMerge\(\w+\.\w+, "`.
- Same import split two ways: one `import { type A, b }` line (26 files) vs a separate `import type { A }` plus a value import from the same module (4 files: application/core/chat/data/chat.entity.ts:5-6, message.entity.ts:3-4, chat.repository.e2e.ts:4-5, message.repository.e2e.ts). Counted: `git grep -lP "^import \{.*\btype \w\|^  type \w+,?$"` and a loop over `import type` modules.
- `undefined` to `Option` on a `findFirst` row: lambda `Effect.map((row) => Option.fromUndefinedOr(row))` 3 vs point-free pipe step `Option.fromUndefinedOr,` 1 (application/core/chat/data/message.repository.ts:46).
- `WORKAROUND(no issue):` as a `//` block before a const (kernel/llm/llm.client.ts:21) vs a paragraph inside a TSDoc (kernel/data/database.client.ts:42). 1 vs 1.
- Function form: one `function buildDatabaseUrl(…)` declaration (packages/db/__tests__/testing/e2e/postgres.test-layer.ts:14) vs arrow consts everywhere else in the area.
- Repository `describe` titles: bare class `'ChatRepository'` 6 vs `'FileRepository on layerS3BucketTest'` 1; table e2e titles use the SQL name (`'llm_prices'`) 5/5 consistently.

## 3. Rightly different (not counted as inconsistencies)
- `FileEntity` as TS interfaces and `FileObject.buildKey` (kernel/data/file) vs SQL entities and `<Name>Statement`: an S3 object has no row schema and no SQL statement.
- `FileRepository` in `kernel/data/file/` vs SQL repositories in `application/*/*/data/`: the bucket has no module that owns a table.
- `FileRepository` e2e shares one `layer(…)` block (one bucket) vs a fresh database per test elsewhere: a bucket is costly to create.
- Composite FKs named `_fk` vs single-column `.references()` left to Postgres' `_fkey`: `.references()` takes no name.
- `FilterOf<'t'>` vs `TableFilter<typeof t>` inside `Keyed`: follows relational vs core-builder queries.

## Unverified
- Whether `tsc` or a lint would refuse either side of I2, I8, I9, I13 (not run; read-only audit).
- "Newer" uses `git log --follow --diff-filter=A`; files renamed in a squash may show the rename's date as creation.
