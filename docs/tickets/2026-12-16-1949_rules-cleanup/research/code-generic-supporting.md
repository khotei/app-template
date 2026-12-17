# Code audit: generic-supporting (identity, user, usage)

Source: the code only, 75 tracked files under `application/generic/identity` (7),
`application/generic/user` (10) and `application/supporting/usage` (58), all read. No rule file,
`docs/knowledge/` or `CLAUDE.md` was opened. Every count below names the command that made it;
`A="application/generic/identity application/generic/user application/supporting/usage"`, run in
bash from `/Users/v/lab/app-template`.

History: all 75 files were added in one commit, `e059c1c526 2026-12-16 feat(spend-limits)`.
The `user` and `identity` files were moved there from older paths (`kernel/data/user/*`,
`application/identity/*`, history back to 2026-11-22), so their style predates the commit. All
`usage` files are new in it. So "newer" below means "the style written fresh on 2026-12-16 (usage)",
"older" means "carried over from the moved user/identity code".

## Module shape, side by side

```
identity/                         user/                            usage/
  index.ts                          index.ts                         index.ts
  domain/index.ts                   domain/index.ts                  domain/index.ts
  domain/identity/                  domain/user/                     domain/<8 concept folders>/
    identity.model.ts                 user.model.ts                    <concept>.model.ts (+ -state/-policy/-cost/-pricing)
    user-secret-bytes.ts              user.util.ts (UserId)            <concept>.util.ts (ids, primitives)
  (no data/)                        data/user.entity.ts              data/llm-price.entity.ts, llm-usage.entity.ts
                                    data/user.repository.ts          data/llm-price.repository.ts, llm-usage.repository.ts
  (no adapters/)                    (no adapters/)                   adapters/llm-price-page.client.ts
  services/facade/                  services/facade/                 services/facade/ (5 files + 2 subfolders)
    identity-authenticator.service    user-store.service             services/<concept>/ (3 internal services)
  __tests__/testing/                __tests__/testing/               __tests__/testing/
    identity.test-layer.ts            user.test-layer.ts               index.ts, llm-usage.test-fixture.ts,
                                                                       user-llm-usage-meter.test-fake.ts
  (no __e2e__/)                     __e2e__/data/                    __e2e__/data/
```

- **usage differs from the other two** in its test scaffolding (no `.test-layer.ts`, a builder per
  test file, `Ref` recorders), its data layer (row types from the kernel, `TableFilter`, repository
  parameters left to inference) and in having internal services under `services/<concept>/`.
- **identity differs** in having no data layer: it calls the `user` module's facade (`UserStore`),
  and its tests mock that facade instead of a repository. Its domain helper file
  `user-secret-bytes.ts` does not carry its folder's name.
- **user differs** in building its row schema itself (`UserEntity = createSelectSchema(users)`),
  in using the kernel's `FilterOf<'users'>`, in annotating repository parameters, and in
  hand-written `interface` types for its store's `Where` and credential.

## Conventions (what the code does the same way)

| # | Convention | Exemplar | Follow / break | How counted |
|---|---|---|---|---|
| 1 | Each module has `index.ts` (public services) and `domain/index.ts` (public models, ids, errors); `application/package.json` maps them to `./<module>` and `./<module>/domain`. | `application/generic/user/index.ts:1` | 6 / 0 | `git ls-files $A \| grep -E '(^\|/)index.ts$'` (plus `usage/__tests__/testing/index.ts`, mapped to `./usage/testing`) |
| 2 | A module's `index.ts` re-exports only from `services/facade/`. | `application/supporting/usage/index.ts:1` | 9 / 0 export lines | `git grep -h "from '#" -- '*/index.ts'` on the three `index.ts` |
| 3 | Inside a module, imports use the `#<module>/<path>` alias; never a relative path. | `application/generic/user/services/facade/user-store.service.ts:7` | 188 / 0 | `git grep -n "from '#" -- $A \| wc -l`; `git grep -n "from '\.\.\?/" -- $A \| wc -l` |
| 4 | Another module is imported only through its package export `@app-template/application/<module>[/domain]`, never its `#` alias. | `application/generic/identity/services/facade/identity-authenticator.service.ts:5` | 14 / 0 | `git grep -n "@app-template/application/" -- $A \| grep from`; `git grep -l "from '#user/" -- application/generic/identity application/supporting/usage` (empty) |
| 5 | Imports form three blank-line-separated groups in order: packages, `@app-template/*`, `#*`. | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:1-12` | 75 / 0 files | script `scratchpad/imports.py` over `git ls-files $A` |
| 6 | Effect modules that shadow globals are aliased: `Array as Arr`, `String as Str`, `Number as Num`. | `application/supporting/usage/data/llm-price.repository.ts:1` | 14 files `Arr`, 2 `Str`, 2 `Num` / 0 bare | `git grep -l "Array as Arr" -- $A \| wc -l`; `git grep -n "String as Str\|Number as Num" -- $A` |
| 7 | A service is `class X extends Context.Service<X, { readonly m: (…) => Effect.Effect<A, E> }>()(tag, { make: Effect.gen(…) })`. | `application/generic/user/services/facade/user-store.service.ts:22-52` | 13 with `make` / 0 (2 config value tags have no `make`, 1 meter extends the kernel's `LlmUsageMeter.Class`) | `git grep -n "extends Context.Service<" -- $A` |
| 8 | A service tag is `'@app-template/application/<ring>/<module>/<folder path>/<ClassName>'`. | `application/supporting/usage/services/llm-price/llm-price-store.service.ts:33` | 16 / 0 | `git grep -n "'@app-template/application/" -- $A \| grep -v from` |
| 9 | A service with dependencies has `layerNoDeps = Layer.effect(this, this.make)` and `layer = this.layerNoDeps.pipe(Layer.provide(…))`; a repository or adapter has one `layer = Layer.effect(this, this.make)`; a config value tag has `layerFromConfig`. | `application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:61-62` | 10 pairs + 4 single + 2 config / 0 | `git grep -n "static readonly layer" -- $A` |
| 10 | Every public method is `Effect.fn('<Class>.<method>')`. | `application/generic/user/data/user.repository.ts:25` | 28 / 0 (1 local const named otherwise: `record` for span `UserLlmUsageMeter.billTo`, `user-llm-usage-meter.service.ts:37`) | `git grep -n "Effect.fn('" -- $A \| grep -v __tests__` |
| 11 | Private helpers inside `make` and Effect-returning statics in domain/adapter use `Effect.fnUntraced`. | `application/generic/identity/services/facade/identity-authenticator.service.ts:35` | 5 / 0 (plus 1 test helper) | `git grep -n "Effect.fnUntraced" -- $A` |
| 12 | A service's `make` declares `const m = Effect.fn(…)` per method and returns `{ m, … }`; a repository's `make` returns an object literal with `Effect.fn` inline. | `application/supporting/usage/services/llm-price/llm-price-store.service.ts:37-77`; `application/supporting/usage/data/llm-usage.repository.ts:46-62` | 11 services + 3 repos / 0 | read of every `make` |
| 13 | A one-call chain is written in pipe form `Effect.fn(name)((x) => call, step, step)`; several dependent steps in generator form. | pipe `user-store.service.ts:35-39`; generator `user-store.service.ts:42-48` | 18 pipe + 10 generator / 1 borderline (`llm-price-store.service.ts:57`, arrow around `Effect.forEach` + inner `Effect.gen`) | read of the 28 `Effect.fn` lines |
| 14 | Every repository method ends its pipe with `DbQuery.orDie`. | `application/supporting/usage/data/llm-price.repository.ts:32` | 10 / 0 | `git grep -c "DbQuery.orDie" -- $A` |
| 15 | Verbs by layer: repository `insert/selectOne/selectMany/update/aggregate`; store `create/getOne/getFirst/list/update/aggregate`; `create` calls `insert`, `getOne`/`getFirst` call `selectOne`, `list` calls `selectMany`. | `application/supporting/usage/services/llm-price/llm-price-store.service.ts:43,49,73` | 7 / 0 store-to-repository calls | read of 3 stores |
| 16 | A store writes through `RowCodec.makeInsert/makeUpdate(Model)(input)` → `{ set, row }`, hands `row` to the repository and returns `new Model(set)`; it reads through `RowCodec.decodeOne/decodeMany(Model)`. | `application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:41-44` | 8 / 0 | `git grep -n -o "RowCodec\.[a-zA-Z]*" -- $A` |
| 17 | A store's domain `XWhere` goes through `Where.encode(where)` before the repository. | `application/generic/user/services/facade/user-store.service.ts:36` | 5 / 0 | `git grep -n "Where.encode" -- $A \| grep -v __tests__` |
| 18 | A missing row is `Effect.fromOption(found, () => new XNotFoundError(…))`, a `Data.TaggedError` in the concept's `.model.ts`. | `application/generic/user/services/facade/user-store.service.ts:38` | 2 / 0 | `git grep -n "TaggedError" -- $A \| grep "class "` |
| 19 | An error that reaches HTTP is `Schema.TaggedError<X>()('X', fields, { httpApiStatus })`; every error lives in a `.model.ts` and ends in `Error`. | `application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts:15-23` | 3 HTTP + 2 internal = 5 / 0 | same command |
| 20 | An id is `export const XId = SchemaId.build('XId')` plus `export type XId = typeof XId.Type`, in `<concept>.util.ts`. | `application/generic/user/domain/user/user.util.ts:3-4` | 3 / 0 | `git grep -n "SchemaId.build" -- $A` |
| 21 | A schema constant is paired with a same-name type `export type X = typeof X.Type`. | `application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts:6-9` | 8 / 0 | `git grep -n "^export type \w* = typeof \w*.Type" -- $A` |
| 22 | A stored model is `Model.Class` with `id: Model.UuidV7Insert(XId)` and `createdAt: Model.DateTimeInsertFromDate`; a value is `Schema.Class`. | `application/generic/user/domain/user/user.model.ts:6-9` | 3 Model + 5 Schema / 0 | `git grep -n "extends Model.Class\|extends Schema.Class" -- $A` |
| 23 | Domain is foldered by concept: `domain/<concept>/<concept>.model.ts`. | `application/supporting/usage/domain/llm-usage-period/llm-usage-period.model.ts` | 10 folders, 10 model files / 0 | `git ls-files $A \| grep domain/ \| grep .model.ts` |
| 24 | Domain behaviour is a class of `static readonly` members only, `<Concept><Role>` (`State`, `Policy`, `Cost`, `Pricing`), in `<folder>-<role>.ts`; constructors are named `build`/`buildX`. | `application/supporting/usage/domain/llm-usage-period/llm-usage-period-state.ts:6-32` | 10 static classes (8 domain + `LlmPricePage`, `LlmPriceStatement`); file prefix 7 / 1 | `git grep -n -E "^export class [A-Za-z]+ \{" -- $A` |
| 25 | Exported declarations and interface members carry JSDoc `/** */`; a `//` comment is one sentence stating a why, at the statement. | `application/supporting/usage/services/facade/llm-price-refresher.service.ts:33` | 9 `//` in source / 1 `/* */` block (test) | `git grep -n -P "^\s*// " -- $A \| grep -v -E "__tests__\|__e2e__"`; `git grep -n -P "^\s*/\*\s*$" -- $A` |
| 26 | Each `Effect.orDie` is explained by a doc or comment saying no caller settles it. | `application/supporting/usage/services/facade/llm-price-refresher.service.ts:43-44` | 3 / 0 | `git grep -n "Effect.orDie" -- $A` |
| 27 | A test mirrors its source path under `__tests__/…/<name>.test.ts` or `__e2e__/…/<name>.e2e.ts`; every service, repository, adapter and domain behaviour file has one. | `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts` | 24 mirrored / 0; untested behaviour file: `identity/domain/identity/user-secret-bytes.ts` | shell loop stripping `__tests__`/`__e2e__` |
| 28 | A unit test builds the service from `layerNoDeps`, composes the real inner services, and `Layer.mock`s only the repository, adapter, or another module's facade. | `application/supporting/usage/__tests__/services/llm-usage-period/llm-usage-period-calculator.service.test.ts:14-20` | 12 / 0 | `git grep -n "Layer.mock(" -- $A` |
| 29 | Effect cases are `it.effect(…)` whose body ends `.pipe(Effect.provide(layer))`; pure cases are `it(…)`; tables use `it.effect.each`/`it.each` with a `name` field and `$name` in the title. | `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.test.ts:48-51` | 61 `it.effect`, 11 `it`, 1 `it.live`, 19 tables, 50 `Effect.provide` / 0 `it.layer` | `git grep -n -E "it\.effect(\.each)?\(" -- $A \| wc -l`; `git grep -n -P "^\s+it(\.each)?[(<]" -- $A \| wc -l` |
| 30 | Test ids are UUIDv7 literals `'0192d4e0-7b3a-7c00-8000-…'`; the test clock's now is `epoch` from `@app-template/packages/testing`. | `application/supporting/usage/__tests__/testing/llm-usage.test-fixture.ts:7` | 36 / 0 ids; `epoch` in 10 files | `git grep -h -o -E "'0192d4e0-7b3a-7c00-8000-[0-9a-f]{12}'" -- $A \| wc -l` |

## Inconsistencies (the same job done two ways)

### 1. Where a service test's layer is built
- **A, shared file:** `__tests__/testing/<module>.test-layer.ts` exports `layer<Module>Test(partialMock)`.
  `application/generic/user/__tests__/testing/user.test-layer.ts:9`. Count 2 (user, identity).
- **B, in the test file:** a local `<name>Over(partialMock, …)` with a JSDoc.
  `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts:17`. Count 8 (all usage).
- Same job: both wrap `X.layerNoDeps` over `Layer.mock(Repository, partial)`.
- Newer: B (written fresh in e059c1c526); A existed before it (`application/identity/__tests__/testing/identity.test-layer.ts` at `e059c1c526^`).
- Copy risk: a new usage test gets a `usage.test-layer.ts`, or a new user test gets a local `userStoreOver`.
- Count: `git grep -n -E "^(export )?const [a-zA-Z]+(Over|Test) = " -- $A`.

### 2. Name of the in-file builder
- **A:** `<serviceCamel>Over`: `llmUsagePeriodCalculatorOver` (`llm-usage-period-calculator.service.test.ts:14`). Count 5.
- **B:** `<x>ServiceOver` for a class named `…Store`: `llmPriceServiceOver` (`llm-price-store.service.test.ts:15`), `llmUsageServiceOver` (`llm-usage-store.service.test.ts:17`). Count 2. Odd one: `refreshOver`, named after the method (`llm-price-refresher.service.test.ts:48`).
- Newer: all from the same commit; B carries a stale "Service" name (the stores' classes are `LlmPriceStore`, `LlmUsageStore`).
- Copy risk: `chatStoreServiceOver`-like names that name no class, or a builder named after a method.

### 3. How a test records the calls a mock receives
- **A, `Ref`:** `const wheres = Ref.makeUnsafe<ReadonlyArray<X>>([])` + `Ref.update(wheres, (all) => Arr.append(all, where))`.
  `llm-usage-period-calculator.service.test.ts:42,57`. Count 10 list recorders (all usage).
- **B, mutable array:** `const wheres: Array<X> = []` + `Effect.sync(() => wheres.push(where))`.
  `application/generic/user/__tests__/services/facade/user-store.service.test.ts:23,35`. Count 5 (identity 2, user 2, usage 1).
- The one B in usage sits in the same file as two A cases: `llm-usage-store.service.test.ts:83` (B) vs `:56`, `:148` (A).
- Newer: A in new code; B is the older identity style (`e059c1c526^:application/identity/__tests__/services/identity.service.test.ts:34`).
- Copy risk: either style, depending on which case of the same file the agent opens.
- Count: `git grep -n "Arr.append(all" -- $A | wc -l`; `git grep -n -E "const [a-z]+: Array<" -- $A`.

### 4. `describe` layout of a service test
- **A:** `describe('Service', () => describe('method', …))`. `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:30-31`. Count 9 files.
- **B:** `describe('Service.method')` flat. `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:60`. Count 1.
- Same job: other one-method services (`UserLlmUsageCalculator`, `UserLlmUsageLimiter`) use A. Domain tests use `Class.method` flat (8 files), but those test static functions, a different unit.
- Newer: A (identity's pre-move test had flat titles "authenticate reads…").
- Copy risk: a flat `describe('X.m')` beside nested ones.

### 5. Name of the service under test
- **A:** `const service = yield* X`. `llm-price-store.service.test.ts:46`. 14 uses in 4 files.
- **B:** a role noun, as `make` names its dependencies: `users`, `budgets`, `calculator`, `userUsages`, `periods`, `meter`. `user-store.service.test.ts:25`. 12 uses in 6 files.
- Newer: both in the new commit.
- Copy risk: names flip from file to file; `userUsages` for a limiter names a different thing.
- Count: `git grep -n -E "const [a-zA-Z]+ = yield\* [A-Z][A-Za-z]+\s*$" -- '*/__tests__/*'`.

### 6. Comparing class instances in tests
- **A:** `assertEquals` (Effect `Equal`) for `Model.Class`. `user-store.service.test.ts:30`. 6 of 6 Model comparisons.
- **B:** `assert.deepStrictEqual` for `Schema.Class`. `identity-authenticator.service.test.ts:41`. 8.
- Break: `assertEquals(aggregated, new LlmUsageTotals(totals))` (`llm-usage-store.service.test.ts:100`) compares a `Schema.Class` with A, while `user-llm-usage-calculator.service.test.ts:58` compares the same class, nested, with B.
- Copy risk: the wrong assertion for a class kind, which may pass or fail on `DateTime` fields for reasons the reader cannot see.
- Count: `git grep -n -A2 "assertEquals(" -- $A`; `git grep -n -A3 "assert.deepStrictEqual(" -- $A | grep "new [A-Z]"`.

### 7. Where a table's row schema is defined
- **A, kernel:** the table file exports `XColumns = createSelectSchema(table)`; the module imports it. `LlmPriceColumns`, `LlmUsageColumns`, `CredentialColumns` (+ 3 in chat). Count 6 repo-wide.
- **B, module:** `export const UserEntity = createSelectSchema(users)` in `application/generic/user/data/user.entity.ts:7`. Count 1.
- Same job: the schema of one row as selected.
- Newer: A (usage). B came from `kernel/data/user/user.entity.ts`, history from 2026-11-22.
- Copy risk: a new table gets its schema in the module, or a `UserColumns` is added next to `UserEntity`.
- Count: `git grep -n "createSelectSchema(" -- kernel/data application`.

### 8. The filter type behind an entity's `Where`
- **A:** kernel `FilterOf<'users'>`. `application/generic/user/data/user.entity.ts:15`. Count 1 in area (chat 2).
- **B:** drizzle `TableFilter<typeof table>`. `application/supporting/usage/data/llm-price.entity.ts:9`. Count 3 in area (chat 3).
- Same job in one place: `llm-usage.repository.ts:58` passes a `TableFilter`-based where to relational `db.query.llmUsages.findFirst`, the read `user.repository.ts:34` makes with `FilterOf`. (`llm-usage` also reuses the type for `DbFilter.encode` in `aggregate`, which may be why.)
- Copy risk: `TableFilter` fed to a relational read, or `FilterOf` fed to `DbFilter.encode`.
- Count: `git grep -n -E "FilterOf<\|TableFilter<" -- 'application/**/data/*.entity.ts'`.

### 9. How a repository selects one row
- **A:** relational `db.query.t.findFirst({ where })` + `Option.fromUndefinedOr`. `user.repository.ts:34-35`, `llm-usage.repository.ts:58-59`. Count 2 (chat 2).
- **B:** `db.select().from(t).where(DbFilter.encode(t, where)).limit(1)` + `Arr.head`. `llm-price.repository.ts:46-47`. Count 1 (chat `run` 1).
- `llm-price.entity.ts:8` says "a price nests nothing", hinting B is for flat tables; but `llm_usages` is flat too and uses A.
- Copy risk: either form for a flat table, with no stated reason.

### 10. Typing a repository method's parameters
- **A, annotated:** `(user: UserEntity) => db.insert(users).values(user)`. `user.repository.ts:26`. Count 3.
- **B, inferred from the service shape:** `(usage) => db.insert(llmUsages).values(usage)`. `llm-usage.repository.ts:48`. Count 7 in area (chat 12).
- Newer: B. A is the moved user repository.
- Count: `grep -n -A1 -E "^\s+[a-zA-Z]+: Effect.fn\('" application/**/data/*.repository.ts`.

### 11. A store's `Where` and input types
- **A, hand-written `interface`:** `export interface UserWhere { readonly credentials: UserCredential }`. `user-store.service.ts:11-19`. Count 2.
- **B, derived from the model:** `export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>`. `llm-price-store.service.ts:15`. Count 2 (`LlmPriceWhere`, `LlmUsageWhere`).
- Partly situational: `UserWhere`/`UserCredential` are public (`user/index.ts`), and `credentials` is a relation, not a field of `User`.
- Copy risk: a public `Where` written as `Pick` or a private one as an `interface`.

### 12. Doc comment on a service class
- Facade services: 8 of 9 carry a class JSDoc; `IdentityAuthenticator` has none (`identity-authenticator.service.ts:15`).
- Stores: 1 of 3 (`UserStore` has it at `user-store.service.ts:21`; `LlmPriceStore`, `LlmUsageStore` have none).
- Repositories 0 of 3; adapter 0 of 1.
- Errors: JSDoc 2, `//` 1 (`user.model.ts:11`), none 2.
- Count: the loop checking the line before each `export class … Context.Service`.

### 13. Error `message`
- 4 of 5 errors override `get message()`; `IdentityUnknownError` (`identity.model.ts:13-17`) has no message, no doc, no fields.
- Count: `git grep -n "override get message" -- $A`.

### 14. Span attribute of the user
- **A:** `yield* Effect.annotateCurrentSpan({ userId })` first. `user-llm-usage-calculator.service.ts:26`, `user-llm-usage-limiter.service.ts:28`. Count 2.
- **B:** none. `llm-usage-period-calculator.service.ts:25` (`getCurrent(userId)`), `user-llm-usage-meter.service.ts:37` (`owner.userId`). Count 2.
- Same job: a method keyed by a user. Copy risk: a span that carries the user or not, by chance.

### 15. Domain file names and shared primitives
- Domain helper file is `<folder>-<role>.ts` 7 of 8; `domain/identity/user-secret-bytes.ts` breaks it, and is also the only static class without a class doc and without a test.
- `.util.ts` holds only the id in `user.util.ts` and `llm-price.util.ts`; `llm-usage.util.ts` also holds module-wide `LlmModel`, `llmModels`, `NonNegativeInt`, `Nanousd`, `NanousdFromUsd`, imported by four other concepts' models. Constants sit in a `.model.ts` (`randomBytesPerSecret`, `llmPriceDefaults`) or a `.util.ts` (`llmModels`).
- Copy risk: a new shared primitive in whichever concept's util the agent opened.

### 16. Test fixtures: shared file vs local copy
- Shared: `#testing/usage/llm-usage.test-fixture` exports `user`, `startedAt`, `firstUsage`; 3 tests import it.
- Local copies of the same user `UserId.make('…0010')`: 3 usage tests (`llm-usage-pricing.test.ts:9`, `user-llm-usage-meter.service.test.ts:32`, `llm-usage-store.service.test.ts:20`).
- Also `sonnet` ×3, `price` ×2, one-dollar limit ×4 named `limit` or `oneUsd`.
- Count: `git grep -n "llm-usage.test-fixture" -- $A`; `git grep -n -E "^const sonnet = " -- $A`.

### 17. Same note, two comment forms
- `//` one line: `llm-price-store.service.test.ts:42` ("The id's random bits come from `globalThis.crypto`…").
- `/* */` block: `llm-usage-store.service.test.ts:51-54`, same note. The only non-JSDoc block in the area.

### 18. e2e layer and Option assertions
- Layer name: `UserRepositoryDatabaseTest` (`user.repository.e2e.ts:22`) vs `RepositoryTest` (`llm-price.repository.e2e.ts:10`, `llm-usage.repository.e2e.ts:16`). `provide` vs `provideMerge` is situational (usage cases read the database directly).
- Optional row: `assertSchemaEquals(Schema.Option(UserEntity), x, Option.some(row))` and `assert.deepStrictEqual(x, Option.none())` (user, 2 + 3) vs `assertSchemaEquals(Schema.Array(Columns), Option.toArray(x), [row])` and `assert.isTrue(Option.isNone(x))` (usage, 2 + 1).

## Two situations that rightly differ (not inconsistencies)

- `Data.TaggedError` (not-found, stays inside) vs `Schema.TaggedError` with `httpApiStatus` (reaches HTTP).
- `transaction.run` as an `Effect.fn` step (`UserStore.create`) vs `.pipe(transaction.run)` on an inner block (`LlmPriceRefresher.refresh`, which reads the page before the transaction, `llm-price-refresher.service.ts:33`).
- `UserStore` in `services/facade/` (other modules call it) vs `LlmPriceStore`/`LlmUsageStore` in `services/<concept>/` (internal).
- identity mocks `UserStore`, another module's facade; the rest mock their own repository.
- `UserLlmUsageMeter` has no `make`: it extends the kernel's `LlmUsageMeter.Class`.
- e2e defects: `catchDefect` + `SqlError.reason` where the case names the constraint (user), `Exit.hasDies` where any death is enough (llm-price).
- The two config tags `LlmUsageGlobalBudget` and `UserLlmUsageLimit` are near copies (same `Env` union, same `layerFromConfig`); consistent, though duplicated.
