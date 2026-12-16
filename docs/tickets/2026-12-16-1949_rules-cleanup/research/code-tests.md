# Code audit: tests (rules-cleanup L1)

Source: the code only. 143 files read or counted (80 `*.test.ts`, 19 `*.e2e.ts`, 35 test-support
files, 9 testing `index.ts`), at `docs/rules-cleanup` HEAD `0baa8dbf9a`. File list:
`git ls-files | grep -E '(__tests__|__e2e__)/|^apps/e2e/|^packages/testing/' | grep -E '\.ts$' | grep -v '^repos/'`.
`$T` below = the 99 unit + e2e files; `$A` = all 143.

How the history reads: commit `e059c1c526` (2026-12-16, spend-limits) moved every
`application/` test into `core/ supporting/ generic/`, so `git log -3 -- <file>` shows that one
commit for almost every application file. Where it matters, `git log -S<token>` dated the first
use of a style.

## 1. Conventions (what a newcomer must copy)

| # | Convention | Exemplar | Follow | Break | Counted with |
|---|---|---|---|---|---|
| 1 | A unit test is `<source>.test.ts` under `__tests__/`; an e2e test is `<source>.e2e.ts` under `__e2e__/` or in `apps/e2e/` | `application/core/chat/__tests__/domain/run/run-policy.test.ts:1` | 99 | 0 | `git ls-files \| grep -E '\.(test\|e2e)\.tsx?$' \| grep -vE '__tests__/\|__e2e__/\|^repos/\|^apps/e2e/'` → empty |
| 2 | A test's path mirrors its source's path past `__tests__/` / `__e2e__/` | `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts` ↔ `services/facade/chat-replier.service.ts` | 91 | 6 (see I-10, I-11) | loop: strip `__tests__/`, `.test` → `[ -f src ]` |
| 3 | Test support lives in `__tests__/testing/` (e2e support in `__tests__/testing/e2e/`), each file `<name>.test-{fixture,util,fake,layer,setup}.ts` | `application/core/chat/__tests__/testing/chat.test-fixture.ts` | 34 (+6 in `packages/testing/`, 1 in `apps/e2e/testing/`) | 0 | `grep -E '\.test-[a-z]+\.ts$'` → 9 fake, 4 fixture, 12 layer, 8 util, 1 setup |
| 4 | Test support is reached in its own package through the `#testing/...` import map, from another package through a `./testing` export to `__tests__/testing/index.ts` | `application/package.json` imports/exports; `apps/api/__tests__/chat/chat.handler.test.ts:17` | 9 index files | 0 | `git ls-files '*package.json' \| xargs grep -l testing` |
| 5 | The runner is `@effect/vitest` (`assert`, `describe`, `it`, `layer`); plain `vitest` only for `inject` | `run-policy.test.ts:1` | 99/99 test files | 0 (`kernel/data/__e2e__/file/file.repository.e2e.ts:4` imports `inject` beside it) | `xargs grep -l "from '@effect/vitest'"` |
| 6 | An effectful case is `it.effect(name, () => Effect.gen(function* () {…}).pipe(Effect.provide(layer)))`; plain `it` only for sync pure checks | `chat-store.service.test.ts:76-99` | `it.effect` 270 + `it.effect.each` 70 + `it.effect.prop` 3 | plain `it(` 47, `it.each` 22 (sync, legit) | `grep -E 'it\.effect\('` etc. |
| 7 | Assertions are chai's `assert.*` | `run-policy.test.ts:19` | 641 hits / 94 files | `expect(` 1 (`apps/rest-api/__tests__/openapi.test.ts:9`) | `grep -E '\bassert\.'`, `grep 'expect\('` |
| 8 | A failure is read as a value with `Effect.flip`; a defect with `Effect.exit` + `Exit.hasDies` | `run-policy.test.ts:25`; `chat-replier.service.test.ts:219-222` | flip 68/35 files; hasDies 16/8 | `Effect.runPromise/runSync` 0 | `grep -E 'Effect\.flip'`, `'Exit\.hasDies'` |
| 9 | A wire error (`Schema.TaggedError`) is compared whole with `assertSchemaEquals(Class, error, new Class({…}))` | `chat-store.service.test.ts:205` | 59 hits / 24 files | see I-3 | `grep -E 'assertSchemaEquals\('` |
| 10 | A service's test: `describe('<Service>')` then one `describe('<method>')` per method | `chat-store.service.test.ts:70-71` | 19 files, 41 nested | 1 (`llm-price-refresher.service.test.ts` uses `describe('LlmPriceRefresher.refresh')`) | `grep -E "^  describe\('[a-z]"` |
| 11 | A static group's test: `describe('<Group>.<function>')` per function | `run-policy.test.ts:14,33` | 66 describes / 40 files | 4 (see I-9) | `grep -E "^describe\('[A-Z]\w+\.\w+"` |
| 12 | A case title is lower-case, present tense, continues the describe, no "should", no full stop | `run-policy.test.ts:15` ('returns a queued Run') | 265/271 lower-case (other 6 open with an HTTP verb) | 0 "should", 0 trailing period | grep of `it…(` titles |
| 13 | Cases of one rule: `it.effect.each([…objects])('… $field …')`, the table inline | `run-policy.test.ts:44-48` | 80 `.each`, 74 inline tables, 80 titles interpolate `$field` | 0 `%s`; 1 title with no `$` (`llm-price-page.client.test.ts:72`) | python scan of `.each(` (`each.py`) |
| 14 | A service is read from context with `yield*` inside the case | `chat-replier.service.test.ts:140` | every service test | 0 callback runners | `grep -E 'const \w+ = yield\* [A-Z]'` |
| 15 | A service unit test runs the real service(s) by `layerNoDeps` over `Layer.mock(<Repository>, mocks)`, typed `Layer.PartialEffectful<<Repo>['Service']>`; an unlisted method dies | `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts:17-18` | 17 service test files + 3 test-layers; PartialEffectful 21 hits / 13 files | 0 service tests over a real repository | `grep -E 'layerNoDeps'`, `'Layer\.PartialEffectful<'` |
| 16 | A handler test mocks the one service it calls (`Layer.mock(<Service>, {…})`) | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:26-27` | 6 handler test files | 0 | `ls apps/*/__tests__/*/*.handler.test.ts` |
| 17 | A recording double is `record<Thing>()` returning `{ <reads as Effect>, layer }` (repositories: `{ …, mock }`), its calls in `Ref.makeUnsafe` + `Arr.append` | `application/supporting/usage/__tests__/testing/user-llm-usage-meter.test-fake.ts:11-26` | 9 exported `record*` | 1 shape break (`recordSpawner`, I-7) | `grep -hoE '^export (const\|function) record\w+'` |
| 18 | A test layer constant is `<Thing>Test`; a test layer function is `layer<Thing>Test(…)` | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:39`; `application/generic/user/__tests__/testing/user.test-layer.ts:9` | 8 constants + 12 functions | 2 (`layerApiClient`, `layerSqsDeliveringOnce`) | `grep -hoE '^export (const\|function) (layer\w*\|\w+Test)\b'` |
| 19 | Every id literal in a test is a UUIDv7 of one prefix, `0192d4e0-7b3a-7c00-8000-…`, built by `<Model>Id.make` in fixtures | `chat.test-fixture.ts:21` | 166/166 UUID literals | 0 | `grep -hoE "'[0-9a-f]{8}-…'" \| cut -c2-24 \| uniq -c` |
| 20 | Time: `it.effect`'s clock stands at `epoch` (from `@app-template/packages/testing`); other instants are `DateTime.makeUnsafe(…)` | `chat.test-fixture.ts:34`; `packages/testing/clock.test-fixture.ts:4` | `epoch` 56 hits / 18 files; `DateTime.makeUnsafe` 63 / 28 | `TestClock.` moved in 5 files only (delay tests) | `grep -E '\bepoch\b'`, `'DateTime\.makeUnsafe'` |
| 21 | Logs are asserted through `recordLogs(...annotations)`, level with message | `reply-to-message.handler.test.ts:49-54` | 12 files | 0 other log capture | `grep -l 'recordLogs('` |
| 22 | Imports: never relative; the unit under test by its `#<part>/…` path, other parts by `@app-template/…` entries; three blank-line groups (lint-held) | `chat-replier.service.test.ts:1-52` | 98/99 use `#`; 0 relative | 0 | `grep -E "from '\.\.?/"` → 0 |
| 23 | An e2e case owns its database: `PgClientTest`/`DatabaseClientTest` (a copy of the template DB per build) provided per case | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:43-51` | 17/19 e2e files `Effect.provide` per case | 3 use `layer(…)` (I-5) | `grep -l 'Effect\.provide('` in `__e2e__` |
| 24 | A test helper taking arguments is `Effect.fnUntraced(function* …)` | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:66` | 22 | 2 traced `Effect.fn('name')` (I-12) | `grep -nE 'Effect\.fn(Untraced)?\('` |
| 25 | A test-support export carries a TSDoc saying what it stands in for | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:7` | 48 documented exports | prefix form varies (I-8) | python scan of `/** */` before `export` |

## 2. Inconsistencies (the same job done two ways)

Ranked by how likely an agent is to copy the wrong neighbour.

### I-1 How a call handed to a mock is recorded
- **Same job:** a case asserts what a mocked leaf was handed.
- **A — `Ref`:** `Ref.makeUnsafe<ReadonlyArray<X>>([])`, `Ref.update(ref, (all) => Arr.append(all, x))`, read with `yield* Ref.get(ref)`. `application/core/chat/__tests__/services/chat/chat-store.service.test.ts:127-133`. **38 hits / 20 files** (`grep -E '\(all\) => Arr\.append\(all,'`), plus 5 in the dual form `Ref.update(x, Arr.append(y))` (`packages/aws/queue/__tests__/testing/queue.test-fake.ts:17`).
- **B — mutable array:** `const wheres: Array<X> = []`, `Effect.sync(() => void wheres.push(x))`, read as the plain array. `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:34,45`. **~19 hits in mocks / 9 files** (identity, user-store, llm-usage-store, api chat handler ×8, both queue handlers, chat-context-builder, web) (`grep -nE '\.push\('`).
- **Newer:** A — the `record*Writes` recorders and Ref style first appear in `1cecad3ec6` (2026-12-13, test-organisation); B dates from `8172aa869c` (2026-11-22). Both were touched in `e059c1c526`.
- **Copy risk:** an agent next to a handler or identity test writes a mutable array with `void push`; next to a chat service test, a `Ref`. One file (`chat-context-builder.service.test.ts:83,89`) already mixes both.

### I-2 Where a service test's layer is built
- **Same job:** wire the service(s) under test over repository mocks.
- **A — shared test layer in the area's testing folder:** `layerChatTest(mocks, leaves)` (`application/core/chat/__tests__/testing/chat.test-layer.ts:63`), `layerUserTest`, `layerIdentityTest`. Used by **8 of 9 chat service tests + user + identity = 10 files**.
- **B — a local helper per file, `<name>Over(…)`:** `llmUsageGlobalBudgetLimiterOver` (`application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts:17`). **9 files**: all 8 usage service tests and `chat-store.service.test.ts:18` (`grep -nE '^const \w+Over = '`). Usage has no `*.test-layer.ts`.
- Inside B the prefix varies: full service name (`userLlmUsageLimiterOver`), a stale "Service" (`chatServiceOver` for `ChatStore`, `llmPriceServiceOver` for `LlmPriceStore`, `llmUsageServiceOver` for `LlmUsageStore`), or the method (`refreshOver`). A third name, `layerWithLimitsTest`, is local in `chat-messager.service.test.ts:100`.
- **Newer:** both. `layerChatTest` since `b7d6edf98c` (2026-10-29); `chatServiceOver` since `8172aa869c` (2026-11-22); the usage `*Over` helpers first appear in `e059c1c526` (2026-12-16, the newest feature).
- **Copy risk:** a new usage service test gets another private `xxxOver`; a new chat store test may skip `layerChatTest`; the name of the helper is a coin toss.

### I-3 How an expected error is asserted
- **Same job:** check a unit failed with a given error.
- **A:** `assertSchemaEquals(Class, error, new Class({…}))` — **59 hits / 24 files** (`chat-store.service.test.ts:205`).
- **B:** `assert.instanceOf(error, Class)` then fields one by one (`assert.strictEqual(error.dir, …)`, `scripts/__tests__/worktree/worktree-policy.test.ts:53-54`) or `assert.deepStrictEqual(Struct.pick(error, ['id']), { id })` (`application/core/chat/__tests__/domain/run/run-policy.test.ts:27-28`) or nothing after it (`scripts/__tests__/stage/stage-policy.test.ts:26`). `instanceOf` on errors **~35 hits / 19 files**; `Struct.pick(error` 3.
- **C:** `assert.strictEqual(error._tag, '…')` — 3 (`application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:224`, `scripts/__tests__/worktree/create-worktree.command.test.ts:190`, `remove-worktree.command.test.ts:128`).
- **D:** `assert.strictEqual(error, <fixture>)` by reference — 5 (`chat-replier.service.test.ts:442`).
- **Partly two situations:** A is used where the class is `Schema.TaggedError` (e.g. `ChatNotFoundError`, `application/core/chat/domain/chat/chat.model.ts:31`); B where it is `Data.TaggedError` (`RunStartedError`, `run.model.ts:58`; all `scripts/` errors, `scripts/stage/stage.model.ts:21`). D is a fake's error passed through. But within B the field check has three shapes, and C sits beside B in the same scripts files.
- **Newer:** `assertSchemaEquals` since `d142143f40` (2026-10-20); `instanceOf(error` since `196c1ba674` (2026-10-17); `Struct.pick(error` since `8f08e9be12` (2026-11-26). All still written in `e059c1c526`.
- **Copy risk:** an agent copies `_tag` string checks from `create-worktree` into a domain test, or `instanceOf` with no field check, and the test passes for any instance.

### I-4 `assertEquals` (Equal) vs `assert.deepStrictEqual` for models
- **Same job:** compare a returned model or a list of `Data`/`Schema.Class` values.
- **A:** `assertEquals` from `@effect/vitest/utils` — **46 hits / 12 files** (`chat-store.service.test.ts:84,113`).
- **B:** `assert.deepStrictEqual` on models — the default elsewhere (313 hits / 74 files), e.g. `application/supporting/usage/__tests__/services/llm-usage-period/llm-usage-period-calculator.service.test.ts:50` compares an `LlmUsagePeriod` model; `identity-authenticator.service.test.ts:42` an `IdentityClaims`.
- Mixed inside one case: `chat-replier.service.test.ts:361-363` (`assertEquals` on `summarised`, `assert.deepStrictEqual` on `runMoves`), and `assert.deepStrictEqual(yield* assistant.summarised, …)` at :443 vs `assertEquals(yield* assistant.summarised, …)` at :361 for the same value.
- **Newer:** both since `d142143f40` (2026-10-20); both in `e059c1c526`.
- **Copy risk:** no visible rule for which one a model takes; the agent picks by neighbour.

### I-5 How an e2e file provides its layer
- **Same job:** give each e2e case its database / bucket / stand.
- **A — per case:** `}).pipe(Effect.provide(RepositoryTest))` — **17 files** (`application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:51`).
- **B — `layer(X, opts)((it) => …)` over a describe:** **3 files**: `kernel/data/__e2e__/file/file.repository.e2e.ts:26`, `packages/aws/s3/__e2e__/s3.client.e2e.ts:43`, `apps/e2e/api/chat.e2e.ts:41`. `chat.e2e.ts` uses B in its first describe and A in its second (`:183`).
- Two situations in part: B files share one bucket or stand across cases (`chat.e2e.ts:40` adds `{ concurrent: false }`); A gives each case a fresh database copy.
- **Newer:** B first in `341ef8c23a` (2026-12-11, alchemy-move); A from `aaf033494f` (2026-11-03) through `e059c1c526` (2026-12-16).
- **Copy risk:** a new repository e2e copied from `file.repository.e2e.ts` shares one database across concurrent cases.

### I-6 Name of a merged e2e repository layer
- `RepositoriesTest` (`application/core/chat/__e2e__/data/chat.repository.e2e.ts:15`, `message.repository.e2e.ts:14`) vs `RepositoryTest` (`run.repository.e2e.ts:18` — it merges two repositories too —, `llm-price.repository.e2e.ts:10`, `llm-usage.repository.e2e.ts:16`) vs `UserRepositoryDatabaseTest` (`application/generic/user/__e2e__/data/user.repository.e2e.ts:22`). Counts 2 / 3 / 1 (`grep -nE '^const \w+Test = '` in `__e2e__`). All from `e059c1c526` at file level. Copy risk: a fourth spelling.

### I-7 Shape of a recording fake
- **A — plain function, `Ref.makeUnsafe`, returns `{ reads, layer }`:** 8 of 9 (`export function recordBilledOwners()`, `user-llm-usage-meter.test-fake.ts:11`).
- **B — an effect:** `export const recordSpawner = Effect.fnUntraced(function* …)` with `yield* Ref.make` and a spread append `[...recorded, x]` (`scripts/__tests__/testing/spawner.test-fake.ts:10,25`), used as `const spawner = yield* recordSpawner()`.
- Repository recorders return `mock`, others `layer` — a stated split (repository vs service), not counted as a break.
- **Newer:** B in `341ef8c23a` (2026-12-11); A in `1cecad3ec6` / `e059c1c526` (12-13/16).
- **Copy risk:** a new fake under `scripts/` is written as an effect; one elsewhere as a function.

### I-8 TSDoc prefix on test-support exports
- **A — tagged:** "A fixture: …", "A util: …", "A Fake …" — **13** (`chat.test-fixture.ts:18`, `packages/testing/uuid.test-util.ts:3`).
- **B — untagged:** **35** (`chat.test-fixture.ts:33` "An untitled chat of `owner` …", `packages/testing/clock.test-fixture.ts:3`).
- Mixed in one file: `chat.test-fixture.ts` has 6 tagged and 8 untagged. `stream.test-util.ts` tags its class "A fixture:" inside a `.test-util` file.
- **Newer:** "A fixture:" first in `1cecad3ec6` (2026-12-13). Counted by a python scan of `/** */` before each `export`.
- **Copy risk:** cosmetic, but each review round can flip it.

### I-9 How a static group's test is grouped
- **A:** `describe('<Group>.<fn>')` per function — 66 / 40 files (`scripts/__tests__/stage/stage-policy.test.ts:7`).
- **B:** one `describe('<Group>')` over cases of several functions — `scripts/__tests__/worktree/worktree-policy.test.ts:16`, `worktree-setup.test.ts`, `worktree-state.test.ts` (3).
- **C:** no `describe` — `application/core/chat/__tests__/domain/run/run-state.test.ts:5` (it.each at top level).
- Same job: tests of a `<Model>Policy` / `<Model>State`. `stage-policy` (A) and `worktree-policy` (B) sit side by side in `scripts/`, both from `341ef8c23a`.

### I-10 Name of a kernel table's e2e test
- **Same job:** a table's constraints on the real database.
- `chat.entity.e2e.ts`, `message.entity.e2e.ts`, `run.entity.e2e.ts` (3) test `kernel/data/chat/chat.table.ts` etc. — no `.entity` source exists there (`git ls-files kernel/data/chat`). `llm-price.table.e2e.ts`, `llm-usage.table.e2e.ts` (2) name the `.table.ts` they test.
- The only e2e files whose name mirrors no source (convention 2). Copy risk: a new table's e2e named `.entity.e2e.ts`.

### I-11 Web tests do not mirror their sources
- `apps/web/__tests__/api.client.test.ts` tests `apps/web/shared/api.client.ts`; `health-panel.test.ts` tests `apps/web/features/health/health-panel.ts`. Flat, while 91 other tests mirror the folder. (`apps/rest-api/__tests__/openapi.test.ts` checks `openapi.json`, no `.ts` source: a different situation.)

### I-12 Test helper: traced `Effect.fn` vs `Effect.fnUntraced`
- 22 helpers `Effect.fnUntraced` (`packages/aws/__tests__/testing/e2e/queue.test-util.ts:10`) vs 2 `Effect.fn('name')` (`packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8`, `runtime/__tests__/testing/e2e/e2e.test-setup.ts:39`). `bucket.test-util.ts` and `queue.test-util.ts` sit in one folder, same commit `341ef8c23a`.

### I-13 Name of the variable holding the service under test
- **A:** `const service = yield* <Service>` — 27 hits / 7 files: chat-store, message-store, run-store, identity-authenticator, llm-price-refresher, llm-price-store, llm-usage-store (`chat-store.service.test.ts:79`).
- **B:** a plural or role noun — `replies`, `aggregates`, `userChats`, `budgets`, `userUsages`, `periods`, `calculator`, `users`… — 12 files (`chat-replier.service.test.ts:140`, `user-store.service.test.ts` uses `users` while the other stores use `service`).
- `const service = yield*` first appears in `196c1ba674` (2026-10-17, bootstrap); the A files are also the ones with `*ServiceOver` helpers (I-2), which suggests names left from before the services' `…Store` rename (inferred, not checked).

### I-14 A shared fixture restated locally
- The usage fixture `user` (`application/supporting/usage/__tests__/testing/llm-usage.test-fixture.ts:7`, id `…000000000010`) is imported by 3 usage tests, and restated as `const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')` in 3 others (`application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts:20`, `user-llm-usage-meter.service.test.ts:32`, `llm-usage-pricing.test.ts:9`). The same uuid is chat's `owner` (`chat.test-fixture.ts:29`); it is spelled out in 11 files (`git grep -c 0192d4e0-7b3a-7c00-8000-000000000010`).
- `const sonnet = { model: 'claude-sonnet-5-5', ...llmPriceDefaults[…] } as const` is copied in 3 unit tests (`llm-price-policy.test.ts:10`, `llm-price-refresher.service.test.ts:22`, `llm-price-store.service.test.ts:18`).
- `runMoves` is defined identically in `chat-aggregator.service.test.ts:44` and `chat-replier.service.test.ts:124`.
- Copy risk: a new usage test restates `user` and `sonnet` once more.

### I-15 Testing `index.ts`: `export *` vs named
- `export * from '#testing/…'` — 7 (`application/core/chat/__tests__/testing/index.ts`, `packages/testing/index.ts`, api, rest-api, workers, usage, kernel/data e2e).
- `export { A, B } from '#testing/…'` — 3 (`packages/aws/__tests__/testing/e2e/index.ts`, `packages/aws/queue/__tests__/testing/index.ts`, `packages/db/__tests__/testing/e2e/index.ts`). The named ones are the `packages/` ones, the oldest (`aaf033494f`, 2026-11-03); `export *` is in the newer application ones.

## 3. Not inconsistencies (checked, two situations)

- `it.live` (14 hits / 7 files) beside `it.effect`: used where a case needs real time (polling a queue, `apps/e2e`, `vite.config`), or asserts a moved `updatedAt` (`chat-store.service.test.ts:103`).
- `afterEach(vi.unstubAllGlobals)` in 2 web tests: the only `afterEach` (4 hooks / 2 files), both undo a `vi.stubGlobal('location')`.
- Repository recorders return `mock`, service fakes `layer`: one is fed into `layerChatTest`'s mocks, the other provided.
- api handler tests use `describe('chats')` and titles opening with `GET /chats …`; queue handlers `describe('<Message>Handler.handle')`. Different transports.

## Unverified
- Import grouping (convention 22) is enforced by Biome/GritQL (`.misc/lint/biome-imports.grit`); my own awk check of group order miscounted multi-line imports, so no number is given for the group order itself.
- "Newer" for application files rests on `git log -S` dates; the move in `e059c1c526` hides per-file history.
