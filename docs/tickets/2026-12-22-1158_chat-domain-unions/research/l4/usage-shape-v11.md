The eleventh draft, drawn over `b045bb4956` (`L11.4`), its shape taken from the chat module as built there. The code diff also applies at `3edd060c15` (`L11.6`). Files: `usage-shape-v11.diff` (code and tests, 44 files, +1435 −1683), `usage-docs-v11.diff` (7 files, +125 −138; over `L11.6` take `usage-docs-v11-over-3edd060c15.diff`, +127 −141), `usage-rules-v11.diff` (3 files, +21 −21, not landed), `runs/`. No question is left; the `open` lines under Assumed stand as picked until the owner strikes one. All rows are still to build.

`Already there:` (neighbours at `b045bb4956`)

- `insert(model)`, `update(model, where?)`, `getOne`, `select`, one record or a list by overloads: `application/core/chat/infra/data/chat.repository.ts:39`, `:104`, `:136`; `run.repository.ts:84`, `:123`.
- `SchemaModel.generateMinted`, `Minted` (`packages/schema/schema-model.ts`), `SchemaRowCodec.encodeInsert` and `makeUpdate` (`packages/schema/schema-row-codec.ts:143`).
- A pure check that answers a `Result`: `RunLimitPolicy.ensureBelowLimit` (`application/core/chat/domain/run-limit/run-limit-policy.ts:10`), run by `Effect.fromResult` (`application/core/chat/services/run-limiter.ts:48`).
- `Where.encode` and `DbFilter.encode`; `DbTransaction.run`; the unique index `llm_prices_model_index`.
- Prices keep no history: part 333 stands ("one row a model … a refresh reading the stored prices and the page, inserting the missing and updating the changed"), not part 277, which it strikes.

`Decisions:` what is picked, its cost, what settles it.

1. **Both Stores and both entity files go; the two repositories take and answer the models.** Cost: usage's `data/` now imports its `domain/`, as chat's `infra/` does. Settled by parts 274 (answer 6), 354 and 383.
2. **The refresh's update is the list overload, not one call a record:** `prices.update(update, { updatedAt: [the times read] })`. One where for the list, the same kind as a Run's `{ status: [...] }`. Settled by part 354 (one or a list), part 387 (the where is optional and the caller's) and part 331 (`DbFilter.encode(table, Where.encode(where))`). Costs: a forgotten where compiles, and one unit and one integration case hold it; a row written by hand with microseconds (`now()`) never matches its own time, so its refresh dies each run (`runs/microsecond-time.txt`; only `make llm-prices` writes the table).
3. **The stored prices are read before the page.** So a price another refresh stores meanwhile is a lost race: it dies as a defect, stores nothing, exits 1. Settled by part 287 (answer 3), kept by part 333, and part 350 (no typed sentence).
4. **`LlmUsagePricing.createLlmUsage` on a line of its own, then `insert`.** The id and the time are generated right before it, after the period and the price are read, as `L11.5` asks of the chat. Settled by part 383 and the brief's name.
5. **A new price has no factory:** `new LlmPrice({ ...minted, ...price })` in the refresher, as a new chat is made in its controller, since copying decides no rule (`business-rule-is-pure`).
6. **The totals checks and the page's parse answer a `Result`,** as chat's checks do.
7. **The three on/off settings read through one `ConfigToggle.build`,** chat's Run limit included. Cost: what an operator sees changes (see "What a user or an operator can see"). Settled by part 274 (answer 5) and parts 230 and 231.
8. **`LlmPrice.model` is not closed to `LlmModel` at the insert.** It would add a run-time check nobody asked for, and the only producer is typed `LlmModel`. So D1 of L11's review (`InsertOf` accepts a field unnarrowed) is not met here: a `Later` line.
9. **`makeUpdate` stays as it is,** though after this step no production caller hands it a partial record (`git grep makeUpdate`: chat, Run and price, each whole). A swap to `encodeUpdate(model)(record)` would replace an accepted unit with chat's repositories as callers (`minimal-inside-each-unit`): a `Later` line, D5.
10. **Usage keeps `domain/`, `data/`, `services/`, `adapters/` and the `.service` suffix.** No strict clause on these files forbids it; the move is `Later`.

**Names**

| Unit | Was | Takes | Answers |
|---|---|---|---|
| `LlmUsagePricing.createLlmUsage` | `build` | the billed request, `{ minted, price }` | `LlmUsage`, whole |
| `LlmUsageTotalsPolicy.ensureBelowLimit` | `ensureBelow` | the totals, `{ limit, period }` | `Result<void, LlmUsageLimitReachedError>` |
| `LlmUsageRepository.select` | `selectOne`, and the Store's `getFirst` | `LlmUsagesWhere`, options with a required `limit` | a list |
| `LlmPriceRepository.getOne`, `select` | `selectOne`, `selectMany`, and the Store's `getOne`, `list` | `{ model }`; nothing | `LlmPrice`; every price |
| `ConfigToggle.build` | the pair of `Schema.Struct`s in each of three settings | the toggle's key, the setting | `Config<Option<A>>` |

**The flows**

*A refresh* (`services/facade/llm-price-refresher.service.ts`)

```ts
const current = yield* prices.select()
const listed = yield* page.read()

const { create, update } = LlmPricePolicy.diff(listed, current)
const creations = yield* Effect.forEach(create, (price) =>
  SchemaModel.generateMinted(LlmPrice).pipe(
    Effect.map((minted) => new LlmPrice({ ...minted, ...price })),
  ),
)

return yield* Effect.all({
  created: prices.insert(creations),
  updated: prices.update(update, {
    updatedAt: Arr.map(update, ({ updatedAt }) => updatedAt),
  }),
}).pipe(transaction.run)
```

```
refresh ──select()──▶ llm_prices        the prices and their updated_at
refresh ──read()──▶ pricing page        no transaction open
refresh ──BEGIN: insert(creations)──▶ llm_prices
        ──update … WHERE id = … AND updated_at IN (…)──▶ llm_prices
no row ──▶ defect, ROLLBACK, exit 1
```

*The meter bills a request* (`services/facade/user-llm-usage-meter.service.ts`)

```ts
const period = yield* periods.getCurrent(owner.userId)
const price = yield* prices.getOne({ model: billed.model }).pipe(/* no price: the defaults, with a warning, as today */)

const minted = yield* SchemaModel.generateMinted(LlmUsage)
const llmUsage = LlmUsagePricing.createLlmUsage(
  { ...billed, periodStartedAt: period.startedAt },
  { minted, price },
)
yield* usages.insert(llmUsage)
```

*A read: the user's open period* (`services/llm-usage-period/llm-usage-period-calculator.service.ts`)

```ts
const first = yield* usages.select(
  { createdAt: { from: openFrom }, periodStartedAt: { from: openFrom }, userId },
  { limit: 1, orderBy: EntityOrder.inCreationOrder },
)
```

**Units** (under `application/supporting/usage/` unless said; neighbours under `application/core/chat/` at `b045bb4956`)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/llm-usage-totals/llm-usage-totals-policy.ts` | both checks answer a `Result`; `ensureBelow` is `ensureBelowLimit` | `domain/run-limit/run-limit-policy.ts:10` |
| 2 | `services/facade/user-llm-usage-limiter.service.ts`, `…/llm-usage-global-budget-limiter.service.ts` | run the check by `Effect.fromResult`; read the repository | `services/run-limiter.ts:48` |
| 3 | `adapters/llm-price-page.client.ts` `LlmPricePage.decode` | answers a `Result`, its texts word for word; `read` runs it | row 1's; as a parse, first of its kind, searched: `static readonly decode` |
| 4 | `packages/config/config-toggle.ts` `ConfigToggle.build` | new | first of its kind, searched: `Config.flatMap` |
| 5 | `user-llm-usage-limit.ts`, `llm-usage-global-budget.ts`; chat's `infra/settings/user-run-limit.ts` | read through row 4; stay where they are | one another |
| 6 | `data/llm-usage.repository.ts` | `insert`, `select`, `sum` over the model; `data/llm-usage.entity.ts` and `services/llm-usage/` deleted | `infra/data/message.repository.ts:125`, `:137` |
| 7 | `domain/llm-usage/llm-usage-pricing.ts` | `createLlmUsage`, a whole `LlmUsage` | `domain/message/message-factory.ts:26` |
| 8 | `services/facade/user-llm-usage-meter.service.ts` | the flow above | `use-cases/ask-message.use-case.ts:76` |
| 9 | `llm-usage-period-calculator.service.ts`, `user-llm-usage-calculator.service.ts` | read the repository | `services/run-limiter.ts` |
| 10 | `kernel/data/data-where.ts` `Where.encode` | a `DateTime` in a list becomes its `Date`, as one in a range already does | its own range arm |
| 11 | `data/llm-price.repository.ts` | `insert`, `update`, `getOne`, `select` over the model; `data/llm-price.entity.ts` and `services/llm-price/` deleted | `infra/data/chat.repository.ts:86`, `:104`, `:129`, `:136` |
| 12 | `domain/llm-price/llm-price-policy.ts` `diff` | takes the stored models; `update` holds each stored price at its listed prices | itself, `:17` |
| 13 | `services/facade/llm-price-refresher.service.ts` | the flow above | `infra/data/run.repository.ts:84`, whose where a caller fills the same way |

No table, column or migration. `index.ts`, `scripts/llm-price/`, `apps/`, `openapi.json` and the api client are not in the diff.

**Signatures**

```ts
// domain/llm-usage-totals/llm-usage-totals-policy.ts · Result.fail, Result.void: repos/effect/packages/effect/src/Result.ts:316, :347
ensureBelowLimit(totals: Pick<LlmUsageTotals, 'costNanousd'>,
  { limit, period }: { limit: LlmUsageLimit; period: Pick<LlmUsagePeriod, 'endsAt'> }): Result.Result<void, LlmUsageLimitReachedError>
ensureBelowBudget(totals: Pick<LlmUsageTotals, 'costNanousd'>,
  { budget, term }: { budget: LlmUsageLimit; term: Pick<LlmUsageGlobalBudgetTerm, 'endsAt'> }): Result.Result<void, LlmUsageGlobalBudgetReachedError>
// callers: Effect.fromResult, Effect.ts:1964

// adapters/llm-price-page.client.ts · Result.all, Result.fromOption: Result.ts:1429, :453
LlmPricePage.decode(markdown: string): Result.Result<ReadonlyArray<LlmModelPrice>, string>

// packages/config/config-toggle.ts · Config.flatMap: Config.ts:269; Boolean.match: Boolean.ts:93
ConfigToggle.build<A>(toggle: string, setting: Config.Config<A>): Config.Config<Option.Option<A>>

// data/llm-usage.repository.ts
type LlmUsagesWhere = Types.Simplify<Pick<LlmUsage, 'userId'> & {
  readonly createdAt?: WhereRange<LlmUsage['createdAt']>
  readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
}>
type LlmUsageSumWhere = LlmUsagesWhere | {
  readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'>
  readonly userId?: never
}
insert: {
  <U extends LlmUsage>(usage: U): Effect.Effect<U>
  <U extends LlmUsage>(usages: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<U>>
}
select: (where: LlmUsagesWhere, options: SelectOptionsOf<'llmUsages'> & { readonly limit: number }) => Effect.Effect<ReadonlyArray<LlmUsage>>
sum: (where: LlmUsageSumWhere) => Effect.Effect<LlmUsageTotals>

// domain/llm-usage/llm-usage-pricing.ts · Match.valueTags: Match.ts:481
LlmUsagePricing.createLlmUsage(request: LlmBilledRequest,
  { minted, price }: { readonly minted: Minted<typeof LlmUsage>; readonly price: LlmTokenPrices }): LlmUsage

// data/llm-price.repository.ts · a filter's `in`: repos/drizzle/drizzle-orm/src/relations.ts:1585
type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>
interface LlmPriceUpdateWhere { readonly updatedAt: ReadonlyArray<LlmPrice['updatedAt']> }
insert: {
  <P extends LlmPrice>(price: P): Effect.Effect<P>
  <P extends LlmPrice>(prices: ReadonlyArray<P>): Effect.Effect<ReadonlyArray<P>>
}
update: {
  (price: LlmPrice, where?: LlmPriceUpdateWhere): Effect.Effect<LlmPrice>
  (prices: ReadonlyArray<LlmPrice>, where?: LlmPriceUpdateWhere): Effect.Effect<ReadonlyArray<LlmPrice>>
}
getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
select: () => Effect.Effect<ReadonlyArray<LlmPrice>>

// domain/llm-price/llm-price-policy.ts · Array.partition: Array.ts:4033; Schema.toEquivalence: Schema.ts:17876
LlmPricePolicy.diff(prices: ReadonlyArray<LlmModelPrice>, current: ReadonlyArray<LlmPrice>):
  { create: Array<LlmModelPrice>; update: Array<LlmPrice> }
```

`update` is one span whether it writes one price or a list (`Effect.fn` over `Effect.fnUntraced`, `Effect.ts:15318`, `:15189`), the form `L11.5` gave the chat's two. `LlmPriceRepository.getOne` raises its not-found from the read alone, and neither model has a constructor default on a stored column beyond its id and times, the other two points of `L11.5`.

**Examples** (each was seen to fail under a wrong body, `runs/wrong-bodies.txt`: 25 bodies, none stayed green)

- Seam `LlmUsageTotalsPolicy.ensureBelowLimit`. Given a spend a nanousd under the limit, Then it passes. Given one at the limit, Then `LlmUsageLimitReachedError`, renewing at the period's end.
- Seam `ConfigToggle.build`. Given the toggle unset or `false`, Then none, and the setting is never read. Given it `true` and no setting, Then it fails naming the setting's key alone.
- Seam `LlmUsagePricing.createLlmUsage`. Given a request with no answer, an id and a time, Then a `timeout` of no tokens at the estimated cost, `costEstimated` true, of that id and time.
- Seam `UserLlmUsageMeter.billTo`. Given a stored price of Sonnet, When an answered request of Sonnet is billed, Then one usage at that price. Given no price of the model, Then the cost at the defaults, and a warning naming the model.
- Seam `LlmUsageRepository.select`, on Postgres. Given two usages of an open period and an older one, When one is read in creation order, Then the period's earliest.
- Seam `LlmPriceRepository.update`, on Postgres. Given a price changed at another time than the where names, Then it dies and the row stays. Given a list, Then each row has its own prices, answered in the list's order.
- Seam `LlmPricePolicy.diff`. Given a stored price whose input price differs, Then it is under `update`, at the listed prices. Given an equal one, Then it is in neither list.
- Seam `LlmPriceRefresher.refresh`, on Postgres. Given two stored prices last changed on different days and a page that raises both, Then both are updated.
- The same seam. Given a rival that updates one price while the page is read, Then the refresh dies and changes none.
- The same seam. Given a new model and a changed price Postgres refuses, Then it dies and the new model has no price.
- Seam `Where.encode`. Given a list of `DateTime`s, Then `{ in: [their Dates] }`.
- Seam `LlmPricePageClient.read`. Given a page that lacks a model, Then it dies naming that model.

**Assumed** (the tag is the `shaper`'s proposal)

- `[N:ai] Assumed:` (`decided`, parts 331, 333, 387) **what stops a rival's price?** Picked: the caller's where over the times read. Touches rows 10, 11, 13. Other options: the guard inside the repository, taken from the price itself (against 387); one update a price, each with its own time (against the list of 354); no guard (against 331).
- `[N:ai] Assumed:` (`decided`, parts 333, 350) **does the command need an integration test of its own?** The ninth draft's Decision 15. Picked: no; the race and the rollback are proven at the refresher over Postgres (part 276, answer 1). Touches row 13. First of its kind among services, searched: `git ls-files 'application/**/__e2e__/**'`.
- `[N:ai] Assumed:` (`decided`, `L11.5`) **who generates the id?** The ninth draft's Decision 9. Picked: the caller, right before the write. Touches rows 7, 8, 13.
- `[N:ai] Assumed:` (`decided`, part 383, the built chat) **the form of a read.** The ninth draft's Decision 13. Picked: `select` and `getOne`. Touches rows 6, 9, 11.
- `[N:ai] Assumed:` (`open`) **must a read of usages state a limit?** Picked: yes, in the type, as a period's read without one loads a user's whole day. Touches rows 6, 9. Other option: optional, as chat's `select` has it.
- `[N:ai] Assumed:` (`open`) **where does the comparison of prices live?** Picked: `LlmPricePolicy.diff`, unchanged in name and place. Touches row 12. Other option: a group of its own, `LlmPriceChanges.diff`, as a policy elsewhere holds checks.
- `[N:ai] Assumed:` (`open`) **do usage's inserts take `InsertOf`?** Picked: no, the model itself, as neither model holds a relation to leave out. Touches rows 6, 11. Other option: the alias, for sameness with chat.
- `[N:ai] Assumed:` (`open`) **a copy read before the page and written after it.** Picked: yes, under its update time. Touches row 13 and one line of L11's new rule (below). Other option: read the prices again after the page, which the order of part 287 excludes.

The two pages of the architecture guide are indexes of articles; neither holds an answer to one of these, so none is cited.

**Rules the step changes** (`usage-rules-v11.diff`, 3 files, +21 −21; it applies after the code, the docs and L11's `domain-acts-rules-v5.diff`, and redraws none of that diff's edits). It lands on the owner's word; the code is green without it.

| Line | Edit | What the code costs until it lands |
|---|---|---|
| `update-takes-the-record-just-read` (`data/repositories.md`, strict; new in L11's diff) | its Applicability gains: a copy written under its update time as read may be older than a call to the outside | nothing before L11's diff lands, as today's `update-writes-only-what-it-changes` allows a whole write under a guard; once it lands without this line, the refresh breaks it on paper, with no write lost, as the where stops it |
| `application/CLAUDE.md`, usage's folders; what `data/` may import | the entities and `data/`'s ban on importing `domain/` are user's alone | an agent told usage's `data/` imports no `domain/` would undo rows 6 and 11 |
| `application/CLAUDE.md`, "Data", and the lines on Stores and `SchemaRowCodec` | chat's and usage's repositories in one line; entity, `Keyed` and Store are user's; `setColumns` goes, as no code has it | an agent could add a Store or an entity to usage |
| `kernel/CLAUDE.md`, where an entity sits | "in user" | the same |

L11's lines that usage's code also needs, already in its diff: what an insert takes, `create<What>` in a rule group, `select`, `ensure…` handing back nothing.

**What each added thing is for** (`behaviour-only-as-asked`)

| Added | Asked by | Lost without it |
|---|---|---|
| `ConfigToggle` | part 274, answer 5 | three copies of one reading of a toggle |
| the refresh's where, `LlmPriceUpdateWhere` | parts 331, 333 | the later of two refreshes writes over the other unseen |
| the `DateTime` in a list, `Where.encode` | needed by the line above | the refresh of a changed price fails; two cases show it |
| `insert` and `update` of one or a list | part 354 | — |
| the refresher's integration file | part 276, answer 1 | the race and the rollback are proven by nothing |

**What a user or an operator can see.** A user: nothing. An operator: (1) a refresh that loses a race stores nothing and exits 1, where it wrote over the other; (2) a toggle left unset, with no other variable, is no limit, where the process failed to start; (3) a toggle on with its setting missing or wrong names that key alone, once.

**Visible check:** `bun --bun vitest run --project unit application/supporting/usage packages/config kernel/data` passes, and `git grep -nE 'LlmPriceStore|LlmUsageStore|LlmPriceEntity|LlmUsageEntity|LlmPriceStatement' -- application scripts kernel docs/knowledge` prints nothing. The build's session also runs `make test-e2e`, which this draft may not.

**Commits** (each checked alone in a copy: type check, lint, format, unit tests, `make doc-lint`, all exit 0)

| # | Commit | Holds | Size | Unit tests |
|---|---|---|---|---|
| 1 | `:recycle: refactor` Answer usage's checks as results | rows 1 to 3 | 7 files, +205 −150 | 566 |
| 2 | `:recycle: refactor` Read each toggled setting one way | rows 4, 5; its message names what an operator sees | 9 files, +156 −217 | 563 |
| 3 | `:recycle: refactor` Store usages as whole models | rows 6 to 9 | 17 files, +485 −682 | 558 |
| 4 | `:recycle: refactor` Refresh prices as whole models | rows 10 to 13, and the docs | 15 files, +614 −659; docs, 7 files | 554 |
| 5 | `:memo: docs` | the rules, on the owner's word, after L11's | 3 files, +21 −21 | — |

The docs land whole with commit 4, as most of their sentences speak of both repositories at once; cost: between commits 3 and 4 they still name `LlmUsageStore`. The count of unit tests falls as the two Stores' suites and the repeated toggle cases go; what they claimed is held by the repositories' integration cases and by `ConfigToggle`'s.

**Size:** one module with its callers; one build holds it.

**For `Later`**

- `usage` and `user` keep the older layout (`services/`, `data/`, `.service`): to the roadmap.
- D1: `InsertOf` takes a field's type from the select variant, so a field the insert variant narrows is refused only at run time (`packages/schema/schema-model.ts:32`). Usage does not meet it, as `LlmPrice.model` stays text.
- D5: `makeUpdate` and `keepWritten` serve a partial record no production caller hands them any more; `encodeUpdate(model)(record)` would take their place (`packages/schema/schema-row-codec.ts:143`, `:85`).
- D4: the body of `insert` now stands in five repositories (chat, message, Run, usage, price). `SchemaRowCodec.insertWith` waits for the owner. The review's reason that the price's insert cannot take it, as it reads its rows back, no longer holds.
- A bare `DateTime` in a where becomes a bare `Date`, which Drizzle's relational filter renders as no condition. The tenth draft ran it; no caller asks it.
- The six places of "Where today's `usage` already departs" stay roadmap items; the docs diff moves their line numbers. The roadmap's line on a daily run of `make llm-prices` gains that a lost race then gets its sentence, and five items the step ends are struck.

**Unverified:**

- The system tests of `apps/e2e` and `make check` were not run (not allowed here). `git diff --name-only` shows `apps/`, `openapi.json` and the api client untouched, no more.
- The integration cases ran on a Postgres 18 of the draft's own, through a test setup of its own, not on `make test-e2e`'s stage: 40 of 40, over `b045bb4956` and over `3edd060c15`.
- `make llm-prices` was not run, so its printed defect and exit code 1 on a lost race are read from the code. Two refreshes at once were run: in each of three cases one stored and the other died, no price doubled (`runs/two-refreshes-at-once.txt`).
