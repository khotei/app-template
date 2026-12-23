# The draft Shape of L4 (`usage`), as its `shaper` returned it

The report of the `shaper` (`opus high`, 271,988 tokens, about 14 minutes) on 2026-12-23, at
`c0d2d69c85`, kept whole and unedited so that no session has to hold it. It is a draft: no
review has read it and the owner has not settled it. The code it speaks of ("the copy", "the
draft") is kept beside this file as `usage-draft.diff`, which applies to that commit
(`git apply --check`); the copy itself sits in a scratch directory that a restart clears.

---

### Shape

One Shape covers `usage`, and one `implementer` builds it. I wrote the draft's code in a copy outside the tree and ran it. The code blocks below are from that copy.

**Output.** `application/supporting/usage/` takes chat's layout: `domain/`, `use-cases/`, `services/`, `infra/{data,adapters,settings}`.
- Its two repositories take and answer models.
- The price refresh is a use case.
- The checks are `Result`s.
- The settings read their dollars only when the toggle is on.
- Gone: both Stores, both `*.entity.ts`, `services/facade/`, the `.service` suffix, the role `Refresher`.
- Unchanged: routes, tables, stored rows, refusals, limits, `GET /usage`, and what `make llm-prices` prints.

#### Already there

A rule already holds in these places, so they stay as they are.

- **`domain/`**
  - The models of all eight folders keep their fields. `LlmUsage` gets one type beside it (row 3).
  - `LlmUsage` is no union: every column is filled for an answered call and for a timeout (part 236).
  - `LlmUsageCost`, `LlmBilledRequest`, `llmPriceDefaults`, `domain/index.ts` and the three `<Model>State` groups stay. `application/CLAUDE.md` admits `<Model>State` for usage.
  - Part 134 (the domain's folders) asks no move: each group over several models already sits in the folder its name starts with.
- **`services/`**
  - The flows of `UserLlmUsageCalculator`, `UserLlmUsageLimiter`, `LlmUsageGlobalBudgetLimiter`, `LlmUsagePeriodCalculator` and `UserLlmUsageMeter` stay. Only their paths, keys and repository calls change.
- **`adapters/`**
  - `LlmPricePage.decode` and `LlmPricePageClient.read` keep their bodies.
- **Outside the module**
  - `kernel/data/llm/` and its constraint cases stay (`kernel/data/__e2e__/llm/llm-price.table.e2e.ts:21`, `llm-usage.table.e2e.ts:31`).
  - `apps/`, chat, `application/package.json`, every `tsconfig.json` and the rules' `paths:` need no edit. `make review-rules` on the new paths lists the same data and test rules as on the old ones.

#### Decisions

1. **The refresh is a command, so it is a use case.** `command-runs-in-its-use-case` (strict) wins over the role `Refresher`. `RefreshLlmPriceUseCase` is named for its command, `refresh-llm-price`. Cost: the role leaves the list in `application/CLAUDE.md` and in the glossary (Q1).
2. **The list and the comparison leave the transaction.** The same rule says a group of writes reads no record its checks judged. By reading, nothing is lost: the list took no lock, the unique index on `model` refuses a rival's second row, and an update that finds no row dies.
3. **First of its kind: an atomicity case for a use case at module level**, `__e2e__/use-cases/`. Searched: `git ls-files 'application/**/__e2e__/**'`, which holds only repositories. `backend-behaviour-proven-on-the-backend` (strict) asks for it, and usage has none today. No api route reaches the refresh, so chat's seam (`apps/e2e/api/chat.e2e.ts:162`) cannot serve.
4. **What an operator sees change**, both settings (parts 230, 231):

   | Environment | Today | After |
   |---|---|---|
   | toggle `true`, dollars missing or wrong | the error names the toggle, then the dollars | names the dollars alone |
   | toggle `yes`, `TRUE` or `1` | names the toggle twice | names it once |
   | no variable at all (`ConfigProvider.fromEnv({ env: {} })`) | fails at start | no limit |

   Every other environment I tried gives the same value before and after.
5. **An update writes all four token prices, even if one changed**, as today. `update-writes-only-what-it-changes` could be read against it. The four are one listed price, and `LlmPrice`'s update variant requires all four: a partial set did not compile.
6. **No data-model row, and no case of a kind never deferred.** No table, column, migration or wire shape changes.

#### Rows

| # | Unit (under `application/supporting/usage/`) | Change | Neighbour |
|---|---|---|---|
| 1 | `services/{user-llm-usage-calculator,user-llm-usage-limiter,llm-usage-global-budget-limiter,llm-usage-period-calculator,user-llm-usage-meter}.ts` | moved; keys `…/usage/services/<Class>`; read the repositories in place of the Stores | `application/core/chat/services/run-limiter.ts:18` |
| 2 | `domain/llm-usage-totals/llm-usage-totals-policy.ts` | both checks return a `Result`; the limiters call `yield* Effect.fromResult(…)` | `application/core/chat/domain/run-limit/run-limit-policy.ts:10`, `run-limiter.ts:48` |
| 3 | `domain/llm-usage/llm-usage.model.ts` | adds `LlmUsageFields`, which `LlmUsagePricing.build` returns | `application/core/chat/domain/run/run.model.ts:128` |
| 4 | `infra/settings/{user-llm-usage-limit,llm-usage-global-budget}.ts` | moved; the union of two shapes becomes `Config.flatMap` | `application/core/chat/infra/settings/user-run-limit.ts:16` |
| 5 | `infra/data/llm-usage.repository.ts` | speaks models; `LlmUsageStore` and `llm-usage.entity.ts` go | `application/core/chat/infra/data/chat.repository.ts:34`, `run.repository.ts:56` |
| 6 | `infra/data/llm-price.repository.ts` | speaks models; `LlmPriceStore`, `llm-price.entity.ts` and `setColumns` go | `chat.repository.ts:71-90` |
| 7 | `domain/llm-price/llm-price-changes.ts` | `LlmPricePolicy.diff` → `LlmPriceChanges.build` | `application/core/chat/domain/chat-context/chat-context-builder.ts:17` |
| 8 | `use-cases/refresh-llm-price.use-case.ts` | `LlmPriceRefresher` → `RefreshLlmPriceUseCase` | `application/core/chat/use-cases/ask-message.use-case.ts:48,58` |
| 9 | `infra/adapters/llm-price-page.client.ts` | moved; its key | `application/core/chat/infra/adapters/chat-assistant.llm.ts` |
| 10 | `index.ts` | the same names from the new paths; `RefreshLlmPriceUseCase` for `LlmPriceRefresher` | `application/core/chat/index.ts` |
| 11 | `scripts/llm-price/refresh-llm-price.command.ts:16-30` | the use case's name | itself |

**Row 2**
```ts
static readonly ensureBelow = (
  totals: Types.Simplify<Pick<LlmUsageTotals, 'costNanousd'>>,
  { limit, period }: {
    readonly limit: LlmUsageLimit
    readonly period: Types.Simplify<Pick<LlmUsagePeriod, 'endsAt'>>
  },
): Result.Result<void, LlmUsageLimitReachedError> =>
  totals.costNanousd >= limit
    ? Result.fail(new LlmUsageLimitReachedError({ renewsAt: period.endsAt }))
    : Result.void
// ensureBelowBudget: the same form over { budget, term } and LlmUsageGlobalBudgetReachedError
```
`Result.void` is at `repos/effect/packages/effect/src/Result.ts:347`, `Effect.fromResult` at `Effect.ts:1964`.

**Row 3**
```ts
export type LlmUsageFields = Types.Simplify<
  Omit<(typeof LlmUsage)['insert']['~type.make.in'], 'createdAt' | 'id'>
>
```

**Row 4** (the budget is the same over `GLOBAL_BUDGET_PER_DAY_ENABLED` and `GLOBAL_BUDGET_PER_DAY_USD`)
```ts
const UserLlmUsageLimitEnabled = Schema.Boolean.pipe(
  Schema.withDecodingDefault(Effect.succeed(false)),
)
static readonly layerFromConfig = Layer.effect(
  this,
  Config.schema(UserLlmUsageLimitEnabled, 'USER_SPEND_LIMIT_ENABLED').pipe(
    Config.flatMap((isEnabled) =>
      Bool.match(isEnabled, {
        onFalse: () => Config.succeed(Option.none<LlmUsageLimit>()),
        onTrue: () =>
          Config.schema(LlmUsageLimitFromUsd, 'USER_SPEND_LIMIT_USD').pipe(
            Config.map((limit) => Option.some(limit)),
          ),
      }),
    ),
  ),
)
```
`Config.flatMap` is at `repos/effect/packages/effect/src/Config.ts:269`, `Config.schema` at `:870`, `Boolean.match` at `Boolean.ts:93`. The user limit's comment keeps its fact about a Lambda's init and Alchemy's config hook.

**Row 5**
```ts
export type LlmUsageWhere = Types.Simplify<
  Pick<LlmUsage, 'userId'> & {
    readonly createdAt?: WhereRange<LlmUsage['createdAt']>
    readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
  }
>
export type LlmUsagesWhere =
  LlmUsageWhere | { readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'> }

readonly insert: (fields: LlmUsageFields) => Effect.Effect<LlmUsage>
readonly sum: (where: LlmUsagesWhere) => Effect.Effect<LlmUsageTotals>
readonly selectOne: (
  where: LlmUsageWhere,
  options: SelectOptionsOf<'llmUsages'>,
) => Effect.Effect<Option.Option<LlmUsage>>
```
`LlmUsagePeriodCalculator` calls `selectOne` with `{ orderBy: EntityOrder.inCreationOrder }`, as `application/core/chat/services/chat-context-reader.ts` does. A `userId` of the model's type keeps out the `{ userId: {} }` that Drizzle renders as no condition.

**Row 6**
```ts
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>
export type LlmPriceUpdateWhere = Types.Simplify<Pick<LlmPrice, 'id'>>

readonly insert: (fields: LlmPriceFields) => Effect.Effect<LlmPrice>
readonly update: (
  set: LlmTokenPrices,
  where: LlmPriceUpdateWhere,
) => Effect.Effect<Pick<LlmPrice, 'updatedAt'>>
readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
readonly selectMany: () => Effect.Effect<ReadonlyArray<LlmPrice>>
```
- `selectMany` takes no where: it is the catalogue's one whole reader, which `repository-question-is-a-where` allows.
- `update` sets `Struct.omit(made.row, ['id'])`.
- Prices stay on the core builder, as `relations` holds no `llmPrices`.

**Row 7**
```ts
static readonly build = (
  listed: ReadonlyArray<LlmModelPrice>,
  stored: ReadonlyArray<LlmPrice>,
) => { … return { create, update } }
// create: LlmModelPrice[]; update: LlmPrice[], each the next value, new LlmPrice({ ...row, ...price })
```
It uses `Arr.partition` with a `Result` (`repos/effect/packages/effect/src/Array.ts:4033`, successes first).

**Row 8**
```ts
readonly refresh: () => Effect.Effect<{
  readonly created: ReadonlyArray<LlmPrice>
  readonly updated: ReadonlyArray<LlmPrice>
}>

const storePrices = Effect.fnUntraced(function* ({ create, update }: {…}) {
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
  return yield* storePrices(LlmPriceChanges.build(listed, stored))
})
```
`layer` closes `LlmPriceRepository.layer`, `DbTransaction.layer` and `LlmPricePageClient.layer`; `HttpClient` stays open, as today.

**Tests.** They mirror the new paths.
- Both Store test files go. Their cases (id and times minted, `updatedAt` moved, a model the app no longer calls) move to the repositories' e2e.
- `firstUsage` in `llm-usage.test-fixture.ts` becomes an `LlmUsage`, and the doubles answer models.
- The policy's tests become synchronous.
- New: `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts`.

**Docs and instructions, each in the commit that makes the line false**
- `application/CLAUDE.md`, now exactly at its 120 lines: the layout, imports, roles, settings, codec and Data bullets name `user` alone where they name `user` and `usage`.
- `kernel/CLAUDE.md`: "in user and usage, its entity".
- `docs/knowledge/architecture.md`: `:32`, `:92`, `:232`, `:240`, `:246`, `:331`, `:333`, `:343`.
- `docs/knowledge/database.md`: near `:53`, `:64`, `:92`, `:110-140`, `:173`, `:231-250`.
- `docs/knowledge/ai.md:136-150`.
- `docs/knowledge/glossary.md`: Meter, Sum, Store, Entity, Facade, Service role, Policy, Repository.
- `docs/knowledge/roadmap.md`:
  - items that end: `:700` (`setColumns`), `:916` (`create`'s answer), the refresher's `orDie` (cites `:44` of its file), the refresher's test (`:1051`), and usage's parts of the two L12 items (`:1138`, `:1142`)
  - items reworded: `:787`, `:980`, `:1100`
  - stale usage paths in the rest

#### Examples

- **The spend check**, seam `llm-usage-totals-policy.test.ts`
  - Given a limit of $1, when the spend is 999,999,999 nanousd, then `Result.void`.
  - Given the same limit, when the spend is exactly $1, then it fails with `LlmUsageLimitReachedError`, renewing at the period's end.
- **The settings**, seam `infra/settings/*.test.ts`
  - Given the toggle `true` and no dollars, when the layer builds, then the error's one path is `USER_SPEND_LIMIT_USD`.
  - Given the toggle `false` and dollars `abc`, then no limit.
- **What a refresh changes**, seam `llm-price-changes.test.ts`
  - Given Haiku stored at an older output price and no Sonnet, when both are listed, then Sonnet is created and Haiku updated.
  - Given a stored model the page lacks, then it is left alone.
- **The refresh commits whole**, seam `refresh-llm-price.use-case.e2e.ts`
  - Given an empty table and a second price past the `integer` column, when Postgres refuses it, then the refresh dies and the first price is not stored.
- **A usage's reads**, seam `llm-usage.repository.e2e.ts`
  - Given Ada's usages of two periods and one of Bob's, when Ada's first period is summed, then only her two count.
  - Given the same rows, when every user's are summed from a time, then Bob's counts too and the earlier one does not.

#### Assumed

- `[N:ai] Assumed:` several new prices are **one insert each**, inside the transaction.
  - Options: (a) one a call, units `LlmPriceRepository.insert` and the use case; (b) a list in one statement, as today, the same units plus an empty-list branch.
  - Pick (a), chat's form. Cost: at most two statements in place of one.
- `[N:ai] Assumed:` the comparison is named **`LlmPriceChanges.build`**.
  - Options: (a) that, a `<Model><Value>` group; (b) keep `LlmPricePolicy.diff`, whose verb is not in the Policy's list.
  - Pick (a). Both touch the group, its test and the use case.
- `[N:ai] Assumed:` an update names its price **by `id`**, not by `model`.
  - Options: (a) `id`, as chat's `RunUpdateWhere`; (b) `model`, as today, which needs a second key for `makeUpdate`.
  - Pick (a). The second read of each updated price goes.
- `[N:ai] Assumed:` **`getFirst` becomes `selectOne`** with the order as an option.
  - Options: (a) `selectOne`, touching the repository and the period calculator; (b) keep the name.
  - Pick (a), from `repository-question-is-a-where`.
- `[N:ai] Assumed:` **the meter stays a role service**, not a use case.
  - Options: (a) stay; (b) a use case, touching the meter, chat's two use cases and its summariser.
  - Pick (a): no handler receives "record a usage", and `application/CLAUDE.md` names the role `Meter`.
- `[N:ai] Assumed:` **the use case's `layer` still closes the page client**, as the refresher's did.
  - Options: (a) keep; (b) leave it open, touching the use case and the script.
  - Pick (a). A form clause of `unit-closes-over-its-own-dependencies` may ask for (b); roadmap `:1100` already holds the question.

#### Questions

1. `[Q:ai]` The refresh becomes `RefreshLlmPriceUseCase`, and `Refresher` leaves the closed list of roles, as no unit holds it any more. I recommend yes: the strict rule names this case. Do we do it?
2. `[Q:ai]` `one-source-per-fact` says "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy". After row 6 no code keeps such a list. I recommend cutting that line in the last commit. Do we cut it?

#### Commits, in order

Each is green and carries its docs lines.

1. **Move the units that survive:** rows 1, 4 and 9 by path and key alone, their tests, `index.ts`. The Stores, `data/` and the refresher stay where they are until commits 4 and 5.
2. **The spend checks as `Result`s:** row 2 and its two callers.
3. **The two settings:** row 4's body and the expected paths of its tests.
4. **`LlmUsageRepository` over the model:** rows 3 and 5, its four readers, the fixture; its Store and entity go.
5. **The prices:** rows 6, 7, 8 and 11, the atomicity case; the Store, entity, policy and refresher go; Q2's line.

#### Visible check

```
make review-rules BASE=main
make check
git grep -nE "LlmPriceStore|LlmUsageStore|LlmPriceRefresher|setColumns|usage/(data|adapters|services/facade)" -- ':!docs/tickets'   # nothing
make llm-prices      # on a started stage: prints created, updated or unchanged; reads Anthropic's public page
```

#### Added behaviour (`behaviour-only-as-asked`)

No timeout, retry, cap, check or option is added.
- **The toggle's `false` for an unset key:** without it an unset toggle fails the start. Today's union had the same default.
- **No limit where the environment holds no variable:** it comes with that default. Without it such a process fails at start, as today.
- **`getOne`'s not-found:** it exists today in the Store. Without it the meter cannot fall back to the code's price.

#### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with the script | 30 | 537 | 683 |
| Tests | 22 | 679 | 1,070 |
| Docs and instructions | about 7 | 100 to 150 together | |

The first two rows are `git diff --shortstat -M50` over the draft in my copy. The docs row is a guess from the lines listed above. `usage` goes from 1,743 to 1,238 source lines and from 2,167 to 1,776 in tests (a file added or removed whole counts in full). It fits one Shape, so there are no Map rows.

#### Where today's `usage` already departs in a way someone could see

This step ends the first two. The rest are on the roadmap, and I recommend leaving them there: each fix changes behaviour.

- **Ended:** a toggle on without its dollars blames the toggle first. `services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts:12`, `services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts:12`. Run.
- **Ended:** an environment with no variable at all fails the start instead of setting no limit. Same lines. Run.
- **A usage can count in no period.** A row stamped with its old period but inserted a minute after that period ended was summed nowhere: the user's spend read 0 two minutes after the end. `services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts:28-32`. Run on Postgres. The roadmap (`:968`) calls it "claimed"; it is now shown.
- **A billed `compaction` answer leaves no row.** `LlmUsage.outcome` refuses that stop reason, which `@effect/ai-anthropic` declares, and the meter dies on a refused one. `domain/llm-usage/llm-usage.model.ts:25-34`. The refusal was run; the meter's death was read.
- **A page cell of `$0 / MTok` stores a free model.** `adapters/llm-price-page.client.ts:25`. Run.
- **The page's columns are read by position.** With two headers swapped, the prices came back under the wrong names with no error. `adapters/llm-price-page.client.ts:18-23`. Run.
- **A model's first row wins.** With Haiku's "over 100,000 tokens" row listed first, its price was taken. `adapters/llm-price-page.client.ts:105-107`. Run.
- **A price read that fails loses the billed row.** Only a missing price falls back to the code's. `services/facade/user-llm-usage-meter.service.ts:71-79`. Read, not run.

### What I ran

The copy is a `git archive` of `c0d2d69c85` without `repos/` and `docs/`. The draft is still there, for the implementer to read: `/private/tmp/claude-501/s/081770698815/scratchpad/probe/application/supporting/usage`.
- The type check over every workspace is clean, and `bun lint` over usage and `scripts` finds nothing.
- Unit tests: 541 passed over the whole copy.
- E2e of usage and of the two `llm` tables: 29 passed, on a `postgres:18-alpine` container I started and removed.
- With `transaction.run` taken out, the atomicity case fails, as it should.
- I changed nothing in the tree. `git status` there shows `request.md` modified, which is not mine.

### Unverified

- `make check` as a whole, `make test-e2e` on the emulator, and `apps/e2e` over the new code.
- That each of the five commits is green alone: I checked only the end state.
- `make llm-prices` against the live page and a real stage.
- That a rival refresh does no new harm with the list outside the transaction (Decision 2): reasoned, not raced.
- The docs' line numbers may shift as earlier commits edit the same files.
- No reviewer has read the draft's tests against the rules under `tests/`.
