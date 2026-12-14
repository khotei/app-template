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
| L1 | Every billed request of the reply, summary and title is a priced row of `llm_usages`; a timeout is not retried and leaves an estimated row · visible: an ask, then `select purpose, outcome, cost_nanousd from llm_usages` | minimal | build | in progress |
| L2 | Prices in Postgres: `llm_prices`, insert-only, a row per new price of a model; `LlmUsageService` prices from the model's latest row, else the code's `llmModelPrices` as a default with a warning logged; `make llm-prices` parses Anthropic's `pricing.md` (Sonnet 5.5, Haiku 5.5 and its tier past 100 000 tokens) and inserts a row only for a price that differs from the latest, a row it cannot read failing the command · visible: `make llm-prices`, then `select model, input, output, created_at from llm_prices` | minimal | build | todo |
| L3 | Module `usage`: an ask or a retry past the user's allowance in its window is refused with 429 · visible: a script asks until the 429 | minimal | build | todo |
| L4 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, by slots in `runs` · visible: 11 parallel asks, 10 pass, one 429 | minimal | build | todo |
| L5 | The service's daily budget, behind its toggle, refuses every ask once spent · visible: a script at a small budget | minimal | build | todo |
| L6 | `GET /usage`: spent (clamped), limit, renewal, tokens and calls · visible: `curl /usage` | minimal | build | todo |
| L7 | Later: the items of the open list the owner picks | hard | build | todo |

## L1 — Every billed request is a priced row

Kind: build (the signature can be written now). Pass: minimal.

### Examples

- Given a reply of a user answered at once, when the worker replies, then `LlmAttempts` is handed
  one answered attempt under `LlmCaller` `{ userId, purpose: 'reply' }`, `claude-sonnet-5-5`,
  `end_turn` and the four token counts of the response; a summary and a title, under `'summary'`
  and `'title'`. Seam: `ChatAssistant` over a recording `HttpClient`, the metered client and
  `LlmAttempts.layerTest`, which keeps each attempt with the context it ran in, the caller
  provided around the call as a chat service does
  (`application/chat/__tests__/adapters/chat-assistant.llm.test.ts`); each chat service provides
  its caller, asserted over the assistant's fake (`application/chat/__tests__/services/`).
- Given a reply answered 529, then ok; a title whose schema fails three times; a reply cut at
  `max_tokens`, when each is asked, then an answered attempt each time the provider answered: 1,
  3, 1 (`max_tokens`); the 529 none. Same seam.
- Given a reply whose connection times out, and one interrupted while it waits, when each is
  asked, then it is sent once, not retried, and one unanswered attempt is handed with the
  request's bytes and `max_tokens`. Seam: `LlmClient.layerClientMetered` over an `HttpClient`
  that fails or holds (`kernel/llm/__tests__/llm.client.test.ts`), and `LlmCall.ask`
  (`llm-call.test.ts`).
- Given the counts of an answered attempt, or the bytes and `max_tokens` of an unanswered one,
  when priced, then the cost is each kind times its price, or bytes × input + `max_tokens` ×
  output (10×2 000 + 20×2 500 + 100×100 + 5×10 000 = 130 000 nanousd on Sonnet 5.5). Seam:
  `LlmUsageCost.build`, `LlmUsageCost.estimate`
  (`application/usage/__tests__/domain/llm-usage-cost.test.ts`).
- Given an attempt handed to the worker's `LlmAttempts`, when recorded, then one row holds the
  caller, `reply`, the outcome, the cost and `cost_estimated`. Seam: `LlmAttemptsLayer` over
  `LlmUsageService.layerNoDeps` and a recording repository
  (`apps/worker/__tests__/usage/llm-attempts.layer.test.ts`).
- Given rows, when inserted, then each column holds what was written; a row of an unknown user, a
  count of -1 and `cost_estimated` without `timeout` are refused, 0 accepted. Seam:
  `kernel/data/__e2e__/llm/llm-usage.repository.e2e.ts`, `llm-usage.table.e2e.ts` (the
  neighbour's split, `run.entity.e2e.ts:181`, named for the table it tests).

Visible: `make app-start MODE=local`, an ask, then
`select purpose, outcome, cost_nanousd from llm_usages` shows `reply` and `title`.

### Shape

Already there: none, searched `git grep -n -i` for `attempt`, `nanousd`, `price`, `meter`,
`usage` over `kernel application apps packages` (only `RunUsage`, which sizes a chat's context
and stays).

Decisions: [The language model in the kernel](../../knowledge/decisions.md#the-language-model-in-the-kernel):
kept, the kernel builds the client and now reports each attempt of it, knowing no user or price;
[Modules by capability](../../knowledge/decisions.md#modules-by-capability): a module `usage`
holds the price, the row and their rule; [A module's layers](../../knowledge/decisions.md#a-modules-layers):
the worker joins the kernel's report to the module's service, as the kernel may not import a
module (`docs/knowledge/architecture.md:94`), a module's services may not reach the client
(`:87`) and its adapters may not call its services (`:108`); the join's neighbour is
`apps/api/identity/identity.layer.ts:6`.

```
ChatAssistant.reply(userId, messages)
  provideService(LlmCaller, {userId,'reply'}) ─▶ LlmCall.ask ─retries─▶ generateText
    AnthropicLanguageModel ─createMessage─▶ LlmClient.layerClientMetered   (kernel/llm)
       ─createMessage─▶ AnthropicClient ─HTTP─▶ Anthropic
       onExit: answered | TransportError | interrupt ─▶ LlmAttempts.report(attempt)
  worker: LlmAttemptsLayer (apps/worker/usage) reads LlmCaller
       ─▶ LlmUsageService.create ─▶ LlmUsageCost.build | estimate ─▶ LlmUsageRepository.insert
```

The wrap's precedent, `AnthropicClient.layer` (`repos/effect/packages/ai/anthropic/src/AnthropicClient.ts:413`),
read for its five mechanisms (`.claude/rules/effect/core.md`): it brands nothing, and neither
does the wrap; tsc refuses a `createMessage` of another shape, as the wrap returns the same
`Service`; it captures `HttpClient` at build, the wrap the client below and `LlmAttempts`, and
per run the worker's `LlmAttempts` reads `LlmCaller` from the attempt's fiber; a missing piece is a layer
error at build, and a missing `LlmCaller` a defect at the report; it provides `AnthropicClient`,
as the wrap does.

| Unit | Change | Neighbour |
|---|---|---|
| `kernel/data/llm/llm-usage.table.ts`: `llm_usages` (`id`, `user_id` → `users`, `purpose` and `outcome` enums from exported tuples, `model`, the four token counts, `cost_nanousd` `bigint({ mode: 'number' })`, `cost_estimated`, `created_at`), index `(user_id, created_at)`, checks: counts and cost ≥ 0, `cost_estimated = (outcome = 'timeout')`; `LlmUsageColumns`; `init` regenerated (`database.md` › Migrations) | new | `kernel/data/chat/run.table.ts:44,61-66` |
| `kernel/data/llm/index.ts`, the data entry; no `llm-usage.entity.ts` while `insert` is the one verb, as it takes `LlmUsageColumns` (`entities.md` › `entity-file-statics`) | new | `kernel/data/index.ts` |
| `kernel/data/llm/llm-usage.repository.ts`: `LlmUsageRepository.insert(row)` | new | `kernel/data/chat/run.repository.ts:28` |
| `kernel/llm/llm-attempts.ts`: `LlmAttempts`, a service `{ report(attempt) }` with `layerTest` (each attempt kept with the context it ran in), and `LlmAttempt`: model, answered (usage, `stop_reason`) or unanswered (bytes, `max_tokens`) | new | a service another workspace implements: `IdentityMiddleware` (`application/app/http-api/`, implemented at `apps/api/identity/identity.layer.ts:6`) |
| `kernel/llm/llm.client.ts`: `LlmClient.layerClientMetered`, a wrap of `AnthropicClient` whose `createMessage` reports each attempt in `onExit`, and whose `createMessageStream` dies naming the missing report | new | the wrap: `composition.md` › Where a change goes, 2; `LlmClient.layerClientFromConfig` (`kernel/llm/llm.client.ts:30`) |
| `kernel/llm/llm-call.ts`: a `NetworkError` of reason `TransportError` not retried, its predicate joined by `Predicate.and` | edit | `kernel/llm/llm-call.ts:26` |
| `docs/knowledge/ai.md:126`: a transport error not asked again | edit | — |
| `application/usage/`: entry; `application/package.json` `./usage`, `./usage/contract`, `#usage/*`; a probe import its entry refuses (`guard-change-seen-red`) | new | `application/user/`, `application/package.json:9-10,21` |
| `application/usage/domain/llm-usage.model.ts`: `LlmUsage` (`Model.Class`, `userId` and `purpose` `FieldExcept(['update', 'jsonUpdate'])`, `outcome` and `purpose` `Schema.Literals`, inline), `llmModels` and `LlmModel` | new | `application/chat/domain/run.model.ts` |
| `application/usage/domain/llm-caller.ts`: `LlmCaller`, a `Context.Service` of `Pick<LlmUsage, 'userId' \| 'purpose'>` that no signature requires, read by `Effect.serviceOption`, provided by `Effect.provideService`, no combinator of its own; `.claude/rules/effect/services.md` › `service-is-one-of-five-kinds`, kind 3 widened to a value a caller provides to the calls under it | new, edit | `AnthropicLanguageModel.Config` and `withConfigOverride` (`repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:72,738,870`); in `domain/` as the contract takes only its files |
| `application/usage/domain/llm-usage-cost.ts`: `LlmUsageCost.build(usage)` over a `Pick` of the model's fields, `estimate(model, { bytes, maxTokens })`, a price table `as const satisfies Record<LlmModel, …>` | new | a value group (`.claude/rules/drizzle/model-rules.md`); `rule-by-key-indexes-a-table` |
| `application/usage/contract/`: `LlmCaller`, `LlmModel`, by name | new | `application/chat/contract/` |
| `application/usage/services/llm-usage.service.ts`: `LlmUsageService.create(attempt)`, priced, through `RowCodec.makeInsert`; the attempt in the module's words, as a service imports no `kernel/llm` (`.misc/lint/biome.base.json`, services override): answered, `Pick<LlmUsage, 'userId' \| 'purpose' \| 'model' \| 'outcome'` and the four counts`>`; unanswered, `userId`, `purpose`, `model`, `bytes`, `maxTokens` | new | `application/chat/services/message.service.ts` |
| `ChatAssistant`: `ChatAssistantModels` typed `LlmModel`; it knows no user and no usage (the owner, 2026-12-14), `LlmCall.ask` an argument of `Effect.fn` | edit | `application/chat/adapters/chat-assistant.llm.ts:95,141` |
| `ReplyChatService`, `ContextChatService`, `TitleChatService`: each pipes `Effect.provideService(LlmCaller, { userId, purpose })` onto its one call to the assistant; their tests catch a dropped provide; the comment "writing nothing" (`reply-chat.service.ts:76`) says each attempt is recorded | edit | `reply-chat.service.ts:82`, `context-chat.service.ts:84`, `title-chat.service.ts:34` |
| `apps/worker/usage/llm-attempts.layer.ts`: `LlmAttemptsLayer`, `LlmAttempts` over `LlmUsageService.layerNoDeps`, reading `LlmCaller` and translating `LlmAttempt` into the service's attempt (the model's string decoded to `LlmModel`, `stopReason` to `outcome`, a `null` one a defect naming the model); `WorkerApp`: the assistant over `layerClientMetered`; `LlmUsageRepository.layer` in `WorkerLeavesLayer` | new, edit | `apps/api/identity/identity.layer.ts:6`; `apps/worker/worker.layer.ts:24,53` |
| `docs/knowledge/glossary.md`: usage, attempt, caller (Add a module, 5) | edit | — |

### Shape, recut 2026-12-14: the call composed of pieces, usage billed where the caller asks

Settled by the owner 2026-12-14 ("Yes" to the four choices, "LlmRequestUsage — yes", "ok" to the reviewed draft). Replaces `LlmAttempts`, `LlmCaller`, `LlmAttemptsLayer` and `layerClientMetered` above; the table, `LlmUsageService` and `LlmUsageCost` stay. Each commit is green and carries the commit-cut item's docs; each commit writes "(commit N of the recut)" in its body.

Already there:

- The metering of `createMessage` in `onExit` (`kernel/llm/llm.client.ts:68-112`): kept, as a pure
  function over the client.
- `LlmAttempt` (`kernel/llm/llm-attempts.ts:8`): renamed `LlmRequestUsage`, arms and fields kept.
- The translation into `LlmUsageCreate` (`apps/worker/usage/llm-attempts.layer.ts:16-50`): moves
  into the port's layer, its caller an argument.
- `LlmUsageService`, `LlmUsageCost`, `llm_usages`, `LlmUsageRepository`: unchanged.
- A `Context.Reference`: `application/chat/services/chat-context-tokens-limit.ts:7`.

Decisions:

- [The language model in the kernel](../../knowledge/decisions.md#the-language-model-in-the-kernel):
  kept, rewritten: the call policy is three pieces and `ask`, their default composition; the client
  a key builds is metered, handing each request's usage to the recorder its caller provides.
- **Reversed in part, to the owner:** [A module's layers](../../knowledge/decisions.md#a-modules-layers)
  (`:285-287`: "Its `adapters/` holds ... the adapters of its domain's ports"): `ChatUsageMeter`'s
  adapter needs usage's service, which a module's `adapters/` may not import (`architecture.md:88`),
  so it lives in the app: `apps/worker/chat/chat-usage-meter.layer.ts`. The decision gains: "A port
  whose adapter needs another module's service is implemented in the app that runs it, as the API
  contract's middlewares are." Cost: a chat port's implementation sits outside chat, found by its
  `.layer.ts` name; its neighbour `apps/api/identity/identity.layer.ts:6`.
- **Reversed in part, to the owner:** [Records open, rules called](../../knowledge/decisions.md#records-open-rules-called)
  (`:582`: another module's rule goes "through a use case"): chat reaches usage's price and row
  through its own port, implemented over `LlmUsageService` in the worker. A use case would have to
  wrap three chat services and the summary inside the reply's flow. The decision gains: "or through
  a port of the calling module that the app implements over the owner's service, when the call
  sits inside the caller's flow." Cost: one more way to call another module's rule.
- [Module contracts](../../knowledge/decisions.md#module-contracts): chat's `domain/` takes the type
  `LlmUsage` from usage's contract; no service crosses (today's `LlmCaller` goes).
- [Composition: wrap or compose](../../knowledge/decisions.md#composition-wrap-or-compose): the
  metering stays a unit of its own over the client, written as a pure function inside the client's
  layer rather than a `layer<Variant>` (`Decision:` in the commit): a constant wrap layer is
  memoised, and two keys in one graph then send one key (Design's run: `["key-one","key-one"]`).

```
ReplyChatService.answer (holds where.userId)
  assistant.reply(context).pipe(meter.billTo({ userId, purpose: 'reply' }))
    billTo (worker, ChatUsageMeterLayer): Effect.provideService(LlmRequestUsageRecorder, (usage) => record(caller, usage))
    ChatAssistant.reply ─▶ generateText ─▶ LlmCall.ask = retry → failAsLlmError → ensureFinished
       AnthropicLanguageModel ─createMessage─▶ LlmClient.meter(client)        (kernel/llm, inside layerClientFromKey)
          createMessage: const record = yield* LlmRequestUsageRecorder   (the caller's fiber; default: nothing)
          ─▶ AnthropicClient ─HTTP─▶ Anthropic
          onExit: 200 → Answered | TransportError, interrupt → Unanswered | 4xx/429/529/5xx → nothing ─▶ record(usage)
  worker record(caller, usage) ─▶ LlmUsageService.create ─▶ LlmUsageCost ─▶ LlmUsageRepository.insert
Unmetered: no billTo piped → the default recorder does nothing, no row.
Nested: the summary inside the reply's flow pipes its own billTo; the nearest provide wins (run).
```

Precedent: `Effect.withExecutionPlan(plan, { onEvent })` (`repos/effect/packages/effect/src/Effect.ts:4751`),
its per-attempt metadata a `Context.Reference` (`ExecutionPlan.ts:414`); the per-call provide:
`AnthropicLanguageModel.withConfigOverride` (`AnthropicLanguageModel.ts:870`),
`AnthropicConfig.withClientTransform` (`AnthropicConfig.ts:78`, read per request,
`AnthropicClient.ts:287`); a method over an effect: `Transaction.run` (`packages/db/db-transaction.ts:8`);
the client's own layer form: `AnthropicClient.layer = Layer.effect(AnthropicClient, make(options))`
(`AnthropicClient.ts:413`). Mechanisms: brands nothing; tsc refuses `retry` after `failAsLlmError`
and `ensureFinished` before either (probe); the client captured at build, the recorder per
request; a missing recorder the default no-op, a missing `ChatUsageMeter` layer a tsc error at the
host; `billTo` provides the recorder. Departure: the request's usage comes from `createMessage`, as
an `ExecutionPlan` event carries no success value.

| Unit | Change | Neighbour |
|---|---|---|
| `kernel/llm/llm-call.ts`: `LlmCall.retry`, `LlmCall.failAsLlmError`, `LlmCall.ensureFinished`, each stating its return type; `ask = (request): Effect<A, LlmError, R> => request.pipe(LlmCall.retry, LlmCall.failAsLlmError, LlmCall.ensureFinished)`, the default policy in its one valid order | edit | `kernel/llm/llm-call.ts:56-66` |
| `kernel/llm/llm-request-usage.ts` (renamed from `llm-attempts.ts`): `LlmRequestUsage`, `Answered { model, usage: { inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens }, stopReason }` / `Unanswered { model, bytes, maxTokens }`, the field names `LlmUsage`'s; `LlmRequestUsageRecorder`, a `Context.Reference` whose default does nothing; `LlmAttempts` and its `layerTest` deleted | edit, rename | `application/chat/services/chat-context-tokens-limit.ts:7` |
| `kernel/llm/llm.client.ts`: `LlmClient.meter(client)`, a private static returning the client whose `createMessage` reads `yield* LlmRequestUsageRecorder` at its start and records in `onExit`; `layerClientFromKey = Layer.effect(AnthropicClient, AnthropicClient.make({…}).pipe(Effect.map((client) => LlmClient.meter(client))))`, its doc saying the client is metered; `layerClientMetered` gone; the stream's die names `LlmClient.meter` | edit | `llm.client.ts:29,68`; `AnthropicClient.ts:413` |
| `kernel/llm/index.ts`: exports renamed | edit | `kernel/llm/index.ts` |
| `application/usage/domain/llm-caller.ts` and its line in `domain/index.ts:1` deleted; `contract/index.ts`: `LlmUsage`, `LlmModel` by name | delete, edit | `application/usage/contract/index.ts:1-2` |
| `application/chat/domain/chat-usage-meter.port.ts`: `ChatUsageMeter { billTo: (caller: ChatUsageCaller) => <A, E, R>(calls: Effect<A, E, R>) => Effect<A, E, R> }`, `ChatUsageCaller = Types.Simplify<Pick<LlmUsage, 'userId' \| 'purpose'>>`, doc: "each request the model's calls under `calls` send is billed to this user for this purpose"; exported from `domain/index.ts` | new, **first of its kind: `git ls-files '*.port.ts'` prints nothing**; `naming.md`'s `.port` row; `application/CLAUDE.md` "Ports live only in `.port.ts` files" | `Transaction.run` (`packages/db/db-transaction.ts:8`); `IdentityMiddleware` (`application/app/http-api/`) |
| `application/chat/__tests__/testing/chat-usage-meter.test-fake.ts`: `recordBilledCallers()` → `{ billed, layer }`, each caller kept with the answer of the calls it wrapped | new | `test-doubles.md` › `double-chosen-by-first-yes` (3); `chat-assistant.test-fake.ts` |
| `ReplyChatService`, `ContextChatService`, `TitleChatService`: `const meter = yield* ChatUsageMeter` in `make`; `.pipe(meter.billTo({ userId, purpose }))` on the one assistant call in place of `Effect.provideService(LlmCaller, …)`; tests over `recordBilledCallers()` | edit | `reply-chat.service.ts:84`, `context-chat.service.ts:88`, `title-chat.service.ts:38`; tests `:611`, `:110`, `:40` |
| `chat-assistant.test-fake.ts`: `callers`, `keepCaller` deleted; `chat-assistant.llm.test.ts`: a recorder provided around a call sees its requests | edit | `chat-assistant.test-fake.ts:29`, `chat-assistant.llm.test.ts:59,337` |
| `apps/worker/chat/chat-usage-meter.layer.ts` (replaces `apps/worker/usage/llm-attempts.layer.ts`): `ChatUsageMeterLayer: Layer<ChatUsageMeter, never, LlmUsageService>`, `billTo: (caller) => (calls) => calls.pipe(Effect.provideService(LlmRequestUsageRecorder, (usage) => record(caller, usage)))`, `record = Effect.fn('ChatUsageMeter.record')`: today's translation with `...usage` spread | new, delete | `apps/api/identity/identity.layer.ts:6`; `llm-attempts.layer.ts:16-50` |
| `apps/worker/queues/app-queues-handlers.ts`: `Layer.provide(ChatUsageMeterLayer)`, `Layer.provide(LlmUsageService.layerNoDeps)` | edit | `app-queues-handlers.ts:30` |
| `apps/worker/worker.layer.ts`: the assistant over `layerClientFromConfig` and `FetchHttpClient.layer`; `Layer.mergeAll(assistant, logLevel, WorkerLeavesLayer)` in place of `provideMerge` | edit | `worker.layer.ts:60-69` |
| Docs, each in the commit that changes what it describes: `decisions.md` (the three above), `ai.md:11,14-16,29,33,125-138,144,163`, `glossary.md:139-143` (Usage; request usage, recorder, meter; attempt and caller go), `.claude/rules/effect/services.md` › kind 3 (a value a caller provides to the calls under it, a `Context.Reference` with a default when none is provided; `LlmCaller`'s widening goes) | edit | — |

#### Code

```ts
// kernel/llm/llm-call.ts
static readonly retry = <A, R>(request: Effect.Effect<A, AiError.AiError, R>): Effect.Effect<A, AiError.AiError, R> =>
  request.pipe(Effect.retry({ times: 2, while: (error) => LlmCall.isWorthRetrying(error), schedule: LlmCall.retrySchedule }))
static readonly failAsLlmError = <A, R>(request: Effect.Effect<A, AiError.AiError, R>): Effect.Effect<A, LlmError, R> =>
  request.pipe(Effect.mapError((error) => LlmCall.toLlmError(error)))
static readonly ensureFinished = <A extends { readonly finishReason: Response.FinishReason }, E, R>(
  answer: Effect.Effect<A, E, R>,
): Effect.Effect<A, E | LlmError, R> =>
  answer.pipe(Effect.filterOrFail((answer) => LlmCall.isFinished(answer), (answer) => LlmCall.toUnfinishedError(answer)))
/** The app's default policy for a call, its pieces in their one valid order. */
static readonly ask = <A extends { readonly finishReason: Response.FinishReason }, R>(
  request: Effect.Effect<A, AiError.AiError, R>,
): Effect.Effect<A, LlmError, R> => request.pipe(LlmCall.retry, LlmCall.failAsLlmError, LlmCall.ensureFinished)

// kernel/llm/llm-request-usage.ts
/** What one request sent to the model used: counted from its answer, or unknown, no answer having come though the provider may bill it. */
export type LlmRequestUsage = Data.TaggedEnum<{
  Answered: { readonly model: string; readonly usage: { readonly inputTokens: number; readonly outputTokens: number; readonly cacheReadTokens: number; readonly cacheWriteTokens: number }; readonly stopReason: Generated.BetaStopReason | null }
  Unanswered: { readonly model: string; readonly bytes: number; readonly maxTokens: number }
}>
/** Where the client hands each request's usage, read in the request's fiber; by default nowhere. */
export const LlmRequestUsageRecorder = Context.Reference<(usage: LlmRequestUsage) => Effect.Effect<void>>(
  '@app-template/kernel/llm/LlmRequestUsageRecorder', { defaultValue: () => () => Effect.void },
)

// kernel/llm/llm.client.ts
/** Anthropic's client with `apiKey`, each request's usage handed to the caller's `LlmRequestUsageRecorder`. */
static readonly layerClientFromKey = (apiKey: Redacted.Redacted) =>
  Layer.effect(AnthropicClient.AnthropicClient, AnthropicClient.make({ apiKey, transformClient }).pipe(
    Effect.map((client) => LlmClient.meter(client))))
private static readonly meter = (client: AnthropicClient.Service): AnthropicClient.Service => ({
  ...client,
  createMessage: Effect.fnUntraced(function* ({ payload, params }) {
    const record = yield* LlmRequestUsageRecorder
    return yield* client.createMessage({ payload, params }).pipe(Effect.onExit((exit) => /* today's Exit.match, record(…) */))
  }),
  createMessageStream: () => Effect.die('LlmClient.meter records no request of a streamed message'),
})

// application/chat/domain/chat-usage-meter.port.ts
export type ChatUsageCaller = Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>
export class ChatUsageMeter extends Context.Service<ChatUsageMeter, {
  /** Each request the model's calls under `calls` send is billed to this user for this purpose. */
  readonly billTo: (caller: ChatUsageCaller) => <A, E, R>(calls: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>
}>()('@app-template/application/chat/domain/ChatUsageMeter') {}

// application/chat/services/reply-chat.service.ts:84
- const answered = yield* assistant.reply(context).pipe(Effect.provideService(LlmCaller, { userId: where.userId, purpose: 'reply' }))
+ const answered = yield* assistant.reply(context).pipe(meter.billTo({ userId: where.userId, purpose: 'reply' }))

// apps/worker/chat/chat-usage-meter.layer.ts
export const ChatUsageMeterLayer = Layer.effect(ChatUsageMeter, Effect.gen(function* () {
  const usages = yield* LlmUsageService
  const record = Effect.fn('ChatUsageMeter.record')(function* (caller: ChatUsageCaller, usage: LlmRequestUsage) {
    /* today's LlmAttemptsLayer.report body, `...caller` from the argument */
  })
  return ChatUsageMeter.of({
    billTo: (caller) => (calls) => calls.pipe(Effect.provideService(LlmRequestUsageRecorder, (usage) => record(caller, usage))),
  })
}))
```

#### Examples

- Given a reply answered at once, billed to `{ userId, 'reply' }`, when the worker replies, then
  one `Answered` usage (`claude-sonnet-5-5`, `end_turn`, the four counts) reaches the recorder; a
  summary and a title under `'summary'` and `'title'`. Seam: `ChatAssistant` over a recording
  `HttpClient` and `layerClientFromKey`, a recorder provided around the call
  (`chat-assistant.llm.test.ts`); each service's caller over `recordBilledCallers()`.
- Given a reply 529 then ok; a title whose schema fails three times; a reply cut at `max_tokens`:
  1, 3, 1 `Answered`; the 529 none. Same seam.
- Given a timeout, an interrupt: sent once, one `Unanswered` with bytes and `max_tokens`. Seam:
  `llm.client.test.ts` over `layerClientFromKey`, `llm-call.test.ts`.
- Given a reply and its summary, each billed to its own purpose, then the reply's requests go to
  `'reply'`, the summary's to `'summary'`; two users at once each to their own. Seam:
  `apps/worker/__tests__/chat/chat-usage-meter.layer.test.ts` over `LlmUsageService.layerNoDeps`
  and a recording repository.

#### Commit cut

1. `LlmCall.ask` split into `retry`, `failAsLlmError`, `ensureFinished`; `llm-call.test.ts`;
   `decisions.md` and `ai.md:11,29,144,163` on the three pieces.
2. `LlmRequestUsage` and its recorder in place of `LlmAttempts`; `ChatUsageMeter`, its fake and its
   worker layer in place of `LlmCaller` and `LlmAttemptsLayer`; the three services and their tests;
   `llm.client.test.ts`, `chat-assistant.llm.test.ts`, the worker's test; `decisions.md` (A module's
   layers, Records open), glossary, `ai.md:14-16,33,125-138`, `services.md` kind 3.
3. The metering inside `layerClientFromKey`, `layerClientMetered` gone; the worker's assistant over
   `layerClientFromConfig`, `Layer.mergeAll` with the leaves; `llm.client.test.ts` and
   `chat-assistant.llm.test.ts` built over `layerClientFromKey`; `decisions.md` on the client.

#### Lab lines it changes

- Intent "Every billed model call (each attempt and retry, ...)" → [D:ai] "Every billed request of
  a metered call (each retry, ...)", per L1.44.
- Knowledge [D] "Every billed model call is a row ..." → [D:ai] "Every request of a metered call is
  a row ..."; [D] "`LlmMeter` in `kernel/llm` wraps each attempt ... through
  `Telemetry.CurrentSpanTransformer` ..." → [D:ai] "The client a key builds in `kernel/llm` hands
  each request's usage to the recorder its caller provides; a chat service pipes
  `ChatUsageMeter.billTo({ userId, purpose })` onto a call it meters, which the worker implements
  over `LlmUsageService`, one row per request; an unmetered call records nothing."
- Superseded in L1 Notes: the `[Q:ai]` on `LlmMeter` (`lab.md:330`), the `[D:ai]` on `LlmCaller` in
  the assistant's `R` (`:276`, settled: tsc refuses a missing meter at the host), the `[N:ai]` on a
  missing `LlmCaller` dying (`:171`), the owner's `[A:ai]` on `LlmCaller` (`:320`, kept as history,
  a new `[A:ai]` beside it). Map row L1 and the heading: "attempt" → "request".
- Later closed: `LlmAttempts` names a set; a missing `LlmCaller` dies after `serviceOption`;
  `services.md`'s widened kind 3 without an example; nothing keeps the worker on the metered client;
  `ChatAssistant.layer` over the metered wrap; `ai.md` restates attempt and caller; `provideMerge`
  in `WorkerApp.layer`. Re-pointed: `:387`, `:391` to `chat-usage-meter.layer.ts`; `:422-423` to
  `LlmRequestUsage`. New, L2: a price read that fails inside the recorder loses an answered reply's
  row and fails the Run, so L2's fallback covers a failed read, not only a missing row (Design, shown).

### Shape, module boundaries 2026-12-14: DDD in Effect's forms

Settled by the owner 2026-12-14 ("ok" to each point; "Think in effect way!"; "Don't care. Allow
it." on reads across stores). Each commit is green, carries the guards, rules and docs of what it
changes, and writes "(commit N of the boundaries)" in its body. Audit of the draft: Rules ×3 and
Design on Opus high, folded in below.

Already there: `<Model>Service` is DDD's repository (reads and writes in the domain's words,
`application/chat/services/chat.service.ts:44-66`); `<Name>Repository` is a DAO; the light entry's
precedent `@app-template/kernel/llm/model`; a service's `layerNoDeps` and `layer` statics
(`repos/effect/ai-docs/src/01_effect/03_services/20_layer-composition.ts`).

Decisions rewritten, each in the commit that changes its code: Module contracts, A module's layers,
Records open rules called (one writer per table: the owner module's `data/`), The data at the
centre, Imports through subpaths, Files in the data layer, Entity names, Tests in their folders,
Handler groups provide their services, Clients from the context, One kernel, Use cases above the
modules, Use cases as services, Errors flat and declared, The chat's work in its services, Events
as queue messages, Queues as classes, Checks kept in the tables, Composition: wrap or compose.

```
other module, domain/, API contract, web ──▶ @app-template/application/<m>/model  (facade/model.ts)
apps, other modules' services ──▶ @app-template/application/<m>  (facade/index.ts: top-level services by name + model)
wiring (app-queues.ts, apps/worker/queues/**) ──▶ @app-template/application/<m>/queues (queues + events by name)
root ──▶ platform only (DatabaseClient, queue client, Anthropic client)
group / worker chain ──▶ <Service>.layer of what it reads ──▶ module's services ──▶ application/<m>/data/ repositories
```

| Unit | Change | Neighbour |
|---|---|---|
| `application/<m>/facade/index.ts`, `facade/model.ts`; `contract/` and the open `index.ts` with the barrels `domain/index.ts`, `services/index.ts` removed; `application/package.json` `./<m>` → `facade/index.ts`, `./<m>/model`; Biome overrides for both files | edit | `kernel/llm/llm.model.ts` |
| where types a facade method takes (`MessageWhere`, `MessageManyWhere`, `AskChatWhere`) in their model's domain file | move | `application/chat/domain/chat.model.ts` |
| `/queues` re-exports its events by name; read by `application/app/app-queues.ts` and `apps/worker/queues/**` | edit | `application/chat/queues/chat.queues.ts` |
| L1.63: user's `UserService` (`getOne` by credential, `UserNotFoundError`; `create(credential)` writing `users` and `credentials` in one transaction); identity calls it, keeps hashing, the fresh secret, `authenticate`, `recognise` | new, edit | `application/identity/services/identity.service.ts:39-80` |
| every service an Effect class: `layer` closes its module's services and repositories, `layerNoDeps` open; groups and the worker chain provide `layer`; a reader's `layer` provides another module's service; the root provides the platform; handler tests `Layer.mock` the service they read, a service's test `layerNoDeps` over repository doubles; a run shows one build per layer | edit | `20_layer-composition.ts`; `90_ui/02_composition/70_project-structure.ts`; `09_testing/20_layer-tests.ts:84` |
| chat's facade: `UserChatService` (`create`, `list`, `getOne`, `update`, `delete`, `getMessages`, `getMessage`, `getRun`, each by the owner), `AskChatService` (`ask`, `retry`, now sending `ChatInitialized`), `ReplyChatService`, `TitleChatService`; `AskChatUseCase` deleted, the handler reads the chat then asks; `naming-symbols.md`: `get<Model>`/`get<Models>`, a facade service's read of its module's other models | new, edit, delete | `application/use-cases/chat/ask-chat.use-case.ts:28-47` |
| identity's facade `IdentityService`; user's `UserService`; usage's `UserLlmUsageMeter`, `LlmModel` and `UserLlmUsageOwner` in its `/model` | edit | — |
| purpose the caller's: usage's `LlmUsagePurpose` a branded non-empty string, `purpose` `text` with `check(purpose <> '')`, `init` regenerated; chat's `ChatAssistantPurpose = Schema.Literals(['reply', 'summary', 'title'])` in its `domain/` | edit | `kernel/data/llm/llm-usage.table.ts:19-21` |
| repositories and entities to `application/<m>/data/` (user, usage, chat, a commit each), their e2e to `application/<m>/__e2e__/data/`; tables, `relations.ts`, `DatabaseClient`, migrations, `EntityOrder` (exported), `kernel/data/file/` stay; kernel entry `@app-template/kernel/data/testing/e2e`; `data/**` override, static-class override, the drizzle rules' `paths:`; reads across stores through `DatabaseClient` allowed | move | `kernel/data/chat/` |
| docs: `architecture.md › Module dependencies` names each edge (chat → usage: open-host service, published language `UserLlmUsageOwner`; identity → user: customer–supplier; usage over `kernel/llm`: anti-corruption layer); glossary: bounded context = module, aggregate, DDD repository ≈ `<Model>Service`, DAO ≈ `<Name>Repository`, open-host service, published language, anti-corruption layer, read model | edit | `docs/knowledge/architecture.md` |

Order: 1 entries; 2 L1.63; 3 layers; 4 chat's facade; 5 purpose; 6–8 repositories into user, usage,
chat.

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
- [N:ai] Assumed: `period_started_at` comes in L3 with the window that reads it; L1 has no reader
  for it (stops, 6).
- [N:ai] Assumed: no `provider_request_id`: no branch or operator reads it in this lab (stops, 6).
- [N:ai] Assumed: one `cache_write_tokens` column priced at the 5 m rate, as the app sends only
  `{ type: 'ephemeral' }` (`chat-assistant.llm.ts:122`); the 1 h split stays in Later.
- [N:ai] Assumed: `LlmUsageRepository` gets `insert` alone; `selectTotal` and `selectMany` come
  with their readers in L3 and L6 (`tests-are-no-caller`, `.claude/rules/design/minimal.md`).
- [N:ai] Assumed: `outcome` is Anthropic's `stop_reason` as the response gives it (`end_turn`,
  `max_tokens`, `refusal`, …) or `timeout`; an interrupt mid-call (the worker stopped) is billed
  as a disconnect, so it writes an estimate under `timeout` too.
- [N:ai] Assumed: a `TransportError` that never reached the provider (a refused connection) also
  writes an estimate; the overcount errs toward the owner's budget.
- [N:ai] Assumed: `user_id` → `users` with no action on delete: no user delete exists, and a
  delete that drops usages would reset an allowance.
- [N:ai] Assumed: an attempt with no `LlmCaller` provided dies in `LlmAttemptsLayer` with a
  `Cause.NoSuchElementError` naming the attempt's model, as a call no user owns breaks the
  Intent; the assistant's test catches a missing provide, tsc cannot, as the library hides
  the requirement below `createMessage`.
- [N:ai] Assumed: a model's name is an `LlmModel`, so a model with no price fails `tsc` where
  `WorkerApp` names it. Haiku's 5× rate past a 100 K-token prompt is in Later.
- [N:ai] Assumed: an insert that fails in the report dies, failing the Run with its text, as a
  billed call with no row would undercount the allowance.
- [N:ai] Prices per token in nanousd, from the pricing page read 2026-12-14
  (platform.claude.com/docs/en/about-claude/pricing, Model pricing; $1 / MTok is 1 000 nanousd a
  token), input / 5 m cache write / cache read / output: Sonnet 5.5 (`claude-sonnet-5-5`, the
  reply and summary) 2 000 / 2 500 / 100 / 10 000; Haiku 5.5 (`claude-haiku-5-5`, the title,
  `apps/worker/worker.layer.ts:55`) for a prompt up to 100 000 tokens 100 / 125 / 10 / 500. Haiku's
  rate past 100 000 tokens is in Later.
- [A:ai] The service's attempt, the owner 2026-12-14 ("OK") on the implementer's `BLOCKED:`: the
  services guard refuses `kernel/llm` even as a type import (`noRestrictedImports`, a probe run
  by `bunx biome lint`), so `LlmUsageService.create` takes the attempt in the module's words and
  the worker's join translates; a guard exception was rejected, as it would rewrite two decisions
  and tie the module to `@effect/ai-anthropic`'s types. My miss: the Shape's row never checked
  the guard of its folder.
- [R] The owner, 2026-12-14: "Yes we need some mechanism in order to not change price manually".
  - [A:ai] Two researchers and a synthesis on Opus high, 2026-12-14. No Anthropic API returns a
    price: `GET /v1/models` has none; the Cost Analytics API gives list cost per model and token
    type to an Admin key, 4–24 h late, no rows for an unused model, and only `0-200k` /
    `200k-1M` context tiers, so it cannot price a row as it is written. Anthropic's pricing page is
    served as Markdown (`platform.claude.com/docs/en/about-claude/pricing.md`, no auth) with both
    Haiku 5.5 tiers and both cache writes; claude.com/pricing embeds a price map in an undocumented
    page payload. Registries with today's prices of both models and Haiku's tier: LiteLLM's
    `model_prices_and_context_window.json` (followed the 2026-10-07 Sonnet 5.5 cache-read cut
    within hours), models.dev (an automated sync put the old price back for about 2 h), OpenRouter
    `/api/v1/models`, `@pydantic/genai-prices` (5 days late); Portkey 22 days late; Helicone lacks
    both models. Recommended: a scheduled job reads `pricing.md`, compares it with the code's table
    and opens a PR; no new secret, no network at runtime, a price still changes only by a merge.
- [R] The owner, 2026-12-14: "Reviewing options what will sugest will fit best? How other teams
  deal with it." and "Maybe fethc on each deploy and put inside db?"
  - [A:ai] Three researchers and a fit review on Opus high, 2026-12-14, from the projects' code.
    Five patterns: prices in code by hand (LibreChat, LobeHub, Dify, Helicone; LibreChat billed
    Sonnet 5.5 cache reads at the old $0.20 until PR #19908, "the table was never updated for the
    price cut"); a file in the repo that a scheduled bot updates by PR and a person merges
    (`@pydantic/genai-prices` parses `pricing.md` hourly, `update-prices.yml:6-9`,
    `source_anthropic.py:13`; Langfuse daily by a Claude agent, `model-price-audit.yml:4-7`;
    LiteLLM 157 bot PRs in 30 days, each merged by a person; Phoenix copies LiteLLM's on
    weekdays); a remote registry fetched at runtime over a bundled copy (LiteLLM proxy, Portkey
    24 h, Kong 60 s, OpenLIT), its only guard a model count; a DB table seeded from the repo's
    file on boot and editable (Langfuse, Phoenix, OpenMeter from models.dev); the billing party
    owns the rates (OpenRouter, Stripe/Metronome, Vercel, Cloudflare). All store the cost on the
    row as written; none bounds a price change. Recommended: the second, a deterministic parser of
    `pricing.md` in a daily workflow that regenerates the code's table and opens one PR.
- [A:ai] The price mechanism, the owner 2026-12-14 ("ok"): the scheduled PR of the research above,
  as a step of its own, L2, right after L1; the steps after it are renumbered by one. Until then
  `LlmUsageService` reads the price from the table in code. A runtime fetch or a database table
  was rejected: an unreviewed price would reach users' limits, and the cost is already stored per
  row, so no reader needs prices in Postgres.
- [A:ai] Prices in the database, the owner 2026-12-14, reversing L1.25's PR: "I belive we should
  not care about prices in constants. Maybe defaults, but only when price not in db? and log it if
  we don't have prices in db." and "maybe store new records for a new prices and get latest". L2
  becomes `llm_prices`, insert-only, read latest per model, the code table the default with a
  warning. Its cost, named to the owner: an unreviewed parse reaches users' limits, and one read
  per row written. `make llm-prices` runs on each deploy and by hand, the owner 2026-12-14
  ("okkkkkk"); a daily schedule is in Later.
- [N:ai] Review of piece 4, `07bffa62f3..b9a7303c8f`: Hunt on Fable high, Rules ×3 on Opus
  medium. Hunt ran each attempt under its own caller (two users at once, an interrupt, a transport
  error, an outer caller of another user). Fixed in L1.33, the owner 2026-12-14 ("ok"): the
  provide piped at the end of each body (`functions.md` › `whole-result-is-an-effect-fn-argument`,
  hard), now an argument of `Effect.fn`; lint no longer sees a dropped provide, the assistant's
  test does. Rejected: the commit body's 78-character line and unrun facts (pushed, no amend); the
  contract export's probe (L1.20's body records it); the three methods' repeated provide (a
  combinator was rejected in the draft's review, `minimal.md` › `deletion-test`); the comment that
  usage is written (true once piece 5 lands, in this step); the 529 and `max_tokens` cases
  (Example 2 names this seam).
- [N:ai] The owner, 2026-12-14: "I care about speed of development"; the rest of L1 (pieces 5
  and 6) goes to the implementer as one run, small commits, one review of its range.
- [A:ai] Where the caller is provided, the owner 2026-12-14: "I don't like to pass userId to
  assistant, it should be agnostic to domain", then "yes" to the chat services providing
  `LlmCaller` around their one call to the assistant (L1.37); the assistant's test keeps the
  attempts, the services' tests the caller. My miss: the draft's review proposed it and I rejected
  it as "no check sees a dropped provide", which the services' tests over the fake do see.
- [N:ai] Assumed, pieces 5 and 6 (L1.34–L1.36): a missing `LlmCaller` dies with
  `Cause.NoSuchElementError` naming the model, piped on the read (settles that Later line); an
  answer whose `stopReason` the row cannot hold dies naming the model and the schema's message;
  `WorkerApp.layer` the assistant over `Layer.provideMerge(WorkerLeavesLayer)` (L1.35's
  `Decision:`). The visible check is not run by an agent: `MODE=local` calls Anthropic with the
  key of `.env` (`docs/knowledge/tooling.md:425`).
- [N:ai] Review of the rest of L1, `f4e30798e9..75f1cee0fe`: Intent and Rules ×3 on Opus medium,
  Hunt and Design on Fable high. To fix in one round from L1.39: `LlmCaller` back in the usage
  contract, which the chat services take through the entry (`modules.md` ›
  `other-layers-take-the-contracts-names`, hard; L1.37's `Decision:` read
  `contract-exports-by-name` the wrong way round); a case of the assistant's test with the caller
  provided around the call reaching the report (Example 1, Intent); the fake and the join read
  `LlmCaller` with `yield*` (`composing.md` › `service-read-with-yield`, hard); the second
  repository double replaced by a plainer test (`test-doubles.md` › `double-chosen-by-first-yes`,
  hard; rail: no new fake); the join's two decodes die one way (Design, the neighbour). Hunt held:
  the row is written outside any transaction and stays when the Run's write rolls back, an
  interrupt mid-insert still writes it, one repository and the metered client in the graph.
  Design's `Strong` candidate, `LlmCaller` in the assistant's `R`, is the `[D:ai]` below.
- [A:ai] What is metered, the owner 2026-12-14: "Myabe put in place where llm calles? Maybe not
  all llms need these logic. We should compose it only in places where we care about limits
  usages...", then "yes" to: only the calls with a user and a limit are metered; any other call
  goes unmetered, the service's daily budget (L5) included. This narrows the Intent's "every
  billed model call" to the metered places; how the metering is composed there waits for the
  research below.
- [R] The owner, 2026-12-14: "Lets review more how we could handle task like this ... Review
  others concepts, approaches." (how a call's user and purpose reach its attempts): four
  researchers on Opus high (Effect's mechanisms, the request's `metadata`, other systems, this
  repo's architecture), a synthesis and a check on Fable high.
- [D:ai] Design, `Strong`, shown by a tsc probe: a chat service that drops its provide compiles,
  and the report dies after the call is billed, no row
  (`application/chat/services/reply-chat.service.ts:86`). Typing the assistant's methods
  `Effect.Effect<…, LlmError, LlmCaller>` makes tsc refuse it. Against: the assistant's type names
  the usage's tag again (the owner's "agnostic to domain"), and `services.md` ›
  `service-method-requires-nothing` asks `R = never` ("a requirement on a method leaks the
  service's dependencies to every caller"). Without it the services' tests catch a dropped
  provide. My recommendation: no.
- [N:ai] Assumed, piece 3 (L1.20–L1.21, L1.26): `LlmUsageId` in `domain/llm-usage.util.ts`; the
  counts and the cost non-negative integers in the schema; `outcome`'s literals declared again in
  the model, as `domain/` imports no kernel; `LlmUsage.model` is `LlmModel`; the price table an
  unexported constant; the service's attempt `LlmUsageCreate`, a `Data.TaggedEnum` of `Answered`
  and `Unanswered` matched by `Match.valueTags`; an unanswered row holds zero tokens; the test's
  recording repository a `Ref` in its file (`test-doubles.md`, first yes 3).
- [N:ai] Review of piece 3, `9c064c6751..deffca0d34`, Rules ×3 on Opus medium. Fixed in L1.28:
  the contract's `LlmCaller` and `LlmModel` with no outside reader (`modules.md` ›
  `contract-exports-by-name`, hard; the worker's piece adds them back), a `Pick`-built type in the
  service test without `Types.Simplify` (`core.md` › `utility-types-from-types`, hard). Rejected:
  L1.20 holding the model and the caller in one commit (pushed); no glossary row yet (L1's
  glossary piece).
- [N:ai] Assumed, piece 2 (L1.14–L1.15): an attempt names the request's `model`, as a response
  may carry a dated id no price row names; `usage` takes the table's names, a `null` cache count
  read as 0; `stopReason` is `BetaStopReason | null` as the response gives it; `bytes` is the
  UTF-8 length of `JSON.stringify(payload)`, which the test pins to the body sent; an interrupt
  leaves an `Unanswered` estimate even before the request leaves (an overcount, as the refused
  connection's line accepts); `layerClientMetered` requires `AnthropicClient | LlmAttempts` and
  wraps any key source; `LlmAttempts.layerTest(reported)` appends `{ attempt, context }` to the
  test's `Ref`, as `Transaction.layerTestAround` takes its argument.
- [N:ai] Review of piece 2, `4823301d3f..59b797507f`: Hunt on Fable high, Rules ×3 on Opus
  medium. Fixed in L1.17: a `Ref.get` mapped as another call's subject (`llm.client.test.ts:115`,
  `composing.md` › `subject-is-never-another-call`, hard). Rejected: the commit bodies' unrun
  facts (pushed, no amend); the wrap to `packages/` (`kernel/CLAUDE.md`: it reads this app's
  transport predicate); no caller yet for the wrap and the port (the worker's piece of L1, checked
  before the PR); `attempt` under the glossary's Avoid (its row is L1's glossary piece);
  `isTransportError` in `LlmCall` (no other group of its meaning); `report` requiring nothing
  while a caller's context is read (the missing caller dies, above); `layerTest` as a static
  against a `Ref` in the test (the Shape's row and its neighbour).
- [N:ai] Review of the draft, Rules ×3 and Design on Opus high, 2026-12-13, all fixed above but
  the questions below: the cost asserted once (`LlmUsageCost`), the estimate a rule of the
  module, `LlmModel` typing the assistant's models, the table's checks and named tuples, the FK
  case on the entity's e2e, `init` regenerated, the entity and its index, the contract export,
  the export's probe, the glossary, `ai.md`, the stale comment, `LlmCaller` in a file of its own
  beside its neighbour (not first of its kind), the join in its own `.layer.ts`, the repository
  among the worker's leaves, `createMessageStream` refused, the wrap named `Metered`.
- [A:ai] The user's carrier, the owner 2026-12-13: "ok lets do with LlmCaller с { userId,
  purpose } but review with rules how to do it well, put in right palce, write good abstraction
  which will be like invisible or composable." Reviewed as a draft, Rules (design, effect) and
  Design on Opus high: a `Context.Service` read by `Effect.serviceOption`, as Anthropic's
  `Config` is (no `Option` default, no new kind: kind 3 widened); no `billTo` combinator, a
  pass-through of `Effect.provideService` (`minimal.md` › `deletion-test`); `purpose` declared
  once, on `LlmUsage`; the provide inside each body, so lint catches a dropped one. Kept in
  `ChatAssistant`, not in the three services as the design reviewer of rules proposed
  (`composition.md` › `unit-keeps-one-purpose`, judgement): there no check sees a dropped
  provide, which would fail a user's Run at run time (`rule-conflicts.md`).
- [Q:ai] The Knowledge `[D]` on `LlmMeter` through `CurrentSpanTransformer` and on
  `period_started_at` per row reads as before; rewritten as: "`LlmClient.layerClientMetered` in
  `kernel/llm` reports each attempt of the client; the module `usage` prices it and writes one
  row per attempt to `llm_usages`; the worker joins the two. The window's start per row comes
  with L3."

- [A:ai] How a call is composed, the owner 2026-12-14: "I think all these logic with attempts and
  errors handling should be also optional and composable with chain ... functional composable with
  attempts, errors, usages" and "create specific 'ask' which will fit place". Three designs (pipes,
  the library's HTTP hook, worker wraps of the services), judged and checked on Fable and Opus high,
  and a prototype of the worker wraps; compared with the owner in code. The owner chose ("Yes",
  "ok"): `LlmCall.ask` split into `retry`, `failAsLlmError`, `ensureFinished`, kept as their
  composition; a chat port `ChatUsageMeter.billTo({ userId, purpose })` piped on the assistant call,
  implemented by the worker over a kernel `Context.Reference` the client reads per request; every
  request of a metered call billed; the metering inside `layerClientFromKey`; `LlmRequestUsage`
  for `LlmAttempt`. Supersedes the `[Q:ai]` on `LlmMeter`, the `[D:ai]` on `LlmCaller` in the
  assistant's `R` (tsc now refuses a host without the meter), the `[N:ai]` on a missing `LlmCaller`
  dying, and the `[A:ai]` on `LlmCaller` as the user's carrier.
- [N:ai] Review of the recut's draft, Rules ×3 on Opus and Design on Fable high, 2026-12-14, all
  folded in, none rejected: one verb per act (`billTo`, recorder, `record`); `failAsLlmError`, as
  `mapError` puns on Effect's; the port's adapter in the app and both decisions' lines named to the
  owner; return types stated; `Answered`/`Unanswered` kept so `LlmUsageCreate` is untouched; the
  fake `recordBilledCallers()`; the recorder read at `createMessage`'s start; kind 3 widened; the
  metering a function inside the client's build, as a constant wrap layer memoises one key (run:
  two keys in one graph sent `["key-one","key-one"]`); docs per commit.

- [A:ai] The parts-and-preset rule, the owner 2026-12-14: "And write/create this pattern that when we
  have case like this, we could prepared chain/pipe split on different methods and then
  combine/extend in place how we want. Think how to rephrase rule." and "ok" to the draft shown:
  `composing.md` › `policy-is-parts-and-a-preset` (L1.49), whose first instance is `LlmCall`.
- [N:ai] Review of the recut, `deaf9a1408..4851187197`: Intent and Rules ×3 on Opus medium, Hunt and
  Design on Fable high. To fix in one round from L1.50: `LlmClient.meter` puns on the glossary's
  Meter (→ `recordRequests`, hard); the client's members named, not spread, so a member a library
  adds fails tsc (Design, shown); the chat test layer's meter a `Layer.mock` by default (hard);
  the worker meter's span `ChatUsageMeter.billTo`; its test over the real assistant and client,
  not a copy of the client's send, its two-users case dropped as Effect's guarantee (Hunt shown the
  fake and the real meter diverge); `WorkerLeavesLayer`'s doc; `architecture.md` on a port's
  adapter in the app; `ai.md` linking the glossary for what is billed and what an unmetered call
  records; "attempt" out of the usage module; the rule's Applicability narrowed to one site, as
  the owner asked for parts whose sites differ. Kept on the owner's word: the three parts public
  though only `ask` calls them (`minimal.md` › `tests-are-no-caller`, a `Decision:` names it).
  Rejected: `Effect.fn` takes only a generator (the rule's example), refuted by
  `chat-assistant.llm.ts:142` passing an arrow under a green `make check`; the silent default
  recorder (the owner's "an unmetered call records nothing"); L1.47's `:recycle:` type and two
  unnamed counts in pushed bodies (no amend). Later: an unmetered host through the library's
  layer; a recorder that blocks; the decode beside `create` with L2; the transport error's two
  defects, added to the insert-dies line.

- [A:ai] The owner's decisions of L1.58–L1.66, 2026-12-14: the meter generic in the kernel, any
  module implementing its own over an `Owner` it defines ("as like any one could implement own
  version of meter"); "export only top level high level services" through the module's public
  surface, by the coupling pages of software-architecture-guild.com (boundaries, modular
  monolith); one writer per table; a transaction local to one module; the modules' dependency
  list; a sync call or an event.
- [A:ai] Module boundaries, the owner 2026-12-14: research of the Domains pages (three readers, a
  survey, a design on Fable high, a check) and the owner's "ok" to each point of the Shape above:
  facades of top-level services only, by capability ("Align service boundaries with … cohesive
  capabilities, not with tables"); repositories into modules (option B); events internal unless
  another module listens; purpose the caller's word. Then "rename contract to facade and hold
  there everyting and then export via index.ts" and "Think in effect way!": every service an
  Effect class whose `layer` closes its module, the root the platform only; declared-only tags,
  `<Service>Layer` constants and a `ChatModule` class dropped.
- [A:ai] Reads across stores, the owner 2026-12-14: "Don't care. Allow it." `DatabaseClient` is
  typed over every table, so a repository may read another store's table; one writer per table is
  held by the repositories living in their module's `data/`, which no other module can import.
  Per-store table entries and a table-owner rule were dropped.
- [N:ai] My misses in the design: "`LlmModel` has no reader outside usage" — `chat-assistant.llm.ts:15,96,98`
  reads it; I grepped import paths, not the name. A claim of no reader is checked on every
  occurrence of the name. And "a migration" for the purpose column, where `database.md` keeps one
  `init`.

- [N:ai] Built L1.68–L1.76, reviewed (Rules ×3 on Opus medium, Hunt on Fable high), fixed in
  L1.77–L1.87 and L1.90. Hunt showed: a facade forwarding a whole record as its `where` (fixed,
  the case restored), `drizzle-orm` importable in every module layer, a sibling file escaping the
  facade's guard (both refused now). The owner chose a service's test mocking another module's
  facade service (L1.80), the module's entries at its root without a `facade/` folder ("I don't
  know why we need facade folder if we could just use index.ts?", L1.88) and the empty use cases'
  folder removed with the concept kept ("and remove use-case they are empty", L1.89).
- [N:ai] Visible check after the boundaries, 2026-12-14, on the owner's word ("ok" to the reset):
  `make reset`, `PORT_BASE=3000 make app-start`, three chats, six asks on the real key: 9 rows (6
  reply, 3 title), every cost equal to counts × price, $0.028626 in all; a cache write of 800
  tokens at the 5 m rate.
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

## Later

- The owner told when the service's budget trips — L5 — open
- A weekly limit over the 24 h window, as Claude.ai has — L3 — open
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
- The list of calls, `GET /usage/calls` — L6 — open
- Cache writes split 5 m / 1 h on the wire — L6 — open
- Haiku's 5× price past a 100 K-token prompt, which a long first message reaches through a title — `application/usage` (`LlmUsageCost`) — open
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
  reconciliation needs the release notes' date — L2 — open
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
- A daily run of `make llm-prices` on a schedule, for prices changed between deploys — L2 — open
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
- L3's spend check as a read-model query (`SUM(cost_nanousd)` by user and window), not through
  aggregates (Domains › bounded contexts, read side) — L3 — open
- `kernel/data` still described as holding "a repository per store" though repositories live in
  each module's `data/` since L1.73 — `docs/knowledge/architecture.md:18`, `glossary.md:210,223` — open
- The README image's data box lists "tables, entities, repositories" and its modules line lacks
  `usage`, which needs a layout change — `.misc/readme/build.py:407,412` — open
- The services overrides' messages still say "no use case" though the pattern went with the
  folder; the first use case adds its bans back — `.misc/lint/biome.base.json` — open
