# Chat domain unions

Flow: lab

## Intent

[N:ai] Rewritten by the main session on the owner's word (`request.md`, part 55), from his parts
1 to 54, a later part over an earlier one.

The chat module states its rules in its types and tells its flows in the business's words:
- A Run is one of four variants by its stored status (`queued`, `started`, `completed`, `failed`). Each spreads one base list of the Run's columns: a column its status fills holds its value, one it never fills is always none.
- A message is one of two variants, by author, each with its Run: a user message its newest Run, an assistant message the completed Run that wrote it. A chat stays one model with its newest Run, if any.
- Each arrow of the life cycle is made under the business's verb (`queue`, `start`, `complete`, `fail` for a Run). A user's act on a chat is a domain service (`ChatAsk`, `ChatRetry`): its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile. Every act of the chat that can refuse is a `Result` check and a pure build, which the use case composes (part 212); `MessageReply` builds the reply's fields and completes its Run (`L2.62`).
- Code branches by a total match over a union, or reads a field of a variant known by type. A Run's next variant is made by the factory of an arrow the life cycle allows: a factory called on any other variant does not compile. The write stores that variant under the id and the status the Run was read in; that its set comes from a factory is held by review.
- Every pure unit that holds a business rule or a model's value sits in `domain/`; a pure helper that holds neither sits beside its callers (part 180).
- The use cases in `use-cases/`, one per intention (`AskMessageUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase`, `TitleChatUseCase`), read in their main function and hand prepared values to their steps, commit the writes that belong together in one transaction, the retry's one insert with none (part 212), and send their events after the commit; the ask and the retry read and check their chat before their first write (parts 143, 161). The limits on an ask and a retry are a line of the use case after its chat's check (`L2.67`, `L2.68`), each recovers its own refused send (`L2.65`), and the reply starts, abandons or fails its Run in one step of its file, `withRun` (`L2.69`), the completion committing with the reply's message in `completeRun`.
- `UserChatController` in `controllers/` is the user's one way in.
- Repositories that answer in rows, a row mapper per record, the queues and the adapter sit in `infra/`.
- The stores, `ChatAggregator`, `ChatState`, `RunState`, the table of moves and the entity files go; `services/` holds the module's inner services (`RunLimiter`, the context's reader and summariser).

Users and operators see three changes. A chat on the wire carries its newest Run in place of `state`, and the UI derives the state from it. A Run serves only its variant's own keys: `assistantMessageId` when completed, never `failure` or `usage`. The status words change, `done` to `completed` and `generating` to `started`, words that fit any table of asynchronous work. The routes, the queues and their names, the refusals, the limits and the stored text of a failure stay the same. One refusal is new: a stored Run whose usage holds a count below 0 dies on its read (`L2.55`). One order changes on the owner's word (part 177): a chat's own refusal (a Run in work, a Run not retryable, 409) comes before a limit's (429) (`L2.68`). One more came unasked with `L2.67` and is kept: a request aborted while the ask or the retry reads or checks its chat stores nothing and sends nothing, where the use case's own read ran on before (the review of `L2.61` to `L2.71`; held by a case since `L2.74`).

> "Move from field checks + Option/if to explicit DDD-style discriminated unions, factories, and exhaustive pattern matching so illegal states are unrepresentable. Preserve existing policies and behavior."

No-gos: No chat union; no message variants by status, and no `DraftMessage`. No events in the domain, no event sourcing, no port. No new table or column: the one change of the schema is the values of the Run's status, with its checks and the one `init` migration regenerated. No generic table of asynchronous work in this lab. No other module remodelled before L4 (part 193); until then a file outside the chat module changes only where the remodel needs it. No tests of types alone. No edit of a rule or a `CLAUDE.md` line before the code is accepted. No chat examples in the rules.

## Context

The owner's words, verbatim, parts 1 to 29, are in `request.md` beside this file and are the
request of this lab; where a later part answers an earlier one, the later holds. Each answer below
is a researcher's, checked where it says so.

**The idea**

- [A:ai] The references tie a repository, a factory and a transaction to the aggregate ("clusters
  of entities/value objects with a single consistency boundary", "Start from invariants", "Keep
  aggregates small", "Reference other aggregates by ID") and want entities "behavior-focused";
  the union references put the variants on the entity's state and decode a narrowed type at the
  read. Sources: software-architecture-guild.com `domain-model-building-blocks`,
  `modeling-business-domain`; thinktecture.com "discriminated unions … states and variants";
  EffectPatterns at `f3a0da2`; the Medium article read through its RSS feed.
- [A:ai] By "start from invariants" a Run sits inside the chat's aggregate: one active Run a chat
  (`kernel/data/chat/run.table.ts:88-90`), a user message never stored without its Run and a Run
  done only with its reply (`application/core/chat/services/chat/chat-aggregator.service.ts:82-99`,
  `:121-146`). A Run is still read and moved by its own id under the status it was read in
  (`services/run/run-store.service.ts:67-72`).
- [A:ai] Every chat state the code derives reads the newest Run alone
  (`domain/chat/chat-state.ts:20-27`, `chat-policy.ts:12-19`, `run-policy.ts:22-30`); the title and
  the context vary apart from it. Part 4's sketch cannot pick `InitialChat` from `IdleChat` by the
  Run (both take none), and `Schema.Literal(Option.none())` is no literal at the pin
  (`repos/effect/packages/effect/src/SchemaAST.ts:1735`).

**The requirements** (Effect 4.2.1; probes in the session's scratch directory, re-run by a refuter)

- [A:ai] `Model.Union` exists (`repos/effect/packages/effect/src/schema/Model.ts:185`,
  `VariantSchema.ts:701-719`); a union of four `Model.Class` variants decodes a `runs` row by its
  `status` literal with no `_tag`, and refuses a `done` row with no reply. The union has no
  `fields`, constructor or `mapFields`; each of its six variants is a union.
- [A:ai] `Match.tag`, `Match.valueTags` and `Match.typeTags` read `_tag` alone. On `status` the
  type checker refuses a missing arm in `Match.discriminatorsExhaustive('status')`, in
  `Match.discriminator` closed by `Match.exhaustive`, and in the `match` of
  `Schema.toTaggedUnion('status')`, which also gives `guards`, `cases` and `isAnyOf`.
- [A:ai] A move typed by variant (`(run: QueuedRun) => …`, or over
  `Schema.Struct.Type<typeof QueuedRun.fields>`) makes `start(doneRun)` a type error, so the table
  of allowed moves (`domain/run/run-move.ts:13-18`) has nothing left to refuse; the write's guard
  on the status read stays a runtime fact.
- [A:ai] `SchemaRowCodec` (`packages/schema/schema-row-codec.ts`) is typed `Model.Any`: on the
  union it fails the type check and `makeUpdate` throws; called on one member it works, and
  `makeUpdate` always stamps `updatedAt` itself (`:119`). Ids and times come from the insert and
  update variants' defaults (`Model.ts:499-501`, `:919-947`), run by the stores.
- [A:ai] A pure decision that refuses is a `Result` (v3's `Either`; `Effect.fromResult` brings it
  into a generator) or an `Effect.fnUntraced` with a typed error and no requirement, today's form
  (`domain/run/run-policy.ts:9-30`); one that cannot fail returns its value. A port is
  `Context.Service<Self, Shape>()(key)` with its layer elsewhere; none exists (`git ls-files
  '*.port.ts'` is empty), and tests replace the repositories by `Layer.mock`
  (`__tests__/testing/chat.test-layer.ts:60-103`).

**The risks**

- [A:ai] No write flow runs load, decide, persist in that order: a Run needs the id its message's
  insert generates (`chat-aggregator.service.ts:87-97`), `start` writes a failure between a check
  and its error (`:112-119`), `complete` builds its move from the reply's generated id (`:140-145`),
  and a reply decides its cut between two calls of the language model
  (`services/facade/chat-replier.service.ts:52-67`).
- [A:ai] The wire: a strict Run drops the `assistantMessageId: null` key every Run but a done one
  serves today, and its schema becomes `anyOf`; a `_tag` field would reach the wire and the rows.
  Guards: `apps/rest-api/__tests__/openapi.test.ts:8-12` and `make api-client-check`. Nothing is
  deployed (`docs/knowledge/roadmap.md:144`), and `apps/web` reads no chat route.
- [A:ai] The database already refuses what the union forbids, by three checks both ways
  (`run.table.ts:62-67`), and holds no row from before them (`docs/knowledge/database.md:392-398`).
  It does not hold the order of moves.
- [A:ai] Outside the module five files change: `apps/rest-api/chat/chat-api.model.ts`,
  `apps/api/chat/chat.mapper.ts`, `apps/api/__tests__/chat/chat.handler.test.ts`,
  `apps/e2e/api/chat.e2e.ts` and the two generated API files. No file outside reads a store or an
  entity. Two fixtures build Runs the database refuses
  (`__tests__/testing/chat.test-fixture.ts:85`, `:106`).
- [A:ai] Events are sent after the commit, a refused send failing its Run
  (`services/facade/chat-messager/chat-messager.service.ts:81-124`); saving them with the state is
  an outbox, which `application/CLAUDE.md:76-78` leaves to the owner.
- [A:ai] Size: 2,136 lines of source and 4,795 of tests in the module, some 400 mentions of a Run.

**The constraints**

- [A:ai] The unions break no rule while a variant's tag and a chat's state are derived at the read.
  The request departs from: `one-owner-per-record` and the Store rows of `name-carries-its-role`
  (the stores go); `repository-question-is-a-where`'s entity (inlined, part 7);
  `status-move-is-a-checked-transition` (typed moves, part 7); `business-rule-is-pure`'s "never the
  model's class"; `operations-grouped-by-meaning` and `one-concept-one-form` (a factory beside
  `<Model>Move`); `effect-module-for-the-shape` and `variation-by-a-closed-key-is-a-total-table`
  (which `Match`, and `Match.orElse`); `no-interface-before-a-second-implementation` (a port);
  `files-sit-with-what-changes-with-them` (`services/facade/`); `minimal-inside-each-unit` (each
  fold of a store, an entity, `ChatAggregator` proposed with the purpose it holds); and the lines
  of `application/CLAUDE.md` on roles, rule groups, the aggregate's writer, `SchemaRowCodec` and
  `data/` (`:38`, `:51-58`, `:73-75`, `:88-97`).
- [A:ai] `usage` and `user` keep stores, entities and rule groups, so an edited rule leaves them
  against it until changed.
- [A:ai] `Model.Class` over a plain `Schema.Class` was decided once, both built and closed (commit
  `02629d1107`); "use case" names a flow over modules (`application/CLAUDE.md`), none exists.

**Settled since, by the owner** (`request.md`, parts 7 to 20; each becomes a `[D]` in Knowledge
with his answer to this file)

- The variants are `Model.Class`; the Run a union on `status`; the message a union by author with
  its Run required, `AskedMessage` its narrowed class; the chat one model.
- Factories make the variants and the pure acts use them, typed by variant; a match is total and
  the union's own; no type-only tests.
- A group per act, named for what it yields; no unit named for the aggregate; events built and
  sent by the use case.
- Repositories answer in rows, the entities inlined, the stores gone; `adapters/`, the
  repositories and `queues/` under `infra/`.
- The rule files are edited in the last step, each departure a `Later` line until then.

**The audit** (four reviewers on the first draft of Fit, then a panel of three compiled designs
and a judge that re-ran them; reports in the session's scratch directory)

- [A:ai] A new record's id is made by its insert variant before any write, so an act decides once
  over stamped values (probe `rev-design-probe/ids-first.ts`).
- [A:ai] A variant's insert row lacks the columns its status forbids, which
  `RunRepository.insert(run: RunColumns)` refuses by type; a repository's row does not type into a
  union, so the decode takes it as `unknown` (probes `audit-probe/c2.ts`, `c8.ts`).
- [A:ai] The start's failure text keeps its first line and loses its stack lines; the tokenizer's
  sizes are equal on every history the code can store (probes `audit-probe/c6.ts`, `c7.ts`).
- [A:ai] Not run: that a Run write without its status guard lets a second delivery overwrite a
  settled Run; that a load inside the transaction keeps the two race cases of
  `apps/e2e/api/chat.e2e.ts:92`, `:277` green.
- [A:ai] The Fit redrawn on the owner's answer was reviewed by Rules, Design and Intent passes and
  revised by their decided findings; the last revision was not reviewed again, and each step's
  Shape is reviewed before its code. A nested Run served through `Model.FieldOnly(['select',
  'json'])` puts its `failure` and `usage` on the wire; a field with its own `json` variant keeps
  them off (the shaper's probe `shaper-fit4/wire2.ts`).

## Fit

**Already there:**
- `AskedMessage` (`message.model.ts:45-52`).
- `isNew` as a pure predicate (`chat-state.ts:24-26`); its one caller is `chat-messager.service.ts:103`.
- The guarded Run write `{id, status}` (`run-store.service.ts:67-72`).
- The table's checks per status and its one-active-Run index (`run.table.ts:62-67`, `:88-90`).
- The newest Run read with a chat (`kernel/data/relations.ts:24-26`).
- A decision union (`llm-usage-pricing.ts:12`, `:41`).
- The two e2e race cases (`apps/e2e/api/chat.e2e.ts:92`, `:277`), and the rival-settles unit case (`chat-replier.service.test.ts:107-118`).
- The web reads neither `state` nor a Run outside `apps/web/shared/api.generated.ts:4`, `:6`.
- The suffixes `.use-case` and `.mapper` are on the list.
- Today the store requires `userId` in the chat's where (`chat-store.service.ts:28`, `:40`).
- `use-cases/`, `controllers/`, `infra/`: none, searched `git ls-files 'application/**/{use-cases,controllers,infra}/**'`.

**Decisions:**

1. **`[Q:ai]` The wire once `ChatState` goes.** It is a contract, a kind never deferred.
   - **What a chat serves.**
     - (a) `run`, the newest Run, on `ApiChat`: the owner's "from latest run".
     - (b) Nothing in place of `state`; the UI derives the state from the newest message's `run`.

     Pick (a). The chat list then shows each chat's state with no message read per chat, and the newest Run is already joined. Cost: a field nothing in `apps/web` reads today.
   - **How the Run reaches the wire.**
     - (a) Derived. Probe `scratchpad/shaper-fit4/wire2.ts`: tsc 0. `bun run` shows each variant's JSON as today: `"assistantMessageId":null` outside `done`, no `failure`, no `usage`. `ApiChat.run` and `ApiMessage.run` carry the same shape. `QueuedRun.insert`'s row keeps all 10 columns.
       ```ts
       // run.model.ts, in QueuedRun, GeneratingRun, FailedRun: a null the wire keeps
       assistantMessageId: Schema.Null.pipe(Schema.withConstructorDefault(Effect.succeed(null)))
       // chat.model.ts, message.model.ts: read with the record, served as its json variant
       run: Model.Field({ select: Schema.OptionFromNullOr(Run), json: Schema.OptionFromNullOr(Run.json) })
       // apps/rest-api/chat/chat-api.model.ts
       export const ApiRun = Run.json.annotate({ identifier: 'ApiRun' })
       export const ApiChat = Chat.json.annotate({ identifier: 'ApiChat' })
       export const ApiMessage = Message.json.annotate({ identifier: 'ApiMessage' })
       ```
       Costs:
       - The OpenAPI's `ApiRun` and `ApiMessage` become `anyOf` 4 and 2, with the served values unchanged.
       - `null` becomes a model field type in three variants, against `absence-spelled-by-its-kind`'s spelling clause (form).
       - `apps/api/chat/chat.mapper.ts` goes.
     - (b) Flat by hand: a `Schema.Struct` of today's keys plus `toApiRun = Run.match(…)`, compiled in `scratchpad/shaper-fit2/api.ts`. Cost: a second shape of the record, against `stored-record-declared-once`, which is strict and needs the owner's word.

     Pick (a).
   - **Files either way:**
     - `apps/rest-api/chat/chat-api.model.ts:3-19`;
     - `apps/api/chat/chat.mapper.ts`;
     - `apps/rest-api/openapi.json` and `apps/web/shared/api.generated.ts`, both regenerated;
     - `apps/api/__tests__/chat/chat.handler.test.ts:485`, `:487`;
     - the e2e's `RunState.isActive` reads (`chat.e2e.ts:5`, `:35`, `:72`, `:214`, `:248`, `:258`, `:294`, `:348`), which compare `run.status` with `ActiveRun.discriminants`;
     - glossary `:119` and `:429`.
2. **Kinds never deferred:**
   - **The owner filter.** Each read by a user requires `userId` in its where by type: `ChatRepository`'s chat select, the message's read and the Run's read. Without it, a call missing `userId` compiles and serves another user's record (`one-unit-per-actor-and-aggregate`, strict).
   - **The nested Run's wire variant**, as in 1.
   - **The guarded move.** `RunRepository.update`'s where requires `status`.
3. **Rules departed** (each ends in L3; all are listed in Later):
   - Writers through the repositories.
   - Typed factories in place of the move table.
   - A move as a plain function.
   - Rows crossed in the mappers.
   - The four folders and the import order.
   - "Use case" for one intention inside a module.
   - The controller fronting the ask and the retry (owner, part 24).
   - The `.service` suffix dropped (owner, part 22).
   - The acts typed over the variants' classes.
   - `null` in three variants.
4. **First of their kind and data model:**
   - `use-cases/`, `controllers/`, `infra/`; the first `.use-case` files.
   - `Model.Union` + `toTaggedUnion`; `Model.Field({select, json})` on a nested record; `nullOnInsert`.
   - `RunFactory`; the row mappers.
   - The Run's four variants, the Message's two, and `AskedMessage`. No table changes.

**Across the layers:**
- `application/package.json:18`: `./chat/queues` → `./core/chat/infra/queues/index.ts`.
- `./chat` (`core/chat/index.ts`) publishes `UserChatController`, `ReplyToMessageUseCase`, `TitleChatUseCase`, `ChatAssistant` and `UserRunLimit`. It does not publish `AskMessageUseCase` or `RetryMessageUseCase`, which are reached through the controller.
- `./chat/domain` drops `ChatState` and `RunState` and adds the variants, `ActiveRun`, `UserMessage`, `AssistantMessage` and `AskedMessage`.
- `./chat/testing`, the `#chat/*` and `#testing/chat/*` imports and the `application/tsconfig.json` references keep their lines.
- The rule globs, added in L1:
  - `data/models.md:4-6`, `data/tables.md:4-6`, `data/repositories.md:4-5`: `application/*/*/infra/data/**`, `…/use-cases/**`, `…/controllers/**`.
  - `tests/backend.md:15`: `…/infra/data/**`.
  - `principles/deployed-names.md:3`: `…/infra/queues/**`.
- `apps/api/chat/chat.handler.ts:4`, `:13-21`, and every handler: they call `UserChatController` alone (`askMessage(identity.userId, params.chatId, payload.text)`, …). `ChatMapper.build` goes.
- `apps/api/api.layer.ts:5`, `:39-40`: `UserChatController.layer` provides both use cases with their limits. `UserRunLimit.layerFromConfig` (`:65`) stays.
- `apps/api/__tests__/testing/api.test-layer.ts:5`, `:35-36`, `:54-55`: the `messager` mock goes.
- `apps/queues/queues.ts:3`, `:32`, `chat/reply-to-message.handler.ts:3`, `:13`, `chat/chat-initialized.handler.ts:3`, `:13`, and their tests take `ReplyToMessageUseCase` and `TitleChatUseCase`.
- `apps/e2e/testing/stand.test-layer.ts` is unchanged.
- `chat.http.ts:59` and `assistant-reply.model.ts:13` read `MessageText`.

**The module, a line per file:**
```
application/core/chat/
  index.ts                                    entry ./chat
  domain/index.ts                             entry ./chat/domain
  ─ value objects
  domain/chat/chat.util.ts                    ChatId (brand)
  domain/message/message.util.ts              MessageId (brand), MessageText (checked string)
  domain/run/run.util.ts                      RunId (brand)
  domain/chat/chat.model.ts                   + ChatTitle (checked string), ChatContext (struct)
  domain/run/run.model.ts                     + RunUsage, RunFailure (structs)
  domain/assistant-reply/assistant-reply.model.ts   AssistantReply (model)
  ─ entities and their unions
  domain/run/run.model.ts                     QueuedRun|GeneratingRun|DoneRun|FailedRun → Run; ActiveRun; the errors
  domain/message/message.model.ts             UserMessage (run: Run)|AssistantMessage (run: DoneRun) → Message; AskedMessage (run: QueuedRun); ContextMessage
  domain/chat/chat.model.ts                   Chat, one model, run: Option<Run>
  ─ factories and policies
  domain/run/run-factory.ts                   RunFactory.queued(message, made)|retried(failed, made)|generating(queued)|done(generating, messageId, usage)|failed(active, cause)
  domain/message/message-factory.ts           MessageFactory.user(chat, text)|assistant(run, reply): insert inputs
  domain/chat/chat-policy.ts                  ChatPolicy.ensureNoActiveRun → Result<void, RunActiveError>; isNew
  domain/run/run-policy.ts                    RunPolicy.ensureRetryable → Result<FailedRun, RunNotRetryableError>
  domain/chat/chat-context-policy.ts          ChatContextPolicy.isOverLimit (as is)
  domain/chat/chat-context-tokenizer.ts       + splitToSummarise (the choice from chat-context-builder.service.ts:76-83)
  domain/run-limit/run-limit{.model,-policy}.ts   as is
  ─ acts: accepts → ensures → a factory makes
  domain/message/message-ask.ts               MessageAsk.build(chat, message, made): Chat → ChatPolicy.ensureNoActiveRun → RunFactory.queued(message, made): QueuedRun → AskedMessage
  domain/run/run-retry.ts                     RunRetry.build(chat, made): Chat → RunPolicy.ensureRetryable: FailedRun → RunFactory.retried(failed, made): QueuedRun
  domain/run/run-start.ts                     RunStart.build(run): ActiveRun → its total match (today's ensureUnstarted) → RunFactory.generating: Started{GeneratingRun} | RunFactory.failed: Abandoned{FailedRun, error}
  domain/message/message-reply.ts             MessageReply.build(run, message, reply): GeneratingRun (the type ensures; the guarded write re-checks) → RunFactory.done: DoneRun → AssistantMessage
  use-cases/
  ask-message.use-case.ts                     AskMessageUseCase.ask(where: {userId, chatId}, text): AskedMessage-based UserMessage; layerWithLimits
  retry-message.use-case.ts                   RetryMessageUseCase.retry(where: {userId, chatId}): Run; layerWithLimits
  fail-run-on-refusal.ts                      failRunOnRefusal(runs, run): SQS's refusal fails the queued Run under its guard
  user-ask-limiter.ts                         UserAskLimiter.ensureBelowLimits(userId): usage, budget, active Runs
  user-run-limit.ts                           UserRunLimit (setting)
  reply-to-message/reply-to-message.use-case.ts   ReplyToMessageUseCase.reply(where)
  reply-to-message/chat-context-builder.ts    ChatContextBuilder.getMessages|summarise, over the repositories and mappers
  reply-to-message/chat-context-tokens-limit.ts   ChatContextTokensLimit (setting)
  title-chat.use-case.ts                      TitleChatUseCase.title(where)
  controllers/
  user-chat-controller.ts                     UserChatController: createChat(userId), listChats(userId), getChat(userId, chatId), renameChat(userId, chatId, title), deleteChat(userId, chatId), listMessages(userId, chatId), getMessage(userId, chatId, messageId), getRun(userId, chatId, runId), askMessage(userId, chatId, text), retryMessage(userId, chatId)
  infra/
  data/{chat,message,run}.repository.ts       rows in and out; entity, Where, Set inlined; reads require userId; RunRepository.update(set, where: {id, status})
  data/{chat,message,run}-row.mapper.ts       <Record>RowMapper: Option<row> → Effect<Option<variant>> through SchemaRowCodec, decode only
  queues/chat.events.ts, chat.queues.ts, index.ts   as is; the use case builds and sends the events after the commit
  adapters/chat-assistant.llm.ts              as is
  __tests__/                                  mirrors domain/, use-cases/, controllers/, infra/data/, infra/adapters/
  __tests__/testing/                          L1: imports re-pointed (chat.test-layer.ts:12-24, chat-repository.test-fake.ts:5-9, the fakes); L2: the fake takes the inlined row types; the layer composes the use cases and the controller, no stores or aggregator; chat.test-fixture.ts:85, :106 build variants
  __e2e__/infra/data/                         the three repository e2e files
```

**Rows the decided findings set:**
- **The order inside a use case.** Load inside the transaction, then stamp: the insert variants mint the ids and times, which the factories and acts receive as values. Then decide, then write. The events are sent after the commit, inside the use case.
- **A writer** reads the chat, failing `ChatNotFoundError`, then writes under the same where; a miss of the write stays a defect (`write-names-its-rows`). The writers are the controller's `renameChat` and `deleteChat`, `TitleChatUseCase` (where `title` is none), and `ReplyToMessageUseCase` (the cut).
- **The limits wrap** sits on the two use cases (`layerWithLimits` over `UserAskLimiter`), so a command keeps its limits whoever calls it. The controller only forwards.
- `isNew` → `ChatPolicy.isNew` (`business-rule-is-pure`, strict).
- **What stays out of `domain/`**: the settings, the stores' I/O, `failRunOnRefusal`, and the reads' wheres.
- **The import order**, a fact line for L3:
  - Inside a module, `domain/` imports none of its other folders.
  - `infra/` imports only `domain/`; only `infra/data/` imports `drizzle-orm`.
  - `use-cases/` import `domain/` and `infra/`, but `infra/queues/` or `infra/adapters/` only in a unit a process provides one for (`application/CLAUDE.md:16-17`, carried over).
  - `controllers/` import `domain/`, `infra/data/` and `use-cases/`.
  - Inside the module, only `index.ts` imports `controllers/`.
  - `:19-22`'s limits on `services/` apply to `use-cases/` and `controllers/`.
  - No gate checks it; review holds it.

**Assumed:**
- `[N:ai] Assumed:` **The ask's name.** `AskMessageUseCase`, singular, for the owner's `AskMessagesUseCase`; it asks for one message. Strike it to keep the plural.
- `[N:ai] Assumed:` **The title's use case** (the owner named none).
  - (a) `TitleChatUseCase.title(where)`: the verb `ChatTitleGenerator.title` uses today, on the chat it titles.
  - (b) `GenerateChatTitleUseCase.generate(where)`.
  - Pick (a).
- `[N:ai] Assumed:` **The stores and `ChatAggregator` stay in `services/` through L1** and are deleted in L2. Moving them would edit units that L2 deletes. L1 moves `ChatMessager`, `ChatReplier` and `ChatTitleGenerator` under their class names into `use-cases/`, and L2 replaces them.

**Unverified:**

- **L2's size** (3,500–5,000 lines) is an estimate from today's line counts; nothing is drafted.
- **The OpenAPI and the generated client under the derived wire** were not regenerated. An earlier probe (audit c4) saw `ApiRun` become `anyOf` 4; the identifiers under `annotate` were not checked.
- **`Model.Field({select, json})` with a `Model.Union`** was run in a probe of stand-in models (`shaper-fit4/wire2.ts`), not against `SchemaRowCodec` or the real tables.
- **Not compiled:** `RunFactory.queued(message, made)` taking minted ids and times, `UserAskLimiter`, `failRunOnRefusal` as a shared file, the row mappers, the controller and the four use cases' layers.
- **The owner filter's harm** (another user's chat served when `userId` is missing) is claimed, not run.
- **The cost of an unguarded write** is claimed, not run.
- **The load inside the transaction** keeping `chat.e2e.ts:92` and `:277` green: not run.
- **`make review-rules` on the new paths** was not run on a moved tree (it needs an edit in the tree). The Rules reviewer showed that today those paths load no `data/*.md`.

## Options

**Medium, picked, cut in three steps (parts 26–27).** The whole shape:
- the module in four folders;
- one use case per intention, under the owner's names (part 23). These replace the `ChatAsker` rename accepted at part 22;
- the controller as the one way in;
- the wire changed only by `ChatState`'s removal.

The code lands in two steps:
- L1, the move alone: about 50 renames, about 110 import lines, 11 service keys, 11 glob lines and one export, so about 160 changed lines besides the renames.
- L2, the remodel in its final form, as a skeleton round, then its bodies. My estimate: 3,500–5,000 changed lines, added plus removed, two thirds of them in tests. Today `domain/`, `services/` and `data/` hold 1,892 lines, and their tests 3,570. The owner's word lifts the ~400-line limit for it.

Trade-offs:
- One large bodies commit, so the review per line is weaker. It is split by folder: `domain/`, then `use-cases/` with `controllers/`, then `infra/` with `apps/`.
- A red e2e is searched across the whole change.
- What it buys: no unit is written to be deleted, and every unit is read once, in its final form.

Risks:
- The skeleton round is the only point where the owner sees the whole shape before its bodies.
- A user message without its Run is refused only at decode.

Minimal would have kept `services/` and the role classes, and changed only `domain/` and the stores. Full would also have published the use cases and served each variant's own shape, with `assistantMessageId` absent outside `done`.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The move alone: `adapters/`, `data/`, `queues/` → `infra/`; the published services → `use-cases/` and `controllers/` without `.service`, class names kept; imports, the export, 11 `Context.Service` keys, the test mirrors and `testing/` imports, 11 rule globs; no behaviour, no new unit · visible: `make review-rules PATHS=application/core/chat/infra/data/run.repository.ts` lists `.claude/rules/data/repositories.md`; `git diff -M --name-status main...HEAD -- application/core/chat \| grep -c '^R'` counts the renames; `make check`; then ask the owner about replays (rule files changed) | minimal | build | done |
| L2 | The remodel in its final form, a skeleton round then its bodies by three groups: the Run's and the message's unions over a base list of columns, factories, policies, acts, row mappers, inlined repositories, the four use cases, the controller as the one way in, the statuses renamed and the `init` migration regenerated; the stores, `ChatAggregator` and `ChatState` gone, the wire derived · visible: the commands of its Shape's `Visible check` (the unit runs of `domain`, `infra/data`, `use-cases` and `controllers`; `make migration-check`; `make api-snapshot && make api-client-check`; `make test-e2e`; five searches that print nothing) | minimal | build | done |
| L3 | The rules, the `CLAUDE.md` lines, `architecture.md` and the glossary, after the code is accepted · visible: `make doc-lint`; `make review-rules BASE=main`; then ask the owner about replays | minimal | build | in progress |
| L4 | The other modules brought to the rules L3 wrote, the chat as their example, module by module (`usage`, then `user` with `identity`; what lies outside the modules is L5, part 238), each one unit of change by one agent, its commits split as it reads best (part 193) · visible: `make review-rules BASE=main` over each module's files; `make check` | to settle at its Shape | build | todo |
| L5 | The code outside the modules (`kernel/`, `packages/`, `runtime/`, `apps/`, `scripts/`) held to the rules as L3 left them: first a read-only pass over each folder against the rules `make review-rules PATHS=…` lists for its files, every clause read from its text, which gives the list of differences and their size; then their ends, by folder, each one unit of change by one agent (part 238) · visible: the pass's list with each item ended in a rule or in code; `make check` | — | build | planned |

`.claude/CLAUDE.md` is at 120 of 120 lines. L3 rewrites its `__e2e__/data/` phrase in place and adds no line.

[N:ai] **Where the lab stands**, rewritten 2026-12-23 at `L3.27` on the owner's word (part 243),
for a session that starts without this one's context (the earlier session, its agents and its
scratchpad are gone; what they made is in [research/](research/)):

- **L2:** closed on the owner's word (part 210) and merged by PR #161 into the lab's branch
  `refactor/chat-domain-unions`, by a merge commit. Its section holds its Output alone.
- **L3:** built whole on `refactor/chat-domain-unions-L3`, PR #163 (a draft) into the lab's
  branch, its description at the head's links. The code (`L3.2` to `L3.17`) is accepted by the
  owner (parts 230, 231). The rules and docs landed as `L3.22` and `L3.23` from
  [research/l3/rules-v2.diff](research/l3/rules-v2.diff), which he read through
  [research/l3/owner-table.md](research/l3/owner-table.md) (part 236), and the review's fifteen
  fixes as `L3.25` (part 239). `make check` at `8e827643c6`: exit 0. Nothing of L3 is left to
  build.
- **Next, in this order** (parts 237, 238, 240 and 242 are his word for it):
  1. **Close L3.** Ask the owner two things: whether to run the replays now that L3's rules
     landed (`toolkit-replays-on-the-owners-word`; their cost is `docs/knowledge/lab.md`, "The
     replays": seven past steps, three runs each, hours and millions of tokens; the main
     session's advice is once, after the toolkit's change below), and whether PR #163 merges.
     On his word: `gh pr checks 163` all passed, `gh pr ready 163`, `gh pr merge 163 --merge`
     (a step merges by a merge commit), the Map's row L3 `done`, the main tree on the lab's
     branch, pulled.
  2. **The toolkit's change**, his decisions of parts 235, 240 and 242: a branch
     `refactor/chat-domain-unions-L3-toolkit` cut from the lab's branch after step 1, its
     commits further rounds of L3, a PR of its own into the lab's branch. An `implementer`
     applies [research/toolkit/toolkit.diff](research/toolkit/toolkit.diff) and
     [claude-md.diff](research/toolkit/claude-md.diff) (both pass `git apply --check` at
     `972c61cbbc`): the lab skill as a core and four files read by move, the review sized to a
     build's risk with a plan's Rules and Design never sized down, the lab's close with the
     five passes and the built-in `code-review`, what a workflow returns first, a reviewer's
     `Not judged:` line, no word limit, the reread after a compaction.
     [owner-read.md](research/toolkit/owner-read.md) says it in his words;
     [line-map.md](research/toolkit/line-map.md) maps each old line. Gates: `make doc-lint`,
     `make link-check`, `make check`; its review: Intent (nothing that binds lost: the map) and
     the `rules-check` skill's checks. Merge on his word; then the replays' question, once.
  3. **The owner runs `/doctor prompt-audit`** over `.claude/skills/lab` and `.claude/agents`
     (it proposes edits and changes nothing) and hands its report over; the lines it and
     [generic-lines.md](research/toolkit/generic-lines.md) agree on are cut in one commit, on
     his word.
  4. **L4**, the Map's row: `usage`, then `user` with `identity`, each a step's Shape by a
     `shaper`, read by Rules and Design before he reads it, built whole by one `implementer`,
     reviewed as the new table says. Its open questions:
     [research/l3/rules-v2-changes.md](research/l3/rules-v2-changes.md), "For L4's open list".
  5. **L5**, the Map's row: a read-only pass over `kernel/`, `packages/`, `runtime/`, `apps/`
     and `scripts/` first; `Later` holds its first two items.
  6. **The lab's close:** `review all`, the five passes over the whole lab with the built-in
     `code-review` (`/code-review ultra` is the owner's to type, part 237); the lab's PR into
     `main`, a squash, asked first.
- **The study behind step 2:** [research/agents-study/report.md](research/agents-study/report.md).
- **Worktrees of the main session:** `.claude/worktrees/chat-domain-unions-web-deps-A-web-env`
  (its commit is `L3.2`), `…-web-deps-B-client-import` and `…-web-deps-C-package-entries` (each
  an uncommitted draft, kept as `research/web-deps/{B,C}.diff`). Each goes by `make
  worktree-remove DIR=<its path> YES=1`, a draft committed on its `wt/` branch first. The four
  probes' worktrees of L2's close are removed, their drafts kept on the branches
  `wt/chat-domain-unions-L3-{D9-get-one,D15-retry-tx,Q1-run-start}` and
  `wt/chat-domain-unions-L2-ci-vite-race`.
- **The lab skill's modes:** landed as `L2.82`; the replays declined (part 210). L3's code pass
  is the first step built that way.
- **The machine after a restart:** Docker Desktop is started by hand, then `make app-start` in
  this tree; `make check` needs both.
- **The agents' model:** `opus` means Opus 5.6 in this project since `L2.80` (parts 203 and
  204), by the `env` line of `.claude/settings.json`.
- **How this lab is kept:** each message of the owner is written verbatim as a part of
  `request.md` before it is acted on and its decision as a `[D]` line of Knowledge; research
  and review are agents' work; a rule, a skill or an agent's definition is edited only on his
  word; after each push the PR's checks are read (`gh pr checks <n>`).

## L1 — Move the chat module into `domain/`, `use-cases/`, `controllers/`, `infra/`

Output: the chat module's files sit in `domain/`, `use-cases/`, `controllers/` and `infra/`
(`infra/{data,queues,adapters}`), 26 of them moved as renames with no body, signature, name or
assertion changed; the stores and `ChatAggregator` stay in `services/` for L2 to delete. The
published units lost the `.service` suffix and keep their class names; eleven service keys name
their new folder; `./chat/queues` points at `infra/queues/`; five rule files load on the new
folders (ten globs added, one replaced). Rounds `L1.1` the Shape, `L1.2` the move, `L1.3` the
review's notes. Seen: `make check` exit 0 in `L1.2` (unit 526, e2e 127, by its implementer); the
review of `L1.2` found nothing against the code. The owner closed it and declined the replays
(`request.md`, part 37).

## L2 — The remodel: variants, factories, acts, row mappers, use cases, the controller

Output: the chat module states its rules in its types. A Run is one of four variants by its stored
`status` (`QueuedRun`, `StartedRun`, `CompletedRun`, `FailedRun`) over one base list of columns,
a message one of two by its `author`, each union tagged by `SchemaUnion.toTagged`; a column a
variant never fills is `SchemaField.Never`; the stored statuses are `queued`, `started`,
`completed` and `failed`, in the one `init` migration, regenerated. The domain makes a value only
where making it decides a rule (`RunFactory`, `ChatContextFactory`, the acts `ChatAsk`,
`ChatRetry`, `RunStart` and `MessageReply`, the policies beside them); the repositories are
generic over the models and hold no rule; each use case reads first and hands prepared values
to named steps, the limits a line of the ask's and the retry's flow, the reply's step `withRun`;
the controller is the one way in. Gone: the stores, `ChatAggregator`, `ChatState`, `RunState`,
the `*.entity.ts` files, `ChatMapper`, `ChatFactory`, `MessageFactory`, `RunSend` and
`AssistantReply`. The wire serves the models' unions: a chat carries its newest Run in place of
a state, a Run is a union by `status`. What a user or an operator sees change is listed in the
description of PR #161, with the decisions and the six corrected statements of earlier commit
messages.

Rounds `L2.1` to `L2.84`, of them 45 `OWNER` and 13 `REVIEW`; outside the ticket's folder 143
files, 7,074 insertions and 5,551 deletions up to `L2.82`
(`git diff --shortstat origin/refactor/chat-domain-unions...c2c6c44aa9 -- . ':!docs/tickets'`).
Seen: `make check` on the tree of `8edfe85088` (`L2.83`), exit 0: lint 364 files, unit 86 files
and 541, e2e 20 files and 134; CI on that commit, every job passed. Reviewed: the Shape and its
redraws as plans, then the rounds to `L2.8`, `L2.13`, `L2.27`, `L2.33`, `L2.49`, `L2.58` and
`L2.71`, no bug found by a hunt; read by no review are two renames, each under a green
`make check` (`L2.72`, `SchemaField.Never`; `L2.77`, `withRun`), and `L2.80`, the `opus` alias
in `.claude/settings.json`. `L2.82` changed the lab skill itself (a step built whole, committed
as it builds), reviewed before its commit.

One bug of the step was found only at its close, by CI: since `L2.70` the web's dev server
exited on an empty dependency cache (two entries of Vite's bundling that differ by letter case
alone, `effect/schema` and `effect/Schema`; vitejs/vite#23757), which the owner's machine hid
behind a warm cache and which CI showed as an unhandled rejection in 7 of 8 runs from
`fb5191b17f` on. Fixed in `L2.83` with a case that bundles from an empty cache (a hunter and a
checker, `opus`, 312,990 tokens). A mistake of the main session: it called the step green on
its own `make check` through twelve pushes and never read the PR's checks; a lesson to propose
at the lab's close (`Later`).

The owner closed it (`request.md`, part 210) and declined the replays after `L2.82` (the same
part). The section as it stood, its Shape, its two redraws and its Notes:
`git show 8edfe85088:docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md`.

## L3 — The lessons of L2: chat's code pass, then the rules, the `CLAUDE.md` lines and the docs

Opened on the owner's answers to its four rows (part 212), on the branch
`refactor/chat-domain-unions-L3`, cut from the lab's branch at `b9deeb56aa`. It runs in two
builds. The first is the code: the web's entry (`L3.2`, `L3.3`) and the chat's code pass, whose
Shape follows, built whole by one `implementer`. The second, after the owner's "the code is
good", is the rules, the `CLAUDE.md` lines and the docs: its Shape is
[research/l3/shape.md](research/l3/shape.md), its proposed texts
[research/l3/rules.diff](research/l3/rules.diff), with what [verify.md](research/l3/verify.md)
and the notes below say to fix in them first. The first two notes below were written in L2's
Notes and are carried here whole.

### Shape

Drawn at `b9deeb56aa` by a `shaper`, read by a Rules and a Design pass and revised (four agents,
`opus high`, 1,028,671 tokens; the Rules pass raised 11 findings, the Design pass 9, one of them
the owner's, question 2 below; all applied but one, declined below). Since then `L3.1` to `L3.3`
landed: they change `docs/tickets/`, the web's entry and lines of `docs/knowledge/`, so a line
number this Shape gives in `docs/knowledge/` is the one at `b9deeb56aa` and is found again by its
text. The compiled draft of all seven units is
[research/l3/probes/code-pass.diff](research/l3/probes/code-pass.diff) (30 files; `git apply
--check` passes at `L3.3`); it holds question 2 as drawn, not as recommended. Paths start
at `application/core/chat/` unless they name another top folder. "Compiled": all seven units
below, which hold the nine changes of the earlier draft's section 4, were built together in a
scratch clone. There `effect-tsgo -b`, `make lint`, `make doc-lint`, `make migration-check` and
`make api-client-check` exit 0, and `vitest --project unit` passes 550 of 550 cases.

**Already there:**
- `RunPolicy.ensureActive(newestRun): Result.Result<ActiveRun, RunNotFoundError>`,
  `domain/run/run-policy.ts:8-16`, its four cases in `__tests__/domain/run/run-policy.test.ts`.
- A refusal as a `Result` raised by `Effect.fromResult`: `domain/chat/chat-ask.ts:18`,
  `domain/chat/chat-retry.ts:10`, `use-cases/ask-message.use-case.ts:75`,
  `use-cases/retry-message.use-case.ts:58`.
- A command's where keyed by the chat's own `id`: `use-cases/retry-message.use-case.ts:21`.
- `<Model>Fields` in the model's file: `MessageFields`, `domain/message/message.model.ts:68-73`.
- A status in every call of `RunRepository.update`, the e2e's included.
- `Match.valueTags` in `withRun`, `use-cases/reply-to-message.use-case.ts:76`.
- Done before this draft, so no unit here: `RunSend` gone, the limits' line, the refusals' order,
  `withRun`'s name, the union helper, `SchemaField.Never`, `Schema.Natural` (`L2.65` to `L2.77`).
  All nine changes still stand. One changed: the earlier snippet for the setting (unit 5)
  type-checks and then stops the api at start (N1).

**Beside this Shape:** the web's own entry for `WebEnv` (parts 220, 221) is another unit of this
step, built in a worktree of its own and landed as `L3.2`, its review's two doc lines as `L3.3`.
The shaper ran it together with the units below: the same checks passed.

**Decisions:** what the owner reads first.

Rules this build departs from until L3's second run changes them:
- `flow-commits-whole-or-writes-nothing` (strict), "The writes commit in one transaction of this
  module": the retry's one insert opens none (unit 7, answer 2). Cost: a reader of the rule as it
  stands would put it back. The rule's line is not in this build.
- `unit-keeps-one-purpose` (form): `RunFactory` also chooses a start's outcome (unit 3, answer 4).
  Cost: a factory with two jobs.
- `variation-by-a-closed-key-is-a-total-table` (form part, which total form), for units 1 and 5,
  and `effect-module-for-the-shape` (form), "A choice by a literal of a closed set (a status, a
  stage) is no `Match`", for unit 5's toggle. Decided by parts 114, 157, 158. Cost: two total
  forms side by side until the rules' text changes.
- `business-rule-is-pure` (form), "never the model's class": `buildStartOutcome` takes
  `ActiveRun`, as its neighbours in `RunFactory` do.

Earlier decisions narrowed by answer 1: part 109 (generics carry the caller's type) now holds for
`insert`, `update` and `MessageRepository.getOne`, not `RunRepository.getOne`; and of parts 97, 99
and 100, only `count` among the Run's reads still takes statuses. Answer 4 reverses parts 50 and
133 (`RunStart.decide`), for the reason of parts 146 and 152: a name "should reflect action".

New units: `RunFactory.buildStartOutcome` (takes over `RunStart.decide`'s second half) and the
test files `__tests__/infra/settings/user-run-limit.test.ts` and
`__tests__/domain/run-limit/run-limit.model.test.ts`.

First of its kind: `Match.when` over an object pattern closed by `Match.exhaustive` (units 1 and
5). Searched: `git grep 'Match.exhaustive\|Match.defined' -- application apps kernel packages
runtime scripts`, nothing. `RunNotFoundError.where` has no discriminator for
`Match.discriminatorsExhaustive`, the form of `infra/data/message.repository.ts:61`.

Kinds never deferred: none. No table, column or model field changes. The migration, `openapi.json`,
the generated web client, the queue events and `apps/rest-api` are untouched. Each read's where
still requires the user; a Run's update stays by its id alone, now always under a status; each
limit keeps its bound and its error.

The owner's answers (`request.md`, part 212), settled:
1. D9 (A): the status generic of `RunRepository.getOne` goes, with what exists only for it.
2. D15 (A): the retry's transaction around its one insert goes. The rule's line lands with the rules.
3. D19 (a1) with two additions: rule text only, nothing in this build.
4. Q1 (A): `RunStart.decide` splits into `RunPolicy.ensureActive` and
   `RunFactory.buildStartOutcome`; `Match.valueTags` stays in `withRun`.

Rows of the earlier draft's section 5 not answered by number, and what decides each here:

| Row | Unit | Decided by |
|---|---|---|
| D1, A1 | 1, 5 | [D] parts 157, 158: a choice "over an `Option`, a `Result` or a union where each side gives the value the flow goes on with is a total match of that type" |
| C1, C2 | 2 | [D] part 22: "a refusal is a `Result`" |
| D29 | 3 | [D] parts 197 to 200: the reply's step is `withRun`, in its use case |
| D6, F3 (filters) | 6 | [D] parts 121, 127, 128, for the controller alone; the reach to two more filters is N2 |
| D6 (`RunFields`) | 1 | `argument-shapes-derive-from-the-model`: "A shape that a business rule or an adapter takes as well is a domain value, declared in its model's file" (N3) |
| N5 | 4 | `concurrent-rule-is-a-guard-in-the-write` (N4) |

Assumed, `open`:
- [N7:ai] Assumed: `RunNotFoundError`'s text gets two cases, one per key. Options: none, as no
  behaviour changes; or two, in `__tests__/domain/run/run.model.test.ts`. No test reads the text
  today and its form changes. Pick: two. What it needs is taste; no rule is departed from.

Assumed, `decided` (6):
- [N1:ai] Assumed: how the setting's match reaches an unset toggle (unit 5).
  - The earlier three arms fail on an unset key: an object pattern asks that the key be present
    (`repos/effect/packages/effect/src/internal/matcher.ts:170`), so an api with the toggle unset
    would not start.
  - Options: (a) the schema reads an unset toggle as `false`, then two arms; (b) keep the ternary
    until L4; (c) one arm and `Match.orElse`, the default arm part 114 refuses. Each touches
    `infra/settings/user-run-limit.ts` alone.
  - Pick: (a), as `invariant-lives-in-the-schema` puts a default on the schema. Usage's two
    settings keep the old form until L4.
- [N2:ai] Assumed: `AskMessageWhere` and `ContextChatWhere` are keyed by the chat's `id`.
  Options: (a) both, four source files and two tests; (b) leave `chatId`, the controller renaming
  `id` for the ask alone. Pick: (a), the form of `RetryMessageWhere` and `UserChatWhere`. A whole
  `Chat` then fits these types, so each unit writes `{ id, userId }` itself, the retry included:
  a where handed on would filter by the chat's title, context and times too.
- [N3:ai] Assumed: `RunFields` moves beside its model. Options: (a) `domain/run/run.model.ts`, five
  importers follow; (b) stay in `domain/run/run-factory.ts`, though `ChatRetry` makes it too.
  Pick: (a), as `MessageFields` sits.
- [N4:ai] Assumed: `RunUpdateWhere.status` becomes required and stays a list. Options: (a) required
  list, no caller changes; (b) `Pick<Run, 'id' | 'status'>`, every call changes; (c) optional, an
  unguarded update still compiles. Pick: (a). Both (a) and (b) require the guard; (a) also makes
  `tsc` refuse a whole Run passed as the where, which (b) accepts.
- [N5:ai] Assumed: no case holds "no transaction opened" for the retry. Options: none, or one case
  in the retry's test. Pick: none, as it would restate the code (`test-checks-a-requirement`).
  With `transaction.run` put back, `tsc` fails in `apps/api/api.main.ts` through the layer.
- [N6:ai] Assumed: the setting gets the 5 cases its neighbour in usage has, and the bound's cases
  sit at `RunLimit`'s model, as usage's do (`rule-tested-once-at-its-lowest-unit`). Options: the
  arms' 3 cases alone; all 7 at the setting; 5 and a model test. Pick: the last.

**The units, in reading order.** No behaviour changes but where a unit says so. "Red" is the run
that showed the unit's cases fail, each made in a clone by breaking the new code.

| # | Place at HEAD | Follows | Becomes | Neighbour |
|---|---|---|---|---|
| 1 | `domain/run/run.model.ts:38-42`; `RunFields`, `domain/run/run-factory.ts:15-27` | A1; D6 | the text by a total match; `RunFields` after `Run` (`:117`), its doc and body unchanged | first of its kind (above); `domain/message/message.model.ts:68` |
| 2 | `domain/run-limit/run-limit-policy.ts:10-17`; caller `services/run-limiter.ts:48` | C1, C2 | `ensureBelow` returns a `Result`; the caller raises it by `Effect.fromResult`. Usage's policy keeps its form until L4 | `domain/run/run-policy.ts:8`; `use-cases/retry-message.use-case.ts:58` |
| 3 | `domain/run/run-start.ts` (deleted); `use-cases/reply-to-message.use-case.ts:75-76` | Q1 (A) | `RunFactory.buildStartOutcome`; `RunStartOutcome` moves with its doc into `domain/run/run-factory.ts` | `domain/run/run-factory.ts:51`; `domain/chat/chat-retry.ts:25` |
| 4 | `infra/data/run.repository.ts:27-34`, `:37-39`, `:41-45`, `:67-70`, `:92-106` | D9 (A); N5 | `getOne` over one where; `RunStatusWhere`, `hasStatusIn`, the refine and `getOne`'s `WORKAROUND` go; `insert`'s (`:111`) stays; `status` required in `RunUpdateWhere` | `infra/data/chat.repository.ts:45`, `:71` |
| 5 | `infra/settings/user-run-limit.ts:10`, `:25-27` | D1, A1 | an unset toggle decodes as `false`; two arms, `Match.exhaustive` | `kernel/config/config-stage.ts:28` for the default; the match first of its kind |
| 6 | `services/chat-context-reader.ts:11-12`, `:35-43`; `use-cases/ask-message.use-case.ts:23`, `:74`; `controllers/user-chat-controller.ts:159`; `use-cases/reply-to-message.use-case.ts:101`; `use-cases/retry-message.use-case.ts:57` | F3 | both wheres `Pick<Chat, 'id' \| 'userId'>`, each unit writing `{ id, userId }` itself | `UserChatWhere` and `getChat`, `controllers/user-chat-controller.ts` |
| 7 | `use-cases/retry-message.use-case.ts:7`, `:48`, `:54`, `:60`, `:86-91` | D15 (A) | the bare insert; `DbTransaction` leaves the use case and its `layer`; the comment says "from the insert on" | the plain insert of `controllers/user-chat-controller.ts:93` |

```ts
// 1. domain/run/run.model.ts, RunNotFoundError.message
return Match.value(this.where).pipe(
  Match.when({ id: Match.defined }, ({ id }) => `no Run ${id}`),
  Match.when(
    { userMessageId: Match.defined },
    ({ userMessageId }) => `no active Run for message ${userMessageId}`,
  ),
  Match.exhaustive,
)

// 2. domain/run-limit/run-limit-policy.ts
static readonly ensureBelow = (
  active: number,
  { userId, limit }: { readonly userId: UserId; readonly limit: RunLimit },
): Result.Result<void, RunLimitReachedError> =>
  active >= limit ? Result.fail(new RunLimitReachedError({ userId })) : Result.void

// 3. domain/run/run-factory.ts; the class's doc gains "and the outcome of a reply's start"
static readonly buildStartOutcome = (active: ActiveRun): RunStartOutcome =>
  ActiveRun.match(active, {
    queued: (queued) => RunStartOutcome.Started({ from: queued }),
    started: (started) => {
      const error = new RunStartedError({ id: started.id })
      return RunStartOutcome.Abandoned({
        error,
        from: started,
        to: RunFactory.fail(started, Cause.fail(error)),
      })
    },
  })
// 3. use-cases/reply-to-message.use-case.ts, withRun; the two arms stay as they are
const active = yield* Effect.fromResult(RunPolicy.ensureActive(newest))
const started = yield* Match.valueTags(RunFactory.buildStartOutcome(active), { … })

// 4. infra/data/run.repository.ts
export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>
export type RunUpdateWhere = Types.Simplify<
  Pick<Run, 'id'> & { readonly status: ReadonlyArray<Run['status']> }
>
readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>

// 5. infra/settings/user-run-limit.ts, the off shape, then the match
USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.Literal(false).pipe(
  Schema.withDecodingDefault(Effect.succeed(false)),
),
Match.value(env).pipe(
  Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: false }, () => Option.none()),
  Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: true }, (on) =>
    Option.some(on.USER_ACTIVE_RUNS_LIMIT),
  ),
  Match.exhaustive,
)

// 6. the reader; the ask and the retry; the reply's `answer`
const { context } = yield* chats.getOne({ id, userId }) // read({ id, userId }: ContextChatWhere)
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const current = yield* contexts.read({ id: userMessage.chatId, userId: userMessage.userId })
```

Library constructs, under `repos/effect/packages/effect/src/`: `Match.when` `Match.ts:676`,
`Match.defined` `:1791`, `Match.exhaustive` `:2386`, `Match.valueTags` `:481`, `Result.void`
`Result.ts:347`, `Schema.withDecodingDefault` `Schema.ts:6190`, `guards` `:6444`,
`Effect.fromResult` `Effect.ts:1964`.

**Tests and docs of each unit:**
1. `__tests__/domain/run/run.model.test.ts` gains `describe('RunNotFoundError')`, two rows. Red:
   one arm's text changed fails 1. In `__tests__/use-cases/reply-to-message.use-case.test.ts:164`
   the ternary on `set.status` becomes `Option.filter(Run.guards.failed)`, then the cause.
   Importers of `RunFields`: `domain/run/run-factory.ts`, `domain/chat/chat-retry.ts`,
   `infra/data/run.repository.ts`, `__tests__/testing/chat-repository.test-fake.ts`,
   `__e2e__/infra/data/run.repository.e2e.ts`.
2. `__tests__/domain/run-limit/run-limit-policy.test.ts`: the same three cases (9 passes, 10 and 11
   refused) as plain `it`, reading the `Result`. Red: `>` for `>=` fails 2. The caller without
   `Effect.fromResult` fails the limiter's case (`__tests__/services/run-limiter.test.ts:108`).
3. `__tests__/domain/run/run-start.test.ts` goes. "starts a queued Run" and "abandons a Run found
   started" move to `describe('buildStartOutcome')` in `__tests__/domain/run/run-factory.test.ts`.
   "refuses a Run no longer active" is dropped: `run-policy.test.ts` holds both refusals, and
   `__tests__/use-cases/reply-to-message.use-case.test.ts:938` that nothing is written. Red:
   another cause in `Abandoned` fails 3; `withRun` without the check fails 1.
   Docs: `docs/knowledge/architecture.md:324` (`RunPolicy` for `RunStart`),
   `docs/knowledge/roadmap.md:678-679`, `.misc/readme/build.py:458`, then
   `python3 .misc/readme/build.py`, which rewrites `.misc/readme/module-design.svg` alone.
   One difference: a stored failure's stack, below its first line, names another file (part 63
   keeps the first line alone).
4. `__e2e__/infra/data/run.repository.e2e.ts:236`: the title becomes "reads a completed Run by its
   id"; no case changes. Red for the guard: an update without `status` fails `tsc` (TS2741); no
   test of types is added (the Intent's No-gos).
   Docs: `docs/knowledge/database.md:103-104`, `RunWhere` for `RunWhere<S>` and "(a count's
   statuses, a read's order)"; `docs/knowledge/roadmap.md:1011`, `run.repository.ts:84` →
   `run.repository.ts`, `RunRepository.count`, an anchor no later edit moves.
5. New `__tests__/infra/settings/user-run-limit.test.ts`, as
   `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-limit.test.ts`:
   unset and off give none, on gives the count; on without a count and the toggle `yes` fail,
   naming the keys. New `__tests__/domain/run-limit/run-limit.model.test.ts`: `RunLimit` takes 1,
   refuses 0 and 2.5. Red: the off shape as at HEAD under the new match fails "unset"; a bound of
   -1 fails "zero"; `Schema.Finite` for `Schema.Int` fails "no whole number".
   Docs: `docs/knowledge/roadmap.md:1054-1055` goes; `:983-985` says that the chat's copy reads an
   unset toggle as `false` and matches on it, which usage's two follow in L4.
6. `__tests__/use-cases/ask-message.use-case.test.ts:71` and
   `__tests__/services/chat-context-reader.test.ts:14` pass `id`. Red: the messages' read under
   another key fails 3; the chat's read under another user fails 3.
7. `__tests__/use-cases/retry-message.use-case.test.ts:81-121`: the title becomes "after a failed
   Run inserts a new queued Run of its message, then sends the retry's event"; the count at the
   transaction's open and close goes, with the imports `recordChatReads` and `DbTransaction`. The
   order read, limits, insert stays held at `:234`. No red: nothing a test sees changes (N5).
   Docs: `docs/knowledge/roadmap.md:512` (the retry opens a transaction again for the planned
   lock) and `:622-623` (the check comes before "the write").
   One difference: no `BEGIN` and `COMMIT` around the insert. A process lost right after the
   insert leaves a queued Run with no event, as one lost right after the commit does today.

Shared files: `infra/data/run.repository.ts` and its e2e take only the `RunFields` import in unit
1, the rest in unit 4; `use-cases/reply-to-message.use-case.ts` keeps `Struct` until unit 6.

**Examples:**
- `flow-commits-whole-or-writes-nothing`. Given a chat whose newest Run failed; when the user
  retries; then a new queued Run of the same message is stored by one insert and its event is
  sent. Seam: `RetryMessageUseCase.retry` over the recorders.
- `business-rule-is-pure`. Given a user message whose newest Run is `started`; when its event is
  delivered; then the Run fails with `RunStartedError`'s text and no assistant is asked. Given its
  newest Run is `completed`; then `RunNotFoundError`, and nothing is written. Seams:
  `RunFactory.buildStartOutcome`, `RunPolicy.ensureActive`, `ReplyToMessageUseCase.reply`.
- `test-checks-a-requirement`, a limit's edges. Given a limit of 10 active Runs; when the user asks
  with 9, then the ask passes; with 10, then `RunLimitReachedError`. Seam:
  `RunLimitPolicy.ensureBelow`.
- `variation-by-a-closed-key-is-a-total-table`, read with parts 157 and 158. Given
  `USER_ACTIVE_RUNS_LIMIT_ENABLED` unset; when the api starts; then it starts with no limit. Seam:
  `UserRunLimit.layerFromConfig`.

**Visible check:**
- `bun --bun vitest run --project unit application/core/chat`: 25 files, 191 cases (24 and 182 at
  HEAD).
- `make typecheck`, `make lint`, `make doc-lint`, then `make check` (Docker running), its e2e
  included.
- Each prints nothing (the first four print lines at HEAD):
  - `git grep -nwE 'RunStart|RunStatusWhere|hasStatusIn|run-start' -- application apps docs/knowledge .misc README.md`
  - `git grep -nP '\.decide\b' -- application apps`
  - `git grep -n 'transaction' -- application/core/chat/use-cases/retry-message.use-case.ts`
  - `git grep -n 'Effect.fnUntraced' -- application/core/chat/domain`
  - `git diff --name-only <the step's base> -- kernel/data/migrations apps/rest-api apps/web/shared application/core/chat/infra/queues`

**Gates that could trip:** `bun lint` on an import left unused (`Struct` in the reply's use case,
`Predicate` and `Schema` in the Run's repository); `make doc-lint` on a roadmap line past 100
characters; `tsc` on a `layer` that still needs `DbTransaction`.

**[Q:ai]** 1. This build makes two sentences of the Intent false. Replace them? Recommendation: yes.
**[A]** yes (part 226); replaced in the Intent, the first with the part's number added.
- "Of the reply's acts, `RunStart.decide` checks and makes in one static, and `MessageReply` builds
  the reply's fields and completes its Run (`L2.62`)" (unit 3) → "Every act of the chat that can
  refuse is a `Result` check and a pure build, which the use case composes; `MessageReply` builds
  the reply's fields and completes its Run".
- "write in one transaction, and send their events after the commit; the ask reads and checks its
  chat before that transaction (part 143), and the retry does since `L2.57`" (unit 7) → "commit the
  writes that belong together in one transaction, the retry's one insert with none (part 212), and
  send their events after the commit; the ask and the retry read and check their chat before their
  first write (parts 143, 161)".

**[Q:ai]** 2. Does `buildStartOutcome` build the started Run too, so both arms of `withRun` only
write? As drawn, `Abandoned` carries its next variant and `Started` leaves `RunFactory.start` to
`withRun`, the form of `L2.46`. Cost: one more field and one edited assertion. Compiled: types and
lint clean, 191 of 191 chat cases pass. Recommendation: yes; on a no, unit 3 stays as drawn.
**[A]** yes (part 226), given while the build ran on the form as drawn: built after its review
as a unit with `(OWNER)` (L3's Notes).

```diff
- Started: { readonly from: QueuedRun }
+ Started: { readonly from: QueuedRun; readonly to: StartedRun }
- queued: (queued) => RunStartOutcome.Started({ from: queued }),
+ queued: (queued) => RunStartOutcome.Started({ from: queued, to: RunFactory.start(queued) }),
  // withRun
- Started: ({ from }) =>
-   runs.update(RunFactory.start(from), { id: from.id, status: [from.status] }),
+ Started: ({ from, to }) => runs.update(to, { id: from.id, status: [from.status] }),
```

**Later items this build ends**, for the step's record: the unguarded update, the status generic
of `getOne`, the retry's transaction. Ended in part: the acts' two forms, and the abandoned Run's
next variant, which ends whole on a yes to question 2.

**Later items this build opens:**
- The retry's one insert commits with no transaction: `flow-commits-whole-or-writes-nothing`
  (strict); `use-cases/retry-message.use-case.ts`; the owner, part 212. Ends in L3's second run
  with the reworded line.
- `RunFactory.buildStartOutcome` chooses an outcome in a group of moves: `unit-keeps-one-purpose`
  (form); `domain/run/run-factory.ts`; the owner, part 212. Ends there too.

**Declined, with its end:** `RunsWhere.status` stays optional. The limiter, its one production
caller, passes the statuses and a case holds it, while
`__e2e__/infra/data/run.repository.e2e.ts:186` counts a user's Runs of any status. Later line:
"`RunRepository.count` without `status` counts settled Runs too, so a second caller that forgets
it would refuse a user with 10 finished Runs; where: `RunsWhere`; speculative, open."

**Unverified:**
- No e2e ran: the edited repository e2e and the retry's race are type-checked only.
- `make check`, `make link-check` and `make sh-lint` were not run.
- Each unit was green alone in this order (types, lint, format, the chat's unit cases) on the
  draft before this revision; the revised units were run together only.
- Three reds are from that draft too: the limiter without `Effect.fromResult`, the update without
  `status`, and the retry with its transaction put back.
- That a process lost after the bare insert leaves the state unit 7 names is read from the code.

### Notes

- [N:ai] L3's Shape, its second revision (two delta finders over the code and the decisions
  since `82fa3e56c6`, the shaper's revision, three reviews of it by the rules for rules, the
  facts and the owner's decisions, the shaper's final pass; seven agents, `opus`, 1,843,012
  tokens): of about 205 facts checked 186 held; the three reviews raised 56 findings (20, 18
  and 18), all applied, none declined. The gravest: three lines of the proposed
  `application/CLAUDE.md` false at the code (the `.util` line, the `SchemaRowCodec` line, the
  layout of user, usage and identity); a question that would have put the rules on the branch
  before the owner's "the code is good", against the No-go; `decide` added to the vague
  words, which reverses his name `RunStart.decide` (parts 48 to 50) and is now a row of the
  table; a use case's item that made his `withRun` a break; a round that named the wrong
  workaround. The result: 43 rules change (6 rewritten, 4 of them renamed, 3 added, 34
  edited), two rules move to new files, four `CLAUDE.md` files, 12 places of chat's code.
  Not run by anyone yet: `make doc-lint`, `make review-rules` and `make check` over the
  proposed texts; nothing in them was compiled.
- [N:ai] L3's Shape verified before it is shown (three agents, `opus`, now Opus 5.6, 676,724
  tokens; [research/l3/verify.md](research/l3/verify.md)). The docs lint over the patched
  texts in a scratch clone fails on one line, the example path of the proposed `names.md:48`
  (row D31), and passes with the path written as a pattern; no rule stops loading, the two
  moved rules load on the same 362 files, no file passes its limit. Every added example
  type-checks but two (`Arr.isArrayNonEmpty` over a decoded readonly array;
  `Arr.map(paid, OrderFactory.ship)`, which also breaks `callback-is-a-lambda`); the
  unchanged `Order` example of `effect-model-variants` shows the one-class form the new
  union rule forbids; the dropped `Store` row leaves `getMany` in two examples with no role
  that has it. The table: of its 21 open rows 3 are the owner's true choices (D9, D15, D19),
  D30 is one choice with Q1, D27 was answered, and 16 only write down what he decided, so
  they are wording to check; Q2 is restated as one build with one review. Laid out as nine
  code rounds and six of rules and docs, the step would pass the lab skill's 13-round stop:
  its §4 is restated as one build.
- [N:ai] The four rows built as drafts before the owner answers (part 210: "show and explain
  diff"; four probes and a checker of each, eight agents, `opus`, 1,340,975 tokens). Each code
  row is an uncommitted draft in a worktree of its own, type-checked, linted and run under the
  chat's 182 unit cases, no e2e, and kept as a patch:
  [research/l3/probes/D9-A.diff](research/l3/probes/D9-A.diff),
  [D15-A.diff](research/l3/probes/D15-A.diff), [Q1-A.diff](research/l3/probes/Q1-A.diff).
  - **D9 (A)**, `getOne(where: RunWhere): Effect<Run, RunNotFoundError>`: three files, 10
    lines added and 41 removed; no caller passes a status (one production call, ten e2e calls,
    one unit double), the status path has no test, and the message's `getOne<A>` is narrowed in
    production (`reply-to-message.use-case.ts:154`) where the Run's is by nobody. The row
    missed `docs/knowledge/database.md:103`, which names `RunWhere<S>`.
  - **D15 (A)**, the retry's insert with no transaction: three files, 9 added and 35 removed.
    The insert is the transaction's only statement; `DbTransaction.run` sets no isolation
    level and retries nothing; two retries at once are stopped by the index
    `runs_chat_id_active_index`, with or without it. What differs: a process lost between the
    insert and today's commit leaves a queued Run with no event, a state already possible just
    after the commit. The retry's tests do not notice a transaction put back (all 10 pass);
    the type check does, through the layer. To fix before the rule's line lands: "A flow of
    one write" reads two ways (the retry writes again when its send is refused) and pulls
    against the next item's "stored afterwards, in a transaction of its own"
    (`TitleChatUseCase` stores a model's answer with one write and none); roadmap entry 39
    plans a lock inside the retry's transaction, so (A) is undone if that entry is built;
    `roadmap.md:510-512` and `:622` go stale.
  - **Q1 (A)**, `RunStart` split into `RunPolicy.ensureActive` and
    `RunFactory.buildStartOutcome`: nine files, 75 added and 112 removed. No result, error,
    write or span changes; a stack below its first line names another file. The "not active"
    case is held in two places after it (the policy's test, the use case's) where three hold
    it today. `RunFactory` gains a second purpose, choosing between outcomes
    (`unit-keeps-one-purpose`, form), which the owner's yes accepts; `$match` in place of
    `Match.valueTags` is right only with the Shape's edit of `effect-module-for-the-shape`;
    `withRun` still calls `RunFactory.start` itself, so the Later item on the abandoned Run's
    next variant is met in part.
  - **D19**, a choice of rule text that asks no code to change under either option: no unit of
    the application is wrapped by a refusal today (the searches found two HTTP middlewares, a
    meter over the provider's client and usage's limiters, called as lines). The Shape
    overstated (a1)'s cost: the wrap made the type checker refuse only a second operation
    added to an already wrapped service; a new use-case class with no limit compiles under
    either form, and nothing catches it. A deleted limits' line fails 4 unit cases of its use
    case. Only a line gives the order the owner took in part 177 (409 before 429). His words
    (parts 170, 177, 178) speak of the ask and the retry alone, so (a1)'s reach to every
    module is his to give. To fix in the texts: (a1) leaves unsaid a check only some callers
    need and a refusal around a library's client; (a2) is circular as worded and needs a new
    example in `effect/layers.md`.

- [N:ai] The web's entry for `WebEnv` (`L3.2`), asked by the owner as "why is this???" over the
  workaround of `L2.83` (parts 212 to 221). Three ways were each built as a draft in a worktree,
  checked by a second agent and compared (7 agents, `opus high`, 1,033,286 tokens;
  [research/web-deps/](research/web-deps/compare.md)); option A was finished and committed in
  its worktree by an `implementer` and read by a `reviewer` (2 agents, `opus medium`, 240,831
  tokens), then brought onto the step's branch by the main session's cherry-pick, as the
  Shape's review was reading the main tree. Seen: the implementer's `make check` on the
  worktree's stage and the main session's on the main tree at `L3.2`, exit 0 each (unit 86
  files and 541 tests, e2e 20 files and 134 tests). The reviewer found no bug and no strict
  break; its two doc lines are `L3.3`; its third finding is the `Later` item on
  `apps/CLAUDE.md`. Not shown: CI (the step has no PR yet), a deploy, a browser.

- [N:ai] The owner's words gathered while the code pass builds (part 226), built after its
  review in one run, each unit a commit with `(OWNER)`:
  - `RunStartOutcome.Started` carries `to: StartedRun` beside `from`; `buildStartOutcome`'s
    `queued` arm builds it by `RunFactory.start(queued)`; `withRun`'s `Started` arm writes `to`
    under `from`'s id and status; the one assertion of `run-factory.test.ts` that reads
    `Started` follows (the Shape's second `[Q:ai]` holds the diff). Ends the Later item on the
    abandoned Run's next variant whole.
  - `apps/CLAUDE.md`, The web: after "`@app-template/packages/ui`" comes " and, in
    `vite.config.ts` alone, its `/config`"; `make doc-lint` after it; ends the `Later` item on
    that line. With `L3.2`'s word in the root `CLAUDE.md` it is an instruction file's change:
    the question about the replays is put to the owner once it lands.

- [N:ai] The code pass built whole (`L3.5` to `L3.11`, one `implementer`, `opus high`, 237,328
  tokens, about 9 minutes), the first step built in the mode of `L2.82`. Seven commits, a unit
  each in the Shape's order, 30 files, 291 insertions and 264 deletions, the files of the
  compiled draft. Its report: `make check` exit 0 behind each commit (unit cases 543, 543, 542,
  542, 550, 550, 550; e2e 20 files and 134 cases each time), a red run for each unit's new
  cases but unit 7, which has none, the five searches of the Visible check printing nothing.
  The main session's own `make check` at `L3.11`: exit 0, lint 365 files, unit 87 files and 550
  cases, e2e 20 files and 134. Against the draft one line differs, a lambda for a guard passed
  bare (`callback-is-a-lambda`); two reds count otherwise than the Shape said (`>` for `>=`
  fails 1 case, the limiter without `Effect.fromResult` 2). Stated in its messages without the
  mark, and unverified: a failed Run's stored stack names `run-factory.ts` below its first line
  (`L3.7`); the retry's trace loses its transaction's span (`L3.11`). What the mode showed: the
  owner's words reached the main session while the build ran (parts 226 to 228) and were
  gathered here; the implementer left the ticket's edits unstaged, as its brief said; no stop
  was needed.

- [N:ai] The review of the code pass (`L3.5` to `L3.11`): five passes, each checked by a second
  reviewer (ten agents, `opus`, 1,500,072 tokens;
  [research/l3/review-code-pass.md](research/l3/review-code-pass.md)). No bug and no strict
  break; the range equals the compiled draft but for the one declared line; the Hunt ran both
  revisions side by side (the setting over 20 environments, the reply's start, the limits) and
  found the same results. 17 findings, 16 confirmed, 1 refuted. Taken by the `REVIEW` pass: a
  case for the owner of the ask's and the retry's chat read; a line of
  `docs/knowledge/observability.md` the retry's trace made inexact; a doc comment that says its
  name; two test texts with an unreachable fallback; two message reads that spell their where;
  four corrected statements of the build's messages. Declined with their ends, in `Later`: the
  setting by `Config.flatMap` (the owner's), `RunNotFoundError` split (a served contract), a
  non-empty status list, the rule's line for the second build. The two statements the build's
  messages left unmarked are both seen since: the abandoned Run's stored text names
  `run-factory.ts` below its first line; the retry's trace loses `sql.transaction` with its
  `BEGIN` and `COMMIT` spans (over a stub connection, no trace of the app).
  `gh pr checks 163` at `d8b03c130b`: nine jobs passed.

- [N:ai] After the review, one run of the same `implementer` (resumed, 288,034 tokens for its
  whole run, about 4 minutes for this part): `L3.13 (REVIEW)`, the review's fixes; `L3.14
  (OWNER)`, `Started` carrying `to`; `L3.15 (OWNER)`, the half sentence of `apps/CLAUDE.md`. Its
  `make check` behind each and the main session's at `L3.15`: exit 0, unit 87 files and 550
  cases, e2e 20 files and 134. Seen red: a wrong owner in the ask's or the retry's read now
  fails exactly the first case of its file (191 passed with the old test files, which bears out
  the correction of `L3.10`'s message); `to` left out or built from another Run fails 1 of 6.
  Beyond its brief, in `L3.14`: two tiles of the README's image showed the call `withRun` no
  longer makes (`.misc/readme/build.py`, `patterns.svg`), and a case's title names `to`. These
  three commits were read by the main session alone, no review pass.

- [N:ai] `L3.17 (OWNER)`, the same `implementer` resumed: the Run limit's setting read by
  `Config.flatMap` over its toggle with `Boolean.match` (part 230, answer 2; a `fix`, as an
  operator sees another error at start: a toggle on with a bad count names the count's key
  alone). Its `make check` and the main session's at `82197d7d52`: exit 0, unit 87 files and
  550 cases, e2e 20 files and 134. Seen red on the setting's five cases: the two edited rows
  over `L3.9`'s code fail 2; the arms swapped fail 4; the count read while the toggle is off
  fails 2. It stopped once with `BLOCKED:` on the one environment that differs (Knowledge, the
  note after part 231) and went on by the main session's word. The first build of L3 ends here:
  the owner accepted the code (parts 230, 231).

- [A:ai] 2026-12-23 (parts 229, 232, 234), the study of the project's own agents and lab skill
  against current guidance: `research/agents-study/report.md`, its sources files 1 to 13 beside
  it (thirteen agents on `opus`, 1,928,176 tokens, read-only). Its five proposals wait on the
  owner; no skill, agent's definition or rule is changed. Two things it found for this lab: the
  free review's true finding that `docs/knowledge/roadmap.md` says "which usage's two follow in
  L4" under `From spend-limits`, whose L-numbers are that lab's (for L3's docs build); and that
  agent created and removed two stray links in the untracked `node_modules/.bun` of the main
  tree (its own report; no tracked file changed).

- [N:ai] 2026-12-23, the second build's texts redrawn read-only at `b55a210157` (a `shaper`,
  three reviews: rules for rules, facts, decisions; a revision; five agents on `opus`, 1,196,924
  tokens): [research/l3/rules-v2.diff](research/l3/rules-v2.diff) replaces `rules.diff` (38
  files, +772 −603; rules 139 → 142), what differs from it and what is left for L4 in
  [research/l3/rules-v2-changes.md](research/l3/rules-v2-changes.md), and what the owner reads
  before it lands in [research/l3/owner-table.md](research/l3/owner-table.md): three questions,
  17 rows he has not decided, 43 that write his decisions down. All 41 findings of the reviews
  are settled in it. Seen by the main session: `git apply --check` passes at `b55a210157`; the
  docs lint's own command over a scratch copy with the diff applied exits 0. Not run with
  these texts: `make check`, `make link-check`. **Waits on the owner's answer to the table.**

- [N:ai] The second build, by an `implementer` (`opus medium`, 97,209 tokens): `L3.22`
  (`499eb18f6d`, the rule files and the `CLAUDE.md` files, with six docs lines moved to a new
  rule id so no anchor dies between the two) and `L3.23` (`af89b5e362`, `README.md` and
  `docs/knowledge/`); 38 files, +773 −604, `research/l3/rules-v2.diff` line for line but the
  roadmap line the main session ordered ("on, the form usage's two are still to take."). Its
  `make check` behind each and the main session's at `af89b5e362`: exit 0, lint 365 files, unit
  87 files and 550 cases, e2e 20 files and 134. `git grep` for the four old ids outside
  `docs/tickets/`: none.
- [N:ai] Its review, sized as part 235 says (Intent, and Rules in two halves; three `reviewer`
  agents on `opus`, 723,526 tokens; no second reader, the main session read the lines each
  finding cites): [research/l3/review-rules-build.md](research/l3/review-rules-build.md), 19
  findings, none refuted by those lines. They wait on the owner, as each edits a rule: a
  status move of a record that is no union lost its check (I1); an insert may leave out a
  field its constructor defaults, as the chat does (I2, R1); a command over two modules is
  called by its handler (P1, P5); the example of a refusal becomes a reorder (P2); an answer
  that may be empty against a named record's absence (P3); `cancelOrder` as a command (P4);
  wordings and examples (P6, P7, R4, R5); "a literal constant is camelCase" (R2);
  `AnthropicConfig` is `@effect/ai-anthropic`'s (R3); two docs lines (I3, I4). `L3.22`'s
  message says each changed line is a row of the owner's table; three are not (I5): a
  transport's middleware outside `wrap-or-compose-by-who-needs-it`, the fields an insert
  takes, a recovery at the step whose failure it catches. P8 and R6 are `Later` items for L5.
- [N:ai] The toolkit's change, drafted read-only at `af89b5e362` (a `shaper`, two reviews, a
  revision; four agents on `opus`, 708,117 tokens): [research/toolkit/](research/toolkit/),
  `owner-read.md` first. Nothing of it is applied; it waits on the owner's reading.

- [N:ai] `L3.25 (REVIEW)` (`8e827643c6`, the same `implementer` resumed, 169,084 tokens in all):
  the fifteen fixes of part 239 in 13 files, +55 −46. For I1 it also changed three lines beside
  the reviewer's sentence so the block agrees with it (the Applicability no longer limits the
  rule to a union; the Purpose and the Tier name the check on a record that is no union); the
  main session read that diff. Its `make check` and the main session's at `8e827643c6`: exit 0,
  lint 365 files, unit 87 files and 550 cases, e2e 20 files and 134. Not compiled: the new
  examples (`OrderReorder`, `ShippingSpeed`, `OrderNotice`). L3's builds end here; its close
  waits on the owner's word on the replays and on PR #163's merge.

## Knowledge

- [D] 2026-12-22 (owner, `request.md` parts 7, 10, 11): the variants are `Model.Class`; the Run a
  union on `status`; the message a union by author, its Run required; the chat one model; matches
  total and the union's own; no tests of types alone.
- [D] 2026-12-22 (parts 7, 13, 16, 17, 20): factories make the variants; a group per act named for
  what it yields, pure; entities inlined, stores gone; the events are built and sent by the use
  case after the commit; an ask yields one record, `AskedMessage`.
- ~~[D] 2026-12-22 (parts 7, 13): repositories answer in rows.~~ → 2026-12-22 (part 64) below.
- [D] 2026-12-22 (part 8): the rules and `CLAUDE.md` lines are edited after the code is accepted;
  until then a departure is a `Later` line.
- [D] 2026-12-22 (part 22, "other ok"): size medium; the rule `paths:` globs are re-pointed in the
  step that moves the folders; a refusal is a `Result`; ~~the chat is loaded inside the
  transaction~~ → part 143 below.
- ~~[D] 2026-12-22 (part 22, "other ok"): a row becomes a variant in a row mapper under
  `infra/data/`.~~ → 2026-12-22 (part 64) below.
- [D] 2026-12-22 (part 22): `ChatState` goes, the UI derives a chat's state from its newest Run;
  every pure unit sits in `domain/`; no `.service` suffix; the module's folders are `domain/`,
  `use-cases/`, `controllers/`, `infra/`.
- [D] 2026-12-22 (parts 23 to 25): `*` is the module; a use case per intention
  (`AskMessagesUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase`); `UserChatController`
  holds all a user needs, `askMessage` and `retryMessage` too, ~~each method taking the user first,
  positional~~ → 2026-12-23 (parts 121, 127, 128) below: each takes a where.
- [D] 2026-12-22 (parts 27 to 29): the code lands in one or two steps, the limit of a step's size
  lifted for them, then one audit of the whole; the lab skill gains such a mode only at this
  lab's close, as a lesson.
- [D] 2026-12-22 (parts 33, 36): a variant holds only the properties and values of its own state;
  the variants and the life cycle (the factories from one variant to the next) are drawn first,
  and code then matches totally over the variants or reads a field of a variant known by type;
  matching wherever it has place.
- [D] 2026-12-22 (parts 34, 35): the api serves the models' unions; a Run serves only its
  variant's own keys, so `assistantMessageId` is absent outside `done` and no variant holds a
  `null` field for it.
- [D] 2026-12-22 (part 37): L1 closed; no replays after its `paths:` edits.
- [D] 2026-12-22 (parts 38, 41): once the owner has read and accepted L2's Shape, its skeleton and
  bodies run without a stop for him; L3's draft is written while L2's code is audited, one audit
  reads both, and the rules enter the branch only after his "the code is good".
- ~~[D] 2026-12-22 (part 38): no push to `origin` until the owner says so in plain words; the
  branches stay local and no PR opens.~~ → 2026-12-22 (part 55) below.
- [D] 2026-12-22 (part 44): the wire stays a union by its discriminator with no `null` key; a
  flat record of nullable fields is the other whole form, and only a mix of the two is refused.
- [D] 2026-12-22 (part 45): the Shape lists each rule the unions, the matching and the grouping
  depart from, with its tier, the part that covers it, its cost and its end in L3.
- [D] 2026-12-22 (part 46): the Run's columns are one base field list spread into every variant;
  a column a status never fills is there an always-none `Option`, `null` in the row and off
  every json variant. Other modules' unions take the same form, a rule line of L3.
- [D] 2026-12-22 (part 47): a file outside `application/core/chat`, in `kernel/` too, changes
  where the remodel needs it.
- [D] 2026-12-22 (parts 48 to 50): every name speaks in the business's voice, so that a use case
  told aloud is a sentence: `RunFactory.queue`, `retry`, `start`, `complete`, `fail`;
  `MessageFactory.ask`, `reply`; `.decide` on the acts `MessageAsk`, `RunRetry`, `RunStart`;
  `MessageReply.complete`; the names under `infra/` stay technical. A new queued Run is made by
  the insert after the act decides, `RunFactory.queue` and `retry` returning its input.
  → `MessageFactory.ask`, `RunFactory.retry` and `.decide` on `MessageAsk` and `RunRetry`: parts
  149 to 156 below.
- ~~[D] 2026-12-22 (part 51): the stored statuses of a Run become `queued`, the in-flight word,
  `failed`, `completed`; `done` → `completed` is settled, the word in place of `generating`
  ("runned (think about this)") is open until he picks it.~~ → 2026-12-22 (part 56) below.
- [D] 2026-12-22 (part 52): every review and every research is an agent's, outside a lab too;
  the main session runs neither by its own commands.
- [D] 2026-12-22 (part 54): the word in place of `generating` names a stage any asynchronous
  work passes, not what the chat's worker does; the four statuses are meant for every table of
  asynchronous work, which a generic table, or a generic object a table is built from, will give
  other domains later.
- [D] 2026-12-22 (part 55): the push to `origin` is allowed, so the branches are pushed and the
  PRs open as the lab's flow has them, each merge still on his word; the Intent is rewritten by
  the main session.
- [D] 2026-12-22 (parts 51, 56): the stored statuses of a Run are `queued`, `started`,
  `completed`, `failed` (`generating` → `started`, `done` → `completed`), so its variants are
  `QueuedRun`, `StartedRun`, `CompletedRun`, `FailedRun`.
- [D] 2026-12-22 (part 57): the main tree's local database is reset (`make reset && make
  app-start`) once the regenerated `init` migration lands, its local data lost; the main
  session runs it, no agent does.
- ~~[D] 2026-12-22 (part 22, "other ok"): the Run union first; `ChatMessager` renamed
  `ChatAsker`.~~ → parts 23 and 27 above.
- [D] 2026-12-22 (part 62): `MessageFactory.ask` and `MessageFactory.reply` return the insert's
  input, and `makeInsert(UserMessage)` or `makeInsert(AssistantMessage)` makes the message, as
  part 50 set for `RunFactory.queue`: "YES". → `MessageFactory.ask`: part 154 below.
- [D] 2026-12-22 (part 63): the stored `failure.cause` of a Run a worker found already started
  keeps its first line alone; `RunStart.decide` builds the cause, and the span lines the
  aggregator's effect gave are not brought back: "ok".
- [D] 2026-12-22 (part 64): the repositories return models; what each accepts is drawn and put
  to him before the code changes.
- [D] 2026-12-22 (part 65): the chat's context is a domain model of its own, in its own folder
  under `domain/`, as the Run limit is.
- [D] 2026-12-22 (part 67): `ChatRead` goes; each repository holds a `getOne` that answers the
  model or fails with the record's not-found. The repositories stay under `infra/`: the domain
  is no place for them. `use-cases/reply-to-message/` is unwrapped into `use-cases/`.
- [D] 2026-12-22 (parts 67, 68): a per-stage setting is no use case's file; the chat's two
  (`UserRunLimit`, `ChatContextTokensLimit`) sit in `infra/settings/`. → the second: part 148
  below.
- [D] 2026-12-22 (parts 68, 69): `infra/` imports `domain/`, the whole of it; the domain imports
  none of the module's other folders. The fact line that says otherwise changes in L3.
- ~~[D] 2026-12-22 (parts 72, 73): an insert takes the factory's input and answers the made model,
  its id and times made inside the repository: "B seems like ok", then "OK". The wheres and
  sets are typed over the model's fields and declared in the repository's file.~~ → 2026-12-23
  (parts 99 to 107) below.
- [D] 2026-12-22 (parts 70, 73, 74): the domain's `ChatContextTokenizer` is the
  `ChatContextBuilder`; the class of that name above it becomes two, `ChatContextReader` and
  `ChatContextSummariser`: "ok". The context stays a list of messages, never one text.
- [D] 2026-12-22 (parts 75, 77): a use case is the top level of execution; a class with I/O that
  any use case may call is a service and sits in the module's `services/`, beside
  `use-cases/`: "B — своя папка services/". A domain service is a pure function over several
  models and sits in `domain/`. Part 22's "no `.service` suffix" stands until he says otherwise.
- ~~[D] 2026-12-22 (part 82): a write answers what it wrote (an insert the made model, `move` the
  Run as written, the chat's `update` its `updatedAt`); `RunStatement` and `ChatStatement` sit
  in the repository files, so the columns a write sets are proven by unit tests: "OK".~~ →
  2026-12-23 (parts 99 to 107) below.
- [D] 2026-12-22 (parts 80 to 85): the class that refuses a new Run past a limit is `RunLimiter`,
  its method `ensureWithinLimits`; no charge is modelled, a limit runs from zero to its bound.
- [D] 2026-12-22 (parts 86 to 89): a status change stays a "move", no `RunTransition`. A unit
  that uses a repository is a service, not a static that takes it as an argument: "this should
  be like service"; what that makes of `failOnRefusal` is decided after the repositories' step.
- [D] 2026-12-22 (part 90): a chat deleted while the assistant replies has its summary asked and
  billed before the write dies; the context stays read once: "ok".
- [D] 2026-12-22 (parts 91 to 93): the domain's `ChatContextBuilder` splits by the summariser's
  example, a class a job with one entry: `ChatContextBuilder.build` (what is sent),
  `ChatContextCutter.cut` (where the cut falls: `remain` and `summarised`), and the size in
  tokens with `ChatContextPolicy` (`isOverLimit` takes the usage): "ok". → the cutter's answer:
  part 156 below.
- [D] 2026-12-22 (part 95): `RunSend` is a service over the repository, `failOnRefusal(queued)`
  taking no repository: "ok". The step's PR opens as a draft before his read of the code: "ok". → gone: part 177 below.
- [D] 2026-12-22 (part 96): a group's pieces that only the group calls stay off its surface:
  `ChatContextCutter` exports `cut` alone, and its cases go through `cut`: "ok".
- [D] 2026-12-23 (parts 97, 99, 100): a repository is free of the module's rules and takes them
  from above: "Repositories should be free from context and flexible. Don't force some
  additional rules logic, flexible and pass "rules" from top." `RunRepository` holds a method
  per kind of statement (`insert`, `update(set, where)`, `getOne`, `count`), no `getActive` and
  no `move`; the caller passes the statuses a read names and the guard a write runs under. No
  domain unit returns a repository's shape ("should return Domain like output"): every Run a
  write stores is made by a domain act or factory from the Run as read. The Intent's sentence
  "A write of a Run takes a move the life cycle allows; any other does not compile" then holds
  at the factories, not at the repository's parameter; its new text is proposed to the owner in
  the redraw's Decision 1. The same form holds for the chat module's three repositories
  ("gained experience from run repository apply to others").
- [D] 2026-12-23 (parts 99, 101, 102, 107): each insert takes `<Model>Fields`, any record of
  its main model with the minted fields left out ("Repositories accpet main models. Chat,
  Message, Run and if needed omit fields ... And call them *Fields"; "It should accept any
  run"; "What about title?"), and answers those fields with what it minted, by a generic
  signature and no overload ("1. b"); an update answers its `updatedAt`. A write still answers
  what it wrote, as part 82 said.
- [D] 2026-12-23 (parts 108, 109): a signature carries its caller's narrow type through by a
  type parameter where the answer depends on the argument: "Generics is our power! We should
  use it where we could for things like this. To make types flexible". An insert of a Run
  answers the model of the variant its fields name, so no caller makes one with `new` from an
  insert's answer; a factory in `domain/run/` stands in only where the generic needs a cast.
- [D] 2026-12-23 (parts 103, 104): no `<Name>Statement` class and no `setColumns`; an update's
  body calls the row codec and drops the `id`, and the repository e2e proves the columns: "OK".
- [D] 2026-12-23 (parts 98, 99, 100, 107): a read's order is an option its caller passes,
  `selectMany(where, options?)`, as the kernel's `EntityOrder` value ("Make it as option and
  pass where needed"; "2. a"); a read of one orders nothing at its root.
- [D] 2026-12-23 (parts 98, 107): the where of a read of many is `<Models>Where`, of one record
  `<Model>Where` ("3 a"); the form clause that names them otherwise changes in L3.
- [D] 2026-12-23 (parts 104, 105): `toRow` picks a message's Run by a total match on its
  author: "OK". The relations of `messages` are `userMessageRun` and `assistantMessageRun`
  (part 100: the owner offered `userRun` and `assistantRun`, the main session answered with
  these, and he did not object).
- [D] 2026-12-23 (part 106): the redraw is built in one pass by one implementer, in two
  commits, the renames and then all the rest: "ok". A step past ~400 changed lines stays one
  step on his word.
- [D] 2026-12-23 (parts 111, 115): the Intent's sentence on a Run's write says what the types
  give: a factory called on another variant does not compile, and that a set comes from a
  factory is held by review ("OK" to option A; part 111's text promised a refusal at the write).
- [D] 2026-12-23 (part 115): a read of a Run names its chat and its user ("YES"); a Run's update
  answers the variant it wrote, by a type parameter ("OK").
- [D] 2026-12-23 (parts 116, 117, 118): what the chat module taught (the repositories, the
  generic signatures, Effect's code style) is written into the rules, as the lab's last step
  after the current one, so later changes and reviews follow it; the chat first, then the
  other modules, `apps/`, `packages/`, `runtime/`, `kernel/` and `scripts/`.
- [D] 2026-12-23 (part 114): Effect's code style (pattern matching, the control flow operators,
  no excessive nesting) is applied everywhere and held: "we should apply it and force it". It
  reads as the survey found it at the pinned version (part 128: "YES"): a total match, with no
  default arm, for a choice of behaviour over a closed key or a union's variants; a table for
  data; an `if` with an early return for a choice of two; a flat generator; and no new check,
  the rule and one pass over the code holding it.
- [D] 2026-12-23 (part 129) ~~the other modules, `apps/`, `packages/`, `runtime/`, `kernel/` and
  `scripts/` are brought to the rules in this lab, as steps after the rules step~~ → part 139
  below.
- [D] 2026-12-23 (part 139) ~~the lab ends with L3: the current step and the rules step land on
  `main`, and the other modules, `apps/`, `packages/`, `runtime/`, `kernel/` and `scripts/` are
  brought to the rules by a lab of its own, started anew from that `main`: "Lets finish with
  current and L3, merge it with a new rules/code and as new init will start L4". Its input is
  the roadmap's `Later` and the surveys of 2026-12-23.~~ → part 193 below.
- [D] 2026-12-23 (parts 136 to 138, 141): the ask's transaction is a step of its own,
  ~~`queueMessage(where, text)`, as the reply's `completeRun` is; the chat is read inside it, as
  the check of its active Run and the insert share one transaction~~ → part 143 below. The
  retry (→ part 156 below), the title and
  the module's four services stay whole, and none of their branches becomes a match: "ok". An
  `Option`'s branch is an `if` with an early return where one side leaves or skips a step, and
  a total match where each side gives the value the flow goes on with; the rule's line is L3's.
- [D] 2026-12-23 (parts 130, 134): the domain keeps a folder per model and gets no
  `domain/services/`; a domain service is a pure group over two or more models that sits in
  the folder its name starts with, the word defined in L3; the folder is looked at again at
  the `usage` module's step, where pure units join two aggregates: "YES". A chat's stored
  values are made by the domain: `ChatFactory.title`, `ChatFactory.cut` and
  `ChatContextFactory.compact`, one round of L2 after the reply's; a new chat's fields keep
  no factory. → `ChatFactory`: part 163 below.
- [D] 2026-12-23 (parts 121, 127, 128): each method of the controller takes a where picked from
  the model it reads, keyed by that record's `id`, and a value that is no filter as a second
  argument: "OK", "YES". It replaces the positional form of parts 24 and 25.
- ~~[D] 2026-12-23 (parts 120, 126): the ask's transaction answers the domain's values,
  `{ message, chat }`, the asked message made in the domain; what is decided from the chat is
  decided where it is read. The key is `message`: "message already has type which telling
  asked".~~ → part 143 below.
- [D] 2026-12-23 (part 119): the domain is organised by DDD's building blocks (value objects,
  entities, aggregates, domain services, domain events, factories, repositories), as the three
  pages he named describe them: "We should flow DDD principles when organising domain".
- [D] 2026-12-23 (part 112): the sweep's findings outside the chat module go to the roadmap's
  `Later`, each a change of its own; those that meet L3's rule lines stay here.

- [D] 2026-12-23 (part 144): the reply's where is picked from the user's message it reads,
  keyed by `id`: "OK".
- [D] 2026-12-23 (parts 143, 154): the ask's step is `queueMessage` and answers the message;
  the chat is read in `ask`'s own scope, before the transaction: "queueMessage return message /
  chat get in outer scope in ask". It bends `flow-commits-whole-or-writes-nothing`'s "reads
  inside that transaction"; no run shows a cost, as the transaction opens a bare `BEGIN`, the
  read takes no lock and the active Run's index is the guard of two asks at once. → the
  step's name: part 169 below.
- [D] 2026-12-23 (parts 145, 146, 149, 152, 154): the ask is a domain service, `ChatAsk`, each
  static named for its work: `ensureAllowed` hands back an `AskableChat`, `buildMessageFields`
  takes it and answers the insert's fields, a message's id and time being minted by its
  insert. "We should do it as DDD service"; a name "should reflect action". `MessageAsk`,
  `ChatPolicy.ensureNoActiveRun` and `MessageFactory.ask` go, and the asked message is made by
  its constructor.
- [D] 2026-12-23 (part 156): the retry takes the ask's form (`ChatRetry.ensureAllowed`,
  `buildRunFields`), `isNew` joins `ChatAsk` and `ChatPolicy` goes; the context's cut is one
  decision of the domain, `ChatContextCutter.cut` answering an `Option` of what to summarise
  and what remains: "1-3 ok".
- [D] 2026-12-23 (part 148): the chat context's tokens limit is no per-stage setting: its
  value is a constant of the domain, and the Reference stays for a test's lower limit; a
  message's text as a branded schema waits for the next lab, with the token counts and
  `Nanousd`; a Run's usage counts are at least 0: "OK".
- [D] 2026-12-23 (parts 153, 155): a constant's name stays camelCase, as the code's seventeen
  literal constants are: "OK".
- [D] 2026-12-23 (parts 157, 158): a choice over an `Option`, a `Result` or a union where each
  side gives the value the flow goes on with is a total match of that type, and an `if` with
  an early return stays where one side only leaves: "we should use pattern maching with
  appropriate data types like result option"; "yes". The rule's line is L3's.
- [D] 2026-12-23 (part 161): the retry's chat is read and checked before its transaction, as
  the ask's is, the same bend of `flow-commits-whole-or-writes-nothing` at the same cost: "ok".
- [D] 2026-12-23 (parts 159, 160): whether the values with no one owner (a token count,
  `Nanousd`, perhaps `UserId`) become a shared kernel in `packages/schema` or the conformist
  edge stays is the next lab's question, surveyed there: "okkkkk".
- [D] 2026-12-23 (parts 162, 163): a factory is for a "complex" transition, as a Run's move;
  a simple value is written at the call: "I belive we should use it for some "complex"
  transitions like with run move, but for simple stuff just inline such things. Because it
  seems like factory that is not related to business rules." `ChatFactory.title` and
  `ChatFactory.cut` go and the three calls write their set (`L2.61`), which replaces the
  "YES" of part 134 for the chat's two sets. Where the line between the two falls for the
  whole project, and whether a named pure helper stands between them (part 164: "Or create
  separate like "utils" factory inside services like transformers or mappers"), is open
  (part 165: "What options we could have? So this approcach will be on full project ot use as
  example.").
- [D] 2026-12-23 (parts 166, 167): the reply's message fields are built by the reply's domain
  service, `MessageReply.buildMessageFields(started, text)`, as the ask's by `ChatAsk`;
  `MessageFactory` goes (`L2.62`): "OK" to that option of three shown as code, over the fields
  written in `completeRun` and the factory kept.
- [D] 2026-12-23 (part 169): the ask's step is `createMessage`: "We don't queue it (like send
  event) we just create message and run. Maybe createMessage?" (`L2.63`). It replaces the name
  of parts 143 and 154 and ends that name's bend of `one-concept-one-form`.
- [D] 2026-12-23 (parts 171, 174): what the assistant's reply answers is no model of the
  domain: "Is part of domain? Maybe this should be inside …/infra/adapters/chat-assistant.llm.ts",
  then "C. Класса нет: локальная схема рядом с TitleObject, наружу — пара доменных значений."
  `AssistantReply` and its folder go; the adapter decodes with a local schema and answers the
  message's text and the Run's usage, read elsewhere as `ChatAssistantAnswer<'reply'>`
  (`L2.64`). Cost: a fake or a fixture that builds a reply is no longer checked when built.
- [D] 2026-12-23 (parts 169, 175): `RunSend` waits for the research on hiding the Runs under
  the queues (part 173): "ok" to that. Its review found his three objections true of the code
  ("very specific case", a function that "accept effect", "on any feect set failure") and
  recommends the catch written in each use case, which would undo part 95. → part 177 below.
- [D] 2026-12-23 (parts 165, 177): the domain makes a value only where making it decides a
  rule (a refusal, a status set or moved, a value none of its inputs holds, a choice between
  outcomes); any other is written at its call: "OK", and "complex" of part 163 means "decides
  a rule", not long: "yes", so `RunFactory.queue` and `ChatContextFactory.compact` stay. A
  where that itself carries a rule (the title's `title: Option.none()`, the context's head)
  stays in the use case: "OK, look 1."; the title's is the guard its caller writes by
  `concurrent-rule-is-a-guard-in-the-write` (a rename by the user is the rival writer), so no
  rule bends there (the helpers research's check, read against the rule's text by the main
  session). Open on his word: where a flexible home for helpers
  that are no rule sits ("Anything else we could create in some "utils" in like mappers or
  services helpers, or generic helpers. Lets think where we could create this flexible utils
  folder (generic and for services,usecases,etc)").
- [D] 2026-12-23 (parts 170, 177, 178): the limits on an ask and a retry are a line of the
  use case after its chat's check, and the wrapping layer goes: "Yes this is the biggest
  question shuld we create antoher layer as wapper under base?", then "4. ok" (`L2.67`); a
  busy chat answers its own refusal before a limit's: "5. ok" (`L2.68`). It bends
  `wrap-or-compose-by-who-needs-it` (strict), grown from his principle of 2026-11-19; the
  rule's text is L3's.
- [D] 2026-12-23 (parts 169, 177): `RunSend` goes and each use case recovers its own send
  by `Effect.catchTag('QueueError', …)`: "8. ok" (`L2.65`), which undoes the "ok" of part 95.
  Cost: the reaction to a refused send is written in two use cases, against
  `one-source-per-fact` (strict), an item of L3.
- [D] 2026-12-23 (parts 172, 177, 178): the Run's model stays a class per status over one
  spread fields object: "6. ok", after `extend` and a `createRunModel` were compiled outside
  the tree (`extend` cannot narrow a base's column; a class factory needs two casts). One
  helper builds a tagged union of models: "7. ok" (`L2.66`, `SchemaUnion.toTagged`). Open on
  his word: "alwaysNone is it OK? Maybe there are build-in solution? Maybe move things like
  this into shcema package?"
- [D] 2026-12-23 (parts 173, 177 to 179): the Runs are not hidden inside the queues (a
  package knows no app; a handler makes one application call; `queued` and `completed`
  commit with the chat's writes). The reply's bookkeeping in one step of its file
  (`withStartedRun`): "seems like good, but is there in Effect better pattern?", and of
  `Effect.acquireUseRelease`: "We use it in past acquireUseRelease, I don't want it". The
  answer: none. Five forms probed outside the tree and rerun by a checker (the tail by
  `Effect.onError`, `acquireUseRelease`, `acquireRelease` in a scope, `uninterruptibleMask`,
  `onExit`) write the same rows and hand back the same Exit inside the reply's uninterruptible
  region, and `effect-write-to-its-follow-up-uninterruptible` names `Effect.onError` as the
  tail. Built as `L2.69`, an `Effect.fn` of `(newest, work)` so the start keeps a span.
- [D] 2026-12-23 (parts 177, 180): a helper that holds no business rule has no folder of its
  own: inside a module it is a `<subject>.util.ts` beside its callers, at the lowest layer that
  holds one of them, and the generic level is a package by its subject (`packages/schema`,
  `packages/config`): "Беру A OK". It is admitted when it is pure, decides no rule, has a second
  calling file, is more than one library call, and is named for what it builds. With it the
  Intent's line narrows to "every pure unit that holds a business rule or a model's value
  sits in `domain/`": "YES" (it replaces part 22's "every pure unit sits in `domain/`"). `.util`
  widens from "a model's id and value schemas"; the instruction lines and the glossary are
  L3's. No code moves for it in this lab.
- [D] 2026-12-23 (parts 178, 181): `alwaysNone` is sound and no built-in of Effect at the pin
  is better (probes: `Schema.Null` types the value `null`, `optionalKey(Never)` `undefined`
  and takes a row without the key, `Model.FieldOption(Never)` reaches the update and json
  variants, no key loses the decode guard of part 46). It moves to `packages/schema` as
  `SchemaField.alwaysNone` with a refusal that names what it expects: "OK" (`L2.70`), with one
  module's user today. Both copies of `NonNegativeInt` become Effect's `Schema.Natural` in
  this lab, the usage module's included: "OK" (`L2.71`), which ends parts 159 and 160 for
  this value; whether `Nanousd` gets a brand of its own stays the roadmap's.
- [D] 2026-12-23 (parts 183 to 187): the field is `SchemaField.Never` (`L2.72`). The capital
  is his ("Maybe upper chase? Like "Schema.OptionFromNullOr"", as `ConfigFields.Port` is),
  and the word: "Never", over `NotExists` and `Exclude`, which he offered and which were
  turned down since the key and the column stay, and over the main session's `NeverFilled`,
  proposed because Effect's `Schema.Never` is the schema no value satisfies. Cost: two names
  one word apart that behave oppositely; the field's doc says how they differ. It replaces
  the name of parts 178 and 181 (`alwaysNone`).
- [D] 2026-12-23 (part 193): the other modules are brought to the new rules in this lab, as
  a step L4 after the rules step: "L4 lets apply here, module by module. And do it as single
  unit change, mabye few. You could split on commits, But changes should be done as single
  agents change." It replaces part 139 (a lab of its own) and returns to part 129. Read by the
  main session, to be confirmed at L4's Shape: a module is one unit of change (or a few), its
  commits split as the change reads best, and one agent carries a module's whole change from
  its settled Shape to its commits, where L2 ran as rounds on each word of the owner; the
  order is `usage`, then `user` with `identity` (part 194: "what about identity?"; it was left
  out of the first reading, and it reads `user`'s `UserStore`, so the two change together),
  then what lies outside the modules; the lab reaches `main`
  after L4, asked first (part 140). The Intent's No-go on other modules binds L1 to L3 alone.
- [D] 2026-12-23 (part 195): L4 is worked in the largest batches that lose no quality: "Do in
  a wayt to don't loose quality. Just don't need to change files commit by commit bacause it
  take too long time. Make max amount of changes where quality is maximum." So a module's
  change is built in one run of its agent from a Shape settled once, its commits split by
  meaning and each green; what keeps the quality stays: the test seen red first, the main
  session's own `make check`, one review of the module with a verifier per pass, its fixes in
  one round. The owner is asked once before a module (the Shape's true choices) and told once
  after it.
- [D] 2026-12-23 (part 196): the lab skill's modes change the same way: "previously we very
  foucs on each changes on commit, and it take too long. Now we sould make then biggest
  changes at once utils quality is good. And if can that changs orgaaanise into commits." It
  takes up the lesson of parts 28 to 31, 39 and 40 before the lab's close. The skill's text
  is drawn first and put to him as a diff with its options; it is edited on his word, and the
  replays are asked about after it lands (`toolkit-replays-on-the-owners-word`).
- [D] 2026-12-23 (parts 197 to 200): the reply's step `withStartedRun` (L2.69) is `withRun`,
  built as L2.77. He asked for a name that says what the body does, "like handle run";
  `handle` is refused by `name-and-body-say-one-thing`, the main session proposed `trackRun`,
  and he chose "withRun(run)(work)?". The name stands by `verb-marks-the-kind-of-work`
  (`with<Thing>`, as a library's `withSpan`, which also opens, closes and marks a failure);
  the parameter's type `StartedRun` carries the word the name drops. The second pair of
  parentheses was turned down and he agreed ("1 2 ok"): `work` is a function of the started
  Run, no effect, so the partial call is no step of a pipe (unlike the one curried neighbour,
  `billTo`), and a function that returns a function is no `Effect.fn`. The step stays in
  `ReplyToMessageUseCase` (the same answer): `reply` is its one caller and the one flow that
  starts a Run, so no service, no `.util` and no inlining; it moves to `services/run/` when a
  second flow starts a Run (`step-used-once-stays-in-its-flow`).
- [D] 2026-12-23 (part 201): the type in the title of the step's PR, and of the lab's, stays
  `refactor`, though the step changes what the API answers and the project's instructions
  gloss that type "no behaviour change": "Don't care". The question is closed and is not
  raised again at the lab's close; the PR's section "What users and operators see" lists the
  changes.
- [D] 2026-12-23 (part 202): "after finish update lab so I could continue it after reload
  computer". Once the two drawings in flight ended (L3's Shape, the modes), their results
  were moved from the scratchpad into `research/` beside this file, and the note under the
  Map says where the lab stands, what waits for him and what a new session does first.
- [D] 2026-12-23 (parts 203 and 204): the lab's agents run on Opus 5.6 where they name
  `opus`: "change lab to use opus 5.6 and not 5.5 when picks opus". No text of the lab names
  a version (the agents' definitions and `agent-model-fits-the-task` say `opus`), so the
  change is what the alias means: `env.ANTHROPIC_DEFAULT_OPUS_MODEL` in the project's
  `.claude/settings.json` (`L2.80`). Turned down: `CLAUDE_CODE_SUBAGENT_MODEL` with its
  `_FORCE`, which would also put a `fable` spawn on Opus. It goes once the installed Claude
  Code is 2.1.354 or later, where the docs say `opus` is Opus 5.6 by itself (a `Later` line).
- [D] 2026-12-23 (parts 207 to 209): the lab skill's modes change as proposed, on his "ok" to
  three questions: one default, a step built whole, a skeleton only on his word after a
  signal; the `implementer` commits each unit as it turns green; no stop after the first
  commit. He added: "but if ticket is big we could divide it on big multiple changes", now a
  sentence of the skill's rail 5 (a ticket bigger than one step is divided into several such
  steps, each a row of the Map, and so is a module one Shape cannot settle). Landed as
  `L2.82`; it holds from L3's code pass on.
- [D] 2026-12-23 (part 210): the replays after the lab skill's change are not run ("1 dont
  run"); L2 closes and PR #161 merges into the lab's branch ("2 ok"); L3's four rows are
  shown to him as diffs and explained before he answers ("3 show and explain diff").
- [D] 2026-12-23 (part 212): L3's four rows, "ok" to each. D9 (A): `RunRepository.getOne`
  loses its status generic and what exists only for it. D15 (A): the retry's one insert runs
  with no transaction; the rule's line lands with the rules, reworded "A write that commits
  alone is that one statement, with no transaction opened." D19 (a1), for every module, with
  two additions: a check only some callers need stays a composed unit, and a refusal around
  a library's client is outside the rule; no code changes for it. Q1 (A): `RunStart.decide`
  splits into `RunPolicy.ensureActive` and a `RunFactory.buildStartOutcome`, `withRun`
  keeping `Match.valueTags`; D30 (a), `decide` among the vague words, follows with the
  rules.
- [D] 2026-12-23 (part 220): the web's page stops reaching `packages/config` and
  `packages/schema` by option A of `research/web-deps/` ("ok, let's A for now, but leave
  comment about workaround"): `WebEnv` moves behind an entry of its own,
  `@app-template/packages/ui/config`; `schema-field.ts` imports `Model` from
  `effect/schema` again; the root `CLAUDE.md`'s line of entries gains `/config`, on his word
  for this change, ahead of the lab's No-go on instruction files; it lands as a unit of
  L3's build, a commit of its own. Option C (`encode` behind `/config/writer`) is not done,
  option B (a substitution on the generated client) and Vite's `optimizeDeps.exclude` are
  turned down. "leave comment about workaround" is read by the main session, and said to
  him so, as: the marker `WORKAROUND(vitejs/vite#23757)` stays in the tree, on the index
  the page imports, naming what must not come back while the issue is open; his other
  possible meaning, the import `effect/schema/Model` kept with its comment, waits on his
  word.
- [D] 2026-12-23 (part 225): L4 does not start beside L3, not even its Shapes ("ok, lets
  wait to fully prepared for l4"): it opens once L3's rules and docs have landed.
- [D] 2026-12-23 (part 226): "1 ok 2 ok 3 ok 4 ok" to the four questions after the Shape.
  (1) The Intent's two sentences the build makes false are replaced, as the Shape's first
  `[Q:ai]` words them. (2) `RunFactory.buildStartOutcome` builds the started Run too:
  `Started` carries `to` beside `from`, and both arms of `withRun` only write. (3)
  `apps/CLAUDE.md`'s line on the web's imports gains "and, in `vite.config.ts` alone, its
  `/config`", on his word ahead of the No-go on instruction files. (4) L3 gets its draft PR
  into the lab's branch now, so CI reads each push. (2) and (3) came while the build ran:
  they are gathered in L3's Notes and built after its review, each a commit with `(OWNER)`.
- [D] 2026-12-23 (part 230): "ok, what is next?" to three questions, read by the main session as
  yes to each and told to him so. (1) The chat's code of L3's first build is accepted, his "the
  code is good": the rules and docs may follow. (2) The Run limit's setting is read by
  `Config.flatMap` over the toggle with `Boolean.match`, the count read only when it is on; it
  replaces the Shape's pick N1 (two shapes and a `Match`), and usage's two settings take this
  form in L4. (3) The replays after the two `CLAUDE.md` words (`L3.2`, `L3.15`) are not run
  now; the question comes once, after L3's rules land.
- [D] 2026-12-23 (part 231): "1-2 ok 3 don't need", by number, to the same three questions: the
  code is accepted and the setting's form taken, as part 230 was read; the replays after the
  two `CLAUDE.md` words (`L3.2`, `L3.15`) are not needed. The question is still owed once L3's
  rules land (`toolkit-replays-on-the-owners-word`), a change of another size.
- [N:ai] 2026-12-23, on `L3.17`'s `BLOCKED:` report: the form of part 230 differs from `L3.9`'s
  in one environment, a process with no variable at all under `ConfigProvider.fromEnv`, where
  the two shapes failed (`Expected object`) and the new form reads no limit, as the setting's
  doc says of an unset toggle; every environment with one variable or more agrees (22
  environments over two providers, the implementer's table). The main session let it be
  built, as the limit the brief set was its own and no harm stands on either side (the api
  cannot start without `DATABASE_URL`: read from the code, not run), and told the owner.
- [D] 2026-12-23 (part 235): the owner agrees with the four proposals of
  `research/agents-study/report.md`, with one correction that binds the first. The review
  exists so that a plan meets the rules before he reads it (where code lives, how it is split
  and deduplicated, its layer): Rules and Design over a Shape stay whole and are never sized
  down. A build whose Shape was so read need not get the heaviest review each time. The
  hardest set, the built-in `code-review` with it, runs where the lab's branch reaches the
  trunk. The toolkit's change is a change of its own, drafted read-only now and landed after
  L3 closes, his reading of its diff first; `/doctor prompt-audit` is his to run before any
  generic line is cut.
- [D] 2026-12-23 (part 236): "ok" to the three questions of `research/l3/owner-table.md`, each
  quoted by him. (Q1) `flow-commits-whole-or-writes-nothing` drops "in a transaction of its
  own": a language model's answer "is stored afterwards". (Q2) A model is a union where its
  fields differ by its status or by a fixed kind of its own. (Q3) A named schema only where
  two fields share a whole rule; a rule one field holds stays on the field, which narrows
  part 132. He named no row of the table: rows 1 to 17 land as proposed, as none was objected
  to (the main session's reading, told to him), row 17 with its `Later` item; rows 18 to 60
  write his earlier decisions down. `research/l3/rules-v2.diff` already holds the three texts
  (seen by `grep` in a scratch copy with it applied).
- [D] 2026-12-23 (part 238): "ok" to the order of actions (L3's rules and docs applied whole and
  reviewed by Intent and Rules; L3's close; the toolkit's change read by him and landed before
  L4; `/doctor prompt-audit` run by him after it; the generic lines cut; L4; the lab's close
  with the full set and the built-in `code-review`, which the main session runs, `ultra` his
  alone, part 237). The code outside the modules is a step of its own, L5, after L4: `kernel/`,
  `packages/`, `runtime/`, `apps/` and `scripts/` held to the rules, a read-only pass first.
- [D] 2026-12-23 (part 239): "1. ok 2. ok" to the two decisions on the review of L3's rules
  (`research/l3/review-rules-build.md`). (1) A status move of a record that is no union keeps
  its check: a pure function that checks the status it leaves against the closed set of
  moves, a move the set does not allow being a defect (I1). (2) The fourteen text fixes land
  in one pass (I2 with R1, I3, I4, P1 to P7, R2 to R5); an insert may leave out a field the
  model gives a constructor default, as a chat is created by `chats.insert({ userId })`, which
  he asked about and the main session showed him in the code. The three changes that had no
  row in his table were named to him; he objected to none. Decisions 3 to 5, on the
  toolkit's change, are not answered yet.
- [D] 2026-12-23 (part 240): "ok" to the three decisions on the lab skill
  (`research/toolkit/owner-read.md`): the limit of 400 words a review goes; a micro change
  that changes behaviour gets the built-in `code-review`; the root `CLAUDE.md` says to reread
  the skill after a compaction (`research/toolkit/claude-md.diff`). His reading of the second,
  in his words: `code-review` runs where everything is merged into the main branch, the lab's
  branch being the base its tasks branch from, and the skill says so; `review.md`'s table has
  it as the lab's close, the five passes over the whole lab. The change lands as rounds of L3
  on a branch and a PR of its own into the lab's branch, cut after PR #163 merges.
- [D] 2026-12-23 (part 241): the insert stays as it is and the rule's fix of part 239 stands;
  nothing is changed for it. A chat created with its first message and an optional title by
  one request is a later lab's change (`Later`).
- [D] 2026-12-23 (part 242): the built-in `code-review` runs on the lab's branch once it is
  fully ready, every task merged into it: the lab's close, as the toolkit's draft has it. The
  main session reads his "yes" so, by the clause that follows it, and not as a review at each
  task's merge; told to him.
- [D] 2026-12-23 (part 243): the rest of the lab runs in a new session; the note under the Map
  holds the order of its steps, and the owner starts that session with a prompt the main
  session hands him.

## Later

- A later lab, on the owner's word (part 241), nothing of it in this one: a chat is created by one request that carries its first message's text and an optional title, so the web sends no separate create before the first ask; the chat and its first message are stored by that one command, and the flow after it stays as it is. It replaces `createChat` taking the user alone (`chats.insert({ userId })`).
- From `L3.22`/`L3.23` and their review (`research/l3/review-rules-build.md`), not ended in L3:
  - The docs for people name real classes of the chat (49 lines, the roadmap not counted): name folders and patterns instead, or a rule says real names are kept on purpose (row 17 of `research/l3/owner-table.md`, landed as proposed).
  - `principles/arguments.md` loads on `kernel/`, `packages/` and `runtime/`, which hold no module and call none (`rule-loads-where-it-can-be-broken`; the review's P8): the scope of every principles file that binds modules alone is settled together in L5.
  - Three e2e files of `kernel/data/__e2e__/chat/` are named `<name>.entity.e2e.ts` where their source is `<name>.table.ts`, against the root `CLAUDE.md`'s "each mirroring its source" (the review's R6): a rename in L5.
- The writers through the repositories:
  - which rules: `one-repository-per-record` (`one-owner-per-record` until `L3.22`), `command-runs-in-its-use-case` (`module-flow-in-its-own-service` until `L3.22`), `one-unit-per-actor-and-aggregate`;
  - where: `application/CLAUDE.md:57-58`;
  - status: open, ends in L3.
- The controller fronting `askMessage` and `retryMessage` (owner, part 24):
  - which rule: `one-unit-per-actor-and-aggregate`'s Applicability, "a command that orders more than one call … is not forwarded through this unit";
  - status: open, ends in L3.
- The controller's verbs (`createChat`, `listChats`, `getChat`, `listMessages`, …):
  - which rules: the `Controller` row of `name-carries-its-role` (`getOne`, `list`, `get<Child>s`) and `verb-marks-the-kind-of-work` (`list` takes no where), both form;
  - status: open, ends in L3.
- The positional ids at the controller:
  - which rule: `repository-question-is-a-where`;
  - status: closed by the owner's parts 121, 127 and 128: each method takes a where.
- One use case per intention inside a module:
  - which rule and lines: `name-carries-its-role`'s `<Verb><Object>UseCase` (written for flows over modules), `application/CLAUDE.md:33-34`, glossary `:379`;
  - status: open, ends in L3.
- The `.service` suffix dropped from chat:
  - which rule and line: the closed suffix list (`.claude/CLAUDE.md:58`) and `name-carries-its-role` (a file's suffix comes from that list); `.service` fits these files, and the owner's word (part 22) is the reason;
  - status: open, ends in L3, where the list says where `.service` still stands (usage, user).
- The folders and the import order:
  - where: `application/CLAUDE.md:7-22`, including the condition at `:16-17`, which is carried over;
  - status: open, ends in L3.
- `application/CLAUDE.md:60`: "`ChatAssistant`, in the chat's `adapters/`" → `infra/adapters/`. Open, ends in L3.
- The roles no longer naming any chat unit:
  - where: `application/CLAUDE.md:38-50`, `:81-82` (`Messager`, `Replier`, `Generator`, "the api's `<Model>Messager`");
  - status: open, ends in L3.
- The rule-group kinds: `Move`, `State` and the `<Model>Store.update(…, <Model>Move…)` form go for chat; `<Model>Factory` and the acts are added (`application/CLAUDE.md:51-55`). Open, ends in L3.
- The codec and the entities: rows are crossed in the mappers, and the entities are inlined into the repositories (`application/CLAUDE.md:73-75`, `:88-92`, `storage-crossed-in-one-place`). Open, ends in L3.
- The move table becomes typed factories (`status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`)). Open, ends in L3.
- A move is a plain function (`effect-function-form`). Open, ends in L3.
- The acts typed over the variants' classes:
  - which rule: `business-rule-is-pure`'s "never the model's class" (form);
  - why: the owner's unions;
  - status: open, ends in L3.
- A refusal as `Result`, against the house form (`domain/chat/chat-ask.ts`, `chat-retry.ts`). Open, ends in L3.
- `null` as a model field type in three Run variants (`absence-spelled-by-its-kind`, form). Open, ends in L3.
- The published units sit in two folders (`files-sit-with-what-changes-with-them`). Open, ends in L3.
- The root `.claude/CLAUDE.md`'s `__e2e__/data/` phrase. Open, ends in L3.
- The glossary and the map:
  - glossary `:71-74` (the user asks a chat; the code says `AskMessage`), `:91-95` (Retry names `ChatMessager.retry`), `:119` (Chat state), `:422-424` (Policy, over a `<Model>Store`), `:429` (State);
  - `docs/knowledge/architecture.md:237-259`;
  - status: open, ends in L3.
- A limit lost for new commands:
  - what: "a command added later fails tsc" (`chat-messager.service.ts:168`). A new use case that queues a Run gets no limit unless its author writes the limiter's line (since `L2.67`; before it, a wrap);
  - status: open.
- The limits as a line of the use case (`L2.67`, parts 170, 177, 178):
  - which rules: `wrap-or-compose-by-who-needs-it` (strict; "a quota or a budget … is never the unit's own purpose") and `unit-keeps-one-purpose`, bent on the owner's word; `flow-commits-whole-or-writes-nothing`'s Applicability supports the line's place;
  - status: open, ends in L3 (the rule's text).
- The reaction to a refused send written in two use cases (`L2.65`, parts 169, 177):
  - which rule: `one-source-per-fact` (strict), bent on the owner's word; the refusal held by a test of each copy, the lost race after it by the retry's alone until `L2.74` adds the ask's;
  - status: open, ends in L3.
- `.util` widened to a pure helper that holds no rule, beside its callers at any layer (part 180):
  - where: `application/CLAUDE.md:8-9`, the glossary's Util, one Applicability line of `step-used-once-stays-in-its-flow` for where a shared step sits; `.mapper` stands in the closed list of suffixes with no file;
  - status: open, ends in L3.
- `SchemaField.Never` (`alwaysNone` until `L2.72`) as a static against `operations-grouped-by-meaning`'s "a single fixed value" read by another file is a top-level constant (`L2.70`). Open, ends in L3 or as a rename on the owner's word.
- `hasAuthor` (`infra/data/message.repository.ts`) and `hasStatusIn` (`infra/data/run.repository.ts`) are one idea over two unions, one taking a value and one a list. Open; a `.util` by part 180 if a third appears. Ended by `L3.8`: `hasStatusIn` is gone, no pair is left.
- `ApiRun` (`apps/rest-api/chat/chat-api.model.ts:16`) calls `Schema.toTaggedUnion('status')` directly, over a plain union whose variant unions no caller reads, beside `SchemaUnion.toTagged` (`L2.66`). Open.
- The controller's `askMessage` and `retryMessage` only forward to a use case since `L2.67` dropped their read (see the item on the controller fronting them above). Open, ends in L3.
- Folders named for being shared stay: `apps/web/shared/` (the api's client) and `runtime/common/` (four files of four kinds). Open, to the roadmap's Later.
- The two reply events carry no Run's id; the dead-letter queues are read by nothing (the owner deferred them on 2026-12-16). Open, to the roadmap's Later.
- From the review of `L2.61` to `L2.71` (no bug; nine agents, `opus`, 1,268,956 tokens), for the rules step or the next lab:
  - `packages/schema/__tests__/schema-union.test.ts`: the run-time assertions of its two cases check what `Model` and `Schema.toTaggedUnion` guarantee (the library assigns onto the union it takes), the helper adding a type alone; the lab's No-go turns down a test of types alone. Which rule: the tests' rule that no case checks what a library guarantees. Open.
  - `SchemaUnion.toTagged` assigns the library's members a second time (`Object.assign` over what `Schema.toTaggedUnion` already assigned onto the same object); a cast to the stated type would do the same. Which rule: `minimal-inside-each-unit`. Open.
  - `limitsPassing` (`L2.67`) joins four doubles copied in both use-case test files (`usagesRefusing`, `budgetsPassing`, `chatsReading`, `idsOf`). Which rule: the tests' rule that a double a second file needs moves once to the shared support (form). Open.
  - The window between the chat's check and the insert now spans the limiter's reads (`L2.68`); a lost race still ends in the bare 500 the roadmap records. Open, to the roadmap's entry.
  - Texts the trunk must correct in the PR's description, as the commits are pushed: `L2.67`'s message gives "a host cannot take an unlimited Messager" as the owner's words, where it is the Decision of the spend-limits commit and his were "inline it inside chat messager with layerWithUserLimits"; `L2.66`'s search for an upstream issue names no query or repository; `L2.70` is typed refactor and changes the text of a decode defect; `L2.71`'s message has one body line of 111 characters.
- `usage` and `user` keep `services/`, `data/` and the `.service` suffix (`application/supporting/usage/`, `application/generic/user/`). Open, to the roadmap's Later.
- A user message without its Run is refused only at decode (`kernel/data/chat/message.table.ts:33-44`). Open.
- More fact and doc lines the move makes false, found by L1's review: `.misc/readme/build.py:400`,
  `:456`, `:473`, `:535` and its rendered `.misc/readme/rules-and-style.svg:76` (the README's
  diagrams: `queues/`, `adapters/`, `services/`, the example `chat-messager.service.ts`);
  `docs/knowledge/tooling.md:108` (`__e2e__/data/`). Open, ends in L3.
- A `queues/` folder added to another module would not load the deployed-names rule, since its
  old glob `application/*/*/queues/**` matched no file and was replaced. Place:
  `.claude/rules/principles/deployed-names.md:3`. Open, ends in L3.
- The lab skill's modes, a lesson of this lab to propose at its close (the owner, `request.md`
  parts 28 to 31 and 39): a mode for a very deep implementation and simpler ones, each with its
  policy of commits in a step and of reviews. What this lab tried, to weigh then: a step as one
  commit with its review after it and no review of a Shape that adds no unit (L1); a whole
  remodel as one step, its bodies by several implementers by folder (L2); when the main session
  may write a small fix itself; the signals that move a lab to a stricter mode. Also (part 40):
  fewer divisions inside a step and between steps, so that one audit of a Shape and one audit of
  a result each cover more changes at once. Place:
  `.claude/skills/lab/SKILL.md` (The rails 4 and 5, Review › When it runs),
  `one-change-per-commit`. Taken up before L4 on the owner's word (part 196): the proposal is
  drawn and refuted, [research/lab-modes/proposal.md](research/lab-modes/proposal.md), its
  text as [research/lab-modes/skill.diff](research/lab-modes/skill.diff) (the skill and three
  agents' definitions; `git apply --check` passes at `6c35d4015f`). Answered (parts 207 to
  209) and landed as `L2.82`, with the review's fixes on top of that diff; the replays are
  declined (part 210). Open, what no run has shown yet: that the owner's words reach the main session
  while an `implementer` builds in the background and that it can then be stopped, and the
  ~1,000 changed lines past which a Hunt or a Rules pass is split. L3's code pass is the
  first step built this way: its Notes say what held.
- After `L3.2` (the web's entry for `WebEnv`, option A of `research/web-deps/`), left open:
  `ConfigFields.encode` still joins `packages/config` to `packages/schema` for every reader of
  settings (option C, drafted in `research/web-deps/C.diff`, not ordered); vitejs/vite#23757
  stays open, and a page file that imports `effect/schema`, or `packages/ui/config`, ends a cold
  dev server again, which the case `main` of `apps/web/__tests__/vite.config.test.ts` shows and
  no lint refuses (the web's zone admits all of `packages/ui`).
- `apps/CLAUDE.md`, The web, "of it imports only `@app-template/packages/ui`", reads two ways
  since `L3.2`: as a specifier it is false (`apps/web/vite.config.ts` imports
  `@app-template/packages/ui/config`), as the part with its entries it holds, and it does not
  say the page stays off `/config` (`line-read-two-ways-has-an-example`). Its end is the
  owner's: the half sentence " and, in `vite.config.ts` alone, its `/config`", put to him with
  the Shape's questions. Ended by `L3.15` (part 226, answer 3).
- `docs/knowledge/roadmap.md` (near lines 841 to 845 at `L3.11`) names `AggregateChatWhere`,
  `ReplyChatWhere` and files under `services/chat/` and `services/facade/`, which L2 removed,
  and `ContextChatWhere`, whose form `L3.10` changed; stale before L3's build (its
  implementer's leftover). Ends with L3's docs. Beside it `docs/knowledge/roadmap.md:959` points at `reply-to-message.use-case.ts:143` for a `catchTag` that sits near line 164, off before L3 too.
- No unit case held the owner the ask and the retry read their chat by (the id was held by the `ChatNotFoundError` case of each): raised by the implementer and by three passes of the review; ended by `L3.13`, an assertion in the first case of each file.
- From the review of `L3.5` to `L3.11` ([research/l3/review-code-pass.md](research/l3/review-code-pass.md)), what its `REVIEW` pass does not take:
  - The Run limit's setting read as two shapes and matched (`infra/settings/user-run-limit.ts`, `L3.9`, the Shape's N1), where `Config.flatMap` over the toggle with `Boolean.match` reads the count only when it is on: one schema less, and an operator's error that names the key at fault (today a toggle on without its count first blames the toggle). Shown by the Design pass and its check: both forms agree over 6 environments but for the error's text; types, lint and 191 chat cases pass with two expected paths edited. Reopens N1, so the owner's; put to him before L4 copies a form into usage's two settings. Ended by `L3.17` (parts 230, 231).
  - `RunNotFoundError` names two failures: a Run not found by id, which the api serves, and a found Run no longer active, which the worker alone meets (`domain/run/run-policy.ts`); so the api's contract lists a `{ userMessageId }` variant no route gives. Splitting it (a `RunNotActiveError` of the worker's own) ends the match of `L3.5` and changes `openapi.json` and the generated client: a served contract, the owner's; not compiled. Open.
  - `RunUpdateWhere.status` takes an empty list, which writes nothing and dies: `Arr.NonEmptyReadonlyArray` type-checks with no caller changed (the check of DS2, whose wider proposal is refuted: a `Pick<ActiveRun, 'id' | 'status'>` lets the read and the written Run swap unseen). Speculative, not owed.
  - For L3's second build: `research/l3/rules.diff` leaves the line of `flow-commits-whole-or-writes-nothing` the retry departs from as context; the hunk gains the owner's sentence of part 212 ("A write that commits alone is that one statement, with no transaction opened."), and the next item's "in a transaction of its own" is settled with it (the check proposes "outside that transaction", his to accept).
- A lesson to propose at the lab's close, of the main session (`L2.83`): it reported a step
  green on its own `make check` and did not read the PR's checks after its pushes, through
  twelve pushes; a machine's caches can hide what CI's fresh install shows. Its end is a line
  of the lab skill, on the owner's word.
- The pin of the `opus` alias, `env.ANTHROPIC_DEFAULT_OPUS_MODEL` in `.claude/settings.json`
  (`L2.80`, parts 203 and 204): Claude Code's model page says `opus` resolves to Opus 5.6
  from v2.1.354, and the installed one is 2.1.352, the newest the Homebrew cask offers
  (`brew info --cask claude-code`, 2026-12-23). Once the installed version is 2.1.354 or
  later the line holds the project back at the next Opus and is removed. Open, ends on the
  owner's word after an update.
- Fit's wire sketch above still shows a Run variant with a `Schema.Null` field: parts 34, 35, 44
  and 46 replaced it (no `null` key on the wire, an always-none `Option` in the model). L2's
  Shape is its home from then; Fit is not redrawn.
- The lab skill's "a lookup by one command, a read of one file … you do yourself" against the
  owner's part 52 (every review and research is an agent's, outside a lab too). Place:
  `.claude/skills/lab/SKILL.md` (its opening paragraph, rail 6) and `agent-model-fits-the-task`.
  Open, ends at the lab's close on the owner's word, as a line that replaces the skill's.
- The names in the business's voice against `verb-marks-the-kind-of-work` (`build` for a pure
  function that derives a value) and the `Factory` and act groups against
  `operations-grouped-by-meaning`'s neighbours: the owner's parts 48 to 50. Open, ends in L3.
- The base field list with always-none columns as the form of a stored union for every module
  (part 46): no rule states it yet (`effect-model-variants`, `stored-record-declared-once`).
  Open, ends in L3.
- The Run's status words in the instruction and doc lines (`.claude/CLAUDE.md`'s line on a Run's
  status, the glossary, `docs/knowledge/database.md`) once part 51's rename lands. Open, the
  instruction line ends in L3, in place.
- Declined at the Shape's Design review, to weigh after the play: `RunWrite` as a
  `Context.Service` (it would be a store again); one where shape for the Run's two guarded
  writes in place of two; `activeRunStatuses` declared in the table and derived again in the
  model. Open.
- A generic table of asynchronous work, or a generic object other domains build theirs from,
  with the Run's four statuses (the owner, part 54: "in future"). Not built in this lab; L2 only
  picks status words that fit it. To weigh then: where it lives (`packages/db` beside `DbColumn`,
  or `kernel/data`), the name of the Postgres enum type `run_status`, and
  `domain-lives-in-modules` (a shared part holds no model). Open, to the roadmap's Later.
- Found by the docs round D, left as they stand: `docs/knowledge/database.md:261` says a read's
  `RunEntitySelectWhere` "takes the id or the user's message under a status", and the type is
  keyed on `userId` alone (`application/core/chat/infra/data/run.repository.ts:15`); the
  `kernel/data` box of `.misc/readme/build.py`'s architecture image lists the three chat
  repositories, which sit in the module's `infra/data/`. Both change again with part 64. Open.
- Roadmap items the remodel makes moot or partly so, kept as written by the round D:
  `docs/knowledge/roadmap.md:592-597`, `:621-624`, `:793-798`, `:957-959`, `:988-992`. Open, the
  owner's at the lab's close.
  the item on `AskMessageUseCase.layerNoDeps` building "an ask with no limits" (its first half moot since `L2.67`: the layer requires `RunLimiter`; its half on the module's entry stands);
- `usage` keeps its two per-stage settings beside the services that read them
  (`application/supporting/usage/services/facade/…/user-llm-usage-limit.ts`,
  `llm-usage-global-budget.ts`), where the chat's now sit in `infra/settings/` (part 68);
  `application/CLAUDE.md:65` states the old place. The line ends in L3; usage's move goes to the
  roadmap's Later with its remodel. Open.
- A read's row reaches `SchemaRowCodec.decodeUnknownOne` as `unknown` once the repositories
  decode themselves, so a change of a relation's nesting fails at decode, which the repository
  e2e alone shows; design C of the comparison kept a private decode typed by the row
  (`repo-models/C-reads-only/` under the scratchpad). Speculative, from the redraw's Design
  review. Open.
- For L3, from the rounds `L2.29` to `L2.34` (`RunSend` itself went in `L2.65`, so its clause here is moot): the service `RunSend` ends in no role noun of
  `application/CLAUDE.md`'s list (`name-carries-its-role`, form; the name the owner was shown,
  part 95), with the roles `Reader` and `Summariser`; `ChatStatement.update` states its type on
  the static, as the type checker refuses it on the generator (`effect-function-form`, form;
  TS2883); the owner's line that a unit using a repository is a service, never a static that
  takes it (part 87), which no rule states yet. Open.
- The columns a branch of `RunStatement.move` picks are not typed against `setColumns`, which
  the pick after them applies (`application/core/chat/infra/data/run.repository.ts`), so a branch
  that picks a column missing from the list compiles, drops it from the SET and still answers it
  as written; `ChatSet` has the same gap against `ChatStatement.setColumns`. The neighbour
  `LlmPriceStatement` derives its set type from its list. Speculative, from `L2.27`'s Design
  review, confirmed by reading. Open.
- `RunRepository` reads one row by the core builder (`select().limit(1)`, `DbFilter.encode`,
  `Arr.head`), where the chat's and the message's repositories read by `db.query.<t>.findFirst`;
  one form for the three would drop `TableFilter` and `DbFilter` from the Run's reads. Worth
  exploring, from `L2.27`'s Design review. Open.
- A chat's first reply that passes the cut's share: the stored messages hold no completed Run
  yet, so the split reads no size, drops none and summarises every message, and, as the
  reviewer of part 91 read it, the context's head stays at the oldest message, so the next reply
  sends the summary and those messages too. As before the remodel; claimed, not run. A case for
  it first. Open.
- A where of the id and the status read counts as "the record as read" (Decision 1's detail): which rule: `status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`); where: `run.repository.ts` `update`, `reply-to-message.use-case.ts` start, complete and onError, the ask's and the retry's `catchTag('QueueError', …)` (`run-send.ts` until `L2.65`); status: open, ends in L3.
- Where names `<Models>Where` and `<Model>Where` (owner, part 107.3): which rule: `argument-shapes-derive-from-the-model`'s form clause "the type names" (`<Model>Where`, `<Model><Method>Where`); where: `RunsWhere`, `RunWhere`, `MessagesWhere`, `MessageWhere`, `ChatsWhere`, `ChatWhere`; status: open, ends in L3.
- An order passed as the kernel's named value (`SelectOptionsOf` with `EntityOrder`): which rule: `storage-crossed-in-one-place`, whose Applicability "A value already in the storage's own types … crosses nothing" reads two ways; where: `message.repository.ts` and `chat.repository.ts` `selectMany`, `chat-context-reader.ts`, `user-chat-controller.ts` `listChats` and `listMessages`; status: open, ends in L3 (a detail to that rule).
- A generic that carries the argument's variant to the answer (owner, part 109): which rules: `overloads-are-call-signatures` and `argument-shapes-derive-from-the-model`, beside which a rule line would sit; where: `RunRepository.insert`, `RunRepository.getOne`, `MessageRepository.insert`; status: open, ends in L3.
- `status: []` renders a filter that matches no row (`getOne` not found, `update` dies; the refuter's reading, not run): which rule: `behaviour-only-as-asked` (whether the type should require a non-empty list); where: `RunWhere`, `RunUpdateWhere`; status: open, ends in L3.
- A read by message in statuses other than the active ones answers any one of several Runs (no order in `getOne`): which rule: `repository-question-is-a-where`; where: `run.repository.ts` `getOne`, the `userMessageId` member of `RunWhere`; status: open, ends in L3.
- An update whose where leaves out `status` compiles unguarded: which rule: `concurrent-rule-is-a-guard-in-the-write`; where: `RunUpdateWhere`; status: open, ends in L3. Ended by `L3.8`: `status` is required.
- The Move form and `<Model>Store.update(…, <Model>Move…)`: where: `application/CLAUDE.md:51-54`; status: open, ends in L3.
- The `<Name>Statement` and entity lines: where: `application/CLAUDE.md:73-75`; status: open, ends in L3.
- A repository's where by `Keyed` and the codec lines: where: `application/CLAUDE.md:88-97`; status: open, ends in L3.
- `RunRepository.update` takes any `Run` under any id and guard: a hand-made variant (`new CompletedRun({ ...queued, … })`) and a where whose id is not the set's both compile (the review of `L2.37` to `L2.39`, shown by a type probe): which rule: `status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`); where: `run.repository.ts` `update`, `RunUpdateWhere`; status: open, held by review on the owner's word (part 115), ends in L3 as that rule's detail.
- The generic that carries the argument's variant now also binds `RunRepository.update` (`L2.41`), a place the line above on generics does not list; and a Run's update answers its Run where a chat's answers its time and a price's nothing: which rule: `write-names-its-rows`' form clause "it returns nothing"; where: `run.repository.ts`, `chat.repository.ts`, `application/supporting/usage/data/llm-price.repository.ts`; status: open, ends in L3.
- `ChatRepository.update` cannot answer a `Chat` from its statement: `Chat.run` is filled by the read's `withNewestRun`; a second read, or a decode without the newest Run, would. Where: `chat.repository.ts`, `controllers/user-chat-controller.ts` `renameChat`; status: open, from `L2.41`'s implementer.
- Three types repeat one derivation, the insert variant's input but what the repository mints: `RunFields`, `MessageFields`, `ChatFields`; one type beside the codec would hold it once. Speculative, from the Design review of `L2.37` to `L2.39`. Open.
- `LlmPriceStatement.setColumns` is the one hand-kept list of an update's columns left: a field added to `LlmPrice`'s update variant would be dropped by `Struct.pick` and still answered as written (read, not run). Way out: `.set(Struct.omit(set, ['id']))`, as the chat's updates. Which rules: `one-source-per-fact`'s Applicability "a narrower list a lower layer keeps as its own check", `application/CLAUDE.md:88-90`; where: `application/supporting/usage/data/llm-price.entity.ts`, `llm-price.repository.ts`; status: open, ends in L3 (the sweep, part 112).
- A where type accepts a whole record held in a variable, since only a fresh literal is checked for extra keys, so the strict clause "a caller writes the filter as a literal … never a whole record" of `argument-shapes-derive-from-the-model` is held by review alone. Way out: a kernel type `WhereOf<Model, W>` that refuses every other field of the model, after a probe under `exactOptionalPropertyTypes`. Where: `kernel/data/data-where.ts`, the where types of the chat, user and usage modules; status: open, ends in L3 (the sweep, part 112).
- `encodeRow` (`packages/testing/schema.test-util.ts`) is documented as a stub of a repository's `selectOne`, and each of its four callers, all in the chat module's tests, calls its thunk at once for a row to decode; the repositories now read by `getOne`. Its form, or its removal, is open (the sweep, part 112).
- Effect's code style in the rules (part 114): `choice-over-a-closed-set-is-total` (`variation-by-a-closed-key-is-a-total-table` until `L3.22`) asks for a table where the owner asks for a match; `effect-module-for-the-shape` and `invariant-lives-in-the-schema`'s subset test meet it. The survey's drafts and its eight choices go into L3's Shape. Status: open, ends in L3; the code of the other modules by changes after the lab.
- DDD's building blocks in the rules (part 119). Status: open, ends in L3, after the survey.
- Two anchors of `docs/knowledge/roadmap.md` were off before this step and stay so: `ask-message.use-case.ts:92` (`layerNoDeps` is at `:102` since `L2.67`, and that roadmap item's "an ask with no limits" no longer holds: see the moot items) and `kernel/data/relations.ts:8-22` (`defineRelations` spans `:15-32`). Open.
- A user message whose Run failed, followed by a new ask, reaches the language model merged with it in one user turn: the context reader reads every message of the chat in creation order (`services/chat-context-reader.ts`), the adapter maps each to a prompt message of its author's role (`infra/adapters/chat-assistant.llm.ts` `buildMessage`), and Effect's Anthropic adapter at the pin groups consecutive messages of one role into one provider message (`groupMessages`). The system prompt says "Answer the last user message"; how the model weighs two texts in the last turn is unverified, no live call made. Ways out: a line of the system prompt that names the last text of a merged turn (it changes the cached prefix once), or the builder leaving out a user message whose Run failed and which another follows (a product rule). Status: open, after the lab, with a test against a live model, on the owner's word (part 132).
- `RunRepository.getOne<S>` narrows by statuses no caller passes since the reply reads its message (`L2.46`, `L2.47`): the type parameter, `RunStatusWhere`, `hasStatusIn`, the refine and its `WORKAROUND` serve no reader, and `MessageRepository.getOne<A>` (`L2.45`) copies the form for the author, a second conditional where and refine. The review of `L2.45` to `L2.49` refuted it as dead code and kept it as a design line. Which rule: the generics line above, `minimal-inside-each-unit`; where: `run.repository.ts`, `message.repository.ts`; status: open, ends in L3 with the generics' rule. Ended for the Run by `L3.8` (part 212, answer 1); `MessageRepository.getOne<A>`, which the reply narrows, stays with the generics' rule.
- ~~`ChatFactory.title` and `ChatFactory.cut` answer the wide `ChatSet`, where `RunFactory` and `MessageFactory` answer the narrow instance of their write's input: a `title` that answered `{ context }` would compile. Way out: `ChatSet<K>`. Worth exploring, from the Design review of `L2.45` to `L2.49`; unverified by a compile. Open.~~ Closed by `L2.61`: the factory is gone, on part 163.
- The title's read takes a message of either author (`title-chat.use-case.ts`), where the reply narrows its read to the user's since `L2.45`; narrowing it changes behaviour. Open, the owner's call.
- `RunStart.decide` makes the abandoned Run's next variant and leaves the queued Run's to the use case's `withRun` (`startRun` until `L2.69`) (`L2.46`, the owner's form): the Intent's line on an act names a factory for what comes next. Which line: the Intent's "An act … has a policy ensure the model and a factory make what comes next"; where: `domain/run/run-start.ts`, `use-cases/reply-to-message.use-case.ts`; status: open, ends in L3 as the Intent's line or the act's rule says which holds. Ended in part by `L3.7` (`RunStart` is `RunPolicy.ensureActive` and `RunFactory.buildStartOutcome`), whole by `L3.14` (part 226, answer 2).
- ~~The ask's step is `queueRun(where, text)` and stores a message and its Run; the owner said "ok" to `queueMessage`. Open until he reads the name.~~ Closed by `L2.56`: `queueMessage`, on part 143.
- `L2.49`'s message has a body line of 81 characters; the squash body is the pull request's description, which wraps it.
- The chat read and checked before the transaction that writes:
  - which rule: `flow-commits-whole-or-writes-nothing`'s "A check over the aggregate the flow writes runs in the unit that writes it, and reads inside that transaction" (strict);
  - where: `use-cases/ask-message.use-case.ts` (the owner's part 143), `use-cases/retry-message.use-case.ts` (`L2.57`; the owner's part 161, asked after the review of `L2.50` to `L2.58` held that part 143 names the ask alone);
  - status: open, ends in L3 as a change of the rule's text or of the code.
- ~~The step `queueMessage` spells the glossary's "queue message", a queue's message (`one-concept-one-form`; the owner's name, parts 143 and 154). A reading cost only. Open, ends in L3.~~ Closed by `L2.63`: `createMessage`, on part 169.
- The chat's acts come in two forms: a domain service whose `ensureAllowed` and `build…Fields` the use case composes (`domain/chat/chat-ask.ts`, `chat-retry.ts`; parts 149 and 156), and one static that checks and makes (`domain/run/run-start.ts` `decide` over `RunPolicy.ensureActive`, `domain/message/message-reply.ts` `complete`; part 133). `ChatAsk` also holds the Policy kind's verbs (`ensure…`, `is…`), which `application/CLAUDE.md:51-54` and the glossary's Policy entry give to `<Model>Policy`; `decide` is a verb of no kind in `verb-marks-the-kind-of-work`. Which rule: `one-concept-one-form`. Open, ends in L3 with the definition of a domain service. Ended in part by `L3.7`: the reply's start is a check and a build too; `run-start.ts` is gone.
- The retry opens a transaction around its one insert (`L2.57`): a `BEGIN` and a `COMMIT` a retry, kept as `flow-commits-whole-or-writes-nothing` names no exception for a single write. Open, the owner's call. Ended by `L3.11` (part 212, answer 2); the rule's line follows in L3's second build.
- Docs for people that name a unit or a file a rename makes false (`one-home-per-requirement`): the map's exemplar table (`docs/knowledge/architecture.md`), the README's tiles (`.misc/readme`, `README.md`), `docs/knowledge/database.md`'s life-cycle diagram. `L2.56` to `L2.58` had to edit nine such lines and two images. Ways out: rewrite them by role or pattern, or an Applicability that makes the map and the tiles a home for code names. Open, the owner's choice.
- A cut over messages with no completed Run among them drops nothing, so it summarises every message, keeps them all and opens them with the new summary: the context grows (`domain/chat-context/chat-context-cutter.ts`; read in the code by the survey of domain services, not run; a limit of 150 in tests reaches it, production hardly can). A cutter case would show it. Open.
- ~~The order of an ask's refusals is written nowhere: with the active-Run limit at 1 and an active Run in the chat, the limiter's `RunLimitReachedError` comes before `RunActiveError` (`services/run-limiter.ts`, `use-cases/ask-message.use-case.ts`; read in the code, not run). Open.~~ Closed by `L2.68`: a chat's own refusal comes before every limit, the Runs' count among them, on part 177; each use case's doc says the order and two cases hold it.
- A count of tokens: since `L2.71` usage and chat read Effect's `Schema.Natural`; the kernel's `RunUsage` keeps `Schema.Int` and so accepts what they refuse. The next lab's, with the shared kernel's question (part 160).
- A message's text as a branded schema (about 14 signatures, every constructor fed a plain string, the summary's text in `ChatContextBuilder`): the next lab's, with the token counts and `Nanousd` (part 148).
