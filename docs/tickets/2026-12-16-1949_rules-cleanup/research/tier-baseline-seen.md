# Baseline: today's rules against the 25 seen units

Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `8ca23fe4ea`, read-only. Units: the 25 of
`research/check-code-seen-r3.md` (#3 is `run-policy.ts` + `chat-policy.ts`). For each unit:
`make -C /Users/v/lab/app-template review-rules PATHS="<path>"`, then the rule files it printed,
read whole from `.claude/rules/` (nothing under `docs/knowledge`, not the consolidated set). Each
unit read whole.

## Answer

Today's rules, read as strictly as their text, leave **7 of 25 units clean** (#7, #8, #10, #17,
#21, #23, #24). They raise **62 findings**: **23 true**, **26 false**, **13 two-way**. **9**
recorded or verified defects inside the units drew no finding. For comparison, the consolidated
set's three rounds gave 3, 13 and 15 clean units on the same 25.

The false findings come from a few rule lines that state a form, each read against every site of
that form:

- `generator-stays-flat` ("a body of at most three statements stays unbroken"): 6 units;
- `test-support` › `test-code-at-the-bar-of-app-code` (a helper only "when several tests of the
  module, not of one file" need it): 4 helpers in 3 units;
- `test-writing` › `test-file-reads-top-down` ("when (one call)", a blank line before then,
  the `<flow>`): 4 units;
- `utility-types-from-types` (`Types.Simplify` around every built type): 2 units;
- `closed-set-is-literals`: 2 units.

Five false findings in `chat-messager.service.ts` repeat lines that the roadmap already records as
rule gaps, where the owner kept the code. The two-way findings are mostly two rule lines that
pull apart, each line clear on its own.

## How the review was held

- **Rules:** only the files `review-rules` printed: 24 to 40 per unit, 34.3 files and 1,969
  lines per unit on average (script over its output). `workflow/commits.md` and
  `commit-scope.md` are printed for every source unit, but they bind commit messages, so they
  are `none` on code.
- **Strictness:** a line's text is applied as it reads. An Applicability excuses a case only
  when it names that case. `make check` findings are skipped, as `reviewer.md:61` asks.
- **Classes:**
  - **T (true):** the spot is `real: true` in `code-sweep.json` (cited 0-based, as rounds 1 to 3
    cite it), or a roadmap line records it as a defect of the code.
  - **F (false):** any other finding on accepted code. This includes a spot where the roadmap
    records the *rule* as the thing to change and the code as kept.
  - **W (two readings):** two careful reviewers holding these rules would rule differently, most
    often because two lines pull apart.
  - A unit is **clean** when it has no F and no W finding.
- **Missed:** a sweep-verified inconsistency, or a roadmap-recorded defect of form or structure,
  inside a unit that drew no finding. About 11 recorded *behaviour* defects in these units are
  left out of the count, as no Rules pass is asked to find them (listed in section 4).

## 1. Per unit

| # | Unit | T | F | W | Clean |
|---|---|---|---|---|---|
| 1 | `application/core/chat/services/chat/chat-store.service.ts` | 0 | 2 | 1 | no |
| 2 | `.../services/facade/chat-replier.service.ts` | 2 | 1 | 1 | no |
| 3 | `.../domain/run/run-policy.ts` + `domain/chat/chat-policy.ts` | 0 | 1 | 0 | no |
| 4 | `apps/api/chat/chat.handler.ts` | 0 | 0 | 1 | no |
| 5 | `apps/queues/chat/reply-to-message.handler.ts` | 0 | 0 | 1 | no |
| 6 | `.../domain/run/run.model.ts` | 1 | 1 | 0 | no |
| 7 | `.../data/chat.repository.ts` | 0 | 0 | 0 | **yes** |
| 8 | `apps/api/api.layer.ts` | 1 | 0 | 0 | **yes** |
| 9 | `kernel/llm/llm.client.ts` | 2 | 1 | 1 | no |
| 10 | `apps/rest-api/chat/chat-api.model.ts` | 0 | 0 | 0 | **yes** |
| 11 | `.../__tests__/domain/run/run-policy.test.ts` | 1 | 2 | 0 | no |
| 12 | `.../__tests__/services/chat/chat-store.service.test.ts` | 5 | 2 | 1 | no |
| 13 | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` | 3 | 1 | 2 | no |
| 14 | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts` | 1 | 1 | 1 | no |
| 15 | `scripts/__tests__/stage/reset.command.test.ts` | 1 | 1 | 1 | no |
| 16 | `apps/api/__tests__/chat/chat.handler.test.ts` | 3 | 4 | 1 | no |
| 17 | `runtime/resources/database.resource.ts` | 0 | 0 | 0 | **yes** |
| 18 | `scripts/stage/reset.command.ts` | 0 | 1 | 1 | no |
| 19 | `.../services/chat/chat-aggregator.service.ts` | 2 | 2 | 1 | no |
| 20 | `.../services/facade/chat-messager/chat-messager.service.ts` | 1 | 5 | 0 | no |
| 21 | `.../data/run.entity.ts` | 0 | 0 | 0 | **yes** |
| 22 | `.../domain/run/run-move.ts` | 0 | 0 | 1 | no |
| 23 | `.../services/facade/user-chat-controller.service.ts` | 0 | 0 | 0 | **yes** |
| 24 | `application/core/chat/index.ts` | 0 | 0 | 0 | **yes** |
| 25 | `kernel/data/chat/run.table.ts` | 0 | 1 | 0 | no |
| | **Total** | **23** | **26** | **13** | **7** |

## 2. Every finding

`…/` stands for `application/core/chat/`. Each line gives the rule (file › block), `path:line`,
then the class and why.

**#1 chat-store.service.ts**
- F · `effect/style.md` › `generator-stays-flat` · `…/services/chat/chat-store.service.ts:46-51,79-86,71-76`
  - `create` (3 statements) and `remove` (2) are broken by a blank line, which the text forbids
    for bodies of at most three statements.
  - In `update`, the write and the result share one paragraph.
- F · `effect/core.md` › `utility-types-from-types` · `:34,:68`
  - `Partial<Pick<Chat, 'title' | 'context'>>` is not wrapped in `Types.Simplify`, though the
    same file wraps its inline types at `:27,:39`.
- W · `design/naming-symbols.md` › `method-argument-types-from-the-model` · `:34,:68`
  - Changed fields should be "a variant", or else a type of its own `<Model><Method>`; the
    parameter is an inline `Partial<Pick<…>>`.
  - Whether an anonymous inline type counts as "a type of its own" is open.

**#2 chat-replier.service.ts**
- T · `design/naming-symbols.md` › `method-argument-types-from-the-model` · `…/services/facade/chat-replier.service.ts:18`
  - `ReplyChatWhere` is not the service's `<Model>Where`; roadmap `:894-897`, `:1105-1107`.
- T · `design/layering.md` › `port-speaks-the-domain`, and the `.service` row of `design/naming.md` · `:21,:36`
  - `LlmError`, a client's error, crosses the facade's type; roadmap `:1102-1104`.
- W · `drizzle/where.md` › `where-encoded-once` · `:53`
  - `Struct.pick(started, ['chatId','userId'])` is the where. The text says "a literal of its
    type's fields, never a record whole".
  - A pick is neither a literal nor a whole record, so a reader could rule either way.
- F · `effect/style.md` › `generator-stays-flat` · `:75-81`
  - A two-statement body is broken by a blank line.

**#3 run-policy.ts + chat-policy.ts**
- F · `effect/failures.md` › `failure-and-option-cross-once` · `…/domain/run/run-policy.ts:25-29`
  - "An absent value that fails is `Effect.fromOption(…)`"; the code uses `Option.filter`, then
    `isNone`, then `return yield* new RunNotRetryableError()`.
  - The early return on `isNone` is what `option-read-by-its-combinators` allows.

**#4 chat.handler.ts**
- W · `design/service-roles.md` › `one-controller-per-aggregate` against `design/handlers.md` › `handler-calls-one-thing` · `apps/api/chat/chat.handler.ts:56-65`
  - One line says every act of the actor passes through the controller, so `ask` and `retry`
    would be forwarded by `UserChatController`.
  - The other line allows `getOne` and then one call; the handler calls `messager.ask` itself.
  - Roadmap `:1139-1140` records the rule as needing a restatement.

**#5 reply-to-message.handler.ts**
- W · `effect/errors-and-logs.md` › `one-purpose-per-combinator` · `apps/queues/chat/reply-to-message.handler.ts:31-34`
  - "Log in `Effect.tapCauseIf` / `Effect.tapError`"; the interrupt is logged in
    `Effect.onErrorIf`.
  - Read as a closed list, the line asks for a change. Probe P4 shows `tapCauseIf` never sees
    an interrupt, so that change loses the log.

**#6 run.model.ts**
- T · `effect/error-classes.md` › `error-an-operator-reads-has-a-message` · `…/domain/run/run.model.ts:65-75`
  - `RunActiveError` and `RunNotRetryableError` have no `message` getter; sweep #2.
- F · `effect/schemas.md` › `closed-set-is-literals` · `:111-114`
  - `activeRunStatuses` is a plain array, not `RunStatus.pick([...])`. Nothing records it.
  - Probe P3 notes that `run-state.ts` uses `.pick`, so the file departs from a neighbour.

**#8 api.layer.ts**
- T · `design/naming-groups.md` › `exported-function-is-a-static-of-its-group` ("an app's layers are statics of `<App>App`") · `apps/api/api.layer.ts:49`
  - `ApiLeavesLayer` sits outside `ApiApp`; roadmap `:1129`.
  - No finding on `:29,:38`: `layers.md` › `handler-group-provides-its-services` names
    `<App>RoutesLayer` and `<App>ServicesLayer` as constants.

**#9 llm.client.ts**
- T · `design/naming-groups.md` › Applicability "a helper one flow uses stays unexported beside it" · `kernel/llm/llm.client.ts:63,76`
  - `private static` helpers; sweep #44.
- T · `design/comments.md` › `comment-says-why` (form: "a TSDoc `/** … */` on a declaration") · `:21-23`
  - A run of `//` lines on a declaration; sweep #83.
- F · `design/naming-symbols.md` › `class-fixed-value-is-a-static` · `:24`
  - `answerIdleLimit` is read by `LlmClient` alone and is no list or lookup table, so the text
    asks for a static.
- W · `effect/layers-clients.md` › `client-takes-settings-from-its-caller` · `:50-57`
  - `layerClientFromConfig` reads `anthropicApiKey`, a `Config` fixed in `kernel/config`.
  - "Never a key of its own", or did the caller choose this layer?

**#11 run-policy.test.ts**
- T · `effect/test-writing.md` › `test-file-reads-top-down` (no `<flow>` effect) · `…/__tests__/domain/run/run-policy.test.ts`
  - Roadmap `:930`: "33 test files in `application/` have no shared `<flow>` effect". A script
    finds 36 of 44 with none.
- F · same block, "given, when, then, a blank line between them" · `:19`
  - The when and the then sit on one line.
- F · `design/naming-verbs.md` › `verb-marks-the-kind-of-work` · `:12`
  - `newestAt` does not start with a verb.

**#12 chat-store.service.test.ts**
- T · `design/naming-symbols.md` › `test-layer-is-a-layer-test-static`, and `effect/test-support.md` › `test-code-at-the-bar-of-app-code` · `…/__tests__/services/chat/chat-store.service.test.ts:18`
  - `chatServiceOver` sits beside the shared `layerChatTest`; sweep #11, #97.
- T · `effect/test-writing.md` › `effect-vitest` ("its `assert`") · `:84,113,142,159`
  - `assertEquals`; sweep #12, #99.
- T · `effect/test-doubles.md` › `double-chosen-by-first-yes` 3 · `:127,155,179`
  - Reads are recorded in a `Ref` in this file while another file records them too; roadmap
    `:869-870`, `:886`.
- T · `effect/test-writing.md` › `test-file-reads-top-down` · `:197`, and the file as a whole
  - A case at file level, not in a `describe` per method (roadmap `:923-927`).
  - The file has no `<flow>` effect (roadmap `:930`).
- F · same block, "when (one call), then" · `:159`
  - The call under test sits inside the assertion.
- F · `effect/core.md` › `utility-types-from-types` · `:33-34`
  - `Partial<Pick<…>>` is not simplified.
- W · `effect/callbacks.md` › `callback-is-a-lambda` · `:131,183`
  - `Effect.andThen(encodeRow(Chat)(chat))` passes a thunk that a call builds.
  - A reviewer who does not open `encodeRow` reads it as an effect.

**#13 reply-to-message.handler.test.ts**
- T · `effect/test-doubles.md` › `double-chosen-by-first-yes` 3 · `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:31,41`
  - A mutable `asked` array; sweep #55.
- T · `effect/test-support.md` › `test-code-at-the-bar-of-app-code` · `:22-23`
  - A per-file `levels` helper; sweep #57.
- T · `effect/callbacks.md` › `callback-is-a-lambda` · `:64`
  - `Arr.map(logs, Arr.take(5))`. Roadmap `:932-934` records "tests pass partial calls as
    callbacks", naming two other files.
- W · `effect/test-support.md` (a per-file helper) and `design/naming-symbols.md` (`layerTest(…)` when a double takes options) against `effect/test-doubles.md` 2 (a Mock is `Layer.mock` in the test) · `:26-27`
  - The lines disagree on `replyingWith`.
- W · `effect/style.md` › `builder-for-a-rule-of-its-own` · `:13-19`
  - `new UserMessageCreated({ chatId: queuedRun.chatId, userId: queuedRun.userId, … })`.
  - The source builds the same event with `Struct.pick` (`chat-messager.service.ts:97-100`).
    Whether "a create" covers a test's event is open.
- F · `effect/test-writing.md` › `test-file-reads-top-down` "when (one call)" · `:96-98`
  - Fork, wait and interrupt are three statements, which an interrupt case needs.

**#14 llm-price.repository.e2e.ts**
- T · `design/naming-symbols.md` › `test-layer-is-a-layer-test-static` · `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:10`
  - `RepositoryTest`; sweep #35, #101.
- F · `effect/test-support.md` › `test-code-at-the-bar-of-app-code` · `:37`
  - `selectPrices` is a helper of one file.
- W · `effect/test-writing.md` › `test-file-reads-top-down` (no `<flow>`)
  - The block's `<flow>` runs the unit "over a case's doubles", and an e2e has none.

**#15 reset.command.test.ts**
- T · `design/minimal.md` › `one-definition-per-fact` ("a layer's provide") · `scripts/__tests__/stage/reset.command.test.ts:30,44,55,69,84`
  - The same `Layer.merge(spawner.layer, layerCliTest(…))` is inlined five times, while sibling
    files use `runIn`; sweep #87.
- F · `effect/test-support.md` › `test-code-at-the-bar-of-app-code` · `:18`
  - `runCli` is a helper of one file. It is also the file's `<flow>`, which `test-writing`
    asks for.
- W · `effect/test-writing.md` › `failure-compared-whole` · `:73-74,88-89`
  - `instanceOf` plus a derived value (`getUserMessage`, the exit code), not the error's
    fields.

**#16 chat.handler.test.ts**
- T · `effect/test-doubles.md` › `double-chosen-by-first-yes` 3 · `apps/api/__tests__/chat/chat.handler.test.ts:108,144,306,335,409`
  - Mutable `Array<unknown>` recorders; sweep #55.
- T · `effect/test-writing.md` › `failure-compared-whole` · `:74,283`
  - `{ _tag }` checked against the raw body, and a `deepInclude` of `_tag`; sweep #56.
- T · `effect/test-writing.md` › `test-file-reads-top-down` (one `describe` for every endpoint)
  - Roadmap `:922-927`: "18 test files outside `application/`".
- F · `effect/test-support.md`, and `design/naming-verbs.md` (not verb-first) · `:30`
  - `asOwner` is a helper of one file.
- F · `effect/test-support.md` · `:58`
  - `getJson` is a helper of one file.
- F · `test-file-reads-top-down` "when (one call)" · `:70-71,362-367,413-414`
  - Two calls in each when.
- F · `test-file-reads-top-down` (no `<flow>`)
  - Roadmap `:930` counts only `application/`, so this file is not covered.
- W · `test-file-reads-top-down` "never a bare tuple a comment explains" · `:369,416`
  - The tuples are bare, but no comment explains them.

**#18 reset.command.ts**
- F · `effect/style.md` › `generator-stays-flat` · `scripts/stage/reset.command.ts:9-12`
  - A three-statement body is broken by a blank line.
- W · `effect/functions.md` › `effectful-function-follows-llms` · `:7-13`
  - `(flags) => Effect.gen(…)`, where `LLMS.md` asks `Effect.fn` for a function that returns an
    effect.
  - It is also a callback to `Command.make`, and all 6 `Command.make` handlers in `scripts/`
    take this form (r3).

**#19 chat-aggregator.service.ts**
- T · `design/service-roles.md` › `creating-check-in-its-creator` ("a read it makes runs inside the creating transaction") · `…/services/chat/chat-aggregator.service.ts:80,103`
  - Roadmap `:1099-1101`.
- T · `design/naming-symbols.md` › `method-argument-types-from-the-model` · `:24,27`
  - `AggregateChatWhere` and `AggregateChatComplete`; roadmap `:894`, `:1105`.
- F · `effect/style.md` › `generator-stays-flat` · `:77-99,102-109,112-119`
  - Bodies of two and three statements are broken by blank lines.
- F · `effect/style.md` › `builder-for-a-rule-of-its-own` · `:89`
  - `userId: chat.userId` is copied under its own name in a create, not by `Struct.pick`.
- W · `design/writes-and-sends.md` › `checks-before-writes` against `design/handlers.md` › `message-handled-once` · `:113-116`
  - A refused `ensureUnstarted` writes the Run's failure: the first line forbids that, the
    second asks the Replier's service to end work that a dead handling left started.

**#20 chat-messager.service.ts**
- T · `design/service-roles.md` › `creating-check-in-its-creator` ("never … the command's `Messager`") · `…/services/facade/chat-messager/chat-messager.service.ts:153-155`
  - Roadmap 39 (`:519-521`) plans to move the count into `ChatAggregator`.
- F · `design/comments.md` › `what-a-comment-never-holds` (a ticket id) · `:145,150-151`
  - "roadmap 39" in two comments: the rule is right, the code drifted, and nothing records it.
- F · `effect/error-classes.md` › `errors-flat-and-declared` · `:44-52`
  - The inner Messager's type names the wrap's 429 errors, which its body never raises.
  - Roadmap `:1145-1148`: the owner chose an Applicability on 2026-12-16, so the code stays.
- F · `effect/layers.md` › `layer-provides-its-dependencies` · `:128-182`
  - The Messager has no `static readonly layer`.
  - Roadmap `:1141` asks for an Applicability, and the code's doc at `:173` says why: no host
    asks past a limit.
- F · `effect/functions.md` › `effectful-function-follows-llms` · `:158,163`
  - The wrap's `ask` and `retry` carry no `'ChatMessager.<method>'` span.
  - Roadmap `:1143-1144`: "a wrap traces only the step it adds".
- F · `effect/style.md` › `generator-stays-flat` · `:117-123`

**#22 run-move.ts**
- W · `effect/style.md` › `parameters-positional-up-to-two` · `…/domain/run/run-move.ts:44-46`
  - `complete(run, replyId, usage)` takes three positional parameters, and only `replyId` is
    branded.
  - `composable-function-takes-its-subject-last` says "a move stays plain".

**#25 run.table.ts**
- F · `effect/schemas.md` › `closed-set-is-literals` · `kernel/data/chat/run.table.ts:40,91`
  - `runStatuses` and `activeRunStatuses` are tuples that feed `pgEnum` and `inArray`, and the
    kernel cannot import the model's `RunStatus`.

Of the round-3 failures in #25, F-4 (a `check` on a `jsonb` column), F-5 (a descending index) and
D-2 (a sibling key): today's text does not reach them. `table-holds-what-two-writers-could-break`
binds "a checked value" to a brand and "an owner copied from the parent" only. The duplicate
`RunFailure`, `RunUsage` and status lists in model and table are `inconclusive` under
`one-definition-per-fact`: its clause allows a copy behind an import guard once a `Decision:`
names it, which only the change's commit can show.

## 3. Missed (9)

| Unit | Spot | Source | Why no finding |
|---|---|---|---|
| #2 | `chat-replier.service.ts:27-33`: the doc promises an interrupt in the stored text, which `Cause.pretty` drops | roadmap `:790-792` | Only a reader who knows `Cause.pretty` sees it. |
| #4 | `chat.handler.ts:13-14`: `userChats` and `messager` | sweep #58 | No line names a yielded service's local variable. |
| #5 | `reply-to-message.handler.ts:13`: `replies` | sweep #58 | Same. |
| #12 | `chat-store.service.test.ts:79`: `const service` | sweep #108 | No line names the variable holding the service under test. |
| #14 | `llm-price.repository.e2e.ts:61,72`: `Option.toArray`, `assert.isTrue(Option.isNone(…))` | sweep #35, #101 | No line asks how an `Option` is asserted. |
| #19 | `chat-aggregator.service.ts:27`: `type =` among interfaces | sweep #80 | No line picks interface or type alias. |
| #20 | `chat-messager.service.ts:129`: `layerNoDeps` exported | roadmap `:1110-1112` | `layers.md` asks for `layerNoDeps` and says nothing of its export. |
| #21 | `run.entity.ts:12-16`: `RunEntitySelectWhere` keyed by `userId` | roadmap `:1113-1114` | `where.md` asks for a key, not which one. |
| #21 | `run.entity.ts:21-27`: `setColumns` copied by hand | roadmap `:741-744` | `entities.md` asks for `<Name>Statement.setColumns` itself. |

Two defects in round 3's T column are not counted here because they sit outside the units:
`recordSpawner` (sweep #89, #102) lives in `spawner.test-fake.ts`, and the `LlmError` catch is
recorded at the replier.

## 4. Behaviour defects the roadmap records in these units (not counted)

None of these is a Rules pass's to find; they are Hunt's.

- `llm.client.ts`: 4. Roadmap `:963`, `:987`, `:990`, `:997`: an unrecorded
  `InvalidResponseError`, a report lost on timeout, a blocking recorder, unmetered passthroughs.
- `chat-messager.service.ts`: 3. Roadmap `:583-587`, `:598-603`, `:604-609`: a stuck Run when the
  api dies, newness read before the write, a lost `ChatInitialized`.
- `chat-aggregator.service.ts`: 2. Roadmap `:573`, `:628-635`.
- `user-chat-controller.service.ts`: 1. Roadmap `:637-642`.
- The policies: 1. Roadmap `:618-627`: two asks pass the check, and the client gets a 500.

## 5. The eight findings that would cost the owner most

1. `layers.md` › `layer-provides-its-dependencies` at `chat-messager.service.ts:128-182`. A
   closed `layer` would give hosts a Messager with no limits. The roadmap records the rule's
   gap, and the code's doc says why it has none.
2. `writes-and-sends.md` › `checks-before-writes` at `chat-aggregator.service.ts:113-116` (W).
   "Fixed", a Run a dead worker left `generating` would stay active, and its chat would refuse
   every ask.
3. `errors-and-logs.md` › `one-purpose-per-combinator` at `reply-to-message.handler.ts:31-34`
   (W). Moving the log into `tapCauseIf` drops the interrupt's log; probe P4 shows
   `tapCauseIf` never runs on an interrupt.
4. `error-classes.md` › `errors-flat-and-declared` at `chat-messager.service.ts:44-52`. It
   reopens a choice the owner made on 2026-12-16 (roadmap `:1145-1148`).
5. `service-roles.md` › `one-controller-per-aggregate` at `chat.handler.ts:56-65` (W). It would
   move `ask` and `retry` through `UserChatController`, a reshape of the handler and the
   controller that the roadmap marks as the rule's to restate.
6. `style.md` › `generator-stays-flat` ("at most three statements unbroken") in #1, #2, #18, #19
   and #20. Seven sites in six units: the accepted code does not follow the clause, so every
   review would raise it.
7. `test-support.md` › `test-code-at-the-bar-of-app-code` at `chat.handler.test.ts:30`,
   `reset.command.test.ts:18` and `llm-price.repository.e2e.ts:37`. Removing per-file helpers
   that `test-writing.md` itself asks for as the file's `<flow>` sets two test rules against
   each other.
8. `schemas.md` › `closed-set-is-literals` at `run.table.ts:40,91` and `run.model.ts:111-114`.
   The kernel cannot import `RunStatus`, and `pgEnum` and `inArray` take tuples, so the "fix"
   either fails the import guard or adds a conversion.

## 6. What this shows for the two-tier hypothesis

These are observations, not a recommendation.

- Of the 26 false findings, 22 come from lines that fix a form: a blank line, a helper's home,
  given/when/then, a wrapper type, the literals module, a verb, a comment's form, a static. The
  other 4 are the Messager's lines, where the roadmap already records a rule gap.
- Of the 13 two-way findings, 8 are two rule lines that pull apart; each line is clear alone.
- All 23 true findings land on spots that the sweep or the roadmap already holds. 17 of them are
  of form, such as a name, a test's recorder or a comparator. Under the proposed form tier they
  would stand only through the neighbour test, which needs two agreeing neighbours: the sweep
  verified most of them as exactly such splits, so they would likely still stand.

## Evidence

- `git -C /Users/v/lab/app-template log --oneline -1` printed `8ca23fe4ea`.
- The rule lists are kept in
  `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/rr/all.txt`.
  A `python3 -I` script over that file printed 25 units, 34.28 files and 1,968.84 lines on
  average.
- `python3 -I` over `code-sweep.json` (`inconsistencies[i]` with `verified[i]`, 0-based) printed
  the `real: true` rows whose text names a unit.
- `git ls-files 'application/**/__tests__/**/*.test.ts'` printed 44 files. A grep for a top-level
  flow constant left 36 with none (roadmap `:930` says 33).
- Probes P3 and P4: `research/probe-P3-closed-set.md`, `research/probe-P4-interrupt-tap.md`.

## Unverified

- No second reviewer ran, so each class is one reading. The W findings are those where I judged
  a second careful reader likely to differ. The F/W line on #1 `:34` and #18 is the one a second
  reader is likeliest to move.
- I could not check that roadmap `:930`'s 33 files include `run-policy.test.ts` and
  `chat-store.service.test.ts`: my script found 36 without a flow, by a rough pattern.
- I could not check that roadmap `:922-927`'s 18 files include `chat.handler.test.ts`; it matches
  the description.
- I did not count the "at most three statements" departures across the whole code base. "The
  code does not follow it" rests on the 7 sites in these units.
- A Rules reviewer of the lab gets the rules split by folder across three reviewers, plus the
  `CLAUDE.md` files. I held every printed rule at once and no `CLAUDE.md`, so lines that pull
  apart across folders are more visible here than in a split pass.
