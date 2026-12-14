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
| L2 | Prices in Postgres: `llm_prices`, insert-only, a row per new price of a model; `UserLlmUsageMeter` prices from the model's latest row, else the code's `llmPriceDefaults` with a warning logged; `ImportLlmPriceService` inserts a price only when it differs from the latest; a title reads its first 2 000 characters, so no prompt reaches Haiku's tier past 100 000 tokens · visible: a row inserted by SQL prices the next ask | minimal | build | in progress |
| L3 | `make llm-prices` parses Anthropic's `pricing.md` (Sonnet 5.5, Haiku 5.5) and imports it through `ImportLlmPriceService`, a row it cannot read failing the command · visible: `make llm-prices`, then `select model, input_nanousd, output_nanousd, created_at from llm_prices` | minimal | build | todo |
| L4 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | todo |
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

Kind: build (the signatures below can be written now). Pass: minimal.

Examples:

1. Given no row of `llm_prices` for `claude-sonnet-5-5`, when a reply's request is billed, then
   its cost is its counts × `llmPriceDefaults`' price and a warning `usage priced by defaults`
   carries the model · `user-llm-usage-meter.service.test.ts`, over a `LlmPriceService` double
   failing `LlmPriceNotFoundError`.
2. Given two rows of Sonnet's price, when a request is billed, then the newer prices it ·
   `llm-price.repository.e2e.ts` (`selectOne` returns the newest).
3. Given the newest Sonnet row equal to the page's, when the prices are imported, then no row is
   inserted and the import returns none for it · `llm-price-policy.test.ts`
   (`LlmPricePolicy.isChanged`), `import-llm-price.service.test.ts`.
4. Given a first message of 3 000 characters, when its title is asked, then the assistant reads
   its first 2 000 · `message.util.test.ts` (`MessageText.buildOpening`),
   `title-chat.service.test.ts`.

- [N:ai] Assumed: prices in billionths of a dollar per token, columns `input_nanousd`,
  `cache_write_nanousd`, `cache_read_nanousd`, `output_nanousd`, as `cost_nanousd` (the Map's
  visible check names them `input`, `output`).
- [N:ai] Assumed: only the 5-minute cache write is stored, the one the app asks for.
- [N:ai] Assumed: a failed price read is not caught: the usage's insert goes to the same database
  next, and a repository dies (`DbQuery.orDie`); its `Later` line stays open.
- [N:ai] Assumed: two imports at once may both insert the same price; the newest row still
  carries it, so no unique index, which would also refuse a return to an earlier price (a
  `Decision:` of the table's commit).
- [N:ai] Rules and Design passes on the draft, 2026-12-14: 13 findings fixed here (the price read
  moved from `LlmUsageService` to the meter; "unchanged" a value, not an error; the database's
  layer inside a scripts service; `LlmPriceId`; `Where.encode`; names in `llm-price`; docs the
  commits rewrite); the tier is the question below.

Shape:

Already there: the code's price table (`llm-usage-cost.ts:10`) and the pricing over it
(`LlmUsageCost.build`, `estimate`). Searched: `git grep -i pric -- '*.ts'` — that file and
comments only.

Decisions: [One initial migration](../../knowledge/decisions.md#one-initial-migration): the init
regenerated, as L1.72 did. [The data at the centre](../../knowledge/decisions.md#the-data-at-the-centre):
the table in `kernel/data/llm/`. `ai.md` › Each request's usage rewritten with the meter's price
read.

```
UserLlmUsageMeter.billTo
  ├─ LlmPriceService.getOne({ model }) ─ LlmPriceNotFoundError → llmPriceDefaults + logWarning
  └─ LlmUsageService.create(usage, price) ─▶ LlmUsageCost.build / estimate(…, price)
ImportLlmPriceService.import(prices)  (usage's facade; L3's command calls it)
  └─ per price: LlmPriceService.getOne → LlmPricePolicy.isChanged → create
```

| Unit | What | Neighbour |
|---|---|---|
| `kernel/data/llm/llm-price.table.ts` | `llmPrices`: `id`, `model`, four prices, `createdAt`; checks `>= 0`; index (`model`, `created_at`); `LlmPriceColumns`; re-exported by `kernel/data/llm/index.ts` | `llm-usage.table.ts:33` |
| `application/usage/domain/llm-price.model.ts`, `llm-price.util.ts` | `LlmPrice` (`Model.Class`, `LlmPriceId`), `LlmPriceWhere`, `LlmPriceNotFoundError`, `llmPriceDefaults` (moved from `llm-usage-cost.ts`, `satisfies Record<LlmModel, …>`) | `llm-usage.model.ts:34`, `llm-usage.util.ts:3` |
| `application/usage/domain/llm-price-policy.ts` | `LlmPricePolicy.isChanged(newest, price)`: the four prices by `Schema.toEquivalence` | `llm-usage-cost.ts:19` |
| `application/usage/domain/llm-usage-cost.ts` | `build(usage, price)`, `estimate(request, price)`: the price passed, no table read | itself |
| `application/usage/data/llm-price.repository.ts` | `insert`, `selectOne(where)`: the newest row of a model | `llm-usage.repository.ts:6`, `chat.repository.ts:51` |
| `application/usage/services/llm-price.service.ts` | `getOne(where)` or `LlmPriceNotFoundError`; `create(price)` | `llm-usage.service.ts:35` |
| `application/usage/services/import-llm-price.service.ts` | `ImportLlmPriceService.import(prices)`: inserts each changed price, returns those inserted | `ask-chat.service.ts` (a `<Verb><Model>Service`) |
| `application/usage/services/user-llm-usage-meter.service.ts` | reads the price, falls back with `Effect.logWarning('usage priced by defaults')` annotated by the model, passes it to `create` | itself |
| `application/usage/services/llm-usage.service.ts` | `create(usage, price)` | itself |
| `application/usage/index.ts`, `model.ts` | export `ImportLlmPriceService`; `llmModels`, `LlmPrice` | `index.ts:2` |
| `application/chat/domain/message.util.ts`, `services/title-chat.service.ts` | `MessageText.buildOpening(text)`: the first 2 000 characters; the title reads it · Example 4 | `message.util.ts:13` (`MessageText.isBlank`) |

Decided:

- [D] (the owner 2026-12-14, "1 ok") A: a title reads its opening text, capped by
  `MessageText.buildOpening` at 2 000 characters, and `llm_prices` stores no tier; the Map's
  "and its tier past 100 000 tokens" goes.

Visible: insert a row of `llm_prices` by SQL, ask in the chat, then
`select model, cost_nanousd from llm_usages` shows the cost at that price; with no row, the
worker's log shows `usage priced by defaults`.

## L3 — make llm-prices

Kind: build. Pass: minimal. Its Shape was drafted with L2's and split from it by the owner
(2026-12-14, "ok" to one commit per step, each viewable at once).

- [D] (the owner 2026-12-14, on the scripts importing only `kernel/config` and `packages/*`) "no,
  it could import application"

Examples:

1. Given today's page (a copy as a fixture: Sonnet's cache read `$0.10 / MTok<sup>2</sup>`, Haiku
   5.5's row `(for prompts up to 100,000 tokens)`), when it is read, then Sonnet costs 2 000 /
   2 500 / 100 / 10 000 nanousd a token and Haiku 100 / 125 / 10 / 500; given `$2.01 / MTok`, then
   2 010, exact · `llm-price-page.test.ts`.
2. Given a page whose Sonnet 5.5 row reads `$2 / token`, or that lacks Haiku 5.5, when
   `make llm-prices` runs, then it fails naming the row or the model, and nothing is inserted ·
   `llm-price-page.test.ts` (the read runs before any insert).

- [N:ai] Assumed: a page's `$x / MTok` read as a `BigDecimal` × 1 000, never a `Number`
  (`Number('2.01') * 1000` is `2009.9999999999998`: Design, shown).
- [N:ai] Assumed: the import reads `https://platform.claude.com/docs/en/about-claude/pricing.md`
  (200, `text/markdown`, 2026-12-14), the first table under `## Model pricing` only (the batch
  table repeats the names), a name mapped to an id by lower case and `-` once a parenthetical is
  cut (`Claude Haiku 5.5 (for prompts up to 100,000 tokens)` → `claude-haiku-5-5`), a `<sup>` cut
  from a cell, only the models of `llmModels`; a status other than 200 dies
  (`HttpClient.filterStatusOk`, no caller settles it).
- [N:ai] Assumed: the command writes to the tree's stage, its `DATABASE_URL` read from
  `.alchemy/app.env` through `AppEnv`, refused by `AppEnvMissingError` when the file is missing;
  `prod` is a later pass (the deployer reaches Aurora already:
  `aurora-database.template.ts:100`, migrations over `direct`).

Shape:

Already there: `ImportLlmPriceService.import` (L2); `DatabaseClient.layerClientFromUrl`
(`database.client.ts:46`); `AppEnv.DATABASE_URL` (`app-env.ts:30`).

Decisions: [Scripts as one CLI](../../knowledge/decisions.md#scripts-as-one-cli) imports
`kernel/config` and `packages/*` only; reversed by the owner's word above: the scripts take
`@app-template/application/usage` and `@app-template/kernel/data`, loaded by a lazy `import()` in
the one command that needs them, as the decision's "Revisit when" names (their static load takes
0.19–0.25 s beside `scripts --help`'s 0.13 s: Design, shown). Rewritten in that commit: the
decision, [architecture.md](../../knowledge/architecture.md)'s scripts lines (47, 264–266) and
its Dependency rules row, and `scripts/CLAUDE.md`'s lines on imports, settings (a stage's values
from `.alchemy/app.env` through `AppEnv`) and test doubles (`HttpClient`, the import's service),
within its 40 lines; the manifest's guard seen red on probes: `@app-template/runtime`, an app and
`#usage/…` stay refused by TS2307..

```
make llm-prices ─▶ scripts/llm-price/import-llm-prices.command.ts
  └─ LlmPriceScriptService.import ── reads .alchemy/app.env, provides the database
       ├─ LlmPricePageClient.read ──GET pricing.md──▶ platform.claude.com
       ├─ LlmPricePage.build(markdown) ──▶ prices of llmModels | LlmPricePageRowError
       └─ ImportLlmPriceService.import(prices)  (usage's facade)
            └─ per price: LlmPriceService.getOne → LlmPricePolicy.isChanged → create
```

| Unit | What | Neighbour |
|---|---|---|
| `scripts/llm-price/llm-price-page.ts` | `LlmPricePage.build(markdown)` | `stage/stage-policy.ts` |
| `scripts/llm-price/llm-price.model.ts` | `LlmPricePageRowError`, `AppEnvMissingError`, each with `CliError.userMessage` | `stage/stage.model.ts:6` |
| `scripts/llm-price/llm-price.client.ts` | `LlmPricePageClient.read`: the page's text over `HttpClient`, `FetchHttpClient.layer` | `stage/alchemy.client.ts` |
| `scripts/llm-price/llm-price.service.ts` | `LlmPriceScriptService.import`: the env file, the database's layer, read, build, import | `stage/stage.service.ts:79` |
| `scripts/llm-price/import-llm-prices.command.ts`, `Makefile`, `scripts/main.ts`, `scripts/package.json` | prints each inserted price, or `unchanged`; target `llm-prices` with its `##` help and `.PHONY`; the subcommand; `@app-template/application` | `stage/reset.command.ts:7`, `Makefile:43` |

Decided:

- [D] (the owner 2026-12-14, "2 ok") The page's read lives in `scripts/llm-price/`; the daily
  schedule moves it.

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
  exploring) — `application/usage/domain/llm-usage-cost.ts:20,42` — L2 — open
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
- Haiku's 5× price past a 100 K-token prompt, which a long first message reaches through a title — `application/usage` (`LlmUsageCost`) — L2: the title's text capped at 2 000 characters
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
- A price's `created_at` is when `make llm-prices` saw it, not when Anthropic applied it; exact
  reconciliation needs the release notes' date — L3 — open
- The unanswered attempt's row (`timeout`, zero tokens, estimated) chosen inside the service's
  `Match`, a rule for a pure static in `domain/` (`domain-rules.md` › `rule-is-a-pure-function`,
  judgement) — `application/usage/services/llm-usage.service.ts:45-68` — open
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
  recut, shown) — `apps/worker/chat/chat-usage-meter.layer.ts` — L2 — open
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
  `apps/worker/chat/chat-usage-meter.layer.ts`, `application/usage/services/llm-usage.service.ts` — L2 — open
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
