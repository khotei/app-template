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
| L4 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | shape |
| L5 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, by slots in `runs` · visible: 11 parallel asks, 10 pass, one 429 | minimal | build | todo |
| L6 | The service's daily budget, behind its toggle, refuses every ask once spent · visible: a script at a small budget | minimal | build | todo |
| L7 | `GET /usage`: spent (clamped), limit, renewal, tokens and calls · visible: `curl /usage` | minimal | build | todo |
| L8 | Later: the items of the open list the owner picks | hard | build | todo |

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

Goal: an ask or a retry by a user whose spend in their current period has reached
`USER_ALLOWANCE_USD` is refused with 429 `LlmUsageLimitReachedError { renewsAt }`; the worker
never refuses. Visible: `make reset && make app-start` (the owner's word, 2026-12-15),
`make llm-prices`; `.env` sets `USER_ALLOWANCE_ENABLED=true`, `USER_ALLOWANCE_USD=0.05`; a script
asks until the 429, then
`select user_id, period_started_at, sum(cost_nanousd) from llm_usages group by 1, 2`.

Settled with the owner (2026-12-15): the check sits in chat's facade service, `UserChatService.ask`
and `retry`, calling usage's facade, not in a use case; a service's `ensure<State>` reads what its
model's pure `ensure` needs and calls it; one general rule in usage over a total and a limit, the
user's case (which rows, which limit) in usage's service, which adds `userId` to its span; one
method decides the current period and the rest take the period it returns; `aggregate(where)`
returns every total of the rows a `where` with `{ from, to }` selects, no dates; the toggle
`USER_ALLOWANCE_ENABLED` defaults to `false`, and so will every limit's toggle; a suffix for
top-level services is a micro after L4 (Later).

Already there: the index `llm_usages_user_id_created_at_index`, "a sum over their rows since its
start" (`kernel/data/llm/llm-usage.table.ts:68`); the where's range form `{ from, to }`
(`kernel/data/data-where.ts:33`); a relational `findFirst` over a where
(`application/chat/data/message.repository.ts:42`); the config hook that copies what a Lambda's
init reads of `.env` at the plan (`docs/knowledge/tooling.md:391`); no limit is read from env yet
(`application/chat/services/chat-context-tokens-limit.ts:7`, a `Context.Reference`).

Decisions: [Use cases above the modules](../../knowledge/decisions.md#use-cases-above-the-modules)
and `.claude/rules/design/module-reactions.md` › `ordered-flow-is-a-use-case` are narrowed in this
commit (the owner's word): a check of another module before one module's flow is a synchronous
call from that module's facade service (`sync-call-or-event`); a use case stays for an order of
two modules' writes. Cost: chat's facade service now depends on usage's facade, an edge
`architecture.md › Module dependencies` already lists. [Migrations](../../knowledge/database.md#migrations):
`init` is regenerated. Knowledge's [D]s: the period, the env's value and toggle, the caller guards
and the callee records. `setting-by-who-knows-it` (`.claude/rules/effect/services.md:32`) changes
in this commit.

Shape (each row: the unit, then its neighbour):

| Unit | What | Neighbour |
|---|---|---|
| `llm_usages.period_started_at`; `init` regenerated | `timestamptz not null`, the start of the period a row belongs to | `createdAt`, `kernel/data/llm/llm-usage.table.ts:54` |
| `LlmUsage.periodStartedAt` (`usage/domain/llm-usage.model.ts`) | `Schema.DateTimeUtcFromDate.pipe(Model.FieldExcept(['update', 'jsonUpdate']))` | `userId`, `llm-usage.model.ts:24` |
| `LlmUsagePeriod` (`usage/domain/llm-usage-period.model.ts`), `LlmUsagePeriodState` (`usage/domain/llm-usage-period-state.ts`) | the model: a `Schema.Class` `{ startedAt, endsAt }`, `Schema.DateTimeUtc`, no member; its group: `duration` (24 h); `buildOpenFrom(now)`, the earliest start a period open at `now` can have; `buildCurrent(openStartedAt: Option<DateTime.Utc>, now)`, the open period, else a new one at `now` | `LlmUsageCost.build` (`usage/domain/llm-usage-cost.ts:8`); `DateTime.subtractDuration`, `addDuration` (`repos/effect/packages/effect/src/DateTime.ts:2394,2371`) |
| `LlmBilledRequest`, `LlmUsagePricing.build` | each arm carries `periodStartedAt`, picked as `userId` is | `llm-usage-pricing.ts:11,35` |
| `LlmUsageTotals` (`usage/domain/llm-usage-totals.model.ts`) | the read model of the rows a where selects, a `Schema.Class`: `calls`, `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `costNanousd`, zero with no rows; no dates | first of its kind (glossary › Read model: "none stands today"), searched: `Total\|Aggregate\|ReadModel\|sum\(` |
| `LlmUsageLimit` and `LlmUsageLimitReachedError` (`usage/domain/llm-usage-totals.model.ts`) | the limit: `Nanousd` above zero, a brand, and its codec from dollars (`Schema.BigDecimalFromString`, × 10⁹, whole); the error: `Schema.TaggedError` `{ renewsAt: Schema.DateTimeUtc }`, `{ httpApiStatus: 429 }`, with a `message`; both in `usage/model.ts` | `Nanousd` (`usage/domain/llm-usage.util.ts:15`); `RunActiveError` (`chat/domain/run.model.ts:65`) |
| `LlmUsageTotalsPolicy.ensureBelow(totals: Pick<LlmUsageTotals, 'costNanousd'>, { limit, period: Pick<LlmUsagePeriod, 'endsAt'> })` (`usage/domain/llm-usage-totals-policy.ts`) | the general rule: `limit: Option<LlmUsageLimit>`, none passes; `costNanousd ≥ limit` fails with `renewsAt: period.endsAt` | `ChatPolicy.ensureNoActiveRun` (`chat/domain/chat-policy.ts:12`) |
| `Where.encode` (`kernel/data/data-where.ts`) | a `DateTime` arm, alone or as a range's bound, encoded by `DateTime.toDateUtc`, as Drizzle's filter on a timestamp takes a `Date`; its case in `kernel/data/__tests__/data-where.test.ts` | its `Option` arm (`data-where.ts:31`) |
| `LlmUsageEntitySelectWhere` (`usage/data/llm-usage.entity.ts`) | `SetRequired<TableFilter<typeof llmUsages>, 'userId'>` | `LlmPriceEntitySelectWhere` (`usage/data/llm-price.entity.ts:12`) |
| `LlmUsageRepository.aggregate(where)`, `selectFirst(where)` | `aggregate`: one `select count(*), coalesce(sum(…), 0) × 5 … where DbFilter.encode(…)`, its one row; `selectFirst`: `select().from(llmUsages).where(DbFilter.encode(…)).orderBy(createdAt, id).limit(1)` (`llm_usages` has no relations, so no `db.query`), an `Option` | `LlmPriceRepository.selectOne` (`usage/data/llm-price.repository.ts:50`); `EntityOrder.inCreationOrder` (`kernel/data/data-entity-order.ts:5`); Drizzle's `count`, `sum` (`repos/drizzle/drizzle-orm/src/sql/functions/aggregate.ts:19,83`) |
| `LlmUsageService.aggregate(where)`, `getFirst(where)` | `LlmUsageWhere` = `{ userId, createdAt?: { from, to }, periodStartedAt?: { from, to } }`, `Where.encode`; `aggregate` decodes to `LlmUsageTotals`; `getFirst` the earliest usage as an `Option`, its absence an answer, not a failure | `LlmPriceService.getOne` (`usage/services/llm-price.service.ts:48`) |
| `UserLlmUsageService` (`usage/services/user-llm-usage.service.ts`), in usage's facade | `getCurrentPeriod(userId)`: the one place that decides the current period, `getFirst({ userId, createdAt: { from: buildOpenFrom(now) }, periodStartedAt: { from: buildOpenFrom(now) } })` (the `createdAt` bound keeps the read on the `(user_id, created_at)` index), then `buildCurrent`; `ensureUnspent(userId)`: annotates its span with `userId`, reads `UserLlmUsageAllowance` (yielded once by `make`, as `context-chat.service.ts:47` reads its limit), the period, `aggregate({ userId, createdAt: { from: period.startedAt, to: period.endsAt } })`, calls the policy | `UserChatService` (`chat/services/user-chat.service.ts:12`); `Effect.annotateCurrentSpan` (`repos/effect/packages/effect/src/Effect.ts:8784`) |
| `UserLlmUsageMeter.billTo` | `getCurrentPeriod(owner.userId)`, its `startedAt` into the billed request | itself: the price read before the write (`user-llm-usage-meter.service.ts:67`) |
| `UserLlmUsageAllowance` (`usage/services/user-llm-usage-allowance.ts`), in usage's facade | `Context.Reference<Option<LlmUsageLimit>>`, default none; its layer is a constant in `apps/api/api.layer.ts` (a layer for a service declared elsewhere), reading `USER_ALLOWANCE_ENABLED` (default `false`) and, only when enabled, `USER_ALLOWANCE_USD` through `LlmUsageLimit`'s codec, which `usage/model.ts` exports for it | `ChatContextTokensLimit` (`chat/services/chat-context-tokens-limit.ts:7`); `LlmClient.layerClientFromConfig` (`kernel/llm/llm.client.ts:50`) |
| `UserChatService.ask(where, text)`, `retry(where)` | `getOne(where)`, `usages.ensureUnspent(where.userId)`, then `AskChatService`'s same method; `AskChatService` leaves chat's facade (its readers: `apps/api/api.layer.ts`, `chat.handler.ts`, `apps/api/__tests__/testing/api.test-layer.ts`) | its own `create`, `rename` (`user-chat.service.ts:17-25`) |
| `chat.http.ts` `ask`, `retryRun`; `ChatHandler`; `ApiApp` | `error` gains `LlmUsageLimitReachedError`; the handlers call `userChats.ask` and `retry`; `ApiApp.layer` provides the allowance's constant layer | `chat.http.ts:50`; `chat.handler.ts:64`; `DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)` (`apps/api/api.layer.ts:81`) |
| Docs | `.env.example`; the use case's narrowing in every line that states it: `decisions.md` (its section, `:82`, `:140-141`), `module-reactions.md`, `composition.md:36-39`, `layering.md:64-65`, `architecture.md:386-387`, `application/CLAUDE.md:3`; `glossary.md:401` (the last grouping before a handler); `architecture.md:172` (the chat → usage edge, by kind of thing, no symbols); `naming-symbols.md` is at its 80 lines, so its verb list splits into a file of its own with the parent's `paths:`, adding a service's `ensure<State>`, `aggregate` (`aggregate<By>` for a grouping), `getFirst` / `selectFirst`, and `get<Value>` a value a service derives from its records (`getCurrentPeriod`); the facade's new lines narrowed too: `naming-symbols.md` › `type-names` (a `User<Model>Service` also runs its owner's flow over a `<Verb><Model>Service`), `layering.md` › `domain-service-owns-its-records` and `verb-model-service-is-the-last-grouping`'s Purpose, `use-cases.md` › `use-case-is-what-a-handler-calls`, `UserChatService`'s doc, `decisions.md:296-297` (chat's facade without `AskChatService`); `module-entries.md` › `facade-exports-top-level-services` (a setting its caller provides, as `UserLlmUsageAllowance`); `repositories.md` › `one-shape-per-entity` (an Applicability: a totals read returns its read model); `glossary.md` (`aggregate`, the verb: totals over rows, beside DDD's Aggregate); `glossary.md` (period, allowance, the read model that stands); `services.md` › `setting-by-who-knows-it` and `tooling.md` › `service-reads-its-settings` (a limit the owner sets per stage → a `Config` the app's layer names, with a `wrong → right`); `tooling.md:429,432`, `aws.md:162` (the keys the api reads and the hook copies) | — |

Examples (Given/When/Then; the seam that tests each):

1. Given the allowance disabled, When a user who spent 10 USD in their period asks, Then the ask
   passes. — `LlmUsageTotalsPolicy` test.
2. Given an allowance of 1 USD and 0.99 USD spent in the current period, When the user asks, Then
   the ask passes and may end past 1 USD. — policy test.
3. Given an allowance of 1 USD, a period started at 10:00 and 1.02 USD spent in it, When the user
   asks or retries at 20:00, Then 429 `LlmUsageLimitReachedError` with `renewsAt` 10:00 the next
   day, and no message or Run is stored. — policy test; `UserChatService` test; the handler test.
4. Given a user whose last period started 25 h ago, When a request is billed to them, Then its row
   starts a new period at now, and the next ask passes. — `LlmUsagePeriod` test;
   `UserLlmUsageService` test; `aggregate` and `selectFirst` e2e over rows of two periods.
5. Given the worker's summary or title billed past the allowance, Then it is recorded and never
   refused. — meter test.

[N:ai] Assumed: refusal at `spent ≥ allowance`; the allowance read once at the api's start; the
check and the ask are not atomic, so parallel asks may each pass it (L5's slots bound them); two
first requests racing each start a period, and the earliest wins, as Knowledge's [D] says; the
web shows the 429 as any failed ask (the usage page is a No-go); two queries per check, the period
then the aggregate.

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

## Later

- The owner told when the service's budget trips — L6 — open
- A weekly limit over the 24 h window, as Claude.ai has — L4 — open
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
