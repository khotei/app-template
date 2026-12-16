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
| L6 | `GET /usage`: spent in dollars and in tokens, the limit in dollars and the renewal · visible: `curl /usage` | minimal | build | done |
| L7 | The service's daily budget in USD, behind its toggle (`GLOBAL_BUDGET_PER_DAY_ENABLED`, `GLOBAL_BUDGET_PER_DAY_USD`), refuses every ask once spent, in `ChatMessager.layerWithLimits` · visible: a script at a small budget | minimal | build | done |
| L8 | Each model's files in `domain/<model>/`, the root holding `index.ts` alone; the model entry's override an allow-list (roadmap 40) · visible: `make check`, `git ls-files 'application/*/*/domain/*' \| grep -vE '/domain/[^/]+/'` lists the four `index.ts` | right | build | in progress |
| L9 | `LlmUsageRepository.selectOne(where, options)`, the order passed by the store; `llm_usages` in the relations · visible: `make test-e2e`, `git grep -n selectFirst` empty | right | build | in progress |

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

Output (the owner 2026-12-16, "ok"): `GET /usage` answers the signed-in user's spend in their
current period: `{ period: { startedAt, endsAt }, totals: { calls, inputTokens, outputTokens,
cacheReadTokens, cacheWriteTokens }, spentUsd, limitUsd }`, the dollars an exact decimal string,
`spentUsd` capped at the limit (a user past it reads the limit), the tokens as billed, `limitUsd`
null while the limit is off; 401 with no cookie. `UserLlmUsageCalculator.getCurrent` (usage's
facade) reads the period and `aggregate`, then `UserLlmUsageState.build`; `UserLlmUsageLimiter`
composes over it, so the 429 and the route read one definition of the period's spend.
`NanousdFromUsd` is the one dollars codec. The wire, `ApiUserLlmUsage`, lists its fields, so no
model field reaches it unseen. Visible (2026-12-16, main tree, `make api-dev`): no cookie 401; a
new user `"spentUsd":"0","limitUsd":"0.05"`; after one usage row of 20 000 000 nanousd,
`"calls":1,"inputTokens":1200,"outputTokens":300`, `"spentUsd":"0.02"`.

## L7 — The service's daily budget in USD

Output (the owner 2026-12-16, "ok"): with `GLOBAL_BUDGET_PER_DAY_ENABLED=true`, every ask and
retry once all users together spent `GLOBAL_BUDGET_PER_DAY_USD` since 00:00 UTC is refused with
429 `LlmUsageGlobalBudgetReachedError { renewsAt }`, the next midnight UTC.
`LlmUsageGlobalBudgetLimiter.ensureBelowBudget` (usage's facade) sums the term's usages and calls
`LlmUsageTotalsPolicy.ensureBelowBudget`; `ChatMessager.layerWithLimits` runs it after the user's
spend and before the active-Runs count (404, 429 spend, 429 budget, 429 Runs, 409). The usages'
where takes a user, or every user's from a required start, so an empty range no longer compiles;
`llm_usages.created_at` is indexed (the regenerated `init`; a deployed stage is recreated, as
`database.md` › Migrations accepts). Parallel asks and Runs in flight may pass the budget (roadmap
39). The toggle is a third copy (Later). Visible (2026-12-16, main tree without the index, budget
$0.01): today 0, user B's ask 202; after one row of 20 000 000 nanousd for another user, B, C and
that user each got 429 `LlmUsageGlobalBudgetReachedError` with `renewsAt` 2026-12-17T00:00Z.

## L8 — Each model's files in one folder

Shape (the owner 2026-12-16, roadmap 40: "Why they not grouped well?", then yes to one folder per
model; "Do it now in current"; "ok" to this Shape). Drafted by the shaper, reviewed by Rules ×3
and Design, revised.

Already there: `domain/<model>/` already holds every policy, move and inner model (chat's `run/`,
`chat/`, `run-limit/`; usage's `llm-price/`, `llm-usage/`, `llm-usage-period/`,
`llm-usage-totals/`, `llm-usage-global-budget-term/`, `user-llm-usage/`; identity's `identity/`).
Only the four modules under `application/` have a `domain/` (searched: `find . -type d -name domain
-not -path '*/node_modules/*' -not -path './repos/*'`). `application/package.json` maps
`./<module>/domain` to `domain/index.ts`; no app imports past it.

Decisions: [Layers by model folder](../../knowledge/decisions.md#layers-by-model-folder) reversed in
its `domain/` half: the root by entry moves to Rejected (cost: 27 renames, 70 files' import paths,
three one-file folders; the model entry's override then admits any model folder's `.model`,
`-state`, `.util`, so what is published is review's). Module contracts stands, its "Guarded by"
reworded. Rules as pure functions, Utils apart from models, Tests in their folders, Guards are
configuration stand.

### Moves (under application/; a test moves to the same folder under `<module>/__tests__/domain/`)

| From | To | Its test |
|---|---|---|
| core/chat/domain/assistant-reply.model.ts | assistant-reply/ | assistant-reply.model.test.ts → assistant-reply/ |
| chat.model.ts, chat.util.ts, chat-state.ts | chat/ | chat.model.test.ts, chat-state.test.ts → chat/ |
| message.model.ts, message.util.ts | message/ | message.model.test.ts, message.util.test.ts → message/ |
| run.model.ts, run.util.ts, run-state.ts | run/ | run.model.test.ts, run-state.test.ts → run/ |
| run-limit.model.ts | run-limit/ | none |
| generic/identity/domain/identity.model.ts | identity/ | none |
| generic/user/domain/user.model.ts, user.util.ts | user/ | none |
| supporting/usage/domain/llm-price.model.ts | llm-price/ | none |
| llm-usage.model.ts, llm-usage.util.ts | llm-usage/ | none |
| llm-usage-limit.model.ts | llm-usage-limit/ | llm-usage-limit.model.test.ts → llm-usage-limit/ |
| llm-usage-global-budget.model.ts | llm-usage-global-budget/ | none |
| user-llm-usage.model.ts | user-llm-usage/ | none |

Files already in a model folder stay. `llm-usage.util.ts` moves whole (Decision 3 below).
`llm-usage-global-budget.model.ts`, an error alone, gets its own folder, matching its service's
`services/facade/llm-usage-global-budget-limiter/`; a model folder nests no other (the move into
`-term/` was rejected). The model entries export the same names in the same order from the new
paths (`#<module>/domain/<model>/<file>`). Move list and rewrite script:
`scratchpad/l8-map.txt`, `scratchpad/l8-move.sh` (main session's scratchpad).

### Biome: `.misc/lint/biome.base.json:113-123` (override for `application/*/*/domain/index.ts`)

```diff
                       "#*/index",
-                      "#*/domain/*/**",
-                      "#*/domain/*-policy",
-                      "#*/domain/*-move",
+                      "#*/domain/**",
+                      "!#*/domain/*/*.model",
+                      "!#*/domain/*/*-state",
+                      "!#*/domain/*/*.util",
                       "#*/services/**",
```
Message `:123`: "a module's model entry (<module>/domain/index.ts) re-exports by name, from its module's
model folders (domain/<model>/), only a .model, -state or .util file: its ids, models with their
errors and the state group a wire shape reads; never a policy, a move group or another group, nor
the module's index.ts, its services, queues or adapters, which load the data layer: a service
another part calls goes in <module>/index.ts, the module's entry (decisions.md › Module contracts)"

### Rule and doc lines

- `modules.md` (stays 80 lines) › layer-folders-by-entry-and-model Requirement:
  ```
  - **Requirement:** `services/` holds only folders: `services/facade/`, the module's open contract,
    holds the services and settings its entry exports, and `domain/`'s root its `index.ts` alone; any
    other service sits in `services/<model>/`, any other file in `domain/<model>/`, named for the
    longest model name its own name starts with, else for the model whose `.model` file declares what
    it takes. A service and the setting it shares an intent with sit in one folder named for the
    service, under `facade/` or its model's folder. Only an entry is an `index.ts`; a test mirrors its
    file's folder under `__tests__/`. A setting (a `Context.Service` with `layerFromConfig`, a
    `Context.Reference` with a default) stays out of the pure `domain/`.
  ```
  Purpose: "the facade lists what the module publishes, a model's files sit in one folder found by
  its name, and what changes for one reason changes in one folder. Decision: [Layers by model
  folder](../../knowledge/decisions.md#layers-by-model-folder)". Example: `domain/index.ts   the model entry, the root's one file` and
  `domain/<model>/<model>.model.ts   the model entry may export from it`.
- `module-entries.md:16-17`: "…(an id, a model, an error, the group a wire shape reads), from a
  model folder's `.model`, `-state` and `.util` files alone; never `export *`, a policy or a move
  group."; `:26-27` example `'#billing/domain/billing/billing.model'`.
- `model-rules.md:15-16`: "(`order-policy.ts`), in the model's folder, `domain/<model>/`, beside its
  `.model` file".
- `naming.md:34-36`: Where of `.model`, `.util`, `.port` → `domain/<model>/`.
- `decisions.md`: `:342` "inner model (usage's `UserLlmUsageOwner`); never `export *`, a model
  folder's policy or a"; `:417-419` the model entry admits of its module only a model folder's
  `.model`, `-state`, `.util` files; Layers by model folder: `:507-508` the root holds
  `domain/index.ts` alone, any other file in `domain/<model>/`, named as a service's model folder
  is, else for the model whose `.model` file declares what the file takes (identity's
  `user-secret-bytes.ts`); Why + the owner's words; Sources + this lab's L8; Rejected + the root by
  entry (one model in two places; a file moved when an outside reader began or stopped taking it);
  Cost: one-file folders `assistant-reply/`, `llm-usage-limit/`, `llm-usage-global-budget/`;
  Guarded by: the model entry's override admits any model folder's `.model`, `-state`, `.util`
  and refuses the rest of `domain/`; it tells neither an inner model from a published one nor a
  file in the wrong folder, which review holds (modules.md, module-entries.md); If reversed:
  files placed by entry again, a model's files over two places, the override back to refusing
  every model folder's file; `:1087` `__tests__/domain/<model>/<group file>.test.ts`.
- `architecture.md:91` model entry's row; `:251-253` live paths (`domain/chat/chat.model.ts`, …,
  the section maps chat's real files); `:435-437` `application/<type>/<module>/domain/<entity>/`.
- `domain-map.md:69-70`, `tooling.md:688`: `<model>` placeholders.
- `roadmap.md` and `lab.md` Later: every line naming a moved file, found by
  `git grep -nE '(#|/|`)domain/[a-z-]+(\.(model|util)|-state)' -- docs .claude '*CLAUDE.md' ':!docs/tickets' docs/tickets/2026-12-13-1450_spend-limits/lab.md`;
  after the edit it prints only roadmap's trial-history line (`…:1526`-ish) and lab.md lines of
  closed steps' Outputs if any.

### Examples

1. Each ban seen red (seam: `make lint`, one probe per ban, each reverted with `git restore`):
   chat's `domain/index.ts` adding an export from each of `drizzle-orm`, `@app-template/kernel/data`,
   `@effect/platform`, `#chat/index`, `#chat/queues/chat.queues`, `#chat/adapters/chat-assistant.llm`,
   `#chat/data/chat.repository`, `#chat/services/facade/user-chat-controller.service`,
   `#chat/domain/run/run-policy`, `#chat/domain/run/run-move`,
   `#chat/domain/chat/chat-context-tokenizer`, `#chat/domain/run.model` (root),
   `#chat/domain/run/inner/run.model` (deeper) is refused (`noRestrictedImports`); `run/run.model`,
   `run/run-state`, `run/run.util`, `@app-template/packages/schema` pass.
2. The widened admission seen: usage's entry adding
   `export { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'` passes
   `make lint` (the accepted loss).
3. `make check` green on the moved tree.
4. `git diff -M` of the commit: every change under `application/` is a rename or an import line.

### [N:ai] Assumed
- The anchor `layer-folders-by-entry-and-model` stays (12 links).
- Roadmap 40's Cost example `message/` is wrong (two files); corrected at the lab's close.

### Later (new)
- `LlmModel`/`llmModels` sit in `llm-usage/llm-usage.util.ts:9-12`, but the stored `LlmUsage.model`
  is `Schema.String`; read by the price, the billed request, the meter's decode and chat's
  assistant. Way out: move them into `llm-price/` (Rules review of L8's Shape, judgement).

### Visible check
```sh
make check
git diff -M --name-status HEAD~1 HEAD -- application | grep -c '^R'           # 27
git ls-files 'application/*/*/domain/*' | grep -vE '/domain/[^/]+/'            # the four index.ts
git ls-files 'application/*/*/__tests__/domain/*' | grep -vE '/domain/[^/]+/'  # nothing
```

### Building
`git mv`, rewrite specifiers, `make fmt`; read `git diff` for any comment turned from `/* */` or
`/** */` into `//`: if one, find why and stop with `BLOCKED:`.

### Commit
`:recycle: refactor(spend-limits): L8.1 Group each module's domain by model`. Body: what and why
(the owner's words); reading order (biome.base.json → the four domain/index.ts → renames by module
→ importers → modules.md, module-entries.md, model-rules.md, naming.md → decisions.md,
architecture.md, domain-map.md, tooling.md, roadmap.md, lab.md); `Decision:` a folder per model
over files by entry (cost: three one-file folders); `Decision:` the allow-list and what it admits
(probe results quoted from the run); `Decision:` `llm-usage.util.ts` moved whole — naming.md's
`.util` row ("the utils its module shares") vs modules.md's folder-per-model Purpose; splitting
needs a module-wide file no naming.md row names, a new unit, not a move; neither loss breaks a
reader today (rule-conflicts.md); `Refs:`. Only facts a command showed.

## L9 — Usages read through `selectOne(where, { orderBy })`

Shape (the owner 2026-12-16, pasting `LlmUsageRepository.selectFirst`: "Set selectOne with Where
and optiosn to pass query (order...) Repositoreis shoudl be flexible. Look on chat's repositories
module"; "A" to the scope, `LlmUsageRepository` alone; "yes" to this Shape). Drafted by the
shaper, reviewed by Rules ×3 and Design, revised.

Already there: Drizzle's relational config types `orderBy` per table (`DBQueryConfig`,
`repos/drizzle/drizzle-orm/src/relations.ts:659-686`; `findFirst`,
`pg-core/query-builders/query.ts:74-84`); `EntityOrder.inCreationOrder` is a value of it. Chat's
repositories read through `db.query.<table>.findFirst/findMany` with a fixed `orderBy`
(`message.repository.ts:18-21,45`). No caller passes an order today
(`git grep -n orderBy -- application kernel packages`).

Decisions: [A where's two forms](../../knowledge/decisions.md#a-wheres-two-forms) kept: the order
is no where, and the where stays Drizzle's filter.

| Unit | Change | Neighbour |
|---|---|---|
| `kernel/data/relations.ts`: `llmUsages` in `defineRelations`, no relation entry | edit | `relations.ts:8` |
| `kernel/data/relations.ts`: `SelectOptionsOf<'<table>'>` | new | `FilterOf`, `relations.ts:25-28`; Drizzle's `DBQueryConfig` |
| `LlmUsageRepository.selectFirst` → `selectOne(where, { orderBy })` via `db.query.llmUsages.findFirst`, `Option.fromUndefinedOr`; the comment at `:51` goes | edit | `MessageRepository.selectOne`, `message.repository.ts:44-53` |
| `LlmUsageStore.getFirst` passes `{ orderBy: EntityOrder.inCreationOrder }` | edit | `llm-usage-store.service.ts:52-56` |
| Repository e2e: `selectOne in creation order returns $name`, and a compile-time case | edit | `llm-usage.repository.e2e.ts:180-213`; `@ts-expect-error` as `chat.model.test.ts` |
| Store test, `getFirst`: records `[where, options]` in a `Ref`, asserts the order | edit | `llm-usage-store.service.test.ts:133-168`; `llm-usage-period-calculator.service.test.ts:42-58` |
| Unit doubles `selectFirst` → `selectOne`; the period calculator asserts its where alone | edit | `llm-usage-period-calculator.service.test.ts:56`, `user-llm-usage-calculator.service.test.ts:80`, `user-llm-usage-limiter.service.test.ts:62,88`, `user-llm-usage-meter.service.test.ts:114,136` |
| `naming-verbs.md:36-37`: `getFirst` alone; `selectFirst` goes | edit | `naming-verbs.md:52` |
| `repositories.md` › A deep repository: the snippet's `selectOne` takes `{ orderBy }`, in place (80 lines) | edit | `repositories.md:24-33` |
| `database.md` › Repositories: a read taking an order is a relational query, its type picked from `DBQueryConfig`; the why a link to `repositories.md#one-shape-per-entity` | edit | `database.md:194` |
| `roadmap.md` › From `spend-limits`: the "`selectFirst`'s `orderBy` copies…" line goes | edit | `roadmap.md` |

```ts
// kernel/data/relations.ts
/** The order a relational read of the table `Name` takes, besides its `where`. */
export type SelectOptionsOf<Name extends keyof typeof relations> = Types.Simplify<{
  readonly orderBy: NonNullable<
    DBQueryConfig<'one', typeof relations, (typeof relations)[Name]>['orderBy']
  >
}>
// llm-usage.repository.ts
/** The first row where `where` holds, in the order `options` names. */
readonly selectOne: (
  where: LlmUsageEntitySelectWhere,
  options: SelectOptionsOf<'llmUsages'>,
) => Effect.Effect<Option.Option<LlmUsageColumns>>
selectOne: Effect.fn('LlmUsageRepository.selectOne')(
  (where, { orderBy }) => db.query.llmUsages.findFirst({ where, orderBy }),
  Effect.map((row) => Option.fromUndefinedOr(row)),
  DbQuery.orDie,
),
```
```diff
// llm-usage-store.service.ts:54
- usages.selectFirst(Where.encode(where)),
+ usages.selectOne(Where.encode(where), { orderBy: EntityOrder.inCreationOrder }),
```

Loses without: `SelectOptionsOf`, each repository spells Drizzle's config and could let `with` or
`columns` change the row; the relations entry, no `db.query.llmUsages`; the required, destructured
`{ orderBy }`, a read with no order returns any row as "first", and a spread lets a caller's key
replace `where` (the Design pass showed both compile with `options?` and `...options`).

Examples:
- Given a user's usages of an earlier and of the open period inserted out of creation order, when
  `selectOne({ userId, createdAt: { gte }, periodStartedAt: { gte } }, { orderBy:
  EntityOrder.inCreationOrder })`, then the earliest usage of the open period, none past every
  usage. Seam: `llm-usage.repository.e2e.ts`.
- Given the repository, when a caller writes `selectOne(where)` or `selectOne(where, {})`, then tsc
  refuses it. Seam: `// @ts-expect-error` lines, `make typecheck`.
- Given a user's where, when `LlmUsageStore.getFirst(where)`, then it calls the repository once with
  the encoded where and `{ orderBy: EntityOrder.inCreationOrder }`. Seam:
  `llm-usage-store.service.test.ts` over a mocked repository.

- [N:ai] Assumed: `orderBy` alone (`with`, `columns`, `extras` change the row's type,
  `one-shape-per-entity`; `offset`, `limit` join when a caller reads one).
- [N:ai] Assumed: the store keeps `getFirst` and names the order (`service-where-is-model-values`).
- [N:ai] The owner's word stands over `minimal.md › variation-is-a-value` (`rule-conflicts.md`):
  a read gains a second value its callers learn; gained, the order leaves the repository and one
  read verb fewer.
- [N:ai] `LlmUsageEntitySelectWhere` stays a `TableFilter`; `decisions.md` and `glossary.md` name no
  `selectFirst`.

Visible check: `make check`, `make test-e2e` (`selectOne in creation order returns …` passes);
`git grep -n selectFirst -- ':!docs/tickets' ':!repos'` prints nothing.

Commit: `:recycle: refactor(spend-limits): L9.1 Read usages through selectOne and its order`.
Reading order: `relations.ts` → `llm-usage.repository.ts` → `llm-usage-store.service.ts` → tests →
`naming-verbs.md`, `repositories.md`, `database.md`, `roadmap.md`. `Decision:` per choice: scope A;
`orderBy` alone; the store names the order; the owner's word over `variation-is-a-value`, its cost
and gain. `Refs:`. The report asks the owner about the replays, two rules changing.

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

- The owner told when the service's budget trips — L6 — roadmap
- A weekly limit over the 24 h window, as Claude.ai has; `duration` is a static and a row stamps one
  period, so a week needs a second column (Design of L4) — L4 — roadmap
- A billed 200 the provider fails to decode leaves no row; Hunt of piece 4 showed one uncut and
  unretried: a `stop_reason` the generated schema does not know fails as `InvalidResponseError`,
  reported by nobody (`isUnanswered` false); a fix reports every failure after a 2xx — `kernel/llm`
  (`LlmClient.recordRequests`, `llm.client.ts`) — roadmap
- A usage insert that dies after a title was answered dies the title's handler, so the queue
  delivers it again: up to 3 billed requests, no row, no title; the reply's Run fails once and
  stops (Hunt, shown) — `apps/worker/chat/chat-usage-meter.layer.ts`,
  `apps/worker/queues/chat/chat-initialized.handler.ts:21`; on a transport error the cause holds
  two defects, the raw `AiError` one of them, so `failAsLlmError` maps nothing, the reply's
  handler skips its `LlmError` branch and dies, and a title is redelivered (Hunt of the recut,
  shown) — roadmap
- A `compaction` answer (`BetaStopReason`), billed, dies with no row; `Schema.decodeEffect` in
  place of `decodeUnknownEffect` makes tsc refuse an unknown stop reason (Design, shown) —
  `apps/worker/chat/chat-usage-meter.layer.ts` — roadmap
- An interrupted rebuild of the e2e template leaves `e2e_template` invalid and stops every later
  run until it is dropped by hand — `runtime/__tests__/testing/e2e/e2e.test-setup.ts:43` — roadmap
- The assistant's test moves the `TestClock` in every case, though only the 529's retry waits
  (`test-support.md` › `test-clock-stands-at-zero`, judgement) —
  `application/chat/__tests__/adapters/chat-assistant.llm.test.ts:385` — roadmap
- A lower bound for an interrupted call needs the raw stream's events — `kernel/llm` — roadmap
- `StructuredOutputError.usage` filled upstream, so no telemetry hook is needed — upstream — roadmap
- The list of calls, `GET /usage/calls` — L7 — roadmap
- Cache writes split 5 m / 1 h on the wire — L7 — roadmap
- `naming-symbols.md` › `constant-names` asks a layer read once inline, and the lint (`.misc/lint/biome-effect.grit:33`, a call inside `Effect.provide`) and `TS377033 multipleEffectProvide` refuse each inline form of a test's layer chain; an exception for it in the rule, or the rule's line narrowed — `kernel/data/__e2e__/llm/llm-usage.repository.e2e.ts:12`, `run.repository.e2e.ts:15` — roadmap
- Pre-existing, from the Shape's review: `retryAfterOf`, `toUnfinishedError`, `toLlmError` not verb-first by the list (`kernel/llm/llm-call.ts:14,20,22`); a predicate inline in `filterOrFail` (`chat-assistant.llm.ts:171`); `WorkerLeavesLayer` outside `WorkerApp`, as `ApiLeavesLayer` (`apps/worker/worker.layer.ts:24`, `apps/api/api.layer.ts:38`), two rule lines apart; a failed Run's text keeps an `AiError`'s message alone, not its kind (`llm-call.ts:20`) — roadmap
- A 200 whose body is cut mid-read surfaces as `InvalidOutputError`, which `LlmCall.ask` retries:
  each billed send is resent up to three times and none is reported (Hunt probe: `sends=3
  reports=[]`); the line above covers only the missing row — `kernel/llm/llm-call.ts`,
  `llm.client.ts` (`LlmClient.recordRequests`) — roadmap
- A report that dies while its caller is cut by `Effect.timeout` is lost: the exit is the timeout
  alone, no row, nobody learns; no app caller times a reply out today — `kernel/llm/llm.client.ts` (`LlmClient.recordRequests`) — roadmap
- `LlmRequestUsage.stopReason` carries the wire's `null` into code; `Option` per `schemas.md` ›
  `absence-has-one-spelling` (judgement) — `kernel/llm/llm-request-usage.ts` — roadmap
- The metered client's test: `createMessage` and `timedOut` passed by name (`callbacks.md` ›
  `callback-is-a-lambda`), and the clock moved in all five cases where only the interrupt is about
  time (`test-support.md` › `test-clock-stands-at-zero`) — `kernel/llm/__tests__/llm.client.test.ts:111,128` — roadmap
- The metered client passes the generated `client` and `streamRequest` through unmetered; nothing
  calls them today (`AnthropicLanguageModel.ts:805,814` calls `createMessage` and
  `createMessageStream` only) — `kernel/llm/llm.client.ts:108` — roadmap
- `LlmUsageService.create` returns the `LlmUsage` it wrote, which the worker's `void` report never
  reads; return `void` if it stays unread — `application/usage/services/llm-usage.service.ts:35` — roadmap
- A price's `updated_at` is when `make llm-prices` saw it, not when Anthropic applied it; exact
  reconciliation needs the release notes' date — L3 — roadmap
- `LlmUsageCost.estimate`, a verb outside `naming-symbols.md`'s list and a builder over no field of
  the model (`model-rules.md` › `rules-in-groups-beside-the-model`, judgement) —
  `application/usage/domain/llm-usage-cost.ts:42` — roadmap
- `LlmUsage`'s fields the insert alone writes (`model`, `outcome`, the counts, the cost) without
  `Model.FieldExcept(['update', 'jsonUpdate'])` (`models.md` › `field-written-once`, judgement) —
  `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:27,37` — roadmap
- The service test asserts the literal costs the cost test owns; expect `LlmUsageCost.build(…)`
  (`tests.md` › `rule-once-at-its-lowest-seam`, judgement) —
  `application/usage/__tests__/services/llm-usage.service.test.ts:50,73` — roadmap
- A price read that fails inside the recorder loses an answered reply's row and fails the Run;
  L2's fallback to the code's price covers a failed read, not only a missing row (Design of the
  recut, shown); L2 falls back on `LlmPriceNotFoundError` alone, a failed read still dies —
  `application/usage/services/user-llm-usage-meter.service.ts` — roadmap
- A host can still build an unmetered client from the library's `AnthropicClient.layer`, and bill
  through the meter with no row written; only the worker's manifest, which lacks
  `@effect/ai-anthropic`, stops it today; a Biome ban on `AnthropicClient` outside `kernel/llm`
  would refuse it (Hunt of the recut, shown) — `apps/worker/worker.layer.ts` — roadmap
- A recorder that blocks inside the client's `onExit` (an insert that never returns) holds the
  answered reply and an interrupt, so the worker's stop waits on Postgres (Hunt of the recut,
  shown: the interrupt not back after 2 s); a timeout in `record` would bound it, a choice the
  Intent does not name — `apps/worker/chat/chat-usage-meter.layer.ts` — roadmap
- `functions.md` › `variable-named-after-the-span` would name the worker meter's `record` after its
  span `ChatUsageMeter.billTo`, beside the port's own `billTo`; allow a function under a port
  method's span by another name, or rename (L1.53's `Decision:`) —
  `apps/worker/chat/chat-usage-meter.layer.ts:18` — roadmap
- A daily run of `make llm-prices` on a schedule, for prices changed between deploys — L3 — roadmap
- A deployed stage holds no price until `make llm-prices` runs against it, so each billed request
  logs `usage priced by defaults` (Design of L2's Shape, shown) — L3 — roadmap
- The limits changed at runtime without a deploy: a flag service (AWS AppConfig, LaunchDarkly,
  OpenFeature) or an own admin page, raised by the owner 2026-12-13 — `kernel/config/app-env.ts` — roadmap.
  Research of 2026-12-13: when the owner needs such a change twice, a row in Postgres read through
  a service with a TTL cache (free, runs on floci), else AppConfig (cents a month; Alchemy declares
  it, `repos/alchemy/packages/aws/src/AppConfig/`; its data plane refuses a poll more often than
  60 s, so the cache is ours); LaunchDarkly or OpenFeature not for four numbers (an outside SaaS,
  a key, an SDK held open in Lambda); an own page not before a second operator. This lab keeps the
  door open by reading the four limits through one `UsageLimits` service per ask, its env layer
  the one a later source replaces. The owner chose AWS AppConfig for it, later ("AWS AppConfig
  write it for later"): a hosted configuration profile declared by Alchemy, read through a
  `UsageLimits` layer with a cache of at least the 60 s poll interval, env the fallback.
- Relations per module with Drizzle's `defineRelationsPart`, so chat's read nesting (`newestRun`,
  `replyOf`) leaves the kernel — `kernel/data/relations.ts:16-21`; `repos/drizzle/drizzle-orm/src/relations.ts:1878` — roadmap
- The README image's data box lists "tables, entities, repositories" and its modules line lacks
  `usage`, which needs a layout change — `.misc/readme/build.py:407,412` — roadmap
- The services overrides' messages still say "no use case" though the pattern went with the
  folder; the first use case adds its bans back — `.misc/lint/biome.base.json` — roadmap
- The fallback to the code's price as a unit of its own, not a `catchTag` inside the meter's
  `billTo` (L2's review) — `application/usage/services/user-llm-usage-meter.service.ts` — roadmap
- `method-applies-its-own-rules`' Subject still reads "a service's method" though a base
  `<Model>Service` holds no rule since L2.6 — `.claude/rules/design/domain-rules.md:36` — roadmap
- L2.2's body states facts no command's output showed (`commit-scope.md` ›
  `body-says-what-and-why`); a commit seen is never amended, so it stays — L2.2 — roadmap
- A cell of `$0 / MTok` passes the page's pattern and stores a free model, which no allowance
  would ever stop; refusing a zero price is a rule the Intent does not name (Rules of L3's
  draft) — `application/usage/adapters/llm-price-page.client.ts` — roadmap
- The page's columns are read by position: a page that adds or moves a column stores another
  column's price without an error — `application/usage/adapters/llm-price-page.client.ts` — roadmap
- A model's first row wins: a page listing Haiku's "over 100,000 tokens" row first would store
  its 5× price — `application/usage/adapters/llm-price-page.client.ts` — roadmap
- `LlmPricePageClient.read` has no test of its own (the URL, a non-200 dying) —
  `application/usage/adapters/llm-price-page.client.ts` — roadmap
- Without `.alchemy/app.env` the command fails with the platform's NotFound, not a message that
  says to run `make app-start` — `scripts/llm-price/refresh-llm-price.command.ts` — roadmap
- `make llm-prices` reaches only the tree's stage through `.alchemy/app.env`; a deployed stage
  (`prod`, `pr-<n>`) and CI have no such file. The command takes the stage, as `deploy-app` does
  (`StagePolicy.ensureKind`), and reads that stage's database address and secret from its Alchemy
  state, the way the deploy's `direct` migrations reach Aurora, never from GitHub's environment
  (the owner, 2026-12-15) — `scripts/llm-price/refresh-llm-price.command.ts`,
  `runtime/templates/aurora-database.template.ts:100` — roadmap
- `refresh` kills `update`'s error by `Effect.orDie`, which would also kill any typed error a later
  change adds; `Effect.catchTag('LlmPriceNotFoundError', Effect.die)` in the tail names it
  (`errors-and-logs.md` › `failures-in-one-tail`, judgement; `reply-chat.service.ts:137`) —
  `application/usage/services/refresh-llm-price.service.ts` — roadmap
- `RefreshLlmPriceService.layer` closes `LlmPricePageClient.layer`, where `layers.md` ›
  `layer-provides-its-dependencies` keeps an adapter open and the facade exports no `.client`;
  the rule's Applicability could name a client with no settings (judgement) —
  `application/usage/services/refresh-llm-price.service.ts` — roadmap
- The page client's helpers `read*` are pure parses beside `read`, a fetch (`name-and-body.md`,
  a pun), each used once (`composing.md` › `step-used-once-stays-in-its-flow`, judgement) —
  `application/usage/adapters/llm-price-page.client.ts` — roadmap
- Refresh's test asserts `update`'s `set` and `where`, which `llm-price.service.test.ts` owns
  (`tests.md` › `rule-once-at-its-lowest-seam`, judgement) —
  `application/usage/__tests__/services/refresh-llm-price.service.test.ts` — roadmap
- The client's precedent (`repos/effect/ai-docs/src/50_http-client/10_basics.ts`) retries a
  transient failure (`HttpClient.retryTransient`); the Shape gives no reason for none
  (`core.md` › `shape-copies-its-precedents-mechanisms`, judgement) — L3's Shape — roadmap
- L3.1's body states "which typechecks" with no command and lists its reading order by shortened
  paths (`commit-scope.md`); a commit seen is never amended, so it stays — L3.1 — roadmap
- Dollars to whole nanousd written once: the page client's chain (`fromString`, `multiply`,
  `isInteger`) and L4's allowance codec are two copies, L6's budget would be a third (Design of
  L4's Shape, worth exploring) — `application/usage/adapters/llm-price-page.client.ts:71-74` — roadmap
- The limits read per ask, not once at the api's start, so AppConfig's source changes no reader's
  shape (Design of L4's Shape, speculative) — L4, L6 — roadmap
- L4.1's body: "Read in this order:" lists some files without their path and misses the
  migration's `snapshot.json`; the unit runs "seen red first" name no command; the retry's
  429-before-404 is stated without a test (`commit-scope.md`); a pushed commit is never amended,
  so it stays — L4.1 — roadmap
- Rows are summed by `createdAt` but stamped by `periodStartedAt`: a usage whose period was read
  before `endsAt` and inserted after counts in no period; at L7 one method returns
  `{ period, totals }` for the check and the route (Design, Hunt, claimed) —
  `application/usage/services/user-llm-usage.facade.ts` — L7 — roadmap
- `selectFirst`'s `orderBy` copies `EntityOrder.inCreationOrder`, shaped for relational queries;
  `llmUsages` in `kernel/data/relations.ts` would give `db.query.llmUsages.findFirst` (Rules,
  Design, speculative) — `application/usage/data/llm-usage.repository.ts:58` — roadmap
- The toggle-to-`Option` layer becomes three copies at L5 and L7 (Design) — `apps/api/api.layer.ts` — L5, L7 — roadmap
- `application/CLAUDE.md` says an `adapters/` file never reads a key of its own through `Config`;
  a setting in `services/` now does (`layerFromConfig`), and no line names it (L4.3's
  implementer) — `application/CLAUDE.md:7-12` — roadmap
- The toolkit's replays for L4's rule edits (the use case narrowed, the verb list, the settings
  rules), run once after the `.facade` micro, which edits the same rules (the owner, 2026-12-15) —
  micro after L4 — roadmap
- L4.4's second `Decision:` cites `CONFIG.md:303` for a sentence at
  `repos/effect/packages/effect/CONFIG.md:301`; a pushed commit is never amended — L4.4 — roadmap
- `LlmError` crosses `ReplyChatFacade` and `TitleChatFacade`, against the facade's check on its
  types — `application/chat/services/reply-chat.facade.ts`,
  `application/chat/services/title-chat.facade.ts` — roadmap
- The facade guard judges the path, not the name: a `.facade` file re-exporting a
  `<Model>Service` passes, and so does a service in a file with no suffix; nothing guards "only
  the aggregate service writes Message and Run", as `RunService` and `Transaction` are still
  admitted in ask's override and the title facade's (Hunt, shown) —
  `.misc/lint/biome.base.json:153` — roadmap
- `AggregateChatWhere` duplicates `ReplyChatWhere`, two names for one value, and the facade may
  not take an inner file's type — `application/chat/services/aggregate-chat.service.ts:24` — roadmap
- `composing.md:30-32`'s exception for an aggregate service has no example —
  `.claude/rules/effect/composing.md:30` — roadmap
- The span names `AggregateChatService.start|complete` now appear in a failed Run's stored text
  (`Cause.pretty`); accepted, as text for operators —
  `application/chat/services/aggregate-chat.service.ts` — roadmap
- `ChatPolicy.ensureNoActiveRun` checks a chat read before the transaction, and `retry` opens
  none; L5 moves the check inside, with the user's active Runs (from ddd-structure's Later) —
  `application/core/chat/services/chat/chat-aggregator.service.ts:77` — roadmap
- (L5) `service-roles.md` › `creating-check-in-its-creator` (Subject, Requirement, Purpose): a count of
  an owner's active records is a check the command's `<Model>Messager.layerWithLimits` runs before
  the flow, stated once; `decisions.md:972-975` and `domain-map.md:60-63` link it — roadmap.
- (L5) `service-roles.md` › `one-controller-per-aggregate`: a `Messager`'s command is called by the
  handler after the controller's `getOne`, and another module's check runs in the Messager's
  wrap — roadmap.
- (L5) `layers.md`: Applicabilities for a wrap-only closed layer (no `layer`) and for routes providing
  a wrap's layer (`handler-group-provides-its-services`) — roadmap.
- (L5) `composition.md`'s wrap example names its method's span after the inner one; a wrap traces only
  the step it adds — roadmap.
- (L5) `error-classes.md` › `errors-flat-and-declared`: the inner `ChatMessager` declares the wrap's two
  429s it never raises; an Applicability for a wrap's errors on the shared shape, put to the owner
  in the step's report — roadmap.
- (L5) `naming-verbs.md`: `count`, a read of how many records a `where` selects, a number, beside
  `aggregate` — roadmap.
- (L5) `decisions.md:972-978` (the creating check, the controller); `domain-map.md:56-58`;
  `architecture.md:89,255`; `database.md:257-262` with the overshoot written once
  (`writes-and-sends.md:46-47`, `service-roles.md:69-70` linking it) — roadmap.
- (L5) `glossary.md`: a "Run limit" entry; Active Run (`:111`); "Limit (a user's)" (`:183`) "Not the
  Run limit" — roadmap.
- (L5) The README image says `UserChatController.ask` over `ChatMessager` — `.misc/readme/build.py:456`
  — roadmap.
- (L5) `UserRunLimit.layerFromConfig`'s cases (off, on, on without a value, `0`, `2.5`, `yes`), as
  `user-llm-usage-limit.test.ts` — roadmap.
- (L5) `RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile, an unordered
  `.limit(1)` — roadmap.
- (L5) `db.$count` in place of `select({ count: count() })` — roadmap.
- (L7) The toggle's union has three copies (L4, L5, L7): `user-llm-usage-limit.ts`, `user-run-limit.ts`,
  `llm-usage-global-budget.ts` — roadmap.
- (L5) The exact limit under parallel asks, the service's active Runs and the count's cost: roadmap 39,
  `active-runs-hardening` (Knowledge) — roadmap.
- (L5) `error-classes.md` › `errors-flat-and-declared`: an Applicability for a wrap on its service's
  own tag, which declares its errors on the shared shape (the owner, 2026-12-16: "2. A") — roadmap.
- (L5) `repositories.md` › `one-shape-per-entity` and `row-codec.md` › `rows-through-row-codec`: an
  Applicability for a count, which returns a number (`run.repository.ts`, `count`) — roadmap.
- (L5) `naming-symbols.md` › `method-argument-types-from-the-model`: allow `<Model><Method>Where` for a
  where argument, as `RunCount` would read as the number (`run-store.service.ts`,
  `RunCountWhere`) — roadmap.
- (L5) A Run left active for good takes a place in the user's active-Runs limit: roadmap Later › From
  `queue-events` (the owner, 2026-12-16: "We will solve it, deffer for now") — roadmap.
- (L5) `ChatMessager.layerNoDeps` is exported, so code inside `chat` can build a Messager with no limits;
  outside the module Biome keeps `ChatStore` unexported (Hunt) — roadmap.
- (L5) L5.1's body states two facts with no command (`commit-scope.md` › `body-says-what-and-why`);
  the commit is pushed and never amended — roadmap.
- (L5) `docs/knowledge/decisions.md:238-239` says `ChatMessager.retry` takes `{ id, userId }` and reads
  the chat; since L5.2 it takes the chat the handler read; `roadmap.md:803` cites that read — roadmap.
- (L6) `NanousdFromUsd` has no test of its own: its decode is tested through
  `LlmUsageLimitFromUsd` (`llm-usage-limit.model.test.ts`), its encode (`"0.05"`, `"0.0632"`) only
  on the wire by `usage.handler.test.ts` (`tests.md` › `rule-once-at-its-lowest-seam`, judgement)
  — `application/supporting/usage/domain/llm-usage/llm-usage.util.ts` — roadmap.
- (L8) `LlmModel`/`llmModels` sit in `llm-usage/llm-usage.util.ts:9-12`, but the stored
  `LlmUsage.model` is `Schema.String`; read by the price, the billed request, the meter's decode
  and chat's assistant. Way out: move them into `llm-price/` (Rules review of L8's Shape,
  judgement) — `application/supporting/usage/domain/llm-usage/llm-usage.util.ts:9` — open
- (L8) `modules.md`'s "else for the model whose `.model` file declares what it takes" reads two
  ways (imports or parameters); it needs a neutral example, and the file is at 80 lines (Rules
  review of L8, judgement) — `.claude/rules/design/modules.md:38-39` — open
- (L8) `export * from '#<module>/domain/<model>/<model>.model'` passes the model entry's override;
  only review holds module-entries.md's line (Hunt of L8, shown); the owner decided no new
  architecture guards in Biome — `.misc/lint/biome.base.json:113-123` — open
- (L8) Test support (`#testing/<module>/…`) exported from `domain/` passes Biome: `#*/…` does not
  match `#testing/…`; pre-existing (Hunt of L8, shown) —
  `.misc/lint/biome.base.json:113-123,239-250` — open
