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

No-gos (accepted by the owner): the web's page of a usage (`web-app`, 7); signing in and a share
for users nobody knows (`identity-cost`, 35); payment and credits.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Every billed attempt of the reply, summary and title is a priced row of `llm_usages`; a timeout is not retried and leaves an estimated row · visible: an ask, then `select purpose, outcome, cost_nanousd from llm_usages` | minimal | build | in progress |
| L2 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | todo |
| L3 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, by slots in `runs` · visible: 11 parallel asks, 10 pass, one 429 | minimal | build | todo |
| L4 | The service's daily budget, behind its toggle, refuses every ask once spent · visible: a script at a small budget | minimal | build | todo |
| L5 | `GET /usage`: spent (clamped), limit, renewal, tokens and calls · visible: `curl /usage` | minimal | build | todo |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

## L1 — Every billed attempt is a priced row

Kind: build (the signature can be written now). Pass: minimal.

### Examples

- Given a reply of Sonnet 5.5 answered at once with 10 uncached, 20 cache-write and 100
  cache-read input tokens and 5 output tokens, when the worker replies, then one `llm_usages` row
  holds the user, `reply`, `end_turn`, the four counts and 10×2 000 + 20×2 500 + 100×100 +
  5×10 000 = 130 000 nanousd, `cost_estimated` false. Seam: `ChatAssistant` over a recording
  `HttpClient`, the metered client and a mocked `LlmUsageRepository`
  (`application/chat/__tests__/adapters/chat-assistant.llm.test.ts`).
- Given a reply answered 529, then ok; a title whose schema fails three times; a reply cut at
  `max_tokens`, when each is asked, then a row per answered attempt: 1, 3, 1 (`max_tokens`); the
  529 none. Same seam.
- Given a reply whose connection times out, when it is asked, then it is sent once, not retried,
  and one row holds `timeout`, `cost_estimated` true and the request's bytes × 2 000 + 16 000 ×
  10 000 nanousd. Seam: `LlmClient.layerClientRecorded` over an `HttpClient` that fails
  (`kernel/llm/__tests__/llm.client.test.ts`) and `LlmCall.ask` (`llm-call.test.ts`).
- Given token counts of each model, when priced, then the cost is the sum of each kind times its
  price. Seam: `LlmUsageCost.build` (`application/usage/__tests__/domain/llm-usage-cost.test.ts`).
- Given rows inserted, when read back, then each column holds what was written, and a row of an
  unknown user is refused. Seam: `kernel/data/__e2e__/llm/llm-usage.repository.e2e.ts`.

Visible: `make app-start MODE=local`, an ask, then
`select purpose, outcome, cost_nanousd from llm_usages` shows `reply` and `title`.

### Shape

Already there: none, searched `git grep -i -E 'price|nanousd|usage'` over `kernel application
apps packages`; the reply's usage alone is kept, on its Run (`kernel/data/chat/run.table.ts:56`),
which stays.

Decisions: [The language model in the kernel](../../knowledge/decisions.md#the-language-model-in-the-kernel):
kept, the kernel builds the client and now reports each attempt of it, knowing no user or price;
[Modules by capability](../../knowledge/decisions.md#modules-by-capability): a new module
`usage` holds the price, the row and their rule; [A module's layers](../../knowledge/decisions.md#a-modules-layers):
the worker joins the kernel's report to the module's service, as neither may import the other's
layer.

The flow of one attempt:

```
ChatAssistant.reply(messages, userId)
  provideService(LlmCaller, {userId,'reply'}) ─▶ LlmCall.ask ─retries─▶ generateText
    AnthropicLanguageModel ─createMessage─▶ LlmClient.layerClientRecorded   (kernel/llm)
       ─createMessage─▶ AnthropicClient ─HTTP─▶ Anthropic
       onExit: answered | TransportError | interrupt ─▶ LlmAttempts.record(attempt)
  worker: LlmAttempts ◀─ LlmAttemptsUsage (apps/worker): reads LlmCaller
       ─▶ LlmUsageService.create ─▶ LlmUsageCost.build ─▶ LlmUsageRepository.insert
```

| Unit | Change | Neighbour |
|---|---|---|
| `kernel/data/llm/llm-usage.table.ts`: `llm_usages` (`id`, `user_id` → `users`, `purpose` enum, `outcome` text, `model`, the four token counts, `cost_nanousd` bigint, `cost_estimated`, `created_at`), index `(user_id, created_at)`; its migration; `LlmUsageColumns` | new | `kernel/data/chat/run.table.ts:44` |
| `kernel/data/llm/llm-usage.repository.ts`: `LlmUsageRepository.insert(row)` | new | `kernel/data/chat/run.repository.ts:28` |
| `kernel/llm/llm.client.ts`: `LlmAttempts`, a service `{ record(attempt) }`; `LlmClient.layerClientRecorded`, a wrap of `AnthropicClient` whose `createMessage` reports each attempt: its model, its usage and `stop_reason` when answered, else its request's bytes and `max_tokens` on a `TransportError` or an interrupt | new | the wrap: `composition.md` › Where a change goes, 2; `LlmClient.layerClientFromConfig` (`kernel/llm/llm.client.ts:30`); `LlmAttempts`: first of its kind, searched `Context.Service` in `kernel/` |
| `kernel/llm/llm-call.ts`: a `NetworkError` of reason `TransportError` not retried | edit | `kernel/llm/llm-call.ts:26` |
| `application/usage/`: entry, `package.json` exports and alias | new | `application/user/` and `application/package.json:9,21` |
| `application/usage/domain/llm-usage.model.ts`: `LlmUsage` (`Model.Class`), `LlmUsagePurpose`; `LlmCaller`, a `Context.Reference` of `Option<{ userId, purpose }>` | new | a model: `application/chat/domain/run.model.ts`; `LlmCaller`: first of its kind, searched `Context.Reference` in `application/` |
| `application/usage/domain/llm-usage-cost.ts`: `LlmUsageCost.build(model, tokens)` over a price table `as const satisfies Record<LlmModel, …>` | new | a value group `<Model><Value>.build` (`.claude/rules/drizzle/model-rules.md`); the table: `rule-by-key-indexes-a-table` (`.claude/rules/effect/style.md`) |
| `application/usage/contract/`: `LlmCaller`, `LlmUsagePurpose` | new | `application/chat/contract/` |
| `application/usage/services/llm-usage.service.ts`: `LlmUsageService.create(usage)`, prices and inserts through `RowCodec.makeInsert` | new | `application/chat/services/message.service.ts` |
| `ChatAssistant`: each method takes `userId`, provides `LlmCaller` around `LlmCall.ask` | edit | `application/chat/adapters/chat-assistant.llm.ts:141` |
| `ReplyChatService`, `ContextChatService`, `TitleChatService`: pass the `userId` they hold | edit | `reply-chat.service.ts:82`, `context-chat.service.ts:84`, `title-chat.service.ts:34` |
| `apps/worker/worker.layer.ts`: `LlmAttemptsUsage`, a layer of `LlmAttempts` over `LlmUsageService`, reading `LlmCaller`; the assistant over `LlmClient.layerClientRecorded` | edit | `apps/worker/worker.layer.ts:53` |

### Notes

- [Q] The owner on the Shape, 2026-12-13: "1. application?" (of `LlmPrice`) and "2. I don't like
  that we inject business logic over telemetry. could we find more native way?"
  - [R] A native way in `effect/ai` to read each attempt's usage, and where the price and the
    recording live by the architecture: two researchers on the first, one on the second, a
    synthesis and a check, on Opus high.
  - [A] The owner: "Leave it for later. Take everything you could from current llm/client.":
    the usage each answered attempt returns; a title's schema failure goes to Later.
  - [N:ai] My miss: the price row was marked first of its kind but never checked against
    `rules-and-models-stay-in-modules` (`.claude/rules/design/modules.md`), as Knowledge put the
    meter in `kernel/llm` and I took the prices along with it; each new row is checked against the
    rules of its kind before the Shape goes to the owner.
  - [A:ai] Research of 2026-12-13 (two researchers on effect/ai, one on placement, a synthesis,
    a check; Opus high; runs over a mocked `HttpClient` in the scratchpad):
    - The native seam is the client the app already builds: `AnthropicLanguageModel.make` reads
      `AnthropicClient` once (`repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:736`)
      and calls `client.createMessage` once per attempt (`:805`), before any schema decode
      (`repos/effect/packages/effect/src/ai/LanguageModel.ts:1035-1050`). A layer that wraps
      `createMessage` (composition's wrap) saw every billed attempt: a success, a cut, a refusal,
      a title's schema failure ×3 (3 rows), a 529 then ok (1 row), an interrupt (an estimate).
      Its cost: `AnthropicClient.Service` is `@stability unstable` (`AnthropicClient.ts:40`).
    - `response.usage` read inside the retried effect, the documented use
      (`repos/effect/ai-docs/src/71_ai/10_language-model.ts:86-90`), misses a title whose JSON is
      cut at `max_tokens`, and a title through `generateText` loses the provider's JSON schema
      (`LanguageModel.ts:1015-1022`).
    - The price, the formula and the row's write are a rule: `application/usage`
      (`.claude/rules/design/modules.md`, `rules-and-models-stay-in-modules`); the kernel may not
      name `UserId` (`application/user/domain/user.util.ts:3`; `docs/knowledge/architecture.md:94`).
    - A Bun `fetch` cut by its `timeout` fails as `TransportError`, not as an interrupt (a
      `Bun.serve` that never answers), and `NetworkError.isRetryable` is true for it
      (`AiError.ts:122`): `LlmCall.ask` sends it three times today.
- [N:ai] Assumed: `period_started_at` comes in L2 with the window that reads it; L1 has no reader
  for it (stops, 6).
- [N:ai] Assumed: no `provider_request_id`: no branch or operator reads it in this lab (stops, 6).
- [N:ai] Assumed: one `cache_write_tokens` column priced at the 5 m rate, as the app sends only
  `{ type: 'ephemeral' }` (`chat-assistant.llm.ts:122`); the 1 h split stays in Later.
- [N:ai] Assumed: `LlmUsageRepository` gets `insert` alone; `selectTotal` and `selectMany` come
  with their readers in L2 and L5 (`tests-are-no-caller`, `.claude/rules/design/minimal.md`).
- [N:ai] Assumed: `outcome` is Anthropic's `stop_reason` as the response gives it (`end_turn`,
  `max_tokens`, `refusal`, …) or `timeout`; an interrupt mid-call (the worker stopped) is billed
  as a disconnect, so it writes an estimate under `timeout` too.
- [N:ai] Assumed: a `TransportError` that never reached the provider (a refused connection) also
  writes an estimate; the overcount errs toward the owner's budget.
- [N:ai] Assumed: `user_id` → `users` with no action on delete: no user delete exists, and a
  delete that drops usages would reset an allowance.
- [N:ai] Assumed: an attempt with no `LlmCaller` provided dies in `LlmAttemptsUsage`, as a call
  no user owns breaks the Intent; only a test catches a missing provide (a `Context.Reference`,
  as a required service would leak into `createMessage`'s type).
- [N:ai] Assumed: prices by the requested model's name (`claude-sonnet-5-5`); a name with no row
  dies at the price. Haiku's 5× rate past a 100 K-token prompt is in Later.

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

## Later

- The owner told when the service's budget trips — L4 — open
- A weekly limit over the 24 h window, as Claude.ai has — L2 — open
- A title whose schema fails is billed but leaves no row: `generateObject` drops the usage (`StructuredOutputError.usage` never filled); the owner: "Leave it for later" — `chat-assistant.llm.ts:176` — open
- A billed 200 the provider fails to decode leaves no row — `kernel/llm` (`LlmMeter`) — open
- A lower bound for an interrupted call needs the raw stream's events — `kernel/llm` — open
- `StructuredOutputError.usage` filled upstream, so no telemetry hook is needed — upstream — open
- The list of calls, `GET /usage/calls` — L5 — open
- Cache writes split 5 m / 1 h on the wire — L5 — open
- Haiku's 5× price past a 100 K-token prompt, which a long first message reaches through a title — `kernel/llm` (`LlmPrice`) — open
- The glossary's words for usage, allowance, budget and slot — close — open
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
