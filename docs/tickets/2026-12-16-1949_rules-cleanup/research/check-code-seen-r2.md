# Round 2: the consolidated rule set against the 25 units of accepted code

Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`; `git diff --stat 946afc7a05 HEAD -- ':!docs'` is empty, so the code is the code `replay-code.md` and round 1 read. Read whole: `lab.md` (Intent, L1 Notes), `research/readiness.md`, `research/replay-code.md`, round 1 (`check-code-seen-r1.md`), the seven consolidated files, `claude-md-lines.md` and `pending-owner.md`; each of the 25 units with the Read tool, whole (all 477 lines of `chat.handler.test.ts`). `code-sweep.json` read entry by entry (111 rows with their `verified` twin).

**How the review was held.** Only the seven consolidated files bind. Where a rule defers to "the project's instructions", the drafted lines stand in for them (`claude-md-lines.md`, `allocation.md` §3.2: A1, A4, A11, K3, K9, C4...), since that is where the set puts them; no `docs/knowledge/` page, no rule of today. A spot is **T** (true, not counted) when `code-sweep.json` marks it `real: true`, or when `docs/knowledge/roadmap.md:1099-1114` records it as a defect (round 1's convention: the owner's own word that the code is wrong; literal reading of the task's definition would move one more unit, #5, out of clean, see the end).

## Answer

**Not accepted yet, but close to it.** 13 of 25 units draw no false or two-way finding (round 1: 3). The set now raises **12 counted failures over 12 units**: 1 rule-made false finding (in two units), 2 drifts (the rule is right, the code moved; counted as false by the task's definition), and 9 lines that read two ways. Two more are latent (no unit counted). One rule, `comment-says-why`, alone keeps 5 units from clean (3 of them have no other failure); with its fix (R1) and the four test-rule fixes (R5-R8), 20 of 25 would be clean.

Round 1's D30 (`SchemaCodec.encode` beside `encodeRow`, `chat-store.service.test.ts:167`) was wrong: `encodeRow` is a `selectOne` mock's thunk returning `Some(row)` (`packages/testing/schema.test-util.ts:26-30`), so the `selectMany` mock needs the bare encode; no rule flags it.

## 1. Per unit

| # | Unit | T (not counted) | counted |
|---|---|---|---|
| 1 | `application/core/chat/services/chat/chat-store.service.ts` | — | **clean** |
| 2 | `application/core/chat/services/facade/chat-replier.service.ts` | `LlmError` across the facade; `ReplyChatWhere` = `AggregateChatWhere` (roadmap :1102-1107); local names (#58) | R1 (`:27-33`), R2 (`:66`) |
| 3 | `application/core/chat/domain/run/run-policy.ts` + `domain/chat/chat-policy.ts` | — | **clean** |
| 4 | `apps/api/chat/chat.handler.ts` | — | **clean** |
| 5 | `apps/queues/chat/reply-to-message.handler.ts` | `LlmError` caught (roadmap :1102); `replies` (#58) | **clean** |
| 6 | `application/core/chat/domain/run/run.model.ts` | `RunActiveError`, `RunNotRetryableError` without `message` (#2) | R1 (`:77-82`) |
| 7 | `application/core/chat/data/chat.repository.ts` | — | **clean** |
| 8 | `apps/api/api.layer.ts` | — | R1 (`:53-58`, `:70-77`), R3 (`:59-60`) |
| 9 | `kernel/llm/llm.client.ts` | `private static` helpers (#44) | R1 (`:69-75`) |
| 10 | `apps/rest-api/chat/chat-api.model.ts` | — | **clean** |
| 11 | `application/core/chat/__tests__/domain/run/run-policy.test.ts` | — | **clean** |
| 12 | `application/core/chat/__tests__/services/chat/chat-store.service.test.ts` | `assertEquals` (#12, #99); `const service` (#11, #108); `chatServiceOver` (#19, #97) | **clean** |
| 13 | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts` | mutable `asked` (#55, #96); `levels` vs inline `Arr.take` (#57) | R5 (`:49,60,73,83,94`), R6 (`:87`) |
| 14 | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts` | `RepositoryTest`; `Option.toArray`; `isTrue(Option.isNone)` (#35, #101) | R6 (`:123`) |
| 15 | `scripts/__tests__/stage/reset.command.test.ts` | `recordSpawner` shape (#89, #102) | R7 (`:73-74`) |
| 16 | `apps/api/__tests__/chat/chat.handler.test.ts` | mutable recorders (#55); `{ _tag }` and decode in a `flatMap` (#56) | R8 (`:65-81`, `:303-332`, `:406-452`, `:454-476`) |
| 17 | `runtime/resources/database.resource.ts` | — | **clean** |
| 18 | `scripts/stage/reset.command.ts` | — | **clean** |
| 19 | `application/core/chat/services/chat/chat-aggregator.service.ts` | busy check before the transaction (roadmap :1099-1101); `type =` among interfaces (#80); `AggregateChatWhere` (roadmap :1105) | F1 (`:43-46`) |
| 20 | `application/core/chat/services/facade/chat-messager/chat-messager.service.ts` | — | F1 (`:44-46`), D1 (`:145`, `:150-151`), R4 (`:110-112`) |
| 21 | `application/core/chat/data/run.entity.ts` | `RunEntitySelectWhere` keyed by `userId` (roadmap :1113-1114) | R1 (`:8`) |
| 22 | `application/core/chat/domain/run/run-move.ts` | — | **clean** |
| 23 | `application/core/chat/services/facade/user-chat-controller.service.ts` | — | **clean** |
| 24 | `application/core/chat/index.ts` | — | **clean** |
| 25 | `kernel/data/chat/run.table.ts` | — | R9 (`:74`, `:80`), D2 (`:55`) |

`checked` 25, `clean` 13 (#1, #3, #4, #5, #7, #10, #11, #12, #17, #18, #22, #23, #24).

## 2. Counted failures and their fixes

### R1. `principles-structure` › `comment-says-why`: what may follow a doc's first sentence (two readings; #2, #6, #8, #9, #21)

The doc bullet reads: "a first sentence, standing alone, that says what its name and types do not (...), and an optional paragraph that says why. Its length is not judged". The Requirement above it says "a comment says why, never what" and "never restates the code". A doc whose second sentence says *what* again is read two ways: reader A allows only the first what-sentence plus a why-paragraph, so the second sentence fails; reader B reads "its length is not judged" and passes it. Seen: `chat-replier.service.ts:31-32` ("A message with no active Run ... fails `RunNotFoundError`, unwritten"), `run.model.ts:79-81` (two more what-sentences; "An update writes its status, failure, reply, usage and `updatedAt`; no json variant holds `failure` or `usage`" also reads as restating the `FieldExcept` and `Sensitive` declarations), `api.layer.ts:55-57` ("It leaves open the leaves that differ by host: ..."), `api.layer.ts:73-74`, `llm.client.ts:72-73` ("A failure the provider answered ... is billed by no one and recorded by none"), `run.entity.ts:8` ("A write finds its Run by the key").

**Fix** (principles-structure, `comment-says-why`): Requirement's first clause → "a comment in a body says why, never what: ..."; the doc bullet →
"A declaration, exported or not, and a member of a shape or a class may carry a doc in the domain's words that says what its name and types do not (a limit, an order, what it leaves open, when each declared failure happens) and, where the reason is not plain, why. Its first sentence stands alone; its length and its number of sentences are not judged. A doc never restates its own name or type; a sentence that says in the domain's words what several declarations do together (what an update writes, what no wire shape holds) is no restatement."

### R2. `principles-structure` › `flow-reads-in-run-order`: a step yielded inside a returned value (two readings; #2)

`chat-replier.service.ts:66` `return { answered, cut: yield* contexts.summarise(where) }`. The Requirement: "where later steps read several earlier values, one step a line with its value named"; the only exemption is "a value read by one call alone may be computed inside that call's argument". A returned object is no call, so reader A asks `const cut = yield* ...; return { answered, cut }`; reader B extends the call exemption to the one value that reads it. The only such site in own source (`git grep -nE "[a-zA-Z]: yield\* "` outside tests → 1 line).

**Fix** (Applicability, the third bullet): "A value read by one call or by one returned value alone may be computed inside it (`update(order, OrderMove.ship(order))`, `return { order, invoice: yield* invoices.create(order) }`); the call's subject, the value it acts on, never is, unless it is a pure function's value ..." (rest unchanged).

### R3. `principles-structure` › `unit-closes-over-its-own-dependencies`: who closes a framework's handler group (two readings; #8)

`api.layer.ts:59-61`: `ApiApp.layer` (the assembly for every host, which the rule defines as the composition root) provides `ApiServicesLayer`, a merge of `UserChatController.layer`, `ChatMessager.layerWithLimits`, ..., to the open routes. The Requirement: "its closed construction provides the units it is composed over ...; the composition root provides only what no unit builds for itself". Reader A: a handler group is a unit composed over services, so its closed construction must provide them and the root provides leaves only: finding. Reader B: each service closes its own graph, the root only hands closed constructions to a group a framework builds, and the group must stay open for its test (`tests` › `unit-test-doubles-only-its-boundaries`: "A handler's test doubles the services the handler calls"; `apps/api/__tests__/testing/api.test-layer.ts:24-26` recomposes the three constants). No rule of the set says where a handler group's services are provided.

**Fix** (Applicability, a new bullet): "A unit a framework builds from a declared contract (a handler group) has no construction of its own: the process's assembly provides it the closed construction of each service it calls, kept apart from it so its test gives it doubles."

### R4. `effect` › `log-recover-annotate-apart`: two bullets of one rule on one catch (two readings; #20)

`chat-messager.service.ts:110-112`: `initializations.send(initialized).pipe(Effect.ignore({ log: 'Info', message: 'chat initialization skipped' }))`. The send has already logged the refusal: `MessageQueue.buildSend` pipes `Effect.tapError((error) => Effect.logError('message not queued', Cause.fail(error)))` (`packages/aws/queue/message-queue.ts:126`), and the drafted `application/CLAUDE.md` line says so. Bullet "a failure no one waits on may end by `Effect.ignore`: with `{ log, message }` ...; bare only where a loop repeats the step" asks for the line; bullet "A failure already logged by the code that passed it on ends with no second line" forbids it. Reader A flags `:112`, reader B passes it. What the code does is consistent: where a catch writes the failure into a record (`failRunOnRefusal`, `:81-87`, used at `:101` and at `:123`, the last step of `retry`) it logs nothing; where a catch drops the failure it logs the outcome.

**Fix** (Applicability): replace "A failure already logged by the code that passed it on ends with no second line." with "A catch that turns a failure into a record's failed status (the record keeps its text) adds no line of its own; a catch that drops a failure logs its outcome, even where the code that passed it on logged what went wrong." The `application/CLAUDE.md` line drafted for round 1's R16 stays true.

### R5. `tests` › `effect-double-is-a-layer`: is a log capture a recorder (two readings; #13)

`reply-to-message.handler.test.ts:49,60,73,83,94` take `recordLogs()` (`packages/testing/log.test-fake.ts:11-24`): a `Logger.layer` whose lines go into a mutable array, read as `logs` without `yield*`. The rule: "a recorder that keeps its calls in a `Ref`"; Purpose "every recorder takes one form, read with `yield*`". Reader A: it replaces the logger and records, so it is a recorder: finding at every use (24 own uses). Reader B: `double-is-the-plainest-for-its-job` defines a double as "a stand-in at a boundary" and `unit-test-doubles-only-its-boundaries` lists storage, outside services and other modules' services, not the logger: no double. The sweep's recorder rows (#10, #20, #55, #96) cover mocks of services only.

**Fix** (Applicability, a new sentence): "A logger that captures the lines a case asserts is no double: the runtime calls it, not the unit, and the case reads its lines as plain data." (Alternative for the owner: keep the `Ref` form for it too; then the 24 uses are one Later line.)

### R6. `tests` › `assertion-sees-what-it-claims`: an exit checked for its kind (two readings; #13, #14)

`reply-to-message.handler.test.ts:87` and `llm-price.repository.e2e.ts:123` assert `assert.isTrue(Exit.hasDies(exit))`. The set defines a defect as a failure (`principles-roles-naming` › `error-channel-holds-what-callers-settle`: "a defect is one none settles"), and the rule says "a failure is compared whole, never by its message, its tag or its class alone", plus "a failure the unit passes on unchanged from a double: by identity" (the case at `:82-90` passes `Effect.die('no run was updated')` from the double). Reader A: compare the defect whole or by identity; reader B: the case is about how the work ends, so no failure is compared. 16 own uses (`git grep -n "Exit.hasDies"` over the six folders).

**Fix** (Applicability, a new case): "an outcome checked for its kind alone (that the work died, was interrupted or ended: `Exit.hasDies(exit)`), where the case is about how the unit ends and not which failure ended it."

### R7. `tests` › `assertion-sees-what-it-claims` × `effect-test-comparators`: a person's text checked in part (two readings; #15)

`reset.command.test.ts:73-74`: `assert.instanceOf(error, StageKindError)` then `assert.include(CliError.getUserMessage(error), 'make app-deploy')`. `assertion-sees` allows "by its class and that text"; `effect-test-comparators` gives a `Data.TaggedError` "then the fields the assertion compares, as plain data: `assert.strictEqual` on a field, or `assert.deepStrictEqual` on a `Struct.pick`", and `assertion-sees` itself says "the comparator sees every field of what it compares". Reader A: `include` sees part of the text and is no listed comparator; reader B: the requirement is that the text names `make app-deploy`.

**Fix**: `assertion-sees-what-it-claims`, the case → "a failure whose requirement is the text a person reads (a command line's message to its user): by its class and the words of that text the requirement names (`assert.include`)"; `effect-test-comparators`, Applicability → add "A text a person reads is compared as the assertion rule's case for it says."

### R8. `tests` › `case-reads-whole`: "the same answer through several routes" (two readings; #16)

"The act is one call, or the calls one behaviour needs: the same answer through several routes or keys, ...". `chat.handler.test.ts:406-452` asks two routes whose answers differ (404 `MessageNotFoundError`, 404 `RunNotFoundError`); `:454-476` asks the Run's route and the chat's route, two different answers (`status` alone, `state` alone); `:65-81` and `:303-332` ask one route through two clients (raw HTTP and the typed client). Reader A: not "the same answer through several routes", so two acts, split the case; reader B: one requirement checked across the ways it is reached. `pending-owner.md` keeps this rule open for the owner, but the text written "the code's way" still flags these four cases.

**Fix**: "The act is one call, or the calls one requirement needs: that requirement checked through each route, key or client it covers, a sequence the behaviour spans, a race's rival calls, the steps that place an interrupt."

### R9. `data-and-deploy` › `invariant-held-by-the-database`: which counted child may cascade (two readings; #25)

`run.table.ts:74`, `:80`: `runs` cascade from `chats` and `messages`. The rule: "a child that a running total sums (a charge a quota counts): a foreign key with no delete action, so the parent's delete is rejected". Runs are counted by a quota: the active-Runs limit (`chat-messager.service.ts:153` `runs.count({ userId, status: activeRunStatuses })`, then `RunLimitPolicy.ensureBelow`). Reader A: a quota counts Runs, so no cascade: finding. Reader B: "a running total" is a sum over past charges, and a deleted in-flight Run rightly leaves the count. Today's doc means B ("a row a limit sums", `docs/knowledge/database.md:61-63`, of usage rows).

**Fix**: "a child that a total over a past period sums (a charge a monthly quota counts): a foreign key with no delete action, so the parent's delete is rejected; a child counted only while it is in flight (work a concurrency limit counts) dies with its parent."

### F1. `effect` › `invariant-lives-in-the-schema`: "a constrained value an operation takes ... is branded" (rule-made false finding; #19, #20)

`ChatAggregator.createMessage(chat, text: string)` (`chat-aggregator.service.ts:43-46`) and `ChatMessager.ask(chat, text: string)` (`chat-messager.service.ts:44-46`) take a message's text, which the model checks (`message.model.ts:31-33`, `Schema.isPattern(textPattern)` and a non-blank filter) but does not brand, while `ChatTitle` is branded (`chat.model.ts:13-18`). The consolidated text widened today's "a constrained value a port or use case takes" (`.claude/rules/effect/schemas.md`, `brand-with-schema-brand`) to "an operation", so every service method taking `text: string` is flagged. The model's constructor still checks the text where the message is stored (`RowCodec.makeInsert(Message)`), so no unchecked text is written.

**Fix** (Requirement, the brand bullet): "a brand is `Schema.brand`, never the `Brand` module, and a constrained value a port or a use case takes (a file name, a size) is branded;".

### D1. `principles-structure` › `comment-says-why`: ticket ids in comments (drift; #20)

`chat-messager.service.ts:145` "roadmap 39", `:150-151` "roadmap 39 (`active-runs-hardening`)": "never carries a ticket id or the change's history". Not in the sweep; today's `what-a-comment-never-holds` forbids the same. **Fix:** none to the text; a Later line (the comments lose the ids).

### D2. `data-and-deploy` › `invariant-held-by-the-database`: a sibling reference without the pair key (drift; #25)

`run.table.ts:55` `assistantMessageId: uuid().references(() => messages.id, { onDelete: 'cascade' })` (`migration.sql:102`, one column). The clause "a reference that must stay inside one parent (..., a child naming a sibling of the same parent): a foreign key over the pair" (CD W1, widened from `database.md:63-65`, which names only `runs_user_message_id_chat_id_fk`) flags it: a Run's reply must be a message of the Run's chat, and a script could link another chat's. Not in the sweep. **Fix:** none to the text, as the rule protects a real write past the code's checks; a Later line (a key over `(assistant_message_id, chat_id)` → `messages (id, chat_id)`). If the owner rejects that, the clause narrows back to "a column copied from the parent".

## 3. Latent (no unit counted)

- **`principles-roles-naming` › `verb-marks-the-kind-of-work`.** The test-helper exemption covers "a helper that builds a case's input or environment"; `levels(logs)` (`reply-to-message.handler.test.ts:22`) shapes the value a case checks and starts with no verb. Not counted: the spot is sweep #57's exemplar. A new helper of that kind draws the finding. **Fix:** "A test's own helper is named for what it gives, whether it builds a case's input or environment or shapes the value a case checks (`asOwner(mocks)`, `newestAt(status)`, `shippedIds(orders)`)."
- **`effect` › `layers-are-statics-of-their-service`, the client bullet's example.** It names `GatewayClient.layerFromConfig`, `GatewayClient.layerFromKey(key)`; every client class of ours names its statics `layerClientFrom<Source>` (`llm.client.ts:32`, `:50`; `DatabaseClient.layerClientFromUrl`, `api.layer.ts:86`) or `layerClient` (`MessageQueue.layerClient`, `packages/aws/queue/message-queue.ts:97`, on a class named for the queue, not the client). #9 is not counted because K9 names `LlmClient`'s statics. **Fix:** the example → `GatewayClient.layerClientFromConfig`, `GatewayClient.layerClientFromKey(key)`.

## 4. What the round shows

- Round 1's 30 failures are resolved in the text except D29 (a drift, now D1); its R3 rewrite still reads two ways (R8), and its R16 fix moved the split to a neighbouring catch (R4).
- What is left clusters in two places: the doc clause, whose "first sentence plus a why paragraph" form is stricter than the code it was widened for (R1, 5 units), and the test rules, where a case's form meets one of the code's habits no clause names (R5-R8: a log capture, an exit's kind, a partial text, several routes).
- Two failures come from a widening that went past the source it was taken from: the brand bullet ("an operation" for "a port or use case", F1) and the cascade bullet ("a quota counts" for "a limit sums", R9).
- No failure needs a new `CLAUDE.md` line; R4 depends on the drafted `application/CLAUDE.md` line about the queue's send, which is correct (`message-queue.ts:126`).

## Evidence

- `git rev-parse --short HEAD` → `1d75635821`; `git diff --stat 946afc7a05 HEAD -- ':!docs' | wc -l` → `0`.
- Sweep: `python3 -I` over `code-sweep.json`, `inconsistencies[i]` with `verified[i]`, all 111 rows read; real ones cited by number above.
- Recorded defects: `docs/knowledge/roadmap.md:1099-1114`.
- Send logs its refusal: `packages/aws/queue/message-queue.ts:121-127`.
- `encodeRow` is a thunk returning `Some(row)`: `packages/testing/schema.test-util.ts:26-30`.
- `recordLogs` keeps lines in a mutable array: `packages/testing/log.test-fake.ts:11-24`; own uses: `git grep -n "recordLogs(" -- application apps kernel packages scripts`, minus its own file → 24.
- `Exit.hasDies` in own code: `git grep -nE "Exit\.hasDies" -- application apps kernel packages runtime scripts | wc -l` → 16.
- `yield*` as an object field in own source, tests excluded → 1 line (`chat-replier.service.ts:66`).
- The three `Api*Layer` constants are recomposed by a test: `apps/api/__tests__/testing/api.test-layer.ts:12,24-26,50`.
- Message text checked, not branded: `application/core/chat/domain/message/message.model.ts:31-33`; `ChatTitle` branded: `chat.model.ts:13-18`.
- `assistant_message_id`'s one-column key: `kernel/data/migrations/20261216142514_init/migration.sql:102`; the doc's pair names only the user message: `docs/knowledge/database.md:60-65`.

## Unverified

- No agent was run as a reviewer; each class is my reading of the text against the code. R2, R3 and R5 are the ones a second reader is likeliest to pass.
- Read literally, the task's definition counts only `code-sweep.json` as true; then the roadmap-recorded `LlmError` catch at `reply-to-message.handler.ts:24` (`port-speaks-the-domain`, "every caller that could see past it") makes #5 unclean too, and clean falls to 12. #2, #19 and #21 are unclean either way.
- Whether `ChatContextTokensLimit` (left open in `ChatReplier.layer`) is a setting or a reference with a default was not read; either way the set leaves it open.
