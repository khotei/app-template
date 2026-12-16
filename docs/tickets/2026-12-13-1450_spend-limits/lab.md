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
| L5 | Up to `USER_ACTIVE_RUNS_LIMIT` active Runs per user, counted before the ask · visible: 10 asks one after another pass, the 11th gets 429 `RunLimitReachedError` | minimal | build | in progress |
| L6 | `GET /usage`: spent in dollars and in tokens, the limit in dollars and the renewal · visible: `curl /usage` | minimal | build | todo |
| L7 | The service's daily budget in USD, behind its toggle (`SERVICE_BUDGET_PER_DAY_ENABLED`, `SERVICE_BUDGET_PER_DAY_USD`), refuses every ask once spent, in `ChatMessager.layerWithLimits` · visible: a script at a small budget | minimal | build | todo |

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
Goal: an ask or a retry by a user who already has `USER_ACTIVE_RUNS_LIMIT` active Runs is refused
with 429 `RunLimitReachedError { userId }` and stores nothing. `ChatMessager.layerWithUserLimits` runs
two checks before the inner `ask` and `retry`: usage's spend limit, then a `select count(*)` of
the user's active Runs. The worker never refuses. Parallel asks may overshoot the count (roadmap
39, Knowledge).

Settled with the owner (2026-12-16):
- On the createMessage return, "return message model": `createMessage` returns the `Message`
  holding its Run.
- On the wrap, "inline it inside chat messager with layerWithUserLimits", "move chat messager into
  facade": the checks leave the controller for a wrap of `ChatMessager`.
- Yes to: the handler calls `ChatMessager`; the controller loses `ask` and `retry`;
  `layerWithUserLimits` is the Messager's only closed layer; no limiter class.
- On the scope: "Make simplies and minimal verions of it", "select count (*)".

Already there:
- **The count's neighbour:** `LlmUsageRepository.aggregate`, `count()` of drizzle-orm, then
  `Arr.getUnsafe(rows, 0)` (`application/supporting/usage/data/llm-usage.repository.ts:14,43-47`).
- **A list in a where:** `Where.encode` turns a list into `{ in: [...] }`
  (`kernel/data/data-where.ts:42`), which `DbFilter.encode` passes to Drizzle's filter
  (`repos/drizzle/drizzle-orm/src/relations.ts:2073`). `ChatAggregator.start` reads with
  `status: activeRunStatuses` this way today (`run-store.service.ts:52`, `run.repository.ts:43`).
- **The setting's shape:** `UserLlmUsageLimit`
  (`usage/services/facade/user-llm-usage-limiter/user-llm-usage-limit.ts:9-36`), provided at
  `apps/api/api.layer.ts:55`.
- **The 429 error:** `LlmUsageLimitReachedError` (`usage/domain/llm-usage-limit.model.ts:25`).
- **A wrap's form:** `composition.md` › Where a change goes, 2.
- **A handler may read the record, then call one service:** `handlers.md` ›
  `handler-calls-one-thing`.

Decisions: no table changes, so `init` stands; the count is no guard, so
[Guards in the write, no lock](../../knowledge/decisions.md#guards-in-the-write-no-lock) stands.
Every rule and doc line this shape departs from is a line of Later (from L5), on the owner's
word.

Shape (each row: the unit, then its neighbour):

| Unit | What | Neighbour |
|---|---|---|
| `RunLimit`, `RunLimitReachedError` (`chat/domain/run-limit.model.ts`); the error exported by `chat/domain/index.ts` | `Schema.Int` above 0, a brand; a `Schema.TaggedError` with `{ userId }`, `{ httpApiStatus: 429 }` and a `message` naming the user | `usage/domain/llm-usage-limit.model.ts:6,25` |
| `RunPolicy.ensureBelowLimit(active: number, { userId, limit })` | refuses when `active >= limit` | `RunPolicy.ensureRetryable` (`run-policy.ts:22`) |
| `RunEntitySelectWhere` key gains `'userId'`; `RunRepository.count(where)` | `db.select({ count: count() }).from(runs).where(DbFilter.encode(runs, where))`, its one row's `count` | `llm-usage.repository.ts:14,43-47` |
| `RunStore.count(where: RunCountWhere)` | `runs.count(Where.encode(where))`; `RunCountWhere` is a user and a list of statuses | `RunStore.getOne` (`run-store.service.ts:51-59`) |
| `ChatAggregator.createMessage(chat, text)` | returns `Message` holding its Run | itself (`chat-aggregator.service.ts:73-95`) |
| `ChatMessager` and `UserRunLimit` in `services/facade/chat-messager/` (`chat-messager.service.ts` moved, with its key and test; `user-run-limit.ts`) | `ask` takes the Run back from the message; the declared errors gain the two 429s; `layerNoDeps`, `layerWithUserLimitsNoDeps`, `layerWithUserLimits`, no `layer`. The setting: `Option<RunLimit>` with `layerFromConfig` over one union of `USER_ACTIVE_RUNS_LIMIT_ENABLED` and `USER_ACTIVE_RUNS_LIMIT` | `composition.md`'s wrap; `user-llm-usage-limit.ts:9-36` |
| `UserChatController` | loses `ask` and `retry`, `ChatMessager` and `UserLlmUsageLimiter` | itself (`user-chat-controller.service.ts:20-147`) |
| `chat/index.ts` | exports `ChatMessager`, `UserRunLimit` | `usage/index.ts:2-3` |
| `ApiApp`, `ChatHandler` | `ApiServicesLayer` gains `ChatMessager.layerWithUserLimits`; `ApiApp.layer` provides `UserRunLimit.layerFromConfig`; `ask`: `userChats.getOne`, then `messager.ask`; `retryRun`: `messager.retry` | `api.layer.ts:33-56`; `chat.handler.ts:55-62` |
| `ChatHttp` `ask`, `retryRun` | `error` gains `RunLimitReachedError`, then `make api-snapshot` | `chat.http.ts:51,56` |
| Test support | `layerChatTest` provides the Messager through the wrap, its leaf `usages` passing by default and a new leaf `userRunLimit` (default none); `recordRunWrites`' reads take `count`; `api.test-layer.ts` gains a `messager` mock; `StandTest` provides `UserRunLimit` none | `chat.test-layer.ts:47-96`; `chat-repository.test-fake.ts:62`; `api.test-layer.ts:32-52`; `stand.test-layer.ts:57` |
| Guards | the Messager's paths in `.misc/lint/biome.base.json:320,562`, seen red once | — |

```ts
// application/core/chat/domain/run-limit.model.ts
/** The most Runs a user may have active at once. */
export const RunLimit = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand('RunLimit'))
export type RunLimit = typeof RunLimit.Type

/** An ask or a retry refused: the user `userId` has as many active Runs as their limit. */
export class RunLimitReachedError extends Schema.TaggedError<RunLimitReachedError>()(
  'RunLimitReachedError',
  { userId: UserId },
  { httpApiStatus: 429 },
) {
  override get message() {
    return `the user ${this.userId} has as many active Runs as their limit`
  }
}

// application/core/chat/domain/run/run-policy.ts
/** An ask or a retry takes a user with fewer active Runs than `limit`. */
static readonly ensureBelowLimit = Effect.fnUntraced(function* (
  active: number,
  { userId, limit }: { readonly userId: UserId; readonly limit: RunLimit },
) {
  if (active >= limit) {
    return yield* new RunLimitReachedError({ userId })
  }
})

// application/core/chat/data/run.repository.ts
/** How many Runs `where` selects. */
readonly count: (where: RunEntitySelectWhere) => Effect.Effect<number>
count: Effect.fn('RunRepository.count')(
  (where) => db.select({ count: count() }).from(runs).where(DbFilter.encode(runs, where)),
  // A count with no `GROUP BY` returns one row.
  Effect.map((rows) => Arr.getUnsafe(rows, 0).count),
  DbQuery.orDie,
),

// application/core/chat/services/run/run-store.service.ts
/** A user's Runs in one of the statuses `status` lists, as a count reads them. */
export type RunCountWhere = Types.Simplify<
  Pick<Run, 'userId'> & { readonly status: ReadonlyArray<RunStatus> }
>
readonly count: (where: RunCountWhere) => Effect.Effect<number>
const count = Effect.fn('RunStore.count')((where: RunCountWhere) =>
  runs.count(Where.encode(where)),
)

// application/core/chat/services/facade/chat-messager/user-run-limit.ts
const UserRunLimitEnv = Schema.Union([
  Schema.Struct({ USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.optional(Schema.Literal(false)) }),
  Schema.Struct({
    USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.Literal(true),
    USER_ACTIVE_RUNS_LIMIT: RunLimit,
  }),
])

/** How many Runs a user may have active at once: none bounds nothing. */
export class UserRunLimit extends Context.Service<UserRunLimit, Option.Option<RunLimit>>()(
  '@app-template/application/core/chat/services/facade/chat-messager/UserRunLimit',
) {
  /** None unless `USER_ACTIVE_RUNS_LIMIT_ENABLED` is `true`, then `USER_ACTIVE_RUNS_LIMIT`. */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(UserRunLimitEnv).pipe(
      Config.map((env) =>
        'USER_ACTIVE_RUNS_LIMIT' in env ? Option.some(env.USER_ACTIVE_RUNS_LIMIT) : Option.none(),
      ),
    ),
  )
}

// application/core/chat/services/facade/chat-messager/chat-messager.service.ts
// key: '@app-template/application/core/chat/services/facade/chat-messager/ChatMessager'
readonly ask: (
  chat: Chat,
  text: string,
) => Effect.Effect<Message, RunActiveError | LlmUsageLimitReachedError | RunLimitReachedError>
readonly retry: (
  where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
) => Effect.Effect<
  Run,
  ChatNotFoundError | RunNotRetryableError | LlmUsageLimitReachedError | RunLimitReachedError
>

// make's ask, its first lines:
const message = yield* aggregates.createMessage(chat, text)
// The aggregate stores a user's message with its Run, so a message without one is a bug.
const run = yield* Effect.fromOption(message.run).pipe(Effect.orDie)

static readonly layerNoDeps = Layer.effect(this, this.make)

/** `ask` and `retry` of the Messager below, each after the user's two limits; its dependencies open. */
static readonly layerWithUserLimitsNoDeps = Layer.effect(
  this,
  Effect.gen(function* () {
    const inner = yield* ChatMessager
    const usages = yield* UserLlmUsageLimiter
    const runs = yield* RunStore
    const limit = yield* UserRunLimit

    const ensureBelowLimits = Effect.fn('ChatMessager.ensureBelowLimits')(function* (
      userId: UserId,
    ) {
      yield* usages.ensureBelowLimit(userId)
      if (Option.isNone(limit)) return

      // Parallel asks may overshoot this count until a per-user lock guards it.
      const active = yield* runs.count({ userId, status: activeRunStatuses })

      yield* RunPolicy.ensureBelowLimit(active, { userId, limit: limit.value })
    })

    const ask = Effect.fnUntraced(function* (chat: Chat, text: string) {
      yield* ensureBelowLimits(chat.userId)
      return yield* inner.ask(chat, text)
    })

    const retry = Effect.fnUntraced(function* (
      where: Types.Simplify<SetRequired<ChatWhere, 'userId'>>,
    ) {
      yield* ensureBelowLimits(where.userId)
      return yield* inner.retry(where)
    })

    // No spread of `inner`: a command added later fails tsc here until it names its checks.
    return ChatMessager.of({ ask, retry })
  }),
)

/** The api's Messager, its only closed layer: no host asks past the user's limits. */
static readonly layerWithUserLimits = this.layerWithUserLimitsNoDeps.pipe(
  Layer.provide(this.layerNoDeps.pipe(Layer.provide([ChatStore.layer, ChatAggregator.layer]))),
  Layer.provide([UserLlmUsageLimiter.layer, RunStore.layer]),
)

// apps/api/chat/chat.handler.ts
ask: Effect.fn('ChatHandler.ask')(function* ({ params, payload }) {
  const identity = yield* Identity
  const chat = yield* userChats.getOne({ id: params.chatId, userId: identity.userId })
  return yield* messager.ask(chat, payload.text)
}),
retryRun: Effect.fn('ChatHandler.retryRun')(function* ({ params }) {
  const identity = yield* Identity
  return yield* messager.retry({ id: params.chatId, userId: identity.userId })
}),
```

What the system loses without each added thing:
- **`RunLimitReachedError` in the contract:** no typed 429; an undeclared error reaches the client
  as a 500.
- **The count and `RunPolicy.ensureBelowLimit`:** no bound on a user's active Runs.
- **`layerWithUserLimits` alone, with no `layer`:** a host could ask unbounded.
- **`UserRunLimit`:** no per-stage value or toggle.
- **The controller's `ask` and `retry`:** nothing: they forwarded one call.

Examples (Given/When/Then; the seam that tests each):

1. Given a limit of 10, When a user with 9 active Runs asks, Then it passes; with 10, Then
   `RunLimitReachedError { userId }`. — `run-policy.test.ts`.
2. Given usage's limiter refusing, When `ask` or `retry` goes through the wrap, Then
   `LlmUsageLimitReachedError` and nothing is written. Given `userRunLimit` 1 and `count` answering
   1, Then `RunLimitReachedError` and nothing is written. Given the limit off, Then no count is
   read. — `chat-messager.service.test.ts` › `layerWithUserLimits`; the controller's usage cases
   (`user-chat-controller.service.test.ts:105-172`) move here, kept whole.
3. Given Runs of two users in several statuses, When `count({ userId, status: { in: [...] } })`,
   Then the one user's Runs in those statuses alone. — `run.repository.e2e.ts`.

[N:ai] Assumed:
- **The toggle stays.** Knowledge's "four limits" [D] gives every limit a value and a
  `<NAME>_ENABLED` toggle, and L4's allowance follows it, so the union is copied from L4.
- **`count`, not `aggregate`.** `naming-verbs.md` gives `aggregate` and a read model for totals;
  a bare count reads simpler as `count`, returning a number.
- **The count copies its neighbour,** `select({ count: count() })`. Drizzle's Effect driver also
  has `db.$count(table, filter)`, returning a number directly
  (`repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:261`); nothing in the tree uses it yet.
- **The count's where.** `RunCountWhere` is the store's `<Model><Method>` where
  (`naming-symbols.md` › `method-argument-types-from-the-model`). The repository widens its
  existing `RunEntitySelectWhere` by `'userId'` instead of a new name.
- **Folder and keys.** `ChatMessager` and `UserRunLimit` share `services/facade/chat-messager/`,
  both exported; the keys name that folder.
- **Spans.** The wrap traces what it adds (`ChatMessager.ensureBelowLimits`); its `ask` and
  `retry` are `Effect.fnUntraced`, so the inner command keeps its one span
  (`repos/effect/LLMS.md:56-58`).
- **Order of checks.** Ask: the chat read (404), usage (429), the count (429), the chat's active
  Run (409). A busy chat of a user at their limit answers 429.
- **No spread in the wrap.** A new command fails tsc until it names its checks.
- **Test layer defaults.** `layerChatTest`'s `usages` leaf passes by default and `userRunLimit` is
  none, so the inner Messager's cases run through the wrap unchanged.
- **No api e2e, no wiring test.** `tsc` holds the wiring: no unlimited closed layer exists, and
  `layerWithUserLimits` leaves `UserRunLimit` open on `ApiApp.layer`.
- **Docs wait.** They go with every rule rewrite to Later (from L5), on the owner's word, against
  `CLAUDE.md`'s "update docs in the commit that changes what they describe". The commit's
  `Decision:` paragraphs name each rule line the code departs from.
- **The commit body's reading order:**
  1. `chat/domain/run-limit.model.ts`, `chat/domain/index.ts`
  2. `chat/domain/run/run-policy.ts`
  3. `chat/data/run.entity.ts`, `chat/data/run.repository.ts`
  4. `chat/services/run/run-store.service.ts`
  5. `chat/services/chat/chat-aggregator.service.ts`
  6. `chat/services/facade/chat-messager/user-run-limit.ts`, `chat-messager.service.ts` (moved)
  7. `chat/services/facade/user-chat-controller.service.ts`, `chat/index.ts`
  8. `apps/api/api.layer.ts`, `apps/api/chat/chat.handler.ts`, `apps/rest-api/chat/chat.http.ts`,
     with `openapi.json` and `apps/web/shared/api.generated.ts`
  9. the tests: `run-policy.test.ts`, `run.repository.e2e.ts`,
     `chat-messager/chat-messager.service.test.ts` (moved), `user-chat-controller.service.test.ts`,
     `chat-repository.test-fake.ts`, `chat.test-layer.ts`, `api.test-layer.ts`,
     `chat.handler.test.ts`, `stand.test-layer.ts`
  10. `.misc/lint/biome.base.json`
- **Readers named in the commit body:** `UserChatController` loses `ask` and `retry`, read by
  `apps/api/chat/chat.handler.ts`, `apps/api/__tests__/testing/api.test-layer.ts`,
  `apps/api/__tests__/chat/chat.handler.test.ts`, `chat.test-layer.ts` and the controller's test
  (`module-entries.md` › `entry-changes-by-addition`).

Visible check: `.env` sets `USER_ACTIVE_RUNS_LIMIT_ENABLED=true` and `USER_ACTIVE_RUNS_LIMIT=10`.
Run `make app-start MODE=local` (no worker ends a Run, no model is called), then `make api-dev` in
a second terminal, then from the tree's root:

```sh
API=http://localhost:$(sed -n 's/^PORT="*\([0-9]*\)"*$/\1/p' .alchemy/app.env); JAR=$(mktemp)
curl -s -c "$JAR" -X POST "$API/identity" >/dev/null
for i in $(seq 11); do
  chat=$(curl -s -b "$JAR" -X POST "$API/chats" | jq -r .id)
  curl -s -o /dev/null -w "$i %{http_code}\n" -b "$JAR" -H 'content-type: application/json' \
    -d '{"text":"Hi"}' "$API/chats/$chat/messages"
done
curl -s -b "$JAR" -H 'content-type: application/json' -d '{"text":"Hi"}' \
  "$API/chats/$chat/messages"; echo
bun --env-file=.alchemy/app.env -e 'const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: {
rejectUnauthorized: false } }); console.log(await sql`select user_id, status, count(*)::int as runs
from runs group by 1, 2`, await sql`select user_id, count(*)::int as user_messages from messages
where author = ${"user"} group by 1`); await sql.close()'
```

Expected:

```
1 202
2 202
3 202
4 202
5 202
6 202
7 202
8 202
9 202
10 202
11 429
{"_tag":"RunLimitReachedError","userId":"<the user's id>"}
```

Then the two query results: a row of the new user with status `queued` and `runs: 10`, and a row
of that user with `user_messages: 10`, beside any earlier user's. The 10 queued Runs are answered
at the next `make app-start` (10 short replies billed).

### Later (from L5)

- `service-roles.md` › `creating-check-in-its-creator` (Subject, Requirement, Purpose): a count of
  an owner's active records is a check the command's `<Model>Messager.layerWithLimits` runs before
  the flow, stated once; `decisions.md:972-975` and `domain-map.md:60-63` link it — open.
- `service-roles.md` › `one-controller-per-aggregate`: a `Messager`'s command is called by the
  handler after the controller's `getOne`, and another module's check runs in the Messager's
  wrap — open.
- `layers.md`: Applicabilities for a wrap-only closed layer (no `layer`) and for routes providing
  a wrap's layer (`handler-group-provides-its-services`) — open.
- `composition.md`'s wrap example names its method's span after the inner one; a wrap traces only
  the step it adds — open.
- `error-classes.md` › `errors-flat-and-declared`: the inner `ChatMessager` declares the wrap's two
  429s it never raises; an Applicability for a wrap's errors on the shared shape, put to the owner
  in the step's report — open.
- `naming-verbs.md`: `count`, a read of how many records a `where` selects, a number, beside
  `aggregate` — open.
- `decisions.md:176-183` (the ask's flow) and `:972-978` (the creating check, the controller);
  `domain-map.md:56-58`; `architecture.md:89,255`; `database.md:257-262` with the overshoot written
  once (`writes-and-sends.md:46-47`, `service-roles.md:69-70` linking it) — open.
- `glossary.md`: a "Run limit" entry; Active Run (`:111`); "Limit (a user's)" (`:183`) "Not the
  Run limit" — open.
- `.env.example`, `tooling.md:430,433`, `aws.md:164`: the two keys — open.
- The README image says `UserChatController.ask` over `ChatMessager` — `.misc/readme/build.py:456`
  — open.
- `UserRunLimit.layerFromConfig`'s cases (off, on, on without a value, `0`, `2.5`, `yes`), as
  `user-llm-usage-limit.test.ts` — open.
- `createMessage` returning the `Message` with its Run: a case of its own in
  `chat-aggregator.service.test.ts` — open.
- `RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile, an unordered
  `.limit(1)` — open.
- `db.$count` in place of `select({ count: count() })` — open.
- The toggle's union has two copies (L4, L5); a third comes with the service's budget (roadmap 39)
  — open.
- The exact limit under parallel asks, the service's active Runs and the count's cost: roadmap 39,
  `active-runs-hardening` (Knowledge) — open.
- `error-classes.md` › `errors-flat-and-declared`: an Applicability for a wrap on its service's
  own tag, which declares its errors on the shared shape (the owner, 2026-12-16: "2. A") — open.
- `repositories.md` › `one-shape-per-entity` and `row-codec.md` › `rows-through-row-codec`: an
  Applicability for a count, which returns a number (`run.repository.ts`, `count`) — open.
- `naming-symbols.md` › `method-argument-types-from-the-model`: allow `<Model><Method>Where` for a
  where argument, as `RunCount` would read as the number (`run-store.service.ts`,
  `RunCountWhere`) — open.
- A Run left active for good takes a place in the user's active-Runs limit: roadmap Later › From
  `queue-events` (the owner, 2026-12-16: "We will solve it, deffer for now") — open.
- `ChatMessager.layerNoDeps` is exported, so code inside `chat` can build a Messager with no limits;
  outside the module Biome keeps `ChatStore` unexported (Hunt) — open.
- L5.1's body states two facts with no command (`commit-scope.md` › `body-says-what-and-why`);
  the commit is pushed and never amended — open.
- `docs/knowledge/decisions.md:238-239` says `ChatMessager.retry` takes `{ id, userId }` and reads
  the chat; since L5.2 it takes the chat the handler read; `roadmap.md:803` cites that read — open.
- `createMessage`'s Run typed as present (a model of a user's message with its Run, or
  `Option.Some<Run>`), so tsc refuses a message without it; today `Effect.fromOption(…).pipe(
  Effect.orDie)` in `ChatMessager.ask` — waits on the owner — open.

Notes:

- [N:ai] Stop (owner: 'I think slot is a bad logic'): the slot claim (slot column, partial
  unique index, ON CONFLICT loop) went before any code.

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
- The toggle-to-`Option` layer becomes three copies at L5 and L6 (Design) — `apps/api/api.layer.ts` — L5, L6 — open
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
