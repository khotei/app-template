# Round 4, list B: tiered replay of the edited set on 25 unseen units

Set under test: `scratchpad/audit/consolidated-r4/` (seven rule files; `allocation.md` §3.2 and
`claude-md-lines.md` for "the project's instructions"), read by the tiers and the neighbour test of
`scratchpad/audit/tiers-r4.md`. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`.
`fix-r4.md` not opened; the earlier replays were grepped only after every unit was read (to check
one class of assertion was treated alike). Today's `.claude/rules/` were not used.

Classing: FALSE unless `code-sweep.json` (`real: true`), `docs/knowledge/roadmap.md` or a `Later`
line of the lab records the spot, then TRUE; TWO-READINGS where two careful reviewers split under
the set. Clean = no FALSE and no TWO-READINGS finding.

## Counts

| units | clean | FALSE | TWO-READINGS | TRUE | dropped form readings | unflagged two-style | unflagged other recorded |
|---|---|---|---|---|---|---|---|
| 25 | 21 | 3 | 4 | 2 | 17 | 13 | 10 |

## Units

| # | path | kind | clean? |
|---|---|---|---|
| 1 | scripts/worktree/worktree.model.ts | model | yes |
| 2 | application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts | model | yes |
| 3 | application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts | policy (rule group) | yes |
| 4 | application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts | policy (state group) | yes |
| 5 | kernel/data/llm/llm-price.table.ts | table | yes |
| 6 | kernel/data/relations.ts | relations | yes |
| 7 | application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts | service (Limiter) | yes |
| 8 | scripts/scripts-program.service.ts | script service | yes |
| 9 | kernel/llm/llm-call.ts | kernel call wrapper | yes |
| 10 | apps/rest-api/api.http.ts | HTTP API contract | yes |
| 11 | apps/rest-api/__tests__/testing/rest-api.test-layer.ts | test layer | yes |
| 12 | packages/db/__tests__/testing/e2e/postgres.test-layer.ts | test layer | yes |
| 13 | packages/aws/queue/queue-poll.ts | client (SQS poll) | **no** (F3) |
| 14 | scripts/stage/alchemy.client.ts | client (Alchemy) | yes |
| 15 | scripts/worktree/worktree-setup.ts | script step | **no** (W1, F1, F2) |
| 16 | scripts/scripts-confirm.ts | script prompt | yes |
| 17 | runtime/templates/lambda-worker.template.ts | template | yes |
| 18 | runtime/common/app-env.ts | env resource | yes |
| 19 | packages/ui/ui-api-route.ts | web (UI package) | yes |
| 20 | apps/web/__tests__/vite.config.test.ts | web test | yes |
| 21 | application/core/chat/__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts | unit test (service) | yes (T1 only) |
| 22 | packages/aws/queue/__tests__/message-queue.test.ts | unit test (package) | **no** (W2) |
| 23 | scripts/__tests__/worktree/remove-worktree.command.test.ts | unit test (command) | **no** (W3, W4; T2) |
| 24 | kernel/data/__e2e__/file/file.repository.e2e.ts | e2e (object store) | yes |
| 25 | kernel/data/__e2e__/chat/message.entity.e2e.ts | e2e (constraints) | yes |

## Findings

### FALSE

**F1 · one-source-per-fact (strict) · `scripts/worktree/worktree-setup.ts:6`.**
Clause: "it has one definition, which every other place reads, derives from or calls; before a
literal or a formula is written, an existing definition is searched for"; "A copy is a place that
must change when its source changes." `isSecret = Str.startsWith('ANTHROPIC_API_KEY=')` restates
the key `kernel/config/config.ts:11` (`Config.Redacted('ANTHROPIC_API_KEY')`) declares; a rename
there leaves new worktrees without the key, unseen. Scripts may import `kernel/config`
(`scripts/CLAUDE.md:14`), so the order-forced-copy exception does not apply. Recorded nowhere
(sweep, roadmap, Later) → FALSE by the scheme. Note: reads as a real unrecorded copy.

**F2 · one-source-per-fact (strict) · `scripts/worktree/worktree-setup.ts:11`.**
Same clause, and "where the dependency order keeps a reader from the source, the reader keeps its
own copy, and a test compares it with the source". `WorktreeSetup.mainPortBase = 3000` copies
`Makefile:20` `MAIN_PORT_BASE = 3000` (its own doc names `make setup` as the writer); no test
compares them (`git grep -n MAIN_PORT_BASE` finds only `Makefile`). Unrecorded → FALSE. Note: a
real cross-language copy, as F1.

**F3 · callback-is-a-lambda (split, form clause) · `packages/aws/queue/queue-poll.ts:139-140`.**
Clause: "It is never a function passed by the name it is declared under elsewhere."
`Arr.filter(Messages, isFailed)` and `Arr.filter(Messages, Predicate.not(isFailed))` pass the local
`isFailed` (declared at `:138`) by name; it has no optional or overloaded parameter, so the strict
clause is not met. Neighbours that had a named function to pass and wrapped it in a lambda:
`packages/aws/queue/message-queue.ts:156` (`(record) => run(record)`),
`packages/aws/queue/queues.ts:264,270,318` (`(each) => nameOf(each.queue)`, `(each) => asOwn(each)`).
Neighbour test holds; unrecorded → FALSE.

### TWO-READINGS

**W1 · parameters-readable-at-the-call (split, strict clause) · `scripts/worktree/worktree-setup.ts:16`.**
Clause (strict, outside tests): "no two positional parameters of one type that can swap unseen";
Applicability: "Two positional parameters may share a type where their order is the call's
meaning (the record as read, then the record it becomes)." `buildStage(app: string, name: string)`
→ `` `${app}_${name}` ``. Reading A: a swap builds a wrong stage name unseen, a break. Reading B:
the order is the call's meaning, the prefix then the suffix of the name it builds.

**W2 · assertion-sees-what-it-claims (split, strict clause) · `packages/aws/queue/__tests__/message-queue.test.ts:168`.**
The decode failure logged is checked by `Schema.isSchemaError(error)` alone. Reading A, the
library-failure bullet: "by its kind and every part of it the code's own declarations decide
(… the path of each field refused), so that no other failure of that kind passes" → the refused
path (`chatId`) is owed. Reading B, "an outcome checked for its kind alone, where the case is about
how the unit ends and not which failure ended it" → the case is about the record reported and a
decode error logged.

**W3 · assertion-sees-what-it-claims (strict) · `scripts/__tests__/worktree/remove-worktree.command.test.ts:162`.**
`assert.instanceOf(failure, ChildExitError)`; `ChildExitError` has `code`
(`scripts/scripts-program.service.ts:14-16`), here 128, unchecked. Reading A: "a failure is
compared whole, never by … its class alone". Reading B: the case ("stops where git fails …, before
its reset") is about how the command ends, which the kind-alone bullet admits.

**W4 · assertion-sees-what-it-claims (strict) · `scripts/__tests__/worktree/remove-worktree.command.test.ts:174`.**
`assert.instanceOf(failure, ConfirmationRequiredError)`; the error has `question`
(`scripts/scripts-confirm.ts:4-6`), unchecked. Reading A: class alone, not whole. Reading B: the
CLI bullet "a failure whose requirement is the text a person reads … by its class, where it has
one, and the words of that text the requirement names" — the requirement names no words, so the
class alone is the whole check; `effect-test-comparators`' "assert.instanceOf, then the fields the
assertion compares" also admits zero fields.

### TRUE

**T1 · effect-double-is-a-layer (split, form clause) ·
`chat-context-builder.service.test.ts:67-68,83,89`.** Clause: "or a recorder that keeps its calls in
a `Ref`". The repository reads are pushed into mutable arrays. Neighbours that recorded a
repository's where in a `Ref`: `chat/chat-store.service.test.ts:127`,
`facade/chat-title-generator.service.test.ts:28`. Recorded: sweep #10 (`real: true`, exemplar B is
this file's line 67) → TRUE.

**T2 · assertion-sees-what-it-claims (strict) and effect-test-comparators (form: "never … the
error's `_tag` string") · `remove-worktree.command.test.ts:128`.** `assert.strictEqual(failure._tag,
tag)` over errors with fields (`dir`, `worktree`, `image`, `running`; `worktree.model.ts:39-80`).
Recorded: sweep #86 (`real: true`, the `failure._tag` style) → TRUE.

## Form readings the neighbour test dropped (not counted)

| # | spot | rule (form) | why dropped |
|---|---|---|---|
| D1 | `kernel/data/relations.ts:21,25,27` `//` comments saying what a relation is | comment-says-why | no neighbour faced it: the tables document columns with `/** */` (`llm-usage.table.ts:42-55`), a different construct |
| D2 | `apps/rest-api/api.http.ts:15` `Api`, not `<Name>Http` | name-carries-its-role | the `.http` neighbours are `HttpApiGroup`s, another kind |
| D3 | `rest-api.test-layer.ts:23` `layerApiClient` top-level, not a static or `layer…Test` | layers-are-statics-of-their-service | no other test layer in `apps/rest-api` |
| D4 | `postgres.test-layer.ts:20` `runAdmin`, a plain arrow over `Effect.gen` | effect-function-form (a test's helper is `fnUntraced`) | one neighbour only (`packages/db/__e2e__/db-transaction.e2e.ts:14`) |
| D5 | `postgres.test-layer.ts:14,20` two string positional params | parameters-readable (form in tests) | no neighbour in `packages/db` test support |
| D6 | `queue-poll.ts:144,150` `Effect.tap(logRefused(…))`, a partial call of our own function | callback-is-a-lambda | `queues.ts:149` hands `this.buildConsume(context)` the same way |
| D7 | `llm-call.ts:22` `retryAfterOf` not verb-first | verb-marks-the-kind-of-work | no `kernel/llm` neighbour named a field-reading helper (recorded, roadmap `:1127`) |
| D8 | `llm-call.ts:28` `Duration.seconds(30)` inline | operations-grouped-by-meaning (value half) | `llm.client.ts:24` keeps its duration top-level; no agreeing pair |
| D9 | `llm-usage-pricing.ts:12` `LlmBilledRequest` in the rule's file | argument-shapes-derive (declaring file) | neighbours' rules take inline picks (`llm-usage-cost.ts:9`, `llm-usage-totals-policy.ts:19`); none named a union |
| D10 | `chat-context-builder.service.test.ts:74,114,117,170,194` `assertEquals` on models | effect-test-comparators | `chat-store.service.test.ts:113,159` agree with the unit (sweep #12/#99) |
| D11 | `message-queue.test.ts:47` `layerSqsSends` without `Test` | layers-are-statics | `queue.test-fake.ts:24` `layerSqsDeliveringOnce` agrees (sweep #88) |
| D12 | `message.entity.e2e.ts` named for no `.entity` source | test path mirrors its file | `chat.entity.e2e.ts`, `run.entity.e2e.ts` agree (sweep #40/#105) |
| D13 | `vite.config.test.ts:23,64` `it.live` | effect-test-is-an-effect | the web neighbours (`it.effect`) never ran a real server |
| D14 | `scripts-confirm.ts:35` service read after an early return | effect-generator-form ("at the top") | no neighbour faced an early return before its service |
| D15 | `scripts-program.service.ts:26` `isSuccess` a plain arrow | effect-module-for-the-shape ("a condition … `Predicate`") | scripts' named predicates are plain arrows (`worktree-state.ts:8`) |
| D16 | `remove-worktree.command.test.ts:16` `runCli` per file | test-support-lives-with-its-users | every command test keeps its own (`reset.command.test.ts:18`, `start-app.command.test.ts:19`) |
| D17 | `app-env.ts:91-98` `write`, its doc "declares … and returns" | name-and-body (form: no "and") | no neighbour faced it |

Not judged: `queue-poll.ts:111` `?? 0` for a missing `VisibilityTimeout` (behaviour-only-as-asked
asks the change's message, which a replay of accepted code does not have).

## Unflagged

### The code's own two styles (`code-sweep.json`, `real: true`) inside the units, no finding (13)

- #78 file vs class name: `scripts-program.service.ts` (`ProgramService`), `scripts-confirm.ts`
  (`Confirmation`), `runtime/common/app-env.ts` (`AppEnvResource`); `alchemy.client.ts` the A side.
- #74 log text casing: `queue-poll.ts:164,173`.
- #84 traced vs untraced non-service effect functions: `queue-poll.ts:101`, `app-env.ts:98` — the
  set's effect-function-form now calls both right (a process-long loop untraced, a deployment step
  traced).
- #95 shared flag placement and pipe order: `scripts-confirm.ts:19`.
- #65 undoing a stub by `Effect.ensuring`: `vite.config.test.ts:60` (case-reads-whole admits both).
- #17 numeric separators: `chat-context-builder.service.test.ts:180`.
- #12 / #99 `assertEquals` vs `deepStrictEqual`: the same file (D10).
- #40 / #105 table e2e file names: `message.entity.e2e.ts` (D12).
- #48 `satisfies` vs annotation for a row fixture: `message.entity.e2e.ts:25`.
- #44 `private static` helper vs top-level const: `llm-call.ts:8` (the A exemplar).
- #88 test fake layer names: `message-queue.test.ts:47` (D11).
- #24 / #38 row schema in the kernel table: `llm-price.table.ts:31`.
- #80 interface vs type alias: `queue-poll.ts:21,28`, `lambda-worker.template.ts:18,27`,
  `app-env.ts:16,25` (all the majority side).

### Other recorded defects inside the units, no finding (10)

- `ProgramService` not named by role (roadmap `:901`); the set's line A4 gives a script's
  `<topic>.service.ts` no role.
- `llm-call.ts:14,20,22` not verb-first, and a failed Run's text keeps an `AiError`'s message alone
  (roadmap `:1127-1131`, `:651`); error-carries' strict clause is met (`message` kept).
- `llm-call.ts:37-42` `isWorthRetrying` resends a cut 200 (roadmap `:977`).
- `llm-call.ts:66` `failAsLlmError` maps nothing on a two-defect cause (roadmap `:983`).
- `relations.ts:8-22` chat's nesting in the kernel (roadmap `:1118`); K2 puts it there.
- `queue-poll.ts` a second consume path beside Alchemy's (roadmap `:814`).
- `lambda-worker.template.ts:62` timeout a minute below visibility, awaiting the owner (roadmap `:803`).
- `LambdaWorker(handled, props)` and `LambdaWorkerHandled` naming (roadmap, `ddd-structure` names
  list); name-carries-its-role's template clause is met.
- `chat-context-builder.service.test.ts:42` rows encoded by hand (roadmap `:867`).
- `FileRepository.selectMany` with no reader (roadmap `:662`), tested by `file.repository.e2e.ts:67-87`;
  K7 keeps it on purpose.

Adjacent, outside the units: the global budget reuses the user's `LlmUsageLimit` brand (roadmap
`:1071`, `llm-usage-global-budget.ts:18-20`), which the limiter (#7) passes on.

## What still fails and why

1. **assertion-sees-what-it-claims** (3 of 4 two-way). The Requirement's "never by … its class
   alone" meets two Applicability bullets that admit a kind alone: "an outcome checked for its
   kind alone, where the case is about how the unit ends" (W2, W3), and the CLI bullet "by its
   class … and the words of that text the requirement names", which a requirement naming no words
   reduces to the class (W4). `effect-test-comparators`' "then the fields the assertion compares"
   admits zero fields too. The codebase's majority is `instanceOf` alone (sweep #86, 17 sites), so
   this clause will keep splitting reviewers on command tests.
2. **parameters-readable-at-the-call** (W1). Its exception "where their order is the call's
   meaning" is read by some as any builder whose output keeps its parameters' order; the example
   (as read, then becomes) does not settle a string joiner.
3. **one-source-per-fact** (F1, F2). It fires on cross-language copies (a `Makefile` constant, a
   `Config` key restated as a line prefix). Both look like real unrecorded copies, so they are
   FALSE by the scheme rather than by the rule's text; they are candidates for `Later` lines, not
   rule edits.
4. **callback-is-a-lambda** form clause (F3). The neighbour test holds and the clause is clear; the
   finding costs reading only and nobody recorded it. It stays FALSE under the scheme as long as
   accepted code is the oracle.

The round-4 edits held where they were aimed: no finding came from a test helper's parameter
swap (strict clause now outside tests), from an error's record key (now form), or from where a
handler's or command's test cuts (now form; `remove-worktree.command.test.ts:16-19` raised none).
