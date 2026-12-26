### Shape

This is the ninth revision. It replaces the eighth whole, by the decided review of it ([usage-shape-v8-review.md](usage-shape-v8-review.md)); ids such as RC1, RD2 and D5 are that file's. The owner's answers of part 287 ([request.md](../../request.md)) stand. The step is `usage`: one Shape, built by one `implementer`. "I" is the `shaper`; I ran the code below in my own copy, whose code outside `docs/tickets/` is the tree's at `64d5737041`. Integration test, system test and e2e are used as `docs/knowledge/testing.md` defines them.

**What waits for the owner:** Decision 13 (question 5, the read's name and form), Decision 15 (a test of a command, a first of its kind) and Decision 16 (one line in six rule files). Each Decision, row and `Assumed:` line says whether it is as in the eighth, changed (with the finding that changed it) or new.

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- The two repositories take and answer models.
- The price refresh is a use case.
- **A price has a history:** a changed price is a new row of `llm_prices` with the model's next `version`, a row is never changed, and a read takes the latest version.
- A refresh that a rival overtakes stores nothing, and `make llm-prices` says so in a sentence (Decision 11).
- A refresh lists the stored prices before it reads the page (Decision 14).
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
  - `apps/`, every `package.json`, `bun.lock` and every `tsconfig.json` need no edit.

#### Decisions

*As in the eighth.* **1. Data model: a price's model is closed at the write.**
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

*As in the eighth.* **2. A reach outside `usage`: one reader of a setting behind a toggle.** `ConfigToggle.build(toggle, setting)` in `packages/config` serves usage's two settings and chat's `user-run-limit.ts`. It ends the roadmap item on the three copies. Decided by the owner (part 274: "You could change it here"): the lab skill's rail 5, at most one module a step, is lifted for `ConfigToggle`.

*As in the eighth.* **3. The refresh is a command, so it is a use case.** `command-runs-in-its-use-case` (strict) wins over the role `Refresher`. Cost: the role leaves the closed list (question 3).

*As in the eighth.* **4. The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. What two refreshes at once then do is Decision 11; which of the two reads comes first is Decision 14.

*As in the eighth.* **5. First of its kind: an atomicity case at a use case**, in `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. Decided by the owner (part 276, question 1); the rule's text landed in `L4.38`. It matters more now: several inserts must commit as one.

*As in the eighth.* **6. Decided by the owner (part 277): a refresh only inserts.** "with usages prices - I think we could easy solve this issue with just inserty any new/update. And select only latest and group by model? Like take all latest models with prices. wdyt? Do it in l4". A new model and a changed price are each a new row; an unchanged price writes nothing (part 276, answer 2). It lifts two lines of the Intent for this change:
- **"No new table or column: the one change of the schema is the values of the Run's status …"** `llm_prices` changes as Decision 9 says. No table is added; one column is, `version`, by the owner's word (part 287, answer 1).
- **"Preserve existing policies and behavior".** A past price is now kept, where today it is overwritten.

*As in the eighth.* **7. What an operator sees change** in usage's two settings (parts 230, 231). Chat's setting already behaves the new way.

| Environment | Today | After |
|---|---|---|
| toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
| toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
| no variable at all | fails at start | no limit |

I ran both forms over ten environments. The other five give the same value before and after.

*As in the eighth.* **8. `LlmPriceRepository` has no `update`.** Part 274 kept `update(set, where)`; part 277 ends it. With it go `LlmPriceSet`, `LlmPriceUpdateWhere`, the diff's update list and the detail of `update-writes-only-what-it-changes`, which is not edited. The id an update variant carries is chat's question alone (`Later`).

*Changed (review: D3).* **9. Decided (part 287, answers 1 and 4). Data model: what `llm_prices` loses and gains.** The one `init` migration is regenerated.

| | Loses | Gains |
|---|---|---|
| Column | `updated_at` | `version integer not null` |
| Check | nothing | `llm_prices_version_check`, `version >= 1` |
| Index | unique `llm_prices_model_index` on `model` | unique `llm_prices_model_version_index` on `(model, version DESC)` |

- **`version` is a new column, which the Intent's No-go "No new table or column" forbids.** Answer 1 lifts it for this column alone; commit 5's message says so.
- **`updated_at` goes** (answer 4). Once a row never changes, it always equals `created_at`, and nothing reads it. "When did we last see this price?" had no answer before and has none now.
- **The check and the model hold one bound, 1,** as `invariant-held-by-the-database` asks for a value's sign and forbids a check that refuses what the model accepts.
- **`desc` on the index** is not needed for uniqueness. It follows the form rule on descending indexes; the reads need no index at this table's size.
- **`LlmPrice` becomes insert-only, as `LlmUsage` is.** `stored-record-declared-once` (strict) asks each field to say which writes may set it "whether or not anything updates it today", so each price field and `version` take `Model.FieldExcept(['update', 'jsonUpdate'])`. `Model.Class` still derives an update variant, which holds the id alone, and no code uses it.
- **Cost on a developer's machine:** `make reset && make app-start`, as after any change of `init`, then `make llm-prices`. Until then a usage is priced by `llmPriceDefaults`.

*As in the eighth, but for the two lines under the table (review: D5).* **10. Decided (part 287, answer 1). Two refreshes at once are told apart by `version`, and the latest version is the price.** Not taken: two equal rows allowed, the newest read by time. What decided it, run through the real use case on Postgres (the seventh revision's runs, five of each; Sonnet stored at 2000, a rival's whole refresh run while ours reads its page):

| Ours and the rival's | By time (not taken) | By `version` |
|---|---|---|
| started together, the same prices | both store, each price twice | one stores both prices, the other stores nothing |
| our page 2000, the rival's 2010 | ours stores nothing; 2010 is read | the same |
| our page 2010, the rival's 2020 | ours, the older page, is read until the next refresh | ours stores nothing; 2020 is read |
| both pages 2010 | 2010 is stored twice | ours stores nothing; 2010 is read |
| a row stored by a clock one hour ahead | the old price is billed for that hour | the new price is read |

- **The newer page can be the one refused.** Where our page is the newer one and a rival stores first, our refresh is refused too; its rerun stores the newer price as the next version. Run: a rival's 2000 as version 1, ours 2010 refused, the rerun stores 2010 as version 2.
- **The alarm can be empty.** Where the rival stored the same prices, our refresh still fails with exit 1, with nothing wrong. Run; a rerun stores only what is still missing.
- **What the rules ask.** `concurrent-rule-is-a-guard-in-the-write` (strict) asks for "a conditional insert under a unique index", and `invariant-held-by-the-database` (strict) for a constraint against two writers at once. The guard meets both with no exception.
- **`LlmPriceChanges.diff`** gives each price to insert its version: 1 for a model with none stored, else the stored one plus one.
- **Why `distinct on` and not `group by`** (your part 277): `group by model` can return a model and its latest version, never the rest of that row.
- **Guards the review tried and I left out:** a link to the previous row, an advisory lock, a serializable transaction, and one `insert … where not exists`, which does not close the race.

*Changed (review: RC10, D7): its own commit, and L7's table recounted.* **11. Decided (part 287, answer 2). The refresh that loses the race fails with a typed error, and the command prints it as a sentence.** Your words: "типизированная ошибка с понятной фразой". This is added behaviour; Added behaviour says what it buys. The path, with the unit that settles each step:
```
refresh A ──INSERT (sonnet, version 2)──▶ Postgres        committed
refresh B ──INSERT (sonnet, version 2)
            ON CONFLICT DO NOTHING─────▶ Postgres        waits for A, then no row
  LlmPriceRepository.insert   ──LlmPriceVersionTakenError {model, version}──▶ the transaction rolls back
  RefreshLlmPriceUseCase      ──the same error──▶ refresh-llm-price
  refresh-llm-price           ──LlmPriceRefreshOvertakenError {model}──▶ the CLI prints it, exit 1
```
What the operator sees (run on the eighth, in a real process against my own Postgres, the page a stub):
```
ERROR
  Another refresh stored a price of claude-sonnet-5-5 first, so this one stored nothing. Run make llm-prices again: it stores what is still missing.
```
- **The whole refresh rolls back,** the other models' prices too: the failure passes through the transaction. Run: a page of Haiku and Sonnet, a rival's Sonnet, and Haiku's row is not kept.
- **Only this refusal is typed.** Any other refusal of the insert (a price past its column, a broken check) still dies as a defect, as `error-channel-holds-what-callers-settle` asks of a failure no caller settles. The command settles this one, so it is typed.
- **It meets the rules on writes.** `concurrent-rule-is-a-guard-in-the-write` and `write-names-its-rows` both leave "a typed answer to a lost race" outside themselves, as added behaviour; you asked for it.
- **First of its kind:** no repository turns a refused write into a typed failure today. Searched: `UniqueViolation`, `onConflict`, and where the modules' typed errors are raised. Chat's `RunStartedError` comes from a check on the Run as read (`application/core/chat/domain/run/run-factory.ts:60`), and a refused Run insert dies.
- **What each choice rests on** is in the six `Assumed:` lines on the typed error.
- **It lands in commit 6 alone.** After commit 5 the losing refresh dies as a defect; commit 6 gives it the sentence.
- **It fits L7's settled Shape.** L7's `AppEnvMissingError` is the same kind of refusal, raised in the same command. I merged L7's edit of the command, its error and its test over this code: the type check, lint, the 100 unit cases of `scripts` and the 35 integration cases pass. `git apply --check --include=scripts/CLAUDE.md` of `scripts-shape-v2.diff` over this result exits 0. The same three hunks as in the eighth are refused and take a hand merge; this revision adds none and removes none:

  | File | Why |
  |---|---|
  | `scripts/llm-price/refresh-llm-price.command.ts` | the import line this step adds stands in the hunk's context; the second hunk applies |
  | `docs/knowledge/roadmap.md`, the item L7 deletes | its line number moved from `:24` to `:26` |
  | `docs/knowledge/tooling.md`, the table of suites | commit 1 moves the adapters' path in the row above |

*As in the eighth.* **12. Gone.** `DbOrder` existed to derive an order by time; `version` ends it (part 287, answer 1).

*Changed (review: D2, RC7): a third form, now the pick.* **13. `open`, question 5. The name and form of the read a refresh compares with the page.** Your words: "select Lates or do flexible select may which you could put options". All three forms are built and pass every check. The main diff holds (a); a patch turns it into (b) or (c).

| | (a) `selectLatest({ model: […] })`, drawn | (b) `selectMany({ model: […] })` | (c) `selectLatest()` |
|---|---|---|---|
| Statement | `select distinct on (model) … where model in ($1, $2) order by model, version desc` | the same | the same without the `where` |
| Caller, the refresh alone | `prices.selectLatest({ model: llmModels })` | `prices.selectMany({ model: llmModels })` | `prices.selectLatest()` |
| Rows of a model the app no longer calls | not read | not read | read, then ignored by the comparison |
| `repository-question-is-a-where` (strict) | met: the where names the record key as a list | met | needs a detail in the rule: its exception for a catalogue read whole describes "one row per currency or per product offered", and ours holds several a model |
| `name-carries-its-role` (form) | **departs:** `selectLatest` is not among a repository's verbs | favours it: `selectMany` is | departs, as (a) |
| `name-and-body-say-one-thing` (form here) | favours it: the name says "latest" | **departs:** the name leaves out that earlier versions are not answered. "A call that needs a comment to say what it does fails" | favours it |
| `one-concept-one-form` (form) | favours it: a new act has its own name | **departs:** chat's two `selectMany` answer every row their where names (`chat.repository.ts:47`, `message.repository.ts:94`), and "one verb for two acts is a pun" | favours it |
| Rule edits | none | none | `usage-rule-repositories-v9.diff`, 3 lines, on your yes |
| Where it is | the main diff | `usage-shape-v9-read-selectmany.diff`: 6 files, +10 −10 | `usage-shape-v9-read-all.diff`: 7 files, +34 −45 |

- **My pick: (a).** It has your word in the name and your options in the where, and it meets the strict rule with no exception.
- **Its cost:** `selectLatest` is a verb the repositories' list lacks, so it departs from `name-carries-its-role`, a form clause. Two form rules pull the other way, and no two neighbours have met this choice, so `two-rules-pull-apart` lets either side stand (its step 4).
- **What it leaves free:** a later page of a model's past prices can take `selectMany` with chat's meaning, every row its where names.
- **Why no second argument for "latest".** Chat's `selectMany(where, options)` takes Drizzle's order (`SelectOptionsOf`, `kernel/data/relations.ts:40`). Drizzle's relational query has no `distinct on` at the pin (`repos/drizzle/drizzle-orm/src/relations.ts:659`), and an order with a limit cannot say "the latest of each model". An option of our own, `{ latest: true }`, would be passed with one value by its one caller, which `behaviour-only-as-asked` (strict) refuses.
- **`getOne` and this read stay two methods.** With one, the meter would ask for a list of one and answer an empty list itself, where `getOne` fails with `LlmPriceNotFoundError`, which the meter turns into the code's default price.

*As in the eighth.* **14. Decided (part 287, answer 3). A refresh lists the stored prices before it reads the page.** Both reads stay outside the transaction, so Decision 4 stands.
- **Why:** with the page read first, a refresh that held an older page stored the old price again after the rival, and nobody noticed (run on the seventh revision, five times). Listed first, whatever a rival stores from then on either ends our refresh or is left as the rival stored it.
- **Cost:** the window between the list and the insert holds the page's fetch, so of two overlapping refreshes of one change, one fails more often. That is reasoned, not measured; the sentence of Decision 11 now tells the operator what to do.

*Changed (review: D1, D6, RC4, RC6, RC8).* **15. First of its kind: an integration test of a command,** `scripts/__e2e__/llm-price/refresh-llm-price.command.e2e.ts`. Searched: `git ls-files 'scripts/**/__e2e__/**'`, which holds nothing; `docs/knowledge/tooling.md:73-76` already gives `scripts` that folder.
- **Why it is here:** `behaviour-lands-with-its-failing-test` (strict) asks for "a test that fails without it and passes with it". The command's answer to the lost race has no other. The handler loads the use case and builds its layers itself, so a unit test cannot put a double there.
- **What it shows.** The command runs through `Command.runWith` on a database client of its own, which it builds from the address in a stubbed env file, as in its process. The page is a stub of `fetch`, which stores the rival's price of Haiku as it is read. The command inserts Sonnet first, then is refused on Haiku. The case compares the refusal's class, its model, and the words "stored nothing" and "Run make llm-prices again", and counts one row, the rival's.
- **What it buys beyond the type check:**
  - **The mapping.** With `Effect.orDie` in its place the command's source passes the type check and lint; this file alone objects. A plain drop of the mapping is refused in the source by TS2883, but only because `usage` does not export the error's class by name: an accident of its exports, not a guard.
  - **The transaction.** Sonnet's row must be gone, so the inserts ran inside the command's own transaction.
  - **The sentence,** which only a person reads.
- **`{ local: true }` on the provide** keeps the command from reusing the test's database client, which is what `effect-app-layer-fresh-in-a-test` (strict) asks for. The rule's own form, `Layer.fresh`, cannot be written here, as the layer is built inside the handler. Library: `repos/effect/migration/layer-memoization.md:94-111`, `Effect.ts:6431`. Without it the case fails with two rows: the inserts go through the test's client, outside the command's transaction.
- **No dependency is added.** The test asks its own client for `current_database()` and puts the name on the e2e run's `databaseUrl`.
- **Units:** the test file, a line of `scripts/CLAUDE.md` and one of `tooling.md`.

*New (review: RC2).* **16. For your yes: the rules on tests also load on a test in `scripts/__e2e__/`.** Six rule files in `.claude/rules/tests/` (`backend`, `cases`, `doubles`, `effect`, `levels`, `verdicts`) name the three folders `application`, `kernel` and `packages` one by one. Their three lines become one:
```diff
-  - "application/**/__e2e__/**"
-  - "kernel/**/__e2e__/**"
-  - "packages/**/__e2e__/**"
+  - "**/__e2e__/**"
```
- **Why:** on the new test `make review-rules` lists one of the tests' rule files, `source.md`; after the edit it lists seven, as it does for a kernel test before and after. The missing files already cost something: the eighth's test broke the rule on a fresh layer, which was not loaded.
- **What it newly reaches:** one folder, `scripts/__e2e__/llm-price/`. No file under `apps/`, `runtime/` or `repos/` matches, and none is lost.
- **Where it is:** `usage-rule-tests-paths-v9.diff` (6 files, +6 −18), a commit of its own. `make doc-lint` passes over it. Landed before commit 6, it loads for whoever writes the test.

Do we make this edit?

**Counts.** `open`: Decision 13 (question 5). First of its kind, to read: Decision 15. Your yes: Decision 16. Changed by the review: Decisions 9, 10, 11, 13 and 15. New: Decision 16. As in the eighth: Decisions 1 to 8, 12 and 14. Of the 13 `Assumed:` lines, 12 are as in the eighth and one, the exit status, is changed.

#### Rows

Paths are under `application/supporting/usage/` unless they start elsewhere. The rows draw (a) of question 5.

| # | Unit | Change | Neighbour | Since the eighth |
|---|---|---|---|---|
| 1 | `services/{user-llm-usage-calculator,user-llm-usage-limiter,llm-usage-global-budget-limiter,llm-usage-period-calculator,user-llm-usage-meter}.ts` | moved; keys `…/usage/services/<Class>`; read the repositories | `application/core/chat/services/run-limiter.ts:18` | as in the eighth |
| 2 | `domain/llm-usage-totals/llm-usage-totals-policy.ts`, `domain/llm-usage/llm-usage-cost.ts` | both checks return a `Result`; inline `Pick`s lose `Types.Simplify` | `application/core/chat/domain/run-limit/run-limit-policy.ts:10` | as in the eighth |
| 3 | `domain/llm-usage/llm-usage-pricing.ts` | declares `LlmUsageFields`, which its `build` returns | `application/core/chat/domain/chat-context/chat-context-cutter.ts:10` | as in the eighth |
| 4 | `packages/config/config-toggle.ts`, exported by `packages/config/index.ts` | new group `ConfigToggle` | `packages/config/config-fields.ts:42` | as in the eighth |
| 5 | `infra/settings/{user-llm-usage-limit,llm-usage-global-budget}.ts`; `application/core/chat/infra/settings/user-run-limit.ts` | moved (usage's two); read through row 4 | `user-run-limit.ts:16` | as in the eighth |
| 6 | `infra/data/llm-usage.repository.ts` | speaks models; its Store and entity go | `application/core/chat/infra/data/chat.repository.ts:34` | as in the eighth |
| 7 | `domain/llm-price/llm-price.model.ts` | insert-only, no `updatedAt`, a `version`; `model` closed at the write; `LlmPriceFields`, `LlmListedPrice` and `LlmTokenPrices` derived from it, `LlmModelPrice` goes; the new `LlmPriceVersionTakenError` | data model, Decisions 1 and 9; `domain/llm-usage/llm-usage.model.ts:20`; `RunFields` `application/core/chat/domain/run/run.model.ts:128` | as in the eighth |
| 8 | `infra/data/llm-price.repository.ts` | speaks models; inserts, or fails on a taken version; reads the latest; its Store, entity, `update` and `setColumns` go | `chat.repository.ts:71-90`; its empty answer to a write `chat.repository.ts:60-70`; first of their kind: the typed refusal (Decision 11) and the latest of each model, searched: `selectDistinctOn` | changed (review: D2, RC7) |
| 9 | `domain/llm-price/llm-price-changes.ts` | `LlmPricePolicy.diff` → `LlmPriceChanges.diff`, which returns one list, each price with its version | `chat-context-cutter.ts:10,74` | as in the eighth |
| 10 | `infra/adapters/llm-price-page.client.ts` | moved; `LlmPricePage.decode` answers a `Result` | `application/core/chat/infra/adapters/chat-assistant.llm.ts` | as in the eighth |
| 11 | `use-cases/refresh-llm-price.use-case.ts` | `LlmPriceRefresher` → `RefreshLlmPriceUseCase`; leaves the page client open; lists the stored prices before it reads the page (Decision 14) | `application/core/chat/use-cases/ask-message.use-case.ts:48,58` | changed (review: D2, RC1, RC3) |
| 12 | `index.ts`; `scripts/llm-price/refresh-llm-price.command.ts` | exports the use case and `LlmPricePageClient`; the script provides the client, prints `stored`, and turns the lost race into row 14's refusal | `application/core/chat/index.ts` (exports `ChatAssistant`); `scripts/stage/stage.service.ts:69` | as in the eighth |
| 13 | `kernel/data/llm/llm-price.table.ts`; `kernel/data/migrations/<timestamp>_init/` | Decision 9; regenerated by `make migration NAME=init` | data model; `kernel/data/llm/llm-usage.table.ts:71`; the null order `kernel/data/chat/chat.table.ts:39` | as in the eighth |
| 14 | `scripts/llm-price/llm-price.model.ts` | new: `LlmPriceRefreshOvertakenError` | `scripts/stage/stage.model.ts:29` | as in the eighth |
| 15 | `scripts/__e2e__/llm-price/refresh-llm-price.command.e2e.ts` | Decision 15 | first of its kind, searched: `scripts/**/__e2e__/**`; the stub of `fetch` `apps/web/__tests__/testing/fetch.test-fake.ts:6` | changed (review: D1, RC4, RC6) |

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
  /** Which of its model's prices it is, the first of them 1. */
  version: Schema.Natural.check(Schema.isGreaterThanOrEqualTo(1)).pipe(
    Model.FieldExcept(['update', 'jsonUpdate']),
  ),
}) {}

/** What an insert takes: the insert variant's fields but those minted there. */
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id'>
>
/** What the pricing page lists for a model. */
export type LlmListedPrice = Types.Simplify<Omit<LlmPriceFields, 'version'>>
/** What a token of each kind costs, whatever its model: what a usage is priced by. */
export type LlmTokenPrices = Types.Simplify<Omit<LlmListedPrice, 'model'>>

/** A rival insert stored this version of the model's price first. */
export class LlmPriceVersionTakenError extends Data.TaggedError('LlmPriceVersionTakenError')<{
  readonly model: string
  readonly version: number
}> {
  override get message() {
    return `version ${this.version} of the price of ${this.model} is taken`
  }
}
```
- `LlmTokenPrices` was a schema whose fields the model spread; it is now a type derived from the model.
- The page client and the fixture import `LlmListedPrice`, the repository `LlmPriceFields`, and `LlmPriceChanges` both. They sit in the model's file because a rule group and an adapter share them (`argument-shapes-derive-from-the-model`).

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
/** A read of many names the models whose prices it reads. */
export type LlmPricesWhere = { readonly model: ReadonlyArray<LlmPrice['model']> }

/** … fails, storing nothing, when the model already has a price of its version, and dies when the
 * database refuses a column. */
readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice, LlmPriceVersionTakenError>
/** The latest version of the price of the model `where` names. */
readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
/** The latest version of the price of each model `where` names, a model with none left out. */
readonly selectLatest: (where: LlmPricesWhere) => Effect.Effect<ReadonlyArray<LlmPrice>>

// insert
yield* db
  .insert(llmPrices)
  .values(row)
  .onConflictDoNothing({ target: [llmPrices.model, llmPrices.version] })
  .returning({ id: llmPrices.id })
  .pipe(
    DbQuery.orDie,
    Effect.filterOrFail(
      (rows) => Arr.isReadonlyArrayNonEmpty(rows),
      () => new LlmPriceVersionTakenError(Struct.pick(set, ['model', 'version'])),
    ),
  )
// getOne:     db.select().from(llmPrices).where(…).orderBy(desc(llmPrices.version)).limit(1)
// selectLatest: db.selectDistinctOn([llmPrices.model]).from(llmPrices).where(…)
//                 .orderBy(llmPrices.model, desc(llmPrices.version))
```
- Library: `onConflictDoNothing` `repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:485`; `selectDistinctOn` `repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:147`.
- `DbQuery.orDie` stands before the typed failure, since it turns every failure before it into a defect.
- In rows 6 and 8, `DbQuery.orDie` is piped on the step, never wrapped around it.

**Row 9**
```ts
const isSamePrice = Schema.toEquivalence(
  LlmPrice.mapFields(Struct.omit(['createdAt', 'id', 'version'])),
)
const firstVersion = 1

static readonly diff = (
  listed: ReadonlyArray<LlmListedPrice>,
  stored: ReadonlyArray<LlmPrice>,
): ReadonlyArray<LlmPriceFields> =>
  Arr.filterMap(listed, (price) =>
    Option.match(
      Arr.findFirst(stored, (row) => row.model === price.model),
      {
        onNone: () => Result.succeed({ ...price, version: firstVersion }),
        onSome: (row) =>
          isSamePrice(price, row)
            ? Result.failVoid
            : Result.succeed({ ...price, version: row.version + 1 }),
      },
    ),
  )
```

**Row 10**
```ts
static readonly decode = (
  markdown: string,
): Result.Result<ReadonlyArray<LlmListedPrice>, string>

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
readonly refresh: () => Effect.Effect<ReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>

const refresh = Effect.fn('RefreshLlmPriceUseCase.refresh')(function* () {
  const stored = yield* prices.selectLatest({ model: llmModels })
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
// around the refresh, after its layers are provided:
Effect.catchTag('LlmPriceVersionTakenError', ({ model }) =>
  Effect.fail(new LlmPriceRefreshOvertakenError({ model })),
)
// prints: stored claude-sonnet-5-5: input 2010, …     or: unchanged     or the refusal, exit 1
```

**Row 13**
```ts
version: integer().notNull(),
check('llm_prices_version_check', sql`${table.version} >= 1`),
uniqueIndex('llm_prices_model_version_index').on(table.model, table.version.desc().nullsFirst()),
```

**Row 14**
```ts
export class LlmPriceRefreshOvertakenError extends Data.TaggedError(
  'LlmPriceRefreshOvertakenError',
)<{ readonly model: string }> {
  override get [CliError.userMessage]() {
    return `Another refresh stored a price of ${this.model} first, so this one stored nothing. Run make llm-prices again: it stores what is still missing.`
  }
}
```
Library: `CliError.userMessage` `repos/effect/packages/effect/src/cli/CliError.ts:63-125`. `Command.run` prints it and fails again with the same error, so the process exits 1 with no stack trace; run.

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
- **Names:** `describe('refresh')`, `recordLlmPrices`, `describe('LlmPriceChanges.diff')`.
- **Comments:** the four that restated a helper go, and the meter's note is reworded.
- **New `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`**, an integration test, the atomicity case: two prices, the second refused by Postgres, and neither is stored.
- **The history's cases.** Every break in the last column was run on this revision and seen red. A case marked 6 lands in commit 6, the others in commit 5:

  | File | Case | Red when | Since the eighth |
  |---|---|---|---|
  | the table's integration test | refuses a version below 1 | the check is gone | as in the eighth |
  | the same | refuses a second row of a model's version | the index is not unique | as in the eighth |
  | the repository's integration test | (6) `insert` fails `LlmPriceVersionTakenError`, naming both, on a version the model already has, storing none | the insert is a plain one, or its empty answer goes unread | as in the eighth; in commit 5 the same insert dies |
  | the same | (6) `insert` dies on a price past the column's integer | every refusal is answered as the typed one | as in the eighth |
  | the same | `getOne` is the model's latest version, stored by a clock behind the first's | the read sorts by `created_at` | as in the eighth |
  | the same | `selectLatest` is the latest version of each model it names, and of no other | the where is dropped; the read sorts by `created_at` | the name (D2) |
  | `llm-price-changes.test.ts` | a model whose four prices equal its stored ones is left out; one row for each price that differs, with its next version; a model with none stored is held | the comparison is dropped: the two cases of an unchanged price fail | as in the eighth |
  | `refresh-llm-price.use-case.test.ts` | stores the listed prices that differ, **and asks for `[{ model: llmModels }]`** | the use case names `[llmModels[0]]`; the 35 integration cases stay green under it | changed (RC1): the double keeps the wheres it is handed |
  | the same | stores nothing of an unchanged price a rival replaces while the page is read | the page is read before the list | as in the eighth |
  | the same | stores nothing when no listed price differs | the comparison is dropped | as in the eighth |
  | the use case's integration test | the atomicity case | `transaction.run` is removed | as in the eighth |
  | the same | (6) fails `LlmPriceVersionTakenError` **with Sonnet's name and version 1** and stores no price when a rival stores one while the page is read | the use case re-raises another model; `transaction.run` is removed; `refresh` dies instead; the page is read before the list | changed (RC3) |
  | the same | two refreshes at once store one row of a changed price | the index is not unique | as in the eighth |
  | the command's integration test | (6) refuses, having stored nothing, when a rival stores a price first | `transaction.run` is removed (2 rows, not 1); the address is of a database without the table; `local` is dropped (2 rows); the refusal is built from a wrong model; either half of the sentence is cut; the command maps nothing or dies instead; the repository or the use case no longer fails typed | changed (D1, RC4, RC6) |

  The repository's integration test also gains "keeps the model's earlier price beside the new one", red over a table that keeps one row a model.
- **The case of two refreshes at once does not assert how the loser ends.** In 60 runs one always stored both prices and the other always failed with the typed error, but nothing in the case forces both to list before either stores. The new case beside it forces the order, so it holds that claim.
- **The error passing through the use case has no unit case:** over a double of the repository it would claim what the integration case shows on the real one (`behaviour-proven-at-its-lowest-level`).
- **Cases that go, and the case that still proves each claim** (`removed-case-leaves-its-claim-proven`). Each commit's message names its own:

  | Commit | Gone | Its claim is proven by |
  |---|---|---|
  | 3 | the toggle's cases in three settings' tests | `config-toggle.test.ts`; seen red |
  | 4 | the usage Store's test file and the old repository's | the new repository's `insert`, `sum` and `selectOne` cases; seen red with the cost lost, the where dropped, the order turned round. Which order the caller picks is the next row |
  | 4 | the usage Store's `getFirst`, that the read is in creation order | `llm-usage-period-calculator.test.ts`, which records the options with the where; seen red |
  | 4 | the period calculator's "a new period at now when none is open" | `llm-usage-period-state.test.ts` |
  | 5 | the price Store's inserts, and "of no price inserts nothing" | the repository's "mints the id and the time…"; the use case's "stores nothing when no listed price differs", seen red |
  | 5 | the price Store's and the repository's reads | "fails `LlmPriceNotFoundError`…", seen red with the where dropped, and the `selectLatest` case |
  | 5 | `decode`'s five cases "dies naming what it cannot read" | the same five as refusals of `decode`, and `LlmPricePageClient.read`'s "dies naming what the page it is answered lacks"; seen red |
  | 5 | `llm-price-policy.test.ts` and the refresher's test | `llm-price-changes.test.ts` and the use case's test |
  | 5 | every case on `update`; the table's "refuses a second row of a model through its unique index" | nothing: the change drops these behaviours |
  | 6 | commit 5's "dies on a version the model already has, storing none" | the typed case in its place, and "dies on a price past the column's integer" for a refusal that still dies; both seen red |

#### Docs and instructions

The final text of every line is in `usage-instructions-v9.diff` (12 files, +181 −203), for (a) of question 5. (b)'s patch changes a name in `ai.md`; (c)'s a sentence of `ai.md` and the phrase on `LlmPricesWhere` in `database.md`. The tests' rules are in Decision 16's diff alone. The interim texts of commit 1 are not in it, so they stand here word for word. `application/CLAUDE.md` holds 113 lines at the end.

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
| `:109-113` | 5 | "- The kernel's `Where.encode` turns a where of the model into Drizzle's filter (none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`, a `DateTime` → a `Date`), and `DbFilter.encode` renders it for a core-builder statement; orders by time share the kernel's `EntityOrder`, and a price's reads order by its `version`." |

Commits 2, 3 and 4 edit no `CLAUDE.md`. **`kernel/CLAUDE.md:28`** (commit 5): "(and, in user, its entity)". **`scripts/CLAUDE.md`** (commit 6; changed, review: RC9, RD3; 43 lines at the end): `:5`, "its tests mirrored under `__tests__/` and `__e2e__/`"; the last bullet, `:38`, "… so no unit test runs Alchemy, git or docker; a command that runs a module's service is also run through `Command.runWith` in `__e2e__/`, over the e2e run's Postgres and a stub of `fetch`. A test there imports `@app-template/kernel/data` and the `/testing/e2e` entries statically, which a command never does." Nothing changes at `:13`.

**Three texts are written twice,** once for each state (review: RC10):

| | After commit 5 | After commit 6 |
|---|---|---|
| `database.md`, Guards, "Insert of a next version" | the second insert is refused by the index and dies, its refresh rolled back whole | it gets no row back and fails `LlmPriceVersionTakenError`, "raised after the db package's die, which would make it a defect"; "`refresh-llm-price` prints that another refresh stored a price first and exits 1, `make` then 2" |
| `ai.md`, the price's paragraph | of two refreshes at once "the second dies" | the second stores nothing and says to run it again |
| `roadmap.md`, the daily run | "A refresh that loses a race to a rival fails with nothing wrong, and a rerun settles it: …" | "A refresh that loses a race to a rival stores nothing, says so and fails; a rerun settles it: whoever builds the schedule chooses whether it reruns by itself." |

**`docs/knowledge/`**

| File | Commit | Lines |
|---|---|---|
| `architecture.md` | 1 | `:32`, interim: "`user` and `identity` keep an older cut: `services/facade/`, and in `user` also `data/` and its model's `<Model>Store` over its repository; `usage` keeps of it `data/`, a `<Model>Store` over each repository there, and its price refresh in `services/facade/`"; `:92`; `:246`; `:331` and `:343`, paths alone |
| | 4 | `:232` (usage's insert), `:333`, `:343` (repository's name) |
| | 5 | `:31`, final; `:232` (the use case; one row a version); `:240`; `:331`, wording: "which dies on a page `LlmPricePage.decode(markdown)` refuses for a cell or a model it cannot read" |
| `glossary.md` | 1 | Facade, interim: "In user and identity, and in usage for its price refresh alone, the `services/facade/` folder, the module's open contract: …" |
| | 4 | Meter, Sum |
| | 5 | Price ("its model's latest version in `llm_prices` … A new price is a new version"); Facade, final ("In user and identity, …"); Policy; Store, Entity, Service role, Repository |
| | 6 | Refusal (changed, review: RD2): a write guard's refusal dies, "but a price's taken version ([database.md › Guards](../../../../knowledge/database.md#guards))" |
| `database.md` | 5 | `:20`, `:53-64`, `:92-100`, `:116`, `:135-137`, `:173-177`, `:191-211`, `:231-257`, whose list of usage's where types names `LlmPricesWhere` (changed, review: RD4); after `:299` a new bullet, "Insert of a next version", in its first state; `:445-448`, the entities' and repositories' integration tests. An update's examples name chat alone |
| | 6 | Guards' opening: a price's insert alone fails typed, and "Any other write whose `RETURNING` holds only the id …" (changed, review: RD5); the bullet in its second state (changed, review: RC5, RD1) |
| `ai.md` | 4; 5; 6 | `:138`; `:135`, `:145-152`: a model's price is its latest version, the earlier ones stay, the refresh lists the stored prices, then reads the page; of two at once the second stores nothing and says to run it again |
| `tooling.md` | 1 | `:107`, an adapter's suite sits in `__tests__/infra/adapters/` |
| | 5 | a new row "flow" for `application/<type>/<module>/__e2e__/use-cases/`; `:111`, "`apps/e2e/api/`: the journey, and the races and rollbacks proven through the api" |
| | 6 | a row "command" for `scripts/__e2e__/` |
| `testing.md` | 5 | after `:33`, the row "a use case's writes: a race or a rollback of them together, integration"; `:39`, "an integration test at the use case proves it, or, where none exists yet, a system test through the api"; `:69`, "an integration case on the repository or at the use case, or a system case through the api" |
| `roadmap.md` | 1, 3, 4, 5, 6 | each item in the commit that ends or moves it |

- `doc-lint` refuses `architecture.md:331`, `:333` and `:343` as soon as their files move, so their paths cannot wait.
- **Roadmap items that end,** by their first words, as the line numbers move with each commit: "`LlmPriceStatement.setColumns` copies by hand", "Drizzle 1.0.0-rc.6's `bulkInsert`", "`LlmUsageStore.create` returns", "The refresh kills `update`'s error", "A toggle read into an `Option` has three copies", "`LlmUsage`'s fields the insert alone writes", "The refresher's test asserts", "`LlmPriceRefresher.layer` closes", and the two of `L12` on usage's e2e files and `Types.Simplify`.
- **Reworded:** the price's `updated_at`, now `created_at`; the `compaction` answer, which now names `null` too; `LlmPricePageClient.read`'s missing tests, now the URL and a non-200 alone; the meter's literal costs, whose lines are `:172,192,219-264` at the end; every stale usage path; the two lines of `refresh-llm-price.command.ts`. The daily run's new end is in the table above.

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
  - Given Sonnet stored at an input price of 2,000 nanousd, when the page lists 2,010, then the listed price is stored as the next version.
  - Given Sonnet stored at the four prices the page lists, then nothing is stored.
  - Given a stored model the page lacks, then it is left alone.
- **A rival's refresh**, seam `refresh-llm-price.use-case.test.ts`, then its integration test
  - Given Sonnet stored at 2,000 and a page that lists 2,000, when a rival stores 2,010 while the page is read, then nothing is stored.
  - Given an empty table and a page of Haiku and Sonnet, when a rival stores Sonnet's first price while the page is read, then the refresh fails with `LlmPriceVersionTakenError`, and Haiku's price is not stored either.
- **What the operator reads**, seam `refresh-llm-price.command.e2e.ts`
  - Given an empty table and a page of Sonnet and Haiku, when a rival stores Haiku's price while the page is read, then `refresh-llm-price` refuses with "Another refresh stored a price of claude-haiku-5-5 first, so this one stored nothing. Run make llm-prices again: …", and the rival's row is the only one: Sonnet's, inserted first, is gone.
- **The latest price**, seam `llm-price.repository.e2e.ts`
  - Given Sonnet's version 1 stored by a clock an hour ahead of version 2's, when its price is read, then it is version 2, and both rows are stored.
  - Given also Haiku and a model the app no longer calls, when Sonnet's and Haiku's prices are read, then there is one for each of the two.
- **The refresh commits whole**, seam `refresh-llm-price.use-case.e2e.ts`
  - Given an empty table and a second price past the `integer` column, when Postgres refuses it, then the refresh dies and the first price is not stored.
- **A usage's reads**, seam `llm-usage.repository.e2e.ts`
  - Given Ada's usages of two periods and one of Bob's, when Ada's first period is summed, then only her two count.
  - Given the same rows, when every user's are summed from a time, then Bob's counts too and the earlier one does not.

#### Assumed

- `[N:ai] Assumed:` *As in the eighth.* several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement plus an empty-list branch. Pick (a), by `variation-is-a-value`: "A write that sets other values on each record is one call per record". That holds for inserts too, so the pick stands though no update is left. Its cost: the transaction stays, where one statement would commit whole by itself. Units: the repository's `insert` and the use case.
- `[N:ai] Assumed:` *As in the eighth.* the comparison is **`LlmPriceChanges.diff`**. Options: (a) that; (b) keep it in `LlmPricePolicy`, whose kind holds checks. Pick (a): `verb-marks-the-kind-of-work` names `diff` for what a comparison finds to store. The rule defines it as "what to create and what to update", which no longer matches word for word, as nothing is updated; the main session keeps that as a `Later` line. Units: the group, its test, the use case.
- `[N:ai] Assumed:` *As in the eighth.* **one list, printed as `stored`.** `diff` returns the prices to insert, `refresh` the rows it inserted, and `make llm-prices` prints `stored <model>: …` for each, or `unchanged`. Options: (a) that; (b) two lists, so the command still prints `created` for a new model and `updated` for a changed price. Pick (a): both are now the same write, and "updated" would no longer be true. Units: rows 9, 11 and 12, their tests. *Decided (part 287, answer 6).*
- `[N:ai] Assumed:` *As in the eighth.* **the repository's `insert` raises the typed error,** `LlmPriceVersionTakenError`. Options: (a) that; (b) the use case turns the defect into it. Pick (a): only the insert knows which refusal it met, and a use case that caught a defect would read the database's error itself. Units: rows 7, 8 and 11.
- `[N:ai] Assumed:` *As in the eighth.* **the refusal is told by an insert that answers no row:** `on conflict (model, version) do nothing`, with `returning`. Options: (a) that; (b) a plain insert, and the driver's error read: `UniqueViolation` with the constraint's name (`repos/effect/packages/effect/src/sql/SqlError.ts:146-161`), which would also serve. Pick (a): it is the "conditional insert under a unique index" the rule names, it reads its empty answer as chat's writes do, and no code repeats the index's name as text. I ran that the second insert waits for the first: after a commit it fails typed, after a rollback it stores. Units: row 8.
- `[N:ai] Assumed:` *As in the eighth.* **it carries `model` and `version`,** the key of the insert that failed. Its text reads "version 2 of the price of claude-sonnet-5-5 is taken". Options: (a) both; (b) `model` alone, all the command prints. Pick (a): a log of the error then names the record. Units: row 7.
- `[N:ai] Assumed:` *As in the eighth.* **the command turns it into its own refusal,** `LlmPriceRefreshOvertakenError`, in `scripts/llm-price/llm-price.model.ts`. Options: (a) that, the form `scripts/CLAUDE.md` gives a refusal; (b) the domain's error carries the CLI's sentence: one class fewer, but the domain would import `effect/cli` and name a make target; (c) the library's `CliError.UserError`, which no script uses, and which a test can tell apart only by its text. Pick (a). Its cost: two classes for one event, one a layer. Units: rows 12 and 14.
- `[N:ai] Assumed:` *Changed (review: D5).* **it exits 1.** Options: (a) 1, as every refusal of the scripts; (b) 0, as a rival has stored the prices; (c) the command runs the refresh again by itself. Pick (a): this run stored nothing, and the rival's page may have listed other prices, so a scheduled run must notice. Its cost: where the rival stored the same prices, exit 1 is an alarm with nothing wrong, and a refresh whose own page is the newer one is refused too, its rerun storing the newer price as the next version. `make` itself then exits 2. (c) is more added behaviour than you asked for. Units: row 12.
- `[N:ai] Assumed:` *As in the eighth.* **the sentence names one model,** the first whose version was taken, and `make llm-prices` as the way out. Options: (a) that; (b) every model taken, which needs the refresh to go on past its first refusal. Pick (a). Units: row 14.
- `[N:ai] Assumed:` *As in the eighth.* *decided (part 287, answer 6):* **`getOne` keeps its name** for a model's latest price, and the printed word is `stored`. The name of the other read follows question 5.
- `[N:ai] Assumed:` *As in the eighth.* **`getFirst` becomes `selectOne`** with a required order. Options: (a) `selectOne`; (b) keep the name. Pick (a). Units: the repository and the period calculator. Parts 98 and 107 say "a read of one orders nothing at its root". I read that as the read of one record by its key; `selectOne` here is the first of many usages.
- `[N:ai] Assumed:` *As in the eighth.* **the meter stays a role service.** Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser. Pick (a): no handler receives "record a usage".
- `[N:ai] Assumed:` *As in the eighth.* the toggle's reader is **`ConfigToggle.build`**. Options: (a) that, as `ConfigFields.build` beside it, which also returns `Config`s; (b) `ConfigToggle.whileOn`, which starts with no verb. Pick (a). Units: row 4, its test, the three settings.

#### Questions

**1. Answered: (a) (part 276, "OK"), and landed in `L4.38`.** A test over the real backend may enter at a service or a use case, in every module.

**2. Answered (a) in part 276, then overtaken by part 277.** No price is updated, so no rule needs the detail.

**3. Answered: yes (part 274).** The Intent's No-go on instruction lines is lifted for L4. Each `CLAUDE.md` line changes in the commit that makes it false. The cut in `principles/simplicity.md:65` and `data/models.md:33-34` is allowed and is commit 7 alone.

**4. Answered: (b), the `version` guard (part 287, "ok").** Decisions 9 and 10.

**5. `[Q:ai]` *Changed: three forms.* What is the read of the stored prices called, and what does it take?** Decision 13 has the three side by side.
- **(a) `selectLatest({ model: […] })`** (recommended; the main diff holds it): the refresh names the models it wants and gets the latest price of each. No rule changes. The verb is new among the repositories.
- **(b) `selectMany({ model: […] })`:** the same read under the usual verb. Its name does not say that older prices are left out, while chat's `selectMany` leaves nothing out.
- **(c) `selectLatest()`:** every model's latest price, no argument. It needs a yes to three more lines in the rule on repositories.

Do we take (a)?

#### Commits, in order

1. **Move the units that survive:** rows 1, 5 and 10 by path and key alone, their tests, `index.ts`, the interim texts. The Stores, `data/` and the refresher stay until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2, its two callers, the budget limiter's refusal case.
3. **One reader of a toggled setting:** row 4, row 5's bodies, chat's setting, the four tests. Its message names the toggle's removed cases and where they are proven. No `CLAUDE.md` line.
4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go. **It holds a transitional meter:** the meter reads the new `LlmUsageRepository` and still `LlmPriceStore`, and its test holds two stored prices of its own. Commit 5 rewrites both. The meter's test gains the timeout's cost and the insert that dies, and the period calculator's test loses its repeated row and records the read's order. Its message names that case as the proof of the order the Store's cases held.
5. **The prices, with their history** (changed, review: RC10): rows 7 to 9, 11 to 13, `decode`'s `Result` of row 10, the regenerated `init`, the atomicity case, the final texts of `application/CLAUDE.md`. A refresh that loses the race dies as a defect: the insert is a plain one, refused by the unique index. Its message names the removed cases (Tests) and the No-go lifted for `version` (Decision 9). The Store, entity, policy, refresher and update go. The table cannot be a commit of its own: today's code updates `updated_at`.
6. **The lost race answers with a sentence** (new, review: RC10): the conditional insert (row 8), `LlmPriceVersionTakenError` (row 7) and its place in the use case's type (row 11), the command's refusal (rows 12 and 14), the cases marked 6 and row 15, the lines of `scripts/CLAUDE.md`, `tooling.md` and the glossary, the second state of the three texts. 14 files, +250 −48. Its message names the typed answer as behaviour the owner asked for (Decision 11).
7. **The cut** of question 3 alone, as the owner allowed.

On a yes, each a commit of its own: Decision 16's `paths:` edit, best before commit 6; and, with (c) of question 5 alone, the detail of the rule on repositories.

#### Visible check

```
make review-rules BASE=main
make check            # migration-check in it
git grep -nE "LlmPriceStore|LlmUsageStore|LlmPriceRefresher|LlmPricePolicy|LlmModelPrice|LlmPriceSet|LlmPriceDiff|setColumns|DbOrder|usage/(data|adapters|services/facade)" -- ':!docs/tickets'   # nothing
make reset && make app-start   # the owner's: init changed
make llm-prices      # prints stored for each model; again: unchanged. Reads Anthropic's public page
```
In the copy, with both diffs applied, that `git grep` finds nothing.

#### Added behaviour (`behaviour-only-as-asked`)

No timeout, retry, cap or option is added.
- **The typed answer to a lost race, with its sentence and exit 1** (commit 6): asked (part 287, answer 2). Without it the refresh still stores nothing, but the operator reads a stack trace headed by the failed query (the review's run), and nothing says that running it again settles it.
- **The toggle's `false` for an unset key:** without it an unset toggle fails the start. Both forms have it today.
- **No limit where the environment holds no variable:** it comes with that default. Without it such a process fails at start.
- **The closed model at a price's insert:** today's Store has it. Without it a misspelt model is stored unseen.
- **A past price stays stored:** asked (part 277). Nothing reads it yet, and nothing deletes it; the table grows by a row per change.
- **The guard on `version`:** asked (part 287, answer 1). Without it the price is stored twice.
- **`getOne`'s not-found:** it exists today in the Store. Without it the meter cannot fall back to the code's price.

#### Size

By `git diff -M50` against the tree's code, with (a) of question 5.

| | Files, added and removed |
|---|---|
| Source, with `packages/config`, chat's setting, the table and `scripts` | 36 files, +640 −763 |
| The regenerated `init`, moved to its new folder | 2 files, +33 −17 |
| Tests | 31 files, +1,262 −1,434 |
| Docs and instructions | 12 files, +181 −203 |

Of this, commit 6 is +53 −11 of source, +165 −15 of tests and +32 −22 of docs and instructions.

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
- **`effect-module-for-the-shape` and `ConfigToggle`.** The rule's toggle clause (`.claude/rules/effect/modules.md:35-36`) tells an agent to write `Config.flatMap` with `Boolean.match` inline, while `ConfigToggle` now holds that. Two ends: the rule asks the project's instructions to name the reader, on the owner's word; or it stays found by the search `one-source-per-fact` asks for.
- **Chat's own places:** R15 (rows compared by `deepStrictEqual`) and R19 (the wrapping `DbQuery.orDie`) of the first review.
- R2's gap in `user-run-limit.test.ts` ends with `ConfigToggle`'s test.

#### What its `shaper` ran

In my copy, whose code outside `docs/tickets/` is that of `64d5737041`. The integration cases are usage's own, the two `llm` tables' and, from commit 6, the command's, over the project's migrations, on a `postgres:18-alpine` container I started, with TLS on, and removed.

| Commit | Unit cases | Integration cases | `make migration-check` |
|---|---|---|---|
| 1 | 550 | 30 | |
| 2 | 551 | 30 | |
| 3 | 548 | 30 | |
| 4 | 543 | 29 | |
| 5 | 541 | 32 | passes |
| 6 | 541 | 35 | passes |
| 7 | 541 | 35 | passes |
| 7 with (b)'s patch | 541 | 35 | passes |
| 7 with (c)'s patch | 541 | 35 | passes |

- **Every case passed.** In each row the type check, lint, format and `make doc-lint` are clean.
- **Red runs on this revision:** every break the table under Tests names; also the calculator asking for the newest first, and `read` answering an empty list instead of dying. On commit 5: a swallowed conflict, no transaction, an index not unique, one model in the list.
- **The two notes on Decision 10,** run through the use case: a rival's older price, then the same price, each followed by two reruns. The first rerun stores what is missing, the second nothing.
- **Decision 15's claim on `Effect.orDie`:** with the test file taken out, the type check, lint and the 99 unit cases of `scripts` pass. With the test in place, the type check refuses it too, in the test, at `error.model` (TS2339).
- **Two refreshes at once and the command in a real process:** the eighth revision's runs, not rerun. The insert and the command's code are the same.
- **The older page and the clock** (Decisions 10 and 14): the seventh revision's runs, not rerun.
- **One odd run,** on the sixth revision: seven usage cases that do not read a price failed once, and never again. I did not find the cause.
- **From earlier passes, not rerun:** Decision 1's checks of the `model` field, the ten environments, the dropped `Result`s, TS2379 for `userId: undefined`, the plans and the refused `group by`.
- **How the diffs apply.** `git apply --check` in the tree at `64d5737041` passes for `usage-shape-v9.diff`, `usage-instructions-v9.diff` and the two rule diffs, each alone. Each read patch applies over the first two; I applied both orders on exports of that commit, the rule diffs among them. I changed nothing in the tree.

#### Unverified

- `make check` whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code. The tests that talk to AWS are type-checked only.
- `make llm-prices` against the live page and a real stage.
- The command's integration test on the emulator's Postgres. Mine served TLS as the emulator does, since the command's client asks for it. The test's address drops the query of `databaseUrl`, such as `sslmode`, and relies on the client's own TLS setting.
- The driver's error as another way to tell the refusal: read, not built.
- How often two refreshes overlap: reasoned, not measured.
- The new instruction and rule lines, as they act on an agent, Decision 16's among them: no replay was run.
- The guards of Decision 10 left out are the review's runs, not mine.
