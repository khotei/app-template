# The Shape of L4 (`usage`), revised by its review's findings, as its `shaper` returned it

The report of the second `shaper` (`opus high`, 254,454 tokens, about 13 minutes of work after
the session's restart, 70 tool calls) on 2026-12-23: the draft
([usage-shape-draft.md](usage-shape-draft.md)) revised by the decisions on the 28 findings of
its review ([usage-shape-review.md](usage-shape-review.md)), which L4's Notes in `lab.md`
hold. Kept whole and unedited. Its code is kept beside this file: `usage-shape-v2.diff` (the
code and tests) and `usage-instructions-v2.diff` (the `CLAUDE.md` lines, the docs and the three
rule lines, which wait on its question 3). The paths under the scratchpad it names are cleared
by a restart.

---

## 1. The revised Shape

This replaces the draft of 2026-12-23. The step is `usage`: one Shape, built by one `implementer`. The code blocks come from my copy, where everything named under "What I ran" was run.

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- The two repositories take and answer models.
- The price refresh is a use case.
- The spend checks and the page's parse answer a `Result`.
- One reader, in `packages/config`, serves every setting behind a toggle: usage's two and chat's one.
- Gone: both Stores, both `*.entity.ts`, `services/facade/`, the `.service` suffix, the role `Refresher`.
- Unchanged: routes, tables, stored rows, refusals, limits, `GET /usage`, and what `make llm-prices` prints.

#### Already there

These places already hold to the rules, so they stay as they are.

- **`domain/`**
  - No model's stored fields change. `LlmPrice.model` alone changes how it is declared (Decision 1).
  - `LlmUsage` is no union: every column is filled for an answered call and for a timeout (part 236). Its file is not touched.
  - `LlmBilledRequest`, `llmPriceDefaults`, `domain/index.ts` and the three `<Model>State` groups stay.
  - Part 134 (the domain's folders) asks no move.
- **`services/`**: the flows of the five services stay. Only their paths, keys, repository calls and the `Result` checks change.
- **Outside the module**
  - `kernel/data/llm/` and its constraint cases stay.
  - `apps/`, `application/package.json`, every `tsconfig.json` and the rules' `paths:` need no edit. `make review-rules` lists the same data and test rules for the new paths as for the old.

#### Decisions

**1. Data model: a price's model is closed at the write.** `LlmPrice.model` becomes `Model.Field({ insert: LlmModel, json: Schema.String, jsonCreate: LlmModel, select: Schema.String })`.
- No table, column or stored row changes, and a read stays open.
- Without it, `LlmPriceRepository.insert` takes any string. A misspelt model would be stored and never found by the meter.
- `effect-model-variants` names `Model.FieldExcept` for a field only an insert writes. That applies one schema to all its variants, so it cannot hold a closed write beside an open read.

**2. A reach outside `usage`: one reader of a setting behind a toggle.** `ConfigToggle.build(toggle, setting)` in `packages/config` serves usage's two settings and chat's `user-run-limit.ts`.
- It ends the roadmap item on the three copies.
- **You can strike this line.** Struck: usage's two settings copy chat's body, each keeps its own unset-environment case, and the merge waits for L5.

**3. The refresh is a command, so it is a use case.** `command-runs-in-its-use-case` (strict) wins over the role `Refresher`. Cost: the role leaves the closed list (question 3).

**4. The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. I raced two refreshes on Postgres, five runs of each case:
- Both changing one stored price: both pass, and the later one's whole listing stands.
- Both on an empty table: one stores everything, the other dies and stores nothing.

**5. First of its kind: an atomicity case at a use case**, in `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. The rule refuses this entry today (question 1, `open`).

**6. An update writes all four token prices, even if one changed**, as today. This departs from the letter of `update-writes-only-what-it-changes` (question 2, `open`).

**7. What an operator sees change** in usage's two settings (parts 230, 231). I ran today's and the new user limit side by side over ten environments. Chat's setting already behaves the new way.

| Environment | Today | After |
|---|---|---|
| toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
| toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
| no variable at all | fails at start | no limit |

The other five environments give the same value before and after.

**8. Form clause bent in one test.** `effect-test-is-an-effect` asks for `ConfigProvider.fromUnknown`. `ConfigToggle`'s own test uses `ConfigProvider.fromEnv`, because `fromUnknown({})` gave no limit before the change too, so its case could not fail first (`behaviour-lands-with-its-failing-test`, strict).

**9. Not taken, for you to read.**

`[D:ai]` **`LlmPriceRepository.update` keeps `update(set, where)`, answering `updatedAt` alone.**
- The other form takes the whole next `LlmPrice` and answers it as stored:
  ```ts
  // kept
  update(set: LlmPriceSet, where: LlmPriceUpdateWhere): Effect<Pick<LlmPrice, 'updatedAt'>>
  // not taken
  update(price: LlmPrice): Effect<LlmPrice>
  ```
- It would shorten the use case: no pick of four prices, no rebuilt model.
- It costs two things. A caller could pass a changed `model` or `createdAt` that is never written, with no error. The answer would need `.returning()` of the row.
- You decided the kept form for updates (parts 99 to 107). Part 115 settled the Run's fuller answer apart, for its variants.
- I recommend keeping it. Keep it?

**Counts.** `open`: Decisions 5 and 6 and the rule cut in question 3. `decided`: Decisions 3 and 4 and the first five `Assumed` lines. The last two `Assumed` lines are new and no review has tagged them.

#### Rows

Paths are under `application/supporting/usage/` unless they start elsewhere.

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `services/{user-llm-usage-calculator,user-llm-usage-limiter,llm-usage-global-budget-limiter,llm-usage-period-calculator,user-llm-usage-meter}.ts` | moved; keys `…/usage/services/<Class>`; read the repositories | `application/core/chat/services/run-limiter.ts:18` |
| 2 | `domain/llm-usage-totals/llm-usage-totals-policy.ts`, `domain/llm-usage/llm-usage-cost.ts` | both checks return a `Result`; inline `Pick`s lose `Types.Simplify` | `application/core/chat/domain/run-limit/run-limit-policy.ts:10` |
| 3 | `domain/llm-usage/llm-usage-pricing.ts` | declares `LlmUsageFields`, which its `build` returns | `application/core/chat/domain/chat-context/chat-context-cutter.ts:10` |
| 4 | `packages/config/config-toggle.ts`, exported by `packages/config/index.ts` | new group `ConfigToggle` | `packages/config/config-fields.ts:42` |
| 5 | `infra/settings/{user-llm-usage-limit,llm-usage-global-budget}.ts`; `application/core/chat/infra/settings/user-run-limit.ts` | moved (usage's two); read through row 4 | `user-run-limit.ts:16` |
| 6 | `infra/data/llm-usage.repository.ts` | speaks models; its Store and entity go | `application/core/chat/infra/data/chat.repository.ts:34` |
| 7 | `domain/llm-price/llm-price.model.ts` | `model` closed at the write | data model, Decision 1 |
| 8 | `infra/data/llm-price.repository.ts` | speaks models; its Store, entity and `setColumns` go | `chat.repository.ts:71-90`; `LlmPriceSet` as `ChatSet` at `:26` |
| 9 | `domain/llm-price/llm-price-changes.ts` | `LlmPricePolicy.diff` → `LlmPriceChanges.diff`, its result named `LlmPriceDiff` | `chat-context-cutter.ts:10,74` |
| 10 | `infra/adapters/llm-price-page.client.ts` | moved; `LlmPricePage.decode` answers a `Result` | `application/core/chat/infra/adapters/chat-assistant.llm.ts` |
| 11 | `use-cases/refresh-llm-price.use-case.ts` | `LlmPriceRefresher` → `RefreshLlmPriceUseCase`; leaves the page client open | `application/core/chat/use-cases/ask-message.use-case.ts:48,58` |
| 12 | `index.ts`; `scripts/llm-price/refresh-llm-price.command.ts` | exports the use case and `LlmPricePageClient`; the script provides the client | `application/core/chat/index.ts` (exports `ChatAssistant`) |

**Row 2**
```ts
static readonly ensureBelow = (
  totals: Pick<LlmUsageTotals, 'costNanousd'>,
  { limit, period }: {
    readonly limit: LlmUsageLimit
    readonly period: Pick<LlmUsagePeriod, 'endsAt'>
  },
): Result.Result<void, LlmUsageLimitReachedError> =>
  totals.costNanousd >= limit
    ? Result.fail(new LlmUsageLimitReachedError({ renewsAt: period.endsAt }))
    : Result.void
// ensureBelowBudget: the same form over { budget, term } and LlmUsageGlobalBudgetReachedError
```
The limiters call `yield* Effect.fromResult(…)`. A dropped `Result` passes lint, where a dropped `Effect` was refused, so each limiter needs a refusal case (Tests). Library: `Result.void` `repos/effect/packages/effect/src/Result.ts:347`, `Effect.fromResult` `Effect.ts:1964`.

**Row 3**
```ts
export type LlmUsageFields = Types.Simplify<
  Omit<(typeof LlmUsage)['insert']['~type.make.in'], 'createdAt' | 'id'>
>
```

**Row 4**
```ts
const Toggle = Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))

export class ConfigToggle {
  static readonly build = <A>(
    toggle: string,
    setting: Config.Config<A>,
  ): Config.Config<Option.Option<A>> =>
    Config.schema(Toggle, toggle).pipe(
      Config.flatMap((isOn) =>
        Bool.match(isOn, {
          onFalse: () => Config.succeed(Option.none<A>()),
          onTrue: () => Config.map(setting, (value) => Option.some(value)),
        }),
      ),
    )
}
```
Library: `Config.flatMap` `Config.ts:269`, `Boolean.match` `Boolean.ts:93`.

**Row 5**
```ts
static readonly layerFromConfig = Layer.effect(
  this,
  ConfigToggle.build(
    'USER_SPEND_LIMIT_ENABLED',
    Config.schema(LlmUsageLimitFromUsd, 'USER_SPEND_LIMIT_USD'),
  ),
)
// budget: 'GLOBAL_BUDGET_PER_DAY_ENABLED', LlmUsageLimitFromUsd, 'GLOBAL_BUDGET_PER_DAY_USD'
// chat:   'USER_ACTIVE_RUNS_LIMIT_ENABLED', RunLimit, 'USER_ACTIVE_RUNS_LIMIT'
```
The user limit's comment keeps its fact about a Lambda's init and Alchemy's config hook.

**Row 6**
```ts
export type LlmUsageWhere = Types.Simplify<
  Pick<LlmUsage, 'userId'> & {
    readonly createdAt?: WhereRange<LlmUsage['createdAt']>
    readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
  }
>
export type LlmUsagesWhere =
  | LlmUsageWhere
  | {
      readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'>
      readonly userId?: never
    }

readonly insert: (fields: LlmUsageFields) => Effect.Effect<LlmUsage>
readonly sum: (where: LlmUsagesWhere) => Effect.Effect<LlmUsageTotals>
readonly selectOne: (
  where: LlmUsageWhere,
  options: SelectOptionsOf<'llmUsages'>,
) => Effect.Effect<Option.Option<LlmUsage>>
```
- `userId?: never` refuses `{ createdAt, userId: undefined }`, on which Drizzle throws at run time.
- `LlmUsagePeriodCalculator` passes `{ orderBy: EntityOrder.inCreationOrder }`.

**Row 7** is Decision 1's line. `Model.Field` is exported at `repos/effect/packages/effect/src/schema/Model.ts:143`.

**Row 8**
```ts
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>
export type LlmPriceSet = Types.Simplify<Pick<LlmPrice, keyof LlmTokenPrices>>
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>
export type LlmPriceUpdateWhere = Types.Simplify<Pick<LlmPrice, 'id'>>

readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice>
readonly update: (
  set: LlmPriceSet,
  where: LlmPriceUpdateWhere,
) => Effect.Effect<Pick<LlmPrice, 'updatedAt'>>
readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
readonly selectMany: () => Effect.Effect<ReadonlyArray<LlmPrice>>
```
- `selectMany` takes no where: it is the catalogue's one whole reader, which `repository-question-is-a-where` allows.
- `update` sets `Struct.omit(made.row, ['id'])`.
- In rows 6 and 8, `DbQuery.orDie` is piped on the step (`.pipe(DbQuery.orDie)`), never wrapped around it.

**Row 9**
```ts
export interface LlmPriceDiff {
  readonly create: ReadonlyArray<LlmModelPrice>
  readonly update: ReadonlyArray<LlmPrice>
}
static readonly diff = (
  listed: ReadonlyArray<LlmModelPrice>,
  stored: ReadonlyArray<LlmPrice>,
): LlmPriceDiff
// update: Arr.filterMap(known, ({ next, row }) =>
//   isSameTokenPrices(next, row) ? Result.failVoid : Result.succeed(next))
```
Library: `Arr.partition` `Array.ts:4033`, `Arr.filterMap` `Array.ts:3941`, `Result.failVoid` `Result.ts:378`.

**Row 10**
```ts
static readonly decode = (
  markdown: string,
): Result.Result<ReadonlyArray<LlmModelPrice>, string>

const read = Effect.fn('LlmPricePageClient.read')(
  () => client.get(pricingPageUrl),
  Effect.flatMap((response) => response.text),
  Effect.flatMap((markdown) => Effect.fromResult(LlmPricePage.decode(markdown))),
  Effect.orDie,
)
```
The defect texts stay word for word. "Dies naming what it cannot read" moves from `decode`'s doc to `read`'s. Library: `Result.all` `Result.ts:1429`, `Result.fromOption` `:453`.

**Row 11**
```ts
readonly refresh: () => Effect.Effect<{
  readonly created: ReadonlyArray<LlmPrice>
  readonly updated: ReadonlyArray<LlmPrice>
}>

const storePrices = Effect.fnUntraced(function* ({ create, update }: LlmPriceDiff) {
  const created = yield* Effect.forEach(create, (price) => prices.insert(price))
  const updated = yield* Effect.forEach(update, (price) =>
    prices
      .update(Struct.pick(price, Struct.keys(LlmTokenPrices.fields)), { id: price.id })
      .pipe(Effect.map(({ updatedAt }) => new LlmPrice({ ...price, updatedAt }))),
  )
  return { created, updated }
}, transaction.run)

const refresh = Effect.fn('RefreshLlmPriceUseCase.refresh')(function* () {
  const listed = yield* page.read()
  const stored = yield* prices.selectMany()
  return yield* storePrices(LlmPriceChanges.diff(listed, stored))
})

static readonly layer = this.layerNoDeps.pipe(
  Layer.provide([LlmPriceRepository.layer, DbTransaction.layer]),
)
```

**Row 12**, the script:
```ts
RefreshLlmPriceUseCase.layer.pipe(
  Layer.provide([DatabaseClient.layer, LlmPricePageClient.layer]),
  Layer.provide(FetchHttpClient.layer),
  // the two lines after it stay as today
)
```

#### Tests

They mirror the new paths. Both Store test files go, and their cases move to the repositories' e2e.

- **New `packages/config/__tests__/config-toggle.test.ts`** holds the toggle's cases once, over `ConfigProvider.fromEnv`: no variable, unset, `false` with an unreadable value, `true`, `true` without its setting, `yes`. With today's union body put into `ConfigToggle`, three of its cases fail, the empty environment among them.
- **Each setting's test** keeps two rows, its two key names and its decode. This includes chat's `user-run-limit.test.ts`.
- **`llm-usage-global-budget-limiter.test.ts` gains a refusal case:** a spend at the budget fails with `LlmUsageGlobalBudgetReachedError`, renewing at the term's end. The user limiter keeps its own. With either check's result dropped, that limiter's case is the one that fails.
- **`user-llm-usage-meter.test.ts`:** the price double is a stub of the case's one price. The two-models case also asserts the recorded where, `[{ model }]`; it fails when the meter asks for a fixed model.
- **Errors** are compared by `assertSchemaEquals` over `Result.merge`, or by `assert.instanceOf` and the field. **Rows read back** are compared by `assertSchemaEquals`.
- **New `__tests__/testing/llm-price.test-fixture.ts`** holds `sonnet`, `haiku`, `storedSonnet`, `storedHaiku`. `llm-usage.test-fixture.ts` gains `noTotals` and `oneUsd`.
- **`llm-price-page.client.test.ts`** is plain `it`, over `Result.succeed` and `Result.fail(<text>)`.
- **Names:** `describe('refresh')`, `recordLlmPriceWrites`, `describe('LlmPriceChanges.diff')`.
- **Comments:** the four that restated a helper go, and the meter's note is reworded.
- **New `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`**, the atomicity case. With `transaction.run` removed, it fails.

#### Docs and instructions

Every line below, and every `docs/knowledge/` line, is written out as an applying diff: `/private/tmp/claude-501/s/081770698815/scratchpad/usage-instructions-v2.diff` (10 files, +124 −158). `application/CLAUDE.md` goes from 120 lines to 114. `doc-lint` over the copy reports nothing but paths into `docs/tickets/`, which the copy does not hold.

**`application/CLAUDE.md`**

| Lines | Commit | New text |
|---|---|---|
| `:16-21` | 1 | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports); `identity` holds `domain/` and `services/facade/`. Their services are `.service`; a file added to one follows its module's layout, and a queue of any module sits in its `infra/queues/`. `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`, and every module's root one imports no workspace and no `@effect/*` package." |
| `:26-28` | 1 | "- Inside user's and identity's layout, `domain/` and `data/` import none of its other folders; `services/` import `domain/` and `data/`." |
| `:31` | 5 | "`services/`, `use-cases/` and `controllers/` import no `@effect/*` package, of `@app-template/kernel/llm` only …" (the rest as today) |
| `:54-55` | 5 | "- Service roles after `Controller` and `Repository`, first yes wins: `Limiter`, another module or several use cases or services refuse work past a quota through it, …" (`Refresher` and its clause go) |
| `:63-64` | 5 | "user's Store is the older form of a repository." |
| `:75-77` | 1, 3 | "- A per-stage setting sits in its module's `infra/settings/`, its layer `layerFromConfig`, left open by every service layer and provided by the process's composition root" and, from commit 3, "; one behind a toggle is read through `ConfigToggle` (`packages/config`)." |
| `:84` | 5 | "- A repository, and in user a Store, codes rows only through `SchemaRowCodec`" |
| `:102-103` | 5 | "- Chat's and usage's repositories answer the model through `SchemaRowCodec`, with no entity; their where is typed over the model's fields." |
| `:104-108` | 5 | "- In user's `data/`: `<Name>Entity` with its `Where`, and `<Name>Repository`, whose where is Drizzle's filter, its key required by `Keyed` (one member per key). Besides packages, an entity imports only tables and entities, never a model." |
| `:109-113` | 5 | "- The kernel's `Where.encode` turns a where of the model into Drizzle's filter (none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a core-builder statement; orders share the kernel's `EntityOrder`." |

`:7`, `:22` and `:67-69` need no change.

**`kernel/CLAUDE.md:27`** (commit 5): "(and, in user, its entity)".

**Where this differs from what L6 expects of L4:**
- user's `Set` and `<Name>Statement` are already gone, as `user` has neither.
- The `Where.encode` bullet now stands alone and is true for every module, so L6 cuts only the bullet before it.
- `:31` names no module.
- Line numbers after `:16` shift, as the file is six lines shorter.

**`docs/knowledge/`**

| File | Commit | Lines |
|---|---|---|
| `architecture.md` | 1 | `:32`, `:92`, `:246`, `:331`, `:343` (path) |
| | 4 | `:232` (usage's insert), `:333`, `:343` (repository's name) |
| | 5 | `:232` (the use case), `:240` |
| `database.md` | 5 | `:52-64`, `:92-101`, `:119`, `:134-138`, `:173-181`, `:191-211`, `:231-248` |
| `ai.md` | 4, 5 | `:136-138`; `:145-151` |
| `glossary.md` | 1 | Facade |
| | 2, 5 | Policy: commit 2 leaves "usage's also has a `diff`", commit 5 drops it |
| | 4 | Meter, Sum |
| | 5 | Store, Entity, Service role, Repository |
| `roadmap.md` | with the commit that ends or moves each | below |

- `doc-lint` refuses `architecture.md:331`, `:333` and `:343` as soon as their files move, so those three cannot wait for a later commit.
- **Roadmap items that end:** `:700` (`setColumns`), `:916`, `:950`, `:980` (three copies), `:1051`, `:1100` (page client's layer), `:1138`, `:1143`.
- **Roadmap items reworded:** `:787`; `:876`, which now names `null` beside `compaction`; and every stale usage path.

#### Examples

- **The spend check**, seam `llm-usage-totals-policy.test.ts`
  - Given a limit of $1, when the spend is 999,999,999 nanousd, then the check passes.
  - Given the same limit, when the spend is exactly $1, then it fails with `LlmUsageLimitReachedError`, renewing at the period's end.
- **The global budget refuses**, seam `llm-usage-global-budget-limiter.test.ts`
  - Given a budget of $1 and a spend of $1, when an ask is checked, then it fails with `LlmUsageGlobalBudgetReachedError`, renewing at the next UTC midnight.
- **A setting behind a toggle**, seam `config-toggle.test.ts`
  - Given an environment with no variable, when the setting is read, then it is none.
  - Given the toggle `true` and no value, then the error's one path is the setting's key.
  - Given the toggle `false` and the value `abc`, then it is none.
- **What a refresh changes**, seam `llm-price-changes.test.ts`
  - Given Haiku stored at an older output price and no Sonnet, when both are listed, then Sonnet is created and Haiku updated.
  - Given a stored model the page lacks, then it is left alone.
- **The refresh commits whole**, seam `refresh-llm-price.use-case.e2e.ts`
  - Given an empty table and a second price past the `integer` column, when Postgres refuses it, then the refresh dies and the first price is not stored.
- **A usage's reads**, seam `llm-usage.repository.e2e.ts`
  - Given Ada's usages of two periods and one of Bob's, when Ada's first period is summed, then only her two count.
  - Given the same rows, when every user's are summed from a time, then Bob's counts too and the earlier one does not.

#### Assumed

**Decided** (a rule or an earlier word already picks)
- `[N:ai] Assumed:` several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement plus an empty-list branch. Pick (a), by `variation-is-a-value`. Units: the repository's `insert` and the use case.
- `[N:ai] Assumed:` the comparison is **`LlmPriceChanges.diff`**. Options: (a) that; (b) keep it in `LlmPricePolicy`, whose kind holds checks. Pick (a): `verb-marks-the-kind-of-work` names `diff`. Units: the group, its test, the use case.
- `[N:ai] Assumed:` an update names its price **by `id`**. Options: (a) `id`; (b) `model`, as today, which needs a second key for `makeUpdate`. Pick (a). Units: the repository and the use case.
- `[N:ai] Assumed:` **`getFirst` becomes `selectOne`** with a required order. Options: (a) `selectOne`; (b) keep the name. Pick (a). Units: the repository and the period calculator. Parts 98 and 107 say "a read of one orders nothing at its root". I read that as the read of one record by its key. `selectOne` here is the first of many usages, so its order is required.
- `[N:ai] Assumed:` **the meter stays a role service.** Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser. Pick (a): no handler receives "record a usage".

**New in this revision, not yet reviewed**
- `[N:ai] Assumed:` the toggle's reader is **`ConfigToggle.build`**. Options: (a) that, as `ConfigFields.build` beside it, which also returns `Config`s; (b) `ConfigToggle.whileOn`, which starts with no verb. Pick (a). Units: row 4, its test, the three settings.
- `[N:ai] Assumed:` **`LlmPriceFields` and `LlmModelPrice` both stay**, though they now have the same shape. Options: (a) both; (b) one type. Pick (a): one is what an insert takes, derived from the variant, and the other is what the page lists. Units: the repository and the model's file.

#### Questions

**1. `[Q:ai]` Where may the refresh's atomicity case enter?** (R1)

`backend-behaviour-proven-on-the-backend` (strict) asks for the case, but lets it enter only at code that talks to the backend or at the public API. No public API reaches the refresh.
- **(a) A detail in the rule's Applicability** (recommended):
  > A flow no public API reaches (a command an operator runs, a job on a schedule) enters at the unit its process calls, everything beneath it real but the outside systems that are no backend.

  Cost: one more entry the rule allows.
- **(b) The case enters at the script's command.** `fetch` could be stubbed from outside: `FetchHttpClient.Fetch` is a `Context.Reference` (`repos/effect/packages/effect/src/http/FetchHttpClient.ts:36`). But the command reads its database from the file `.alchemy/app.env` and builds its own client. The case would need the command to take its settings from outside, and a first `scripts/__e2e__/`. I read this and did not run it.
- **(c) No case.** The rule refuses this.

I recommend (a). Your newest words ask for such tests "(with real database like) on services, use cases" (part 262). The audit of tests by level, running now, may reword this rule again. If no: (b) is built in commit 5 and the script's command changes with it. Do we take (a)?

**2. `[Q:ai]` May an update write all four prices when one changed?** (R6)

`update-writes-only-what-it-changes` (strict) says only the changed fields, so that a rival's change survives. Here the rival is another refresh. I raced two refreshes that had read the same row, one listing a new input price and the other a new output price, five runs each:

| The update writes | Stored after both |
|---|---|
| only the changed price | both changes, a price no version of the page ever listed, 5 of 5 |
| all four | one listing whole, 5 of 5 |

This holds per model. Two models can still come from two versions of the page.
- **(a) A detail in the rule's Applicability** (recommended):
  > Fields that state one value taken from one source (a price's amount and its currency, the lines of one address), any of them wrong beside another's older one, are one field here: an update that changes one writes them all, and no field outside them.

  Its last words keep it from excusing a whole-record write.
- **(b) The code writes only what changed.** `LlmPriceSet` becomes "at least one of the four", and `LlmPrice`'s update variant makes the four optional or the repository picks after `makeUpdate`. It brings the mix above.

If no: rows 8, 9 and 11 change as (b) says. Do we take (a)?

**3. `[Q:ai]` When do the instruction lines change?** (R3)

The Intent's No-go says "No edit of a rule or a `CLAUDE.md` line before the code is accepted". `one-change-per-commit` asks a commit to carry its docs. I recommend:
- **The fact lines change in the commit that makes them false.** These are the ten rows of the `application/CLAUDE.md` table, `Refresher` leaving the list among them, and `kernel/CLAUDE.md:27`.
- **The rule edits land in the step's last commit, each only on your yes:**
  - the detail of question 1, in `.claude/rules/tests/backend.md`;
  - the detail of question 2, in `.claude/rules/data/repositories.md`;
  - in `.claude/rules/principles/simplicity.md`, `one-source-per-fact` loses "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy." It blesses the kind of list you turned down in parts 103 and 104. The lab already lists this cut for L4.

If no: all of them wait for a commit after you accept the code, and the two `CLAUDE.md` files are false in between. Do we do it so? Strike any line you do not want.

#### Commits, in order

1. **Move the units that survive:** rows 1, 5 and 10 by path and key alone, their tests, `index.ts`. The Stores, `data/` and the refresher stay until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2, its two callers, the budget limiter's refusal case.
3. **One reader of a toggled setting:** row 4, row 5's bodies, chat's setting, the four tests.
4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go.
5. **The prices:** rows 7, 8, 9, 11 and 12, `decode`'s `Result` of row 10, the atomicity case; the Store, entity, policy and refresher go.
6. **The rules:** question 3's rule lines, each on your yes.

#### Visible check

```
make review-rules BASE=main
make check
git grep -nE "LlmPriceStore|LlmUsageStore|LlmPriceRefresher|LlmPricePolicy|setColumns|usage/(data|adapters|services/facade)" -- ':!docs/tickets'   # nothing
make llm-prices      # on a started stage: prints created, updated or unchanged; reads Anthropic's public page
```
In the copy, with both diffs applied, that `git grep` finds nothing.

#### Added behaviour (`behaviour-only-as-asked`)

No timeout, retry, cap or option is added.
- **The toggle's `false` for an unset key:** without it an unset toggle fails the start. Both forms have it today.
- **No limit where the environment holds no variable:** it comes with that default. Without it such a process fails at start.
- **The closed model at a price's insert:** today's Store has it. Without it a misspelt model is stored unseen.
- **`getOne`'s not-found:** it exists today in the Store. Without it the meter cannot fall back to the code's price.

#### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with `packages/config`, chat's setting and the script | 34 | 596 | 733 |
| Tests | 28 | 937 | 1,374 |
| Docs and instructions | 10 | 124 | 158 |

The first two rows are `git diff -M50` over the copy. `usage` goes from 1,384 to 1,230 lines of source and from 2,167 to 1,719 of tests. The draft's figure of 1,743 for today's source was wrong. It fits one Shape, so there are no Map rows.

#### Where today's `usage` already departs in a way someone could see

This step ends the first two. The other six go to `Later`, as each fix changes behaviour. "Run" and "read" below are the first draft's evidence; I reran only the first two.

- **Ended:** a toggle on without its dollars blames the toggle first. Run.
- **Ended:** an environment with no variable fails the start. Run.
- **A usage can count in no period**, if its row lands after its period ended. `services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts:28-32`. Run.
- **A billed `compaction` or `null` answer leaves no row**, and the meter dies. `domain/llm-usage/llm-usage.model.ts:25-34`. The refusal was run; for `null` a unit test holds the death.
- **A page cell of `$0 / MTok` stores a free model.** `adapters/llm-price-page.client.ts:25`. Run.
- **The page's columns are read by position**, so swapped headers give swapped prices. `adapters/llm-price-page.client.ts:18-23`. Run.
- **A model's first row wins**, even the row over 100,000 tokens. `adapters/llm-price-page.client.ts:105-107`. Run.
- **A price read that fails loses the billed row.** `services/facade/user-llm-usage-meter.service.ts:71-79`. Read, not run.

**Also for `Later`, chat's own places:**
- R15 (rows compared by `deepStrictEqual`) and R19 (the wrapping `DbQuery.orDie`) stay open.
- R2's gap in `user-run-limit.test.ts` ends with `ConfigToggle`'s test. If you strike Decision 2, it stays open.

### What I ran

All of it ran in the copy.
- **Type check** over every workspace: exit 0.
- **`bun lint`** over `application`, `packages` and `scripts`: no problems in 244 files. **`bun fmt --check`:** clean.
- **Unit tests:** 86 files, 539 passed.
- **E2e of usage and the two `llm` tables:** 5 files, 29 passed, on a `postgres:18-alpine` container I started and removed. The setup was my own, over the project's migrations, not the emulator.
- **Refused by the type check:** a misspelt model at a price's insert (TS2820), and `userId: undefined` in a sum's where (TS2379).
- **Both diffs** pass `git apply --check` on `f0ec6f42c6`. I changed nothing in the tree.

### Unverified

- `make check` whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code.
- That each of the six commits is green alone: I checked only the end state.
- `make llm-prices` against the live page and a real stage. The script's new layers are type-checked, not run.
- Question 1's option (b).
- The rule texts, as instructions to an agent: no replay was run.
- No reviewer has read this revision.

## 2. The code

- **Copy:** `/private/tmp/claude-501/s/081770698815/scratchpad/usage-shape-v2`
- **Instructions, docs and rules diff**, kept apart because it waits on question 3: `/private/tmp/claude-501/s/081770698815/scratchpad/usage-instructions-v2.diff`
- **Code diff:** `/private/tmp/claude-501/s/081770698815/scratchpad/usage-shape-v2.diff` (62 files)

A restart can clear this folder, so keep both diffs in `research/l4/`.

## 3. The 28 findings

| Finding | End |
|---|---|
| R1 atomicity case's entry | to the owner, question 1 |
| R2 unset environment has no failing case | fixed: `config-toggle.test.ts`; chat's gap ends too |
| R3 instruction lines before acceptance | to the owner, question 3 |
| R4 errors compared by `deepStrictEqual` | fixed: policy test, price repository e2e |
| R5 a double that interprets a query | fixed: meter test, with the recorded where |
| R6 all four prices written | to the owner, question 2 |
| R7 exact instruction lines | fixed: "Docs and instructions" and its diff |
| R8 `diff`, not `build` | fixed: row 9 |
| R9 use case closes the page client | fixed: rows 11, 12 |
| R10 `LlmUsageFields`' home | fixed: row 3 |
| R11 `LlmPriceSet`, the comparison's named result | fixed: rows 8, 9 |
| R12 `Arr.filterMap` | fixed: row 9 |
| R13 bare `Pick` | fixed: row 2 |
| R14 `decode` as a `Result` | fixed: row 10 and its test |
| R15 rows read back | fixed: both repositories' e2e; chat's places to `Later` |
| R16 one price fixture | fixed: `llm-price.test-fixture.ts` |
| R17 stale test comments | fixed: five test files |
| R18 `describe('refresh')`, the recorder's name | fixed: use case's test and e2e |
| R19 `DbQuery.orDie` piped | fixed: rows 6, 8; chat's seven places to `Later` |
| D1 model closed at the write | fixed: row 7, Decision 1 |
| D2 `userId?: never` | fixed: row 6 |
| D3 budget limiter's refusal case | fixed: its test, seen failing without the check |
| D4 `LlmUsageFields`' home | fixed with R10: row 3 |
| D5 `update` takes the whole price | not taken: Decision 9, for the owner to read |
| D6 one reader of a toggle | fixed: rows 4, 5; Decision 2, which the owner can strike |
| D7 `compaction` and `null` | left on the roadmap; its item now names `null` |
| D8 page client left open | fixed with R9: rows 11, 12 |
| D9 the comparison's result by hand | fixed with R11: `LlmPriceDiff` in rows 9, 11 |
