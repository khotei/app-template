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
| L3 | `make llm-prices` runs `RefreshLlmPriceService.refresh`, which reads Anthropic's `pricing.md` (Sonnet 5.5, Haiku 5.5), diffs it against the stored rows and creates or updates them, a row it cannot read failing the command · visible: `make llm-prices`, then `select model, input_nanousd, output_nanousd, updated_at from llm_prices` | minimal | build | todo |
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

Kind: build. Pass: minimal. Its Shape was drafted with L2's and split from it by the owner
(2026-12-14, "ok" to one commit per step, each viewable at once).

- [D] (the owner 2026-12-14, on the scripts importing only `kernel/config` and `packages/*`) "no,
  it could import application"

Examples:

1. Given today's page (a copy as a fixture: Sonnet's cache read `$0.10 / MTok<sup>2</sup>`, Haiku
   5.5's row `(for prompts up to 100,000 tokens)`), when it is decoded, then Sonnet costs 2 000 /
   2 500 / 100 / 10 000 nanousd a token and Haiku 100 / 125 / 10 / 500; given `$2.01 / MTok`, then
   2 010, exact · `__tests__/adapters/llm-price-page.client.test.ts` (`LlmPricePage.decode`, plain
   strings, no layer).
2. Given a page whose Sonnet 5.5 cell reads `$2 / token` or `$ / MTok`, or that lacks Haiku 5.5,
   when it is decoded, then it dies naming the cell or the model · the same test; and when the
   read dies, the refresh writes nothing · `refresh-llm-price.service.test.ts`.
3. Given Sonnet stored at today's price and Haiku at another, when the prices are refreshed, then
   `update` is handed Haiku's prices alone, no row is inserted, and the refresh returns
   `{ created: [], updated: [Haiku] }` · `refresh-llm-price.service.test.ts`, over
   `Layer.mock(LlmPriceRepository, …)` and a page double; the equal and new cases are
   `llm-price-policy.test.ts`'s.

- [N:ai] Assumed: a cell matches `^\$\d+(\.\d+)? / MTok$` once a `<sup>` is cut, then is read as
  a `BigDecimal` × 1 000, never a `Number` (`Number('2.01') * 1000` is `2009.9999999999998`;
  `BigDecimal.fromString('')` is `Some(0)`, `BigDecimal.ts:1359`: Design, shown), so a blank cell
  dies instead of storing a free model.
- [N:ai] Assumed: the page is `https://platform.claude.com/docs/en/about-claude/pricing.md` (200,
  `text/markdown`, 2026-12-14), the first table under `## Model pricing` only (the batch table
  repeats the names), a name mapped to an id by lower case and `-` once a parenthetical is cut
  (`Claude Haiku 5.5 (for prompts up to 100,000 tokens)` → `claude-haiku-5-5`), only the models
  of `llmModels`. No caller settles a failed read, so each dies (`failures.md` ›
  `client-failure-no-caller-settles-is-a-defect`): a status other than 200
  (`HttpClient.filterStatusOk`, then `Effect.orDie`), a cell or model it cannot read, and
  `update`'s `LlmPriceNotFoundError`, a lost race right after `list`; `refresh` is
  `Effect<{ created, updated }>`.
- [N:ai] Assumed: the command writes to the tree's stage, its `DATABASE_URL` read from
  `.alchemy/app.env` through `AppEnv`, whose own error names a missing value; `prod` is a later
  pass (the deployer reaches Aurora already: `aurora-database.template.ts:100`).
- [N:ai] Rules and Design passes on the draft, 2026-12-14: fixed here the Biome overrides and
  their probes, the page read outside the transaction, `{ created, updated }`, the singular
  command name, `LlmPrice` in the model entry, a blank cell, the errors as defects, the parse as
  a static, Example 3 at its seam, the docs the commit rewrites.

Shape (rewritten at L2's close, after the owner's words of 2026-12-14 on the price write, in
order: "how it will get new prices?? I believe it will be new service with fetch…", "so this is
should be usage place service to fetch markdown, then make diff (policy) and update/create (third
service) which wrap fetch service??", "Inline. it inside RefreshLlmPriceService.refresh"):

Already there: `LlmPricePolicy.diff`, `LlmPriceService.list`, `create`, `update` (L2);
`DatabaseClient.layerClientFromUrl` (`database.client.ts:46`); `AppEnv.DATABASE_URL`
(`app-env.ts:30`); `FetchHttpClient.layer` (`repos/effect/…/http/FetchHttpClient.ts:257`).
Searched `git grep -n "Refresh\|LlmPricePage\|pricing.md"`: none.

Decisions: [Scripts as one CLI](../../knowledge/decisions.md#scripts-as-one-cli) imports
`kernel/config` and `packages/*` only; reversed by the owner's word above: the scripts take
`@app-template/application/usage` and `@app-template/kernel/data`, loaded by a lazy `import()` in
the one command that needs them, as the decision's "Revisit when" names (their static load takes
0.19–0.25 s beside `scripts --help`'s 0.13 s: Design, shown). What breaks: a change of usage's
facade now breaks the scripts' typecheck, and the scripts install drizzle and pg. [A module's
layers](../../knowledge/decisions.md): a service reaches an adapter only by an override of its
own file, as chat's reply does; refresh gets one.

```
make llm-prices ─▶ scripts/llm-price/refresh-llm-price.command.ts
  │   reads .alchemy/app.env; provides DatabaseClient.layerClientFromUrl, FetchHttpClient.layer
  └─ RefreshLlmPriceService.refresh()          usage/services/, exported by the facade
       ├─ LlmPricePageClient.read() ──GET pricing.md──▶ platform.claude.com
       │     └─ LlmPricePage.decode(markdown) ──▶ ReadonlyArray<LlmModelPrice> | dies
       └─ transaction.run(
            LlmPriceService.list → LlmPricePolicy.diff(prices, current)
            → LlmPriceService.create / update)  ──▶ { created, updated }
```

| Unit | What | Neighbour |
|---|---|---|
| `application/usage/adapters/llm-price-page.client.ts` | `LlmPricePage.decode(markdown)`, a pure static; `LlmPricePageClient.read()` over `HttpClient`, its `layer` leaving `HttpClient` to the host | `ChatAssistantPrompt` beside `ChatAssistant` (`chat-assistant.llm.ts:27,87`); Effect's `repos/effect/ai-docs/src/50_http-client/10_basics.ts:16` |
| `application/usage/services/refresh-llm-price.service.ts` | `RefreshLlmPriceService.refresh()`: reads the page, then lists, diffs, creates and updates piped on `transaction.run`; its `layer` provides `LlmPriceService`, `Transaction` and `LlmPricePageClient` | `ask-chat.service.ts:50,90` |
| `application/usage/index.ts`, `model.ts` | the facade exports `RefreshLlmPriceService`; the model entry `LlmPrice`, which the command prints | `index.ts`, `model.ts` |
| `.misc/lint/biome.base.json` | refresh and its test excluded from the services' and services' tests' overrides, each with an override of its own allowing `#usage/adapters/llm-price-page.client`; probes: another adapter from refresh, the client from another service, each seen red | the chat's reply override (`biome.base.json:320-323`) |
| `scripts/llm-price/refresh-llm-price.command.ts`, `scripts/main.ts`, `scripts/package.json`, `scripts/tsconfig.json`, `Makefile` | the command lazy-imports usage and the data layer, provides their layers, prints each created and updated price, or `unchanged`; the subcommand; the two dependencies and `references`, probes `@app-template/runtime` and `@app-template/api` seen TS2307; target `llm-prices` with `##` help and `.PHONY`; no command test, refresh's test holds the flow | `scripts/stage/reset.command.ts:7`, `Makefile:43` |
| docs | `decisions.md` › Scripts as one CLI; `architecture.md` › Dependency rules (`scripts` row), inside a module (`:106`), Where things live (a page client row beside `:242`); `naming.md:40` `.client` Where gains `adapters/`; `scripts/CLAUDE.md` imports, a command's layers, its test; `tooling.md:226` a target that runs no Alchemy; `ai.md` step 4: `make llm-prices` writes the rows | — |

Decided:

- [D] (the owner 2026-12-14, "2 ok") The page's read lives in `scripts/llm-price/`; the daily
  schedule moves it.
- [D] (the owner 2026-12-14, replacing the line above) "Inline. it inside
  RefreshLlmPriceService.refresh": the read, the diff and the writes in usage's
  `RefreshLlmPriceService`, no `SaveLlmPriceService`; the command only calls it.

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
