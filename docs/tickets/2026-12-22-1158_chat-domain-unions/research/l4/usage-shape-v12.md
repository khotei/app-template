The twelfth draft: the eleventh with its review's ends built in (`usage-shape-v11-review.md`; `L4.157`), drawn over `1477e821b7`, its shape taken from the chat module as built there (`L11.5`). Files: `usage-shape-v12.diff` (code and tests, 47 files, +1547 −1726), `usage-docs-v12.diff` (7 files, +135 −152), `usage-rules-v12.diff` (3 files, +28 −26, not landed), `commits/commit-1.diff` to `commit-4.diff` (the first two again, cut into the commits below), `runs/`. No question is left; the one `open` line under Assumed stands as picked until the owner strikes it. All rows are still to build.

`Already there:` (neighbours at `1477e821b7`)

- `insert(model)`, `update(model, where?)`, `getOne`, `select`, one record or a list by overloads: `application/core/chat/infra/data/chat.repository.ts:39`, `:109`, `:139`; `run.repository.ts:90`, `:127`. Each insert takes its `<Model>Insert` (`chat.repository.ts:16`, `run.repository.ts:12`, `message.repository.ts:19`).
- `SchemaModel.generateMinted`, `Minted` (`packages/schema/schema-model.ts`), `SchemaRowCodec.encodeInsert` and `makeUpdate` (`packages/schema/schema-row-codec.ts:143`).
- A pure check that answers a `Result`: `RunLimitPolicy.ensureBelowLimit` (`application/core/chat/domain/run-limit/run-limit-policy.ts:10`), run by `Effect.fromResult` (`application/core/chat/services/run-limiter.ts:48`).
- `Where.encode` and `DbFilter.encode`; `DbTransaction.run`; the unique index `llm_prices_model_index`.
- Prices keep no history: part 333 stands ("one row a model … a refresh reading the stored prices and the page, inserting the missing and updating the changed"), not part 277, which it strikes.

`Decisions:` what is picked, its cost, what settles it.

1. **Both Stores and both entity files go; the two repositories take and answer the models.** Cost: usage's `data/` now imports its `domain/`, as chat's `infra/` does. Settled by parts 274 (answer 6), 354 and 383.
2. **The refresh updates each price under its own time, one call a price:** `Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] }))`. Settled by the review (R1, D1), `concurrent-rule-is-a-guard-in-the-write`, part 387 (the where is the caller's) and part 331 (`DbFilter.encode(table, Where.encode(where))`). One where for the whole list let a rival's write pass when its new time equalled another price's read time. The time is a list of one, as a bare `DateTime` in a relational where becomes no condition (see `Later`). The list overload of `update` stays on the repository with its cases and no production caller (part 354). Costs: one repository span a price; a forgotten where compiles, and one unit and three integration cases hold it; a row written by hand with microseconds (`now()`) never matches its own time, so each refresh that changes its price dies, where today's code heals the row (`runs/microsecond-time.txt`; only `make llm-prices` writes the table).
3. **The stored prices are read before the page.** So a price another refresh stores meanwhile is a lost race: it dies as a defect, stores nothing, exits 1. Settled by part 287 (answer 3), kept by part 333, and part 350 (no typed sentence).
4. **`LlmUsagePricing.createLlmUsage` on a line of its own, then `insert`.** The id and the time are generated right before it, after the period and the price are read, as `L11.5` asks of the chat. Settled by part 383 and the brief's name.
5. **A new price has no factory:** `new LlmPrice({ ...minted, ...price })` in the refresher, as a new chat is made in its controller, since copying decides no rule (`business-rule-is-pure`).
6. **The totals checks and the page's parse answer a `Result`,** as chat's checks do. Cost: a check whose `Result` is dropped compiles, lints clean and lets every user past the limit, where a dropped `yield*` of an Effect is refused by the type check today. One unit case per limiter holds it: "of a user who spent their limit in their period fails, renewing at the period's end" and "of a spend at the budget fails, renewing at the term's end", both seen red with the check dropped.
7. **The three on/off settings read through one `ConfigToggle.build`,** chat's Run limit included. Cost: what an operator sees changes (see "What a user or an operator can see"). Settled by part 274 (answer 5) and parts 230 and 231.
8. **`LlmPrice.model` is not closed to `LlmModel` at the insert.** It would add a run-time check nobody asked for, and the only producer is typed `LlmModel`. So D1 of L11's review (`InsertOf` accepts a field unnarrowed) is not met here: a `Later` line.
9. **`makeUpdate` stays as it is,** though after this step no production caller hands it a partial record (`git grep makeUpdate`: chat, Run and price, each whole). A swap to `encodeUpdate(model)(record)` would replace an accepted unit with chat's repositories as callers (`minimal-inside-each-unit`): a `Later` line, D5.
10. **The comparison of prices is `LlmPriceChanges.diff`, in a file of its own.** A `<Model>Policy` holds checks (`application/CLAUDE.md:67`), and `diff` now also makes a whole `LlmPrice`. `LlmPricePolicy` held nothing else, so its file goes. Settled by `verb-marks-the-kind-of-work` (`diff(wanted, stored)`) and the review (R8).
11. **Usage keeps `domain/`, `data/`, `services/`, `adapters/` and the `.service` suffix.** No strict clause on these files forbids it; the move is `Later`.

**Names**

| Unit | Was | Takes | Answers |
|---|---|---|---|
| `LlmUsagePricing.createLlmUsage` | `build` | the billed request, `{ minted, price }` | `LlmUsage`, whole |
| `LlmUsageTotalsPolicy.ensureBelowLimit` | `ensureBelow` | the totals, `{ limit, period }` | `Result<void, LlmUsageLimitReachedError>` |
| `LlmUsageRepository.select` | `selectOne`, and the Store's `getFirst` | `LlmUsagesWhere`, options with a required `limit` | a list |
| `LlmPriceChanges.diff` | `LlmPricePolicy.diff` | the listed prices, the stored ones | `{ create, update }` |
| `LlmUsageInsert`, `LlmPriceInsert` | — | — | what each insert takes, an `InsertOf` its model |
| `LlmPriceRepository.getOne`, `select` | `selectOne`, `selectMany`, and the Store's `getOne`, `list` | `{ model }`; nothing | `LlmPrice`; every price |
| `ConfigToggle.build` | the pair of `Schema.Struct`s in each of three settings | the toggle's key, the setting | `Config<Option<A>>` |

**The flows**

*A refresh* (`services/facade/llm-price-refresher.service.ts`)

```ts
const current = yield* prices.select()
const listed = yield* page.read()

const { create, update } = LlmPriceChanges.diff(listed, current)
const creations = yield* Effect.forEach(create, (price) =>
  SchemaModel.generateMinted(LlmPrice).pipe(
    Effect.map((minted) => new LlmPrice({ ...minted, ...price })),
  ),
)

return yield* Effect.all({
  created: prices.insert(creations),
  updated: Effect.forEach(update, (price) =>
    prices.update(price, { updatedAt: [price.updatedAt] }),
  ),
}).pipe(transaction.run)
```

```
refresh ──select()──▶ llm_prices        the prices and their updated_at
refresh ──read()──▶ pricing page        no transaction open
refresh ──BEGIN: insert(creations)──▶ llm_prices
        ──for each price: update … WHERE id = … AND updated_at IN (its own time)──▶ llm_prices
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

**Units** (under `application/supporting/usage/` unless said; neighbours under `application/core/chat/` at `1477e821b7`)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/llm-usage-totals/llm-usage-totals-policy.ts` | both checks answer a `Result`; `ensureBelow` is `ensureBelowLimit` | `domain/run-limit/run-limit-policy.ts:10` |
| 2 | `services/facade/user-llm-usage-limiter.service.ts`, `…/llm-usage-global-budget-limiter.service.ts` | run the check by `Effect.fromResult`; read the repository | `services/run-limiter.ts:48` |
| 3 | `adapters/llm-price-page.client.ts` `LlmPricePage.decode` | answers a `Result`, its texts word for word; `read` runs it | row 1's; as a parse, first of its kind, searched: `static readonly decode` |
| 4 | `packages/config/config-toggle.ts` `ConfigToggle.build` | new | first of its kind, searched: `Config.flatMap` |
| 5 | `user-llm-usage-limit.ts`, `llm-usage-global-budget.ts`; chat's `infra/settings/user-run-limit.ts` | read through row 4; stay where they are | one another |
| 6 | `data/llm-usage.repository.ts` | `LlmUsageInsert`; `insert`, `select`, `sum` over the model; `data/llm-usage.entity.ts` and `services/llm-usage/` deleted | `infra/data/message.repository.ts:19`, `:118`, `:130` |
| 7 | `domain/llm-usage/llm-usage-pricing.ts` | `createLlmUsage`, a whole `LlmUsage` | `domain/message/message-factory.ts:26` |
| 8 | `services/facade/user-llm-usage-meter.service.ts` | the flow above | `use-cases/ask-message.use-case.ts:76` |
| 9 | `llm-usage-period-calculator.service.ts`, `user-llm-usage-calculator.service.ts` | read the repository | `services/run-limiter.ts` |
| 10 | `kernel/data/data-where.ts` `Where.encode` | a `DateTime` in a list becomes its `Date`, as one in a range already does | its own range arm |
| 11 | `data/llm-price.repository.ts` | `LlmPriceInsert`; `insert`, `update`, `getOne`, `select` over the model; `data/llm-price.entity.ts` and `services/llm-price/` deleted | `infra/data/chat.repository.ts:16`, `:86`, `:101`, `:132`, `:139` |
| 12 | `domain/llm-price/llm-price-changes.ts` `LlmPriceChanges.diff` | was `llm-price-policy.ts`, which goes; takes the stored models; `update` holds each stored price at its listed prices | first of its kind, searched: `static readonly diff`; its body from `llm-price-policy.ts:17` |
| 13 | `services/facade/llm-price-refresher.service.ts` | the flow above | `use-cases/reply-to-message.use-case.ts:149`, which hands `runs.update` the status it read |
| 14 | `domain/llm-price/llm-price.model.ts` | two comments: the closed `LlmModel` is the listed price's, not the write's | — |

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
// Config.withDefault: Config.ts:502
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
type LlmUsageInsert = InsertOf<typeof LlmUsage> // packages/schema/schema-model.ts:32
insert: {
  <U extends LlmUsageInsert>(usage: U): Effect.Effect<U>
  <U extends LlmUsageInsert>(usages: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<U>>
}
select: (where: LlmUsagesWhere, options: SelectOptionsOf<'llmUsages'> & { readonly limit: number }) => Effect.Effect<ReadonlyArray<LlmUsage>>
sum: (where: LlmUsageSumWhere) => Effect.Effect<LlmUsageTotals>

// domain/llm-usage/llm-usage-pricing.ts · Match.valueTags: Match.ts:481
LlmUsagePricing.createLlmUsage(request: LlmBilledRequest,
  { minted, price }: { readonly minted: Minted<typeof LlmUsage>; readonly price: LlmTokenPrices }): LlmUsage

// data/llm-price.repository.ts · a filter's `in`: repos/drizzle/drizzle-orm/src/relations.ts:1585
type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>
interface LlmPriceUpdateWhere { readonly updatedAt: ReadonlyArray<LlmPrice['updatedAt']> }
type LlmPriceInsert = InsertOf<typeof LlmPrice>
insert: {
  <P extends LlmPriceInsert>(price: P): Effect.Effect<P>
  <P extends LlmPriceInsert>(prices: ReadonlyArray<P>): Effect.Effect<ReadonlyArray<P>>
}
update: {
  (price: LlmPrice, where?: LlmPriceUpdateWhere): Effect.Effect<LlmPrice>
  (prices: ReadonlyArray<LlmPrice>, where?: LlmPriceUpdateWhere): Effect.Effect<ReadonlyArray<LlmPrice>>
}
getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
select: () => Effect.Effect<ReadonlyArray<LlmPrice>>

// domain/llm-price/llm-price-changes.ts · Array.partition: Array.ts:4033; Schema.toEquivalence: Schema.ts:17876
LlmPriceChanges.diff(prices: ReadonlyArray<LlmModelPrice>, current: ReadonlyArray<LlmPrice>):
  { create: Array<LlmModelPrice>; update: Array<LlmPrice> }
```

`update` is one span whether it writes one price or a list (`Effect.fn` over `Effect.fnUntraced`, `Effect.ts:15318`, `:15189`), the form `L11.5` gave the chat's two. `LlmPriceRepository.getOne` raises its not-found from the read alone, and neither model has a constructor default on a stored column beyond its id and times, the other two points of `L11.5`.

**Examples** (each was seen to fail under a wrong body, `runs/wrong-bodies.txt`: 29 bodies, none stayed green)

- Seam `LlmUsageTotalsPolicy.ensureBelowLimit`. Given a spend a nanousd under the limit, Then it passes. Given one at the limit, Then `LlmUsageLimitReachedError`, renewing at the period's end.
- Seam `ConfigToggle.build`. Given the toggle unset or `false`, Then none, and the setting is never read. Given it `true` and no setting, Then it fails naming the setting's key alone.
- Seam `LlmUsagePricing.createLlmUsage`. Given a request with no answer, an id and a time, Then a `timeout` of no tokens at the estimated cost, `costEstimated` true, of that id and time.
- Seam `UserLlmUsageMeter.billTo`. Given a stored price of Sonnet, When an answered request of Sonnet is billed, Then one usage at that price. Given no price of the model, Then the cost at the defaults, and a warning naming the model.
- Seam `LlmUsageRepository.select`, on Postgres. Given two usages of an open period and an older one, When one is read in creation order, Then the period's earliest.
- Seam `LlmPriceRepository.update`, on Postgres. Given a price changed at another time than the where names, Then it dies and the row stays. Given a list, Then each row has its own prices, answered in the list's order.
- Seam `LlmPriceChanges.diff`. Given a stored price whose input price differs, Then it is under `update`, at the listed prices. Given an equal one, Then it is in neither list.
- Seam `LlmPriceRefresher.refresh`, on Postgres. Given two stored prices last changed on different days and a page that raises both, Then both are updated.
- The same seam. Given a rival that updates one price while the page is read, Then the refresh dies and changes none.
- The same seam. Given Haiku's price read at one time and Sonnet's at a later one, and a rival that updates Haiku at exactly Sonnet's time while the page is read, Then the refresh dies and changes none.
- The same seam. Given two refreshes at once over a page that raises a stored price, Then one stores it and the other dies, and the price is the listed one. Given two at once that both create a price, Then the same, and the model has one price.
- The same seam. Given a new model and a changed price Postgres refuses, Then it dies and the new model has no price.
- Seam `Where.encode`. Given a list of `DateTime`s, Then `{ in: [their Dates] }`.
- Seam `LlmPricePageClient.read`. Given a page that lacks a model, Then it dies naming that model.

**Assumed** (the tag is the `shaper`'s proposal)

- `[N:ai] Assumed:` (`decided`, parts 331, 333, 387; the review's R1) **what stops a rival's price?** Picked: the caller's where, each price under its own read time. Touches rows 10, 11, 13. Other options: one where of every read time for the list, which passes a rival's write stamped with another price's time; the guard inside the repository, taken from the price itself (against 387); no guard (against 331).
- `[N:ai] Assumed:` (`decided`, `behaviour-proven-at-its-lowest-level`, `rule-tested-once-at-its-lowest-unit`) **does the command need an integration test of its own?** The ninth draft's Decision 15. Picked: no; the race and the rollback are proven at the refresher over Postgres (part 276, answer 1). Touches row 13. First of its kind among services, searched: `git ls-files 'application/**/__e2e__/**'`.
- `[N:ai] Assumed:` (`decided`, `L11.5`) **who generates the id?** The ninth draft's Decision 9. Picked: the caller, right before the write. Touches rows 7, 8, 13.
- `[N:ai] Assumed:` (`decided`, part 354, the built chat) **the form of a read.** The ninth draft's Decision 13. Picked: `select` and `getOne`. Touches rows 6, 9, 11.
- `[N:ai] Assumed:` (`open`) **must a read of usages state a limit?** Picked: yes, in the type, as a period's read without one loads a user's whole day. Touches rows 6, 9. Other option: an optional `limit`. Chat gives no precedent: its `select` takes `SelectOptionsOf`, which holds `orderBy` alone (`kernel/data/relations.ts:41`).
- `[N:ai] Assumed:` (`decided`, `application/CLAUDE.md:67`, `verb-marks-the-kind-of-work`) **where does the comparison of prices live?** `LlmPriceChanges.diff`. Touches row 12.
- `[N:ai] Assumed:` (`decided`, `argument-shapes-derive-from-the-model` in L11's text, chat's three repositories) **do usage's inserts take `InsertOf`?** Yes, as `LlmUsageInsert` and `LlmPriceInsert`. Touches rows 6, 11.
- `[N:ai] Assumed:` (`decided`, `two-rules-pull-apart` step 1: part 287, answer 3, kept by part 333) **a copy read before the page and written after it.** Yes, under its own update time. It bends "after any call to the outside" of `update-takes-the-record-just-read` until the rules diff lands. Cost: a price another refresh changes meanwhile ends this one as a lost race. Touches row 13.

The two pages of the architecture guide are indexes of articles; neither holds an answer to one of these, so none is cited.

**Rules the step changes** (`usage-rules-v12.diff`, 3 files, +28 −26; it applies after the code, the docs and L11's `domain-acts-rules-v5.diff`, and redraws none of that diff's edits). It lands on the owner's word; the code is green without it.

| Line | Edit | What the code costs until it lands |
|---|---|---|
| `update-takes-the-record-just-read` (`data/repositories.md`, strict; new in L11's diff) | its Applicability gains: "A copy written under its own update time as read, where every writer renews that time, may be older than a call to the outside: a change since has moved the time, so the write stops (`orders.update(order, { updatedAt: [order.updatedAt] })`)." | nothing before L11's diff lands, as today's `update-writes-only-what-it-changes` allows a whole write under a guard; after it, the refresh breaks the line on paper, with no write lost |
| `application/CLAUDE.md`, "Rule groups by kind" | usage also has `<Model>Changes`, what a listing changes of the stored records (`diff`) | `LlmPriceChanges` is a group the list does not name |
| `application/CLAUDE.md`, usage's folders; what `data/` may import | the entities and `data/`'s ban on importing `domain/` are user's alone | an agent told usage's `data/` imports no `domain/` would undo rows 6 and 11 |
| `application/CLAUDE.md`, "Data", and the lines on Stores and `SchemaRowCodec` | chat's and usage's repositories in one line; entity, `Keyed` and Store are user's; `setColumns` goes, as no code has it | an agent could add a Store or an entity to usage |
| `kernel/CLAUDE.md`, where an entity sits | "in user" | the same |

`application/CLAUDE.md` is then 119 lines of its 120.

L11's lines that usage's code also needs, already in its diff: what an insert takes and its name, `create<What>` in a rule group, `select`, `ensure…` handing back nothing.

**What each added thing is for** (`behaviour-only-as-asked`)

| Added | Asked by | Lost without it |
|---|---|---|
| `ConfigToggle` | part 274, answer 5 | three copies of one reading of a toggle |
| the refresh's where, `LlmPriceUpdateWhere` | parts 331, 333 | the later of two refreshes writes over the other unseen |
| the `DateTime` in a list, `Where.encode` | needed by the line above | the refresh of a changed price fails; two cases show it |
| `insert` and `update` of one or a list | part 354 | — |
| the refresher's integration file | part 276, answer 1 | the races and the rollback are proven by nothing |

**What a user or an operator can see.** A user: nothing. An operator:

1. A refresh that loses a race stores nothing and exits 1, where it wrote over the other (commit 4).
2. A toggle left unset, with no other variable, is no limit, where the process failed to start (commit 2).
3. A toggle on with its setting missing or wrong names that key alone, once (commit 2).
4. A price row written by hand with `now()`, whose time holds microseconds, is healed by today's refresh. Now it is never updated again: each refresh that changes its price dies with `NoSuchElementError`, which names no model, until its `updated_at` holds whole milliseconds (commit 4).
5. In the traces, the spans `LlmPriceStore.*`, `LlmUsageStore.*`, `LlmUsageRepository.selectOne`, `LlmPriceRepository.selectOne` and `LlmPriceRepository.selectMany` go; `LlmUsageRepository.select`, `LlmPriceRepository.select` and `LlmPriceRepository.getOne` appear (commits 3 and 4).

**Visible check:** `bun --bun vitest run --project unit application/supporting/usage packages/config kernel/data` passes, and `git grep -nE 'LlmPriceStore|LlmUsageStore|LlmPriceEntity|LlmUsageEntity|LlmPriceStatement|LlmPricePolicy' -- application scripts kernel docs/knowledge` prints nothing. The build's session also runs `make test-e2e`, which this draft may not.

**Commits** (each checked alone in a clean copy: type check, lint, format, unit tests, `make doc-lint`, all exit 0; each is `commits/commit-<n>.diff`)

| # | Commit | Holds | Code | Docs that go with it | Unit tests |
|---|---|---|---|---|---|
| 1 | `:recycle: refactor` Answer usage's checks as results | rows 1 to 3 | 7 files, +205 −150 | `architecture.md` (the page client), `glossary.md` (Policy), `roadmap.md` (the read's test, the page client's lines) | 568 |
| 2 | `:bug: fix` Read each toggled setting one way | rows 4, 5 | 9 files, +155 −217 | `roadmap.md` (the toggle's three copies struck, the budget's line) | 565 |
| 3 | `:recycle: refactor` Store usages as whole models | rows 6 to 9 | 17 files, +480 −682 | `ai.md` (the meter), `architecture.md` (the usage aggregate, the meter), `glossary.md` (Meter, Sum), `roadmap.md` (the Store's answer and the union alias struck, the meter's lines) | 560 |
| 4 | `:bug: fix` Refresh prices as whole models | rows 10 to 14 | 18 files, +725 −695 | the rest, the sentences on both repositories among them: `ai.md`, `architecture.md`, `database.md`, `glossary.md`, `roadmap.md`, `testing.md`, `tooling.md` | 556 |
| 5 | `:memo: docs` | the rules, on the owner's word, after L11's | — | 3 files, +28 −26 | — |

Commit 2's message names items 2 and 3 of what an operator sees, commit 4's items 1 and 4, and commits 3 and 4 each their half of item 5. Between commits 3 and 4 the sentences that speak of both repositories still say usage has Stores, which is then true of prices alone.

**Cases removed or edited, by commit** (for the messages; no claim is lost)

| # | Case that goes | What it held | The case that holds it now |
|---|---|---|---|
| 1 | page, "dies naming what it cannot read: $name" (edited) | each refusal and its text; that the read dies | page, "refuses the page naming what it cannot read: $name"; `LlmPricePageClient.read`, "dies naming what the page it is answered lacks" |
| 1 | totals policy, "fails … with `LlmUsageLimitReachedError`", "… `LlmUsageGlobalBudgetReachedError`" (edited) | the refusal and its renewal | the same two cases, now over a `Result`: "fails $name, renewing at the period's end", "fails a spend at the budget, renewing at the term's end" |
| 2 | the three settings, "gives none while the toggle is unset" | no toggle, no limit | `ConfigToggle.build`, "gives none while no variable is set" and "… the toggle is unset, reading no setting" |
| 2 | the same, "… is off", over an unreadable value | the setting is not read | each setting, "gives none of the … set while off"; `ConfigToggle.build`, "gives none while the toggle is false, reading no setting" |
| 2 | the same, "gives the … the owner sets, once enabled" (edited) | the key, the schema, the value | each setting, "gives the … set, once enabled" |
| 2 | the same, "fails enabled without the …" | the key the failure names | `ConfigToggle.build`, "fails a toggle on without its setting, naming COUNT alone" |
| 2 | the same, "fails on a toggle neither true nor false" | the same | `ConfigToggle.build`, "fails a toggle neither true nor false, naming COUNT_ENABLED alone" |
| 3 | `LlmUsageStore.create`, "inserts the usage as its row" | an id and a time generated; the row stored | meter, "of the client's request writes $name…"; usage integration, "of $name stores it whole and returns it" |
| 3 | `LlmUsageStore.sum`, "reads the totals of the where's rows, its times as dates" | the totals; a `DateTime` as a `Date` | usage integration, "totals $name"; `Where.encode`, "turns a DateTime into its Date…" |
| 3 | `LlmUsageStore.getFirst`, the earliest, none | the first in creation order, or none | usage integration, "of one in creation order returns $name"; period calculator, "is $name, one read among the user's usages of the last 24 hours" |
| 3 | the same, a usage of a model the app no longer calls | it is read as stored | usage integration, "of a usage of a model the app no longer calls stores it whole and returns it" |
| 3 | usage integration, "inserts $name…", "selectOne in creation order…", "sum …" (edited) | each column; the order; the totals | the same, over models: "of $name stores it whole…", "of one in creation order returns $name", "totals $name" |
| 3 | `LlmUsagePricing.build`, "builds $name…" (edited) | each arm of a request | "makes $name, in the period it was billed in, of the id and time it is handed" |
| 4 | `LlmPriceStore.create`, "inserts the prices in one call, each with a UUIDv7 id at the clock time" | the id and time; one statement for the list | refresher, "creates the price of a model with none, …"; price integration, "of a list with a model that has a price dies and stores none of it" |
| 4 | the same, "of no price inserts nothing" | an empty list | price integration, "of an empty list stores nothing and returns none" |
| 4 | `LlmPriceStore.update`, "writes each price's four prices and a moved updatedAt under its model, and returns it" | the columns, the time, the answer | price integration, "writes the four prices and a moved updatedAt on its own row, and returns it" and "of a list writes each its own prices…" |
| 4 | `LlmPriceStore.list`, "reads every row"; price integration, "selectMany returns every row" | every price, decoded | price integration, "is every price, that of a model the app no longer calls too" |
| 4 | price integration, "inserts the prices…", "selectOne returns…", "selectOne of a model no row holds returns none", "update writes the set's prices…" (edited) | the round trip, the key, the absence | the same, over models: "of a price stores it whole…", "is the price of the model it names…", "fails LlmPriceNotFoundError, naming the model…", "writes the four prices…" |
| 4 | the same, "update of a model no row holds dies and writes nothing" | an update that finds no row dies | "of a price changed at another time than its where names dies and leaves it" |
| 4 | refresher, "updates only the model whose stored prices differ from the page's" (edited) | one written, the equal one left | refresher, "creates the price of a model with none, updates one that differs…" and "writes nothing when no listed price differs" |
| 4 | refresher, "leaves the row of a model the page no longer lists, as stored" | it is not touched | `LlmPriceChanges.diff`, "leaves a stored model the list lacks" |
| 4 | `LlmPricePolicy.diff`, "creates a new model and updates a changed one in one diff" | both in one diff | refresher, "creates the price of a model with none, updates one that differs…" |
| 4 | `LlmPricePolicy.diff`, the other cases (moved) | creation, an equal price, each of the four prices | the same under `LlmPriceChanges.diff` |

**Size:** one module with its callers; one build holds it.

**For `Later`**

- `usage` and `user` keep the older layout (`services/`, `data/`, `.service`): to the roadmap.
- D1: `InsertOf` takes a field's type from the select variant, so a field the insert variant narrows is refused only at run time (`packages/schema/schema-model.ts:32`). Usage does not meet it, as `LlmPrice.model` stays text.
- D5: `makeUpdate` and `keepWritten` serve a partial record no production caller hands them any more; `encodeUpdate(model)(record)` would take their place (`packages/schema/schema-row-codec.ts:143`, `:85`).
- D4: the body of `insert` now stands in five repositories (chat, message, Run, usage, price). `SchemaRowCodec.insertWith` waits for the owner. Beside it, D7: the dispatch of `update` over one record or a list (`updateGiven` and its three overload signatures) stands in three; one helper serves chat and price, and Run's keeps its own, as it answers the variant of its argument. `lab.md`'s `Later` already holds D7. The reason L11's review gave, that the price's insert cannot take `insertWith`, as it reads its rows back, no longer holds.
- A bare `DateTime` in a where becomes a bare `Date`, which Drizzle's relational filter renders as no condition. The tenth draft ran it; no caller asks it.
- The six places of "Where today's `usage` already departs" stay roadmap items; the docs diff moves their line numbers. The roadmap's line on a daily run of `make llm-prices` gains that a lost race then gets its sentence, and six items the step ends are struck.

**What was run** (`runs/`)

- Each of the four commits alone, in a clean copy of `1477e821b7` with the ones before it: `commit-1-checks.txt` to `commit-4-checks.txt`. The four diffs, and the two whole ones, apply in turn (`apply-check.txt`); with L11's rules diff and this one landed, `make doc-lint` exits 0.
- Usage's integration suites and the two `llm` tables on a Postgres 18: 34 of 34 at commit 3, 43 of 43 at commit 4 (`commit-3-postgres.txt`, `commit-4-postgres.txt`). The refresher's file ten times over: 6 of 6 each time.
- 29 wrong bodies, each red (`wrong-bodies.txt`). The where of all the read times turns only the new case red. The update with no where turns the race of a raised price red. `llm_prices_model_index` dropped turns the race of a created price red. The two reads swapped turns the placed rival's two cases red.
- A row whose time holds microseconds, refreshed twice: both died, the old price stayed (`microsecond-time.txt`). That today's code heals it is the review's run (D2), not repeated.

**Unverified:**

- The system tests of `apps/e2e` and `make check` were not run (not allowed here). `apps/`, `openapi.json` and the api client are in none of the diffs, no more is shown.
- The integration cases ran through a test setup of the draft's own, not on `make test-e2e`'s stage.
- `make llm-prices` was not run, so its printed defect and exit code 1 on a lost race are read from the code.
