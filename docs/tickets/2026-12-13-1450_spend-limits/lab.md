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
| L1 | Every billed attempt of the reply, summary and title is a priced row of `llm_usages`; a timeout is not retried and leaves an estimated row · visible: an ask, then `select purpose, outcome, cost_nanousd from llm_usages` | minimal | build | todo |
| L2 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | todo |
| L3 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, by slots in `runs` · visible: 11 parallel asks, 10 pass, one 429 | minimal | build | todo |
| L4 | The service's daily budget, behind its toggle, refuses every ask once spent · visible: a script at a small budget | minimal | build | todo |
| L5 | `GET /usage`: spent (clamped), limit, renewal, tokens and calls · visible: `curl /usage` | minimal | build | todo |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

## L1 — Every billed attempt is a priced row

### Notes

- [R] Research of 2026-12-13, before the lab, by agents on Opus, each report checked by a second
  agent; sources below were read that day.
  - [A:ai] A call's cost: uncached input × base input price + cache write 5 m × 1.25 (1 h × 2)
    + cache read × 0.05 on Sonnet and Opus 5.5 (0.1 on Haiku 5.5) + output × output price;
    thinking is billed as output. Sonnet 5.5 per 1 M tokens: input 2, write 5 m 2.50, read 0.10,
    output 10 USD; Opus 5.5 twice that; Haiku 5.5 input 0.10, output 0.50, five times over a
    100 K-token prompt (platform.claude.com/docs/en/about-claude/pricing, /prompt-caching).
    `@effect/ai-anthropic` 4.2.1 maps `inputTokens.total` = uncached + cache write + cache read
    and keeps the raw usage, with the 5 m / 1 h split, in `metadata.anthropic.usage`
    (`repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:2040-2066`).
  - [A:ai] Billing on failure: "Failed requests aren't charged", but "If your client disconnects
    or times out in the middle of a request that was on track to succeed, that request is still
    charged" (support.claude.com/en/articles/8977456). A refusal before any output is billed only
    in the categories `bio`, `frontier_llm`, `reasoning_extraction`; a mid-stream one bills its
    input and the output streamed (/build-with-claude/refusals-and-fallback).
  - [A:ai] Where usage is lost today: `LlmCall.ask` retries without keeping an attempt's usage
    and fails any finish but `stop` (`kernel/llm/llm-call.ts:47-57`); `summarise` and
    `proposeTitle` drop it on success (`application/chat/adapters/chat-assistant.llm.ts:165-179`);
    a failed Run records none (`RunMove.fail`). `StructuredOutputError.usage` is declared and
    never filled (`repos/effect/packages/effect/src/ai/AiError.ts:983,1022`).
  - [A:ai] `Telemetry.CurrentSpanTransformer` sees every response before its schema's decode
    (`repos/effect/packages/effect/src/ai/LanguageModel.ts:962,1035`). A run on a mocked
    `HttpClient` recorded one row for each billed attempt: stop, `length`, refusal, a 529 then
    ok (one row), a title's schema failure ×3 (three rows); a timeout none. It misses a 200 the
    provider fails to decode.
  - [A:ai] The input count ahead: `count_tokens` is free but rate-limited and an estimate; no
    official local tokenizer exists for current models; `max_tokens` caps output, thinking
    included (/build-with-claude/token-counting, /thinking-steering-and-cost).
  - [A:ai] Effect modules weighed and rejected: `Workflow`/`Activity` (an Activity cut short
    runs again, so a second billed call; needs a runner and `cluster_*` tables); `RateLimiter`
    (memory or Redis store, its window drifts on an overshoot); `KeyValueStore.modify` (a get
    then a set, loses updates); `Semaphore`, `Tx*` (one process). No cost, budget or limit in
    `effect/ai`.
  - [A:ai] 1 000 parallel asks of one user at 99 % of 0.30 USD, Postgres 18.7, pool 60: a sum
    checked first let 1 000 through (50 to 3 300 USD), even with a pool of one, as a call's row
    exists only after the call; a count of active Runs then an insert, cap 3, left 86 active, one
    statement 44 to 51; slots under a unique index `(user_id, slot)` let 3 through; a hold row
    let 1. 1 000 new users against the service budget: sums and per-user slots let all through,
    a hold on one service row let 1.
  - [A:ai] Others: LibreChat holds the prompt's cost by a conditional update and caps parallel
    messages (default 2, opt-in); LiteLLM holds input + `max_tokens` and says a burst "can each
    pass the read-time spend check"; OpenRouter holds an in-flight budget; LobeChat takes a run
    slot; OpenAI's spend limit "can slightly exceed"; Codex finishes work in progress.
  - [A:ai] Resets: Anthropic's API refills a token bucket continuously; its spend cap is a
    calendar month; Claude.ai: "The period starts when you send your first message, and your
    limit resets in full five hours later", weekly at a fixed time per account
    (platform.claude.com/docs/en/api/rate-limits, support.claude.com/en/articles/11647753).
- [Q:ai] The service's budget against users created in bulk: global slots (at most G active Runs
  in the service, the same index), a hold on one service row, or the provider's limit alone?
  Recommended: global slots, G from env.
  - [A] The owner: "ok", the budget and the slots together.
- [Q:ai] `CHAT_CONTEXT_TOKENS_LIMIT` in the stack: 100 000 (the dearest ask 0.36 USD instead of
  3.30) or the current 1 000 000? Recommended: 100 000.
  - [A] The owner: "ok".
- [R] The roadmap entry's dated facts, re-checked by a researcher at init.
  - [A:ai] The code facts hold: `ask` checks only `ChatPolicy.ensureNoActiveRun`
    (`ask-chat.service.ts:70`); a Run's chat key cascades (`run.table.ts:70-74`); only
    `RunMove.complete` writes a usage (`run-move.ts:44-46`, `reply-chat.service.ts:113`);
    `max_tokens` 16 000, 8 000, 1 000 (`chat-assistant.llm.ts:121,128,134`, moved from
    `infrastructure/` to `adapters/`); `ChatContextTokensLimit` 1 000 000. The provider's monthly
    workspace limit and `tokens_per_day` hold; its usage data lags about 30 min, its cost data a
    day. A title's schema failure is asked three times: a run on a mocked client counted 3
    provider calls. Not re-run: the local runs, the estimates, the other projects. The entry's
    "counter row" overstates `entities.md`, whose `implied-value-is-a-stored-column` asks for a
    stored column.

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
- A billed 200 the provider fails to decode leaves no row — `kernel/llm` (`LlmMeter`) — open
- A lower bound for an interrupted call needs the raw stream's events — `kernel/llm` — open
- `StructuredOutputError.usage` filled upstream, so no telemetry hook is needed — upstream — open
- The list of calls, `GET /usage/calls` — L5 — open
- Cache writes split 5 m / 1 h on the wire — L5 — open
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
