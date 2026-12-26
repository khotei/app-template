This replaces the Shape written at `L4.14` whole, with the sections `L4.20` changed. The owner took the history of prices into L4 (parts 277 and 278), so rows 7 to 13, Decisions 6 and 8 to 11, the tests and the docs lines on prices are redrawn; the rest stands as he answered it (parts 274 and 276). The step is `usage`: one Shape, built by one `implementer`. "I" is the `shaper`; I ran the code below in my own copy.

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- The two repositories take and answer models.
- The price refresh is a use case.
- **A price has a history:** a changed price is a new row of `llm_prices`, a row is never changed, and a read takes each model's newest.
- The spend checks and the page's parse answer a `Result`.
- One reader, in `packages/config`, serves every setting behind a toggle: usage's two and chat's one.
- Gone: both Stores, both `*.entity.ts`, `services/facade/`, the `.service` suffix, the role `Refresher`, the type `LlmModelPrice`, every update of a price.
- Unchanged: routes, every other table, refusals, limits, `GET /usage`, and what a request is billed at.

#### Already there

- **`domain/`**
  - Only `LlmPrice`'s stored fields change (Decisions 1 and 9).
  - `LlmUsage` is no union: every column is filled for an answered call and for a timeout (part 236). Its file is not touched.
  - `LlmBilledRequest`, `llmPriceDefaults`, `domain/index.ts` and the three `<Model>State` groups stay.
  - Part 134 (the domain's folders) asks no move.
- **`services/`**: the flows of the five services stay. Only their paths, keys, repository calls and `Result` checks change.
- **Outside the module**
  - `kernel/data/llm/` keeps `llm_usages` and the four checks of `llm_prices` with their cases.
  - A usage already stores its own cost (`domain/llm-usage/llm-usage.model.ts:24`), so no past usage is priced again.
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
- It needs no change of the table, and a read stays open.
- Without it, `LlmPriceRepository.insert` takes any string, and a misspelt model is stored where the meter never finds it.
- Library: `Model.FieldExcept` `repos/effect/packages/effect/src/schema/Model.ts:159`, `Model.fieldEvolve` `:150`, its body `VariantSchema.ts:587-598`.

**2. A reach outside `usage`: one reader of a setting behind a toggle.** `ConfigToggle.build(toggle, setting)` in `packages/config` serves usage's two settings and chat's `user-run-limit.ts`. It ends the roadmap item on the three copies. Decided by the owner (part 274: "You could change it here"): the lab skill's rail 5, at most one module a step, is lifted for `ConfigToggle`.

**3. The refresh is a command, so it is a use case.** `command-runs-in-its-use-case` (strict) wins over the role `Refresher`. Cost: the role leaves the closed list (question 3).

**4. The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. What two refreshes at once then do is Decision 11.

**5. First of its kind: an atomicity case at a use case**, in `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. Decided by the owner (part 276, question 1). It matters more now: several inserts must commit as one.

**6. Decided by the owner (part 277): a refresh only inserts.** "with usages prices - I think we could easy solve this issue with just inserty any new/update. And select only latest and group by model? Like take all latest models with prices. wdyt? Do it in l4". A new model and a changed price are each a new row; an unchanged price writes nothing (part 276, answer 2). It lifts two lines of the Intent for this change:
- **"No new table or column: the one change of the schema is the values of the Run's status …"** `llm_prices` changes as Decision 9 says. No table and no column is added.
- **"Preserve existing policies and behavior".** A past price is now kept, where today it is overwritten.

**7. What an operator sees change** in usage's two settings (parts 230, 231). Chat's setting already behaves the new way.

| Environment | Today | After |
|---|---|---|
| toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
| toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
| no variable at all | fails at start | no limit |

I ran both forms over ten environments. The other five give the same value before and after.

**8. `LlmPriceRepository` has no `update`.** Part 274 kept `update(set, where)`; part 277 ends it. With it go `LlmPriceSet`, `LlmPriceUpdateWhere`, the diff's update list and the detail of `update-writes-only-what-it-changes`, which is not edited. The id an update variant carries is chat's question alone (`Later`).

**9. Data model: what `llm_prices` loses and gains.** The one `init` migration is regenerated.

| | Loses | Gains |
|---|---|---|
| Column | `updated_at` | nothing |
| Index | unique `llm_prices_model_index` on `model` | plain `llm_prices_model_created_at_id_index` on `(model, created_at DESC, id DESC)` |

- **`updatedAt` goes.** A row that never changes has nothing for it to say. Options: (a) remove it, drawn; (b) keep it, always equal to `createdAt`. Nothing reads a price's `updatedAt` today: the update returned it and the use case put it back into its answer, and the web's usage screen shows no price.
- **"When did we last see this price?"** had no answer before (part 276 left an unchanged row's time alone), and has none now.
- **`LlmPrice` becomes insert-only, as `LlmUsage` is.** `stored-record-declared-once` (strict) asks each field to say which writes may set it "whether or not anything updates it today", so each price field takes `Model.FieldExcept(['update', 'jsonUpdate'])`. `effect-model-variants` (strict) fixes the form of the id and the time a record has; it asks for no `updatedAt`. `Model.Class` still derives an update variant, which holds the id alone, and no code uses it.
- **Cost on a developer's machine:** `make reset && make app-start`, as after any change of `init`, then `make llm-prices`. Until then a usage is priced by `llmPriceDefaults`.

**10. The newest row is the first by `created_at`, then `id`, both descending.**
- **Options:** (a) both, drawn: it is the project's `EntityOrder.newestFirst` (`kernel/data/data-entity-order.ts`), and `created_at` is the "latest" you named; (b) the UUIDv7 `id` alone: one column fewer in the index, but the order then hangs on how an id is made.
- **Why `distinct on` and not `group by`:** `group by model` can return a model and its latest time, never the rest of that row. Postgres refuses `select * … group by model`.
- **The statement** the pinned Drizzle builds (`selectDistinctOn`, `repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:137`):
  ```sql
  select distinct on ("llm_prices"."model") "id", "model", …, "created_at" from "llm_prices"
  order by "llm_prices"."model", "llm_prices"."created_at" desc, "llm_prices"."id" desc
  ```
- **The index serves both reads.** One model's newest price reads one row through it, with 20 rows stored and with 20,000. Every model's newest price is a scan and a sort at 20 rows, and a walk of the index at 20,000.
- **Cost:** `EntityOrder` is an object for relational queries, so the repository writes the same order once more as two `desc(…)` for the core builder, the only one with `DISTINCT ON`.

**11. Two refreshes at once may store one price twice (question 4, `open`).** Today the unique index refuses the second refresh of a new model, and lets the later of two updates stand.
- **What I ran on Postgres, five runs of each:**

  | Two refreshes at once | Stored | Every read gives |
  |---|---|---|
  | both list the same new price | two equal new rows | one price, the right one; the next refresh stores nothing |
  | each lists another price (the page changed between them) | both rows | one price, whichever row came last, until the next refresh; an update today ends the same way |

  On an empty table (one run) both store everything, so each model has two equal rows.
- **What the rules' text asks.** `concurrent-rule-is-a-guard-in-the-write` (strict) asks "a conditional insert under a unique index" for a rule a rival can break, and adds: "A rule that no single statement can hold … takes no lock: a concurrent overshoot is accepted." `invariant-held-by-the-database` (strict) also excepts "a rule no constraint can express". "Differs from the row before it" is such a rule over the columns you asked for: no unique index over the model, the prices or the time states it, and one over the model and its prices would refuse a price that comes back. So neither rule asks for a guard here. **The text can be read the other way,** as a new column would make the rule expressible; that is why it is a question.
- **Options:** (a) accept the doubled row, drawn; (b) a guard.
- **(b) costs** a column `previous_id` (the row this price replaces), its foreign key, and a unique constraint over `(model, previous_id)` with `NULLS NOT DISTINCT`. The model, the comparison and the insert then carry the previous id, and the constraint needs its own case. The second refresh dies with nothing stored. I ran the constraint in SQL: it refuses a second row after the same price and a second first row. I did not build the code; I guess 40 to 60 lines.

**Counts.** `open`: Decision 11 (question 4). `decided`: Decisions 1 to 8, questions 1 to 3, and the history itself. New for you to read, each with its pick drawn: Decisions 9 and 10 and the three `Assumed` lines marked *new*. For you to strike, as before: the last `Assumed` line.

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
| 7 | `domain/llm-price/llm-price.model.ts` | insert-only, no `updatedAt`; `model` closed at the write; `LlmPriceFields` and `LlmTokenPrices` derived from it, `LlmModelPrice` goes | data model, Decisions 1 and 9; `domain/llm-usage/llm-usage.model.ts:20`; `RunFields` `application/core/chat/domain/run/run.model.ts:128` |
| 8 | `infra/data/llm-price.repository.ts` | speaks models; inserts and reads the newest; its Store, entity, `update` and `setColumns` go | `chat.repository.ts:71-90`; the newest of each model is first of its kind, searched: `selectDistinctOn` |
| 9 | `domain/llm-price/llm-price-changes.ts` | `LlmPricePolicy.diff` → `LlmPriceChanges.diff`, which returns one list | `chat-context-cutter.ts:10,74` |
| 10 | `infra/adapters/llm-price-page.client.ts` | moved; `LlmPricePage.decode` answers a `Result` | `application/core/chat/infra/adapters/chat-assistant.llm.ts` |
| 11 | `use-cases/refresh-llm-price.use-case.ts` | `LlmPriceRefresher` → `RefreshLlmPriceUseCase`; leaves the page client open | `application/core/chat/use-cases/ask-message.use-case.ts:48,58` |
| 12 | `index.ts`; `scripts/llm-price/refresh-llm-price.command.ts` | exports the use case and `LlmPricePageClient`; the script provides the client and prints `stored` | `application/core/chat/index.ts` (exports `ChatAssistant`) |
| 13 | `kernel/data/llm/llm-price.table.ts`; `kernel/data/migrations/<timestamp>_init/` | Decision 9; regenerated by `make migration NAME=init` | data model; `kernel/data/llm/llm-usage.table.ts:71`; the null order `kernel/data/chat/chat.table.ts:39` |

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

**Row 7**
```ts
export class LlmPrice extends Model.Class<LlmPrice>('LlmPrice')({
  cacheReadNanousd: Nanousd.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** The 5-minute cache write, the only one the app asks for. */
  cacheWriteNanousd: Nanousd.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(LlmPriceId),
  inputNanousd: Nanousd.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  model: /* Decision 1 */,
  outputNanousd: Nanousd.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
}) {}

/** What the page lists and an insert takes: the insert variant's fields but those minted there. */
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id'>
>
/** What a token of each kind costs, whatever its model: what a usage is priced by. */
export type LlmTokenPrices = Types.Simplify<Omit<LlmPriceFields, 'model'>>
```
- `LlmTokenPrices` was a schema whose fields the model spread; it is now a type derived from the model.
- The page client, `LlmPriceChanges`, the repository, the fixture and the use case's test import `LlmPriceFields`. It sits in the model's file because a rule group and an adapter share it (`argument-shapes-derive-from-the-model`).

**Your "use models for prices" (part 278):** a price is inserted through the model's insert variant, read by decoding into the model, and every argument type is derived from it. What is still listed by hand, and why:

| Where | What | Why it stays |
|---|---|---|
| `LlmPriceFields`, `LlmPriceChanges` | the two fields an insert mints, `createdAt` and `id`, left out | the library has no name for "the fields the insert mints"; a new price column is taken in without an edit |
| `priceColumns`, row 10 | each price's column on the page | it is the page's layout; a missing price fails the type check |
| `llmPriceDefaults` | the code's prices | data; a missing model or price fails the type check |
| the table | its columns | the table is their home; an insert that lacks one fails the type check |
| the script's `describePrice` | the four prices in a line of text | wording for a person; a new price is **not** caught here |

**Row 8**
```ts
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

/** `EntityOrder.newestFirst` for the core builder, the only one with a `DISTINCT ON`. */
const newestFirst = [desc(llmPrices.createdAt), desc(llmPrices.id)]

readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice>
/** The newest price of the model `where` names. */
readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
/** Each model's newest price, which a refresh compares whole against the pricing page. */
readonly selectNewest: () => Effect.Effect<ReadonlyArray<LlmPrice>>

// getOne:       db.select().from(llmPrices).where(…).orderBy(...newestFirst).limit(1)
// selectNewest: db.selectDistinctOn([llmPrices.model]).from(llmPrices)
//                 .orderBy(llmPrices.model, ...newestFirst)
```
- `selectNewest` takes no where: it is the catalogue's one whole reader, which `repository-question-is-a-where` allows.
- In rows 6 and 8, `DbQuery.orDie` is piped on the step, never wrapped around it.

**Row 9**
```ts
const isSamePrice = Schema.toEquivalence(LlmPrice.mapFields(Struct.omit(['createdAt', 'id'])))

static readonly diff = (
  listed: ReadonlyArray<LlmPriceFields>,
  stored: ReadonlyArray<LlmPrice>,
): ReadonlyArray<LlmPriceFields> =>
  Arr.filter(listed, (price) => !Arr.some(stored, (row) => isSamePrice(price, row)))
```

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
readonly refresh: () => Effect.Effect<ReadonlyArray<LlmPrice>>

const refresh = Effect.fn('RefreshLlmPriceUseCase.refresh')(function* () {
  const listed = yield* page.read()
  const stored = yield* prices.selectNewest()

  return yield* Effect.forEach(LlmPriceChanges.diff(listed, stored), (price) =>
    prices.insert(price),
  ).pipe(transaction.run)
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
// prints: stored claude-sonnet-5-5: input 2010, …     or: unchanged
```

**Row 13**
```ts
index('llm_prices_model_created_at_id_index').on(
  table.model,
  table.createdAt.desc().nullsFirst(),
  table.id.desc().nullsFirst(),
),
```

#### Tests

They mirror the new paths. Both Store test files go, and their cases move to the repositories' e2e.

- **New `packages/config/__tests__/config-toggle.test.ts`** holds the toggle's cases once, over `ConfigProvider.fromUnknown(env)`. The cases are no variable (`env: undefined`), unset, `false` with an unreadable value, `true`, `true` without its setting, and `yes`. With today's union body in `ConfigToggle`, three of the six fail, "no variable is set" among them.
- **Each setting's test** keeps two rows, its two key names and its decode. This includes chat's `user-run-limit.test.ts`.
- **`llm-usage-global-budget-limiter.test.ts` gains a refusal case:** a spend at the budget fails with `LlmUsageGlobalBudgetReachedError`, renewing at the term's end. The user limiter keeps its own. With either check's result dropped, that limiter's case is the one that fails.
- **`user-llm-usage-meter.test.ts`:**
  - The price double is a stub of the case's one price. The two-models case also asserts the recorded where, `[{ model }]`; it fails when the meter asks for a fixed model.
  - The two rows of the first table compare the stored usage whole, its cost included. The timeout's is 240,276,000 nanousd: the request's 92 bytes at 3,000 and its 16,000 `max_tokens` at 15,000.
  - New case: a usage insert that dies makes the billed call die with the same defect. The file's meter double takes an optional `insert` for it.
- **`user-llm-usage-calculator.test.ts`** takes the shared `oneUsd`. The policy test's own constant and the e2e's expected zero totals stay.
- **`llm-usage-period-calculator.test.ts`** is one case, the open period of the user's first usage and the where it reads by. The row "a new period at now when none is open" goes; `llm-usage-period-state.test.ts` proves it.
- **Errors** are compared by `assertSchemaEquals` over `Result.merge`, or by `assert.instanceOf` and the field. **Rows read back** are compared by `assertSchemaEquals`.
- **New `__tests__/testing/llm-price.test-fixture.ts`** holds `sonnet`, `haiku`, `storedSonnet`, `storedHaiku`. `llm-usage.test-fixture.ts` gains `noTotals` and `oneUsd`.
- **`llm-price-page.client.test.ts`** is plain `it`, over `Result.succeed` and `Result.fail(<text>)`.
- **Names:** `describe('refresh')`, `recordLlmPriceInserts`, `describe('LlmPriceChanges.diff')`.
- **Comments:** the four that restated a helper go, and the meter's note is reworded.
- **New `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`**, the atomicity case: two prices, the second refused by Postgres, and neither is stored.
- **The history's cases, each seen red:**

  | File | Case | Red when |
  |---|---|---|
  | the repository's e2e | `getOne` is the model's newest price | the order is turned round, or dropped |
  | the same | `selectNewest` is each model's newest price, one of a model the app no longer calls as stored | the order is turned round, or `distinct on` is dropped |
  | `llm-price-changes.test.ts` | a model whose four prices equal its stored ones is left out; one row for each price that differs | the comparison is dropped, or a price is left out of it |
  | the same | a model with none stored is held, though another model's price equals it | the model is left out of the comparison |
  | `refresh-llm-price.use-case.test.ts` | stores nothing when no listed price differs | an unchanged price is inserted |
  | the use case's e2e | the atomicity case | `transaction.run` is removed |

  The repository's e2e also gains "keeps the model's earlier price beside the new one", red over a table that keeps today's unique index.
- **Cases that go:** the two on `update`, and the table's "refuses a second row of a model through its unique index". The new index refuses nothing, so it takes no case.
- **The order between two rows of one millisecond has no case.** With `id` dropped from the order every case still passed, so a case I wrote for it proved nothing, and I took it out.

#### Docs and instructions

The final text of every line is in `usage-instructions-v5.diff` (12 files, +133 −172). The interim texts of commit 1 are not in it, so they stand here word for word. `application/CLAUDE.md` holds 120 lines through commit 4 and 113 from commit 5.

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
| | 5 | Price ("its model's newest row of `llm_prices` … A new price is a new row"); Facade, final ("In user and identity, …"); Policy; Store, Entity, Service role, Repository |
| `database.md` | 5 | `:52-64`, `:92-101`, `:119`, `:134-138`, `:173-181`, `:191-211`, `:231-248`; an update's examples name chat alone |
| `ai.md` | 4; 5 | `:136-138`; `:136`, `:145-151`: a model's price is its newest row, the earlier ones stay, two refreshes at once may store one twice |
| `tooling.md` | 5 | a row before `:101`, the ring "flow": `application/<type>/<module>/__e2e__/use-cases/`, Postgres under what a use case's statements do together |
| `testing.md` | 5, with question 1 (a) | a row after `:25`, "a use case's statements: what Postgres does with them together: a rollback, e2e"; `:55` gains "at the use case" |
| `roadmap.md` | 1, 3, 4, 5 | each item in the commit that ends or moves it |

- `doc-lint` refuses `architecture.md:331`, `:333` and `:343` as soon as their files move, so their paths cannot wait.
- **Roadmap items that end:** `:700`, `:916`, `:950`, `:980` (commit 3), `:1051`, `:1100`, `:1138`, `:1143`.
- **Also ends:** `:784` (Drizzle's `bulkUpdate` for the prices), as no price is updated.
- **Roadmap items reworded:** `:924`, whose `updated_at` becomes `created_at`; `:876`, which now names `null` beside `compaction`; every stale usage path.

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
- **What a refresh stores**, seam `llm-price-changes.test.ts`
  - Given Sonnet stored at an input price of 2,000 nanousd, when the page lists 2,010, then the listed price is stored as a new row.
  - Given Sonnet stored at the four prices the page lists, then nothing is stored.
  - Given a stored model the page lacks, then it is left alone.
- **The newest price**, seam `llm-price.repository.e2e.ts`
  - Given Sonnet at 2,000 and an hour later at 2,010, when its price is read, then it is 2,010, and both rows are stored.
  - Given also Haiku and a model the app no longer calls, when the newest prices are read, then there is one for each of the three.
- **The refresh commits whole**, seam `refresh-llm-price.use-case.e2e.ts`
  - Given an empty table and a second price past the `integer` column, when Postgres refuses it, then the refresh dies and the first price is not stored.
- **A usage's reads**, seam `llm-usage.repository.e2e.ts`
  - Given Ada's usages of two periods and one of Bob's, when Ada's first period is summed, then only her two count.
  - Given the same rows, when every user's are summed from a time, then Bob's counts too and the earlier one does not.

#### Assumed

- `[N:ai] Assumed:` several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement plus an empty-list branch. Pick (a), by `variation-is-a-value`. Units: the repository's `insert` and the use case.
- `[N:ai] Assumed:` the comparison is **`LlmPriceChanges.diff`**. Options: (a) that; (b) keep it in `LlmPricePolicy`, whose kind holds checks. Pick (a): `verb-marks-the-kind-of-work` names `diff` for what a comparison finds to store. Units: the group, its test, the use case.
- `[N:ai] Assumed:` *new:* **one list, printed as `stored`.** `diff` returns the prices to insert, `refresh` the rows it inserted, and `make llm-prices` prints `stored <model>: …` for each, or `unchanged`. Options: (a) that; (b) two lists, so the command still prints `created` for a new model and `updated` for a changed price. Pick (a): both are now the same write, and "updated" would no longer be true. Units: rows 9, 11 and 12, their tests.
- `[N:ai] Assumed:` *new:* the read of every model's newest price is **`selectNewest`**. Options: (a) that; (b) `selectMany`, which would now hide that it leaves rows out. Pick (a). Units: rows 8 and 11, their tests.
- `[N:ai] Assumed:` *new:* **`getOne` keeps its name** for a model's newest price. Options: (a) keep; (b) `getNewest`. Pick (a): a model has one price at a time, and its not-found stays. Units: row 8, the meter.
- `[N:ai] Assumed:` **`getFirst` becomes `selectOne`** with a required order. Options: (a) `selectOne`; (b) keep the name. Pick (a). Units: the repository and the period calculator. Parts 98 and 107 say "a read of one orders nothing at its root". I read that as the read of one record by its key; `selectOne` here is the first of many usages.
- `[N:ai] Assumed:` **the meter stays a role service.** Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser. Pick (a): no handler receives "record a usage".
- `[N:ai] Assumed:` the toggle's reader is **`ConfigToggle.build`**. Options: (a) that, as `ConfigFields.build` beside it, which also returns `Config`s; (b) `ConfigToggle.whileOn`, which starts with no verb. Pick (a). Units: row 4, its test, the three settings.
- `[N:ai] Assumed:` **one type, `LlmPriceFields`, is what the page lists and what an insert takes.** Options: (a) one type, in the model's file; (b) both stay, `LlmModelPrice` for the page. Pick (a): the two have the same shape. Its cost: a later column the page does not list must be omitted for the page again (option (b) of question 4 adds such a column). Units: rows 7 to 10, the fixture, the use case's test. Strike it if you want both.

#### Questions

**1. Answered: (a) (part 276, "OK").** A test over the real backend may enter at a service or a use case, in every module. The entry clause of `backend-behaviour-proven-on-the-backend` and its new detail are in `usage-instructions-v5.diff` and land in commit 5. A corrected wording may replace mine, on the owner's answer about the tests' levels.

**2. Answered (a) in part 276, then overtaken by part 277.** No price is updated, so no rule needs the detail.

**3. Answered: yes (part 274).** The Intent's No-go on instruction lines is lifted for L4. Each `CLAUDE.md` line changes in the commit that makes it false. The cut in `principles/simplicity.md:65` and `data/models.md:33-34` is allowed and is commit 6 alone.

**4. `[Q:ai]` May two refreshes at once store the same price twice?** Decision 11 has the runs and the cost of a guard.
- **(a) Yes, accept it** (recommended; drawn). The history may then hold two equal rows in a row. Every read still gives one price, and nothing is billed wrongly by it. The command is run by hand, so two at once should be rare.
- **(b) No, guard it:** the column `previous_id` and its constraint; the second refresh fails and stores nothing. It pays off if something later reads the history row by row, or if a schedule runs refreshes beside people.

Do we take (a)?

#### Commits, in order

1. **Move the units that survive:** rows 1, 5 and 10 by path and key alone, their tests, `index.ts`, the interim texts. The Stores, `data/` and the refresher stay until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2, its two callers, the budget limiter's refusal case.
3. **One reader of a toggled setting:** row 4, row 5's bodies, chat's setting, the four tests. No `CLAUDE.md` line.
4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go. **It holds a transitional meter:** the meter reads the new `LlmUsageRepository` and still `LlmPriceStore`, and its test holds two stored prices of its own. Commit 5 rewrites both. The meter's test gains the timeout's cost and the insert that dies, and the period calculator's test loses its repeated row.
5. **The prices, with their history:** rows 7 to 9 and 11 to 13, `decode`'s `Result` of row 10, the regenerated `init`, the atomicity case, the final texts, question 1's rule text. The Store, entity, policy, refresher and update go. The table cannot be a commit of its own: today's code updates `updated_at`.
6. **The cut** of question 3 alone, as the owner allowed.

#### Visible check

```
make review-rules BASE=main
make check            # migration-check in it
git grep -nE "LlmPriceStore|LlmUsageStore|LlmPriceRefresher|LlmPricePolicy|LlmModelPrice|LlmPriceSet|LlmPriceDiff|setColumns|usage/(data|adapters|services/facade)" -- ':!docs/tickets'   # nothing
make reset && make app-start   # the owner's: init changed
make llm-prices      # prints stored for each model; again: unchanged. Reads Anthropic's public page
```
In the copy, with both diffs applied, that `git grep` finds nothing.

#### Added behaviour (`behaviour-only-as-asked`)

No timeout, retry, cap or option is added.
- **The toggle's `false` for an unset key:** without it an unset toggle fails the start. Both forms have it today.
- **No limit where the environment holds no variable:** it comes with that default. Without it such a process fails at start.
- **The closed model at a price's insert:** today's Store has it. Without it a misspelt model is stored unseen.
- **A past price stays stored:** asked (part 277). Nothing reads it yet, and nothing deletes it; the table grows by a row per change.
- **`getOne`'s not-found:** it exists today in the Store. Without it the meter cannot fall back to the code's price.

#### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with `packages/config`, chat's setting, the table and the script | 35 | 567 | 764 |
| The regenerated `init`, moved to its new folder | 2 | 26 | 24 |
| Tests | 30 | 981 | 1,446 |
| Docs and instructions | 12 | 133 | 172 |

`git diff -M50` over the copy. `usage` goes from 1,384 to 1,167 lines of source and from 2,167 to 1,706 of tests. It fits one Shape, so there are no Map rows.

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
- R2's gap in `user-run-limit.test.ts` ends with `ConfigToggle`'s test.

#### What its `shaper` ran

Commits 1 to 4 are the ones of the last pass, unchanged; 5 and 6 were rebuilt for the history.

| Commit | Unit cases | E2e cases, my own Postgres |
|---|---|---|
| 1 | 550 | 30 |
| 2 | 551 | 30 |
| 3 | 548 | 30 |
| 4 | 543 | 29 |
| 5 | 539 | 28 |
| 6 | 539 | 28 |

- **Every case passed.** At each commit the type check exits 0 and lint, format and doc-lint are clean. The e2e is usage's own and the two `llm` tables', over the project's migrations, on a `postgres:18-alpine` container I started and removed.
- **The migration:** `make migration NAME=init` in the copy; `make migration-check` passes at commits 5 and 6.
- **The history:** the red runs under Tests, the races of Decision 11, the statement and plans of Decision 10, and the refused `group by`.
- **From earlier passes, not rerun:** Decision 1's checks of the `model` field, whose declaration is carried over as it was, and, on code this pass does not touch, the toggle's test on today's union body, the ten environments, the dropped `Result`s, the audit's cases seen red, TS2379 for `userId: undefined`.
- **`git apply --check` in the tree at `06e479912f`:** passes for each diff and for both together. I changed nothing in the tree.

#### Unverified

- `make check` whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code.
- `make llm-prices` against the live page and a real stage. The script's new layers and its `stored` line are type-checked, not run.
- Option (b) of question 4 as code; only its constraint was run, in SQL.
- Question 1's rule text, as an instruction to an agent: no replay was run.
