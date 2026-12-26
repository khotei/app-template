# L4's Shape after the fix pass of its second review

The Shape of `usage` as its `shaper` (`opus high`) returned it on 2026-12-24 (183,941 tokens,
34 tool calls for this pass), revised by the twelve findings of
[usage-shape-v2-review.md](usage-shape-v2-review.md) as L4's Notes in `lab.md` decide them.
It replaces [usage-shape-v2.md](usage-shape-v2.md). Its two diffs are kept beside this file
(`usage-shape-v3.diff`, `usage-instructions-v3.diff`); where the report names one by its
path in the session's scratchpad, the file name alone is written here. Kept as returned;
the decisions on it are in `lab.md`, not here.

---

## 1. The Shape of L4 (`usage`), third revision

This replaces v2 whole. The step is `usage`: one Shape, built by one `implementer`. I ran the code below in my own copy (see "What I ran").

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- The two repositories take and answer models.
- The price refresh is a use case.
- The spend checks and the page's parse answer a `Result`.
- One reader, in `packages/config`, serves every setting behind a toggle: usage's two and chat's one.
- Gone: both Stores, both `*.entity.ts`, `services/facade/`, the `.service` suffix, the role `Refresher`, the type `LlmModelPrice`.
- Unchanged: routes, tables, stored rows, refusals, limits, `GET /usage`, and what `make llm-prices` prints.

#### Already there

- **`domain/`**
  - No model's stored fields change. `LlmPrice.model` alone changes how it is declared (Decision 1).
  - `LlmUsage` is no union: every column is filled for an answered call and for a timeout (part 236). Its file is not touched.
  - `LlmBilledRequest`, `llmPriceDefaults`, `domain/index.ts` and the three `<Model>State` groups stay.
  - Part 134 (the domain's folders) asks no move.
- **`services/`**: the flows of the five services stay. Only their paths, keys, repository calls and `Result` checks change.
- **Outside the module**
  - `kernel/data/llm/` and its constraint cases stay.
  - `apps/`, `application/package.json`, every `tsconfig.json` and the rules' `paths:` need no edit.

#### Decisions

**1. Data model: a price's model is closed at the write.**
```ts
model: Schema.String.pipe(
  Model.FieldExcept(['update', 'jsonUpdate']),
  Model.fieldEvolve({ insert: () => LlmModel, jsonCreate: () => LlmModel }),
),
```
- `FieldExcept` keeps the form `effect-model-variants` (strict) asks for, so no rule is departed from. `fieldEvolve` replaces the schema of the two variants it names.
- No table, column or stored row changes, and a read stays open.
- Without it, `LlmPriceRepository.insert` takes any string, and a misspelt model is stored where the meter never finds it.
- Library: `Model.FieldExcept` `repos/effect/packages/effect/src/schema/Model.ts:159`, `Model.fieldEvolve` `:150`, its body `VariantSchema.ts:587-598`.

**2. A reach outside `usage`: one reader of a setting behind a toggle.** `ConfigToggle.build(toggle, setting)` in `packages/config` serves usage's two settings and chat's `user-run-limit.ts`.
- **The rail it bends:** the lab skill's rail 5, "at most one module, with its callers in the apps and any module that cannot change apart from it". Chat's setting and `packages/config` could change apart. Your yes lifts the rail openly, for this step alone.
- It ends the roadmap item on the three copies.
- **You can strike this line.** Struck: usage's two settings copy chat's body, each keeps its own unset-environment case, and the merge waits for L5.

**3. The refresh is a command, so it is a use case.** `command-runs-in-its-use-case` (strict) wins over the role `Refresher`. Cost: the role leaves the closed list (question 3).

**4. The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. Two refreshes raced on Postgres, five runs of each case, by me on v2 and again by the Design reviewer:
- Both changing one stored price: both pass, and the later one's whole listing stands.
- Both on an empty table: one stores everything, the other dies and stores nothing.

**5. First of its kind: an atomicity case at a use case**, in `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. The rule refuses this entry today (question 1, `open`).

**6. An update writes all four token prices, even if one changed**, as today. This departs from the letter of `update-writes-only-what-it-changes` (question 2, `open`).

**7. What an operator sees change** in usage's two settings (parts 230, 231). Chat's setting already behaves the new way.

| Environment | Today | After |
|---|---|---|
| toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
| toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
| no variable at all | fails at start | no limit |

I ran both forms over ten environments. The other five give the same value before and after.

**8. Not taken, for you to read.**

`[D:ai]` **`LlmPriceRepository.update` keeps `update(set, where)`, answering `updatedAt` alone.**
```ts
// kept
update(set: LlmPriceSet, where: LlmPriceUpdateWhere): Effect<Pick<LlmPrice, 'updatedAt'>>
// not taken
update(price: LlmPrice): Effect<LlmPrice>
```
- The other form would shorten the use case: no pick of four prices, no rebuilt model.
- It costs two things. A caller could pass a changed `model` or `createdAt` that is never written, with no error. The answer would need `.returning()` of the row.
- You decided the kept form for updates (parts 99 to 107). Part 115 settled the Run's fuller answer apart, for its variants.
- I recommend keeping it. Keep it?

**Counts.** `open`: Decisions 5 and 6, and question 3. `decided`: Decisions 1, 3 and 4, and the first six `Assumed` lines. For you to strike: Decision 2 and the last `Assumed` line.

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
| 7 | `domain/llm-price/llm-price.model.ts` | `model` closed at the write; `LlmPriceFields` declared here, `LlmModelPrice` goes | data model, Decision 1; `RunFields` `application/core/chat/domain/run/run.model.ts:128` |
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
The user limit's comment reads: "The toggle, and the dollars once it is on, are read as the layer is built, so a Lambda's init reads them at the plan and Alchemy's config hook binds the deployer's into it."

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

**Row 7** is Decision 1's field and the one type of a price to write:
```ts
/** What the page lists and an insert takes: the insert variant's fields but those minted there. */
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>
```
The page client, `LlmPriceChanges`, the repository, the fixture and the use case's test import it. It sits in the model's file because a rule group and an adapter share it (`argument-shapes-derive-from-the-model`).

**Row 8**
```ts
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
- In rows 6 and 8, `DbQuery.orDie` is piped on the step, never wrapped around it.

**Row 9**
```ts
export interface LlmPriceDiff {
  readonly create: ReadonlyArray<LlmPriceFields>
  readonly update: ReadonlyArray<LlmPrice>
}
static readonly diff = (
  listed: ReadonlyArray<LlmPriceFields>,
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
): Result.Result<ReadonlyArray<LlmPriceFields>, string>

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

- **New `packages/config/__tests__/config-toggle.test.ts`** holds the toggle's cases once, over `ConfigProvider.fromUnknown(env)`. The cases are no variable (`env: undefined`), unset, `false` with an unreadable value, `true`, `true` without its setting, and `yes`. With today's union body in `ConfigToggle`, three of the six fail, "no variable is set" among them.
- **Each setting's test** keeps two rows, its two key names and its decode. This includes chat's `user-run-limit.test.ts`.
- **`llm-usage-global-budget-limiter.test.ts` gains a refusal case:** a spend at the budget fails with `LlmUsageGlobalBudgetReachedError`, renewing at the term's end. The user limiter keeps its own. With either check's result dropped, that limiter's case is the one that fails.
- **`user-llm-usage-meter.test.ts`:** the price double is a stub of the case's one price. The two-models case also asserts the recorded where, `[{ model }]`; it fails when the meter asks for a fixed model.
- **`user-llm-usage-calculator.test.ts`** takes the shared `oneUsd`. The policy test's own constant and the e2e's expected zero totals stay.
- **Errors** are compared by `assertSchemaEquals` over `Result.merge`, or by `assert.instanceOf` and the field. **Rows read back** are compared by `assertSchemaEquals`.
- **New `__tests__/testing/llm-price.test-fixture.ts`** holds `sonnet`, `haiku`, `storedSonnet`, `storedHaiku`. `llm-usage.test-fixture.ts` gains `noTotals` and `oneUsd`.
- **`llm-price-page.client.test.ts`** is plain `it`, over `Result.succeed` and `Result.fail(<text>)`.
- **Names:** `describe('refresh')`, `recordLlmPriceWrites`, `describe('LlmPriceChanges.diff')`.
- **Comments:** the four that restated a helper go, and the meter's note is reworded.
- **New `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`**, the atomicity case. With `transaction.run` removed, it fails.

#### Waiting for the owner's answer on the tests' audit

None of these is in the diffs. The audit is `research/test-levels/plan.md`, section 5.

| Audit id | File | Case |
|---|---|---|
| usage-gap-5 | `__tests__/services/user-llm-usage-meter.test.ts` | assert the cost in the existing timeout row. With the bytes and `max_tokens` lost on the way to pricing, every unit case stays green today |
| usage-gap-7 | the same file | a new case: a usage insert that dies makes the billed call die |
| usage-dup-6 | `__tests__/services/llm-usage-period-calculator.test.ts` | drop the row "a new period at now when none is open"; `llm-usage-period-state.test.ts` proves it |

#### Docs and instructions

The final text of every line is in `usage-instructions-v3.diff` (12 files, +135 −165). The interim texts of commit 1 are not in it, so they stand here word for word. `application/CLAUDE.md` holds 120 lines through commit 4 and 113 from commit 5.

**`application/CLAUDE.md`** (line numbers at HEAD)

| Lines | Commit | New text |
|---|---|---|
| `:16-21` | 1, interim | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports); `identity` holds `domain/` and `services/facade/`; `usage` holds chat's layout and, beside it, `data/`, `services/<model>/` (a Store) and `services/facade/` (the price refresh). The services of these folders are `.service`; a file added to `user` or `identity` follows its module's layout, one added to `usage` chat's, and a queue of any module sits in its `infra/queues/`. `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`, and every module's root one imports no workspace and no `@effect/*` package." |
| `:26-28` | 1, interim | "- Inside user's and identity's layout, and usage's `data/`, `domain/` and `data/` import none of the module's other folders; `services/` import `domain/` and `data/`, and usage's price refresh its page client in `infra/adapters/` too." |
| `:75-77` | 1 | "- A per-stage setting sits in its module's `infra/settings/`, its layer `layerFromConfig`, left open by every service layer and provided by the process's composition root." |
| `:16-21` | 5, final | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports); `identity` holds `domain/` and `services/facade/`. Their services are `.service`; a file added to one follows its module's layout, and a queue of any module sits in its `infra/queues/`. …" (the rest as in the interim) |
| `:26-28` | 5, final | "- Inside user's and identity's layout, `domain/` and `data/` import none of its other folders; `services/` import `domain/` and `data/`." |
| `:31` | 5 | "`services/`, `use-cases/` and `controllers/` import no `@effect/*` package, of `@app-template/kernel/llm` only …" (the rest as today) |
| `:54-55` | 5 | "- Service roles after `Controller` and `Repository`, first yes wins: `Limiter`, another module or several use cases or services refuse work past a quota through it, …" (`Refresher` and its clause go) |
| `:63-64` | 5 | "user's Store is the older form of a repository." |
| `:72-74` | 5 | "usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case." |
| `:84` | 5 | "- A repository, and in user a Store, codes rows only through `SchemaRowCodec`" |
| `:102-103` | 5 | "- Chat's and usage's repositories answer the model through `SchemaRowCodec`, with no entity; their where is typed over the model's fields." |
| `:104-108` | 5 | "- In user's `data/`: `<Name>Entity` with its `Where`, and `<Name>Repository`, whose where is Drizzle's filter, its key required by `Keyed` (one member per key). Besides packages, an entity imports only tables and entities, never a model." |
| `:109-113` | 5 | "- The kernel's `Where.encode` turns a where of the model into Drizzle's filter (none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a core-builder statement; orders share the kernel's `EntityOrder`." |

Commits 2, 3 and 4 edit no `CLAUDE.md`. **`kernel/CLAUDE.md:27`** (commit 5): "(and, in user, its entity)".

**`docs/knowledge/`**

| File | Commit | Lines |
|---|---|---|
| `architecture.md` | 1 | `:32`, interim: "`user` and `identity` keep an older cut: `services/facade/`, and in `user` also `data/` and its model's `<Model>Store` over its repository; `usage` keeps of it `data/`, a `<Model>Store` over each repository there, and its price refresh in `services/facade/`"; `:92`; `:246`; `:331` and `:343`, paths alone |
| | 4 | `:232` (usage's insert), `:333`, `:343` (repository's name) |
| | 5 | `:32`, final; `:232` (the use case); `:240`; `:331`, wording: "which dies on a page `LlmPricePage.decode(markdown)` refuses for a cell or a model it cannot read" |
| `glossary.md` | 1 | Facade, interim: "In user and identity, and in usage for its price refresh alone, the `services/facade/` folder, the module's open contract: …" |
| | 4 | Meter, Sum |
| | 5 | Facade, final ("In user and identity, …"); Policy; Store, Entity, Service role, Repository |
| `database.md` | 5 | `:52-64`, `:92-101`, `:119`, `:134-138`, `:173-181`, `:191-211`, `:231-248` |
| `ai.md` | 4; 5 | `:136-138`; `:145-151` |
| `testing.md` | 5, with question 1 (a) | a row after `:25`, "a use case's statements: what Postgres does with them together: a rollback, e2e"; `:55` gains "at the use case" |
| `roadmap.md` | 1, 3, 4, 5 | each item in the commit that ends or moves it |

- `doc-lint` refuses `architecture.md:331`, `:333` and `:343` as soon as their files move, so their paths cannot wait.
- **Roadmap items that end:** `:700`, `:916`, `:950`, `:980` (commit 3), `:1051`, `:1100`, `:1138`, `:1143`.
- **Roadmap items reworded:** `:787`; `:876`, which now names `null` beside `compaction`; every stale usage path.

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

- `[N:ai] Assumed:` several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement plus an empty-list branch. Pick (a), by `variation-is-a-value`. Units: the repository's `insert` and the use case.
- `[N:ai] Assumed:` the comparison is **`LlmPriceChanges.diff`**. Options: (a) that; (b) keep it in `LlmPricePolicy`, whose kind holds checks. Pick (a): `verb-marks-the-kind-of-work` names `diff`. Units: the group, its test, the use case.
- `[N:ai] Assumed:` an update names its price **by `id`**. Options: (a) `id`; (b) `model`, as today, which needs a second key for `makeUpdate`. Pick (a). Units: the repository and the use case.
- `[N:ai] Assumed:` **`getFirst` becomes `selectOne`** with a required order. Options: (a) `selectOne`; (b) keep the name. Pick (a). Units: the repository and the period calculator. Parts 98 and 107 say "a read of one orders nothing at its root". I read that as the read of one record by its key; `selectOne` here is the first of many usages.
- `[N:ai] Assumed:` **the meter stays a role service.** Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser. Pick (a): no handler receives "record a usage".
- `[N:ai] Assumed:` the toggle's reader is **`ConfigToggle.build`**. Options: (a) that, as `ConfigFields.build` beside it, which also returns `Config`s; (b) `ConfigToggle.whileOn`, which starts with no verb. Pick (a). Units: row 4, its test, the three settings.
- `[N:ai] Assumed:` **one type, `LlmPriceFields`, is what the page lists and what an insert takes.** Options: (a) one type, in the model's file; (b) both stay, `LlmModelPrice` for the page. Pick (a): the two have the same shape. Its cost: a later column the page does not list must be omitted for the page again. Units: rows 7 to 10, the fixture, the use case's test. Strike it if you want both.

#### Questions

**1. `[Q:ai]` May a backend test enter at a service or a use case?**

`backend-behaviour-proven-on-the-backend` (strict) asks for the refresh's atomicity case. It lets the case enter only at code that talks to the backend or at the public API, and no public API reaches the refresh. Your words of part 262: "Write unit tests, write integrations test (with real database like) on services, use cases, system tests (current apps/e2e) (is with http, sqs, etc...)." The tests' audit asks the same question as its first; one answer settles both.

- **(a) The wider entry, for every module** (recommended; its text is in the diff):
  ```diff
  -  emulator the project runs for it, entering at code that talks to the backend (the test's own
  -  statements included) or at the public API, never at a unit between them and never over a
  -  double:
  +  emulator the project runs for it, never over a double of it, entering at code that talks to
  +  the backend (the test's own statements included), at the public API, or, for an outcome several
  +  statements make together (writes that commit as one, a read and the write it guards), at the
  +  service or use case that runs them:
  ```
  and in its Applicability:
  > A case that enters at a service or a use case doubles what decides none of its outcome (a language model's API, a queue in a case about a rollback) and runs every other unit real: `OrderService.place over a double of its repository` → `over its real repository, the payment client doubled`.

  **The audit's R-A cannot go in as written**, for three reasons:
  - "every unit beneath it real" contradicts its own new item, which doubles some of them.
  - "entering at the lowest unit that holds the whole outcome" is an order. Today's rollback cases through the api (`apps/e2e/api/chat.e2e.ts:162`) would break it the day it lands.
  - It reads two ways and carries no `wrong → right` example.

  My text permits the entry and orders nothing. Cost: chat's and user's flows may use it too. The audit counts about 8 such cases, for its own lab.
- **(b) A narrow detail, for a flow no public API reaches.** The rule's "never at a unit between them" stays, and its Applicability gains:
  > The atomicity or the race of a flow no public API reaches (a command an operator runs, a job on a schedule) may enter at the unit its process calls, everything beneath it real but the outside systems that are no backend: `RefreshRatesUseCase over a double of its repository` → `over its real repository, the supplier's client doubled`.

  Cost: chat's and user's use cases still take no such test, against your words above. The audit would reword the line again.
- **(c) No rule edit.** The case then enters at the script's command. The command reads its database from the file `.alchemy/app.env` and builds its own client, so it would have to take its settings from outside, with a first `scripts/__e2e__/`. I read this and did not run it. Having no case at all is what the rule refuses.

How (a) and (b) stand against the checks you named:

| Check | Result |
|---|---|
| `rule-reads-whole-alone` | neutral names only (`OrderService`, `RefreshRatesUseCase`), no path and no other rule |
| `rule-is-one-trait` | both speak of where the test enters and what it runs for real, as the rule does |
| `rules-agree-where-they-meet` | the rule on what a unit test doubles leaves a test over a real backend out, in its own Applicability |
| `line-sits-in-its-layer` | a requirement on tests, in the rule that holds it; no `CLAUDE.md` line repeats it |
| `line-read-two-ways-has-an-example` | one `wrong → right` in the line |
| `instruction-file-within-its-limit` | `tests/backend.md` goes from 52 to 57 lines with (a) |
| `line-earns-its-place` | without it the rule refuses the refresh's case; no replay was run |

Do we take (a)?

**2. `[Q:ai]` May an update write all four prices when one changed?**

`update-writes-only-what-it-changes` (strict) says only the changed fields, so that a rival's change survives. Here the rival is another refresh. Two refreshes had read the same row; one listed a new input price, the other a new output price, five runs each:

| The update writes | Stored after both |
|---|---|
| only the changed price | both changes, a price no version of the page ever listed, 5 of 5 |
| all four | one listing whole, 5 of 5 |

This holds per model. Two models can still come from two versions of the page.
- **(a) A detail in the rule's Applicability** (recommended; in the diff):
  > Fields that one outside source alone writes here, and that one read of it gives together, change together: an update that changes one of them writes them all, as a mix of two reads is a state the source never held. With a supplier's list as the only source of both prices: `{ bulkPrice }` → `{ bulkPrice, unitPrice }`, never `{ ...product, bulkPrice }`.

  - "Alone writes here" keeps out a field a user also edits, so an import cannot overwrite his change.
  - **The amount-and-currency case of my first text is dropped.** Those parts mean nothing apart, but a user may edit them, so it is a different reason. Nothing in the code needs it, and a line for it would not earn its place.
- **(b) The code writes only what changed.** `LlmPriceSet` becomes "at least one of the four", and the repository picks after `makeUpdate`. It brings the mix above, and rows 8, 9 and 11 change.

Do we take (a)?

**3. `[Q:ai]` When do the instruction lines change?**

The Intent's No-go says "No edit of a rule or a `CLAUDE.md` line before the code is accepted". `one-change-per-commit` asks a commit to carry its docs. **A yes lifts that No-go for this step alone:**
- Each `CLAUDE.md` line changes in the commit that makes it false (the table above).
- The details of questions 1 and 2 land in commit 5, with the code that needs them, so no commit holds code its rules refuse.

**The cut needs your separate word.** It is commit 6 and nothing else:
- `.claude/rules/principles/simplicity.md:65`: `one-source-per-fact` loses "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy." It blesses the kind of list you turned down in parts 103 and 104.
- `.claude/rules/data/models.md:33-34`: `stored-record-declared-once` loses its example "the columns a write may set". This removes a stale example; the two rules do not contradict each other.

**If your answer is no:** commits 1 to 5 hold the code, the tests and `docs/knowledge/`, whose paths `doc-lint` checks. One commit after you accept the code then holds both `CLAUDE.md` files and the details of questions 1 and 2, with the cut if you allow it. Until then the two `CLAUDE.md` files are false about `usage`, and commit 5's atomicity case and four-price update stand against their rules.

Do we do it so, and do you allow the cut?

#### Commits, in order

1. **Move the units that survive:** rows 1, 5 and 10 by path and key alone, their tests, `index.ts`, the interim texts. The Stores, `data/` and the refresher stay until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2, its two callers, the budget limiter's refusal case.
3. **One reader of a toggled setting:** row 4, row 5's bodies, chat's setting, the four tests. No `CLAUDE.md` line.
4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go. **It holds a transitional meter:** the meter reads the new `LlmUsageRepository` and still `LlmPriceStore`, and its test holds two stored prices of its own. Commit 5 rewrites both.
5. **The prices:** rows 7, 8, 9, 11 and 12, `decode`'s `Result` of row 10, the atomicity case, the final texts, the details of questions 1 and 2. The Store, entity, policy and refresher go.
6. **The cut** of question 3 alone, on your separate word.

#### Visible check

```
make review-rules BASE=main
make check
git grep -nE "LlmPriceStore|LlmUsageStore|LlmPriceRefresher|LlmPricePolicy|LlmModelPrice|setColumns|usage/(data|adapters|services/facade)" -- ':!docs/tickets'   # nothing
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
| Source, with `packages/config`, chat's setting and the script | 34 | 595 | 738 |
| Tests | 28 | 939 | 1,377 |
| Docs and instructions | 12 | 135 | 165 |

`git diff -M50` over the copy. `usage` goes from 1,384 to 1,224 lines of source and from 2,167 to 1,718 of tests. It fits one Shape, so there are no Map rows.

#### Where today's `usage` already departs in a way someone could see

This step ends the first two. The other six go to `Later`, as each fix changes behaviour. "Run" and "read" are the first draft's evidence; I reran only the first two.

- **Ended:** a toggle on without its dollars blames the toggle first. Run.
- **Ended:** an environment with no variable fails the start. Run.
- **A usage can count in no period**, if its row lands after its period ended. `services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts:28-32`. Run.
- **A billed `compaction` or `null` answer leaves no row**, and the meter dies. `domain/llm-usage/llm-usage.model.ts:25-34`. The refusal was run; for `null` a unit test holds the death.
- **A page cell of `$0 / MTok` stores a free model.** `adapters/llm-price-page.client.ts:25`. Run.
- **The page's columns are read by position**, so swapped headers give swapped prices. `adapters/llm-price-page.client.ts:18-23`. Run.
- **A model's first row wins**, even the row over 100,000 tokens. `adapters/llm-price-page.client.ts:105-107`. Run.
- **A price read that fails loses the billed row.** `services/facade/user-llm-usage-meter.service.ts:71-79`. Read, not run.

**Also for `Later`:**
- **`effect-module-for-the-shape` and `ConfigToggle`.** The rule's toggle clause (`.claude/rules/effect/modules.md:35-36`) tells an agent to write `Config.flatMap` with `Boolean.match` inline, while `ConfigToggle` now holds that. Two ends: the rule asks the project's instructions to name the reader, on the owner's word; or it stays found by the search `one-source-per-fact` asks for.
- **Chat's own places:** R15 (rows compared by `deepStrictEqual`) and R19 (the wrapping `DbQuery.orDie`) of the first review.
- R2's gap in `user-run-limit.test.ts` ends with `ConfigToggle`'s test. If Decision 2 is struck, it stays open.

### What I ran

I rebuilt the six commits in order in a clone, starting from the Design reviewer's commits with these fixes in them. After the last rebuild I restored one line wrap in `glossary.md` and reran only format and doc-lint.

| Commit | Unit cases | E2e cases, my own Postgres |
|---|---|---|
| 1 | 550 | 30 |
| 2 | 551 | 30 |
| 3 | 548 | 30 |
| 4 | 543 | 29 |
| 5 | 539 | 29 |
| 6 | 539 | 29 |

- **Every case passed**, and at each commit the type check exits 0 and lint, format and doc-lint are clean. The e2e is usage's own and the two `llm` tables', on a `postgres:18-alpine` container I started and removed, over the project's migrations.
- **Decision 1's field:**
  - A misspelt model at `prices.insert` is refused by the type check (TS2820).
  - `SchemaRowCodec.makeInsert` dies on an unknown model.
  - A read accepts an unknown model.
  - The update variants lack the field.
- **The toggle's test on today's union body:** three of six cases fail, "no variable is set" among them.
- **Atomicity:** without `transaction.run`, the case fails.
- **Not rerun since v2, on code these fixes do not touch:** the two races, the ten environments, the dropped `Result`s, the meter's fixed model, and TS2379 for `userId: undefined`.
- **`git apply --check` in the tree at `2a6a0059d7`:** passes for each diff and for both together. I changed nothing in the tree.

### Unverified

- `make check` whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code.
- `make llm-prices` against the live page and a real stage. The script's new layers are type-checked, not run.
- Question 1's option (c).
- The rule texts, as instructions to an agent: no replay was run.
- The six commits without the `CLAUDE.md` and rule lines, as question 3's "no" would order them.

## 2. The two diffs

- **Code and tests** (62 files): `usage-shape-v3.diff`
- **Instructions, docs and rules** (12 files), final state, with (a) of questions 1 and 2 and the cut in it: `usage-instructions-v3.diff`
- **The copy, one commit each on branch `v3b`** (its seventh commit is the line wrap): `/private/tmp/claude-501/s/081770698815/scratchpad/usage-shape-v3`

A restart can clear this folder, so keep both diffs in `research/l4/`. On another answer to question 1, the hunks of `.claude/rules/tests/backend.md` and `docs/knowledge/testing.md` change.

## 3. The twelve findings of the second review

| Finding | End |
|---|---|
| R1 stale example in `stored-record-declared-once` | in question 3's cut, commit 6 |
| R2 `Model.Field` against `effect-model-variants` | fixed: `FieldExcept` with `fieldEvolve`; it held in every run, so no `Later` line |
| R3 `fromEnv` in `ConfigToggle`'s test | fixed: `fromUnknown(env)`, seen failing first; the old Decision 8 is gone |
| R4 `ConfigToggle` named in `application/CLAUDE.md` | fixed: the clause is cut; one `Later` line |
| R5 final texts in commit 1 | fixed: interim in 1, final in 5 |
| R6 question 1's text | rewritten: three options, (a) recommended with a corrected text |
| R7 question 2's text | rewritten: only that source writes the fields; amount and currency dropped |
| R8 restated fixtures | fixed in the calculator's test; the other two stay |
| D1 the mixed state of `usage` | fixed with R5 |
| D2 two types of one shape | fixed: `LlmPriceFields` alone; an `Assumed` line to strike |
| D3 the user limit's comment | fixed: row 5 |
| D4 the Aggregates line | fixed: `:72-74`, commit 5 |

Beyond the twelve: commit 4's transitional meter is named, Decision 2 names rail 5, and question 3 names the No-go.

## 4. The 28 findings of the first review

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
| D1 model closed at the write | fixed: row 7, now by `FieldExcept` with `fieldEvolve` |
| D2 `userId?: never` | fixed: row 6 |
| D3 budget limiter's refusal case | fixed: its test, seen failing without the check |
| D4 `LlmUsageFields`' home | fixed with R10: row 3 |
| D5 `update` takes the whole price | not taken: Decision 8, for the owner to read |
| D6 one reader of a toggle | fixed: rows 4, 5; Decision 2, which the owner can strike |
| D7 `compaction` and `null` | left on the roadmap; its item now names `null` |
| D8 page client left open | fixed with R9: rows 11, 12 |
| D9 the comparison's result by hand | fixed with R11: `LlmPriceDiff` in rows 9, 11 |

## 5. What this changes for L6

L6's third revision landed while I worked (`2a6a0059d7`), so I stacked its five v3 diffs on mine rather than the v2 pair you named.

- **One hunk no longer applies:** the Aggregates one in `user-identity-commit2-docs-v3.diff`, `application/CLAUDE.md:70-71`.
  - Its new text should read: "user's `User` with its credential, written by `RegisterUserUseCase`; usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case."
  - Its context lines also hold the `ConfigToggle` clause, which is gone.
- **With that one text put in by hand,** the whole stack passes: type check, lint, format and doc-lint clean, 544 unit cases passed. No e2e was run on it.
- **Line numbers in L6's table** drop by one after `:73`: `:81` → `:80`, `:99-100` → `:98-99`, `:101-103` → `:100-102`, `:112` → `:111`. The file goes from 113 lines, not 114, to 106.
- **`user-identity-instructions-v2.diff`**, which you named, fails on the same hunk alone; v3 replaces it.
- **No effect:** the interim texts, since L6 follows all of L4; `LlmModelPrice` going; the edits to `data/models.md`, `data/repositories.md` and `tests/backend.md`.
