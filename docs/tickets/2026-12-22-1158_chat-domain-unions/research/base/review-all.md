# The lab's branch, reviewed whole: `review all` over `4e31a77c48..8db0a381b7`

Run on 2026-12-25 on the owner's word (`request.md`, parts 403 and 404) as the workflow `review-all-base`: nine `reviewer` agents on `fable high`: Intent; Hunt by four parts (the chat's domain, use cases and controller; the chat's infra, services and the apps; usage, user and identity; packages, kernel and runtime); Rules by three; Design. Each ends with the ticket's goals met, partly met or not met. 2,035,647 tokens, 732 tool calls, about 28 minutes. No second reader ran here; `shown` and `claimed` are each reviewer's own word.

## The count

31 findings from 9 of 9 passes: 1 of a kind never deferred, 3 of behaviour or intent, 27 other

## Of a kind never deferred

- HD1 [data-loss, shown] packages/aws/queue/queue-poll.ts:151 — Older than the range (queue-poll.ts is unchanged in it; L8.6 added its unit cases, none on this). A failed call of changeMessageVisibilityBatch for the messages consume reported failed ends handleBatch at :151 before deleteMessageBatch at :156, so the messages the handler acknowledged in the same batch are never deleted: they come back after visibilitySeconds (30) and are handled a second time, one receive nearer the dead-letter queue. The only trace is the Warn 'The queue delivers the batch again' (:181); the doc of poll (:93-102) does not say a failed hide skips the delete. What a repeated handling costs each handler was not traced.

## Behaviour and intent

- I2 [intent, claimed] application/core/chat/use-cases/reply-to-message.use-case.ts:88 — The one production branch on a union's status written as an `if` on a field, against the Intent's 'Code branches by a total match over a union' (lab.md:14) and the owner's aim. The abandon's refusal is decided twice: run-pickup.ts:36 makes the failed Run from RunStartedError, and line 88 derives RunStartedError again from `started.status === 'failed'`. Input: RunPickup later answers a FailedRun for another reason; outcome: the use case still fails RunStartedError and tsc says nothing. L11's Shape draws this line (lab.md:4853), so the end is the owner's.
- I3 [intent, shown] application/core/chat/use-cases/ask-message.use-case.ts:71 — An operator-visible change the Intent's 'Users and operators see three changes' (lab.md:21) does not list: the chat's tracing span names. 38 names are gone and 22 are new (ChatMessager.ask -> AskMessageUseCase.ask, ChatReplier.reply -> ReplyToMessageUseCase.reply, ChatTitleGenerator.title -> TitleChatUseCase.title, UserChatController.getOne -> .getChat, every ChatStore/RunStore/MessageStore/ChatAggregator span). The Shapes of L4 and L9 list span names among what an operator sees (lab.md:1874, :2786); the chat's are named nowhere. A saved trace query by an old name finds nothing. No reader of a span name exists in the repo.
- D1 [wiring, shown, Strong] kernel/data/data-where.ts:54 — For L9. `Where.encode` turns a `DateTime` alone into a bare `Date` (type :21-22, arm :52-55, doc :74-76, unit case kernel/data/__tests__/data-where.test.ts:58, fact line application/CLAUDE.md:112). Drizzle takes that value in no filter: its type admits only a primitive (repos/drizzle/drizzle-orm/src/relations.ts:1603-1607) and its runtime reads an object with no entries as no condition (:2009-2015). So `Where.encode({ id, updatedAt: &lt;DateTime> })` renders no guard on `updated_at`. tsc refuses the bare form today at `DbFilter.encode` and at `findMany`, so no unguarded write compiles; the cost is the list of one the refusal forced on the price's where (application/supporting/usage/data/llm-price.repository.ts:16-18, lab.md:939) and on the not-landed rule's example (research/l4/usage-rules-v12.diff:13).

## Other findings

- I1 [doc, shown] docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:13 — The Intent the range is held to states five things the code at HEAD no longer does, each replaced by a later [D] of Knowledge (parts 307, 383 to 392) while the section was left as it was: ChatAsk/ChatRetry with ensureAllowed and build…Fields 'so a skipped check does not compile', MessageReply, the Run's verbs queue/start/complete/fail (lab.md:13); 'Repositories that answer in rows, a row mapper per record' (:18); the No-go 'no DraftMessage' (:25, against the Map's L11 row). A reader who holds the range to the Intent, or a PR that quotes it, meets false sentences.
- I4 [doc, shown] docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:357 — The Map's Status column is stale for four steps: L8 reads 'not started' (:357) and L4, L6 and L11 read 'in progress' (:353, :354, :360), while the range holds each one's merge (91037e719f L8, b6dde7f1c0 L6, fba97807b8 L4, 88f2a8ab4f L11). The state of the plan read off the Map is wrong for them; the Resume block under it is right.
- HA1 [test, shown] application/core/chat/__tests__/services/run-limiter.test.ts:101 — The one case of the global budget runs with a Run limit set (`userRunLimit: oneRun`); at the base the ask's and the retry's budget cases ran with none (`userRunLimit: Option.none()`, the deployment default, chat-messager.service.test.ts:519 at 4e31a77c48). The setup was changed by dbd8bd788e (L2.6), inside the range. With `if (Option.isNone(limit)) return` moved before `budgets.ensureBelowBudget()` in services/run-limiter.ts:39-40, every user of a stage with no Run limit asks past the global budget and no unit case turns red.
- HA2 [test, shown] application/core/chat/__tests__/domain/run/run-factory.test.ts:29 — The retry factory's case, and RunRetry's at __tests__/domain/run/run-retry.test.ts:21, stay green over a `createRetryRun` that keeps the failed Run's id and times: the fixture `failedRun` is `{ ...queuedRun, failure, status }` (chat.test-fixture.ts:81-85) and `queuedRunMinted` is picked from the same `queuedRun` (:70), so the failed Run and the minted values are equal in id, createdAt and updatedAt. Only two cases of the retry use case catch the break, one level above the unit that states the rule.
- HB1 [test, shown] application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:171 — The case "reads the chat's messages in creation order, not id order" inserts its two rows in creation order (lines 171-172), so Postgres's heap order already equals the expected order: MessageRepository.read with its `...options` dropped (no ORDER BY reaches the statement) leaves all 39 integration cases green. The controller's and the context reader's unit cases only hold that the order is handed to the repository.
- HB2 [test, shown] application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:775 — No case holds which user ReplyToMessageUseCase hands ChatContextSummariser.summarise (use-cases/reply-to-message.use-case.ts:118): the compaction cases compare the billed owners by `owner.purpose` alone (line 775) or provide a meter recorder they never read. A summary billed to another id passes every unit case; the summariser's own test holds only that it bills the user it is given.
- HB3 [test, shown] application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:48 — Since the chat's update writes the chat whole, TitleChatUseCase must hand back the context it read (use-cases/title-chat.use-case.ts:63). Its one case of the write reads the fixture chat, whose context is none, so a write that drops the context equals the expected write and stays green; on a cut chat that body would erase the stored summary and head. The controller's rename case holds the same claim for the rename (its mutant fails).
- HB4 [test, shown] application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:246 — The case reads a Run by its id under its own chat and under a stranger; no case reads it under another chat of the same user. RunRepository.getOne filtering by `{ id, userId }` alone leaves all 39 integration cases green, and the controller's unit case holds only that `chatId` is handed on. `GET /chats/:chatId/runs/:runId` would then answer a Run under any chat id of its user, where the message's read has its case for another chat's.
- HB5 [test, shown] apps/api/chat/chat.handler.ts:51 — For L10, and as before the range: no unit case holds what the handlers `list`, `create`, `get` and `delete` hand UserChatController. The `getChat` doubles at apps/api/__tests__/chat/chat.handler.test.ts:479 and :494 ignore their where, and `delete`, `create` and `list` have no case with a recognised user. A list or a create under another user's id, a get or a delete with its ids swapped, and a delete that calls nothing all pass the unit run. `get`, `create` and `delete` are held only by the system cases of apps/e2e/api/chat.e2e.ts (read, not run); `GET /chats` for a recognised user is called by no test at any level.
- HC1 [test, shown] application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts:36 — The case "totals every user's usages created since the term's start" runs at the test clock's 0, where now equals the UTC day's start, so a limiter that sums from now in place of the term's start passes every case. With `usages.sum({ createdAt: { from: now } })` at application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts:32 the global budget counts only what was billed in the same instant and never refuses. The gap is older than the branch (the same at 4e31a77c48); L4 rewrote the case and kept it. The system tests do not hold it either: the stand sets the budget to none (apps/e2e/testing/stand.test-layer.ts:56, read, not run).
- HC2 [test, shown] application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:245 — The one case of a model with no stored price bills Sonnet alone, so a fallback that takes Sonnet's default for every model passes every case. With `Effect.as(llmPriceDefaults['claude-sonnet-5-5'])` at application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:72 a Haiku request with no price row is billed at Sonnet's default, 20 times Haiku's input price, and counted so against the user's limit and the budget. The gap is older than the branch (the base's test also had the one Sonnet case); L4 rewrote the file and kept it.
- HD2 [test, shown] kernel/data/__e2e__/chat/run.entity.e2e.ts:142 — for L9: runs_failure_check, `(status = 'failed') = (failure is not null)`, has a case in one direction only ('a failed Run without its failure'), while runs_assistant_message_id_check and runs_usage_check have one in each. A check weakened to 'failed implies a failure' would keep every case green (claimed by me, not run; research/l9/kernel-runtime-shape-v1-review.md:358 says it saw it). The constraint itself is right at HEAD. L9 already plans the row (lab.md:4202).
- HD3 [test, shown] packages/schema/schema-model.ts:48 — The guard `Rec.has(model.fields, key)` of buildMintedKeys is held by neither the type checker nor a case: a model with a constructor-defaulted field that only its insert variant holds would be minted without the guard and not with it, and no model of the codebase has such a field, so the body can lose the guard unseen.
- RA1 [rule, shown, strict, medium] application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:157 — Eleven TestClock.adjust('1 second') calls sit in cases about a stored order, a newest Run or a renewed updatedAt, none about a delay or an expiry: chat.repository.e2e.ts:157,178,181,289; message.repository.e2e.ts:136,209,235,281; run.repository.e2e.ts:296; __tests__/use-cases/ask-message.use-case.test.ts:170; __tests__/use-cases/retry-message.use-case.test.ts:133. The range wrote all of them: at the base the module's only clock moves were five, in the adapter's retry cases and the replier's slow-reply case. L4's review held the same clause strict for usage (RU1) and named chat.repository.e2e.ts:157 as outside its range.
- RA2 [rule, shown, strict, medium] application/core/chat/infra/data/chat.repository.ts:96 — The three differences between code and rules that lab.md:5125 leaves "for him, rule edits (none landed)" are in no line of ## Later and in no not-landed rules diff, so each has no recorded end. (1) chat.repository.ts:96: a missed update fails the typed ChatNotFoundError, which title-chat.use-case.ts:62 lets end as a skip, against write-names-its-rows ("it fails as a defect, which no caller catches", strict), by the Shape's Decision 9. (2) chat.repository.ts:93 and run.repository.ts:73 spread the caller's where with the record's key, against storage-crossed-in-one-place ("Nothing between the caller's where and the storage's filter copies, picks or tests the where's fields"). (3) __tests__/testing/chat-repository.test-fake.ts:112: stubMessageRead compares the where's author, against double-is-the-plainest-for-its-job ("No double interprets a query", strict).
- RA3 [rule, shown, form, weak] application/core/chat/domain/run/run.model.ts:57 — RunActiveError { id } has no message getter, on code the range left as it was (it edited only the class's doc comment). Neighbours that have one: domain/run/run.model.ts:38 (RunNotFoundError), domain/run-limit/run-limit.model.ts:15 (RunLimitReachedError, also a refusal on the wire), domain/chat/chat.model.ts:27, domain/message/message.model.ts:16. RunNotRetryableError at run.model.ts:63 is the same question; docs/knowledge/roadmap.md:652 already lists it under errors without context.
- RB1 [rule, shown, form] apps/rest-api/index.ts:2 — for L10: the contract's entry exports `ApiChat`, which no code outside `apps/rest-api/chat/` reads since this range deleted `apps/api/chat/chat.mapper.ts`; `module-publishes-a-small-surface` lets an entry gain a name only when a reader of that kind takes it. L10's Shape already draws the removal (lab.md:4592).
- RB2 [rule, shown, form] apps/rest-api/chat/chat-api.model.ts:17 — for L10: the type aliases `export type ApiRun` (line 17, added in this range) and `export type ApiChat` (line 26, its reader deleted in this range) are read by nothing: every use of both names is of the schema value. Dead code under `minimal-inside-each-unit`; L10's Shape already says both types go (lab.md:4592).
- RC1 [doc, shown, medium] docs/knowledge/glossary.md:498 — The Combining group entry links .claude/rules/principles/business-rules.md#act-that-refuses-is-one-static, a rule no file under .claude/rules holds at HEAD; it exists only in research/l11/domain-acts-rules-v5.diff. make link-check runs lychee --offline and does not check the fragment, so the gate stays green.
- RC2 [rule, shown, form, low] packages/schema/schema-model.ts:26 — export type Minted&lt;M> = Pick&lt;...> is a named alias whose own expression is a Pick and is not wrapped in Types.Simplify; it is the one bare Pick alias in the code (written by L11.2). Neighbour on the rule's side: packages/schema/schema-row-codec.ts:88 (Written); no neighbour against.
- RC3 [doc, shown, low] docs/knowledge/roadmap.md:1013 — Lines 1013 and 1121 name application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts; L1 of this range moved the file to __tests__/infra/adapters/, so both anchors are false at HEAD. The lines themselves predate the range; Later holds other roadmap anchors, not these.
- RC4 [rule, n/a, strict, low] .claude/rules/tests/backend.md:2 — The file's paths name the repositories' folders (application/*/*/data/**, infra/data/**, the second added in this range) but neither application/*/*/use-cases/** nor services/**, while the rule's Subject names a transaction's atomicity and its Requirement, since L4.38, the service or use case that runs the flow: a use case that opens a transaction can break the rule and does not load it. The gap predates the range, which touched the block and widened the Requirement.
- RC5 [rule, shown, form, low] kernel/data/chat/run.table.ts:106 — for L9: the docs of RunColumns (run.table.ts:106), ChatColumns (chat.table.ts:45) and MessageColumns (message.table.ts:47) name the chat's entities, which this range deleted; only kernel/data/file/file.entity.ts is left. Neighbour already corrected: kernel/data/user/user.table.ts:34. L9's Shape row 13 already holds the fix.
- D2 [design, shown, Worth exploring] application/supporting/usage/data/llm-price.repository.ts:16 — The update's where has three shapes for one meaning, the value as read: a pick of the model in the chat (application/core/chat/infra/data/chat.repository.ts:22), a list in the Run (application/core/chat/infra/data/run.repository.ts:23-25), a list of one in the price (:16-18, forced by D1). Every production caller passes one value: five `{ status: [x.status] }` (ask-message.use-case.ts:104, retry-message.use-case.ts:82, reply-to-message.use-case.ts:87,92,149) and one `{ updatedAt: [price.updatedAt] }` (services/facade/llm-price-refresher.service.ts:58). A module copying the form has three examples to choose from. Not the refuted `Pick&lt;ActiveRun, 'id' | 'status'>`: the id stays the model's; it would end the Later line on `RunUpdateWhere.status` taking an empty list.
- D3 [design, shown, Worth exploring] kernel/data/llm/llm-price.table.ts:31 — For L9. `LlmPriceColumns` and `LlmUsageColumns` (kernel/data/llm/llm-usage.table.ts:77) are read by one type annotation each, in their own table's e2e file, now that L4's repositories decode through the models. L9's Shape plans only a Later line for them, 'after L4 lands' (lab.md:4309); L4 is in the base, so its row 13, which takes `CredentialColumns` and `ChatColumns`, can take both.
- D4 [design, claimed, form, Speculative] application/core/chat/services/chat-context-summariser.ts:45 — The one factory a service calls: `summarise(userId, cut)` answers a `ChatContext` it builds by `ChatContextFactory.createChatContext(remain, compacted)`. The Intent has a pure build composed by a use case, and the not-landed `act-that-refuses-is-one-static` (form) says an act no policy refuses is the factory's static, called by the use case; L11's Shape names the summariser as the caller (lab.md:4792). A module copying the chat finds a service that builds a domain value, against the form every other factory shows.
- D5 [design, claimed, Speculative] application/core/chat/infra/data/run.repository.ts:76 — One method, two answers: the Run's `update` decodes the row `.returning()` hands back and filters it by status (:66-80), the chat's and the price's rebuild the model from their input with the `updatedAt` the codec set (application/core/chat/infra/data/chat.repository.ts:98, application/supporting/usage/data/llm-price.repository.ts:68). I found no recorded reason for the difference. A module copying the form chooses between the two.

## The ticket's goals, as each pass judged them

- intent: partly — A total match over a union; no field checks with Option/if (application/core/chat/use-cases/reply-to-message.use-case.ts:88) One `if` on a Run's status left (I2); every other branch on a model's union is a match.
- intent: partly — Finish the chat, then the other modules of application, then packages, kernel, runtime (docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:356) application and packages are in; L7 (scripts), L9 (kernel with runtime) and L10 (apps) are not in the range.
- hunt-chat-domain: partly — Preserve existing policies and behavior (application/core/chat/__tests__/services/run-limiter.test.ts:101) The code's behaviour matches the base, read side by side. Two tests no longer hold it: the budget with no Run limit (HA1) and the retry's new id at its factory (HA2).
- hunt-modules: partly — Use cases one per intention (application/generic/identity/services/facade/identity-authenticator.service.ts:61) `RegisterUserUseCase` is one (application/generic/user/use-cases/register-user.use-case.ts:10); the command of POST /identity stays on `IdentityAuthenticator.recognise`, a [D:ai] of L6's Notes with a Later line.
- hunt-modules: partly — Preserve existing policies and behaviour (the owner's quote; part 394) (application/supporting/usage/services/facade/llm-price-refresher.service.ts:40) A user sees no change I found. An operator sees the five changes L4's Shape lists (lab.md:1153-1157) and L6's two trace items, all decided; I found none beyond them. HC1 and HC2 are two policies no test holds.
- hunt-shared: partly — Preserve existing policies and behavior; the code restructured, matching what there is now (packages/aws/queue/queue-error.ts:9) Three behaviour changes in the shared parts, each stated by its step and so not raised: QueueError's text, which changes the stored text of a Run whose send failed against the Intent's 'the stored text of a failure stay[s] the same' (L8's Shape states it, lab.md:3716); the writer's cleanup of its temporary file (packages/config/writer/config-writer.ts:108); ConfigToggle (packages/config/config-toggle.ts:13).
- hunt-shared: partly — Apply the chat's experience to the other modules, then packages, kernel, runtime (kernel/data/__e2e__/chat/run.entity.e2e.ts:142) Packages (L8) is in the range; kernel and runtime (L9) are not yet, and HD2 is a row L9 plans.
- rules-chat: partly — The code must not change: restructured, it matches what there is now (application/core/chat/use-cases/title-chat.use-case.ts:62) Three behaviours differ, each named in the Notes: the title job's skip, a chat's missed update typed (infra/data/chat.repository.ts:96), the act made twice (use-cases/ask-message.use-case.ts:92).
- rules-chat: partly — The rules and the code say one thing (application/core/chat/infra/data/chat.repository.ts:96) The three rules diffs are not landed (decided); RA2's three differences have no recorded end; RA3.
- rules-chat: partly — Tests keep the rules as the code does (application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:157) RA1. The unit run is green: 27 files, 199 passed.
- rules-modules: partly — Finish the chat module and apply its experience to the other modules (docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:4592) Usage (L4), user and identity (L6) are built; apps (L10) is drawn and not built, where RB1 and RB2 end.
- rules-modules: partly — In general the code must not change: it is restructured a little and matches what there is now (application/supporting/usage/services/facade/llm-price-refresher.service.ts:18) Two fix commits change what an operator sees in usage (2b5dc0c63f toggled settings, 15fb83128c the refresh's lost race), each named in its message on the owner's answers: decided, not raised.
- rules-shared: partly — Apply the chat's experience to packages, kernel and runtime (kernel/data/chat/run.table.ts:106) Packages built (L8); kernel and runtime wait for L9, whose Shape row 13 holds the stale docs.
- rules-shared: partly — Rules, CLAUDE.md and docs say what the code does, the rules edited only after the code is accepted (docs/knowledge/glossary.md:498) Three rule diffs are not landed; they apply clean at HEAD within the 120-line limit. One doc line links a rule that only the L11 diff adds.
- design: partly — Apply the chat's experience to the other modules, then packages, kernel, runtime (parts 391 to 394) (application/supporting/usage/services/facade/llm-price-refresher.service.ts:57) Usage and user take the repository and the pure domain; they keep the older folders and compose in services (Later). Kernel, runtime and apps are L9 and L10, not in the range; D1 and D3 are for L9.
- design: partly — One form across the four modules and packages (application/supporting/usage/data/llm-price.repository.ts:16) One form but for the update's where (three shapes, D1 and D2) and its answer (two, D5).

## Not judged

- intent: The test files under application/**/__tests__ and __e2e__ and kernel/data/__e2e__ beyond the cases cited (each step's review lists its removed and edited cases; not reread case by case); docs/knowledge/* beyond a check that every path and Unit.method they name exists; .claude/rules/* and the lab skill (the Rules pass); apps/web/__tests__/vite.config.test.ts; make check, make test-e2e and make doc-lint, not run (doc-lint's config calls git, which the archive copy lacks).
- hunt-chat-domain: application/core/chat/__e2e__/** and apps/e2e/**: no Postgres or emulator probe was run, so the outcome of a guarded write, a race and a rollback on the real backend is read in the code, not shown. application/core/chat/__tests__/use-cases/retry-message.use-case.test.ts, __tests__/controllers/** and the domain tests other than run-factory, run-retry and run-pickup were judged by mutation runs, not read whole. infra/, services/ and apps/ were read as callers only. The `## Later` list of lab.md was searched per finding, not read whole; research/l3/review-rules-build.md was not read.
- hunt-chat-infra: `apps/web/vite.config.ts`, `apps/web/__tests__/vite.config.test.ts` and `apps/rest-api/index.ts`: not read whole. `apps/web/shared/api.generated.ts`: generated, searched only for readers of the changed fields (none). `apps/CLAUDE.md`: the Rules pass's. `apps/e2e/api/chat.e2e.ts` and `apps/e2e/testing/stand.test-layer.ts`: read, not run, as the system run deploys to floci. `application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts`: run green, not read whole. The base's deleted services under `application/core/chat/services/{chat,facade,message,run}/`: read only to compare behaviour. `research/l3/review-rules-build.md` and the three rule diffs not landed: not read. The integration run was on plain `postgres:18-alpine` through a setup of my own, not the project's floci cluster, and I did not check that image against the stack's engine version.
- hunt-modules: The five integration files of usage and user (application/supporting/usage/__e2e__/, application/generic/user/__e2e__/) were read by their case list and not run, as I started no Postgres; apps/e2e was not run; seven unit test files ran green but were not read whole (llm-price-page.client.test.ts, llm-usage-cost.test.ts, llm-usage-totals-policy.test.ts, user-llm-usage-state.test.ts, llm-usage-limit.model.test.ts, user.model.test.ts, the two settings' tests); packages/config, kernel/data and scripts/llm-price/refresh-llm-price.command.ts were read only as callees and a caller, and belong to other parts.
- hunt-shared: Every `__e2e__` file of `packages/` and `kernel/` and chat's repository e2e files: read, not run (they need the emulator and the stack's global setup, which my limits forbid), so the repositories' statements against a real database were read only, and the migration was applied by `psql` in a container of my own, not by `DbMigration.apply`. `make check` was not run (forbidden); only the unit project and `effect-tsgo -b` ran, in my copy. `kernel/data/migrations/20261222142056_init/snapshot.json`: not read. `runtime/common/app-env.ts`: read :40-100 only. `scripts/worktree/worktree.service.ts`: read :140-195 only. The Lambda's `consume` on a real event source and anything floci decides: not run. What a repeated handling costs each queue handler (for HD1): not traced.
- rules-chat: The unit tests under application/core/chat/__tests__/{controllers,domain,infra,services,use-cases} were searched by pattern for what the strict test clauses name (a clock move, a failure compared by class, tag or message alone, a hook, a loop, a doubled inner unit, a run* call) and read only around each hit, not line by line; application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:1-30,130-160 not read; the files the range deleted (not at HEAD; their removed cases were left to the step reviews that settled them); the bodies of the 73 commits beyond three sampled.
- rules-modules: apps/rest-api/openapi.json and apps/web/shared/api.generated.ts (generated, held by api-client-check); the deleted files of the range (nothing stands to judge); application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts lines 140-383 (read by its cases and assertions only); the bodies of 16 of the 18 commit messages that touch this part; no test was run.
- rules-shared: packages/aws/queue/__tests__/{message-queue,queue-poll,queues}.test.ts, packages/schema/__tests__/schema-row-codec.test.ts, packages/config/__tests__/config-fields.test.ts and kernel/data/__e2e__/chat/run.entity.e2e.ts past line 140: searched for the strict test clauses' patterns and read at their failure assertions, not whole. Every __e2e__ file: not run (no emulator, no Postgres started). docs/knowledge/{ai,architecture,glossary,roadmap}.md: changed lines checked by name, path, Class.member and link scripts, not sentence by sentence. Commit messages of the range: not judged.
- design: Tests (the brief's scope is source). Whether behaviour is kept (the Hunt and Intent passes). Not opened: packages/ui/*, apps/web/*, runtime/apps/web.app.ts, kernel/config/app-env.ts, apps/api/api.layer.ts, application/supporting/usage/adapters/llm-price-page.client.ts, and the .claude/ and docs/knowledge/ files of the range. Read by their diff alone: packages/aws/s3/s3.client.ts, packages/aws/queue/*. research/l3/review-code-pass.md and review-rules-build.md were not opened, so a finding L2's or L3's review already decided may be repeated. D3's, D4's and D5's fixes were not compiled.

## The reports

### intent

Intent pass (I) over the whole lab `chat-domain-unions`, `git diff 4e31a77c48 8db0a381b7`, read in `` (paths below are relative to it).

Verdict: the code does what the Intent, the Map rows in the range and the later goals ask. I found no behaviour change the lab does not already list or decide. Four findings, none a bug: two are stale lab text, one is the last field check on a union, one is an operator-visible change the Intent leaves out.

## Findings

- `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:13` — the Intent states five things the code no longer does, each replaced by a later `[D]` (parts 307, 383 to 392) with the section left as it was: `ChatAsk`/`ChatRetry` with `ensureAllowed` and `build…Fields` "so a skipped check does not compile", `MessageReply`, the Run's verbs `queue`/`start`/`complete`/`fail` (:13); "Repositories that answer in rows, a row mapper per record" (:18); the No-go "no `DraftMessage`" (:25, against the Map's L11 row) — a reader who holds the range to the Intent meets false sentences — shown: `git grep -n "ChatAsk\b\|ChatRetry\b\|MessageReply\b\|ensureAllowed" -- application apps` prints nothing; a probe file in a temp copy of `8db0a381b7` calls `MessageFactory.createUserMessage(chat, parts)` with no check and `make typecheck` exits 0 — on the owner's word, rewrite those sentences from parts 307 and 383 to 392 before a PR into `main` quotes them. (I1)
- `application/core/chat/use-cases/reply-to-message.use-case.ts:88` — Intent "Code branches by a total match over a union" (lab.md:14) and the owner's aim — the one production branch on a union's status by `if`; the abandon's refusal is decided twice: `run-pickup.ts:36` makes the failed Run from `RunStartedError`, and :88 derives `RunStartedError` again from `started.status === 'failed'` — a `RunPickup` outcome that later fails a Run for another reason → the use case still answers `RunStartedError`, and tsc is silent — claimed (the scenario is read, not run; `git grep -n "\.status ===" -- application apps/api apps/queues apps/rest-api ':!*__tests__*' ':!*__e2e__*'` prints this line alone) — a total match over `RunPickupOutcome` (`failed` fails `RunStartedError`, `started` runs `work`), or the Intent's line edited: L11's Shape draws this `if` (lab.md:4853), so the owner picks the end. (I2)
- `application/core/chat/use-cases/ask-message.use-case.ts:71` — the Intent's "Users and operators see three changes" (lab.md:21) leaves out the chat's tracing spans: 38 names gone, 22 new (`ChatMessager.ask` → `AskMessageUseCase.ask`, `ChatReplier.reply` → `ReplyToMessageUseCase.reply`, `UserChatController.getOne` → `.getChat`), while the Shapes of L4 and L9 list span names among what an operator sees (lab.md:1874, :2786) — an operator's saved trace query by the old name finds nothing — shown: `comm` over `git grep -h -o "Effect.fn('[A-Za-z.]*')" &lt;rev> -- application/core/chat apps/api apps/queues ':!*__tests__*'` at both revisions; `git grep` finds no reader of a span name in `runtime`, `scripts` or `docs/knowledge` — name it in the Intent's paragraph and the PR's description; no code change. (I3)
- `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:357` — the Map's Status column says L8 `not started` and L4, L6, L11 `in progress` (:353, :354, :360), while the range holds each one's merge (`91037e719f`, `b6dde7f1c0`, `fba97807b8`, `88f2a8ab4f`) — "where are we" read off the Map is wrong for four steps — shown: `awk 'NR>=348 && NR&lt;=362'` over lab.md and `git log --graph -9 8db0a381b7` — set the four statuses when the lab's notes are next written. (I4)

## The Intent, sentence by sentence

- Run of four variants over one base list: true, `application/core/chat/domain/run/run.model.ts:83-117`.
- Message of two variants, each with its Run; chat one model: true, `domain/message/message.model.ts:37-53`, `domain/chat/chat.model.ts:36`.
- Life-cycle arrows as factories tsc holds to their variant: true, `domain/run/run-factory.ts:22-55`, under the names of part 383 (`create…`, `moveTo…`). Shown: seven wrong calls (`moveToStarted(completed)`, `moveToCompleted(queued, …)`, `createRetryRun(queued, …)`, `moveToFailed(completed|failed, …)`, `moveToStarted(started)`, a `QueuedRun` with `assistantMessageId`) each under `@ts-expect-error`, `make typecheck` exit 0 in the copy; one deliberate error added after made it exit 2, so the file was checked.
- Every act that can refuse is a `Result` check and a pure build: true, `message-admission.ts:12`, `run-retry.ts:16`, `run-pickup.ts:24`, `run-limit/run-limit-policy.ts:10`. "A skipped check does not compile" no longer holds for the ask (I1), decided at part 307.
- Total match over a union: true but for I2.
- Pure units in `domain/`: true; `toRow`, `hasAuthor`, `pickKey` sit beside their callers.
- Four use cases, their order, transactions and sends: true, `use-cases/ask-message.use-case.ts:75-107`, `retry-message.use-case.ts:56-85`, `reply-to-message.use-case.ts:82-150`, `title-chat.use-case.ts:47-64`. `cutChat` reads the chat inside its step (`reply-to-message.use-case.ts:125`), as part 388 asks.
- `UserChatController` the one way in: true, `apps/api/chat/chat.handler.ts:41`; `application/core/chat/index.ts` exports no ask or retry use case.
- Stores, `ChatAggregator`, `ChatState`, `RunState`, the moves' table, entities gone; `services/` holds three: true (`git grep` of the old names prints only `application/CLAUDE.md:73`, already decided).
- The three wire changes: true, `apps/rest-api/chat/chat-api.model.ts:16-38`, `kernel/data/chat/run.table.ts:41`. Routes, queue names, refusals and limits are as they were (`git diff -- apps`: only the schemas, the handler's calls and one new `catchTags` line of `L2.46`, the owner's).
- The 409 before the 429, and the abort that stores nothing: true, `ask-message.use-case.ts:90-91`, `retry-message.use-case.ts:65-66`.

## No-gos

None is broken. No chat union, no `.port.ts`, no event in `domain/` (`git grep`, `git ls-files`). The migration's diff is the status values, their three checks and the index predicate alone. No rule holds a chat example (`git grep -n -i "\bchat\|assistant" -- .claude/rules` prints one unrelated line). The `expectTypeOf` lines of `packages/schema/__tests__/schema-union.test.ts` and `schema-model.test.ts` each stand beside run-time assertions, so none is a test of types alone. The two rule commits outside L1 to L3 (`L4.30`, `L4.38`) are the owner's texts of part 280.

## Later goals

- Repositories take and answer whole models: `infra/data/chat.repository.ts:39-71`, `run.repository.ts:38-60`, `message.repository.ts:73-88`, `application/supporting/usage/data/llm-price.repository.ts:27-50`, `llm-usage.repository.ts:59-69`, `application/generic/user/data/user.repository.ts:27-37`.
- No domain unit named `…Aggregate`, `…Service` or for its use case's act: `git grep -n "class [A-Za-z]*\(Aggregate\|Service\)\b" -- application` prints nothing.
- The names he took: `message-admission.ts:12`, `run-retry.ts:16`, `run-pickup.ts:24`, `chat-context/chat-context-cutter.ts:81`, `application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:39`.
- `usage`, `user`, `identity` as `apps/` sees them: no handler of theirs is in `git diff -- apps`; their entries changed by `UserStore` → `UserReader` and `RegisterUserUseCase` alone, which only `identity` imports.
- "Then packages, kernel, runtime": `packages/` is in; L7, L9 and L10 are not in the range.

## What ran

- In the tree: `bun --bun vitest run --project unit application packages apps/api apps/queues kernel`: 72 files, 454 passed. `make review-rules PATHS=application/core/chat/infra/data/run.repository.ts` lists `.claude/rules/data/repositories.md` (L1's visible check).
- In a temp copy of `8db0a381b7` (`git archive`, `bun install --frozen-lockfile`), removed since: `make typecheck` exit 0, `make lint` exit 0 (372 files, 408 formatted), `make api-client-check` exit 0, `make migration-check` exit 0, `bun --bun vitest run --project unit`: 91 files, 570 passed. `make doc-lint` could not run there (its config calls git).
- Not run: `make check`, `make test-e2e`, anything on Postgres or the emulator.

## The ticket's goals

- The chat states its rules in its types: met.
- Each move a factory the type checker holds: met (shown).
- Every refusing act a `Result` check and a pure build: met.
- A total match over a union: partly (I2).
- Use cases one per intention; `UserChatController` the one way in: met.
- Existing policies and behaviour preserved but for the listed changes: met; one unlisted operator-visible change (I3).
- No-gos: met.
- Map L1, L2, L3, L11, L4, L6, L8: met in code; the Map's statuses are stale (I4).
- Repositories over whole models; no `…Aggregate`/`…Service`; the five names: met.
- The other modules, then packages, kernel, runtime: partly (L7, L9, L10 open).

Not judged: the test files under `application/**/__tests__` and `__e2e__` and `kernel/data/__e2e__` beyond the cases cited (each step's review lists its removed and edited cases; not reread case by case); `docs/knowledge/*` beyond a check that every path and `Unit.method` they name exists; `.claude/rules/*` and the lab skill (the Rules pass); `apps/web/__tests__/vite.config.test.ts`; `make check`, `make test-e2e` and `make doc-lint`, not run.

### hunt-chat-domain

# Hunt pass HA — chat's domain, use cases and controller (4e31a77c48..8db0a381b7)

Root of every path below: 

No behaviour, data-loss, security or contract bug found in the range for this part. Two test findings: one case the range weakened (a limit can be skipped unseen), one weak domain fixture.

## Findings

- `application/core/chat/__tests__/services/run-limiter.test.ts:101` — "Preserve existing policies and behavior": the one case of the global budget now runs with a Run limit set (`userRunLimit: oneRun`); at the base the ask's and the retry's budget cases ran with none (`git show 4e31a77c48:application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts` line 519, `userRunLimit: Option.none()`), which is the deployment default (`.env.example:38`). Written by `dbd8bd788e` (L2.6), inside the range — input: `services/run-limiter.ts:39-40` swapped, so `if (Option.isNone(limit)) return` runs before `budgets.ensureBelowBudget()` → every user of a stage with no Run limit asks past the global budget, and no test turns red — shown: that mutation in a `git archive 8db0a381b7` copy, `bun --bun vitest run --project unit`: 91 files, 570 passed — set the case back to `userRunLimit: Option.none()` with `runs: {}` (a count would die), as the base had it.
- `application/core/chat/__tests__/domain/run/run-factory.test.ts:29` (same in `__tests__/domain/run/run-retry.test.ts:21`) — a test that stays green over a broken body: `failedRun` is `{ ...queuedRun, failure, status }` (`__tests__/testing/chat.test-fixture.ts:81-85`) and `queuedRunMinted` is picked from the same `queuedRun` (`:70`), so the failed Run and the minted values share id, `createdAt` and `updatedAt` — input: `RunFactory.createRetryRun` (`domain/run/run-factory.ts:34-42`) spreading `failed`'s id and times in place of `minted` → the retry would rewrite nothing new (same id as the failed Run), and both domain files stay green; only two cases of `retry-message.use-case.test.ts` fail — shown: that mutation, `bun --bun vitest run --project unit`: 1 file failed, 2 failed | 568 passed, both in the use case's file — give the two domain cases a minted value of another id and a later time (a constant of the fixture file) and expect `new QueuedRun({ ...queuedRun, ...thatMinted })`.

## What was hunted and held

Mutation runs in a copy outside the tree (baseline `bun --bun vitest run --project unit application/core/chat`: 27 files, 199 passed; whole unit project: 91 files, 570 passed). About 110 single-line breaks; each below turned at least one case red:

- A move from a status the set does not allow: a type probe compiled nine wrong calls (`moveToStarted(started|failed)`, `moveToCompleted(queued|failed)`, `moveToFailed(completed|failed)`, `createRetryRun(completed|queued)`, `createAssistantMessage(started)`) → nine TS2345 from `effect-tsgo -b`. At the write: the start, the complete and the tail's fail each without their `{ status: [read] }` guard → red (`reply-to-message.use-case.ts:87`, `:149`, `:90-94`).
- A check skipped or a write before a check: ask and retry without the chat's check before the limits, minted before the limits, the limits not interruptible, the flow not uninterruptible → red (`ask-message.use-case.ts:75-93`, `retry-message.use-case.ts:56-68`).
- A send inside the transaction or before the commit, the Run inserted before its message, no transaction → red (`ask-message.use-case.ts:60-63`, `:100`).
- A started Run left started: `Effect.onError` tail dropped or unguarded, `answer` not interruptible, the reply not uninterruptible, the Run completed before the message's insert → red. A refused send: the `catchTag('QueueError')` recovery dropped or unguarded in ask and retry → red.
- A redelivery: a message whose newest Run is no longer active fails `RunNotFoundError`, writing nothing and asking no assistant; a started Run is failed and answered `RunStartedError` (cases of `reply-to-message.use-case.test.ts`).
- Whose records: each read without its user or chat in the controller, ask, retry, reply, title and the context reader → red (this closes the L3 review's gap on the ask's and the retry's chat read). One equivalent mutant: `listMessages` reading under `chat.userId`, the chat itself read under that user.
- Base against HEAD, read side by side (`git show 4e31a77c48:…` of the facade services and stores): the order of steps, the guards, the interrupt regions, the send after the commit and the refused send's recovery are the same; `Queue.send` fails only `QueueError`, so `catchTag` equals the base's catch. The handlers settle each typed failure by tag.

## Constructs that absorb an error

- `ask-message.use-case.ts:112-114` `Effect.ignore({ log: 'Info', … })` on `ChatInitialized`'s send: hides SQS's refusal; an operator learns by one Info line, the user by a chat that stays untitled. Same as the base.
- `ask-message.use-case.ts:100-107`, `retry-message.use-case.ts:78-85` `catchTag('QueueError')`: hides nothing, the failed Run holds the cause's text and the caller gets the failed Run.
- `reply-to-message.use-case.ts:170` `catchTag('ChatNotFoundError', die)`: a chat deleted under a running reply becomes a defect; the consumer logs it and the redelivery ends as `MessageNotFoundError`.
- `reply-to-message.use-case.ts:90-94` the tail's own write dies where a rival moved the Run; the first cause stays in the defect.
- `domain/run/run.model.ts` usage counts as `Schema.Natural`: a stored negative count dies on read, the Intent's one new refusal.

## Guards the range adds or changes, and a break each lets pass

- `MessageAdmission.createUserMessage`, `RunRetry.createQueuedRun`: judged on a read made before the limits' wait; a rival ask that starts in that wait passes them and is stopped by the active-Run unique index, as a defect (bare 500), as at the base.
- `RunPickup.startOrAbandonRun`: a second event of the same message while the first worker still lives passes it and fails the live Run (no one tells a dead worker's Run from a live one's); unchanged from the base.
- `runs.update`'s `where` is optional by type (decided); all production calls pass it, and a dropped one turns a case red.
- `title-chat.use-case.ts:53-63`: the billed call still runs before the untitled check, so a redelivered title job is billed again; unchanged from the base.

## Seen and not raised

- Whole-chat writes (`user-chat-controller.ts:117-118`, `reply-to-message.use-case.ts:124-127`, `title-chat.use-case.ts:63`) can put back a column a rival changed: the owner's decision with its cost named (lab.md 7369-7374, 7670-7684).
- The order of the two usage limits (spend, then budget) is held by no case (swap: 570 passed), was held by none at the base, and no line asks for an order among the 429s.
- `Chat.context` off the wire is held by the OpenAPI snapshot case alone, which does turn red.

## Goals

- A Run of four variants by status, typed factories per arrow — met (`domain/run/run.model.ts:99-125`, `domain/run/run-factory.ts:44-55`).
- A message of two variants by author — met (`domain/message/message.model.ts:37-53`).
- Every act that can refuse is a `Result` check and a pure build the use case composes — met (`domain/message/message-admission.ts:12-18`, `domain/run/run-retry.ts:16-24`, `domain/run/run-pickup.ts:24-39`).
- A total match over a union — met (`domain/chat/chat-policy.ts:15-24`, `domain/run/run-pickup.ts:33-37`).
- Use cases one per intention; checks before the first write, one transaction, send after the commit; an aborted ask or retry stores nothing — met (`use-cases/ask-message.use-case.ts:75-107`, `use-cases/retry-message.use-case.ts:56-85`, `use-cases/reply-to-message.use-case.ts:82-150`).
- Refusal order, 409 before 429 — met (`use-cases/ask-message.use-case.ts:90-91`).
- `UserChatController` the one way in — met (`controllers/user-chat-controller.ts:157-169`).
- Repositories take and answer whole models — met, at the decided cost (`use-cases/reply-to-message.use-case.ts:126`).
- The names the owner took; no domain unit named `…Aggregate` or `…Service` — met (`domain/index.ts:1`).
- Preserve existing policies and behavior — partly: the code matches the base, but the budget with no Run limit lost its case (`__tests__/services/run-limiter.test.ts:101`), and the retry's new id is held one level up only (`__tests__/domain/run/run-factory.test.ts:29`).

Probes ran in a copy of my own (`git archive 8db0a381b7`, `bun install --frozen-lockfile`), removed before this report with my scripts; no container started; nothing in the tree edited.

Not judged: `application/core/chat/__e2e__/**` and `apps/e2e/**` (no Postgres or emulator probe was run, so a guarded write's, a race's and a rollback's outcome on the real backend are read, not shown); `__tests__/use-cases/retry-message.use-case.test.ts`, `__tests__/controllers/**` and the domain tests other than `run-factory`, `run-retry`, `run-pickup` were judged by mutation runs, not read whole; `infra/`, `services/` and `apps/` were read as callers only; the `## Later` list was searched per finding, not read whole.

### hunt-chat-infra

## Hunt (HB): the chat's storage, queues, adapter, inner services and their callers in `apps/`, `4e31a77c48..8db0a381b7`

No wrong behaviour found in this part. Five findings, all of the kind "a test that would stay green over a broken body"; four are shown by a run, each fix was run where marked. Nothing below is in a step's review, in Knowledge's `[D]` lines or in `## Later` (searched by `awk 'NR>=8331' lab.md | grep -i` for each unit and phrase; no hit).

### Findings

- `application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:171` — HB1, test: the case "reads the chat's messages in creation order, not id order" seeds its two rows in creation order, so the heap's order is already the expected one — `MessageRepository.read` with `...options` dropped (no `ORDER BY`) → 39 of 39 integration cases pass — shown: mutant R20 on my own Postgres, `bun --bun vitest run --config hb-probe.vitest.config.ts`: `Tests 39 passed (39)` — seed the later-created row first (swap lines 171 and 172); run: as committed 39 passed, mutant then `1 failed | 38 passed`.
- `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:775` — HB2, test: no case holds which user the summary is billed to at the use case; the compaction cases compare `owner.purpose` alone or assert no bill — `summariser.summarise(userMessage.chatId as never, cut)` at `use-cases/reply-to-message.use-case.ts:118` → `bun --bun vitest run --project unit application/core/chat/__tests__`: `Tests 199 passed (199)`; a summary billed to another id passes every gate that ran — shown — compare the billed owners whole at :775 (`{ purpose, userId: owner }` for the reply and the summary); run: as committed 56 passed, mutant then `1 failed | 55 passed`.
- `application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:48` — HB3, test: the title job now writes the chat whole (`use-cases/title-chat.use-case.ts:63`), and its one case of the write reads a chat with no context, so a write that drops the context equals the expected one — `new Chat({ ...chat, context: Option.none(), title })` → `Tests 5 passed (5)`; on a cut chat it would erase the summary and the head (the rename's case holds the same claim, mutant killed) — shown — let the case's `getOne` answer a chat with a context and expect it in the write; run: as committed green, mutant then `1 failed | 4 passed`.
- `application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:246` — HB4, test: a Run is read by its id only under its own chat and under a stranger; none reads it under another chat of the same user — `RunRepository.getOne` filtering by `{ id, userId }` alone → `Tests 39 passed (39)`; `GET /chats/:chatId/runs/:runId` would then serve a Run under any chat id of its user, where the message's read has its case ("for another chat's or another user's") — shown: mutant R23 — add the other chat's read to the same case, as `message.repository.e2e.ts` does; fix not run.
- `apps/api/chat/chat.handler.ts:51` — HB5, test, for L10, as before the range: no unit case holds what `list`, `create`, `get` and `delete` hand `UserChatController` (`getChat: () => …` at `apps/api/__tests__/chat/chat.handler.test.ts:479` ignores its where; `delete`, `create` and `list` have no case with a user) — `listChats({ userId: &lt;another id> })`, `createChat` alike, `getChat`/`deleteChat` with the ids swapped, `delete` calling nothing → `bun --bun vitest run --project unit apps/api apps/rest-api`: `Tests 38 passed (38)` each — shown at the unit level; that no system case calls `api.chats.list()` is by `git grep -n "chats\.list(" -- apps` (one hit, the 401 case), so a list under the wrong user is held by no test; `get`, `create` and `delete` are held only by `apps/e2e/api/chat.e2e.ts:142-155,377-388`, read, not run — a case per route asserting the where handed, as the ask's (:103) and the list of messages' (:276) do.

### What absorbs an error, and who learns of it

- `RunRepository.update`, no row written (`infra/data/run.repository.ts:77-79`): a bare `NoSuchElementError` defect. The ask's and the retry's caller gets a `500`; the worker's delivery dies and SQS delivers again. Every production caller passes the status it read (mutants without the guard: 2, 6, 5, 6 and 2 unit cases red; the repository's own guard: 2 integration cases red).
- `ChatRepository.update`, no row: `ChatNotFoundError` (`chat.repository.ts:96`), typed; `delete`, no row: a defect (`:128`). Both hold (mutants R13, R14 red).
- `SchemaRowCodec.decodeUnknown…` on a row that no longer decodes: a defect at the read; for `ChatRepository.select` one bad Run row fails the user's whole list. The Intent names it (`L2.55`).
- The adapter's `catchTag('SchemaError')` (`infra/adapters/chat-assistant.llm.ts:169-170`): a reply whose text is blank after U+0000 is stripped, or whose usage holds a count below 0, fails `LlmError`, and the Run is failed with that text. The same schema as the base's `AssistantReply` but for `Natural`.
- `MessageNotFoundError` in `apps/queues/chat/reply-to-message.handler.ts`: a message gone with its chat ends the delivery with an Info line; the base ended the same delivery on `RunNotFoundError`. Mutants of every arm of both handlers' tails: red.

### Guards the range adds or changes, and a break each lets pass

- `RunUpdateWhere` is optional at the call: a new caller that leaves it out compiles and writes over a rival's move, as the method's doc says. No production caller does.
- `ChatUpdateWhere` (`title`): only the title job states it; the rename and the cut write whole with none, the owner's choice.
- `hasAuthor` after `getOne`'s read (`message.repository.ts:114-116`): unreachable while the read filters by the author (mutant R6 green, an equal mutant, no finding).

### Checked, nothing found

- Queue messages and queues: `infra/queues/chat.events.ts` and `chat.queues.ts` moved, the three shapes and names as before; `./chat/queues` maps to the new folder.
- The wire: `apps/rest-api/openapi.json` at both ends compared by script: every path, method and status code alike; only the component schemas differ, by the Intent's three changes. One narrowing follows from "each with its Run": a message's `run` is no longer nullable.
- Handlers: one call each into `UserChatController`, no rule; `ChatMapper` gone with `state`.
- Ownership: every read and write of the three repositories filters by the user (mutants R2, R3, R24, R26, R27 red), messages and Runs by the chat too (R25 red; R23 is HB4).
- A Run's update sets its status's own columns and `updatedAt` alone and answers the stored row (R17, R18 red); a chat's sets title, context and `updatedAt` (R19b, R28, R29 red); inserts answer what was stored.
- `RunLimiter`, `ChatContextReader`, `ChatContextSummariser`, the two settings: as the base's units did; each mutant red.

### What ran

- All in a copy of `8db0a381b7` under my scratchpad, removed since; nothing in the tree was edited or run.
- `bun --bun vitest run --project unit application/core/chat apps/api apps/queues`: `Test Files 33 passed (33)`, `Tests 247 passed (247)`.
- The three files of `application/core/chat/__e2e__/infra/data/` on a `postgres:18-alpine` container of my own (`hb-review-pg-964436684703`, removed by that name), through a setup of my own that migrates the template with `DbMigration.apply`: `Tests 39 passed (39)`. This is not the project's e2e run: no floci, no TLS, and I did not check the image against the cluster's engine version.
- 89 unit mutants and 36 integration mutants, one change each. Green over a real break: the five above. Green and no finding: R6 (equal), and five mutants of mine that changed nothing on the fixtures (redone with a real change: red).

### Goals

- Met, for this part: the Run's and the message's unions decode in the repositories, which take and answer whole models; `infra/` holds storage, queues and the adapter; `UserChatController` is the handlers' one way in; the wire changes are the Intent's three; routes, queues, refusals and limits stay; I found no behaviour that differs from the base beyond what the Intent and `## Later` name.

Not judged: `apps/web/vite.config.ts`, `apps/web/__tests__/vite.config.test.ts` and `apps/rest-api/index.ts` (not read whole); `apps/web/shared/api.generated.ts` (generated; searched only for readers of the changed fields, none); `apps/CLAUDE.md` (the Rules pass's); `apps/e2e/api/chat.e2e.ts` and `apps/e2e/testing/stand.test-layer.ts` (read, not run: the system run deploys to floci); `application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts` (run green, not read whole); the base's deleted services (read only to compare behaviour); `research/l3/review-rules-build.md` and the three rule diffs not landed (not read; they bind the Rules pass).

### hunt-modules

## Hunt HC: `usage`, `user`, `identity` over `4e31a77c48..8db0a381b7`

All paths are relative to ``.

**Verdict.** I found no wrong behaviour in the production code of the three modules or in their callers in `application/core/chat` and `apps/`. Two findings, both tests that stay green over a broken body. Both gaps are older than the branch (the same at `4e31a77c48`), in cases L4 rewrote and kept as they were.

**How it was run.** The production files of the three modules were read whole at HEAD, with their diff from the base. Unit mutants ran in a `git archive` copy of `8db0a381b7` outside the tree, now removed with my backup files. No container was started, so no integration case ran. The tree is clean (`git status --short` prints nothing).
Baseline in the copy: `bun --bun vitest run --project unit application/supporting/usage application/generic apps/api/__tests__/identity apps/api/__tests__/usage` gave 23 files, 84 passed.

### Findings

- `application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts:36` — HC1, a total over the wrong rows passes — the case "totals every user's usages created since the term's start" runs at the test clock's 0, where now is also the day's start. Input: `usages.sum({ createdAt: { from: now } })` at `application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts:32` → the budget sums only what was billed in the same instant, so it never refuses, and every case stays green — shown: that mutant, usage, generic and chat unit cases `274 passed (274)` — fix: `yield* TestClock.adjust('13 hours')` as the case's first line, the expected `{ createdAt: { from: epoch } }` kept. Tried: HEAD `12 passed (12)`, the mutant `1 failed | 11 passed (12)`. The system tests do not hold it either: the stand sets the budget to none (`apps/e2e/testing/stand.test-layer.ts:56`, read, not run).
- `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:245` — HC2, a price read that picks the wrong row passes — the one case of a model with no stored price bills Sonnet. Input: `Effect.as(llmPriceDefaults['claude-sonnet-5-5'])` at `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:72` → a Haiku request with no price row is billed at Sonnet's default, 20 times its input price, and every case stays green — shown: that mutant, `274 passed (274)` — fix: make the case an `it.effect.each` over both models, Haiku's cost `7_000`, the request sent with `{ ...payload, model }`. Tried: HEAD `12 passed (12)`, the mutant `1 failed | 11 passed (12)`.

Neither proposed test edit was type-checked or linted by me.

### What I tried that held

**Mutants that a case refuses** (each one line, each red):
- a period still open at exactly 24 hours; a limit and a budget that refuse only past their value; the spend capped by `Num.max`;
- `LlmPriceChanges.diff` keeping the stored prices; the refresher updating with no `where`;
- `register` storing the credential before the user; `authenticate` settling every failure as unknown (caught through `recognise`, "dies and registers none when the read of the user dies").

**Read, with the library at its pin:**
- `Arr.partition` answers `[passes, fails]` (`repos/effect/packages/effect/src/Array.ts:4033-4059`), so `[update, create]` in `llm-price-changes.ts:25` is right.
- `Schema.Natural` is `Int.check(isGreaterThanOrEqualTo(0))` (`repos/effect/packages/effect/src/Schema.ts:8055`), the same check as the removed `NonNegativeInt`.
- `Effect.fn` hands each further argument `(result, ...args)` (`repos/effect/packages/effect/src/internal/effect.ts:1492-1494`). Every one in my part takes the effect alone: `transaction.run`, `DbQuery.orDie`, `Effect.asVoid`, the curried `flatMap`, `map`, `catchTag`.
- `Effect.fn` puts only its name on the span, no argument. The two span annotations in my part are `userId` (`user-llm-usage-calculator.service.ts:26`, `user-llm-usage-limiter.service.ts:28`).

**A usage billed twice or never.** `billTo` inserts once per recorded request (the case asserts one row). The reply's request and the summary's are billed apart (`application/core/chat/use-cases/reply-to-message.use-case.ts:107`, `application/core/chat/services/chat-context-summariser.ts:40`). A request left unbilled is one of the cases `Later` already holds (a stop reason of `null`, a price or period read that dies).

**A total over the wrong user.** `UserLlmUsageCalculator` sums under `userId` and the period's range, and its case asserts that where. The period's read requires `userId` by type.

**A user and its credential.** Both inserts sit in one `transaction.run` (`application/generic/user/use-cases/register-user.use-case.ts:24-31`). The rollback and the race of two with one credential have their integration cases (read, not run by me).

**The secret and its hash.** `UserNotFoundError` and `IdentityUnknownError` carry no field. `recognise` answers the secret as a `Redacted`. `hashSecret` is untraced. `insertCredential` answers nothing, held by a case. No log line in the three modules but the meter's warning, which names a model. `apps/api/identity` and `apps/rest-api/identity` are not in the range.

**An unknown secret.** `getOne` reads by the handed credential alone, and `Where.encode` passes the nested filter as it is (`kernel/data/data-where.ts:46-68`). A secret no user holds is never stored: `register` draws a fresh one.

**A refusal that became a defect.** None: both limits still fail typed through `Effect.fromResult`, and the 429 classes are unchanged. The page's refusal was a defect before and is one now.

### Errors absorbed, and who learns

- `user-llm-usage-meter.service.ts:70` — a missing price row is billed at the code's default; the operator learns by a `Warn` line naming the model. A stale default undercounts until someone reads that line.
- `user-llm-usage-meter.service.ts:62` — a model or stop reason the usage cannot hold becomes a defect; the Run fails, and the request stays unbilled (`Later` holds it).
- `identity-authenticator.service.ts:48` and `:66` — an unknown credential becomes 401, or on `POST /identity` a new user. A browser whose cookie was damaged becomes a new user with no word, as before the range.
- `packages/config/config-toggle.ts:14` — an unset toggle is no limit (decided, item 2 of L4's list).
- `llm-usage.repository.ts:39` — no row sums to 0, which is the answer.
- `DbQuery.orDie` in every statement: a defect, which reaches the caller.

### Guards the range adds, and what each lets pass

- The update's `updatedAt` guard (`llm-price.repository.ts:62`): a rival's write in the same millisecond, and a row holding microseconds never matches (both known, the second decided).
- `LlmUsageSumWhere` (`llm-usage.repository.ts:31-36`): a caller that holds a user may leave `userId` out once it gives `createdAt.from`, and it compiles as a sum over every user. Only the calculator's case holds it.
- `UserSecretHash` (`application/generic/user/domain/user/user.model.ts:12`): nothing reachable; `Digest` gives lower-case hex of 64.

### The steps' visible checks

- L4: `git grep -nE 'LlmPriceStore|LlmUsageStore|LlmPriceEntity|LlmUsageEntity|LlmPriceStatement|LlmPricePolicy' -- application scripts kernel docs/knowledge` prints nothing.
- L6: `git grep -nwE 'UserStore|UserEntity|Keyed|FilterOf|makeInsert' -- application kernel packages apps scripts` finds only `application/CLAUDE.md:73`, `:86`, `:109`, already decided.

### The ticket's goals, for this part

- Repositories take and answer whole models: met (`application/generic/user/data/user.repository.ts:27-37`, `application/supporting/usage/data/llm-price.repository.ts:27-50`, `application/supporting/usage/data/llm-usage.repository.ts:59-69`).
- Every act that can refuse is a `Result` check: met (`application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:18-48`).
- The names the owner took: met for `LlmUsagePricing.createLlmUsage` (`application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:40`). No class named `…Aggregate` or `…Service` in the two folders (`git grep -nE 'class \w*(Aggregate|Service)\b' -- application/supporting application/generic` prints nothing).
- Use cases one per intention: partly. `RegisterUserUseCase` is one; the command of `POST /identity` stays on `IdentityAuthenticator.recognise`, a `[D:ai]` the owner may strike.
- Behaviour kept: partly. A user sees no change that I found. An operator sees the five changes L4's Shape lists and the two trace items of L6, all decided; I found none beyond them.
- A total match over a union: met (`llm-usage-pricing.ts:44`, `user-llm-usage-meter.service.ts:38`).

Not judged: the five integration files of `usage` and `user` (`application/supporting/usage/__e2e__/`, `application/generic/user/__e2e__/`) were read by their case list and not run, as I started no Postgres; `apps/e2e` was not run; seven unit test files ran green but were not read whole (`llm-price-page.client.test.ts`, `llm-usage-cost.test.ts`, `llm-usage-totals-policy.test.ts`, `user-llm-usage-state.test.ts`, `llm-usage-limit.model.test.ts`, `user.model.test.ts`, the two settings' tests); `packages/config`, `kernel/data` and `scripts/llm-price/refresh-llm-price.command.ts` were read only as callees and a caller, and belong to other parts.

### hunt-shared

Hunt pass HD over `git diff 4e31a77c48 8db0a381b7 -- packages kernel runtime`, read at HEAD `8db0a381b7` in
 (paths below are under that root).

Result: no bug found in what the range changed. Three findings, all low: one older bug in the poll that the
range's new unit cases leave unseen (HD1), one test gap that L9 already plans (HD2), one guard nothing holds (HD3).

## Findings

- `packages/aws/queue/queue-poll.ts:151` — bug, older than the range (the file is unchanged in it; L8.6 added its unit cases) — one batch of two messages, `consume` reports one failed, and the call `changeMessageVisibilityBatch` for it fails (the call, not an entry of its answer) → `handleBatch` ends at :151, `deleteMessageBatch` at :156 never runs, so the message the handler acknowledged comes back after `visibilitySeconds` (30) and is handled again, one receive nearer the dead-letter queue; the only trace is the Warn `The queue delivers the batch again` at :181 — shown: a probe case in my copy over an SQS double whose hide fails, `bun --bun vitest run --project unit packages/aws/queue/__tests__/hd-probe.test.ts`, recorded calls `[ 'hide 900' ]`, no delete — delete `done` before hiding `retried`, or settle the hide's failure on its own step so the delete still runs, with a case in `packages/aws/queue/__tests__/queue-poll.test.ts`. What a repeated handling costs each handler I did not trace. A change of behaviour, so a `Later` line or the owner's word, not a step of this lab.
- `kernel/data/__e2e__/chat/run.entity.e2e.ts:142` — for L9 — test gap: `runs_failure_check` has a case in one direction only (`a failed Run without its failure`), the other two checks one in each — the check weakened to "failed implies a failure" → every case stays green (claimed by me; `research/l9/kernel-runtime-shape-v1-review.md:358` says it saw it) — shown for the gap: `git grep -n runs_failure_check -- kernel application apps` names one test line, :142; and on a Postgres of my own with HEAD's migration, `update runs set status = 'started', failure = '{"cause":"x"}'` is refused by `runs_failure_check`, so the constraint itself is right — L9's row (`lab.md:4202`): `{ check: 'runs_failure_check', name: 'a queued Run holding a failure', row: { failure: { cause: 'x' } } }`.
- `packages/schema/schema-model.ts:48` — test: the guard `Rec.has(model.fields, key)` of `buildMintedKeys` is held by neither tsc nor a case — a model with a constructor-defaulted field that only its insert variant holds → minted without the guard, not minted with it; no model has such a field — shown: the guard removed in my copy, `"$(bunx effect-tsgo get-exe-path)" -b` exit 0 and `bun --bun vitest run --project unit` 570 passed — drop the guard if no requirement names the case (`behaviour-only-as-asked`), else a case in `packages/schema/__tests__/schema-model.test.ts`.

## What was hunted, and what each check showed

All probes ran in a copy of my own (`git archive 8db0a381b7`, `bun install --frozen-lockfile`), outside the tree.

- Baseline: `bun --bun vitest run --project unit` 91 files, 570 passed; `effect-tsgo -b` exit 0.
- Row codecs (`packages/schema/schema-row-codec.ts`, `schema-model.ts`, `schema-field.ts`), probed over chat's models:
  - `makeUpdate` rows: queued and started `{id, updatedAt, status}`; completed adds `assistantMessageId, usage`; failed adds `failure`. No column only the insert sets is written.
  - `encodeInsert(Run)` holds `null` for each never-filled column and the record's own id and times; Chat and Message inserts leave `run` out.
  - `generateMinted`: Chat and each Run variant `{createdAt, id, updatedAt}`, UserMessage `{createdAt, id}`.
  - A started row carrying a `failure` dies on decode (`Expected null, as this variant never fills the column`); a completed record relabelled `queued` dies in `encodeInsert`. No `Option`, `null`, id or date coded wrong.
- Where and filter (`kernel/data/data-where.ts`, `packages/db/db-filter.ts`): none becomes `{ isNull: true }`, list items are encoded, a range keeps both bounds, an empty filter renders `false`. Each held by a case (mutations below).
- `DbTransaction.run` (`packages/db/db-transaction.ts`): only its doc changed in the range.
- Settings writer (`packages/config/writer/config-writer.ts`): temp file at 0600, the write uninterruptible, removal on error with a Warn; its 13 unit cases pass in the copy, among them the interrupt before the rename and the property over 25 runs read back by Bun and Effect. The two open edges (an interrupt at the rename, the Warn for a file never made) are `Later` lines. `.gitignore:24` ignores a leftover `.env.*.tmp`.
- Queues (`packages/aws/queue/queues.ts`, `message-queue.ts`, `queue-error.ts`): `Effect.partition` answers `[excluded, satisfying]` at the pin, so `buildConsume`'s `([, batchItemFailures])` reads the right side; `layerSend` names the queue it sent to (`queues.ts:340`). No drop or double found in the range's code; HD1 is in the unchanged poll.
- Table and migration against the models: on a Postgres 18.7 container of my own, `migration.sql` of `20261222142056_init` applied with exit 0, then twelve statements:
  - accepted: a plain queued Run, queued to started, started to completed with reply and usage, a new queued Run after it, two failed Runs with a failure in one chat;
  - refused: a second active Run (`runs_chat_id_active_index`), a started Run holding a failure and a failed one without (`runs_failure_check`), a completed one without usage (`runs_usage_check`), a completed one holding a failure (`runs_failure_check`), a completed Run failed over (`runs_assistant_message_id_check`), the old word `done` (enum).
  The checks match the four variants in both directions.
- Stated types: `effect-tsgo -b` passes; I found no type stated wider than its body in the changed files. `InsertOf`'s laxness and the partial input of `makeUpdate` are `Later` lines, not raised.
- Tests that stay green over a broken body: 16 mutations over the codec, the minted keys, `SchemaField.Never`, the where, the filter, the codec's decode failure, the toggle and the config fields, each over the whole unit project: 15 red, 1 survivor (HD3).
- Library facts read at the pin: `Schema.toTaggedUnion` (`repos/effect/packages/effect/src/Schema.ts:6502-6514`) assigns onto and returns its argument, so `SchemaUnion.toTagged` adds nothing at run time; `Effect.partition` as above.
- Callers read: chat's three repositories, user's and the price's repositories, the three use cases' `runs.update` calls, `apps/queues/queues.ts`, `apps/workers/workers.layer.ts`, `runtime/apps/workers.app.ts`, `runtime/templates/lambda-worker.template.ts`. No caller hands a codec or a queue anything its new signature reads wrong.

## Against the ticket's goals

- Illegal states unrepresentable, down to the stored row: met. `SchemaField.Never` (`packages/schema/schema-field.ts:11`) and the three checks (`kernel/data/chat/run.table.ts:62`) refuse the same rows, by the codec probe and the Postgres probe.
- "No new table or column: the one change of the schema is the values of the Run's status, with its checks and the one `init` migration regenerated": met (`kernel/data/migrations/20261222142056_init/migration.sql:2`; the diff changes the enum, two checks and the partial index's predicate).
- Repositories take and answer whole models: met for the shared codec (`packages/schema/schema-row-codec.ts:145`).
- "Preserve existing policies and behavior" and "the code must not change" in the shared parts: partly, by three changes each stated by its step: `QueueError`'s text (`packages/aws/queue/queue-error.ts:9`), the writer's cleanup (`packages/config/writer/config-writer.ts:108`), `ConfigToggle` (`packages/config/config-toggle.ts:13`). The first changes the stored text of a Run whose send failed, from `QueueError: ` to `QueueError: a send to the queue &lt;name> failed`, where the Intent says "the stored text of a failure stay[s] the same"; L8's Shape states it (`lab.md:3716`), so it is decided and not raised, only named here for the owner.
- The experience applied to packages, kernel, runtime: partly. Packages (L8) is in the range; kernel and runtime (L9) are not, and HD2 is its row.

## Left as I found it

The tree is clean at `8db0a381b7` (`git status --short`: 0 lines); I edited and committed nothing. I started one container, `hd-probe-8db0a-pg` (no port published), and removed it by that name; I removed my scratch directory by its one path. No e2e, no `make` target, no AWS or emulator call, no `.env` read.

Not judged: every `__e2e__` file of `packages/` and `kernel/` and chat's repository e2e (read, not run: they need the emulator and the stack's setup, which my limits forbid), so the repositories' statements against a real database are read only, and the migration was applied by `psql`, not by `DbMigration.apply`; `make check` not run; `kernel/data/migrations/20261222142056_init/snapshot.json` (not read); `runtime/common/app-env.ts` (read :40-100 only); `scripts/worktree/worktree.service.ts` (read :140-195 only); the Lambda's `consume` on a real event source and anything floci decides.

### rules-chat

Rules pass RA over `git diff 4e31a77c48 8db0a381b7 -- application/core` (110 files), worktree ``, HEAD `8db0a381b7`. All paths below are under `application/core/chat/` unless they start elsewhere.
Seen: `make review-rules PATHS=&lt;changed files>` listed 46 rule files; `bun --bun vitest run --project unit application/core/chat/__tests__`: 27 files, 199 passed. No integration case was run and no probe copy or container was made.
The not-landed texts of `research/l11/domain-acts-rules-v5.diff`, `research/l4/usage-rules-v12.diff` and `research/l6/user-identity-rules-v7.diff` were read as the binding ones.

## Findings

- `__e2e__/infra/data/chat.repository.e2e.ts:157` — RA1 — `case-owns-its-environment` ("A clock is moved only in a case about a delay or an expiry, inside that case") — strict — Eleven `TestClock.adjust('1 second')` sit in cases about a stored order, a newest Run or a renewed `updatedAt`, none about a delay: `chat.repository.e2e.ts:157,178,181,289`, `message.repository.e2e.ts:136,209,235,281`, `run.repository.e2e.ts:296`, `__tests__/use-cases/ask-message.use-case.test.ts:170`, `__tests__/use-cases/retry-message.use-case.test.ts:133`. The range wrote all of them: `git grep -n "TestClock\.\(adjust\|setTime\)" 4e31a77c48 -- application/core/chat` lists five moves, all in the adapter's retry cases and the replier's slow-reply case. L4's review held the same clause strict for usage (RU1) and named `chat.repository.e2e.ts:157` as outside its range. Fix: state the times by value (minted values a second apart handed to the factories, or rows seeded as `message.repository.e2e.ts:165-172` already does) and drop the moves. The other end, on the owner's word: an Applicability detail, since each case has its own `TestClock` and the rule's Purpose (one case reaching another) is not at stake. The moves at `ask-message.use-case.test.ts:432`, `retry-message.use-case.test.ts:257` and `reply-to-message.use-case.test.ts:205,207` are about a delay and stand.
- `infra/data/chat.repository.ts:96` — RA2 — `difference-ends-in-rule-or-code` ("Until its end is made, the difference is an item of the open work the project's instructions name, naming each rule and each place") — strict — The three differences that `lab.md:5125` leaves "for him, rule edits (none landed)" are in no `## Later` line and in no not-landed diff. They are: (1) `chat.repository.ts:96`, a missed update fails the typed `ChatNotFoundError`, which `use-cases/title-chat.use-case.ts:62` lets end as a skip, against `write-names-its-rows` ("it fails as a defect, which no caller catches", strict), by the Shape's Decision 9; (2) `chat.repository.ts:93` and `infra/data/run.repository.ts:73` spread the caller's where with the key, against `storage-crossed-in-one-place` ("Nothing between the caller's where and the storage's filter copies, picks or tests the where's fields"); (3) `__tests__/testing/chat-repository.test-fake.ts:112`, `stubMessageRead` compares the where's author, against `double-is-the-plainest-for-its-job` ("No double interprets a query", strict). Shown: `grep -n 'write-names-its-rows\|storage-crossed-in-one-place\|stubMessageRead' lab.md` from line 8331 gives only line 8432, on usage's answers; a grep of `research/l11`, `l4` and `l6` `*.diff` for the three promised texts gives nothing. Fix: one `Later` line per difference naming its rule and place, or the three texts added to the rules diff that lands with L11 on the owner's word. The code is not asked to change.
- `domain/run/run.model.ts:57` — RA3 — `error-carries-what-its-readers-read` ("Its text is a sentence that names that record key, by a getter … `message` for an operator, a wire error included") — form, on code the range left (it edited only the class's doc comment) — `RunActiveError { id }` has no `message` getter. Neighbours that have one: `domain/run/run.model.ts:38` (`RunNotFoundError`), `domain/run-limit/run-limit.model.ts:15` (`RunLimitReachedError`, also a refusal on the wire), `domain/chat/chat.model.ts:27`, `domain/message/message.model.ts:16`. Fix: `override get message() { return \`Run ${this.id} is queued or started\` }`; a getter is not encoded, so the wire keeps its shape. Weak: `lab.md:2142` left `IdentityUnknownError` without a text ("nobody asked"), and `docs/knowledge/roadmap.md:652` already lists `RunNotRetryableError` (`run.model.ts:63`) under errors without context, so this may end as one more roadmap line.

## The `[D:ai]` lines of the Notes, by tag

against intent:
- `lab.md:5138` (a title job whose chat was renamed is skipped at once). Follows Decision 9 and `write-names-its-rows` ("A typed answer to a lost race is added behaviour, outside this rule"). Intent `lab.md:23`, "Preserve existing policies and behavior", and part 394 pull the other way. No harm seen in the code: `use-cases/title-chat.use-case.ts:60-63` keeps the user's title either way.
- `lab.md:2482` (a service of `identity` calls `RegisterUserUseCase`). Follows `command-runs-in-its-use-case`; Knowledge parts 75 and 77 ("a use case is the top level of execution") pull the other way and name no rule line.

pull: none.

open:
- `lab.md:5117` (one insert body for three repositories, not built). No line asks for it: `minimal-inside-each-unit` lets copies that differ in a value merge without a proposal, and does not require it. Needs: the owner's word on a new unit of `packages/schema` the Shape does not name (cost, taste).
- `lab.md:5125` (three rule edits). Each end edits a rule, which `difference-ends-in-rule-or-code` gives to the owner's word. Part (1) is decided as code by Decision 9; its rule text is owed. See RA2.
- `lab.md:1941` (Design and Outside did not run on L4's build). No rule line; needs the owner's order (cost). This `review all` now reads that code.

decided:
- `lab.md:5099` (the act made twice around the limits' check): `lab.md:8579`, "a chat's own refusal comes before every limit" (part 177), with Intent `lab.md:23`. Code at `use-cases/ask-message.use-case.ts:92-94`; the cases at `ask-message.use-case.test.ts:432` and `retry-message.use-case.test.ts:257` hold the stored time. No harm seen.
- `lab.md:5111` (`Chat` loses the constructor defaults of `context` and `title`): `absence-spelled-by-its-kind` ("a value always present is a required field"), and `two-rules-pull-apart` step 3, the lost column being the one concrete harm.
- `lab.md:5190` (L11 built in a worktree of its own): `destroy-or-expose-only-on-the-owners-word` ("no command that removes or recreates a stage … the session did not create").
- `lab.md:5314`, `:5327`, `:5334`: replaced by `lab.md:5361` ("Its three questions replace the three `[D:ai]` above") and the owner's names of parts 392 to 394.
- `lab.md:1273` (the whole-model update not taken): replaced by part 383 and v5's `update-takes-the-record-just-read`.
- `lab.md:1326` (`LlmPriceFields` and `LlmModelPrice` one type): `minimal-inside-each-unit`, copies that differ in nothing merge without a proposal.
- `lab.md:1838`, `:2447` (the stacked branches of L4's usage and L6): part 394, a branch and a PR a step, each on the one before.
- `lab.md:1880` (each price updated under its own time): `concurrent-rule-is-a-guard-in-the-write`, with v12's Applicability on `updatedAt` as the condition.
- `lab.md:1886` (`LlmPriceChanges.diff`): `verb-marks-the-kind-of-work` (`diff(wanted, stored)`) and v12's `&lt;Model>Changes` line.
- `lab.md:1891` (commits 2 and 4 are `:bug: fix`): `.claude/CLAUDE.md`, "`:recycle:` refactor (no behaviour change)".
- `lab.md:1946` (a sixth change an operator can see): follows parts 287 and 333; a consequence reported, no pick of its own.
- `lab.md:2474` (`insertCredential` answers nothing): `two-rules-pull-apart` step 4, the side the code already takes, against a form clause; `lab.md:8432` holds the other side.
- `lab.md:2542` (`recognise` stays on `IdentityAuthenticator`): `two-rules-pull-apart` step 4, neither loss a concrete harm; a `Later` line holds `RecogniseUserUseCase`.
- `lab.md:3856` (`makeUpdate` states its answer through `Written`): `composed-function-states-its-type` and part 355.
- `lab.md:1360` holds no pick of its own, only a mention of the one at `:1273`.

## Each rule file and `CLAUDE.md`

- `tests/verdicts.md`: RA1.
- `rules-for-rules/rules-for-rules.md` (`always/`): RA2.
- `effect/errors.md`: RA3.
- `tests/effect.md`: none new. The `Later` line on rows read back and compared by `assert.deepStrictEqual` names three places; the same form also stands at `chat.repository.e2e.ts:184,204,297,382`, `message.repository.e2e.ts:148,228,238,262,284` and through `run.repository.e2e.ts`. Same line, more places, not raised again.
- `tests/cases.md`: none. The two `for (const error of …)` loops (`chat.repository.e2e.ts:359`, `message.repository.e2e.ts:264`) run over a case's own checks, not around a test.
- `tests/backend.md`: none. The active-Run index has its constraint case at `kernel/data/__e2e__/chat/run.entity.e2e.ts:105`, so `run.repository.e2e.ts:186,238` may assert the kind of the outcome alone.
- `tests/doubles.md`: none new (`stubMessageRead` is RA2's third place; `chat-queue.test-fake.ts:31` is in `Later`). `tests/levels.md`, `tests/source.md`: none.
- `data/models.md`, `data/repositories.md`: none new, both read with v5's text (the where's spread and the typed miss are RA2's places; the `DbQuery.orDie` wrap and the `updateGiven` dispatch are in `Later`). `data/tables.md`: none; no table is in this part.
- `principles/` `arguments`, `business-rules`, `choices`, `comments`, `deliveries`, `deployed-names`, `failures`, `flows`, `functions`, `imports`, `module-edges`, `module-flows`, `modules`, `names`, `records`, `services`, `simplicity`, `steps`, `units`, `words`, `writes`: none. What looked like breaks was pre-existing at the base (`Arr.getUnsafe(rows, 0).count`, the comments of `services/run-limiter.ts:38,43`), allowed by an Applicability (the early return at `use-cases/reply-to-message.use-case.ts:88`), decided by L11's Shape, or a `Later` line.
- `effect/` `functions`, `layers`, `modules`, `schemas`: none. `typescript/typescript.md`: none.
- `always/always.md`: none; no library fact of this part was found unchecked. `rules-for-rules/layers-and-form.md`, `set-and-loading.md`: none; they bind `application/core/chat/CLAUDE.md` alone here.
- `workflow/commits.md`: none on subjects. All 73 subjects of `git log 4e31a77c48..8db0a381b7 -- application/core` match the gitmoji and type pairs and stay within 50 characters past the prefix, by a pattern. Bodies: inconclusive, three sampled, each with `Refs:`.
- `workflow/commit-scope.md`: inconclusive; the 73 commits were not each rebuilt to see them green.
- `workflow/pull-requests.md`: inconclusive; no PR text was given.
- `workflow/agents.md`: inconclusive; the range shows no spawn.
- `workflow/toolkit.md`: inconclusive; whether the owner was asked about replays after the new `application/core/chat/CLAUDE.md` is not visible in a diff.
- `.claude/CLAUDE.md`: none. `application/CLAUDE.md`: none beyond the lines the three not-landed diffs replace (decided, not raised).
- `application/core/chat/CLAUDE.md`: none. New in the range; L3's rules review read it whole (its R3, fixed by `8e827643c6`). Its facts still hold at HEAD: `infra/adapters/chat-assistant.llm.ts`, with `reply`, `summarise` and `proposeTitle`.

## The ticket's goals this part touches

- Repositories take and answer whole models: met (`infra/data/chat.repository.ts:39`, `run.repository.ts:38`, `message.repository.ts:73`).
- No domain unit named `…Aggregate`, `…Service` or for its use case's act, and the owner's names: met (`domain/message/message-admission.ts:12`, `domain/run/run-retry.ts:16`, `domain/run/run-pickup.ts:24`, `domain/chat-context/chat-context-cutter.ts:24`). `LlmUsagePricing.createLlmUsage` is outside this part.
- A Run of four variants by status, a message of two by author, the moves typed: met (`domain/run/run.model.ts:99`, `domain/message/message.model.ts:37`, `domain/run/run-factory.ts:44`).
- A refusing act is a check and a pure build the use case composes: met (`use-cases/ask-message.use-case.ts:76`).
- "The code must not change": partly. Three behaviours differ, each named in the Notes: the title job's skip (`use-cases/title-chat.use-case.ts:62`), a chat's missed update typed (`infra/data/chat.repository.ts:96`), the act made twice (`use-cases/ask-message.use-case.ts:92`).
- The rules and the code say one thing: partly. The three diffs are not landed (decided), and RA2's three differences have no recorded end.
- Tests keep the rules as the code does: partly (RA1).

Not judged: the unit tests under `__tests__/controllers`, `__tests__/domain`, `__tests__/infra`, `__tests__/services` and `__tests__/use-cases` were searched by pattern for what the strict test clauses name (a clock move, a failure compared by class, tag or message alone, a hook, a loop, a doubled inner unit, a `run*` call) and read only around each hit, not line by line; `__e2e__/infra/data/run.repository.e2e.ts:1-30,130-160` not read; the files the range deleted (not at HEAD; their removed cases were left to the step reviews that settled them); the bodies of the 73 commits beyond three sampled.

### rules-modules

RB — Rules pass over `git diff --name-only 4e31a77c48 8db0a381b7 -- application/supporting application/generic apps` (84 paths: usage, user, identity, apps), read at HEAD `8db0a381b7` in . Two findings, both form, both in apps and both already drawn by L10's Shape (lab.md:4592), so marked `for L10`. Usage, user and identity: no finding.

How it was judged: `make review-rules PATHS=…` for the three groups gave the rule lists below; every listed rule was read whole, with `.claude/CLAUDE.md`, `application/CLAUDE.md`, `apps/CLAUDE.md` and the three not-landed rule diffs by their new text (`research/l11/domain-acts-rules-v5.diff`, `research/l4/usage-rules-v12.diff`, `research/l6/user-identity-rules-v7.diff`). Every changed production file was read whole with its callers, and each changed test but the parts named under Not judged. No test was run; nothing in the tree was changed; no temp directory or container was made.

## Findings

- `apps/rest-api/index.ts:2` — `module-publishes-a-small-surface` ("gains a name only when a reader of that kind takes it") — form — for L10: the entry still exports `ApiChat`, whose one outside reader, `apps/api/chat/chat.mapper.ts`, this range deleted; shown: `git grep -n -w -e ApiChat -- . ':!docs' ':!repos' ':!*.json'` lists only `apps/rest-api/chat/chat-api.model.ts:23,25,26`, `apps/rest-api/chat/chat.http.ts:22,27,28,32,38`, this line and the generated client — export `ApiRun` alone, as lab.md:4592 draws it.
- `apps/rest-api/chat/chat-api.model.ts:17` (and `:26`) — `minimal-inside-each-unit` (dead code: "a type that no production path … reads") — form — for L10: `export type ApiRun` and `export type ApiChat` are read by nothing; shown: `git grep -n -w -e ApiRun -- . ':!docs' ':!repos' ':!*.json' ':!apps/web/shared/api.generated.ts'` gives value uses alone (`chat.http.ts:72,82`, `chat-api.model.ts:24,29`, `apps/e2e/api/chat.e2e.ts:19,52`), and the `ApiChat` grep above gives value uses alone — drop both aliases, as lab.md:4592 says ("the types `ApiRun`, `ApiChat` … go").

No neighbour pair stands against either: `Identity`, `IdentityMiddleware`, `SchemaErrors`, `RequestInvalidError`, `Api` and the value `ApiRun` each have an outside reader (`git grep "from '@app-template/rest-api'"`).

## Rule files and CLAUDE.md, each with its result

- `.claude/CLAUDE.md` — none. Suffix list, service keys (`@app-template/&lt;path>/&lt;Name>` on all 14 services of the three modules), `Context.Service` + `Layer`, tagged errors and `Schema`/`Model.Class` models hold. Value schemas in `.model` files stand with at least two agreeing neighbours, not raised.
- `application/CLAUDE.md` — none beyond the lines already decided (its Store and entity lines, which the L4 and L6 rule diffs replace).
- `apps/CLAUDE.md` — none. Its one changed line (the web's `/config` import in `vite.config.ts` alone) states a fact by stable anchors, matches `apps/web/vite.config.ts:6-7`, and the file holds 58 lines; the checks of `rules-check` on that line (layer, anchor, limit, earns its place) pass. `apps/rest-api` imports only `effect` and the chat's model entry; `apps/api/chat/chat.handler.ts` reads only the chat's entry and the contract.
- `always/always.md`, `always/rules-for-rules.md` — none.
- `data/models.md`, `data/repositories.md`, `data/tables.md` — none, read with the not-landed text: `insert`/`update` take one record or a list by overloads and answer in kind, `getOne` fails typed, the price's update is guarded by the `updatedAt` it was read with. `insertCredential`'s raw row and void answer are decided (L6 Decisions 4 and 5, and Later).
- `effect/errors.md`, `effect/functions.md`, `effect/layers.md`, `effect/modules.md`, `effect/schemas.md` — none. The `yield* DbQuery.orDie(db…)` form and the `updateGiven` dispatch stand in chat's three repositories as in usage's and user's (Later holds both); `Schema.toTaggedUnion` on `ApiRun` is a Later line.
- `principles/arguments.md`, `business-rules.md`, `choices.md`, `comments.md`, `deliveries.md`, `failures.md`, `flows.md`, `functions.md`, `imports.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `names.md`, `records.md`, `services.md`, `steps.md`, `units.md`, `words.md`, `writes.md` — none, but `imports.md` (RB1). Each handler makes one call (`apps/api/chat/chat.handler.ts:16-66`); the delivery tails settle by tag and let a defect through (`apps/queues/chat/reply-to-message.handler.ts`); usage's checks are `Result`s (`llm-usage-totals-policy.ts:18,36`); the refresher's writes commit in one transaction after its reads.
- `principles/simplicity.md` — RB2. The list overloads of the repositories with no production caller are what the not-landed repository rule asks for, not dead code.
- `principles/deployed-names.md` — none: the endpoint `retryRun`, the route `/chats/:chatId/runs` and the queues' names are as at the base.
- `tests/backend.md`, `cases.md`, `doubles.md`, `effect.md`, `levels.md`, `source.md`, `verdicts.md` — none. The handlers' tests double only the services the handlers call (`Layer.mock`); new cases compare the wire by keys (`apps/api/__tests__/chat/chat.handler.test.ts:441-495`); the removed cases of usage's Stores are named with the case that holds each claim in the messages of `2b5dc0c63f` and `15fb83128c` (read).
- `typescript/typescript.md` — none (overloads are call signatures of one object type; pure functions are statics of their group).
- `deploy/deploy.md` — none: the range acquires nothing with a finalizer outside a test case's scope; usage's two settings are the owner's per-stage keys, outside `alchemy-stack-value-not-read-at-plan`.
- `rules-for-rules/layers-and-form.md`, `rules-for-rules/set-and-loading.md` — none, on `apps/CLAUDE.md`'s changed line.
- `workflow/toolkit.md` — inconclusive: whether the owner was asked about replays after the `apps/CLAUDE.md` line landed is not in the range's files.
- `workflow/commits.md`, `workflow/commit-scope.md` — inconclusive: of the 18 commits that touch this part only the subjects (all in the template's form) and two bodies were read.
- `workflow/pull-requests.md`, `workflow/agents.md` — inconclusive: no PR text and no spawn is in the range's files.

## Raised by nobody here because already decided (checked, not findings)

- `retryRun`'s name, the text limit counted by `Schema.isMaxLength` (`apps/rest-api/chat/chat.http.ts:59,63`) and the ask's answer type: rows of L10's Shape on the owner's word.
- `UserReader` as a forwarder, the refresher opening a transaction, `prices.getOne` settled into the default prices, `LlmPricePage.decode` failing with a text: L4's and L6's reviews and Decisions.
- `Arr.getUnsafe(rows, 0)` in `LlmUsageRepository.sum` (`llm-usage.repository.ts:99`) was at the base and agrees with `application/core/chat/infra/data/run.repository.ts:110`.

## The ticket's goals, for this part

- Repositories take and answer whole models: met (`application/supporting/usage/data/llm-price.repository.ts:27`, `llm-usage.repository.ts:59`, `application/generic/user/data/user.repository.ts:27`).
- No domain unit named `…Aggregate`, `…Service` or for its use case's act; `LlmUsagePricing.createLlmUsage`: met (`application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:40`).
- An act that can refuse is a `Result` check: met (`application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:18`).
- Stores and entity files gone: met in usage and user (`application/supporting/usage/index.ts:1`, `application/generic/user/index.ts:1`).
- `UserChatController` is the user's one way in: met (`apps/api/chat/chat.handler.ts:11`).
- The wire carries the newest Run in place of `state`, a Run only its variant's keys: met (`apps/rest-api/chat/chat-api.model.ts:16`).
- Routes, queues and refusals stay the same: met (`apps/rest-api/chat/chat.http.ts:63`).
- The chat's experience applied to the other modules: partly; usage (L4), user and identity (L6) are built, apps (L10) is drawn and not built (lab.md:4592), which is where RB1 and RB2 end.
- "The code must not change, restructured a little": partly; two `:bug: fix` commits change what an operator sees in usage (`2b5dc0c63f`, `15fb83128c`), each named in its message on the owner's answers, so decided and not raised.

Not judged: `apps/rest-api/openapi.json` and `apps/web/shared/api.generated.ts` (generated, held by `api-client-check`); the deleted files (nothing stands to judge; what they held is the Intent pass's); `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:140-383` (read by its cases and assertions only); the bodies of 16 of the 18 commit messages; no test was run.

### rules-shared

Rules pass RC — range 4e31a77c48..8db0a381b7 over packages, kernel, runtime, docs/knowledge, .claude, Makefile (102 files). Tree read only; nothing edited. Worktree: 

Result: no strict break in the code of packages, kernel or runtime. Five findings: two doc lines false at HEAD, one form nit in new code, one scope nit in a rule file, one stale-comment set already drawn for L9.

Findings
- `docs/knowledge/glossary.md:498` — the Combining group entry links `.claude/rules/principles/business-rules.md#act-that-refuses-is-one-static`, a rule no file under `.claude/rules` holds at HEAD (it exists only in `research/l11/domain-acts-rules-v5.diff`); lychee runs `--offline`, so `make link-check` does not see the fragment — a reader following the link → the top of the file, no such rule — shown: `git grep -n 'act-that-refuses-is-one-static' -- . ':!docs/tickets' ':!repos'` prints only glossary.md:498 — land the L11 rule diff before the lab's close (it applies clean at HEAD, see checks), or keep the line in `Later` until it lands.
- `packages/schema/schema-model.ts:26` — `effect-module-for-the-shape`, the types clause ("a named type alias whose own expression is a `Pick` … wrapped in `Types.Simplify`") — form — `export type Minted&lt;M> = Pick&lt;…>` is the one bare `Pick` alias of the code (written by L11.2); neighbour that took the rule's side: `packages/schema/schema-row-codec.ts:88` (`Written`), no neighbour against — wrap it: `Types.Simplify&lt;Pick&lt;M['Type'], MintedKeys&lt;M> & keyof M['Type']>>` (the fix's compile is not run).
- `docs/knowledge/roadmap.md:1013` (and `:1121`) — both name `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts`, which L1 moved; the lines are older than the range and the range made them false — shown: `git ls-files 'application/core/chat/__tests__/adapters/*'` prints nothing, the file is `application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts` — write `__tests__/infra/adapters/` in both lines (Later holds other roadmap anchors, not these two).
- `.claude/rules/tests/backend.md:2` — `rule-loads-where-it-can-be-broken` ("globs over every kind of file where any of its rules can be broken, read from each rule's Requirement as well as its Subject") — strict — the scope names the repositories' folders (`application/*/*/data/**`, `infra/data/**`, the second added in this range) but neither `application/*/*/use-cases/**` nor `services/**`, while the Subject names a transaction's atomicity and the Requirement, since L4.38, the service or use case that runs the flow; the gap predates the range, which touched the block and widened the Requirement — add the two globs, or state in the rule why the unit that opens the transaction is outside (the owner's word: it edits a rule).
- `kernel/data/chat/run.table.ts:106` (with `chat.table.ts:45`, `message.table.ts:47`) — for L9 — `comment-says-why` ("A comment a change makes wrong was restating code: it goes") — form — the three docs name the chat's entities, which this range deleted (`git diff --name-status … -- '*.entity.ts'`: six `D`, only `kernel/data/file/file.entity.ts` left); neighbour already corrected: `kernel/data/user/user.table.ts:34` — L9's Shape row 13 ("three stale docs go") holds the fix; nothing to add now.

Checks run, and what each showed
- `make review-rules PATHS=&lt;the changed code files>`: 49 rule files; each read whole, with `packages/CLAUDE.md`, `kernel/CLAUDE.md`, `runtime/CLAUDE.md`, `.claude/CLAUDE.md`.
- `wc -l` of every rule file and `CLAUDE.md`: all within 120 (`.claude/CLAUDE.md`, `application/CLAUDE.md`, `data/models.md`, `tests/cases.md` at 120).
- The three not-landed rule diffs (`research/l11/domain-acts-rules-v5.diff`, `l4/usage-rules-v12.diff`, `l6/user-identity-rules-v7.diff`) applied in that order on a temp copy of HEAD: each `git apply --check` clean; after them every file stays within 120, no doc link to a rule is dead, and no file names the removed id `update-writes-only-what-it-changes`.
- Names in `docs/knowledge`: 124 PascalCase names and 69 `Class.member` pairs of the lines the range added, and 150 pairs of the nine files whole (roadmap aside), each looked up in the code: none missing but pattern and library names.
- Rule ids in backticks across `.claude`, the `CLAUDE.md` files and `docs/knowledge` against the 145 `###` ids: none stale. Rule links with a fragment: one dead (the first finding).
- `bun --bun vitest run --project unit packages kernel`: 18 files, 132 tests passed.
- Migration: one folder, `kernel/data/migrations/20261222142056_init`, its diff the Run's status words alone (enum, two checks, the partial index).

Rule files, each with its findings
- `always/always.md`, `always/rules-for-rules.md`: none.
- `rules-for-rules/layers-and-form.md`: none (the new blocks of `tests/levels.md` and `red-test-questions-the-code-first` hold one trait each, name no path or project symbol, and their borders with `cases.md`, `backend.md`, `doubles.md` are stated on both sides).
- `rules-for-rules/set-and-loading.md`: the `backend.md` scope finding; limits none.
- `principles/` arguments, business-rules, choices, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, names, records, services, simplicity, steps, units, words, writes: none on this range (the lines the not-landed diffs replace are decided and not raised).
- `principles/comments.md`: the kernel comments, for L9.
- `effect/modules.md`: the `Minted` alias. `effect/errors.md`, `functions.md`, `layers.md`, `schemas.md`: none.
- `data/models.md`, `repositories.md`, `tables.md`: none (the status check and the hash check each have their edge cases in `kernel/data/__e2e__`; not run).
- `tests/backend.md`: its own scope, above. `tests/cases.md`, `checks.md`, `doubles.md`, `effect.md`, `levels.md`, `source.md`, `verdicts.md`: none beyond what L8's review decided and `Later` holds (`schema-union.test.ts`, `encodeRow`).
- `typescript/typescript.md`, `deploy/deploy.md`, `ui/screens.md`: none.
- `workflow/commit-scope.md`, `commits.md`: none on the files; messages not judged here. `workflow/pull-requests.md`, `workflow/agents.md`: inconclusive, no PR or spawn is in a diff. `workflow/toolkit.md`: `toolkit-replays-on-the-owners-word` inconclusive, the owner's word on the replays is in Knowledge, not in the range.
- `packages/CLAUDE.md`: none (`./ui/config` is a folder with its `index.ts` and its `exports` entry; a package reaches another by its entry, as `packages/aws/queue/message-queue.ts:5` and `packages/config/config-fields.ts:11` do). `kernel/CLAUDE.md`, `runtime/CLAUDE.md`, `.claude/CLAUDE.md`: none beyond the decided lines.
- `.claude/skills/lab/{SKILL,review,step,init,branches}.md`, `.claude/agents/*.md`, `.claude/skills/rules-check/SKILL.md`: none; each rule is named by its id, never by its file's path; `.claude/settings.json` is the owner's round L2.80.

Seen and not raised, as decided: instruction lines the three diffs replace (`kernel/CLAUDE.md:28`, `application/CLAUDE.md` Store lines, `review.md:60`); every `Later` line (`queues.ts:74`, the WORKAROUND notes, `InsertOf`, `schema-union.test.ts`, `tooling.md:114`, `testing.md:79`); L8's I1, H1, H2, R1, I2, R2; `config-writer.test.ts:148` (`Effect.runSyncExit` in an arbitrary's filter, the call L8's review read under its old name).

Not judged: `packages/aws/queue/__tests__/{message-queue,queue-poll,queues}.test.ts`, `packages/schema/__tests__/schema-row-codec.test.ts`, `packages/config/__tests__/config-fields.test.ts` and `kernel/data/__e2e__/chat/run.entity.e2e.ts` past line 140 — searched for the strict test clauses' patterns and read at their failure assertions, not whole; every `__e2e__` file — not run (the brief bars the emulator and I started no Postgres); `docs/knowledge/{ai,architecture,glossary,roadmap}.md` — changed lines checked by name, path, pair and link scripts, not sentence by sentence; commit messages of the range.

### design

Design pass (D) over the lab `chat-domain-unions` on its base: `git diff 4e31a77c48 8db0a381b7`, source only, without `docs/tickets/` and `repos/`.
Tree read:  (HEAD 8db0a381b7). Paths below are relative to it.
Answer in short: the four modules do share one form (a repository over whole models, pure factories and policies behind one combining group, a composer above). It departs from one form in one place, the update's "as read" where, and the cause sits in the kernel. Five findings; none shows a run going wrong.
What I changed: nothing in the tree. One temp copy of my own (`git archive 8db0a381b7`, `bun install --frozen-lockfile`) held the probes and is removed; no container was started.

## Wiring that compiles, and library constructs built by hand

- `kernel/data/data-where.ts:54` (D1, for L9) — `Where.encode` turns a `DateTime` alone into a bare `Date` (type `:21-22`, doc `:74-76`, unit case `kernel/data/__tests__/data-where.test.ts:58`, fact line `application/CLAUDE.md:112`), a value Drizzle takes in no filter: its type admits only a primitive (`repos/drizzle/drizzle-orm/src/relations.ts:1603-1607`) and its runtime reads an object with no entries as no condition (`:2009-2015`) — `Where.encode({ id, updatedAt: &lt;DateTime> })` → SQL `"llm_prices"."id" = $1`, no guard on `updated_at` — shown: probe 1 below — the arm answers `{ eq: Date }`.
  - tsc refuses the bare form today at `DbFilter.encode` and at `db.query.&lt;table>.findMany` (probe 2), so no unguarded write compiles. The cost is what the refusal forced: the price's where is a list of one (`application/supporting/usage/data/llm-price.repository.ts:16-18`, `lab.md:939`), and the not-landed `update-takes-the-record-just-read` teaches that list as the form (`research/l4/usage-rules-v12.diff:13`).
  - Probe 1, `bun run` of a file printing `dialect.sqlToQuery(DbFilter.encode(llmPrices, Where.encode(…)))`: `bare DateTime => "llm_prices"."id" = $1`; `list of one => (("llm_prices"."id" = $1) and ("llm_prices"."updated_at" in ($2)))`; `guard alone => false`.
  - Probe 2, `bun x tsc -b application` with that file: `TS2345 … Type 'Date' is not assignable to type 'unique symbol | RelationsFieldFilter&lt;Date>'`.
  - Probe 3, the same two commands after the two-line change: tsc's one error is `kernel/data/__tests__/data-where.test.ts(65,7): Property 'eq' is missing in type 'Date'`; the probe prints `(("llm_prices"."id" = $1) and ("llm_prices"."updated_at" = $2))`. A list and a range render as before.
- An error a caller never settles: none found. `apps/queues/chat/reply-to-message.handler.ts`, `chat-initialized.handler.ts` and `apps/api/chat/chat.handler.ts` settle each typed error by tag.
- A library construct built by hand: none added by the range. `SchemaUnion.toTagged` wraps `Schema.toTaggedUnion` under a recorded `WORKAROUND` (`packages/schema/schema-union.ts:8`). The `_tag` values built by hand at `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:45,54` predate the range (its diff there swaps the stores for repositories), so not raised.

## Three claims

1. Each new unit follows its neighbour. `LlmPriceRepository`, `LlmUsageRepository` and `UserRepository` follow the chat's three. Divergences:
   - the price's where follows the Run's list, not the chat's pick of the model (`chat.repository.ts:22`): reason D1;
   - the update's answer: the Run decodes `.returning()` (`run.repository.ts:66-80`), the chat and the price rebuild from the input (`chat.repository.ts:98`, `llm-price.repository.ts:68`): no reason recorded that I found (D5);
   - `user.repository.ts:45` reads by `findFirst`, the chat by `findMany` with a limit (`chat.repository.ts:81`): no difference a caller sees;
   - a miss typed in the chat and a defect elsewhere, the credential's row with no model, usage and user composing in services: each decided or in `Later`, not raised.
2. No existing unit has a new unit's purpose. `git grep -n -E &lt;pattern> -- application kernel packages apps`, tests filtered out:
   - `class [A-Za-z]+(Aggregate|Service|Manager|Facade) ` → no output;
   - `class ConfigToggle|ConfigToggle\.` → one class (`packages/config/config-toggle.ts:4`), three users, no toggle left written by hand;
   - `toTaggedUnion|SchemaUnion\.toTagged` → `SchemaUnion` alone, plus `apps/rest-api/chat/chat-api.model.ts:16` (in `Later`);
   - `new Run(Active|NotRetryable|LimitReached)Error\(` → one site each (`chat-policy.ts:21-22`, `run-retry.ts:22`, `run-limit-policy.ts:14`); `new RunStartedError\(` → `run-pickup.ts:36` and `reply-to-message.use-case.ts:88`, as L11's Shape draws it (`lab.md:4853`);
   - `(MessageFactory\.createUserMessage|RunFactory\.(createRetryRun|createFirstRun|moveToStarted)|ChatContextFactory\.createChatContext)\(` → each factory called from its combining group alone, but `createChatContext`, called by a service (D4).
3. Names, by `name-carries-its-role`: `UserChatController`, the three chat repositories, `RunLimiter.ensureWithinLimits`, `ChatContextReader.read`, `ChatContextSummariser.summarise`, the four use cases, `LlmPriceRepository`, `LlmUsageRepository`, `UserRepository`, `UserReader.read`, `RegisterUserUseCase.register`: no break found. `static readonly (createUserMessage|createQueuedRun|startOrAbandonRun|cutIfDue|createLlmUsage)` finds the five names the owner took.

## Changes to the shape, most valuable first

### D1 · Strong · `kernel/data/data-where.ts:54` (for L9)
```ts
- ? Date                                              // :22
+ ? { eq: Date }
- (dateTime) => DateTime.toDateUtc(dateTime),         // :54
+ (dateTime) => ({ eq: DateTime.toDateUtc(dateTime) }),
```
Scenario: a module copies the chat's `Pick&lt;Model, field>` where with a time. Today it meets a Drizzle type error naming no cause and falls back to a list of one. Without the change the kernel keeps a documented, tested form that no query can take.

### D2 · Worth exploring · `application/supporting/usage/data/llm-price.repository.ts:16`
The update's where has three shapes for one meaning, "the value as read": a pick of the model (chat), a list (Run, `run.repository.ts:23-25`), a list of one (price). Every production caller passes one value (five `{ status: [x.status] }`, one `{ updatedAt: [price.updatedAt] }`).
```ts
- export interface LlmPriceUpdateWhere { readonly updatedAt: ReadonlyArray&lt;LlmPrice['updatedAt']> }
+ export type LlmPriceUpdateWhere = Types.Simplify&lt;Pick&lt;LlmPrice, 'updatedAt'>>
- export interface RunUpdateWhere { readonly status: ReadonlyArray&lt;Run['status']> }
+ export type RunUpdateWhere = Types.Simplify&lt;Pick&lt;Run, 'status'>>
- prices.update(price, { updatedAt: [price.updatedAt] })   // llm-price-refresher.service.ts:58
+ prices.update(price, { updatedAt: price.updatedAt })
```
- Shown: with D1's two lines and these, `bun x tsc -b application` leaves no error in source and 16 in tests that pass a list (7 files: the Run's e2e 6, the price's e2e 3, four unit files 6, the kernel's case 1).
- It needs D1 first. It ends the `Later` line on `RunUpdateWhere.status` taking an empty list. It is not the refuted `Pick&lt;ActiveRun, 'id' | 'status'>`: the id stays the model's.
- Cost: the rule's example `{ updatedAt: [order.updatedAt] }` changes with it, on the owner's word; the SQL goes from `in ($n)` to `= $n`.

### D3 · Worth exploring · `kernel/data/llm/llm-price.table.ts:31` (for L9)
`LlmPriceColumns` and `LlmUsageColumns` (`llm-usage.table.ts:77`) are read by one type annotation each, in their own table's e2e (`git grep -n -E '(LlmPrice|LlmUsage)Columns'`: two export lines, `kernel/data/__e2e__/llm/llm-price.table.e2e.ts:7,10`, `llm-usage.table.e2e.ts:9,15`). L9's Shape plans only a `Later` line for them, "after L4 lands" (`lab.md:4309`); L4 is in the base now, so its row 13 can take both with `ChatColumns`.
```ts
- export const LlmPriceColumns = createSelectSchema(llmPrices)
- const sonnet: LlmPriceColumns = {
+ const sonnet: typeof llmPrices.$inferSelect = {     // unverified: not compiled
```

### D4 · Speculative · `application/core/chat/services/chat-context-summariser.ts:45`
The one factory a service calls. The Intent has a pure build composed by a use case, and the not-landed `act-that-refuses-is-one-static` (form) says "An act no policy refuses… is the factory's static, called by the use case"; L11's Shape names the summariser as the caller (`lab.md:4792`).
```ts
- summarise: (userId, cut: ChatContextCut) => Effect&lt;ChatContext, …>
- return ChatContextFactory.createChatContext(remain, compacted)
+ summarise: (userId, toSummarise) => Effect&lt;the summary, …>
+ // reply-to-message.use-case.ts:117: ChatContextFactory.createChatContext(cut.remain, compacted)
```
Claimed, not compiled. Its end may as well be a detail of the rule that names a service as a caller; no run differs.

### D5 · Speculative · `application/core/chat/infra/data/run.repository.ts:76`
```ts
- const written = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))   // then a filter by status, orDie
+ .returning({ id: runs.id }) … Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows))
+ // answers the Run handed in, with what `set` wrote, as chat.repository.ts:98 does
```
Claimed; unverified that no caller needs a value only the stored row holds. Without it a copier chooses between two answers of one method.

## Where the form costs a caller, and where a copier is led wrong

- A model built only to be written, a read made twice: each one I met is decided (the act made twice around the limiter, the chat read again before the cut, a rename as a copy its caller writes) or in `Later` (the title job).
- A unit the form does not need: beyond D3, each is in `Later` (the list overloads, `makeUpdate`'s partial machinery, `InsertOf`, the insert's body in six repositories).
- A copier is led wrong in one place: the where with a time (D1, D2).

## Ticket goals

- Run of four variants by status, a message of two by author: met (`application/core/chat/domain/run/run.model.ts:124`, `message/message.model.ts:51`).
- Each move a factory typed to its variant: met (`domain/run/run-factory.ts:45`).
- Every refusing act a `Result` through one combining group: met. "A pure build a use case composes": met but for D4.
- Total match over a union: met; one `status ===` at `reply-to-message.use-case.ts:88`, drawn so by L11's Shape.
- Use cases one per intention, `UserChatController` the one way in: met (`application/core/chat/index.ts:1`).
- Repositories take and answer whole models (part 383): met in chat, usage and user; the credential's row is the exception, in `Later`.
- No domain unit named `…Aggregate` or `…Service`, the five names taken (parts 363, 389): met.
- "Apply this experience to the other modules, then packages, kernel, runtime" (parts 391 to 394): partly. Usage and user take the repository and the pure domain; they keep the older folders and compose in services (`Later`); kernel, runtime and apps are L9 and L10.
- One form across the modules: partly (D1, D2, D5).
- "The code must not change": D1 and D2 change one SQL operator and no outcome; D3 to D5 change none.

Not judged: tests (the brief's scope); behaviour kept or not (the Hunt and Intent passes); `packages/ui/*`, `apps/web/*`, `runtime/apps/web.app.ts`, `kernel/config/app-env.ts`, `apps/api/api.layer.ts`, `application/supporting/usage/adapters/llm-price-page.client.ts`, the `.claude/` and `docs/knowledge/` files of the range: not opened; `packages/aws/s3/s3.client.ts` and `packages/aws/queue/*`: their diff alone; `research/l3/review-code-pass.md` and `review-rules-build.md`: not opened, so a finding L2's or L3's review already decided may be repeated.
