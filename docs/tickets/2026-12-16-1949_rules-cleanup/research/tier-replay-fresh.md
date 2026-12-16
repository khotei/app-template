# Tiered replay of the consolidated set on 25 fresh units

Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `8ca23fe4ea` (`docs/rules-cleanup`),
`git status --porcelain` empty, read-only. Held: the seven consolidated files read whole
(`research/consolidated/{always,principles-structure,principles-roles-naming,effect,typescript,tests,data-and-deploy}.md`),
read by the tiers of `scratchpad/audit/tiers.md`. Where a rule defers to "the project's
instructions", the drafted lines of `consolidated/allocation.md` §3.2 and `claude-md-lines.md`
stand in, as in rounds 1-3. Today's `.claude/rules/`, which the harness injected while I read,
were not used.

How each line was classed (the brief's scheme, the same as rounds 1-3): a finding on accepted code
is **FALSE** unless `research/code-sweep.json` marks the spot `real: true` or
`docs/knowledge/roadmap.md` (or a `Later` line) records it, then **TRUE**; a line two careful
reviewers could read apart under the set is **TWO-READINGS**; a unit is **clean** with no false and
no two-way finding. Strict rule or strict clause: flagged from its text. Form rule or form clause:
a finding only where the unit departs from at least two agreeing neighbours of its kind in its
folder or module, cited.

## Answer

**19 of 25 units clean.** 2 false findings (1 from a strict clause, 1 from a form rule read against
neighbours), 7 two-way readings (all 7 from strict clauses), 5 true (3 strict, 2 form). 14 verified
inconsistencies or recorded defects inside the units drew no finding: 4 by design (the code's own
two styles, which the tiered reading leaves to an alignment) and 10 that no rule speaks of or that a
unit-local reading cannot see. The units differ from rounds 1-3, so 19 is not a one-to-one
comparison with round 3's 15 (seen) and 6 (unseen); my estimate of a flat (untiered) reading of
these same 25 units is about 15 clean (section 7, a reading, not a second run).

What fails now is no longer form: every two-way line sits in a strict clause that prescribes how a
case is built or bans a spelling outright ("never a cast", "never an `if` chain", "a limit at both
edges", "a foreign key's delete action", "the backend made to refuse one write", "a handler's test
doubles the services the handler calls", "a failure compared whole").

## 1. Units excluded: both round-3 lists

`check-code-seen-r3.md` (25, the same as `replay-code.md:29-55`):
`application/core/chat/services/chat/chat-store.service.ts`,
`application/core/chat/services/facade/chat-replier.service.ts`,
`application/core/chat/domain/run/run-policy.ts` (+ `domain/chat/chat-policy.ts`),
`apps/api/chat/chat.handler.ts`, `apps/queues/chat/reply-to-message.handler.ts`,
`application/core/chat/domain/run/run.model.ts`, `application/core/chat/data/chat.repository.ts`,
`apps/api/api.layer.ts`, `kernel/llm/llm.client.ts`, `apps/rest-api/chat/chat-api.model.ts`,
`application/core/chat/__tests__/domain/run/run-policy.test.ts`,
`application/core/chat/__tests__/services/chat/chat-store.service.test.ts`,
`apps/queues/__tests__/chat/reply-to-message.handler.test.ts`,
`application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts`,
`scripts/__tests__/stage/reset.command.test.ts`, `apps/api/__tests__/chat/chat.handler.test.ts`,
`runtime/resources/database.resource.ts`, `scripts/stage/reset.command.ts`,
`application/core/chat/services/chat/chat-aggregator.service.ts`,
`application/core/chat/services/facade/chat-messager/chat-messager.service.ts`,
`application/core/chat/data/run.entity.ts`, `application/core/chat/domain/run/run-move.ts`,
`application/core/chat/services/facade/user-chat-controller.service.ts`,
`application/core/chat/index.ts`, `kernel/data/chat/run.table.ts`.

`check-code-unseen-r3.md` (25):
`application/generic/user/services/facade/user-store.service.ts`,
`application/supporting/usage/services/facade/llm-price-refresher.service.ts`,
`application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts`,
`application/supporting/usage/domain/llm-price/llm-price-policy.ts`,
`application/core/chat/domain/run/run-state.ts`, `apps/api/chat/chat.mapper.ts`,
`apps/rest-api/chat/chat.http.ts`, `application/core/chat/queues/chat.queues.ts` (+ `chat.events.ts`),
`application/core/chat/domain/run-limit/run-limit.model.ts`,
`application/generic/user/domain/user/user.model.ts`,
`application/generic/user/data/user.repository.ts`,
`application/supporting/usage/data/llm-price.repository.ts`,
`application/supporting/usage/data/llm-usage.entity.ts`, `apps/workers/workers.main.ts`,
`application/core/chat/__tests__/testing/chat.test-layer.ts`, `packages/aws/s3/s3.client.ts`,
`kernel/data/chat/chat.table.ts`,
`application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts`,
`application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts`,
`application/generic/user/__e2e__/data/user.repository.e2e.ts`,
`kernel/data/__e2e__/chat/run.entity.e2e.ts`, `apps/api/__tests__/identity/identity.handler.test.ts`,
`runtime/apps/api.app.ts`, `scripts/stage/deploy-app.command.ts`, `apps/web/app/main.ts`.

I also avoided the units of rounds 1 and 2's unseen lists wherever a kind had another unit. Six
slots had none: every store, every API handler, both queue handlers and every repository was used
by some round, so U1, U4, U5, U6, U9 and U11 come from round 1 or 2's unseen lists (allowed by the
brief, marked below). The other 19 no round has used.

## 2. The 25 units (reusable list)

| # | Unit | Kind | Earlier use |
|---|---|---|---|
| U1 | `application/core/chat/services/run/run-store.service.ts` | store | unseen-r2 U1 |
| U2 | `application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts` | role service (Calculator) | none |
| U3 | `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts` | rule group | none |
| U4 | `apps/api/identity/identity.handler.ts` | API handler | unseen-r1 U7 |
| U5 | `apps/api/usage/usage.handler.ts` | API handler | unseen-r1 U6 |
| U6 | `apps/queues/chat/chat-initialized.handler.ts` | queue handler | unseen-r1 U8 |
| U7 | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts` | model (stored) | none |
| U8 | `application/core/chat/domain/assistant-reply/assistant-reply.model.ts` | model (no table) | none |
| U9 | `application/supporting/usage/data/llm-usage.repository.ts` | repository | unseen-r2 U12 |
| U10 | `application/supporting/usage/data/llm-price.entity.ts` | entity | none |
| U11 | `apps/workers/workers.layer.ts` | layer (process) | unseen-r1 U14 |
| U12 | `apps/api/__tests__/testing/api.test-layer.ts` | layer (test) | none |
| U13 | `kernel/data/database.client.ts` | client | none |
| U14 | `packages/schema/schema-row-codec.ts` | codec | none |
| U15 | `application/supporting/usage/__tests__/domain/llm-usage/llm-usage-cost.test.ts` | test: pure rule | none |
| U16 | `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.test.ts` | test: service over doubles | none |
| U17 | `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts` | test: table constraints on a real database | none |
| U18 | `packages/db/__e2e__/db-transaction.e2e.ts` | test: a package's transaction on a real database | none |
| U19 | `scripts/__tests__/stage/start-app.command.test.ts` | test: CLI command | none |
| U20 | `apps/e2e/api/chat.e2e.ts` | test: journey, races and atomicity through the api | none |
| U21 | `runtime/app.stack.ts` | stack file | none |
| U22 | `scripts/stage/start-app.command.ts` | script: CLI command | none |
| U23 | `scripts/stage/stage.service.ts` | script: service | none |
| U24 | `apps/web/server/main.ts` | web: server entry | none |
| U25 | `apps/web/shared/api.client.ts` | web: api client | none |

## 3. Counts

| | strict (or strict clause) | form (against neighbours) | total |
|---|---|---|---|
| FALSE | 1 | 1 | **2** |
| TWO-READINGS | 7 | 0 | **7** |
| TRUE | 3 | 2 | **5** |

Clean 19 of 25. Missed 14 (4 by design, 10 no rule or not visible from the unit).

| # | TRUE (not counted) | Counted | Clean |
|---|---|---|---|
| U1 | — | — | yes |
| U2 | — | — | yes |
| U3 | T3 `:24` | — | yes |
| U4 | — | — | yes |
| U5 | — | — | yes |
| U6 | T1 `:24` | — | yes |
| U7 | T2 `:25-46` | — | yes |
| U8 | — | — | yes |
| U9 | — | — | yes |
| U10 | — | — | yes |
| U11 | — | — | yes |
| U12 | — | — | yes |
| U13 | — | — | yes |
| U14 | T4 `:89` | W1 `:81` | **no** |
| U15 | — | — | yes |
| U16 | — | — | yes |
| U17 | — | W3 `:66-67,75-76`, W4 (FK `llm-usage.table.ts:38-41`), W5 `:40-61` | **no** |
| U18 | — | W6 `:37-69` | **no** |
| U19 | — | F1 `:35`, W7 `:19-27` | **no** |
| U20 | — | — | yes |
| U21 | T5 `:134` | F2 `:66` | **no** |
| U22 | — | — | yes |
| U23 | — | W2 `:90` | **no** |
| U24 | — | — | yes |
| U25 | — | — | yes |

## 4. The findings

### TRUE (5)

- **T1 · strict · `principles-structure › port-speaks-the-domain`** ·
  `apps/queues/chat/chat-initialized.handler.ts:24`. The handler settles `LlmError`, the kernel
  client's error, by its tag: a caller "that could see past" the generator sees the client's
  error. Recorded: `docs/knowledge/roadmap.md:1102-1104` (`LlmError` crosses `ChatTitleGenerator`).
- **T2 · strict · `data-and-deploy › effect-model-variants` (+ `stored-record-declared-once`)** ·
  `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46`. `outcome`, `model`, the
  four counts, `costNanousd` and `costEstimated` are written by the insert alone (usage appends each
  row) but lack `Model.FieldExcept(['update', 'jsonUpdate'])`, "whether or not anything updates it
  today"; `userId`, `purpose`, `periodStartedAt` (`:23,24,47`) carry it. Recorded:
  `roadmap.md:1123-1125`.
- **T3 · form · `principles-roles-naming › verb-marks-the-kind-of-work`** ·
  `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24`. `estimate` names a pure
  derivation of a domain value; the module's rule groups agree on `build…` for that kind:
  `llm-usage-cost.ts:8` (`build`), `llm-usage-pricing.ts:37` (`build`),
  `user-llm-usage-state.ts:17` (`build`), `llm-usage-period-state.ts:10,17` (`buildOpenFrom`,
  `buildCurrent`), `llm-usage-global-budget-term-state.ts:8` (`buildCurrent`). Recorded:
  `roadmap.md:1120-1122`.
- **T4 · form · `principles-roles-naming › one-concept-one-form`** ·
  `packages/schema/schema-row-codec.ts:89`. The group is `RowCodec` in `schema-row-codec.ts`; its two
  neighbours in the package name the class for the file: `SchemaCodec` (`schema-codec.ts:4`),
  `SchemaId` (`schema-id.ts:3`). Verified: sweep #43 (`real: true`). No rule's text names a group's
  name against its file (`name-carries-its-role` puts groups outside it), so only the neighbour test
  raises this one.
- **T5 · strict clause · `effect › absence-spelled-by-its-kind` ("never … a cast")** ·
  `runtime/app.stack.ts:134`. `api.functionUrl.as<string>()` asserts a `string | undefined` present.
  Recorded: `roadmap.md:459` (Workarounds: "the cast goes"). Caveat: the code marks it
  `WORKAROUND(no issue)` (`:132-133`) and the owner cannot remove it until Alchemy's type follows its
  props; a reviewer asking for its removal now would be refused. It counts TRUE only because the
  workaround table records the cast as something that goes.

### FALSE (2)

- **F1 · strict clause · `principles-structure › parameters-readable-at-the-call`** ·
  `scripts/__tests__/stage/start-app.command.test.ts:35`. `buildRun(command, mode: string,
  stage: string)`: three positional parameters, two of one type that swap with no compile error.
  The clause has no test exception (the rule loads on tests). Why false: the helper builds the
  expected argv; a swapped `mode` and `stage` turns the case red, so the "wrong data, unseen" the
  tier names (tiers.md row 48) cannot happen here. Not in the sweep or the roadmap.
- **F2 · form · `effect › callback-is-a-lambda`** · `runtime/app.stack.ts:66`.
  `url.pipe(Output.map(Redacted.value))` passes a function by its name; every other `Output.map` in
  `runtime/` takes a lambda (`runtime/common/app-env.ts:120`,
  `runtime/templates/aurora-database.template.ts:108,140,158`), so the neighbour test lets the
  finding stand. Why false: `Redacted.value` is `<T>(self: Redacted<T>) => T`
  (`repos/effect/packages/effect/src/Redacted.ts:251`, effect 4.2.1 pinned), so the strict clause
  (optional or overloaded parameters) does not apply; and the four neighbours each compute
  something inline: none faced the choice between a named function and a lambda, so they "agree"
  on nothing this line decides. Not in the sweep or the roadmap.

### TWO-READINGS (7, all strict clauses)

- **W1 · `effect › absence-spelled-by-its-kind` ("never … a cast")** ·
  `packages/schema/schema-row-codec.ts:81`. `Struct.pick(value, kept) as Types.Simplify<Partial<A> &
  Pick<A, …>>`. Reading A: an object built without keys and typed by a cast, which the clause bans.
  Reading B: the clause bans a cast that stands for absence; this one restores the key list a
  generic variant loses (the doc at `:69-72` says so), and `UndefinedOr.map` cannot build a pick
  over a computed key list.
- **W2 · `principles-structure › variation-by-a-closed-key-is-a-total-table`** ·
  `scripts/stage/stage.service.ts:90`. `if (mode === 'stack') yield* removeAppEnv` branches on a
  member of the closed `AppMode`. Reading A: "never in a choice the code makes between two calls or a
  chain of `if`s on the key"; a new mode falls to the default silently. Reading B: one extra step
  for one member is no variation of behaviour by the key, and "a chain" means several `if`s; the
  mode's variation lives in `StageCommand.buildStart(stage, mode)` as data
  (`scripts/stage/stage-command.ts:36-37`).
- **W3 · `tests › assertion-sees-what-it-claims` ("a failure compared whole")** ·
  `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:66-67,75-76`. A refusal asserted by
  `error.reason._tag` and the constraint's name in `String(error.reason.cause)`. Reading A: not
  whole, a tag and a message part. Reading B: the Applicability's "a defect's text naming what an
  operator needs: by its class … and the words of that text the requirement names, the part the
  code itself writes" covers it (the reason's kind is its class; the constraint's name is written by
  the table). Round 3 unseen counted the same form false (its F18; 26 lines repo-wide).
- **W4 · `tests › backend-behaviour-proven-on-the-backend` ("a foreign key's delete action")** ·
  `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts` (whole file) against
  `kernel/data/llm/llm-usage.table.ts:38-41`, `userId … .references(() => users.id)` with "No action
  on delete: a usage dropped with its user would give the limit back". Reading A: the no-action
  delete is the constraint `invariant-held-by-the-database` names for a summed child ("so the
  parent's delete is rejected"), and the derived line "Each constraint the schema adds has its case
  on the database" asks a case deleting a user that holds usages; there is none (`git grep` finds no
  test that deletes a user). Reading B: "a delete action" is an `ON DELETE` clause the schema adds;
  the foreign key has its case (`:71-78`, the insert refused).
- **W5 · `tests › test-checks-a-requirement` ("a limit: the last value accepted and the first
  refused")** · `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:40-61`. Each `>= 0` check is shown
  refusing `-1`; no case writes `0`, so a check turned into `> 0` stays green. Reading A: the edge
  clause binds every requirement, the backend's included. Reading B: the Applicability says "where
  and how that is proven is not covered here" for what a backend decides, which hands constraint
  cases to `backend-behaviour-proven-on-the-backend` ("has its case", one). Neighbours test refusals
  only, except `kernel/data/__e2e__/chat/chat.entity.e2e.ts:23` ("accepts a trimmed title").
- **W6 · `tests › backend-behaviour-proven-on-the-backend` ("atomicity: the backend made to refuse
  one write")** · `packages/db/__e2e__/db-transaction.e2e.ts:37-69`. The two rollback cases fail the
  effect (`Effect.fail('refused')`); the backend refuses nothing. Reading A: the bullet prescribes
  the backend's refusal. Reading B: the unit under test is the transaction primitive, whose rollback
  on any failure is the backend's, and the bullet describes a flow's atomicity case.
- **W7 · `tests › unit-test-doubles-only-its-boundaries` ("A handler's test doubles the services
  the handler calls")** · `scripts/__tests__/stage/start-app.command.test.ts:19-27`. The test runs
  `StageService.layer` real over a spawner and a file system of its own. Reading A: a CLI command is
  a handler (`transport-stays-in-the-handler` lists "a CLI command" as a transport), so its test
  doubles `StageService`; and `AlchemyClient`, `ProgramService` hold the spawner, so they would be
  the cut. Reading B: the same rule's Applicability makes a subcommand its process's composition
  root, and its test runs the assembled program over the platform's doubles. Round 3 passed the same
  form (`reset.command.test.ts`, seen-r3 #15, clean).

## 5. Form readings dropped or not raised, with the sweep's verdict

| # | Unit and line | Form rule (or form clause) | Neighbours | Result | In the sweep as verified? |
|---|---|---|---|---|---|
| D1 | U10 `llm-price.entity.ts:12-14` (`SetRequired` read where) | `one-concept-one-form`; `repository-question-is-a-where` form | module: `llm-usage.entity.ts:16-19` `SetRequired` (agrees, one); other module: `run.entity.ts:12` `Keyed` | dropped, neighbours differ | **yes, #39** |
| D2 | U16 `:54` `const calculator` | `one-concept-one-form` | usage tests: `service` (llm-price-store, llm-usage-store, llm-price-refresher tests) against nouns (`meter`, `periods`, `budgets`) | dropped, neighbours differ | **yes, #22 and #108** |
| D3 | U19 `:23-27` `runIn` helper | `test-support-lives-with-its-users`, `case-reads-whole` | `deploy-app.command.test.ts` (`runIn`) against `reset.command.test.ts:30`, `test-e2e.command.test.ts` (inline) | dropped, neighbours differ | **yes, #87** |
| D4 | U5 `:11` `calculator`; U6 `:13` `titles` | `one-concept-one-form` | each agrees with its own folder (api: `authenticator`, `messager`; queues: `replies`); `chat.handler.ts:13-14` holds both | no departure inside a folder; the split runs across folders | **yes, #58** |
| D5 | U21 `:147-152` `satisfies Record<AppShape, unknown>` | total table, form ("rows typed in full") | same file: `() => Layer.Any` `:21`, `Config.Config<AppShape>` `:33`, `(database) => unknown` `:70` | dropped, neighbours differ | no |
| D6 | U21 `:41-47`, `:130` `Effect.all(… .map(…))` | `effect-module-for-the-shape` form (`Effect.forEach`) | no file in `runtime/` uses `Effect.forEach` | dropped, no neighbour shows the rule's form | no |
| D7 | U11 `:62-66` `pollProcess`, an arrow over `Effect.gen` | `effect-function-form` | no function of the kind in `apps/workers` | dropped, no neighbour (round 1 counted it false, its F-14) | no |
| D8 | U25 `:17-20` `ApiClient.layer` closes `FetchHttpClient.layer` | `unit-closes-over-its-own-dependencies` form clause | no other client in `apps/web` | dropped, no neighbour | no |
| D9 | U14 `:40-44` `&&` between predicates; `:48` `Object.keys(…).filter`; `:74` a spread joining two arrays | `effect-module-for-the-shape` form | `packages/schema` has one (`:76-80`, `Struct.keys` + `Arr.filter`) | dropped, fewer than two | no |
| D10 | U11 `:29-33` a `//` body comment describing the assistant | `comment-says-why` | no other layer file in `apps/workers` | dropped, no neighbour | no (#83 is the delimiter, another question) |
| D11 | U20 `:147` `deepInclude(refused, { _tag: 'ChatNotFoundError', id })` | `effect-test-comparators` form ("never … the `_tag` string") | no failure compared in `apps/e2e/api` | dropped, no neighbour; the strict clause passes (`ChatNotFoundError` has `id` alone, `chat.model.ts:31-39`) | no (#56 concerns the api's handler tests) |
| D12 | U17 `:66,75` `reason._tag` | `effect-test-comparators` form | the chat tables' e2e agree with the unit (`run.entity.e2e.ts:114-115` and on) | no departure | no |
| D13 | U6 `:27-31` annotations as a literal of named fields | `effect-module-for-the-shape` form (`Struct.pick`) | `reply-to-message.handler.ts:35-40` the same literal | no departure | no |
| D14 | U1 `:63` `new RunNotFoundError({ where })` | `error-carries-what-its-readers-read` form (fields) | `chat-store.service.ts:63`, `message-store.service.ts:48` agree on `{ id: where.id }` | not raised: those read by one key, `RunStore` by two, and `not-found-is-a-value-below-its-reader` asks "the same failure whichever record key the read takes" | no |

Of the 14, four (D1-D4) are verified inconsistencies: the code's own two styles, which the tiered
reading leaves to an alignment, not to review. D14 shows the neighbour test's gap: read
mechanically, "same kind" raises it; it holds only where the neighbours faced the same choice (F2 is
the same gap, where the finding did stand).

## 6. Missed: verified inconsistencies or recorded defects inside the units with no finding (14)

**By design (4):** D1 (#39), D2 (#22/#108), D3 (#87), D4 (#58), above.

**No rule speaks, or the unit alone cannot show it (10):**

| # | Spot | Record | Why no finding |
|---|---|---|---|
| M1 | U2 `user-llm-usage-calculator.service.ts:28-32` | `roadmap.md:1061-1064`: rows summed by `createdAt` but stamped by `periodStartedAt`, so a usage can count in no period | a logic defect no rule names |
| M2 | U2 `:26` `Effect.annotateCurrentSpan({ userId })` | sweep #31 (`real: true`): 2 user-keyed methods annotate, the others do not | no rule on span attributes |
| M3 | U6 `chat-initialized.handler.ts:11-25` | `roadmap.md:978-983`: a usage insert that dies after the title redelivers the event, up to 3 billed requests | `delivery-is-safe-to-repeat` (strict) speaks, but the billed call sits in `ChatTitleGenerator`, outside the unit |
| M4 | U7 `llm-usage.model.ts:25-34` | `roadmap.md:965-969`: `compaction`, a billed stop reason, is not in `outcome`, so the meter dies with no row | no rule asks a closed set to follow a provider's |
| M5 | U11 `workers.layer.ts:22,29` | `roadmap.md:914-915`: "the workers' handlers" live in `apps/queues/` | `comment-says-why` covers a stale comment, but seeing it takes the history |
| M6 | U11 `workers.layer.ts:29-39` | sweep #83 (`real: true`): `//` runs in a body against `/* */` blocks | no rule names the delimiter |
| M7 | U21 `app.stack.ts:132-133` | sweep #83 | the same |
| M8 | U22 `start-app.command.ts:15-19` | sweep #95 (`real: true`): `withDescription` before `withDefault`, 1 against 2 | no rule on a flag's pipe order |
| M9 | U25 `api.client.ts:13` | sweep #72 (`real: true`): a doc as a verb phrase, 2 against 17 | no rule on a doc's grammar |
| M10 | U20 `chat.e2e.ts:262-280` | `roadmap.md:873-874`: the retry race pins today's 500 as a refusal | `assertion-sees-what-it-claims`' "an outcome checked for its kind alone" lets it pass |

**Not counted as missed** (the unit sits on the side the rule's text or the clear majority takes,
so an alignment edits other files): #26/#41 and #27/#42 (U9 `findFirst`, inferred parameters),
#44 (U14 unexported helpers), #78 (U23 `StageService`), #86 (U19 `const error`), #46 (U18
`deepStrictEqual`), #48 (U17 annotated fixture, its folder's form), #18/#19/#97, #20/#96, #23, #99,
#33/#109 (U16 per-file builder named for its class, `Ref` recorder, `deepStrictEqual`, the shared
fixture), #40/#105 (U17 named for its source), #68/#82 (U24's workaround says when it goes),
#64/#106 (the flat placement is the test file's, not U25's). The workaround-table entries for U21
`:81-83,123-125`, U24 `:32-33`, U13 `:42-44`, U11 `:35-39` are labelled as the set asks. Roadmap
`:1155` (`RunCountWhere`) is a defect of today's rule text, which the set already fixes;
`:1001` (an unmetered client a host could build) lives outside U11.

## 7. What the run says about the tiers

- **False findings by tier:** 1 strict (F1), 1 form (F2). The strict one is a scope fault: the
  clause's harm does not exist in a test's expected-value helper. The form one is a fault of the
  neighbour test, not of the rule: the four neighbours never faced the choice the line makes.
- **Two-way readings by tier:** 7 strict, 0 form. Each sits in a clause that prescribes the form of
  a case or bans a spelling without an Applicability for the case met: "never a cast" (W1),
  "never … a chain of `if`s" (W2), "a failure compared whole" (W3), "a foreign key's delete
  action" (W4), "a limit at both edges" against the backend clause (W5), "the backend made to refuse
  one write" (W6), "a handler's test doubles the services the handler calls" (W7).
- **Mis-tiered on this evidence:**
  - `unit-test-doubles-only-its-boundaries` (strict whole, tiers.md row 99, B's tier held): its
    clause "a handler's test doubles the services the handler calls" guards where a handler's test
    cuts, which is reading and test isolation (`rule-tested-once-at-its-lowest-unit`'s matter, a form
    rule); the strict harm the tier names, an own inner unit doubled and drifting, is not at stake in
    W7, where more runs real. On this evidence the rule is split: strict, never double an own inner
    unit or another module's inner unit; form, where a handler's or a command's test cuts.
  - `parameters-readable-at-the-call`'s strict clause should not bind test code, or binds it as form:
    the tier's cost, wrong data unseen, needs code whose output nobody compares (F1).
  - The other strict clauses look rightly strict (an off-by-one ships green, a dropped constraint or
    rollback goes unseen, a value passed present when absent, a new key falls to a default), but
    their texts read two ways; they need an Applicability each, not a new tier.
- **The neighbour test works where the code is consistent and the text is silent:** it raised T3
  and T4 (T4 no rule's text names) and dropped D1-D4, the code's own two styles, which the brief
  leaves to an alignment. It misfires where "same kind" is not "same choice" (F2 stood, D14 would
  stand if read mechanically).
- **A flat reading of these units, my estimate (not a run):** with no tiers the same text would
  also raise D5-D13 (the `Effect.forEach`, `Struct.pick`, `_tag`, open-platform-service, comment
  and arrow-over-`Effect.gen` forms). Those are false on four units the tiered reading leaves clean:
  U6 (D13; round 3 counted the same literal at `reply-to-message.handler.ts:35-40` false, its F-1),
  U11 (D7; round 1's F-14), U20 (D11), U25 (D8). So about 15 of 25 clean flat, against 19 tiered,
  with D1-D4 raised as true and T4 likely missed.

## Evidence

- `git -C /Users/v/lab/app-template rev-parse --short HEAD` → `8ca23fe4ea`; `git status --porcelain`
  → empty.
- Units read whole with `cat -n` (all 25), and the neighbours cited above.
- Sweep: a `python3 -I` dump of `code-sweep.json`'s 111 `inconsistencies` beside their `verified`
  twins (71 `real: true`), indexed from 0 as rounds 1-3 cite them, grepped by each unit's path.
- Roadmap: `grep -n` of each unit's path and of the cited items in `docs/knowledge/roadmap.md`;
  `git grep` of the unit paths in `docs/tickets/*/lab.md` (the spend-limits `Later` lines at
  `:305-310` repeat the roadmap's T2 and T3).
- `grep -n "static readonly [a-zA-Z]* =" application/supporting/usage/domain/*/*.ts` (T3's
  neighbours); `grep -n "^export" packages/schema/*.ts` (T4's); `git grep -n "Output.map(" --
  'runtime/**/*.ts'` and `Redacted.ts:251` (F2); `git grep -n "Effect.all(\|Effect.forEach(" --
  'runtime/**/*.ts'` (D6); `git grep -n "Arr.sort(\|Order\.String"` (3 sites pass `Order.String` by
  name: no finding at U20 `:126,285`); `grep -n "NotFoundError(" …/services/*/*.service.ts` (D14).
- `kernel/data/llm/llm-usage.table.ts:38-41,59-74` (W4, W5); `kernel/data/relations.ts:40-42`
  (`SelectOptionsOf` requires `orderBy`, so U9's single-row read states its order);
  `application/core/chat/domain/run/run.model.ts:41-55,89` (`RunNotFoundError`'s keyed union, the
  `queued` default on the schema).

## Unverified

- No second reviewer ran: each class is my reading. W5, W6 and T5 are the ones a second reader is
  likeliest to class otherwise (W5 and W6 as false from a strict rule, T5 as two-way).
- The flat-reading estimate (section 7) is a reading of the same text without tiers, not a run.
- Whether a "same kind" neighbour means "the same choice" is the test's own open point; I applied it
  literally for F2 and by situation for D14, and say so at each.
- A scratch dump of the sweep sits outside `scratchpad/audit/`, at
  `scratchpad/tierfresh/sweep.txt`; nothing was written in the tree.
