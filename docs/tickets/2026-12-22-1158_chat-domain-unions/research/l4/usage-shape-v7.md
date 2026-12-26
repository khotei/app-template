### Shape

This is the seventh revision. It replaces the sixth whole, by the review of the sixth ([usage-shape-v6-review.md](usage-shape-v6-review.md)). The step is `usage`: one Shape, built by one `implementer`. "I" is the `shaper`; I ran the code below in my own copy, on `5a2ee25dd7`. Integration test, system test and e2e are used as `docs/knowledge/testing.md` defines them.

**What is new to read since the sixth:** the `Decisions:` and `Assumed:` lines marked *new* or *changed* and question 4. Everything unmarked reads as in the sixth.

Two forms of the price history are built. The main diff holds (a), two equal rows allowed; a diff over it holds (b), a `version` column that refuses the second. **Question 4 asks you to pick; I recommend (b).**

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- The two repositories take and answer models.
- The price refresh is a use case.
- **A price has a history:** a changed price is a new row of `llm_prices`, a row is never changed, and a read takes each model's newest.
- A refresh lists the stored prices before it reads the page (Decision 14).
- One function in `packages/db`, `DbOrder.encode`, writes the kernel's order into a core-builder query (Decision 12).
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
  - The clause that lets a test over the real backend enter at a use case is in the tree since `L4.38`.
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

**4. The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. What two refreshes at once then do is Decision 11; which of the two reads comes first is Decision 14.

**5. First of its kind: an atomicity case at a use case**, in `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. Decided by the owner (part 276, question 1); the rule's text landed in `L4.38`. It matters more now: several inserts must commit as one.

**6. Decided by the owner (part 277): a refresh only inserts.** "with usages prices - I think we could easy solve this issue with just inserty any new/update. And select only latest and group by model? Like take all latest models with prices. wdyt? Do it in l4". A new model and a changed price are each a new row; an unchanged price writes nothing (part 276, answer 2). It lifts two lines of the Intent for this change:
- **"No new table or column: the one change of the schema is the values of the Run's status …"** `llm_prices` changes as Decision 9 says. No table is added. (a) adds no column; (b) of question 4 adds one, `version`.
- **"Preserve existing policies and behavior".** A past price is now kept, where today it is overwritten.

**7. What an operator sees change** in usage's two settings (parts 230, 231). Chat's setting already behaves the new way.

| Environment | Today | After |
|---|---|---|
| toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
| toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
| no variable at all | fails at start | no limit |

I ran both forms over ten environments. The other five give the same value before and after.

**8. `LlmPriceRepository` has no `update`.** Part 274 kept `update(set, where)`; part 277 ends it. With it go `LlmPriceSet`, `LlmPriceUpdateWhere`, the diff's update list and the detail of `update-writes-only-what-it-changes`, which is not edited. The id an update variant carries is chat's question alone (`Later`).

**9. *Changed: (b)'s check and `desc`.* Data model: what `llm_prices` loses and gains.** The one `init` migration is regenerated.

| | Loses | Gains, (a) | Gains, (b) |
|---|---|---|---|
| Column | `updated_at` | nothing | `version integer not null` |
| Check | nothing | nothing | `llm_prices_version_check`, `version >= 1` |
| Index | unique `llm_prices_model_index` on `model` | plain `llm_prices_model_created_at_id_index` on `(model, created_at DESC, id DESC)` | unique `llm_prices_model_version_index` on `(model, version DESC)` |

- **`updatedAt` goes, though it is the column you named.** You wrote in part 276: "Maybe even make insert and take latest by updatedAt, so we have history of prices". Once a row never changes, its `updatedAt` always equals its `createdAt`. So the read sorts by `created_at`, and `updated_at` has nothing left to say. Options: (a) remove it, drawn; (b) keep it as an equal copy. Nothing reads a price's `updatedAt` today.
- **"When did we last see this price?"** had no answer before (part 276 left an unchanged row's time alone), and has none now.
- **The plain index follows the habit of the other tables, not a measured need.** The review measured one model's price at about 220 rows: 0.023 ms with the index, 0.042 ms without. The gap shows at about 20,000 rows: 0.025 against 2.19 ms.
- **`desc` on (b)'s unique index** is not needed for uniqueness. It serves the read of every model's price, at a size this table will not reach (the review, at 20,000 rows: 2.6 against 12.2 ms), and follows the form rule on descending indexes.
- **`LlmPrice` becomes insert-only, as `LlmUsage` is.** `stored-record-declared-once` (strict) asks each field to say which writes may set it "whether or not anything updates it today", so each price field takes `Model.FieldExcept(['update', 'jsonUpdate'])`. `Model.Class` still derives an update variant, which holds the id alone, and no code uses it.
- **Cost on a developer's machine:** `make reset && make app-start`, as after any change of `init`, then `make llm-prices`. Until then a usage is priced by `llmPriceDefaults`.

**10. *Changed: what the clock fault needs.* Under (a), the newest row is the first by `created_at`, then `id`, both descending.** Part 277 says "select only latest" and names no column; Decision 9 says why it is not `updatedAt`.
- **Options:** (a) both, drawn: the project's `EntityOrder.newestFirst` (`kernel/data/data-entity-order.ts:3`); (b) the UUIDv7 `id` alone: one column fewer in the index, but the order then hangs on how an id is made.
- **What this order costs.** `created_at` and the UUIDv7 both come from the application's clock. If a model's newest row was written by a clock ahead of the present one, new prices sort behind it. I ran it through the real use case: Sonnet stored at 2,000 by a clock one hour ahead, then three refreshes at 2,010.

  | | (a), by time | (b), by `version` |
  |---|---|---|
  | Rows each refresh stored | 1, 1, 1 | 1, 0, 0 |
  | Rows in the table | 2000, 2010, 2010, 2010 | 2000, 2010 |
  | `getOne` after each | 2000, 2000, 2000 | 2010, 2010, 2010 |

  Under (a) usages are billed at the old price until the clock passes that row, and each refresh reports `stored` though the price read does not move. The fault needs clocks that differ by more than the time since the model's last stored price. Today's update in place cannot do this.
- **Why `distinct on` and not `group by`:** `group by model` can return a model and its latest time, never the rest of that row. Postgres refuses `select * … group by model`.
- **The statement** the pinned Drizzle builds (`selectDistinctOn`, `repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:137`):
  ```sql
  select distinct on ("llm_prices"."model") "id", "model", …, "created_at" from "llm_prices"
  order by "llm_prices"."model", "llm_prices"."created_at" desc, "llm_prices"."id" desc
  ```

**11. *Changed: the runs, and what the operator sees.* Two refreshes at once: may they store one price twice? (question 4, `open`)** Today the unique index refuses the second refresh of a new model, and lets the later of two updates stand.
- **What I ran** through the real use case on Postgres, five runs of each, with the reads in Decision 14's order. In the first row both start together and list Sonnet's new price and Haiku, a new model. In the others Sonnet is stored at 2000, and a rival's whole refresh runs while ours reads its page:

  | Ours and the rival's | (a) | (b) |
  |---|---|---|
  | started together, the same prices | both store: Sonnet 2000, 2010, 2010, Haiku twice; every read is right; the next refresh stores nothing | one stores both prices, the other dies and stores nothing; the next refresh stores nothing |
  | our page 2000, the rival's 2010 | ours stores nothing; 2010 is read | the same |
  | our page 2010, the rival's 2020 | both rows stay, and ours, the older page, is read: 2010, until the next refresh | ours dies; 2020 is read |
  | both pages 2010 | 2010 is stored twice; it is read | ours dies; 2010 is read |

- **What the rules ask.** `concurrent-rule-is-a-guard-in-the-write` (strict) asks for "a conditional insert under a unique index". `invariant-held-by-the-database` (strict) asks for a constraint against two writers at once. A guard, (b), meets both texts. Accepting the doubled row, (a), stands on your word.
- **"A single writer needs no guard" does not apply:** the refresh is a command, and two people, or a person and a schedule, can run it at once.
- **If you take (a),** commit 5's message names both rules and the cost, as `two-rules-pull-apart` asks of an owner's instruction: two equal rows in a row, and the clock fault of Decision 10. That fault then also becomes a `Later` line.

**What (b) changes: `usage-shape-v7-option-b.diff`, applied over both main diffs.**
- **Table and migration:** Decision 9's last column. The unique index serves both reads, so the plain index goes. The `check` and the model hold one bound, 1, as `invariant-held-by-the-database` asks for a value's sign and forbids a check that refuses what the model accepts.
- **The model** gains `version`, insert-only. What the page lists and what an insert takes become two types:
  ```ts
  version: Schema.Natural.check(Schema.isGreaterThanOrEqualTo(1)).pipe(
    Model.FieldExcept(['update', 'jsonUpdate']),
  ),
  /** What an insert takes: the insert variant's fields but those minted there. */
  export type LlmPriceFields = …                                     // now with `version`
  /** What the pricing page lists for a model. */
  export type LlmListedPrice = Types.Simplify<Omit<LlmPriceFields, 'version'>>
  ```
- **`LlmPriceChanges.diff`** takes the listed prices and returns what to insert, each with its version: 1 for a model with none stored, else the stored one plus one.
- **The reads** sort by `version` descending, and `selectNewest` is named `selectLatest`; every text says "latest version". `EntityOrder` is not used, so `DbOrder` and its test go: Decision 12 falls away.
- **The losing refresh dies whole,** its other models' prices rolled back too. The operator then sees a stack trace headed by the failed query, with `llm_prices_model_version_index` named two causes down, and exit code 1; nothing says to run it again, but a rerun settles it. (The review ran this; I did not.) It is not wholly new: today two refreshes of one new model already end with one refused. The roadmap's item on a scheduled refresh says that a lost race exits 1. That the refresh dies is a choice of mine:
  1. a defect, drawn: a Run's insert ends a lost race the same way today (`application/core/chat/infra/data/run.repository.ts:77`);
  2. a typed error the command prints as a sentence: friendlier, but added behaviour nobody asked for;
  3. a retry of the whole refresh: also added behaviour, and it hides the race.
- **Cases:**

  | Case | Red when |
  |---|---|
  | the table refuses a version below 1 | the check is gone |
  | the table refuses a second row of a model's version | the index is not unique |
  | the repository's `insert` dies on a version the model already has, storing none | the refusal is swallowed (`.onConflictDoNothing()`) |
  | two refreshes at once store one row of a changed price | the index is not unique |
  | both reads take the latest version, stored by a clock behind the first's | the reads sort by `created_at` |

  (a)'s case for two prices of one instant goes: `version` decides there, and the two cases of the last row prove it.
- **Size,** against `5a2ee25dd7`:

  | | (a) | (b) |
  |---|---|---|
  | Source | 37 files, +585 −764 | 35 files, +593 −763 |
  | Tests | 31 files, +1,087 −1,446 | 30 files, +1,108 −1,434 |

  The diff between them touches 23 files: source +64 −55, tests +120 −87, docs +27 −25, the migration +33 −19. `make migration-check` passes.

**The guards not taken:**

| Form | What the review's runs, or mine, showed |
|---|---|
| `previous_id`, unique with `(model, previous_id)` | it refuses the second row, but needs a foreign key and a rule for `NULL`, and keeps the plain index and the clock fault |
| an advisory lock | one row stored, but the list must move into the transaction, against Decision 4, and the rule says "Never a lock" |
| a serializable transaction | one row stored; the rival dies with a serialization failure, even on an empty table; needs a variant of `DbTransaction.run` |
| one statement, `insert … where not exists` | does not close the race: 2000, 2010, 2010 stored |

**12. *Changed: a third form.* A second reach outside `usage`: the order is derived, not copied. For you to strike.** The two reads use Drizzle's core builder, the only one with `DISTINCT ON`, and `EntityOrder` is written for its relational queries. Only under (a) of question 4.
- **(a) Derive it, drawn:** `DbOrder.encode(table, order)` in `packages/db`, beside `DbFilter.encode`, over the pinned Drizzle's `relationsOrderToSQL` (`repos/drizzle/drizzle-orm/src/relations.ts:2486`). Units: `packages/db/db-order.ts`, its export and its test; the repository; two docs lines and one of `application/CLAUDE.md`.
- **(b) Derive it inside the price repository,** with no unit in `packages/db`. Units: the repository alone. Its cost: Drizzle's renderer is called in a repository, and it answers `SQLChunk[] | undefined`, so the repository must also answer for `undefined`. The one-line form the fifth revision's review quoted does not type-check. A second such read would then ask for the shared unit.
- **(c) Keep a copy** in the repository: `[desc(llmPrices.createdAt), desc(llmPrices.id)]`. Units: the repository alone. Its cost: a change of `EntityOrder.newestFirst` moves chat's "newest" and leaves the prices behind, with no compile error. It is the weakest of the three, as `one-source-per-fact` (strict) asks for a derivation where one is reachable.
- Today this read is the only user of `DbOrder`: every other order goes to a relational query, which takes `EntityOrder` as it is.
- The lab skill's rail 5 keeps a step to one module, so this needs your word, as `ConfigToggle` did. **L8** edits a comment in `packages/db/db-filter.ts` and `db-transaction.ts` (both of its drafts), and none of the files this touches.

**13. A rule that now reads two ways (`open`, for your yes).** `selectNewest` has no where. `repository-question-is-a-where` (strict) allows that for "the one reader that compares the catalogue whole", but it describes a catalogue of "one row per currency or per product offered". Ours will hold several rows a model. The code stays either way.
- **(a) A detail in the rule, recommended:** `usage-rule-repositories-v6.diff`, three lines in `.claude/rules/data/repositories.md`, applied only on your yes:
  > a catalogue that keeps its history (a row per change of a product's price, never updated) is, for that one reader, its current row per product, which the statement picks: `every row read, each product's newest kept in code` → `each product's newest row read`;
- **(b) No edit,** and a `Later` line that names the rule and `selectNewest`.
- Under `version` nothing here changes: the reader and the rule's words are the same.

**14. *New.* A refresh lists the stored prices before it reads the page. For you to strike.** Both reads stay outside the transaction, so Decision 4 stands.
- **Why.** In the sixth revision the page was read first. A refresh that held an older page than a rival's then stored the old price again after the rival, and nobody died. I ran both orders through the real use case, five runs of each, Sonnet stored at 2000 and a rival's refresh running while ours reads its page:

  | Our page, the rival's | Page first, (a) | Page first, (b) | List first, (a) | List first, (b) |
  |---|---|---|---|---|
  | 2000, 2010 | 2000 stored again, 2000 read | the same | nothing stored, 2010 read | the same |
  | 2010, 2020 | 2010 read | 2010 read | 2010 read | ours dies, 2020 read |
  | 2010, 2010 | nothing stored | nothing stored | 2010 stored twice | ours dies |

  By reading, not by a run, today's refresher has the same window.
- **List first, drawn** in both diffs. It ends the first row under both forms. The second row, an older page that itself differs from the stored price, is closed only with the `version` guard.
- **Page first,** the other option, as in the sixth revision.
- **What listing first costs.** The window between the list and the insert now holds the page's fetch, as the third row shows. Under the guard, of two overlapping refreshes of one change, one dies more often; without it, a doubled row appears more often. The runs show each outcome; how often it happens is reasoned, not measured.
- **Units:** the use case, its doc comment, one unit case, one sentence of `ai.md`. The case is deterministic: the double of the page replaces the stored price as it is read. It is red with the two reads turned round.

**Counts.** `open`: Decision 11 (question 4) and Decision 13. For you to strike: Decisions 12 and 14 and the last `Assumed` line. New or changed since the sixth revision: Decisions 9, 10, 11, 12 and 14, and the `Assumed` lines on `selectNewest` and on the one type. `decided`: Decisions 1 to 8, questions 1 to 3, and the history itself.

#### Rows

Paths are under `application/supporting/usage/` unless they start elsewhere. The rows draw (a) of question 4; what (b) changes is under Decision 11.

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
| 11 | `use-cases/refresh-llm-price.use-case.ts` | `LlmPriceRefresher` → `RefreshLlmPriceUseCase`; leaves the page client open; lists the stored prices before it reads the page (Decision 14) | `application/core/chat/use-cases/ask-message.use-case.ts:48,58` |
| 12 | `index.ts`; `scripts/llm-price/refresh-llm-price.command.ts` | exports the use case and `LlmPricePageClient`; the script provides the client and prints `stored` | `application/core/chat/index.ts` (exports `ChatAssistant`) |
| 13 | `kernel/data/llm/llm-price.table.ts`; `kernel/data/migrations/<timestamp>_init/` | Decision 9; regenerated by `make migration NAME=init` | data model; `kernel/data/llm/llm-usage.table.ts:71`; the null order `kernel/data/chat/chat.table.ts:39` |
| 14 | `packages/db/db-order.ts`, exported by `packages/db/index.ts` | new group `DbOrder` (Decision 12) | `packages/db/db-filter.ts` |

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

/** A model's first row in this order is its price. */
const newestFirst = DbOrder.encode(llmPrices, EntityOrder.newestFirst)

readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice>
/** The newest price of the model `where` names. */
readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
/** Each model's newest price, which a refresh compares whole against the pricing page. */
readonly selectNewest: () => Effect.Effect<ReadonlyArray<LlmPrice>>

// getOne:       db.select().from(llmPrices).where(…).orderBy(...newestFirst).limit(1)
// selectNewest: db.selectDistinctOn([llmPrices.model]).from(llmPrices)
//                 .orderBy(llmPrices.model, ...newestFirst)
```
- `selectNewest` takes no where: it is the catalogue's one whole reader, which `repository-question-is-a-where` allows; Decision 13 has the doubt.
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
  const stored = yield* prices.selectNewest()
  const listed = yield* page.read()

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

**Row 14**
```ts
export class DbOrder {
  static readonly encode = <TTable extends Table>(
    table: TTable,
    order: DBQueryConfigOrderByObject<TTable['_']['columns']>,
  ): ReadonlyArray<SQL> =>
    UndefinedOr.match(relationsOrderToSQL(table, order), {
      onDefined: (chunks) => [new SQL(chunks)],
      onUndefined: () => [],
    })
}
```
The order's type is Drizzle's own (`repos/drizzle/drizzle-orm/src/relations.ts:577`).

#### Tests

They mirror the new paths. Both Store test files go, and their cases move to the repositories' integration tests.

- **New `packages/config/__tests__/config-toggle.test.ts`** holds the toggle's cases once, over `ConfigProvider.fromUnknown(env)`. The cases are no variable (`env: undefined`), unset, `false` with an unreadable value, `true`, `true` without its setting, and `yes`. With today's union body in `ConfigToggle`, three of the six fail, "no variable is set" among them.
- **Each setting's test** keeps two rows, its two key names and its decode. This includes chat's `user-run-limit.test.ts`.
- **`llm-usage-global-budget-limiter.test.ts` gains a refusal case:** a spend at the budget fails with `LlmUsageGlobalBudgetReachedError`, renewing at the term's end. The user limiter keeps its own. With either check's result dropped, that limiter's case is the one that fails.
- **`user-llm-usage-meter.test.ts`:**
  - The price double is a stub of the case's one price. The two-models case also asserts the recorded where, `[{ model }]`; it fails when the meter asks for a fixed model.
  - The two rows of the first table compare the stored usage whole, its cost included. The timeout's is 240,276,000 nanousd: the request's 92 bytes at 3,000 and its 16,000 `max_tokens` at 15,000.
  - New case: a usage insert that dies makes the billed call die with the same defect. The file's meter double takes an optional `insert` for it.
- **`user-llm-usage-calculator.test.ts`** takes the shared `oneUsd`. The policy test's own constant and the integration test's expected zero totals stay.
- **`llm-usage-period-calculator.test.ts`** is one case, the open period of the user's first usage, and the where and the order it reads by. It is red when the calculator asks for the newest first. The row "a new period at now when none is open" goes; `llm-usage-period-state.test.ts` proves it.
- **Errors** are compared by `assertSchemaEquals` over `Result.merge`, or by `assert.instanceOf` and the field. **Rows read back** are compared by `assertSchemaEquals`.
- **New `__tests__/testing/llm-price.test-fixture.ts`** holds `sonnet`, `haiku`, `storedSonnet`, `storedHaiku`. `llm-usage.test-fixture.ts` gains `noTotals` and `oneUsd`.
- **`llm-price-page.client.test.ts`:** `decode`'s cases are plain `it`, over `Result.succeed` and `Result.fail(<text>)`. One new case holds `LlmPricePageClient.read`: over a double of `HttpClient` whose page `decode` refuses, it dies with the refusal's text. It is red when `read` answers an empty list instead of dying.
- **Names:** `describe('refresh')`, `recordLlmPriceInserts`, `describe('LlmPriceChanges.diff')`.
- **Comments:** the four that restated a helper go, and the meter's note is reworded.
- **New `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`**, an integration test, the atomicity case: two prices, the second refused by Postgres, and neither is stored.
- **New `packages/db/__tests__/db-order.test.ts`:** an order as SQL, column by column; an order that names no column as nothing. The first is red when the directions are lost.
- **The history's cases, each seen red:**

  | File | Case | Red when |
  |---|---|---|
  | the repository's integration test | `getOne` is the model's newest price | the order is turned round, or dropped |
  | the same | `selectNewest` is each model's newest price, one of a model the app no longer calls as stored | the order is turned round, or `distinct on` is dropped |
  | the same | `selectNewest`: is the last stored of two prices of one instant | `id` is dropped from the order |
  | `llm-price-changes.test.ts` | a model whose four prices equal its stored ones is left out; one row for each price that differs | the comparison is dropped, or a price is left out of it |
  | `refresh-llm-price.use-case.test.ts` | stores nothing of an unchanged price a rival replaces while the page is read | the page is read before the list |
  | `llm-price-changes.test.ts` | leaves out an unchanged price though another model is stored | `Arr.some` becomes `Arr.every` |
  | the same | a model with none stored is held, though another model's price equals it | the model is left out of the comparison |
  | `refresh-llm-price.use-case.test.ts` | stores nothing when no listed price differs | an unchanged price is inserted |
  | the use case's integration test | the atomicity case | `transaction.run` is removed |

  The repository's integration test also gains "keeps the model's earlier price beside the new one", red over a table that keeps today's unique index.
- **Cases that go, and the case that still proves each claim** (`removed-case-leaves-its-claim-proven`). Each commit's message names its own:

  | Commit | Gone | Its claim is proven by |
  |---|---|---|
  | 3 | the toggle's cases in three settings' tests | `config-toggle.test.ts`; seen red |
  | 4 | the usage Store's test file and the old repository's | the new repository's `insert`, `sum` and `selectOne` cases; seen red with the cost lost, the where dropped, the order turned round. Which order the caller picks is the next row |
  | 4 | the usage Store's `getFirst`, that the read is in creation order | `llm-usage-period-calculator.test.ts`, which records the options with the where; seen red |
  | 4 | the period calculator's "a new period at now when none is open" | `llm-usage-period-state.test.ts` |
  | 5 | the price Store's inserts, and "of no price inserts nothing" | the repository's "mints the id and the time…"; the use case's "stores nothing when no listed price differs", seen red |
  | 5 | the price Store's and the repository's reads | "fails `LlmPriceNotFoundError`…", seen red with the where dropped, and the `selectNewest` cases |
  | 5 | `decode`'s five cases "dies naming what it cannot read" | the same five as refusals of `decode`, and `LlmPricePageClient.read`'s "dies naming what the page it is answered lacks"; seen red |
  | 5 | `llm-price-policy.test.ts` and the refresher's test | `llm-price-changes.test.ts` and the use case's test |
  | 5 | every case on `update`; the table's "refuses a second row of a model through its unique index" | nothing: the change drops these behaviours |
- The plain index refuses nothing, so it takes no case.

#### Docs and instructions

The final text of every line is in `usage-instructions-v7.diff` (11 files, +157 −192), for (a) of question 4; (b)'s diff changes 6 of them. Nothing of the tests' rules is in it, as `L4.38` landed that text. The interim texts of commit 1 are not in it, so they stand here word for word. `application/CLAUDE.md` holds 113 lines at the end.

**`application/CLAUDE.md`** (line numbers at `5a2ee25dd7`)

| Lines | Commit | New text |
|---|---|---|
| `:16-21` | 1, interim | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports); `identity` holds `domain/` and `services/facade/`; `usage` holds chat's layout and, beside it, `data/`, `services/<model>/` (a Store) and `services/facade/` (the price refresh). The services of these folders are `.service`; a file added to `user` or `identity` follows its module's layout, one added to `usage` chat's, and a queue of any module sits in its `infra/queues/`. `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`, and every module's root one imports no workspace and no `@effect/*` package." |
| `:26-28` | 1, interim | "- Inside user's and identity's layout, `domain/` and `data/` import none of its other folders, nor does usage's `data/`; `services/` import `domain/` and `data/`, and usage's price refresh its page client in `infra/adapters/` too." |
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
| `:109-113` | 5 | "- The kernel's `Where.encode` turns a where of the model into Drizzle's filter (none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a core-builder statement; orders share the kernel's `EntityOrder`, which `DbOrder.encode` renders for one." |

Commits 2, 3 and 4 edit no `CLAUDE.md`. **`kernel/CLAUDE.md:28`** (commit 5): "(and, in user, its entity)".

**`docs/knowledge/`**

| File | Commit | Lines |
|---|---|---|
| `architecture.md` | 1 | `:32`, interim: "`user` and `identity` keep an older cut: `services/facade/`, and in `user` also `data/` and its model's `<Model>Store` over its repository; `usage` keeps of it `data/`, a `<Model>Store` over each repository there, and its price refresh in `services/facade/`"; `:92`; `:246`; `:331` and `:343`, paths alone |
| | 4 | `:232` (usage's insert), `:333`, `:343` (repository's name) |
| | 5 | `:31`, final; `:232` (the use case); `:240`; `:335`, `packages/db` names `DbOrder`; `:331`, wording: "which dies on a page `LlmPricePage.decode(markdown)` refuses for a cell or a model it cannot read" |
| `glossary.md` | 1 | Facade, interim: "In user and identity, and in usage for its price refresh alone, the `services/facade/` folder, the module's open contract: …" |
| | 4 | Meter, Sum |
| | 5 | Price ("its model's newest row of `llm_prices` … A new price is a new row"); Facade, final ("In user and identity, …"); Policy; Store, Entity, Service role, Repository |
| `database.md` | 5 | `:20`, `:53-64`, `:92-100`, `:116`, `:135-137`, `:173-177`, `:191-211`, `:231-257`; after `:299` a new bullet under Guards, "A price stored twice"; `:445-448`, the entities' and repositories' integration tests. An update's examples name chat alone |
| `ai.md` | 4; 5 | `:138`; `:135`, `:145-152`: a model's price is its newest row, the earlier ones stay, the refresh lists the stored prices, then reads the page; two refreshes at once may store one twice |
| `tooling.md` | 1 | `:107`, an adapter's suite sits in `__tests__/infra/adapters/` |
| | 5 | a new row "flow" for `application/<type>/<module>/__e2e__/use-cases/`; `:111`, "`apps/e2e/api/`: the journey, and the races and rollbacks proven through the api" |
| `testing.md` | 5 | after `:33`, the row "a use case's writes: a race or a rollback of them together, integration"; `:39`, "an integration test at the use case proves it, or, where none exists yet, a system test through the api"; `:69`, "an integration case on the repository or at the use case, or a system case through the api" |
| `roadmap.md` | 1, 3, 4, 5 | each item in the commit that ends or moves it |

- `doc-lint` refuses `architecture.md:331`, `:333` and `:343` as soon as their files move, so their paths cannot wait.
- **Roadmap items that end,** by their first words, as the line numbers move with each commit: "`LlmPriceStatement.setColumns` copies by hand", "Drizzle 1.0.0-rc.6's `bulkInsert`", "`LlmUsageStore.create` returns", "The refresh kills `update`'s error", "A toggle read into an `Option` has three copies", "`LlmUsage`'s fields the insert alone writes", "The refresher's test asserts", "`LlmPriceRefresher.layer` closes", and the two of `L12` on usage's e2e files and `Types.Simplify`.
- **Reworded:** the price's `updated_at`, now `created_at`; the `compaction` answer, which now names `null` too; `LlmPricePageClient.read`'s missing tests, now the URL and a non-200 alone; the meter's literal costs, whose lines are `:172,192,219-264` at the end; every stale usage path. With (b), also the daily run on a schedule.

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
- **A rival's refresh**, seam `refresh-llm-price.use-case.test.ts`
  - Given Sonnet stored at 2,000 and a page that lists 2,000, when a rival stores 2,010 while the page is read, then nothing is stored.
- **The newest price**, seam `llm-price.repository.e2e.ts`
  - Given two prices of Sonnet stored at one instant, when the newest are read, then the second is.
  - Given Sonnet at 2,000 and an hour later at 2,010, when its price is read, then it is 2,010, and both rows are stored.
  - Given also Haiku and a model the app no longer calls, when the newest prices are read, then there is one for each of the three.
- **The refresh commits whole**, seam `refresh-llm-price.use-case.e2e.ts`
  - Given an empty table and a second price past the `integer` column, when Postgres refuses it, then the refresh dies and the first price is not stored.
- **A usage's reads**, seam `llm-usage.repository.e2e.ts`
  - Given Ada's usages of two periods and one of Bob's, when Ada's first period is summed, then only her two count.
  - Given the same rows, when every user's are summed from a time, then Bob's counts too and the earlier one does not.

#### Assumed

- `[N:ai] Assumed:` several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement plus an empty-list branch. Pick (a), by `variation-is-a-value`: "A write that sets other values on each record is one call per record". That holds for inserts too, so the pick stands though no update is left. Its cost: the transaction stays, where one statement would commit whole by itself. Units: the repository's `insert` and the use case.
- `[N:ai] Assumed:` the comparison is **`LlmPriceChanges.diff`**. Options: (a) that; (b) keep it in `LlmPricePolicy`, whose kind holds checks. Pick (a): `verb-marks-the-kind-of-work` names `diff` for what a comparison finds to store. The rule defines it as "what to create and what to update", which no longer matches word for word, as nothing is updated; the main session keeps that as a `Later` line. Units: the group, its test, the use case.
- `[N:ai] Assumed:` **one list, printed as `stored`.** `diff` returns the prices to insert, `refresh` the rows it inserted, and `make llm-prices` prints `stored <model>: …` for each, or `unchanged`. Options: (a) that; (b) two lists, so the command still prints `created` for a new model and `updated` for a changed price. Pick (a): both are now the same write, and "updated" would no longer be true. Units: rows 9, 11 and 12, their tests.
- `[N:ai] Assumed:` *changed:* the read of every model's newest price is **`selectNewest`** under (a) and **`selectLatest`** under (b), where `created_at` orders nothing and "newest" would be false. "Latest" is your word (part 277: "select only latest"), and every text of (b) says "latest version". Strike it if you want another name. Options: (a) that; (b) `selectMany`. Two rules pull (both form): `name-carries-its-role` lists a repository's verbs, and `selectNewest` is not among them; `name-and-body-say-one-thing` refuses a `selectMany` that leaves rows out unsaid. No neighbour met the choice. Pick (a). Its cost: one method name outside the list. Units: rows 8 and 11, their tests.
- `[N:ai] Assumed:` **`getOne` keeps its name** for a model's newest price. Options: (a) keep; (b) `getNewest`. Two rules pull: `name-carries-its-role` gives `getOne` to a read of one record whose absence fails; `repository-question-is-a-where` calls an order an option of the read, and here it is fixed inside. Pick (a): this order defines which row is the model's price, so it is no caller's option. Its cost: the name does not say that older rows exist. Units: row 8, the meter.
- `[N:ai] Assumed:` **`getFirst` becomes `selectOne`** with a required order. Options: (a) `selectOne`; (b) keep the name. Pick (a). Units: the repository and the period calculator. Parts 98 and 107 say "a read of one orders nothing at its root". I read that as the read of one record by its key; `selectOne` here is the first of many usages.
- `[N:ai] Assumed:` **the meter stays a role service.** Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser. Pick (a): no handler receives "record a usage".
- `[N:ai] Assumed:` the toggle's reader is **`ConfigToggle.build`**. Options: (a) that, as `ConfigFields.build` beside it, which also returns `Config`s; (b) `ConfigToggle.whileOn`, which starts with no verb. Pick (a). Units: row 4, its test, the three settings.
- `[N:ai] Assumed:` *changed: only under (a):* **one type, `LlmPriceFields`, is what the page lists and what an insert takes.** Options: (a) one type, in the model's file; (b) both stay, `LlmModelPrice` for the page. Pick (a): the two have the same shape. Its cost: a later column the page does not list must be omitted for the page again. (b) of question 4 adds such a column, so under it this line falls away and there are two types. Units: rows 7 to 10, the fixture, the use case's test. Strike it if you want both.

#### Questions

**1. Answered: (a) (part 276, "OK"), and landed in `L4.38`.** A test over the real backend may enter at a service or a use case, in every module.

**2. Answered (a) in part 276, then overtaken by part 277.** No price is updated, so no rule needs the detail.

**3. Answered: yes (part 274).** The Intent's No-go on instruction lines is lifted for L4. Each `CLAUDE.md` line changes in the commit that makes it false. The cut in `principles/simplicity.md:65` and `data/models.md:33-34` is allowed and is commit 6 alone.

**4. `[Q:ai]` *Changed.* May two refreshes at once store the same price twice, or does a `version` refuse the second?** Decisions 9 to 11 and 14 have the runs.
- **(a) As in the main diff:** the newest row is the latest by time.
  - The two rules of Decision 11 ask for a guard, so it stands on your word.
  - Two refreshes at once may store one price twice, which no read shows. If the page changed between them, the older page's price may be the one read until the next refresh.
  - If a clock differs by more than the time since the model's last stored price, usages are billed at the old price until the clock passes that row. The command prints `stored` each time while the price read does not move.
  - It adds no column.
- **(b) A `version` on each price** (recommended; built as its own diff): 1, 2, 3 for each model, each once, the latest read.
  - It meets both rules with no exception.
  - No clock matters, and an older page never replaces a rival's price.
  - A refresh dies when a rival stores the same model's next version after it listed. With Decision 14 that window holds the page's fetch, so of two overlapping refreshes one may fail with nothing wrong. A rerun settles it.
  - It adds one column and a second type, at about the same number of lines.

Why (b), in this order: it meets both strict rules; it ends two ways of reading a wrong price. Doing it now also spares a later migration. Going from (a) to (b) once a database holds prices takes these five statements; I ran them on (a)'s table with a doubled row, which they keep as a version, in the order (a) reads by:
```sql
alter table llm_prices add column version integer
  constraint llm_prices_version_check check (version >= 1);
update llm_prices p set version = n.v from (
  select id, row_number() over (partition by model order by created_at, id) v from llm_prices
) n where n.id = p.id;
alter table llm_prices alter column version set not null;
create unique index llm_prices_model_version_index on llm_prices (model, version desc);
drop index llm_prices_model_created_at_id_index;
```

Do we take (b)?

#### Commits, in order

1. **Move the units that survive:** rows 1, 5 and 10 by path and key alone, their tests, `index.ts`, the interim texts. The Stores, `data/` and the refresher stay until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2, its two callers, the budget limiter's refusal case.
3. **One reader of a toggled setting:** row 4, row 5's bodies, chat's setting, the four tests. Its message names the toggle's removed cases and where they are proven. No `CLAUDE.md` line.
4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go. **It holds a transitional meter:** the meter reads the new `LlmUsageRepository` and still `LlmPriceStore`, and its test holds two stored prices of its own. Commit 5 rewrites both. The meter's test gains the timeout's cost and the insert that dies, and the period calculator's test loses its repeated row and records the read's order. Its message names that case as the proof of the order the Store's cases held.
5. **The prices, with their history:** rows 7 to 9 and 11 to 14, `decode`'s `Result` of row 10, the regenerated `init`, the atomicity case, the final texts; with (b), its diff folded in and no row 14. Its message names the removed cases (Tests), the rules that pull on `selectNewest` and `getOne`, and, with (a), what Decision 11 says. The Store, entity, policy, refresher and update go. The table cannot be a commit of its own: today's code updates `updated_at`.
6. **The cut** of question 3 alone, as the owner allowed. With a yes to Decision 13, that rule's detail is one more commit of its own.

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
- **With (a), `DbOrder.encode` of an order that names no column gives no `order by`:** Drizzle's renderer answers `undefined` there, so its type asks for an answer. No caller passes such an order.
- **With (b), a refresh that loses a race dies:** the guard's own effect. Without it the price is stored twice.
- **`getOne`'s not-found:** it exists today in the Store. Without it the meter cannot fall back to the code's price.

#### Size

(a) of question 4, by `git diff -M50` against `5a2ee25dd7`; (b)'s size is under Decision 11.

| | Files, added and removed |
|---|---|
| Source, with `packages/config`, `packages/db`, chat's setting, the table and the script | 37 files, +585 −764 |
| The regenerated `init`, moved to its new folder | 2 files, +26 −24 |
| Tests | 31 files, +1,087 −1,446 |
| Docs and instructions | 11 files, +157 −192 |

It fits one Shape, so there are no Map rows.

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
- With (a) of question 4: a price stored by a clock ahead of the present one (Decision 10).
- With (b) of Decision 13: the rule's catalogue clause and `selectNewest`.
- **`effect-module-for-the-shape` and `ConfigToggle`.** The rule's toggle clause (`.claude/rules/effect/modules.md:35-36`) tells an agent to write `Config.flatMap` with `Boolean.match` inline, while `ConfigToggle` now holds that. Two ends: the rule asks the project's instructions to name the reader, on the owner's word; or it stays found by the search `one-source-per-fact` asks for.
- **Chat's own places:** R15 (rows compared by `deepStrictEqual`) and R19 (the wrapping `DbQuery.orDie`) of the first review.
- R2's gap in `user-run-limit.test.ts` ends with `ConfigToggle`'s test.

#### What its `shaper` ran

On `5a2ee25dd7`'s code, in my copy. The integration cases are usage's own and the two `llm` tables', over the project's migrations, on a `postgres:18-alpine` container I started and removed.

| Commit | Unit cases | Integration cases | `make migration-check` |
|---|---|---|---|
| 1 | 550 | 30 | |
| 2 | 551 | 30 | |
| 3 | 548 | 30 | |
| 4 | 543 | 29 | |
| 5 | 543 | 29 | passes |
| 6 | 543 | 29 | passes |
| 6 with (b)'s diff | 541 | 32 | passes |


- **Every case passed.** In each row the type check, lint, format and `make doc-lint` are clean.
- **Red runs on this revision:** each case this revision adds, by the break named under Tests and Decision 11; also `id` dropped from the order, `DbOrder`'s directions lost, the reads sorted by `created_at`, the index not unique. The others named under Tests were run on the sixth revision; their code did not change.
- **The races, the older page and the clock:** Decisions 10, 11 and 14, on both forms and both orders of the reads.
- **One odd run,** on the sixth revision: the first run with `id` dropped also failed seven usage cases that do not read a price. It did not come back in the repeats, nor in this revision's run. I did not find the cause.
- **From earlier passes, not rerun:** Decision 1's checks of the `model` field, the ten environments, the dropped `Result`s, TS2379 for `userId: undefined`, the plans and the refused `group by`.
- **How the diffs apply.** `git apply --check` in the tree at `32810ab7bc` passes for `usage-shape-v7.diff`, `usage-instructions-v7.diff` and `usage-rule-repositories-v6.diff`, whose text did not change, each alone, and for the first two together. `usage-shape-v7-option-b.diff` applies only over those two; I applied all four in turn on an export of `5a2ee25dd7`. I changed nothing in the tree.

#### Unverified

- `make check` whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code. The tests that talk to AWS are type-checked only.
- `make llm-prices` against the live page and a real stage. The script's new layers and its `stored` line are type-checked, not run. What it prints when (b)'s losing refresh dies is the review's run.
- How often two refreshes overlap: reasoned, not measured.
- The five statements of question 4 through drizzle-kit: run as plain SQL only.
- The new instruction and rule lines, as they act on an agent: no replay was run.
- The timings of Decision 9 and the forms not taken, but for `previous_id` in SQL, are the review's runs, not mine.
