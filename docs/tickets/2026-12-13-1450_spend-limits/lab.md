# Spend limits

Flow: lab

## Intent

Seeded from the roadmap's entry 34 and the owner's words of 2026-12-13; the owner accepted it
("1 yes"):

No user, and no number of users together, spends more of the owner's model budget than the owner
set. Every billed model call (each attempt and retry, a reply cut at `max_tokens`, a refusal, a
schema failure, a client timeout, a summary, a title) is a usage row keyed to the user and priced
in money. An ask is refused (429) once the user's allowance for their period or the service's
budget for the day is spent; a user under 100% may end one ask past it, and then reads 100% and
is refused, in the api and the UI. A user may run several chats (agents) in parallel, up to a
limit. `GET /usage` shows what is spent, in dollars and tokens, the limit and when it renews.

The owner, 2026-12-14 (L1.44, and "ok" to the recut): the billed calls are those of a metered
call, each request of it a row; a call no limit applies to goes unmetered.

No-gos (accepted by the owner): the web's page of a usage (`web-app`, 7); signing in and a share
for users nobody knows (`identity-cost`, 35); payment and credits.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Every billed request of the reply, summary and title is a priced row of `llm_usages`; a timeout is not retried and leaves an estimated row · visible: an ask, then `select purpose, outcome, cost_nanousd from llm_usages` | minimal | build | done |
| L2 | Prices in Postgres: `llm_prices`, one row per model, changed in place; `UserLlmUsageMeter` prices from the model's row, else the code's `llmPriceDefaults` with a warning logged; `LlmPricePolicy.diff` splits prices into rows to create and to update; a title reads its first 2 000 characters, so no prompt reaches Haiku's tier past 100 000 tokens · visible: a row inserted by SQL prices the next ask | minimal | build | done |
| L3 | `make llm-prices` runs `RefreshLlmPriceService.refresh`, which reads Anthropic's `pricing.md` (Sonnet 5.5, Haiku 5.5), diffs it against the stored rows and creates or updates them, a row it cannot read failing the command · visible: `make llm-prices`, then `select model, input_nanousd, output_nanousd, updated_at from llm_prices` | minimal | build | done |
| L4 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | done |
| L5 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, counted before the ask · visible: 10 asks one after another pass, the 11th gets 429 `RunLimitReachedError` | minimal | build | done |
| L6 | `GET /usage`: spent in dollars and in tokens, the limit in dollars and the renewal · visible: `curl /usage` | minimal | build | in progress |
| L7 | The service's daily budget in USD, behind its toggle (`GLOBAL_BUDGET_PER_DAY_ENABLED`, `GLOBAL_BUDGET_PER_DAY_USD`), refuses every ask once spent, in `ChatMessager.layerWithLimits` · visible: a script at a small budget | minimal | build | in progress |

## L1 — Every billed request is a priced row

Output (the owner 2026-12-14, "yes"): every request of a metered model call is a priced row of
`llm_usages`, keyed to the user and the caller's purpose. The kernel's client hands each
request's usage to the recorder its caller provides (`LlmUsageMeter`), and usage's
`UserLlmUsageMeter` prices and writes it; a chat service pipes `meter.billTo({ userId, purpose })`
onto the call it meters, and an unmetered call records nothing. On the way the modules took DDD's
boundaries in Effect's forms: an `index.ts` facade of top-level services and a light `model.ts`
per module, every service's `layer` closing its module, the root providing the platform only,
the repositories in their module's `data/`. Visible: `make app-start`, an ask, then
`select purpose, outcome, cost_nanousd from llm_usages` (2026-12-14: 9 rows, each cost equal to
counts × price).

## L2 — Prices in Postgres

Output (the owner 2026-12-14, "ok"): prices live in Postgres, one row per model in `llm_prices`,
changed in place. `UserLlmUsageMeter` prices each request from `LlmPriceService.getOne({ model })`,
else from the code's `llmPriceDefaults` with a warning `usage priced by defaults`;
`LlmUsagePricing.build` (`domain/`) prices it, and `LlmUsageService.create` only writes it.
`LlmPricePolicy.diff(prices, current)` splits prices into `{ create, update }` for L3. A title
reads its first 2 000 code points, so no prompt reaches Haiku's tier past 100 000 tokens. A base
`<Model>Service` holds no rule; each `<Model>Where` sits beside the service that takes it.
Visible: a Sonnet row inserted by SQL, six asks, then `select model, cost_nanousd from llm_usages`
(2026-12-14: 9 rows, each cost equal to counts × price; the 3 Haiku rows priced by defaults, 3
warnings in the worker's log).

## L3 — make llm-prices

Output (the owner 2026-12-15, "ok"): `make llm-prices` runs usage's
`RefreshLlmPriceService.refresh`: `LlmPricePageClient.read` gets Anthropic's `pricing.md`, and
`LlmPricePage.decode` reads the first table under `## Model pricing` into whole nanousd a token
(a `BigDecimal`; a blank, unreadable or sub-nanousd cell, or a section with no table, dies
named); then, in one transaction, `LlmPriceService.list`, `LlmPricePolicy.diff`, `create` and
`update`. The scripts take usage's facade by a lazy `import()`, the stage's address from
`ScriptsAppEnv.path`. Visible: `make llm-prices` (2026-12-14: created Haiku 100 / 125 / 10 / 500,
updated Sonnet to 2 000 / 2 500 / 100 / 10 000 nanousd a token; again, and after L3.2:
`unchanged`).

## L4 — An ask past the allowance is refused

Output (the owner 2026-12-15, "ok"): an ask or a retry by a user whose spend in their current
period has reached `USER_ALLOWANCE_USD` is refused with 429 `LlmUsageLimitReachedError
{ renewsAt }`; the worker never refuses. Chat's facade `UserChatService.ask` / `retry` calls
usage's `UserLlmUsageService.ensureBelowAllowance`, which returns before any read when the
allowance is off, else reads the period (`getCurrentPeriod`, the one place that decides it, from
`llm_usages.period_started_at`) and `aggregate`, then `LlmUsageTotalsPolicy.ensureBelow`. The
allowance is a `Context.Service` whose `layerFromConfig` decodes `USER_ALLOWANCE_ENABLED` and
`USER_ALLOWANCE_USD` by one schema (on requires the dollars); a stored usage's `model` reads as
text. A check of another module before one module's flow is that module's facade service, not a
use case. Visible: `.env` with `USER_ALLOWANCE_ENABLED=true`, `USER_ALLOWANCE_USD=0.05`, a script
asking until the 429, then `select user_id, period_started_at, sum(cost_nanousd) from llm_usages
group by 1, 2` (2026-12-15: asks 1–5 passed, ask 6 got 429 at $0.0632 spent, `renewsAt` 24 h
after `period_started_at`).

## L5 — Active Runs per user, counted

Output (the owner 2026-12-16, "ok"): an ask or a retry by a user who has
`USER_ACTIVE_RUNS_LIMIT` Runs `queued` or `generating` is refused with 429 `RunLimitReachedError
{ userId }` and writes nothing. `ChatMessager.layerWithLimits`, the one wrap that holds every
limit, first runs usage's `ensureBelowLimit`, then, when `UserRunLimit` is set, `RunStore.count`
(`select count(*)` over `runs` by user and active statuses) and the pure
`RunLimitPolicy.ensureBelow`; the inner `layerNoDeps` has no limit. The handler reads the chat
(`UserChatController.getOne`) and passes it to `messager.ask` / `retry`, so a 404 comes before a
429 and a 429 before a 409. `UserRunLimit` decodes `USER_ACTIVE_RUNS_LIMIT_ENABLED` and
`USER_ACTIVE_RUNS_LIMIT` by one union (on requires the count), listed in `.env.example`. A count
checked before the write lets parallel asks overshoot by their number (roadmap 39). Visible:
`.env` with the toggle on and `10`, `make app-start MODE=local`, `make api-dev`, the script in
L5's Shape, round L0.20 in git (2026-12-16: asks 1–10 got 202, ask 11 got 429 `RunLimitReachedError`; `runs` held
10 `queued` and `messages` 10 of that user). Stop (owner: "I think slot is a bad logic"): the
slot claim went before any code.

## L6 — GET /usage

Shape (drafted by the shaper, reviewed by Design and Rules on the draft, findings fixed; names by the owner 2026-12-16):

**Already there:**
- **The two reads:** `UserLlmUsageLimiter.ensureBelowLimit` reads `LlmUsagePeriodCalculator.getCurrent`, then `LlmUsageStore.aggregate` (`user-llm-usage-limiter.service.ts:35-41`).
- **The token and cost totals:** `LlmUsageTotals` (`llm-usage-totals.model.ts:6`).
- **The dollars codec:** `LlmUsageLimitFromUsd` (`llm-usage-limit.model.ts:14`).
- **The setting:** `UserLlmUsageLimit`, already provided at `api.layer.ts:56` and `stand.test-layer.ts:57`.
- **No usage endpoint exists.** Searched: `git grep -nE "'/usage|UsageHttp|UsageHandler" -- apps application`.

**Decisions:** these stand and none is reversed:
- [The API contract in rest-api](../../knowledge/decisions.md#the-api-contract-in-rest-api)
- [Handler groups provide their services](../../knowledge/decisions.md#handler-groups-provide-their-services)
- [Services named by role](../../knowledge/decisions.md#services-named-by-role): `Calculator`
- [Composition](../../knowledge/decisions.md#composition-wrap-or-compose): the calculator composes over the store and the period; the Limiter composes over the calculator.

| Unit | What | Neighbour |
|---|---|---|
| `NanousdFromUsd` (`domain/llm-usage.util.ts`) | dollars string ↔ whole nanousd, with `nanousdPerUsd` moved here | `llm-usage-limit.model.ts:11-22` |
| `LlmUsageLimitFromUsd` | becomes `NanousdFromUsd.pipe(Schema.decodeTo(LlmUsageLimit))` | itself |
| `LlmUsageTotalsFields` (`llm-usage-totals.model.ts`) | `Schema.Struct.Type<typeof LlmUsageTotals.fields>` | `model-rules.md` › `rule-typed-over-its-fields` |
| `UserLlmUsage` (`domain/user-llm-usage.model.ts`) | `{ period: LlmUsagePeriod, totals: LlmUsageTotals, spentNanousd: Nanousd, limit: Schema.OptionFromNullOr(LlmUsageLimit) }` | `LlmUsagePeriod` (`llm-usage-period.model.ts:7`) |
| `UserLlmUsageState.build` (`domain/user-llm-usage/user-llm-usage-state.ts`) | pure; `spentNanousd` is the cost capped at the limit; the totals are kept as they came | `LlmUsagePeriodState.buildCurrent` (`:17`) |
| `UserLlmUsageCalculator.getCurrent` (`services/facade/user-llm-usage-calculator.service.ts`) | reads the period, then `aggregate`, then calls `build` | `LlmUsagePeriodCalculator.getCurrent` (`:25-42`) |
| `UserLlmUsageLimiter` | `:35-41` reads `calculator.getCurrent`, then the same `ensureBelow`; its `layer` provides the calculator's | itself |
| `domain/index.ts` | adds `UserLlmUsage`, `NanousdFromUsd`, `LlmUsageLimitFromUsd` (the three names `rest-api` imports) | `domain/index.ts:4` |
| `usage/index.ts` | adds `UserLlmUsageCalculator` | `index.ts:3` |
| `ApiUserLlmUsage` (`apps/rest-api/usage/usage-api.model.ts`) | `mapFields`, then `Schema.encodeKeys` (`Schema.ts:3706`), then `Schema.annotateEncoded({ identifier })` (`Schema.ts:717`) | `ApiChat` (`chat-api.model.ts:6`) |
| `UsageHttp` (`usage/usage.http.ts`); `api.http.ts` | group `usage`, endpoint `getCurrent` `GET /usage`, added beside `ChatHttp` behind `IdentityMiddleware` | `HealthHttp`; `api.http.ts:15` |
| `UsageHandler` (`apps/api/usage/usage.handler.ts`); `api.layer.ts` | `Effect.fn('UsageHandler.getCurrent')`; the calculator's `layer` joins `ApiServicesLayer` | `chat.handler.ts:24-30`; `api.layer.ts:25,33` |
| `api.test-layer.ts` | a mock under the key `calculator` | `:31-53` |
| `glossary.md` | a **UserLlmUsage** entry | **Period** (`:177`) |

```ts
// user-llm-usage-state.ts
static readonly build = (
  totals: LlmUsageTotalsFields,
  { period, limit }: { readonly period: LlmUsagePeriod; readonly limit: Option.Option<LlmUsageLimit> },
) => new UserLlmUsage({
  period,
  totals: new LlmUsageTotals(totals),
  spentNanousd: Option.match(limit, {
    onNone: () => totals.costNanousd, onSome: (most) => Num.min(totals.costNanousd, most) }),
  limit,
})

// user-llm-usage-calculator.service.ts; make yields LlmUsageStore, LlmUsagePeriodCalculator, UserLlmUsageLimit
readonly getCurrent: (userId: UserId) => Effect.Effect<UserLlmUsage>

// user-llm-usage-limiter.service.ts:33-41
if (Option.isNone(limit)) return

const usage = yield* calculator.getCurrent(userId)
yield* LlmUsageTotalsPolicy.ensureBelow(usage.totals, { limit: limit.value, period: usage.period })
// layer: this.layerNoDeps.pipe(Layer.provide(UserLlmUsageCalculator.layer))

// usage-api.model.ts
export const ApiUserLlmUsage = Schema.Struct(UserLlmUsage.fields)
  .mapFields((fields) => Struct.assign(fields, {
    totals: Schema.Struct(UserLlmUsage.fields.totals.fields).mapFields(Struct.omit(['costNanousd'])),
    spentNanousd: NanousdFromUsd,
    limit: Schema.OptionFromNullOr(LlmUsageLimitFromUsd),
  }))
  .pipe(Schema.encodeKeys({ spentNanousd: 'spentUsd', limit: 'limitUsd' }),
    Schema.annotateEncoded({ identifier: 'ApiUserLlmUsage' }))
```

**Wire shape** (200), as the probe encoded it:

```json
{"period":{"startedAt":"2026-12-16T09:14:03.120Z","endsAt":"2026-12-17T09:14:03.120Z"},"totals":{"calls":6,"inputTokens":5120,"outputTokens":2400,"cacheReadTokens":0,"cacheWriteTokens":0},"spentUsd":"0.05","limitUsd":"0.05"}
```

- With the limit off: `"limitUsd":null`, and `spentUsd` is the real spend (`"0.0632"`).
- With no cookie: 401 `IdentityUnknownError`.

**What the system loses without each added thing:**
- Without the usage and its state: no cap, so the user would read past 100 %.
- Without the calculator: two copies of the period-and-totals read.
- Without the codec: dollars would be defined in two places.
- Without the group and handler: no `GET /usage`.

**Examples:**
1. Given totals costing $0.0632 and a limit of $0.05, when `build` runs, then `spentNanousd` is 50 000 000 and `totals` is unchanged. Given no limit, `spentNanousd` equals the cost. Seam: `user-llm-usage-state.test.ts`.
2. Given an open period and the totals of its usages, when `getCurrent` runs, then `aggregate` gets that period's range, and the usage's `period` and `totals` are the ones read. With the limit off, `limit` is none and the totals are still read. Seam: `user-llm-usage-calculator.service.test.ts`, mocked like the Limiter's (`:29-40`). The Limiter's own cases stay whole; its test helper only adds the calculator's `layerNoDeps`.
3. Given the owner signed in and a usage, when `GET /usage`, then 200 with the JSON above. With the limit off, `limitUsd: null`. With no cookie, 401. Seam: `apps/api/__tests__/usage/usage.handler.test.ts`.

**[N:ai] Assumed:**
- **The name `UserLlmUsage`** (the owner 2026-12-16: "UserLlmUsage OK"): what a user spent in the current period, its limit and renewal; the glossary entry says it is not one row (`LlmUsage`). `spentUsd` on the wire (the owner: "spentUsd ok").
- **The usage keeps `period`,** so the Limiter passes it on unchanged; the renewal reads as `period.endsAt`. A user with no open period reads now + 24 h.
- **Only the dollars are capped.** The tokens show what was billed; the wire leaves out the totals' raw `costNanousd`.
- **Dollars on the wire are an exact decimal string,** as `LlmUsageLimitFromUsd` reads them.
- **`UserLlmUsageLimit` stays in the Limiter's folder,** now read by both services.

**Overlap with L7:**
- Files L7 likely also touches:
  - `usage/index.ts`, `domain/index.ts`: export lines.
  - `llm-usage-limit.model.ts`: lines 11-22.
  - `api.layer.ts`: line 56.
  - `openapi.json` and `api.generated.ts`: rerun `make api-snapshot` after the merge.
- The Limiter: L7's draft does not edit it.

**Visible check:**
1. In `.env`, set `USER_ALLOWANCE_ENABLED=true` and `USER_ALLOWANCE_USD=0.05`.
2. Run `make app-start`.
3. Run:

```sh
API=http://localhost:$(sed -n 's/^PORT="*\([0-9]*\)"*$/\1/p' .alchemy/app.env); JAR=$(mktemp)
curl -s -o /dev/null -w "no cookie %{http_code}\n" "$API/usage"
curl -s -c "$JAR" -X POST "$API/identity" >/dev/null
curl -s -b "$JAR" "$API/usage"; echo
chat=$(curl -s -b "$JAR" -X POST "$API/chats" | jq -r .id)
for i in $(seq 10); do
  code=$(curl -s -o /dev/null -w '%{http_code}' -b "$JAR" -H 'content-type: application/json' \
    -d '{"text":"Hi"}' "$API/chats/$chat/messages"); echo "ask $i $code"; [ "$code" = 429 ] && break
  until [ "$(curl -s -b "$JAR" "$API/chats/$chat" | jq -r .state)" != queued ]; do sleep 1; done
done
curl -s -b "$JAR" "$API/usage" | jq .
bun --env-file=.alchemy/app.env -e 'const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: {
rejectUnauthorized: false } }); console.log(await sql`select user_id, period_started_at,
sum(input_tokens)::int i, sum(output_tokens)::int o, sum(cost_nanousd)::bigint c from llm_usages
group by 1, 2 order by 2 desc limit 1`); await sql.close()'
```

Expected:
- With no cookie: `401`.
- First read: zeros, `"spentUsd":"0"`, `"limitUsd":"0.05"`.
- Asks get 202 until a 429.
- Last read: `"spentUsd":"0.05"`, the token counts equal to the SQL sums, and `period.startedAt` equal to `period_started_at`, while the SQL `c` is above 50 000 000.

**Commit body reading order:**
1. `application/supporting/usage/domain/llm-usage.util.ts`, `llm-usage-limit.model.ts`, `llm-usage-totals/llm-usage-totals.model.ts`
2. `domain/user-llm-usage.model.ts`, `domain/user-llm-usage/user-llm-usage-state.ts`, `domain/index.ts`
3. `services/facade/user-llm-usage-calculator.service.ts`, `services/facade/user-llm-usage-limiter/user-llm-usage-limiter.service.ts`, `usage/index.ts`
4. `apps/rest-api/usage/usage-api.model.ts`, `usage.http.ts`, `api.http.ts`, `openapi.json`, `apps/web/shared/api.generated.ts`
5. `apps/api/usage/usage.handler.ts`, `apps/api/api.layer.ts`
6. The tests of examples 1-3, the Limiter's test, and `api.test-layer.ts`
7. `docs/knowledge/glossary.md`

**Size:** about 200 lines of code, 190 of tests and 120 regenerated.

No `[Q:ai]` is left: Q1 was decided by finding 3, and Q2 by "one definition".

## L7 — The service's daily budget in USD

Shape (drafted by the shaper, reviewed by Design and Rules on the draft, findings fixed; names by the owner 2026-12-16):

**Already there:**
- `UserLlmUsageLimiter` (`usage/services/facade/user-llm-usage-limiter/user-llm-usage-limiter.service.ts:12-52`) and its setting (`user-llm-usage-limit.ts:9-36`).
- `LlmUsageLimitFromUsd` (`domain/llm-usage-limit.model.ts:14`) reads dollars as nanousd; the budget reuses it.
- `LlmUsageStore.aggregate` (`llm-usage-store.service.ts:40`). Today its `where` requires `userId` (`:12`, `data/llm-usage.entity.ts:8`).
- The rule's group, `LlmUsageTotalsPolicy` (`llm-usage-totals-policy.ts:8`).
- The wrap, `chat-messager.service.ts:110-154`.

**Decisions:**
- [Use cases above the modules](../../knowledge/decisions.md#use-cases-above-the-modules) stands: usage's entry service answers the check.
- [Guards in the write, no lock](../../knowledge/decisions.md#guards-in-the-write-no-lock) stands: the sum is read before the ask, so parallel asks and replies still running can go past the budget (roadmap 39).
- `database.md` › Migrations: the index regenerates `init`. A local database then needs `make reset && make app-start`, which only you run.

| Unit | What changes | Neighbour |
|---|---|---|
| `kernel/data/llm/llm-usage.table.ts:71` and `kernel/data/migrations/` | `index('llm_usages_created_at_index').on(table.createdAt)`, then `make migration NAME=init` | `:70-71` |
| `usage/domain/llm-usage-global-budget.model.ts` (new) | `LlmUsageGlobalBudgetReachedError { renewsAt }`, status 429, message ``the service's spend reached its global budget until ${iso}`` | `llm-usage-limit.model.ts:25-33` |
| `usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model.ts`, `llm-usage-global-budget-term-state.ts` (new) | `LlmUsageGlobalBudgetTerm { startedAt, endsAt }`; `LlmUsageGlobalBudgetTermState.buildCurrent(now)` | `llm-usage-period/llm-usage-period.model.ts:7`, `llm-usage-period-state.ts:17` |
| `llm-usage-totals-policy.ts` | `ensureBelowBudget(totals, { budget, term })` added | `:13-26` |
| `usage/data/llm-usage.entity.ts:8` | the where names at least one of `userId`, `createdAt` | `run.entity.ts:12`, `:33` |
| `llm-usage-store.service.ts:10-25` | `LlmUsageWhere` the same; `getFirst` narrowed; doc reworded | the same |
| `usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts`, `llm-usage-global-budget-limiter.service.ts` (new) | `LlmUsageGlobalBudget` (the setting); `LlmUsageGlobalBudgetLimiter.ensureBelowBudget()` | `user-llm-usage-limit.ts:9-36`, `user-llm-usage-limiter.service.ts:12-52` |
| `usage/index.ts`, `domain/index.ts` | two exports; the error | same |
| `chat-messager.service.ts` | yields `budgets`, calls `budgets.ensureBelowBudget()` after the user's spend check; the shape gains the error; `layerWithLimits` provides `LlmUsageGlobalBudgetLimiter.layer`; the order comment at `:134-135` deleted | `:115-127, 152-154` |
| `apps/api/api.layer.ts:56`, `apps/e2e/testing/stand.test-layer.ts:57` | `LlmUsageGlobalBudget.layerFromConfig`; `Option.none()` | same |
| `apps/rest-api/chat/chat.http.ts:52,60` | the error on `ask` and `retryRun`; `make api-snapshot` | same |
| `docs/knowledge/glossary.md:183-188` | the Limit entry names `LlmUsageLimit` as the cap both a user's limit and the budget take; a new **Budget** entry: what all users may spend in a term (00:00 UTC to the next), `LlmUsageGlobalBudget`, refused with `LlmUsageGlobalBudgetReachedError` | `:177-181` |

```ts
// llm-usage.entity.ts
export type LlmUsageEntitySelectWhere = Types.Simplify<
  RequireAtLeastOne<TableFilter<typeof llmUsages>, 'userId' | 'createdAt'>
>
// llm-usage-store.service.ts
/** Usages, one user's or every user's created in a range. */
export type LlmUsageWhere = Types.Simplify<RequireAtLeastOne<{
  readonly userId?: LlmUsage['userId']
  readonly createdAt?: WhereRange<LlmUsage['createdAt']>
  readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
}, 'userId' | 'createdAt'>>
readonly getFirst: (where: Types.Simplify<SetRequired<LlmUsageWhere, 'userId'>>) => …

// llm-usage-global-budget-limiter.service.ts
readonly ensureBelowBudget: () => Effect.Effect<void, LlmUsageGlobalBudgetReachedError>
const ensureBelowBudget = Effect.fn('LlmUsageGlobalBudgetLimiter.ensureBelowBudget')(function* () {
  if (Option.isNone(budget)) return

  const now = yield* DateTime.now
  const term = LlmUsageGlobalBudgetTermState.buildCurrent(now)
  const totals = yield* usages.aggregate({ createdAt: { from: term.startedAt } })

  yield* LlmUsageTotalsPolicy.ensureBelowBudget(totals, { budget: budget.value, term })
})
static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageStore.layer)) // LlmUsageGlobalBudget left open
```
`buildCurrent` is `DateTime.startOf(now, 'day')` and `DateTime.add(startedAt, { days: 1 })`. A probe at `2026-12-16T23:59:59.999Z` gave `…16T00:00Z` and `…17T00:00Z`.

What the system loses without each added thing:
- **Without the limiter:** nothing bounds many identities together.
- **Without the error:** a client under its own limit in `GET /usage` reads "your limit".
- **Without the index:** every ask sums by a sequential scan of all rows.

**Examples:**
1. **The rule.** Given a $1 budget and spend of $0.999999999, then it passes; at $1, then `LlmUsageGlobalBudgetReachedError { renewsAt: term.endsAt }`. Seams: `llm-usage-totals-policy.test.ts` and `llm-usage-global-budget-term-state.test.ts`.
2. **The limiter.** Given no budget, nothing is read. Given a budget, `aggregate` receives exactly `{ createdAt: { from: epoch } }`. The user's Limiter test likewise asserts its full `where` in the service's form. Both double `LlmUsageStore` with a `Ref`. Seams: `llm-usage-global-budget-limiter.service.test.ts`, `llm-usage-global-budget.test.ts` and `user-llm-usage-limiter.service.test.ts`. In `llm-usage.repository.e2e.ts`, two users' rows give one total.
3. **The wrap.** Given the budget limiter refusing, `ask` and `retry` fail with the error and store nothing. Seams: `chat-messager.service.test.ts`, with `budgets` in `ChatLeaves` (`chat.test-layer.ts:45,66,89`) and in the `SetRequired` at `chat-messager.service.test.ts:89`; two 429 cases in `chat.handler.test.ts`.

**[N:ai] Assumed:**
- **Term.** The glossary's Period entry lists Window, day and cycle under Avoid, and Span is a trace step, so the budget's span of time is a **term**.
- **Order of checks.** 404, the user's spend, the budget, the active-Runs count, 409.
- **No `to` bound.** A read made before the next midnight needs only `from`.
- **The wire carries `renewsAt` alone.**
- **Limiter tests double the Store.** This departs from `test-doubles.md` › `unit-test-over-mocked-repositories`, so that each test asserts the service's `where`.
- **Docs wait.** `tooling.md:430,433` and `aws.md:164` join the open L5 docs line.
- **Files L6 also touches.** `user-llm-usage-limiter.service.test.ts`, the two index files, `api.layer.ts`, `openapi.json` and `api.generated.ts`. It does not touch the totals policy or the table.

**`.env.example`:**
```
# The service's budget, which the api's layer reads (LlmUsageGlobalBudget.layerFromConfig): off unless
# GLOBAL_BUDGET_PER_DAY_ENABLED=true, then every ask or retry once all users spent
# GLOBAL_BUDGET_PER_DAY_USD dollars since 00:00 UTC is refused with 429; true without the
# dollars, or another toggle, fails the app at start. A Lambda's through the config hook.
# GLOBAL_BUDGET_PER_DAY_ENABLED=false
# GLOBAL_BUDGET_PER_DAY_USD=5
```

**Visible check.** First, you run `make reset` (the stage's local data goes). Then set `GLOBAL_BUDGET_PER_DAY_ENABLED=true` and `GLOBAL_BUDGET_PER_DAY_USD=0.01`, run `make app-start MODE=local` and `make api-dev`. The script is the first draft's, unchanged (three identities, `ask`, `sql`):
- Today's sum starts at 0, so the first `ask "$B"` gets 202.
- Insert one usage row of 20 000 000 nanousd for `$SPENDER`.
- `ask "$B"` and `ask "$C"` each get `{"_tag":"LlmUsageGlobalBudgetReachedError","renewsAt":"<tomorrow>T00:00:00.000Z"} 429`.

**Reading order for the commit body:**
1. `kernel/data/llm/llm-usage.table.ts` and the migration
2. `usage/domain/llm-usage-global-budget.model.ts`, `llm-usage-global-budget-term/*`, `llm-usage-totals-policy.ts`, `domain/index.ts`
3. `data/llm-usage.entity.ts`, `services/llm-usage/llm-usage-store.service.ts`
4. `services/facade/llm-usage-global-budget-limiter/*`, `usage/index.ts`
5. `chat-messager.service.ts`
6. `api.layer.ts`, `chat.http.ts`, `openapi.json`, `api.generated.ts`, `.env.example`, `glossary.md`
7. The tests, then `stand.test-layer.ts`

**Size:** about 130 source lines, 230 test lines, 40 generated lines and the regenerated `init`.

Decisions of 2026-12-16: names `LlmUsageGlobalBudgetLimiter`, `LlmUsageGlobalBudget`, `GLOBAL_BUDGET_PER_DAY_*` (the owner: "LlmUsageGlobalBudgetLimiter OK"); [N:ai] taken on my recommendation, the owner may strike: a separate `LlmUsageGlobalBudgetReachedError`, so a user under their own limit never reads "your limit"; the `_ENABLED` toggle copied a third time now, its Later line renamed to L7 and kept open.

**Unverified:**
- The SQL that `DbFilter.encode` renders for `{ createdAt: { gte } }` alone.
- The regenerated `init`.
- The script; it has not been run.

## Knowledge

Decided by the owner in the session of 2026-12-13, before this lab:

- [D] Every billed model call is a row of its own table, keyed to the user, not to a Run or a
  chat, priced exactly: each attempt and retry, a cut-off, a refusal, a schema failure, a
  timeout, a summary and a title.
- [D] No `count_tokens` request before a call. A user under 100 % may end one ask past it; the
  overshoot is clamped: the user reads 100 % and is refused, in the api and the UI.
- [D] At the limit the ask is refused; no fallback to a cheaper model.
- [D] The caller guards, the callee records: the api checks on an ask and a retry; the worker
  never refuses, and its summary and title are recorded, never refused.
- [D] A module `application/usage` holds the allowance, its rule, its service, its errors and
  `GET /usage`; `LlmMeter` in `kernel/llm` wraps each attempt before `LlmCall.ask`, through
  `Telemetry.CurrentSpanTransformer`, and writes one row per attempt to `llm_usages`
  (`kernel/data/llm/llm-usage.table.ts`); totals are a sum over the rows, no counter row.
- [D] The repository is as its neighbours': `insert`, `selectTotal(where)`, `selectMany(where)`,
  the where Drizzle's filter; a total with no rows is zeros; `GET /usage` returns money and
  tokens.
- [D] A user's window opens at their first recorded call and lasts 24 h; each row keeps
  `period_started_at`, the window's start the least of the open ones; the service's budget runs
  per UTC day.
- [D] Parallel agents: up to `USER_ACTIVE_RUNS_LIMIT` (10) active Runs per user, held by slots
  in `runs`, a full set refused with a typed 429; not a count of active Runs, which does not hold.
- [D] A timeout is not retried and leaves a row estimated from the input's bytes and
  `max_tokens`, marked `cost_estimated`.
- [D] The service's daily budget (about 5 USD) refuses every user once spent, behind a toggle.
- [D] The limits come from env: `USER_ACTIVE_RUNS_LIMIT`, the service budget and its toggle, the
  user's allowance, `CHAT_CONTEXT_TOKENS_LIMIT`; this changes `setting-by-who-knows-it`
  (`.claude/rules/effect/services.md`) in the commit that reads the first.
- [D] The stack sets `CHAT_CONTEXT_TOKENS_LIMIT` to 100 000.
- [D] Four limits, each a value and a toggle from env, `<NAME>` and `<NAME>_ENABLED`: the user's
  allowance in USD per 24 h window (`USER_ALLOWANCE_USD`), the user's active Runs
  (`USER_ACTIVE_RUNS_LIMIT`, 10), the service's budget in USD per UTC day
  (`SERVICE_BUDGET_PER_DAY_USD`, 5), the service's active Runs (`SERVICE_ACTIVE_RUNS_LIMIT`, 20,
  global slots in `runs` beside the user's).

- [D] (the owner 2026-12-14, "ok", replacing the first line and the `LlmMeter` line above on
  metering) Every request of a metered call is a row of its own table, keyed to the user, priced
  exactly: each retry, a cut-off, a refusal, a schema failure, a timeout. The client a key builds
  in `kernel/llm` hands each request's usage to the recorder its caller provides; a chat service
  pipes `ChatUsageMeter.billTo({ userId, purpose })` onto a call it meters, which the worker
  implements over `LlmUsageService`, one row per request; an unmetered call records nothing.

- [D] (the owner 2026-12-14, "yes" to L1's Output, replacing the `ChatUsageMeter` line above) The
  client a key builds in `kernel/llm` hands each request's usage to the `LlmRequestUsageRecorder`
  its caller provides; a module meters through its own `LlmUsageMeter.Class` (usage's
  `UserLlmUsageMeter`, `billTo({ userId, purpose })`), one row per request; the purpose is the
  caller's word, usage stores it unread. A module's surface is its `index.ts` (top-level services)
  and `model.ts` (models, ids, errors); its repositories live in its `data/`.

- [D] (the owner 2026-12-15, replacing the repository line above) A usage's reads over a `where`
  with `{ from, to }`: `aggregate(where)`, every total of the rows it selects and no dates, a
  grouping a method `aggregate<By>` of its own; `getFirst` / `selectFirst`, the earliest row, an
  `Option`; one method decides a user's current period and the rest take it.

- [D] (the owner 2026-12-16: "I think slot is a bad logic"; "lets do simpliest way, like regular
  checks and think about concurrency leter"; "move this global limits and concurrent with
  additional radmap. Max services runs, max users runs with fixed concurrency and performance
  issue"; replacing the slots line and the service's active Runs of the "four limits" line above)
  A user's active Runs are a plain count before the ask, its overshoot under parallel asks
  accepted here; the exact user's limit, the service's active Runs and the counts' cost are
  roadmap entry 39, `active-runs-hardening`. Research:
  [research-active-runs-limit.md](research-active-runs-limit.md).
- [D] (the owner 2026-12-16, "1 2 yes") The service's daily budget stays in code (L6); the owner
  sets a monthly workspace spend limit in the Anthropic Console as a backstop, as the platform
  knows no user of ours and caps spend by month alone.
- [D] (the owner 2026-12-16: "Make simplies and minimal verions of it"; "2. Дневной бюджет
  всего сервиса (прежний L6) A"; "concurrent runs and concurrent services runs is for later. And
  budget in dollars per day"; replacing the line above) The lab ends at its minimal pass: L5,
  the user's active Runs by `select count(*)`; L6, `GET /usage` with spent, limit and renewal.
  The service's daily budget in dollars moves to roadmap entry 39, beside the exact and the
  service's active-Runs limits; the Console's monthly limit is the backstop until then. No
  `hard` step: at the close, `Later` moves to the roadmap.
- [D] (the owner 2026-12-16, "YES" to "the limit stays in dollars, and GET /usage gains the
  tokens") A user's limit is in dollars alone, as one token's price spans 1 000× across our models
  and kinds (`llm-price.model.ts:42-54`); `GET /usage` shows the spend in dollars and in tokens.
- [D] (the owner 2026-12-16: "1. ok" to `layerWithUserLimits`; "2. ok, but with same enabled" to
  the daily budget back in the lab; replacing the budget's move to roadmap 39 above) The wrap is
  `ChatMessager.layerWithUserLimits`. The service's daily budget in USD is L7, a value and its
  `_ENABLED` toggle as the other limits, so a wave of new users stops for the day, not until the
  Console's monthly limit resets on the 1st.
- [D] (the owner 2026-12-16: "layerWithLimits and in one include all limits no need to split";
  replacing the wrap's name above) One wrap, `ChatMessager.layerWithLimits`, holds every limit:
  the user's spend, the user's active Runs and, from L7, the service's daily budget; no wrap per
  check. The rename from `layerWithUserLimits` lands with L7, when the service's budget joins it.
- [N:ai] The rename landed in L5.5, on the owner's question "did you do layers with limits?"
  (2026-12-16), not with L7.

## Later

- The owner told when the service's budget trips — L6 — open
- A weekly limit over the 24 h window, as Claude.ai has; `duration` is a static and a row stamps one
  period, so a week needs a second column (Design of L4) — L4 — open
- A title whose schema fails is billed but leaves no row: `generateObject` drops the usage (`StructuredOutputError.usage` never filled); the owner: "Leave it for later" — `chat-assistant.llm.ts:176` — done by L1's wrap, which reports before the decode
- A billed 200 the provider fails to decode leaves no row; Hunt of piece 4 showed one uncut and
  unretried: a `stop_reason` the generated schema does not know fails as `InvalidResponseError`,
  reported by nobody (`isUnanswered` false); a fix reports every failure after a 2xx — `kernel/llm`
  (`LlmClient.recordRequests`, `llm.client.ts`) — open
- Nothing keeps the worker on the metered client: without `Layer.provide(LlmClient.layerClientMetered)`
  the layer compiles, replies are answered and no row is written; no test builds `WorkerApp.layer`
  (Hunt, shown) — `apps/worker/worker.layer.ts:63` — done by L1.48: the metering is inside `layerClientFromKey`
- A usage insert that dies after a title was answered dies the title's handler, so the queue
  delivers it again: up to 3 billed requests, no row, no title; the reply's Run fails once and
  stops (Hunt, shown) — `apps/worker/chat/chat-usage-meter.layer.ts`,
  `apps/worker/queues/chat/chat-initialized.handler.ts:21`; on a transport error the cause holds
  two defects, the raw `AiError` one of them, so `failAsLlmError` maps nothing, the reply's
  handler skips its `LlmError` branch and dies, and a title is redelivered (Hunt of the recut,
  shown) — open
- A `compaction` answer (`BetaStopReason`), billed, dies with no row; `Schema.decodeEffect` in
  place of `decodeUnknownEffect` makes tsc refuse an unknown stop reason (Design, shown) —
  `apps/worker/chat/chat-usage-meter.layer.ts` — open
- `WorkerApp.layer` provides the leaves by `Layer.provideMerge`, outside `layers.md` ›
  `provide-from-the-nearest-dependency`'s two uses — `apps/worker/worker.layer.ts:68` — done by L1.48: `Layer.mergeAll`
- L2 reshapes `LlmUsageCost.build` and `estimate` to take the price, as they index the code's
  table; the price's read runs inside the wrap's uninterruptible `onExit` (Design, worth
  exploring) — `application/usage/domain/llm-usage-cost.ts:20,42` — done by L2.2: `build` and `estimate` take the price
- `ChatAssistant.layer` over the metered wrap, so tsc demands `LlmAttempts` of every host
  (Design, speculative; near the rejected assistant closing its client) —
  `application/chat/adapters/chat-assistant.llm.ts:186` — dropped by L1.48: the kernel's client is always metered; a host that builds the library's own `AnthropicClient.layer` is the open line below
- `ai.md` restates the glossary's attempt and caller (a 4xx or 529 billed by no one, required by
  no signature) where a link would do (`claude-md.md` › `one-author-per-fact`, judgement) —
  `docs/knowledge/ai.md:129,134` — done by L1.47
- An interrupted rebuild of the e2e template leaves `e2e_template` invalid and stops every later
  run until it is dropped by hand — `runtime/__tests__/testing/e2e/e2e.test-setup.ts:43` — open
- The assistant's test moves the `TestClock` in every case, though only the 529's retry waits
  (`test-support.md` › `test-clock-stands-at-zero`, judgement) —
  `application/chat/__tests__/adapters/chat-assistant.llm.test.ts:385` — open
- A lower bound for an interrupted call needs the raw stream's events — `kernel/llm` — open
- `StructuredOutputError.usage` filled upstream, so no telemetry hook is needed — upstream — open
- The list of calls, `GET /usage/calls` — L7 — open
- Cache writes split 5 m / 1 h on the wire — L7 — open
- Haiku's 5× price past a 100 K-token prompt, which a long first message reaches through a title — `application/usage` (`LlmUsageCost`) — done by L2.3: the title's text capped at 2 000 code points
- The glossary's words for allowance, budget and slot — close — open
- `naming-symbols.md` › `constant-names` asks a layer read once inline, and the lint (`.misc/lint/biome-effect.grit:33`, a call inside `Effect.provide`) and `TS377033 multipleEffectProvide` refuse each inline form of a test's layer chain; an exception for it in the rule, or the rule's line narrowed — `kernel/data/__e2e__/llm/llm-usage.repository.e2e.ts:12`, `run.repository.e2e.ts:15` — open
- Pre-existing, from the Shape's review: `retryAfterOf`, `toUnfinishedError`, `toLlmError` not verb-first by the list (`kernel/llm/llm-call.ts:14,20,22`); a predicate inline in `filterOrFail` (`chat-assistant.llm.ts:171`); `WorkerLeavesLayer` outside `WorkerApp`, as `ApiLeavesLayer` (`apps/worker/worker.layer.ts:24`, `apps/api/api.layer.ts:38`), two rule lines apart; a failed Run's text keeps an `AiError`'s message alone, not its kind (`llm-call.ts:20`) — open
- A 200 whose body is cut mid-read surfaces as `InvalidOutputError`, which `LlmCall.ask` retries:
  each billed send is resent up to three times and none is reported (Hunt probe: `sends=3
  reports=[]`); the line above covers only the missing row — `kernel/llm/llm-call.ts`,
  `llm.client.ts` (`LlmClient.recordRequests`) — open
- A report that dies while its caller is cut by `Effect.timeout` is lost: the exit is the timeout
  alone, no row, nobody learns; no app caller times a reply out today — `kernel/llm/llm.client.ts` (`LlmClient.recordRequests`) — open
- `LlmRequestUsage.stopReason` carries the wire's `null` into code; `Option` per `schemas.md` ›
  `absence-has-one-spelling` (judgement) — `kernel/llm/llm-request-usage.ts` — open
- The metered client's test: `createMessage` and `timedOut` passed by name (`callbacks.md` ›
  `callback-is-a-lambda`), and the clock moved in all five cases where only the interrupt is about
  time (`test-support.md` › `test-clock-stands-at-zero`) — `kernel/llm/__tests__/llm.client.test.ts:111,128` — open
- The metered client passes the generated `client` and `streamRequest` through unmetered; nothing
  calls them today (`AnthropicLanguageModel.ts:805,814` calls `createMessage` and
  `createMessageStream` only) — `kernel/llm/llm.client.ts:108` — open
- `LlmUsageService.create` returns the `LlmUsage` it wrote, which the worker's `void` report never
  reads; return `void` if it stays unread — `application/usage/services/llm-usage.service.ts:35` — open
- A price's `updated_at` is when `make llm-prices` saw it, not when Anthropic applied it; exact
  reconciliation needs the release notes' date — L3 — open
- The unanswered attempt's row (`timeout`, zero tokens, estimated) chosen inside the service's
  `Match`, a rule for a pure static in `domain/` (`domain-rules.md` › `rule-is-a-pure-function`,
  judgement) — `application/usage/services/llm-usage.service.ts:45-68` — done by L2.6: `LlmUsagePricing.build`
- `LlmUsageCost.estimate`, a verb outside `naming-symbols.md`'s list and a builder over no field of
  the model (`model-rules.md` › `rules-in-groups-beside-the-model`, judgement) —
  `application/usage/domain/llm-usage-cost.ts:42` — open
- `LlmUsage`'s fields the insert alone writes (`model`, `outcome`, the counts, the cost) without
  `Model.FieldExcept(['update', 'jsonUpdate'])` (`models.md` › `field-written-once`, judgement) —
  `application/usage/domain/llm-usage.model.ts:27,37` — open
- The service test asserts the literal costs the cost test owns; expect `LlmUsageCost.build(…)`
  (`tests.md` › `rule-once-at-its-lowest-seam`, judgement) —
  `application/usage/__tests__/services/llm-usage.service.test.ts:50,73` — open
- `services.md`'s widened kind 3 has no example and leaves out its cost, that tsc refuses no
  missing provide (`instruction-patterns.md` › `one-example-per-ambiguous-line`;
  writing-for-agents, judgement) — `.claude/rules/effect/services.md:22-24` — done by L1.47
- A missing `LlmCaller` dies after `Effect.serviceOption`, a branch that dies, which `composing.md`
  › `logic-in-a-generator-plumbing-piped` refuses; settle it in the worker's piece (`yield*` with a
  declared requirement, or a typed failure) — `application/usage/domain/llm-caller.ts:10` — done by L1.47: `LlmCaller` is gone
- A price read that fails inside the recorder loses an answered reply's row and fails the Run;
  L2's fallback to the code's price covers a failed read, not only a missing row (Design of the
  recut, shown); L2 falls back on `LlmPriceNotFoundError` alone, a failed read still dies —
  `application/usage/services/user-llm-usage-meter.service.ts` — open
- "Attempt" is still the usage module's word (`LlmUsageCreate`'s doc, `create(attempt)`, its tests),
  which the glossary now lists under Avoid — `application/usage/services/llm-usage.service.ts:10` — done by L1.56
- A host can still build an unmetered client from the library's `AnthropicClient.layer`, and bill
  through the meter with no row written; only the worker's manifest, which lacks
  `@effect/ai-anthropic`, stops it today; a Biome ban on `AnthropicClient` outside `kernel/llm`
  would refuse it (Hunt of the recut, shown) — `apps/worker/worker.layer.ts` — open
- A recorder that blocks inside the client's `onExit` (an insert that never returns) holds the
  answered reply and an interrupt, so the worker's stop waits on Postgres (Hunt of the recut,
  shown: the interrupt not back after 2 s); a timeout in `record` would bound it, a choice the
  Intent does not name — `apps/worker/chat/chat-usage-meter.layer.ts` — open
- What of a request a usage can hold (decode the model and stop reason, die) belongs beside
  `LlmUsageService.create`'s `Match`; with L2, so a failed price read and an unstorable request are
  decided in one unit (Design of the recut, worth exploring, shown) —
  `apps/worker/chat/chat-usage-meter.layer.ts`, `application/usage/services/llm-usage.service.ts` — done by L2.6: both in `UserLlmUsageMeter`
- `functions.md` › `variable-named-after-the-span` would name the worker meter's `record` after its
  span `ChatUsageMeter.billTo`, beside the port's own `billTo`; allow a function under a port
  method's span by another name, or rename (L1.53's `Decision:`) —
  `apps/worker/chat/chat-usage-meter.layer.ts:18` — open
- A daily run of `make llm-prices` on a schedule, for prices changed between deploys — L3 — open
- A deployed stage holds no price until `make llm-prices` runs against it, so each billed request
  logs `usage priced by defaults` (Design of L2's Shape, shown) — L3 — open
- `LlmAttempts` names a set for a service of one operation, `report` (`naming-symbols.md` ›
  `type-names`, judgement) — `kernel/llm/llm-attempts.ts:26` — done by L1.47: `LlmRequestUsageRecorder`
- The limits changed at runtime without a deploy: a flag service (AWS AppConfig, LaunchDarkly,
  OpenFeature) or an own admin page, raised by the owner 2026-12-13 — `kernel/config/app-env.ts` — open.
  Research of 2026-12-13: when the owner needs such a change twice, a row in Postgres read through
  a service with a TTL cache (free, runs on floci), else AppConfig (cents a month; Alchemy declares
  it, `repos/alchemy/packages/aws/src/AppConfig/`; its data plane refuses a poll more often than
  60 s, so the cache is ours); LaunchDarkly or OpenFeature not for four numbers (an outside SaaS,
  a key, an SDK held open in Lambda); an own page not before a second operator. This lab keeps the
  door open by reading the four limits through one `UsageLimits` service per ask, its env layer
  the one a later source replaces. The owner chose AWS AppConfig for it, later ("AWS AppConfig
  write it for later"): a hosted configuration profile declared by Alchemy, read through a
  `UsageLimits` layer with a cache of at least the 60 s poll interval, env the fallback.
- Message and its Run written in one transaction by `AskChatService.ask`: one aggregate, or two
  whose boundary is wrong (Domains › building blocks) — `application/chat/services/ask-chat.service.ts:76-90` — open
- Relations per module with Drizzle's `defineRelationsPart`, so chat's read nesting (`newestRun`,
  `replyOf`) leaves the kernel — `kernel/data/relations.ts:16-21`; `repos/drizzle/drizzle-orm/src/relations.ts:1878` — open
- L4's spend check as a read-model query (`SUM(cost_nanousd)` by user and window), not through
  aggregates (Domains › bounded contexts, read side) — L4 — open
- `kernel/data` still described as holding "a repository per store" though repositories live in
  each module's `data/` since L1.73 — `docs/knowledge/architecture.md:18`, `glossary.md:210,223` — open
- The README image's data box lists "tables, entities, repositories" and its modules line lacks
  `usage`, which needs a layout change — `.misc/readme/build.py:407,412` — open
- The services overrides' messages still say "no use case" though the pattern went with the
  folder; the first use case adds its bans back — `.misc/lint/biome.base.json` — open
- The fallback to the code's price as a unit of its own, not a `catchTag` inside the meter's
  `billTo` (L2's review) — `application/usage/services/user-llm-usage-meter.service.ts` — open
- `method-applies-its-own-rules`' Subject still reads "a service's method" though a base
  `<Model>Service` holds no rule since L2.6 — `.claude/rules/design/domain-rules.md:36` — open
- L2.2's body states facts no command's output showed (`commit-scope.md` ›
  `body-says-what-and-why`); a commit seen is never amended, so it stays — L2.2 — open
- A cell of `$0 / MTok` passes the page's pattern and stores a free model, which no allowance
  would ever stop; refusing a zero price is a rule the Intent does not name (Rules of L3's
  draft) — `application/usage/adapters/llm-price-page.client.ts` — open
- The page's columns are read by position: a page that adds or moves a column stores another
  column's price without an error — `application/usage/adapters/llm-price-page.client.ts` — open
- A model's first row wins: a page listing Haiku's "over 100,000 tokens" row first would store
  its 5× price — `application/usage/adapters/llm-price-page.client.ts` — open
- `LlmPricePageClient.read` has no test of its own (the URL, a non-200 dying) —
  `application/usage/adapters/llm-price-page.client.ts` — open
- Without `.alchemy/app.env` the command fails with the platform's NotFound, not a message that
  says to run `make app-start` — `scripts/llm-price/refresh-llm-price.command.ts` — open
- `make llm-prices` reaches only the tree's stage through `.alchemy/app.env`; a deployed stage
  (`prod`, `pr-<n>`) and CI have no such file. The command takes the stage, as `deploy-app` does
  (`StagePolicy.ensureKind`), and reads that stage's database address and secret from its Alchemy
  state, the way the deploy's `direct` migrations reach Aurora, never from GitHub's environment
  (the owner, 2026-12-15) — `scripts/llm-price/refresh-llm-price.command.ts`,
  `runtime/templates/aurora-database.template.ts:100` — open
- `refresh` kills `update`'s error by `Effect.orDie`, which would also kill any typed error a later
  change adds; `Effect.catchTag('LlmPriceNotFoundError', Effect.die)` in the tail names it
  (`errors-and-logs.md` › `failures-in-one-tail`, judgement; `reply-chat.service.ts:137`) —
  `application/usage/services/refresh-llm-price.service.ts` — open
- `RefreshLlmPriceService.layer` closes `LlmPricePageClient.layer`, where `layers.md` ›
  `layer-provides-its-dependencies` keeps an adapter open and the facade exports no `.client`;
  the rule's Applicability could name a client with no settings (judgement) —
  `application/usage/services/refresh-llm-price.service.ts` — open
- The page client's helpers `read*` are pure parses beside `read`, a fetch (`name-and-body.md`,
  a pun), each used once (`composing.md` › `step-used-once-stays-in-its-flow`, judgement) —
  `application/usage/adapters/llm-price-page.client.ts` — open
- Refresh's test asserts `update`'s `set` and `where`, which `llm-price.service.test.ts` owns
  (`tests.md` › `rule-once-at-its-lowest-seam`, judgement) —
  `application/usage/__tests__/services/refresh-llm-price.service.test.ts` — open
- The client's precedent (`repos/effect/ai-docs/src/50_http-client/10_basics.ts`) retries a
  transient failure (`HttpClient.retryTransient`); the Shape gives no reason for none
  (`core.md` › `shape-copies-its-precedents-mechanisms`, judgement) — L3's Shape — open
- L3.1's body states "which typechecks" with no command and lists its reading order by shortened
  paths (`commit-scope.md`); a commit seen is never amended, so it stays — L3.1 — open
- Dollars to whole nanousd written once: the page client's chain (`fromString`, `multiply`,
  `isInteger`) and L4's allowance codec are two copies, L6's budget would be a third (Design of
  L4's Shape, worth exploring) — `application/usage/adapters/llm-price-page.client.ts:71-74` — open
- The limits read per ask, not once at the api's start, so AppConfig's source changes no reader's
  shape (Design of L4's Shape, speculative) — L4, L6 — open
- `USER_ACTIVE_RUNS_LIMIT` is chat's value, its slots rule chat's (stops 3), not one `UsageLimits`
  of four (Design of L4's Shape, speculative); settle before L5 — L5 — open
- A role for top-level services, `.facade` (`<Name>Facade`), so a facade's export reads as one
  and Biome refuses an inner service in `index.ts`; every facade's services renamed (the owner,
  2026-12-15, "b ok") — micro after L4 — open
- L4.1's body: "Read in this order:" lists some files without their path and misses the
  migration's `snapshot.json`; the unit runs "seen red first" name no command; the retry's
  429-before-404 is stated without a test (`commit-scope.md`); a pushed commit is never amended,
  so it stays — L4.1 — open
- Nothing tests the allowance's `Config` layer: drop its provide in `ApiApp.layer` and tsc and
  tests stay green, every ask passes, as the `Reference`'s default is none (Hunt, Design, shown by
  `git grep`) — `apps/api/api.layer.ts` — done by L4.3: a `Context.Service`, tsc demands its layer
- The facade guard now admits any file directly in `services/` (a helper, a test fake); the
  `.facade` micro names a role for a setting so the ban narrows (Hunt, shown) —
  `.misc/lint/biome.base.json:152` — open
- `LlmUsageWhere` and `LlmUsageEntitySelectWhere` require `userId`; L6's budget sums every user's
  rows of the day (Design, worth exploring) — `application/usage/services/llm-usage.service.ts:12`,
  `application/usage/data/llm-usage.entity.ts:9` — L6 — open
- `LlmUsageLimitReachedError`'s message speaks of the user's spend; L6 reuses the rule for the
  service's budget (Design, worth exploring) — `application/usage/domain/llm-usage-limit.model.ts` — L6 — open
- Rows are summed by `createdAt` but stamped by `periodStartedAt`: a usage whose period was read
  before `endsAt` and inserted after counts in no period; at L7 one method returns
  `{ period, totals }` for the check and the route (Design, Hunt, claimed) —
  `application/usage/services/user-llm-usage.facade.ts` — L7 — open
- `selectFirst`'s `orderBy` copies `EntityOrder.inCreationOrder`, shaped for relational queries;
  `llmUsages` in `kernel/data/relations.ts` would give `db.query.llmUsages.findFirst` (Rules,
  Design, speculative) — `application/usage/data/llm-usage.repository.ts:58` — open
- The toggle-to-`Option` layer becomes three copies at L5 and L7 (Design) — `apps/api/api.layer.ts` — L5, L7 — open
- `UserLlmUsageService` holds the period and the allowance; the worker's meter, which needs the
  period alone, builds the allowance too; with AppConfig the worker would gain its client (Design,
  speculative) — `application/usage/services/user-llm-usage.service.ts` — done by the micro's
  "Read the current period in its own service": the period is `PeriodLlmUsageService`'s, which the
  meter reads, and the allowance alone is the facade's (now `UserLlmUsageFacade`)
- `getCurrentPeriod`'s one caller is the meter inside usage, so the facade exports
  `LlmUsagePeriod`, which no outside module reads (`layering.md` ›
  `verb-model-service-is-the-last-grouping`, `module-entries.md`, judgement) — `application/usage/model.ts:4` — done by
  the micro's "Read the current period in its own service": `LlmUsagePeriod` left the model entry
- The worker reads `USER_ALLOWANCE_*` it never applies: `UserLlmUsageService`'s `make` yields the
  allowance even for `getCurrentPeriod`, all the meter uses, so a worker with the allowance on and
  no `USER_ALLOWANCE_USD` fails at start; the period read apart from the check removes it (L4.3's
  implementer) — `application/usage/services/user-llm-usage.service.ts:31` — done by the micro's "Read
  the current period in its own service": the meter reads `PeriodLlmUsageService`, which yields no
  allowance, and the worker no longer provides it
- `application/CLAUDE.md` says an `adapters/` file never reads a key of its own through `Config`;
  a setting in `services/` now does (`layerFromConfig`), and no line names it (L4.3's
  implementer) — `application/CLAUDE.md:7-12` — open
- The toolkit's replays for L4's rule edits (the use case narrowed, the verb list, the settings
  rules), run once after the `.facade` micro, which edits the same rules (the owner, 2026-12-15) —
  micro after L4 — open
- L4.4's second `Decision:` cites `CONFIG.md:303` for a sentence at
  `repos/effect/packages/effect/CONFIG.md:301`; a pushed commit is never amended — L4.4 — open
- At L5 the active-Runs limit must not be yielded in `AggregateChatService.make`, as the worker
  builds that service; the ask flow, which only the api runs, passes the limit as an argument —
  `application/chat/services/aggregate-chat.service.ts` — L5 — open
- `LlmError` crosses `ReplyChatFacade` and `TitleChatFacade`, against the facade's check on its
  types — `application/chat/services/reply-chat.facade.ts`,
  `application/chat/services/title-chat.facade.ts` — open
- The facade guard judges the path, not the name: a `.facade` file re-exporting a
  `<Model>Service` passes, and so does a service in a file with no suffix; nothing guards "only
  the aggregate service writes Message and Run", as `RunService` and `Transaction` are still
  admitted in ask's override and the title facade's (Hunt, shown) —
  `.misc/lint/biome.base.json:153` — open
- `AggregateChatWhere` duplicates `ReplyChatWhere`, two names for one value, and the facade may
  not take an inner file's type — `application/chat/services/aggregate-chat.service.ts:24` — open
- The rules of `AggregateChatService` are tested only through the facades of reply and ask
  (`tests.md` › `rule-once-at-its-lowest-seam`), and the same `startedAt`/`firstUsage` fixture is
  copied in two usage tests; awaits the owner's word —
  `application/usage/__tests__/services/period-llm-usage.service.test.ts:17-36`,
  `application/usage/__tests__/services/user-llm-usage.facade.test.ts:19-36` — done by
  edd1bc9777
- `UserChatFacade` holds two sets of methods that do not overlap: ask and retry, over the ask
  service and usage, and the other five over `ChatService` (`name-and-body.md`, question 5) —
  `application/chat/services/user-chat.facade.ts:20` — open
- "aggregate" is both DDD's noun (`AggregateChatService`) and a read verb
  (`LlmUsageService.aggregate`) — `docs/knowledge/glossary.md` — open
- `composing.md:30-32`'s exception for an aggregate service has no example —
  `.claude/rules/effect/composing.md:30` — open
- The span names `AggregateChatService.start|complete` now appear in a failed Run's stored text
  (`Cause.pretty`); accepted, as text for operators —
  `application/chat/services/aggregate-chat.service.ts` — open
- `ChatPolicy.ensureNoActiveRun` checks a chat read before the transaction, and `retry` opens
  none; L5 moves the check inside, with the user's active Runs (from ddd-structure's Later) —
  `application/core/chat/services/chat/chat-aggregator.service.ts:77` — open
- (L5) `service-roles.md` › `creating-check-in-its-creator` (Subject, Requirement, Purpose): a count of
  an owner's active records is a check the command's `<Model>Messager.layerWithLimits` runs before
  the flow, stated once; `decisions.md:972-975` and `domain-map.md:60-63` link it — open.
- (L5) `service-roles.md` › `one-controller-per-aggregate`: a `Messager`'s command is called by the
  handler after the controller's `getOne`, and another module's check runs in the Messager's
  wrap — open.
- (L5) `layers.md`: Applicabilities for a wrap-only closed layer (no `layer`) and for routes providing
  a wrap's layer (`handler-group-provides-its-services`) — open.
- (L5) `composition.md`'s wrap example names its method's span after the inner one; a wrap traces only
  the step it adds — open.
- (L5) `error-classes.md` › `errors-flat-and-declared`: the inner `ChatMessager` declares the wrap's two
  429s it never raises; an Applicability for a wrap's errors on the shared shape, put to the owner
  in the step's report — open.
- (L5) `naming-verbs.md`: `count`, a read of how many records a `where` selects, a number, beside
  `aggregate` — open.
- (L5) `decisions.md:176-183` (the ask's flow, now with L7's budget check after the user's spend)
  — done in L7.2: its checks in order, 404, the user's spend, the budget, the active Runs, 409.
- (L5) `decisions.md:972-978` (the creating check, the controller); `domain-map.md:56-58`;
  `architecture.md:89,255`; `database.md:257-262` with the overshoot written once
  (`writes-and-sends.md:46-47`, `service-roles.md:69-70` linking it) — open.
- (L5) `glossary.md`: a "Run limit" entry; Active Run (`:111`); "Limit (a user's)" (`:183`) "Not the
  Run limit" — open.
- (L5) `tooling.md:430,433`, `aws.md:164`: the two keys (`.env.example` done in L5.7), and L7's
  `GLOBAL_BUDGET_PER_DAY_ENABLED`, `GLOBAL_BUDGET_PER_DAY_USD` (`.env.example` done in L7.1) — done
  in L7.2.
- (L5) The README image says `UserChatController.ask` over `ChatMessager` — `.misc/readme/build.py:456`
  — open.
- (L5) `UserRunLimit.layerFromConfig`'s cases (off, on, on without a value, `0`, `2.5`, `yes`), as
  `user-llm-usage-limit.test.ts` — open.
- (L5) `createMessage` returning the `Message` with its Run: a case of its own in
  `chat-aggregator.service.test.ts` — open.
- (L5) `RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile, an unordered
  `.limit(1)` — open.
- (L5) `db.$count` in place of `select({ count: count() })` — open.
- (L7) The toggle's union has three copies (L4, L5, L7): `user-llm-usage-limit.ts`, `user-run-limit.ts`,
  `llm-usage-global-budget.ts` — open.
- (L5) The exact limit under parallel asks, the service's active Runs and the count's cost: roadmap 39,
  `active-runs-hardening` (Knowledge) — open.
- (L5) `error-classes.md` › `errors-flat-and-declared`: an Applicability for a wrap on its service's
  own tag, which declares its errors on the shared shape (the owner, 2026-12-16: "2. A") — open.
- (L5) `repositories.md` › `one-shape-per-entity` and `row-codec.md` › `rows-through-row-codec`: an
  Applicability for a count, which returns a number (`run.repository.ts`, `count`) — open.
- (L5) `naming-symbols.md` › `method-argument-types-from-the-model`: allow `<Model><Method>Where` for a
  where argument, as `RunCount` would read as the number (`run-store.service.ts`,
  `RunCountWhere`) — open.
- (L5) A Run left active for good takes a place in the user's active-Runs limit: roadmap Later › From
  `queue-events` (the owner, 2026-12-16: "We will solve it, deffer for now") — open.
- (L5) `ChatMessager.layerNoDeps` is exported, so code inside `chat` can build a Messager with no limits;
  outside the module Biome keeps `ChatStore` unexported (Hunt) — open.
- (L5) L5.1's body states two facts with no command (`commit-scope.md` › `body-says-what-and-why`);
  the commit is pushed and never amended — open.
- (L5) `docs/knowledge/decisions.md:238-239` says `ChatMessager.retry` takes `{ id, userId }` and reads
  the chat; since L5.2 it takes the chat the handler read; `roadmap.md:803` cites that read — open.
- (L5) `createMessage`'s Run typed as present (a model of a user's message with its Run, or
  `Option.Some<Run>`), so tsc refuses a message without it; today `Effect.fromOption(…).pipe(
  Effect.orDie)` in `ChatMessager.ask` — done in L5.4 (`AskedMessage`).
- (L6) `NanousdFromUsd` has no test of its own: its decode is tested through
  `LlmUsageLimitFromUsd` (`llm-usage-limit.model.test.ts`), its encode (`"0.05"`, `"0.0632"`) only
  on the wire by `usage.handler.test.ts` (`tests.md` › `rule-once-at-its-lowest-seam`, judgement)
  — `application/supporting/usage/domain/llm-usage.util.ts` — open.
