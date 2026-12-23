# Chat domain unions

Flow: lab

## Intent

[N:ai] Rewritten by the main session on the owner's word (`request.md`, part 55), from his parts
1 to 54, a later part over an earlier one.

The chat module states its rules in its types and tells its flows in the business's words:
- A Run is one of four variants by its stored status (`queued`, `started`, `completed`, `failed`). Each spreads one base list of the Run's columns: a column its status fills holds its value, one it never fills is always none.
- A message is one of two variants, by author, each with its Run: a user message its newest Run, an assistant message the completed Run that wrote it. A chat stays one model with its newest Run, if any.
- Each arrow of the life cycle is made under the business's verb (`queue`, `start`, `complete`, `fail` for a Run). A user's act on a chat is a domain service (`ChatAsk`, `ChatRetry`): its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile. Of the reply's acts, `RunStart.decide` checks and makes in one static, and `MessageReply` builds the reply's fields and completes its Run (`L2.62`).
- Code branches by a total match over a union, or reads a field of a variant known by type. A Run's next variant is made by the factory of an arrow the life cycle allows: a factory called on any other variant does not compile. The write stores that variant under the id and the status the Run was read in; that its set comes from a factory is held by review.
- Every pure unit that holds a business rule or a model's value sits in `domain/`; a pure helper that holds neither sits beside its callers (part 180).
- The use cases in `use-cases/`, one per intention (`AskMessageUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase`, `TitleChatUseCase`), read in their main function and hand prepared values to their steps, write in one transaction, and send their events after the commit; the ask reads and checks its chat before that transaction (part 143), and the retry does since `L2.57`. The limits on an ask and a retry are a line of the use case after its chat's check (`L2.67`, `L2.68`), each recovers its own refused send (`L2.65`), and the reply starts, abandons or fails its Run in one step of its file, `withRun` (`L2.69`), the completion committing with the reply's message in `completeRun`.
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
| L2 | The remodel in its final form, a skeleton round then its bodies by three groups: the Run's and the message's unions over a base list of columns, factories, policies, acts, row mappers, inlined repositories, the four use cases, the controller as the one way in, the statuses renamed and the `init` migration regenerated; the stores, `ChatAggregator` and `ChatState` gone, the wire derived · visible: the commands of its Shape's `Visible check` (the unit runs of `domain`, `infra/data`, `use-cases` and `controllers`; `make migration-check`; `make api-snapshot && make api-client-check`; `make test-e2e`; five searches that print nothing) | minimal | build | in progress |
| L3 | The rules, the `CLAUDE.md` lines, `architecture.md` and the glossary, after the code is accepted · visible: `make doc-lint`; `make review-rules BASE=main`; then ask the owner about replays | minimal | build | todo |
| L4 | The other modules brought to the rules L3 wrote, the chat as their example, module by module (`usage`, then `user` with `identity`, then what lies outside the modules), each one unit of change by one agent, its commits split as it reads best (part 193) · visible: `make review-rules BASE=main` over each module's files; `make check` | to settle at its Shape | build | todo |

`.claude/CLAUDE.md` is at 120 of 120 lines. L3 rewrites its `__e2e__/data/` phrase in place and adds no line.

[N:ai] **Where the lab stands**, written 2026-12-23 at `L2.79` on the owner's word (part 202),
for a session that starts without this one's context (after a restart: the session, its agents
and its scratchpad are gone; what they made is in [research/](research/)):

- **Tree and branch:** the main tree, branch `refactor/chat-domain-unions-L2`, pushed; draft PR
  #161 into the lab's branch `refactor/chat-domain-unions`. Its description is published and
  was brought to `6c35d4015f`; a later push refreshes its links' sha.
- **L2:** built and green (`make check` on the tree of `8595c173f9`, `L2.77`: exit 0, lint 364
  files, unit 86 files and 540, e2e 20 files and 134; the commits after it change the ticket's
  folder alone). **Open, the owner's word:** close L2 and merge PR #161 into the lab's branch
  (`gh pr ready 161`, `gh pr merge 161 --merge`), asked twice and not yet answered.
- **L3 (rules, `CLAUDE.md` lines, docs):** its Shape is drawn, revised twice and reviewed
  (three passes, 56 findings, all applied): [research/l3/shape.md](research/l3/shape.md),
  drawn at `3bd280fb8e`, its head naming what moved since. The proposed texts of 31
  instruction files are one patch, [research/l3/rules.diff](research/l3/rules.diff)
  (`git apply --check` passes at `6c35d4015f`; the root and `application/CLAUDE.md` at 120
  lines, no rule file over 119). **Open, not yet shown to the owner:** the table of its §5
  (rows to answer by number: D1 to D9, D12, D15, D16, D19, D21, D22, D24, D27, D29 to D32;
  wording to check: D14, D20, D23, D26) and its two questions (Q1: split `RunStart.decide`
  into a check and a build; Q2: the code pass as one agent's run with one review, then, after
  the owner's "the code is good", the rules and docs as a second run). Its §4 still lays the
  code pass out as nine rounds of one commit each; under the modes' answer below it is one
  build. Verified since ([research/l3/verify.md](research/l3/verify.md)): the owner answers
  three rows (D9, D15, D19) and Q1, Q2 following from the modes; the other rows are wording
  to check. To fix in the texts before they land: the path of `names.md:48`, three examples,
  the `Order` example of `effect-model-variants`, `getMany` without a role.
- **The lab skill's modes (parts 196, 207 to 209):** answered and landed as `L2.82`: a step is
  built whole by one `implementer` that commits each unit as it turns green, a skeleton only
  on the owner's word after a signal, his words mid-build gathered into one list. The
  proposal and its refutation stay in
  [research/lab-modes/proposal.md](research/lab-modes/proposal.md). **Open:** his answer on
  the replays.
- **L4:** after L3, as the Map's row and the `[D]` lines of parts 193 to 195 say.
- **The next move:** put to the owner one numbered list: L2's close, the modes' three
  questions, L3's table. Then L3 opens on its own branch.
- **The machine after a restart:** Docker Desktop is started by hand, then `make app-start` in
  this tree; `make check` needs both. The implementer that built L2 is gone with the session:
  a new one is briefed from this file, the Shape and the rounds' messages.
- **The agents' model:** `opus` means Opus 5.6 in this project since `L2.80` (parts 203 and
  204), by the `env` line of `.claude/settings.json`.
- **How this lab is kept:** each message of the owner is written verbatim as a part of
  `request.md` before it is acted on (the last is part 202) and its decision as a `[D]` line
  of Knowledge; research and review are agents' work; a rule, a skill or an agent's
  definition is edited only on his word.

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

### Shape

The `shaper`'s fifth draft, written here by the main session; a later line of `request.md` holds over it.

**Output.** The chat module states its life cycle in types and its flows in the business's words:
- A Run is one of four variants over one base list of its columns, and a message one of two.
- Each arrow of the life cycle is a factory named for the business's verb (`queue`, `start`, `complete`, `fail`, `retry`).
- A write takes a move whose source and target the life cycle allows. A write that skips an arrow, or starts from a settled Run, does not compile.
- Code branches by a total `match`, or reads a field of a variant known by type.
- These are gone: the stores, `ChatAggregator`, `ChatState`, `RunState`, `RunMove`'s table, the `*.entity.ts` files and `ChatMapper`.
- The wire serves the models' unions, and each nested Run and each message variant is a reference in the OpenAPI document.
- The stored statuses are `queued`, `started`, `completed` and `failed`, with the one `init` migration regenerated.

**How the step runs.**
1. One skeleton round (**S**), which the owner reads.
2. The main session resets the main tree's local database once (Decision 8).
3. Three groups write the bodies in parallel worktrees:
   - **G1:** `domain/` and its tests.
   - **G2:** `infra/`, `apps/` and `packages/schema`, with their tests.
   - **G3:** `use-cases/`, `controllers/` and their tests, plus `__tests__/testing/`.
4. One review, split by the same groups.

#### Life cycle (part 33)

**Run:** one `Model.Class` per status. Each spreads `baseRunFields`, every column of `runs`, and narrows the columns its status fills (part 46). `Run` is a `Model.Union` plus `Schema.toTaggedUnion('status')`, and `ActiveRun` is the same over queued and started.

| Property | `QueuedRun` | `StartedRun` | `CompletedRun` | `FailedRun` |
|---|---|---|---|---|
| `id`, `chatId`, `userId`, `userMessageId`, `createdAt`, `updatedAt` | yes | yes | yes | yes |
| `status` | `'queued'` | `'started'` | `'completed'` | `'failed'` |
| `assistantMessageId` | none | none | `MessageId` | none |
| `usage` | none | none | `RunUsage`, `Model.Sensitive` | none |
| `failure` | none | none | none | `RunFailure`, `Model.Sensitive` |
| keys on the wire | the 6 + `status` | the 6 + `status` | + `assistantMessageId` | the 6 + `status` |
| insert | all 10 columns, the three "none" as `null` | — | — | — |
| update (a move to it) | — | `id, status, updatedAt` | `assistantMessageId, id, status, updatedAt, usage` | `failure, id, status, updatedAt` |

"None" is `alwaysNone`, typed `Option<never>`: `Option.none()` in the model, `null` in the row, absent from every update and json variant. The update and json keys above are each variant's own, printed by `shaper-L2b/keys.D.out`. The rename changes no key.

**Arrows.** The allowed moves are the type `RunMove`:
- `{ from: Pick<QueuedRun,'id'|'status'>; to: StartedRun | FailedRun }`
- `{ from: Pick<StartedRun,'id'|'status'>; to: CompletedRun | FailedRun }`

Each move's factory returns its target variant. `RunFactory.queue` and `RunFactory.retry` return the insert's input (`QueuedRunInput`) instead; `makeInsert(QueuedRun)` turns that input into the Run after the act decides (part 50, Decision 5).

| Arrow | Factory, inside its act | Caller | Write |
|---|---|---|---|
| user message → queued | `RunFactory.queue(message)` in `MessageAsk.decide`, then `makeInsert(QueuedRun)` | `AskMessageUseCase.ask` | insert |
| failed → a new queued Run | `RunFactory.retry(failed: FailedRun)` in `RunRetry.decide`, then `makeInsert(QueuedRun)` | `RetryMessageUseCase.retry` | insert |
| queued → started | `RunFactory.start(queued)`; `RunStart.decide` gives `Started {from, to}` | the reply's `start` | `RunWrite.move(runs, {from, to})` |
| started → failed (found started) | `RunFactory.fail(started, Cause.fail(RunStartedError))`; `RunStart.decide` gives `Abandoned {error, from, to}` | the reply's `start` | `RunWrite.move` |
| started → completed | `RunFactory.complete(started, …)` in `MessageReply.complete` | the reply's `complete`, in the transaction | `RunWrite.move(runs, {from: started, to: replied.run})` |
| started → failed | `RunFactory.fail(started, cause)` | the reply's `onError` tail | `RunWrite.move` |
| queued → failed (send refused) | `RunFactory.fail(queued, Cause.fail(error))` | `RunWrite.failOnRefusal` (ask and retry) | `RunWrite.move` |

**What the compiler refuses.** The probe file is `shaper-L2c/move.probe.F.ts.txt`, checked by `tsc -b application`. The four allowed pairs compile; these are refused:

```
(19) RunWrite.move(runs, { from: queuedRun, to: completedRun })
     error TS2345: Argument of type '{ from: QueuedRun; to: CompletedRun; }' is not assignable to parameter of type 'RunMove'.
(20) RunWrite.move(runs, { from: completedRun, to: failedRun })
     error TS2322: Type 'CompletedRun' is not assignable to type 'Pick<QueuedRun, "id" | "status"> | Pick<StartedRun, "id" | "status">'.
(21) RunWrite.move(runs, { from: startedRun, to: startedRun })
     error TS2345: Argument of type '{ from: StartedRun; to: StartedRun; }' is not assignable to parameter of type 'RunMove'.
(23) runs.update({ status: 'failed' }, Where.encode({ id, status: 'completed' }))
     error TS2345: … Types of property 'status' are incompatible … Type '"completed"' is not assignable to type '"queued" | "started"'.
```

A `QueuedRun` built with `failure: Option.some(…)` is refused by tsc (draft-4's `base.probe`; it was not rerun after the rename, since that probe names no status word).

**Message:** a union on `author`. Every column of `messages` is filled for both authors (`kernel/data/chat/message.table.ts:25-31`, all `notNull`), so no message variant has an always-none column.

| Property | `UserMessage` | `AssistantMessage` |
|---|---|---|
| `id`, `chatId`, `userId`, `text`, `createdAt` | yes | yes |
| `author` | `Schema.tag('user')` | `Schema.tag('assistant')` |
| `run` (`Model.FieldOnly(['select'])`: never inserted, not in `.json`) | `Run`: its newest, read from `newestRun` | `CompletedRun`: the Run that wrote it, read from `replyOf` |
| on the wire (re-typed in `rest-api`) | `ApiUserMessage`, its `run` an `ApiRun` | `ApiAssistantMessage`, its `run` an `ApiCompletedRun` |
| made by | `MessageFactory.ask(chat, text)` → `makeInsert(UserMessage)` | `MessageFactory.reply(started, text)` → `makeInsert(AssistantMessage)`; then `MessageReply.complete` |

- **`AskedMessage`** is `UserMessage`'s fields without `run`, plus `run: QueuedRun.pipe(Model.FieldOnly(['select']))`. Only the ask makes it, inside its transaction.
- **`Chat`** is unchanged from HEAD and is one model, not a union (No-go). Its nullable `title` and `context` are `Option`s any chat may hold, not columns a variant never fills.
  - `run: Schema.OptionFromNullOr(Run)`, with a default of none and `Model.FieldOnly(['select'])`;
  - on the wire, `rest-api` gives it `Schema.OptionFromNullOr(ApiRun)`;
  - `ChatPolicy.isNew` is `Option.isNone(chat.run)`.

#### The stories

Each story is told in the glossary's words, then by the lines of the probe's use case that tell it.

**The user asks.** The user asks in one of their chats. If the chat's newest Run is still queued or started, the ask is refused. Otherwise the message is stored with a Run queued for it, and an event announces it. If the queue refuses that event, the Run fails.

```ts
// use-cases/ask-message.use-case.ts, AskMessageUseCase.ask, in one transaction, then the send
const chat = yield* ChatRead.getChat(chats, { id: where.chatId, userId: where.userId })
const message = yield* SchemaRowCodec.makeInsert(UserMessage)(MessageFactory.ask(chat, text))
const queued = yield* Effect.fromResult(MessageAsk.decide(chat, message.set))  // ChatPolicy.ensureNoActiveRun(chat.run), then RunFactory.queue(message)
const run = yield* SchemaRowCodec.makeInsert(QueuedRun)(queued)
yield* messages.insert(message.row)
yield* runs.insert(run.row)
const sent = yield* userMessages.send(new UserMessageCreated(ids)).pipe(RunWrite.failOnRefusal(runs, asked.run))
```

**The assistant replies.** A worker starts the message's queued Run. If the worker finds the Run already started, an earlier worker started it and stopped: the Run fails and the reply ends. Otherwise the assistant replies, and the reply completes the Run. If anything fails after the start, the Run fails with what ended it.

```ts
// use-cases/reply-to-message/reply-to-message.use-case.ts, ReplyToMessageUseCase.reply
return yield* Match.valueTags(RunStart.decide(active), {
  Abandoned: ({ error, from, to }) => RunWrite.move(runs, { from, to }).pipe(Effect.andThen(Effect.fail(error))),
  Started: ({ from, to }) => RunWrite.move(runs, { from, to }).pipe(Effect.as(to)),
})
// complete, in one transaction:
const message = yield* SchemaRowCodec.makeInsert(AssistantMessage)(MessageFactory.reply(started, answered.text))
const replied = MessageReply.complete(started, { message: message.set, usage: answered.usage })  // RunFactory.complete(started, …)
yield* messages.insert(message.row)
yield* RunWrite.move(runs, { from: started, to: replied.run })
// the tail:
Effect.onError((cause) => RunWrite.move(runs, { from: started, to: RunFactory.fail(started, cause) }))
```

**The user retries.** The user retries a chat whose newest Run failed; any other chat refuses the retry. A new Run is queued for the same message, and an event announces it. If the queue refuses that event, the new Run fails.

```ts
// use-cases/retry-message.use-case.ts, RetryMessageUseCase.retry, in one transaction, then the send
const chat = yield* ChatRead.getChat(chats, where)
const input = yield* Effect.fromResult(RunRetry.decide(chat))  // RunPolicy.ensureRetryable(chat.run), then RunFactory.retry(failed)
const run = yield* SchemaRowCodec.makeInsert(QueuedRun)(input)
yield* runs.insert(run.row)
return yield* retries.send(event).pipe(RunWrite.failOnRefusal(runs, queued))
```

**Where one word now names two things.** I read each story aloud after the rename and found one place: `RunStart.decide`.

```ts
// domain/run/run-start.ts, as the probe compiles it
ActiveRun.match(run, {
  queued: (queued) => RunStartOutcome.Started({ from: queued, to: RunFactory.start(queued) }),   // to: StartedRun
  started: (started) => { const error = new RunStartedError({ id: started.id })
    return RunStartOutcome.Abandoned({ error, from: started, to: RunFactory.fail(started, Cause.fail(error)) }) },
})
```

- In the `queued` arm, the outcome `Started` means "this worker started it", and it carries the `StartedRun` it made.
- In the `started` arm, the word means "an earlier worker started it", and the outcome is `Abandoned`.
- So the arm `started` yields `Abandoned`, and the arm `queued` yields `Started`.
- Read as sentences, both are true: "a queued Run is started" and "a Run found started is abandoned". `RunStartedError` now names the status the Run was found in ("Run … was started by a worker that stopped before it ended").

**Proposal, not made:** `Claimed | Abandoned` in place of `Started | Abandoned`. "Claims" is the word `delivery-is-safe-to-repeat` uses for the conditional write that takes the work (`pending → charging`). Its cost is a synonym: the act would be "claim" in the outcome and "start" in `RunFactory.start` and the reply's private step `start`. `one-concept-one-form` refuses such a synonym. **I would keep `Started`.**

The other words read as one thing each:
- `complete` names the act in `RunFactory.complete`, `MessageReply.complete` and the reply's step, and `completed` names its status.
- The reply's local `started` is the `StartedRun` that `start` returns.

#### Matching inventory

This lists every branch on `status`, on `author`, or on whether `run`, `failure`, `usage`, `assistantMessageId`, `title` or `context` is present. Paths are as L1 left them. The forms:
- **(a)** a total match of a union;
- **(b)** a parameter typed as one variant, so the field is read directly;
- **(c)** an `Option` or `Arr` combinator, because no variant is involved.

| # | Today | L2 form | Group |
|---|---|---|---|
| 1 | `domain/chat/chat-policy.ts:15-16` | (a) `Option.match(newestRun, {onNone, onSome: (run) => Run.match(run, {started, queued → Result.fail(RunActiveError{id}), completed, failed → Result.void})})` | G1 |
| 2 | `domain/run/run-policy.ts:12` | (a) `ActiveRun.match` in `RunStart.decide`; `ensureUnstarted` is dropped | G1 |
| 2b | new: the reply's `start` over `RunStartOutcome` | (a) `Match.valueTags(RunStart.decide(active), {Abandoned, Started})`, as `llm-usage-pricing.ts:41` and `user-llm-usage-meter.service.ts:37` do. It is a `Data.TaggedEnum`, not a model union | G3 |
| 3 | `domain/run/run-policy.ts:25-26` | (a) `Option.match(newestRun, {…, onSome: (run) => Run.match(run, {…})})` gives `Result<FailedRun, …>`, then (b) `RunFactory.retry(failed)` | G1 |
| 4 | `domain/run/run-move.ts:12-51` | (b) a factory per arrow, and the `RunMove` pair at the write; the file is deleted | S deletes; G1 |
| 5 | `domain/run/run-state.ts:7-16`, `domain/chat/chat-state.ts:12-27` | deleted; their readers are rows 1–3, `ChatPolicy.isNew` and the wire's `run` | S |
| 6 | `domain/chat/chat-context-tokenizer.ts:31-38` | (a) `Message.match(message, {assistant: run.usage, user: ({run}) => Run.match(run, {completed: usage, failed, started, queued: 0})})` | G1 |
| 7 | `chat-context-tokenizer.ts:56`, `:68`, `:84` | (c): list searches, and `Chat.context` (No-go: no chat union) | unchanged |
| 7b | `chat-context-builder.ts:83` `Arr.match(dropped)` | moves to the domain as `ChatContextTokenizer.splitToSummarise` (part 22: "every pure unit sits in domain/"); the builder calls it | G1, G3 |
| 8 | `infra/data/message.entity.ts:33` | a total table by author over the raw row, moved into `message.repository.ts`'s `toRow` | S |
| 9 | `chat.repository.ts:58`, `message.repository.ts:51-52` | (c): Drizzle's `undefined` at the boundary | unchanged |
| 10 | `services/run/run-store.service.ts:70` | (b) `RunWrite.move(runs, move: RunMove)`; the guard's status comes from `from` | G3 |
| 11 | `use-cases/chat-messager.use-case.ts:81` | (b) `RunWrite.failOnRefusal(runs, queued: QueuedRun)` | G3 |
| 12 | `chat-messager.use-case.ts:103` | (c) `if (isNew)`: whether a Run exists, not which one | G3 |
| 13 | `chat-messager.use-case.ts:147` | (c): an optional setting, in `UserRunLimiter` | G3 |
| 14 | `services/chat/chat-aggregator.service.ts:132-138` | (c) `Effect.transposeOption(Option.map(cut, …))` | G3 |
| 15 | `chat-context-builder.ts:54` | (c), as row 7 | G3 |
| 16 | `use-cases/user-run-limit.ts:26`; `infra/adapters/chat-assistant.llm.ts:41-43`, `:133` | (c), or no branch | unchanged |
| 17 | `apps/api/chat/chat.mapper.ts:9`; `apps/rest-api/chat/chat-api.model.ts:7` | deleted; `ApiChat = Chat.json.mapFields(… run: Schema.OptionFromNullOr(ApiRun))` | S |
| 18 | `apps/e2e/api/chat.e2e.ts:35`, `:72`, `:214`, `:248`, `:258`, `:294`, `:348` | (a) one file-level `isSettled = ApiRun.match({completed, failed: true; started, queued: false})`; `ApiRun` imported from `@app-template/apps/rest-api`'s entry | S writes it; G3 removes `.fails` |
| 19 | `chat.e2e.ts:31`, `:210`, `:244`, `:290`, `:343`, `:81`, `:266` | (b): `run` is required on a message | S |
| 20 | `chat.e2e.ts:45`, `:53`, `:219-220` | (a) `ApiRun.match(settled, {completed: ({assistantMessageId}) => …, others: Effect.die})` | S |
| 21 | `chat.e2e.ts:127`, `:326` | (c): raw SQL rows; their status literals renamed by hand (Decision 8) | S |

No `Match.orElse`, `matchOrElse` or catch-all arm appears anywhere, and no partial match is passed as a callback. An always-none column is never branched on: its type, `Option<never>`, has no value to read.

#### Already there

- `AskedMessage` (`domain/message/message.model.ts:49`).
- `Data.TaggedEnum` with `Match.valueTags` (`kernel/llm/llm-request-usage.ts:8`, `llm-usage-pricing.ts:41`).
- `Where.encode` and `Keyed` (`packages/db/db-filter.ts:17`).
- The test helper `encodeRow` (`packages/testing/schema.test-util.ts:39`).
- The guarded update that dies on zero rows (`infra/data/run.repository.ts:44-53`), proven by `__e2e__/infra/data/run.repository.e2e.ts:128`.
- In `kernel/data/chat/run.table.ts`:
  - the enum `run_status` over `runStatuses` (`:41`, `:43`);
  - the checks that tie the columns to the status (`:62-67`);
  - the partial unique index (`:88-90`) over `activeRunStatuses` (`:98`).
  
  L2 changes their values only (Decision 8).
- The one `init` migration and its regeneration: `make migration` (`Makefile:70-72`) and `make migration-check` (`:76-82`).
- The e2e run's template database, rebuilt each run (`runtime/__tests__/testing/e2e/e2e.test-setup.ts:50-60`), on an e2e cluster "with no migrations" (`runtime/app.e2e.stack.ts:12`).
- The limiters (`user-llm-usage-limiter.service.ts:18`, `llm-usage-global-budget-limiter.service.ts:17`).
- Today's re-typing of the nested Run in `rest-api` (`chat-api.model.ts:17-18`).
- `Chat` itself, which L2 leaves as it is.

#### Decisions

**What departs, and its cost:**

1. **Rules.** Seven strict clauses depart, each covered by an owner decision quoted in `Rules met by the shape`. The form clauses the owner's words bend are listed there with their parts, for the commit message, as `two-rules-pull-apart` step 1 asks.
2. **For the owner: the skeleton writes the wiring bodies whole.** This bends `implementer.md:45-46`: "A changed signature of an existing unit keeps its body and lands with the bodies."
   - The old bodies cannot stand, since the stores they call are deleted.
   - S writes these bodies whole: the handlers (one controller call each), `queues.ts`, `api.layer.ts`, every `layer`, the repositories (bodies as today, new where types), the API models and the test support.
   - Cost: the skeleton's review reads those bodies, and they land with no red test first.
3. **Files outside `application/core/chat`.** The owner's words (part 3): "For now play only with chat core module"; part 47 allows a change outside "if needed". The step touches:
   - `packages/schema/schema-row-codec.ts` (+15 lines: `decodeUnknownOne`, `decodeUnknownMany`), and its test, which gains cases;
   - `apps/api/chat/chat.handler.ts` and `apps/api/api.layer.ts`; `apps/api/chat/chat.mapper.ts` is deleted;
   - `apps/api/__tests__/chat/chat.handler.test.ts` and `apps/api/__tests__/testing/api.test-layer.ts`;
   - `apps/queues/queues.ts`, both `apps/queues/chat/*.handler.ts` and their tests;
   - `apps/rest-api/chat/chat-api.model.ts`, `chat.http.ts`, `apps/rest-api/index.ts` (exports `ApiRun`, for the e2e), and `openapi.json` (regenerated);
   - `apps/web/shared/api.generated.ts` (regenerated); `tsc -b apps/web` found no error;
   - `apps/e2e/api/chat.e2e.ts`;
   - **the data model (Decision 8):**
     - `kernel/data/chat/run.table.ts`;
     - `kernel/data/migrations/`, deleted and regenerated;
     - `kernel/data/__e2e__/chat/run.entity.e2e.ts`;
   - **the docs and images that name a status (Decision 4):**
     - `docs/knowledge/glossary.md`, `database.md`, `ai.md`, `architecture.md`, `roadmap.md`;
     - `README.md`;
     - `.misc/readme/build.py` and the two SVGs it rewrites;
     - `.env.example`;
   - `docs/knowledge/architecture.md:290`, `:325`, `:327`, `:328`, `:335` (Decision 4).

   Each is forced: by the contract, by the callers of the deleted units, by the codec for a union, or by the statuses' new values. No `kernel/` file beyond the table, its migration and its e2e changes: the base Run needs none, and `RunEntityWhere` only imports the kernel's `activeRunStatuses` type.
4. **The docs: what the change makes false is corrected in L2, the account of the new shape is L3's.** `one-change-per-commit` asks a change's docs with it, and a step lands as one commit or several, so L2 holds them in two rounds:
   - S edits in place, minimally, each doc line that names a deleted path or a deleted import:
     - `architecture.md:290` (the `#api/chat/chat.mapper` import in its example);
     - `:325` (`run-move.ts`, `chat-state.ts`);
     - `:327` and `:328` (`chat-store.service.ts`, `chat-replier.use-case.ts`);
     - `:335` (the entities).
   - S also edits each status word in the docs for people and the README's images, since a value left there would be false. Decision 8 lists the lines.
   - **D, the docs round, after G3:** each line of a doc for people that names a removed or renamed unit takes the unit that replaced it, in place, with no new prose. `git grep -c -E "ChatAggregator|ChatStore|MessageStore|RunStore|RunMove|ChatState|RunState|ChatMessager|ChatReplier|ChatMapper|ChatTitleGenerator|RunStatusInvalidError"` at HEAD counts them: `docs/knowledge/roadmap.md` 21 lines, `database.md` 15 (the `RunMove.*` labels of its diagram at `:333-338` among them), `glossary.md` 9, `architecture.md` 7, `README.md` 1, and `.misc/readme/build.py` 14 with the four images it writes.
   - L3 keeps what the owner set after the code (part 8, part 41, the Map's L3 row): the rules, the `CLAUDE.md` lines (the two of `application/CLAUDE.md` that name a removed unit among them), and the account of the new shape in `architecture.md` and the glossary.
   - Cost: between S and D the docs name units that no longer exist. An earlier draft left those names to L3 and bent the rule; the Rules review found no word of the owner's that covers it (part 41 names "the rules, `CLAUDE.md` lines, the glossary"), so the names moved into L2.
5. **Decided by the owner (part 50): who makes a new queued Run.** The act yields the insert's input, `RunFactory.queue` and `RunFactory.retry` return it, and `makeInsert(QueuedRun)` makes the Run after the act decides. Nothing in `packages/schema` changes for it.
   - It departs from Knowledge [D] "factories make the variants", and from Fit `lab.md:288`: "the insert variants mint the ids and times, which the factories and acts receive as values".
   - **`MessageFactory.ask` and `MessageFactory.reply` return the insert's input too** (`UserMessageInput`, `AssistantMessageInput`), and `makeInsert(UserMessage)` or `makeInsert(AssistantMessage)` makes the message. Part 50's second question named the queued Run alone; the owner answered the same for the messages (part 62: "YES").
   - Why: the variants mint ids and times only inside a whole insert's make. `Model.UuidV7Insert`'s insert is a constructor default (`repos/effect/packages/effect/src/schema/Model.ts:919`), and `DateTimeInsertFromDate`'s insert is `Overrideable` (`:499`). A retry learns the message's id only from the decision.
6. **Decided by the owner (part 46): the base Run.**
   - `baseRunFields` holds every column of `runs`; each variant spreads it and narrows the columns its status fills.
   - A column a status never fills is `alwaysNone`, an always-none `Option`: `null` in the row a read decodes and the insert writes, absent from every update and json variant.
   - It is off json because the wire serves only a variant's own keys (parts 34, 35, 44).
   - It is off update by my reading of `update-writes-only-what-it-changes`: a move writes only `status`, its own keys and `updatedAt`.
   - Cost: none found by the probe. The wire bytes and the OpenAPI document differ from draft-3's only by the status words of part 56.
   - Gain: a row whose columns disagree with its status now dies on decode, where draft-3 decoded it. Storage cannot hold such a row while the table's checks stand (`run.table.ts:62-67` refuse each one E9 lists), so the decode guards a row built past them: by hand in a test, or by a later change that drops a check.
   - Why a spread and not `Model.Class`'s `extend`: an extended class's instance type is intersected with its base's, so a variant that narrows a column would type it as both (a researcher's probe: a field `string & Option<string>` assigned to `Option<string>` with no error; the library's own warning at `repos/effect/packages/effect/src/schema/VariantSchema.ts:335-340`, "the caller must ensure replacements preserve the base class contract").
7. **Decided by the owner (parts 48–50, 56): names in the business's voice.**
   - The factories and acts are named for the arrow they draw or the decision they make: `RunFactory.queue`, `retry`, `start`, `complete`, `fail`; `MessageFactory.ask`, `reply`; `MessageAsk`, `RunRetry`, `RunStart` `.decide`; `MessageReply.complete`.
   - Each arrow's verb now matches its target status (part 56).
   - This bends `verb-marks-the-kind-of-work`, whose list gives `build` to a pure function that derives a domain value.
   - Cost: a reader can no longer tell a pure function by its verb alone. The group's name (`RunFactory`, an act's group) and its result type (a variant, a `Result`, an outcome) now carry that.
8. **Decided by the owner (parts 51, 54, 56, 57): the stored statuses.**
   - **The four words are `queued`, `started`, `completed` and `failed`, chosen to fit any table of asynchronous work** (part 54: "generall to any async table in future"). The enum type keeps its name `run_status` in L2.
   - No shared enum, shared column set or new file is drawn for that future. It stays the `Later` line already in `lab.md` (where it would live, the type's name, `domain-lives-in-modules`).
   - **The table, `kernel/data/chat/run.table.ts`:**

     ```diff
     - export const runStatuses = ['queued', 'generating', 'done', 'failed'] as const        // :41
     + export const runStatuses = ['queued', 'started', 'completed', 'failed'] as const
     - sql`(${table.status} = 'done') = (${table.assistantMessageId} is not null)`            // :65
     + sql`(${table.status} = 'completed') = (${table.assistantMessageId} is not null)`
     - check('runs_usage_check', sql`(${table.status} = 'done') = (${table.usage} is not null)`)       // :67
     + check('runs_usage_check', sql`(${table.status} = 'completed') = (${table.usage} is not null)`)
     - export const activeRunStatuses = ['queued', 'generating'] as const                     // :98
     + export const activeRunStatuses = ['queued', 'started'] as const
     ```

     - `pgEnum('run_status', …)` (`:43`), `runs_failure_check` (`:62`, it names only `failed`) and the index's name `runs_chat_id_active_index` (`:88`) stay.
     - The index's predicate reads `activeRunStatuses` (`:90`), so it follows.
     - The doc at `:55`, "once it is done", becomes "once it is completed".
   - **The migration, in S's worktree.** Nothing here runs in the main tree before S lands.
     1. Delete `kernel/data/migrations/20261218142557_init/`, the one folder under `kernel/data/migrations/`.
     2. Run `make migration NAME=init` (`Makefile:70-72`: `bunx drizzle-kit generate --config kernel/data/drizzle.config.ts --name init`). It needs no database and writes a new `<timestamp>_init/`.
     3. Run `make migration-check` (`Makefile:76-82`), which passes only on `"status":"no_changes"`.

     In the probe:
     - before step 1, the dry run printed `"status":"ok"` with the SQL drizzle-kit would add as a second migration: `ALTER COLUMN "status" SET DATA TYPE text; DROP TYPE "run_status"; CREATE TYPE … ; … USING "status"::"run_status"`, and the two checks re-added;
     - after the three steps it printed `no_changes`;
     - the new `migration.sql` differs from HEAD's on line 2 (the enum), lines 39–40 (the two checks) and line 95 (the index's predicate). The new `snapshot.json` differs in its `id` and the same five values.
     
     A second migration is refused for two reasons. `database.md:392-398` keeps one `init` until a deployed database holds data. And the cast in that SQL would fail on any row still holding `done` or `generating`.
   - **`deployed-name-renamed-by-migration`: a plain rename.**
     - No environment that must keep its data has deployed the statuses. `docs/knowledge/roadmap.md:144` reads "Built, never run on AWS", and `database.md:392-398` keeps one `init` "until a deployed database holds data".
     - No queue name, message tag or event name holds a status word: `git grep -n -i -E "generat|done|complet|started" -- application/core/chat/infra/queues` printed nothing.
     - The wire's only caller is `apps/web`, whose generated client S regenerates in the same commit.
   - **The main tree's local database (part 57).**
     - Why it breaks: the main tree's stage applied the old `init` under its folder's name. Alchemy treats "a recorded name with no local file" as a hard `RewrittenMigrationHistoryError` (`repos/alchemy/packages/sql/src/Migrations/AlchemyFormat.ts:340-345`). So that stage's next `make app-start` refuses the new folder.
     - What the main session does: it alone runs `make reset && make app-start` in the main tree, once, after S's commit lands and before any manual play of the app.
     - **No agent's round runs `make reset`, `make app-start`, or any other command that removes or recreates a stage, a container or a database.**
     - Cost: `make reset` destroys the main tree's whole stage, "its app stack with the owner's data and its e2e stack" (`runtime/CLAUDE.md:35`), not its database alone. The owner's word (part 57) was given on the command itself.
     - Not covered: the worktree `.claude/worktrees/rules-alignment-L0-rules` is another change's. Whether its stage applied the old `init` was not looked at; if it did, its `make app-start` refuses once that branch takes this change, and its reset is the owner's to order.
     - Why the groups are safe: each works in a fresh worktree made by `make worktree NAME=<name>`. `Makefile:57-59` runs `bun install` and `create-worktree`. Its `WorktreeService.create` (`scripts/worktree/worktree.service.ts:122-211`) does three things only: it writes the tree's `.env` with its own `STAGE` `<app>_<name>` and port base (`:155-162`), adds the symlink, and checks the running floci's image (`:200-211`). It deploys nothing and creates no database. So a group's worktree holds no database that applied the old `init`, as long as its name is new to this lab (a removed worktree's stage is destroyed by `worktree-remove`, `:218-219`).
     - Why the e2e is safe: `make test-e2e` needs no reset. Its setup drops and recreates the template database and applies the folder it finds (`e2e.test-setup.ts:50-60`), on an e2e cluster "with no migrations" (`runtime/app.e2e.stack.ts:12`).
   - **Every status literal is S's.** Every group compiles against the enum, so S renames each literal (`git grep -c -w -E "generating|done" -- application/core/chat apps/e2e apps/api apps/queues apps/rest-api/chat kernel/data` counts 154 lines in 26 files at HEAD, 145 in 24 with `':!kernel/data/migrations'` added; one is an English "done" in a prompt). Most are in files S deletes or rewrites. The rest S renames by hand:
     - the kernel e2e (19 words), whose stale literals `tsc -b kernel` refused in the probe (8 errors over its 9 `'done'` literals; a table's rows reported at its one call);
     - the module's repository e2e (`__e2e__/infra/data/run.repository.e2e.ts`, 12 words; `message.repository.e2e.ts`, 5);
     - `chat.e2e.ts`, whose raw SQL `CHECK (status <> 'done')` (`:202`) and raw-row filter (`:326`) no type check sees;
     - local names and test titles that hold the word ("a done Run", `const done`);
     - the doc comments of `domain/chat/chat-context-tokenizer.ts:9`, `:29` and `:42` ("done Run"), which no type check sees.
   - **The wire.** The literals change in `apps/rest-api/openapi.json:1151-1152` and `apps/web/shared/api.generated.ts:20`, `:22`, and `ApiDoneRun` becomes `ApiCompletedRun`. Nothing in `apps/web` reads a Run's status: over every tracked file but the generated client, `git grep -n -i "status"` found only the health panel's `status: 'ok'`, and the status words matched nothing.
   - **The docs for people and the images: S edits each status word now**, since a value left there would be false:
     - **`docs/knowledge/glossary.md`:** `:66`, `:82`, `:84-85`, `:101`, `:105-106`, `:109`, `:113-114`, `:124`. At `:109` the `_Avoid_` list holds `completed` and `in-progress`: `completed` leaves the list, and `generating` and `done` join it;
     - **`database.md`:** `:268`, `:272`, `:314`, `:326`, and the state names of the Mermaid diagram at `:333-338`. Its `RunMove.*` labels wait for L3;
     - **`ai.md`:** `:68`, `:89`;
     - **`architecture.md`:** `:233` (the word `done` only);
     - **`roadmap.md`:** `:551` (it quotes the e2e test title S renames), `:561`, `:678`;
     - **`README.md`:** `:34`, `:114`;
     - **`.misc/readme/build.py`** (18 lines), then `python3 .misc/readme/build.py`, which rewrites `how-it-works.svg` and `patterns.svg`;
     - **`.env.example:35`.**
   - **What waits:**
     - `.claude/CLAUDE.md:64-65` is an instruction line and waits for L3 (part 8), as the `Later` line in `lab.md` already says.
     - `docs/research/` and `docs/tickets/` are records of what was true when written (`one-home-per-requirement` › Applicability) and stay.
9. **For the owner: size.** Measured in the probe, production code is **+1,028 / −1,407 lines over 53 files**.
   - Measured by `git diff --no-index --numstat`, HEAD against the probe, over the 126 paths in `shaper-L2b/prodfiles.txt`, which leave out tests, `openapi.json`, `api.generated.ts` and the migration; `apps/e2e` is also left out of the sum. The output is `shaper-L2c/size5.txt`.
   - The probe's lines are denser than the lint's.
   - Deleted test files: 2,319 lines (`wc -l` of the ten files the table below deletes). Added tests: an **estimate** of 2,000–2,400 lines.
   - Each group's round passes the implementer's "~400 changed lines" mark; the three groups are the split.

**First of their kind** (each searched):
- `Model.Union` + `toTaggedUnion`: `git grep -n "Model.Union\|toTaggedUnion" -- application kernel packages apps` found none;
- `alwaysNone`, a column as `Option<never>`: `git grep -n "Schema.Never" -- application kernel packages apps` found only two web error schemas, no column;
- a variant spread over a base list;
- a policy's `Result` with `Effect.fromResult`;
- `*-factory.ts`;
- the acts and their `decide`;
- the application's row mappers;
- the `RunMove` pair;
- the use-case groups `RunWrite` and `ChatRead`;
- `SchemaRowCodec.decodeUnknownOne` and `decodeUnknownMany`;
- a nested `Keyed`.

The libraries hold no precedent either: `git grep -n "Model\.Union(" -- repos/effect` prints nothing, and three researchers found no union of `Model.Class` variants, no `toTaggedUnion` over a model and no move typed by its source and target in `repos/effect` or `repos/alchemy` (the closest, Alchemy's stored `ResourceState`, is a TypeScript union keyed by `status` over a base of optional fields, read with no schema). `Model.ts` carries 57 `@stability unstable` marks and no stable one, as `effect-model-variants` already says of the module.

**Cases never deferred:**
- the owner filter, required by type on every chat, message and Run where;
- the nested Run kept off the wire's `failure` and `usage`;
- the guarded move, typed by `RunMove` and `RunEntityWhere`;
- a row whose columns disagree with its status dies on decode;
- the wire as settled (parts 34–35);
- not found before any limit, as today (E13);
- the limits on both the ask and the retry (E16, and the moved tables);
- the table's checks and its partial index under the new values (the kernel e2e, renamed).

**The course** (was `[Q:ai]` 1, A picked): G3 writes in parallel with G1 and G2, and proves its tests after merging them. This is the owner's course: a skeleton, then three groups in parallel. No `[Q:ai]` remains open.

**Assumed:** six lines; five tagged `decided` by the rules review, one new.

#### Units

Signatures are as the probe compiles them, by the `tsc -b` command above this Shape.

A dying body in the skeleton names every parameter it leaves unused, so the signature line stays unchanged in the bodies' diff:
- an effect: `Effect.die(['todo', <params>])`;
- a pure static: `throw new Error('todo', { cause: [<params>] })`. One such file compiled and passed `bun lint` in the probe (before the renames):

  ```ts
  static readonly start = (queued: QueuedRun): StartedRun => {
    throw new Error('todo', { cause: [queued] })
  }
  ```

**G1, `domain/`.** S writes the declarations; G1 writes the bodies.

| Unit | File | Neighbour |
|---|---|---|
| `RunFailure`, `RunUsage`, `RunNotFoundError`, `RunStartedError`, `RunActiveError`, `RunNotRetryableError`, **with their `message` getters and docs exactly as today** (`run.model.ts:14-75`; `RunActiveError`'s doc reads "queued or started"); `alwaysNone`, `baseRunFields`, the variants, `Run`, `ActiveRun`, `activeRunStatuses`. Dropped: `RunStatus`, `RunStatusInvalidError`, `RunFields`, `class Run` | `domain/run/run.model.ts` | itself, `:83` |
| `MessageNotFoundError`, with its getter as today (`message.model.ts:18-20`); `UserMessage`, `AssistantMessage`, `Message`, `AskedMessage`, `ContextMessage`. Dropped: `MessageAuthor` | `domain/message/message.model.ts` | `:24`, `:49` |
| `ChatNotFoundError` and `Chat`: no change | `domain/chat/chat.model.ts` | itself |
| `AssistantReply.text` from `AssistantMessage.fields.text` | `domain/assistant-reply/assistant-reply.model.ts` | itself |
| `RunFactory`, `QueuedRunInput`, `RunMove` | `domain/run/run-factory.ts` | first of its kind; statics as `run-move.ts:41` |
| `RunPolicy.ensureRetryable` | `domain/run/run-policy.ts` | `:22`, its parameter as `:25` |
| `ChatPolicy.ensureNoActiveRun`, `isNew` | `domain/chat/chat-policy.ts` | `:12`, its parameter as `:14`; `chat-state.ts:26` |
| `RunStart`, `RunStartOutcome` | `domain/run/run-start.ts` | `kernel/llm/llm-request-usage.ts:8` |
| `RunRetry`, `MessageAsk`, `MessageReply` (acts); `MessageFactory` | `domain/run/run-retry.ts`, `domain/message/message-ask.ts`, `message-reply.ts`, `message-factory.ts` | first of their kind |
| `ChatContextTokenizer.buildTokensSize`, `splitToSummarise` | `domain/chat/chat-context-tokenizer.ts` | `:31`, `splitToCompact` |

```ts
/** A column a Run's status never fills: always none in the model, `null` in the row the insert writes and the read
 *  decodes, so a row that fills it under that status dies on decode. No update writes it and no wire shape holds it. */
const alwaysNone = Schema.OptionFromNullOr(Schema.Never).pipe(Schema.withConstructorDefault(Effect.succeedNone), Model.FieldOnly(['select', 'insert']))
const runFields = { chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])), createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(RunId), updatedAt: Model.DateTimeUpdateFromDate,
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])), userMessageId: MessageId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])) }
/** Every column of `runs`: each status's variant spreads them and narrows those its status fills. */
const baseRunFields = { ...runFields, assistantMessageId: alwaysNone, failure: alwaysNone, usage: alwaysNone }
class QueuedRun    { ...baseRunFields, status: Schema.tag('queued') }
class StartedRun   { ...baseRunFields, status: Schema.tag('started') }
class CompletedRun { ...baseRunFields, assistantMessageId: MessageId, status: Schema.tag('completed'), usage: RunUsage.pipe(Model.Sensitive) }
class FailedRun    { ...baseRunFields, failure: RunFailure.pipe(Model.Sensitive), status: Schema.tag('failed') }
export const Run = Object.assign(runVariants, Schema.toTaggedUnion('status')(runVariants))           // runVariants = Model.Union([...4])
export const ActiveRun = Object.assign(activeRunVariants, Schema.toTaggedUnion('status')(activeRunVariants))
export const activeRunStatuses = ActiveRun.discriminants                                             // readonly ['queued', 'started']
class UserMessage      { ...messageFields, author: Schema.tag('user'),      run: Run.pipe(Model.FieldOnly(['select'])) }
class AssistantMessage { ...messageFields, author: Schema.tag('assistant'), run: CompletedRun.pipe(Model.FieldOnly(['select'])) }
export const Message = Object.assign(messageVariants, Schema.toTaggedUnion('author')(messageVariants))
class AskedMessage { ...Struct.omit(Model.fields(UserMessage), ['run']), run: QueuedRun.pipe(Model.FieldOnly(['select'])) }

export type QueuedRunInput = Types.Simplify<Pick<QueuedRun, 'chatId' | 'userId' | 'userMessageId'>>
export type UserMessageInput = Types.Simplify<Pick<UserMessage, 'chatId' | 'text' | 'userId'>>
export type AssistantMessageInput = Types.Simplify<Pick<AssistantMessage, 'chatId' | 'text' | 'userId'>>
export type RunMove =
  | { readonly from: Pick<QueuedRun, 'id' | 'status'>; readonly to: StartedRun | FailedRun }
  | { readonly from: Pick<StartedRun, 'id' | 'status'>; readonly to: CompletedRun | FailedRun }
RunFactory.queue(message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>): QueuedRunInput
RunFactory.retry(failed: FailedRun): QueuedRunInput
RunFactory.start(queued: QueuedRun): StartedRun                                           // new StartedRun({ ...queued, status })
RunFactory.complete(started: StartedRun, reply: { assistantMessageId: MessageId; usage: RunUsage }): CompletedRun
RunFactory.fail(active: ActiveRun, cause: Cause.Cause<unknown>): FailedRun                // failure: { cause: Cause.pretty(cause) }
RunPolicy.ensureRetryable(newestRun: Option.Option<Run>): Result.Result<FailedRun, RunNotRetryableError>
ChatPolicy.ensureNoActiveRun(newestRun: Option.Option<Run>): Result.Result<void, RunActiveError>
ChatPolicy.isNew(chat: Pick<Chat, 'run'>): boolean
export type RunStartOutcome = Data.TaggedEnum<{
  Abandoned: { readonly error: RunStartedError; readonly from: StartedRun; readonly to: FailedRun }
  Started: { readonly from: QueuedRun; readonly to: StartedRun } }>
RunStart.decide(run: ActiveRun): RunStartOutcome
RunRetry.decide(chat: Pick<Chat, 'run'>): Result.Result<QueuedRunInput, RunNotRetryableError>               // RunPolicy.ensureRetryable(chat.run)
MessageAsk.decide(chat: Pick<Chat, 'run'>, message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>): Result.Result<QueuedRunInput, RunActiveError>  // ensureNoActiveRun(chat.run)
MessageFactory.ask(chat: Pick<Chat, 'id' | 'userId'>, text: string): UserMessageInput
MessageFactory.reply(started: Pick<StartedRun, 'chatId' | 'userId'>, text: string): AssistantMessageInput
MessageReply.complete(started: StartedRun, reply: { message: Omit<AssistantMessage, 'run'>; usage: RunUsage }): AssistantMessage
ChatContextTokenizer.buildTokensSize(message: Message): number
ChatContextTokenizer.splitToSummarise(messages: ReadonlyArray<Message>, tokensLimit: number): { remain; summarised }
```

The JSON key order stays as draft-3's because `runFields` comes before the three `alwaysNone` columns, so a variant's override keeps its place.

`Schema.toTaggedUnion` adds its helpers to the union it is given and returns that same object (`repos/effect/packages/effect/src/Schema.ts:6514`), so `Run` is one object; the `Object.assign` only keeps `.insert`, `.update` and `.json` in its type, which `toTaggedUnion`'s declared return type drops.

**What the probes showed of these declarations:**
- **`status.probe.F.ts.txt`, run with `bun`:**
  - `activeRunStatuses` printed `["queued","started"]`;
  - a row with `status: 'cancelled'` dies on `RunRowMapper.toRun`;
  - an abandoned Run stores `"RunStartedError: Run <id> was started by a worker that stopped before it ended\n    at …"`, today's full text.
- **`decode.F.out`, from `decode.probe.F.ts.txt` run with `bun`:**

  ```
  started, failure null          Success StartedRun
  started, failure {cause}       Failure die=true
  queued, usage filled           Failure die=true
  completed, failure {cause}     Failure die=true
  completed, as the table holds it Success CompletedRun
  ```

- **The always-none field is required on decode.** A row decoded without the `failure` key fails with "Missing key at ["failure"]" (the Rules reviewer's probe, rerun by the main session: `started, no failure key  Failure … SchemaError(Missing key | at ["failure"])`). Every `runs` row carries all ten keys.

**`domain/index.ts`** adds `AssistantMessage`, `CompletedRun` and `UserMessage`, the names that `apps/rest-api/chat/chat-api.model.ts` imports. It drops `ChatState`, `RunState`, `RunStatus` and `MessageAuthor`. The probe's grep found no reader outside the module of `ActiveRun`, `AskedMessage`, `FailedRun`, `StartedRun` or `QueuedRun`.

**G2: `infra/`, `apps/`, `packages/schema`.**

| Unit | File | Neighbour |
|---|---|---|
| `RunRepository`, with `RunEntitySelectWhere`, `RunEntityWhere` and `RunEntitySet` inlined | `infra/data/run.repository.ts` | `:15` |
| `ChatRepository`, `ChatEntity`, `ChatEntitySelectWhere`, `ChatEntityWhere`, `ChatEntitySet` | `infra/data/chat.repository.ts` | `:17` |
| `MessageRepository`, `MessageEntity`, `MessageEntityWhere`, `toRow` | `infra/data/message.repository.ts` | `:23` |
| `RunRowMapper`, `ChatRowMapper`, `MessageRowMapper` (decode only) | `infra/data/*-row.mapper.ts` | first of their kind |
| `SchemaRowCodec.decodeUnknownOne`, `decodeUnknownMany`, **added**. `decodeOne`, `decodeMany` and the test's `@ts-expect-error` (`schema-row-codec.test.ts:59`) stay as today | `packages/schema/schema-row-codec.ts:96-100` | `decodeOne` |
| `ApiRun`, `ApiCompletedRun`, `ApiChat`, `ApiUserMessage`, `ApiAssistantMessage`, `ApiMessage` | `apps/rest-api/chat/chat-api.model.ts` | itself, `:17-18` |
| the entry's `ApiRun` | `apps/rest-api/index.ts` | itself (`ApiChat`) |
| the ask's payload from `UserMessage.fields.text` | `apps/rest-api/chat/chat.http.ts:8`, `:59` | itself |
| `ChatHandler`, one controller call per route, no read (S writes it whole; frozen) | `apps/api/chat/chat.handler.ts` | itself |
| `api.layer.ts` drops `ChatMessager.layerWithLimits` (`:5`, `:40`) (S writes it whole; frozen) | `apps/api/api.layer.ts` | itself |
| `ReplyToMessageUseCase`, `TitleChatUseCase` wired in (S writes them whole; frozen) | `apps/queues/queues.ts:3`, `:32`; both chat handlers | itself |

```ts
export type RunEntitySelectWhere = Keyed<TableFilter<typeof runs>, RunColumns, 'userId'>
export type RunEntityWhere = Keyed<Keyed<TableFilter<typeof runs>, RunColumns, 'id'>, { readonly status: (typeof activeRunStatuses)[number] }, 'status'>  // the kernel's
export type RunEntitySet = Types.Simplify<Partial<Pick<RunColumns, 'id'>> & RequireAtLeastOne<Pick<RunColumns, (typeof setColumns)[number]>>>
RunRepository { insert(run: RunColumns); update(set: RunEntitySet, where: RunEntityWhere); selectOne(where: RunEntitySelectWhere): Effect<Option<RunColumns>>; count(where) }
export const ChatEntity = Schema.Struct({ ...ChatColumns.fields, run: Schema.NullOr(RunColumns) })
export type ChatEntitySelectWhere = Keyed<FilterOf<'chats'>, ChatColumns, 'userId'>
export type ChatEntityWhere = Keyed<Keyed<TableFilter<typeof chats>, ChatColumns, 'id'>, ChatColumns, 'userId'>
export const MessageEntity = Schema.Struct({ ...MessageColumns.fields, run: Schema.NullOr(RunColumns) })
export type MessageEntityWhere = Keyed<Keyed<FilterOf<'messages'>, MessageColumns, 'chatId'>, MessageColumns, 'userId'>
RunRowMapper.toRun(row: Option<RunColumns>): Effect<Option<Run>>
RunRowMapper.toActiveRun(row: Option<RunColumns>): Effect<Option<ActiveRun>>            // dies on a settled row
ChatRowMapper.toChat(row: Option<ChatEntity>); toChats(rows: ReadonlyArray<ChatEntity>)
MessageRowMapper.toMessage(row: Option<MessageEntity>); toMessages(rows: ReadonlyArray<MessageEntity>)
SchemaRowCodec.decodeUnknownOne = <S extends Schema.Top & { readonly DecodingServices: never }>(model: S) => (row: Option<unknown>) => Effect<Option<S['Type']>>   // orDie
SchemaRowCodec.decodeUnknownMany = <S …>(model: S) => (rows: ReadonlyArray<unknown>) => Effect<ReadonlyArray<S['Type']>>
export const ApiRun = Schema.toTaggedUnion('status')(Run.json.annotate({ identifier: 'ApiRun' }))
export const ApiCompletedRun = CompletedRun.json.annotate({ identifier: 'ApiCompletedRun' })
export const ApiChat = Chat.json.mapFields((fields) => Struct.assign(fields, { run: Schema.OptionFromNullOr(ApiRun) })).annotate({ identifier: 'ApiChat' })
export const ApiUserMessage = UserMessage.json.mapFields((fields) => Struct.assign(fields, { run: ApiRun })).annotate({ identifier: 'ApiUserMessage' })
export const ApiAssistantMessage = AssistantMessage.json.mapFields((fields) => Struct.assign(fields, { run: ApiCompletedRun })).annotate({ identifier: 'ApiAssistantMessage' })
export const ApiMessage = Schema.Union([ApiUserMessage, ApiAssistantMessage]).annotate({ identifier: 'ApiMessage' })
```

**The nested `Keyed` wheres.** `shaper-L2b/keyed.probe.ts.txt`, compiled by `tsc -b application` before the rename, showed:
- `ChatEntityWhere` and `MessageEntityWhere` are equal, both ways, to the hand-built `Types.Simplify<Omit<…> & Pick<…>>`.
- `{ id, status: 'queued' }` passes as a `RunEntityWhere`.
- A settled status, `{ id }` without a status, and a `ChatEntityWhere` without `userId` are each refused.

After the rename, the move probe's line 23 shows `{ id, status: 'completed' }` refused under `"queued" | "started"`.

**Why `decodeUnknownOne` stays with the base Run.** A probe calling `SchemaRowCodec.decodeOne` on today's row types refused twice:
- `decodeOne(Run)`: "Argument of type 'Union<…> & Variants<…> & … TaggedUnionUtils<…>' is not assignable to parameter of type 'Any'". A `Model.Union` is no `Model.Any`.
- `decodeOne(<one variant>)(row)`: "Argument of type 'Option<{ … status: …4 statuses; failure: { … } | null; … }>' is not assignable to parameter of type 'Option<{ … assistantMessageId: null; failure: null; usage: null; … }>'". A row's columns are wider than any one variant's, since the variants now differ by narrowing, not by missing keys.

So the row reaches the union's decode as `unknown`, the library's own form: `SqlSchema.findAll` takes rows as `ReadonlyArray<unknown>` and decodes them by `Schema.decodeUnknownEffect` (`repos/effect/packages/effect/src/sql/SqlSchema.ts:39-43`). The row's type is still checked twice. First, by the mapper's parameter (`Option<RunColumns>`, `ChatEntity`, `MessageEntity`), so a repository that returns another shape fails at the mapper's call. Second, value by value, by the decode, which also refuses columns that disagree with the status. `decodeOne` and `decodeMany` keep their typed row for the other modules (`user-store.service.ts:37`, `llm-price-store.service.ts:52`, `:76`, `llm-usage-store.service.ts:56`).

**The handlers' calls** are as in draft-1: `create → createChat(identity.userId)` … `retryRun → retryMessage(userId, chatId)`. No handler makes a resolving read now: the controller reads the chat.

**G3: `use-cases/` and `controllers/`.** Every key is `'@app-template/application/core/chat/<folder>/<Class>'`.

| Unit | File | Neighbour |
|---|---|---|
| `RunWrite` (two statics; encodes the Run's update) | `use-cases/run-write.ts` | `chat-messager.use-case.ts:81`; `run-store.service.ts:70` |
| `ChatRead` (`getChat`, `getMessage`) | `use-cases/chat-read.ts` | `chat-store.service.ts:64`, `message-store.service.ts:48` |
| `UserRunLimiter` | `use-cases/user-run-limiter.ts` | `chat-messager.use-case.ts:141`; the names `UserLlmUsageLimiter`, `LlmUsageGlobalBudgetLimiter` |
| `AskMessageUseCase`, `RetryMessageUseCase` | `use-cases/ask-message.use-case.ts`, `retry-message.use-case.ts` | `chat-messager.use-case.ts:35` |
| `ReplyToMessageUseCase` | `use-cases/reply-to-message/reply-to-message.use-case.ts` | `chat-replier.use-case.ts:24` |
| `TitleChatUseCase` | `use-cases/title-chat.use-case.ts` | `chat-title-generator.use-case.ts:20` |
| `ChatContextBuilder` | `use-cases/reply-to-message/chat-context-builder.ts` | `:21` |
| `UserChatController` | `controllers/user-chat-controller.ts` | `:25` |

```ts
RunWrite.move = Effect.fn('RunWrite.move')(function* (runs: RunRepository['Service'], { from, to }: RunMove): Effect.fn.Return<RunMove['to']>)
  // MovedRun.match(to, {completed, failed, started}): makeUpdate(<Variant>)(Struct.pick(to, [<own>, 'id', 'status'])) → { row, run };
  // runs.update(row, Where.encode({ id: from.id, status: from.status })); return run
RunWrite.failOnRefusal(runs, queued: QueuedRun): <E>(sent: Effect<void, E>) => Effect<Run>   // RunWrite.move(runs, { from: queued, to: RunFactory.fail(queued, Cause.fail(error)) })
ChatRead.getChat(chats: ChatRepository['Service'], where: Pick<Chat, 'id' | 'userId'>): Effect<Chat, ChatNotFoundError>
ChatRead.getMessage(messages: MessageRepository['Service'], where: Pick<Message, 'chatId' | 'id' | 'userId'>): Effect<Message, MessageNotFoundError>
UserRunLimiter { ensureBelowLimits(userId): Effect<void, LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError> }   // UserRunLimit left open
AskMessageUseCase { ask(where: AskMessageWhere /* Pick<UserMessage,'chatId'|'userId'> */, text): Effect<UserMessage, ChatNotFoundError | …limits | RunActiveError> }
  // the story above; layerNoDeps; layerWithLimitsNoDeps (the wrap); layerWithLimits = provide([UserRunLimiter.layer, Chat/Message/RunRepository.layer, DbTransaction.layer])
RetryMessageUseCase { retry(where: RetryMessageWhere /* Pick<Chat,'id'|'userId'> */): Effect<Run, ChatNotFoundError | …limits | RunNotRetryableError> }   // the same three layers
export type ReplyMessageWhere = Types.Simplify<Pick<ActiveRun, 'chatId' | 'userId' | 'userMessageId'>>
ReplyToMessageUseCase { reply(where): Effect<void, ChatAssistantError | RunNotFoundError | RunStartedError> }
  // start: selectOne({...where, status: activeRunStatuses}) → toActiveRun → RunNotFoundError({where: {userMessageId}}) → the story above;
  // answer(started) interruptible; complete(started, answered) in transaction.run (the cut by makeUpdate(Chat) first); onError the tail
TitleChatUseCase { title(where: Pick<Message,'chatId'|'id'|'userId'>) }   // ChatRead.getMessage; its own read and write under {id, title: none, userId}
ChatContextBuilder { getMessages(where); summarise(where) }   // ChatRead.getChat; splitToSummarise from the domain
UserChatController { createChat; listChats; getChat = ChatRead.getChat; renameChat; deleteChat; listMessages; getMessage = ChatRead.getMessage; getRun;
  askMessage = Effect.fn(function* (userId, chatId, text) { yield* getChat(userId, chatId); return yield* asks.ask({ chatId, userId }, text) })
  retryMessage = Effect.fn(function* (userId, chatId) { yield* getChat(userId, chatId); return yield* retries.retry({ id: chatId, userId }) }) }
  // layer = provide([AskMessageUseCase.layerWithLimits, RetryMessageUseCase.layerWithLimits, Chat/Message/RunRepository.layer])
```

**Where rows are crossed** (B5):
- **Decoding:** only in the three row mappers, through the codec's decode statics.
- **Encoding:** through `makeInsert` and `makeUpdate` in these units:

  | Unit | What it encodes |
  |---|---|
  | `AskMessageUseCase` | inserts of `UserMessage` and `QueuedRun` (all ten columns) |
  | `RetryMessageUseCase` | insert of `QueuedRun` |
  | `ReplyToMessageUseCase` | insert of `AssistantMessage`; update of `Chat` (the cut) |
  | `TitleChatUseCase` | update of `Chat` |
  | `UserChatController` | insert of `Chat`; update of `Chat` |
  | `RunWrite.move` | every update of a Run, by the target variant's own update keys |

**Chat reads in an ask or a retry** (B2):
- Today: one, the handler's `getOne` before the messager.
- After L2: two. The controller's `ChatRead.getChat` runs before the limits, then the use case reads the chat inside its transaction (Knowledge [D], part 22: "the chat is loaded inside the transaction").
- Cost: one more indexed read per ask and per retry. In return, a missing or foreign chat answers `ChatNotFoundError` before any limit, as today.

**Entry `./chat`:** `ChatAssistant`, `UserChatController`, `type ReplyMessageWhere`, `ReplyToMessageUseCase`, `type TitleChatWhere`, `TitleChatUseCase`, `UserRunLimit`.

**Test support.** S writes it whole; after that only G3 edits it, and only by adding. It compiles in the probe, and the three probe test files ran over it.

- **`layerChatTest(mocks: ChatRepositoryMocks, leaves: ChatLeaves)`.** Both interfaces keep today's shape. It provides, all over `Layer.mock` repositories and the leaves:
  - `UserChatController.layerNoDeps`;
  - **`AskMessageUseCase.layerNoDeps` and `RetryMessageUseCase.layerNoDeps`**, without limits;
  - `ReplyToMessageUseCase.layerNoDeps`, `TitleChatUseCase.layerNoDeps` and `ChatContextBuilder.layerNoDeps`.
- **Limit cases** build their own layer, as today (`chat-messager.use-case.test.ts:99-112`):

  ```ts
  AskMessageUseCase.layerWithLimitsNoDeps.pipe(          // or RetryMessageUseCase's
    Layer.provide(UserRunLimiter.layerNoDeps),
    Layer.provide(layerChatTest(mocks, { budgets, usages })),
    Layer.provide(Layer.succeed(UserRunLimit, limit)),
  )
  ```

  A case that builds the controller over the limits starts from `Layer.fresh(UserChatController.layerNoDeps)`. Without `fresh`, Effect reuses the controller that `layerChatTest` already built over the ask without limits: the probe's E13 then passed with the controller's read deleted.
- **The fakes** `record{Chat,Message,Run}Writes` keep their shapes, with types from the repository files.
- **Fixtures:**
  - `queuedRun`, `startedRun`, `completedRun`, `failedRun`, each built by its class from `queuedRun`;
  - `firstMessage: UserMessage` (its run is `queuedRun`);
  - `userMessageAt(n, text, run = a queued Run of it)`;
  - `assistantMessageAt(n, text, usage = runUsage)`;
  - `withNewest(run)`;
  - `answeredBy(message: UserMessage, usage = runUsage)`.
- **Rows:** today's `encodeRow` from `packages/testing` (`schema.test-util.ts:39`), as the controller's tests already use it.
  - Now that every variant holds every column, `encodeRow(Run)`, `encodeRow(Chat)` and `encodeRow(Message)` type as the repositories' rows (`shaper-L2b/enc.probe.ts.txt`, compiled with no error).
  - No chat-specific row helper is added; `chat.test-util.ts` keeps `runMoves` (`` `${where.status} → ${set.status}` ``) and `holdCall`.
- **Table-driven cases** carry the variant fixture in each row, never a lookup by status.

**Deleted by S:**
- `services/` whole;
- `domain/chat/chat-state.ts`, `domain/run/run-state.ts`, `domain/run/run-move.ts`;
- `infra/data/*.entity.ts`;
- `use-cases/chat-messager.use-case.ts`, `chat-title-generator.use-case.ts`, `reply-to-message/chat-replier.use-case.ts`;
- `apps/api/chat/chat.mapper.ts`;
- `kernel/data/migrations/20261218142557_init/`, replaced by the regenerated `init`;
- the tests of all of these.

#### Seams between the groups

```
G3 use cases ──factories, acts, policies, RunMove──▶ G1 domain (bodies)
G3 use cases ──toChat, toMessage, toActiveRun, repository types──▶ G2 infra/data (bodies)
G2 mappers ──decodeUnknownOne/Many──▶ G2 packages/schema (same group)
G2 handlers ──one call each──▶ G3 controller   (handler tests mock it: no seam in G2's tests)
apps/e2e ──HTTP──▶ all three   (green only once all three land)
all three ──compile against──▶ S's run_status values   (frozen)
G1 ✕ G2: none
```

G3's tests run G1's and G2's bodies for real (`unit-test-doubles-only-its-boundaries`). So G3 writes in parallel and proves its tests after merging G1 and G2.

**Frozen after S:**
- `domain/index.ts`, `index.ts`, `application/package.json`;
- `apps/rest-api/chat/*`, `apps/rest-api/index.ts`, `apps/rest-api/openapi.json`, `apps/web/shared/api.generated.ts`;
- `apps/api/chat/chat.handler.ts`, `apps/api/api.layer.ts`, `apps/queues/queues.ts` and both `apps/queues/chat/*.handler.ts`, which the G2 table lists and S writes whole;
- `kernel/data/chat/run.table.ts` and `kernel/data/migrations/`;
- `__tests__/testing/*`, which G3 may only add to.

A group that needs a frozen signature changed stops and reports.

#### Examples

Each rule is tested once, at its lowest unit; a caller's case keeps only what the caller adds.

| # | Given / When / Then | Seam, test file | Group |
|---|---|---|---|
| E1 can ask, busy | rows: `newestRun` none, `completedRun`, `failedRun` → `Result.void`; `queuedRun`, `startedRun` → `RunActiveError({id})` | `__tests__/domain/chat/chat-policy.test.ts` (today's rows, re-typed) | G1 |
| E2 the ask's decision | `MessageAsk.decide(chat with no run, message)` → `{chatId, userId, userMessageId: message.id}`; one case of `queuedRun` → `RunActiveError` passed through | `__tests__/domain/message/message-ask.test.ts` | G1 |
| E2u the ask | the owner's chat → the message and a queued Run inserted in one transaction, the Run's row with `assistantMessageId`, `failure` and `usage` `null`; `UserMessageCreated` sent; the returned run `'queued'` (probe: passed). One refused case (`startedRun`) → `RunActiveError`, nothing inserted, nothing sent | `__tests__/use-cases/ask-message.use-case.test.ts` | G3 |
| E3 can retry, not retryable | rows: `failedRun` → `Result.succeed(failedRun)`; none, `queuedRun`, `startedRun`, `completedRun` → `RunNotRetryableError` | `run-policy.test.ts` (today's rows, re-typed) | G1 |
| E4 the retry's decision, the retry | `RunRetry.decide(chat with failedRun)` → its `chatId`, `userId`, `userMessageId`; one case of `completedRun` → `RunNotRetryableError` passed through. Use case: inserts a queued Run and sends `MessageRetried` | `run-retry.test.ts`; `retry-message.use-case.test.ts` | G1, G3 |
| E5 start, two ends | `RunStart.decide(queuedRun)` → `Started {from: queuedRun, to}`, `to` started with the same id; `RunStart.decide(startedRun)` → `Abandoned`. Use case: the update's where is `{id, status: 'queued'}`; a started row → `reply` fails `RunStartedError`, `runMoves` is `['started → failed']`, and the stored `failure.cause` **matches today's regex** `^RunStartedError: Run ${id} was started by a worker that stopped before it ended(\n\|$)` (`chat-replier.use-case.test.ts:697`; probe: passed) | `run-start.test.ts`; `reply-to-message.use-case.test.ts` | G1, G3 |
| E6 reply written | `MessageReply.complete` gives the assistant message whose run is completed. Use case: the message inserted; the Run moved to completed with `assistantMessageId` and `usage`, under `{id, status: 'started'}`, in the transaction | `message-reply.test.ts`; `reply-to-message.use-case.test.ts` | G1, G3 |
| E7 a rival settles the Run | the unit fake `rivalWriter` (today at `chat-replier.use-case.test.ts:114`) passes each update until the case `settles`, then dies, as a lost guard does. The case "a reply that dies once its Run was failed elsewhere fails no Run" (today `:711`) moves as it is; `runMoves` stays `['queued → started']` (probe: passed). The backend's own races are separate e2e cases: `chat.e2e.ts:91` (two concurrent asks of one chat) and `:276` (two concurrent retries of one failed chat) | `reply-to-message.use-case.test.ts` | G3 |
| E8 another user's chat | `renameChat`, `deleteChat`, `listMessages` of a stranger → `ChatNotFoundError`, writing nothing; the recorded where holds `userId: stranger` | `__tests__/controllers/user-chat-controller.test.ts`; `chat.e2e.ts:133` | G3 |
| E9 decode per status | a `runs.$inferSelect` row per status, as the table holds it → `toRun` gives that class; a started row with a filled `failure`, a queued row with a filled `usage`, and a completed row with a filled `failure` → die (probe `decode.F.out`); `toActiveRun` of a completed row dies | `__tests__/infra/data/run-row.mapper.test.ts` | G2 |
| E10 decode per author | user + failed run → `UserMessage`; assistant + completed run → `AssistantMessage`; user + null run → dies; assistant + failed run → dies | `message-row.mapper.test.ts` | G2 |
| E11 wire per status | a Run's JSON has no `failure` or `usage`, and `assistantMessageId` only when completed; a chat carries `run` and no `state`; a message's run has no `failure` | `apps/api/__tests__/chat/chat.handler.test.ts` | S (green at S) |
| E12 factories | `RunFactory.start` keeps id, chatId and userMessageId; `RunFactory.complete` holds the reply's id and usage, `failure` none; `RunFactory.fail` holds `Cause.pretty(cause)`, `assistantMessageId` and `usage` none | `run-factory.test.ts` | G1 |
| E13 not found before limits | a chat the user has none of, every limiter a `Layer.mock` that dies when called → `askMessage` and `retryMessage` fail `ChatNotFoundError`. Probe: red with the controller's read removed (`UnimplementedError … ensureBelowLimit`), green with it | `user-chat-controller.test.ts` over `Layer.fresh(UserChatController.layerNoDeps)` and the limits wrap | G3 |
| E14 a union's decode | `decodeUnknownOne(<union>)` of a row of each member gives that member; a row of no member dies; `decodeUnknownMany` of a row of each member gives the members in order (added at L2.8) | `packages/schema/__tests__/schema-row-codec.test.ts` | G2 |
| E15 a move | a row per arrow (4): `RunWrite.move` hands the repository the target variant's own update columns (`keys.D.out`) with `updatedAt` moved, under `{id, status: from.status}`. The die on a guard that changes no row is the repository's, already at `__e2e__/infra/data/run.repository.e2e.ts:128` | `__tests__/use-cases/run-write.test.ts` | G3 |
| E16 the retry's wrap order | through `RetryMessageUseCase.layerWithLimitsNoDeps`, a user's retry of a failed chat → one recorded sequence shows the limiter called with the owner, then the Run's insert. Red if the wrap drops `ensureBelowLimits`. It is a row beside the ask's in the wrap-order table (today `chat-messager.use-case.test.ts:445`, ask only) | `retry-message.use-case.test.ts` | G3 |
| E17 the table under the new values | today's kernel cases, their literals renamed: the partial unique index refuses a second active Run (`'started'`), and each `check` refuses its row (a completed Run without its reply, without its usage; a queued Run naming a reply or holding a usage; a failed Run without its failure) | `kernel/data/__e2e__/chat/run.entity.e2e.ts` (renamed, no case added) | S |

E9 and E10 do not restate the codec. The row reaches the decode as `unknown`, so they are the only check that a real `runs` or `messages` row decodes into each variant, and that a row whose columns disagree with its status dies. E14 covers the row of no member. E17 adds no case: the rename changes values, and `backend-behaviour-proven-on-the-backend` is already met by today's cases.

**Wire probe** (`shaper-L2c/wire.probe.F.ts.txt`, run through the `rest-api` schemas with `bun`; ids shown as `0`). The output `wire.F.out` (3,125 bytes) equals draft-4's `wire.D.out` once its words `generating` and `done` are replaced by `started` and `completed`:
- `ApiRun` queued: `{"chatId","createdAt","id","updatedAt","userId","userMessageId","status":"queued"}`. Started and failed have the same keys.
- Completed adds `"assistantMessageId":"ffffffff-…"` before `status`.
- `ApiChat` failed: `"run":{…,"status":"failed"}`, with no `failure`.
- `ApiChat` with no Run: `"run":null`.
- `ApiMessage` user: `"run":{…,"status":"failed"}`. Assistant: `"run":{…,"assistantMessageId":…,"status":"completed"}`.

**The OpenAPI document** (`shaper-L2c/openapi.F.json`, 50,019 bytes; `bun --bun vitest run --project unit apps/rest-api/__tests__/openapi.test.ts` failed without `-u`, then passed with it):
- Its schemas include `ApiAssistantMessage`, `ApiChat`, `ApiCompletedRun`, `ApiMessage`, `ApiRun` and `ApiUserMessage`.
- `ApiMessage` is `{"anyOf":[{"$ref":"#/components/schemas/ApiUserMessage"},{"$ref":"#/components/schemas/ApiAssistantMessage"}]}`.
- `ApiChat.run` is `anyOf [$ref ApiRun, null]`, and `ApiRun` is `anyOf` of 4.
- Against draft-4's document the diff is `"generating"` → `"started"`, `"done"` → `"completed"` (twice), and `ApiDoneRun` → `ApiCompletedRun` in its `$ref`, its key and its title `CompletedRun.json`.

**The generated client** (`shaper-L2c/api.generated.F.ts`, by the Makefile's `openapigen` line, 46,997 bytes):

```
export type ApiRun = { …, readonly "status": "queued" } | … (4 members: queued, started, completed, failed)
export type ApiChat = { …, readonly "run": ApiRun | null }
export type ApiUserMessage = { …, readonly "author": "user", readonly "run": ApiRun }
export type ApiCompletedRun = { …, readonly "assistantMessageId": string, readonly "status": "completed" }
export type ApiAssistantMessage = { …, readonly "author": "assistant", readonly "run": ApiCompletedRun }
export type ApiMessage = ApiUserMessage | ApiAssistantMessage
```

#### Today's tests: one home for each case

Counts are case declarations per file, by `grep -cE "^\s*it(\.[a-z]+)*[(<]" <file>` over `git ls-files 'application/core/chat/__tests__/**/*.test.ts'`, a table counted once. Today's total is **125**.

| Today (count) | L2 home | Group |
|---|---|---|
| `domain/run/run.model.test.ts` (1) | stays, its round trip over the union; plus "`activeRunStatuses` equals the kernel's", from `run-store`, and since L2.8 "`Run.discriminants` equals the kernel's `runStatuses`" (and in `message.model.test.ts`, `Message.discriminants` against `messageAuthors`), the tie the row's type gave before the mappers took `unknown` | G1 |
| `domain/run/run-state.test.ts` (1, a table) | dies with `RunState`; its rows reappear in `chat-policy.test.ts` (E1), `run-policy.test.ts` (E3) and `run-start.test.ts` (E5) | S |
| `domain/chat/chat-state.test.ts` (4) | `build` ×2 die with `ChatState` (E11 asserts the wire's `run`); `isNew` ×2 → `chat-policy.test.ts` | S, G1 |
| `domain/run/run-move.test.ts` (5) | allowed table → `run-factory.test.ts`, a row per factory; refused table dies (the types refuse it; part 7: "dont need it"; the tsc probe above stands for it); full text of the cause → `RunFactory.fail`; names the reply and holds its usage → `RunFactory.complete`; "takes a spread Run" dies (factories take variants) | G1 |
| `domain/run/run-policy.test.ts` (4) | `ensureUnstarted` ×2 → `run-start.test.ts`; `ensureRetryable` ×2 stay (E3) | G1 |
| `chat-policy` (3), `message.model` (4), `chat.model` (3), `assistant-reply.model` (3), `chat-context-policy` (1), `message.util` (1), `run-limit-policy` (2) | stay | G1 |
| `chat-context-tokenizer.test.ts` (14) | stays; sizes re-stated where an assistant message had no usage | G1 |
| `infra/adapters/chat-assistant.llm.test.ts` (8) | stays; fixtures become variants | G2 |
| `services/chat/chat-aggregator.service.test.ts` (7) | `createMessage` refused → ask (E2u's refused case); returns `AskedMessage` → ask (E2u); `retry` table → its status rows are E3's, its write → retry (E4); `start` → reply (E5); `complete` ×2 → reply; `fail` → `run-write.test.ts` (E15) | G3 |
| `services/chat/chat-store.service.test.ts` (6) | `create` → controller `createChat`. `update` table: `title` row → controller `renameChat`, `context` row → the reply's cut case (today `chat-replier.use-case.test.ts:376`). `titleWheres`: `none` row → `title-chat`, `some` row dies (no unit writes under a set title). `list` → `listChats`; `delete` → `deleteChat`. "$name … ChatNotFoundError, writing nothing": `getOne` row → `chat-read.test.ts`, `update` and `delete` rows → the controller's E8 table | G3 |
| `services/message/message-store.service.test.ts` (2) | owner filter and not-found → `chat-read.test.ts` (`getMessage`) | G3 |
| `services/run/run-store.service.test.ts` (6) | active statuses → `run.model.test.ts`. The moves table and "updatedAt moved" → `run-write.test.ts` (E15). "Moved since read dies" dies as a unit case: its one home is `run.repository.e2e.ts:128`. `getOne` owner filter → controller `getRun`. "Fails RunNotFoundError by its key alone": `id` row → controller `getRun`; `userMessageId` row → the reply's case today at `chat-replier.use-case.test.ts:737`, which already asserts it whole | G3 |
| `use-cases/chat-messager.use-case.test.ts` (18) | the nine ask cases (`:134` to `:300`) → `ask-message.use-case.test.ts`; `retry` (`:325`, `:344`, `:376`) → `retry-message.use-case.test.ts`; the two tables (`:409` interrupted, `:432` refused) split by row between those two files. The wrap's order (`:445`) → ask, and E16 adds its retry row. The three limit tables, each with an ask and a retry row: `:473` (spend), `:496` (global budget) and `:574` (Run count). Which limit refuses → `user-run-limiter.test.ts`, one case per limit; "storing nothing" → one refused case in each wrap, ask and retry. `:526`, `:547` → `user-run-limiter.test.ts` | G3 |
| `use-cases/chat-title-generator.use-case.test.ts` (3) | → `title-chat.use-case.test.ts` (3) | G3 |
| `use-cases/reply-to-message/chat-replier.use-case.test.ts` (18) | → `reply-to-message.use-case.test.ts` (18, plus the aggregator's 3 above) | G3 |
| `chat-context-builder.test.ts` (5), `controllers/user-chat-controller.test.ts` (6) | stay, rewritten; the controller gains the store rows, E8 and E13 | G3 |
| `__e2e__/infra/data/*.repository.e2e.ts` | imports re-pointed; `userId` added where now required; status literals renamed | S, G2 |
| `kernel/data/__e2e__/chat/run.entity.e2e.ts` (outside the count) | status literals renamed (E17) | S |

The atomicity that the aggregator's unit tests showed stays proven on the backend by `chat.e2e.ts:154` (an ask whose Run is refused leaves no message) and `:192` (a refused move to completed keeps no reply; its raw SQL renamed by hand).

**Expectations the wire changes** (S makes all of them):
- `chat.handler.test.ts:474-487`, plus its controller mocks at `:60`, `:131`, `:170`, `:186`, `:459-466`;
- `openapi.json`: 40,489 → 50,019 bytes;
- `api.generated.ts`, regenerated;
- `chat.e2e.ts` inventory rows 18–21;
- `api.test-layer.ts` and both queue handler tests compile against the new names.

#### Rounds

**S, the skeleton** (one commit, green under `make check`):
- every declaration above whole;
- the repositories with today's bodies and the new where types;
- the data model (Decision 8): the table's values, the old `init` deleted, `make migration NAME=init`, `make migration-check`, and every status literal in tests and e2e;
- the wire, the entry's `ApiRun`, `make api-snapshot` and the client;
- the apps' wiring, the layers and the test support;
- the deletions;
- the five `architecture.md` lines, and the status words in the docs, the README's images (`python3 .misc/readme/build.py`) and `.env.example:35` (Decision 4, Decision 8).

What dies, and how S stays green:
- **Dying bodies**, in the placeholder forms above: factories, policies, acts, the tokenizer's two statics, the mappers, `decodeUnknownOne` and `decodeUnknownMany`, `RunWrite`, `ChatRead`, `UserRunLimiter`, the use cases, the builder and the controller.
- **Marked `.fails`:** each Example's test, every kept test that reaches a dying body, and every `chat.e2e.ts` case.
- **A case whose expected end is a die never passes on the placeholder.** The placeholder dies too, so a case that asserts only `Exit.hasDies` would pass in S without its body and go red under `.fails`. Each such case compares the defect, as `assertion-sees-what-it-claims` asks of a failure a library writes:
  - a decode's die (E9's three rows whose columns disagree with their status and its `toActiveRun` of a completed row, E10's two, E14's row of no member, the `cancelled` status): the defect caught by `Effect.catchDefect` is a `Schema.isSchemaError`, as the neighbour `packages/schema/__tests__/schema-row-codec.test.ts:60-62` does, and names the path refused as the codec's one form gives it, under the `Option`'s `value` (`["value", "failure"]`, `["value", "usage"]`, `["value", "run"]`). A row its union refuses whole (the `cancelled` status, `toActiveRun` of a completed row) is refused at `["value"]` with no column named, so its case compares the whole issue, the union's statuses in its message (`~~["status"]~~`, redrawn as the code stands at L2.8);
  - a die a double makes (E7's `rivalWriter`, E13's limiters): by the defect the double throws, by identity.
- **A table holds rows of one end.** `it.effect.each` takes `fails` for the whole table alone, so E9 is two tables (the rows that decode, the rows that die), and E10 and E14 likewise.
- **Passing as they are:** the handler tests (they mock the controller), the repository e2e, and the kernel e2e under the new values.

The apps test files that do not compile in the probe are exactly what S rewrites, all under the `tsc -b` command above: `chat.handler.test.ts` (37 errors), `api.test-layer.ts` (1), and the two queue handler tests (2 each). `chat.e2e.ts` adds 33 under `tsc -b apps/e2e`; the kernel e2e adds 8 until its literals are renamed.

**After S lands** (part 57): the main session runs `make reset && make app-start` in the main tree, once, before any manual play of the app. No agent's round runs it or any other command that removes or recreates a stage, a container or a database.

**Bodies:** each group works in a fresh worktree made by `make worktree NAME=<name>` from S's commit.
- **G1:** the domain bodies, plus E1–E5 and E12's domain halves.
- **G2:** the mappers, the codec's two statics, E9, E10 and E14.
- **G3:** merges G1 and G2 first, then its units, the moved cases, E13, E15 and E16, and removes `.fails` from `chat.e2e.ts`.

**D, the docs round** (Decision 4): after G3, one commit of docs alone, the names of removed and renamed units in the docs for people and the README's images.

**Merge order:** S, then G1 and G2 in either order, then G3, then D.

**As it runs:** S is `L2.6`, its review's fixes `L2.8`. G1 is `L2.10` on `refactor/chat-domain-unions-L2-domain`, G2 `L2.11` on `refactor/chat-domain-unions-L2-infra`, each in a worktree of its own under `.claude/worktrees/`. G3 works on `refactor/chat-domain-unions-L2-use-cases`: it merges the two as `L2.12` once both hold their round, and its bodies are `L2.13`. The step's branch then takes G3's by a fast-forward. D is `L2.14`. The reset of the main tree's stage (part 57) moves from "after S" to after `L2.13`: until then every new body dies, so the started app answers nothing, and no gate needs the reset.

#### Rules met by the shape

**Scope.**
- The rules come from `make review-rules PATHS="<every file the rows name>"` (41 rule files), plus `application/CLAUDE.md`, `apps/CLAUDE.md`, `packages/CLAUDE.md`, `kernel/CLAUDE.md`, `scripts/CLAUDE.md` and `.claude/CLAUDE.md`, each read in its file.
- The three families the owner named in part 45 (unions, matching, grouping) were searched on purpose.
- Three rules passes reviewed draft-2.

**How each row ends:**
- **L3 detail:** an Applicability or detail added to the rule, where its Purpose is not at stake.
- **L3 rule edit:** a change of the rule's text.
- **L3 fact line:** a `CLAUDE.md` line.

**Strict departures, each covered by an owner decision.** The commit message names the line bent and its cost (`two-rules-pull-apart` step 1).

| Rule id | Row, unit | Owner cover | Purpose at stake? Cost | End |
|---|---|---|---|---|
| `one-owner-per-record` | the use cases, the controller, `ChatRead` and `RunWrite` reach the repositories; no record owner and no single aggregate writer | part 3: "remove 'stores' and leave with repositories"; part 7: "inline Entities with Repositories and remove miscs"; part 12: "use cases like ChatMessanger … with infrastructure thinkgs (repositoies, queues)"; part 22: "Сервисы — порядок в ask - This is use cases" | Yes: a new check on a write lands in each writer. Run inserts: ask and retry. Every Run move: `RunWrite.move` (one place). Messages: ask and reply. Chats: the controller, title and the reply's cut. `ChatRead` holds the not-found reads in one place | L3 rule edit |
| `module-flow-in-its-own-service` | the use cases compose over repositories, not record owners | parts 12, 22, 23 | as above | L3 rule edit |
| `status-move-is-a-checked-transition` | the table of moves is the type `RunMove`, and a refused move is a compile error, not a defect | part 7: "We will have fabrics and them use them in transtiosn pure." | No: the write still takes the Run as read, guarded on its status, and the tsc probe refuses a skipped arrow and a settled source | L3 detail ("the table may be the type of the write's argument") |
| `effect-model-variants` | a stored record as a `Model.Union` of `Model.Class` variants over one base list | part 9: "do it with Schmea.union or something like that for Models"; part 10: "Model.Class - Yes"; part 46: "create model as BaseRun and spread it" | No: each variant has `.insert`, `.update` and `.json`; ids and times come from the variants; `Sensitive` stays off every json | L3 detail |
| `storage-crossed-in-one-place` | two decode functions for one direction: the codec keeps `decodeOne` and `decodeMany` and gains `decodeUnknownOne` and `decodeUnknownMany` | parts 9 and 10 (a union of `Model.Class`), with part 3 ("For now play only with chat core module"), so the other modules' typed `decodeOne` stays | No: both live in the one codec file with the same `orDie`; the row's shape is still checked by the mapper's parameter type and by E9 and E10 | L3 fact line `application/CLAUDE.md:73-74` |
| `business-rule-is-pure` ("a state … never in … the model") | `ActiveRun` and `activeRunStatuses` in `run.model.ts`: "active" is a state, today the group `RunState` | part 9: "Think which unions align with domain and DDD" | No: no write binds to it; it is the union of two of the model's own variants, and its decode holds the subset | L3 detail ("a union of a model's own variants is its schema's set", with `invariant-lives-in-the-schema`) |
| `dependencies-point-one-way` (the order at `application/CLAUDE.md:15`) | `infra/data/*-row.mapper.ts` import `domain/` | part 22: "other ok", over "a row mapper per record in `infra/data/`" | No cycle: `domain/` imports none of the others | L3 fact line `:15-22` |

**The base Run against the four rules the brief named** (part 46):
- **`stored-record-declared-once`:** met. One list, `baseRunFields`, states every column once. Each variant narrows a field and declares no shape by hand, and the insert's ten columns come from the list (`keys.D.out`).
- **`effect-model-variants`:** what remains of the departure is the row above, a union of variants.
  - `alwaysNone` uses a helper the rule lists, `Model.FieldOnly`, for a kind it does not list ("a column a status never fills").
  - The kind joins the L3 detail.
- **`absence-spelled-by-its-kind`:** met. The always-none value is an `Option` in the model and `null` only in the row; no model field is typed `null`.
- **`invariant-held-by-the-database`:** met. The checks at `run.table.ts:62-67` stay as the backstop for a writer past the code, under the new values (E17).
  - The model's decode now checks the same relation (`decode.F.out`).
  - The clause "a relation … though the model checks no such relation" then reads two ways: does the check stay once the model checks it? L3 detail. `one-source-per-fact` already says such a constraint is no copy.
- **`update-writes-only-what-it-changes`:** met. `alwaysNone` is off every update variant, so a move writes `status`, the target's own columns and `updatedAt` (`keys.D.out`; E15's rows).

**The stored statuses against their rules** (Decision 8):
- **`deployed-name-renamed-by-migration`:** a plain rename. Its Applicability starts "once an environment that must keep what it holds … has deployed the name", and none has (`roadmap.md:144`, `database.md:392-398`; no queue, tag or event holds a status word).
- **`invariant-lives-in-the-schema`:** met. The set is the model's tags; the database's enum and the index's list "take the storage's form" (Applicability), and the row's decode carries them into the model (`decode.F.out`, the `cancelled` row in `status.probe`).
- **`domain-lives-in-modules`:** met by drawing nothing shared (part 54's future table stays a `Later` line).
- **`behaviour-only-as-asked`:** the rename adds no behaviour. The reset of the main tree's database is the owner's word (part 57), run by the main session alone.
- **`destroy-or-expose-only-on-the-owners-word`:** every agent's brief carries "no command that removes or recreates a stage, a container or a database". The one reset is the owner's, for the main tree, once.

**Findings fixed in the code drawn here** (design review and rules review):

| Rule id | Was | Now |
|---|---|---|
| `error-carries-what-its-readers-read` | the probe dropped the errors' `message` getters | getters and docs as today; E5 asserts today's regex |
| `effect-model-variants` (nested record) | `Model.Field({select, json})` via `readWith` | `Model.FieldOnly(['select'])` as written; `rest-api` re-types the nested Run (today's mechanism) |
| `one-unit-per-actor-and-aggregate` (strict: "a root that must fail as not found is read first") | the limits ran before the chat read | the controller reads the chat first (E13) |
| `module-publishes-a-small-surface` (strict: outside code imports only an entry's names) | the e2e would call `ApiRun`, which `apps/rest-api/index.ts` does not export | S exports it |
| `module-publishes-a-small-surface` (form: a name only when a reader takes it) | `domain/index.ts` added eight names | adds the three a reader takes |
| `one-source-per-fact` | the read "a user's chat or `ChatNotFoundError`" written in 4 flows, the message read in 2 | `ChatRead.getChat`, `getMessage` |
| `double-is-the-plainest-for-its-job` | E7's double read `where.status` | today's scripted `rivalWriter` |
| `invariant-lives-in-the-schema` (strict: the closed set on the schema) | `activeRunStatuses` written by hand; a variant decoded a row whose columns disagreed with its status | `ActiveRun.discriminants` (`repos/effect/packages/effect/src/Schema.ts:6524`); an unknown status and a filled always-none column both die on decode (probes) |
| `status-move-is-a-checked-transition` (the write takes the record as read) | `queued → completed` and a settled `from` compiled | `RunMove`; `RunEntityWhere.status` typed from the active statuses |
| `variation-by-a-closed-key-is-a-total-table` (strict) | — | every match is total; no catch-all (probe compiled) |
| `behaviour-lands-with-its-failing-test` | nothing went red if the retry's wrap dropped the limiter's order | E16 |
| `apps/CLAUDE.md` (a wire model named by an `identifier`) | `ApiMessage`'s members had none | `ApiUserMessage`, `ApiAssistantMessage` |
| `application/CLAUDE.md:93` (a where's key required by `Keyed`) | wheres built by `Omit & Pick` | nested `Keyed`, shown equal (`keyed.probe.ts.txt`) |

These form findings were also redrawn:
- `effect-module-for-the-shape`: `Match.valueTags` on `RunStartOutcome`, with two neighbours, and `Types.Simplify` on the three `Pick` aliases;
- `callback-is-a-lambda`: `(run) => Run.match(run, …)`;
- `parameters-readable-at-the-call`: the policies take `newestRun`, and `move(runs, {from, to})`;
- `rule-tested-once-at-its-lowest-unit` and `case-reads-whole`: E1–E4, E15, and rows that carry their fixture;
- `name-carries-its-role`: `UserRunLimiter`;
- `effect-function-form`: `RunWrite.move` as `Effect.fn`.

**Form clauses the owner's words bend** (for the commit message):

| Rule id | Row | Part |
|---|---|---|
| `verb-marks-the-kind-of-work` | the pure factories and acts are named for the business's verb (`queue`, `retry`, `start`, `complete`, `fail`, `ask`, `reply`, `decide`), not `build`. Cost: the verb alone no longer tells a pure function from a write; the group's name and the result type carry it. The clause "Domain act: its own verb (`ship`, `cancel`)" reads two ways here, since `flow-reads-in-run-order` already shows a pure `OrderMove.ship(order)` | parts 48, 49, 50, 56 |
| `business-rule-is-pure` ("never the model's class") | `RunFactory`, `RunPolicy.ensureRetryable` (returns `FailedRun`), the acts, and `buildTokensSize(message: Message)` take or return variant classes | part 11: "policies returning the narrowed variant (`ensureRetryable` a `FailedRun`) that the factory takes": "ok"; part 33 |
| `effect-module-for-the-shape` | `Run.match`, `ActiveRun.match`, `Message.match` and `ApiRun.match` in place of `Match.valueTags` for model unions | part 9, part 33 |
| `variation-by-a-closed-key-is-a-total-table` (form: the table's spelling) | matches whose arms read no field of their own variant are a table spelt as a match: inventory rows 1, 3, 18 and 20, and the constant arms of row 6 | part 33: "use matching patter as much as we can" |
| `invariant-lives-in-the-schema` (form: `Literals`, `.pick`, the typed list) | `RunStatus` and `MessageAuthor` dropped; the set is the union's tags; the subset is `ActiveRun.discriminants` | parts 9, 36 |
| `effect-function-form` (house form: a check is `Effect.fnUntraced`) | refusals as `Result` | Knowledge [D], part 22 |
| `not-found-is-a-value-below-its-reader` | `ChatRead` turns absence into not-found, with no record owner | parts 3, 7 |
| `name-carries-its-role` | `<Verb><Object>UseCase` inside one module; the controller's verbs; no `.service` | parts 22, 23, 25 |
| `one-unit-per-actor-and-aggregate` (form) | the controller forwards `askMessage` and `retryMessage` | part 24 |
| `files-sit-with-what-changes-with-them` | published units sit in `controllers/`, `use-cases/` and `infra/adapters/` | parts 22, 23 |

One form departure has no owner cover: `one-concept-one-form`, as `RunLimitPolicy.ensureBelow` stays an Effect beside the `Result` policies. It goes to Later; the owner decides.

**The new names against the two name rules:**
- **`name-and-body-say-one-thing`:**
  - Strict part: met. Each factory and act returns a value (a variant, a `Result`, an outcome) and writes nothing, and its group is pure, so no write or send hides behind the verb.
  - Form part: met. Each name says the arrow or the decision its body makes, and none needs "and".
  - The one name a reader could misread is `RunFactory.fail`, which could be taken for `Effect.fail`. Its result type, `FailedRun`, settles it.
- **`name-carries-its-role`:** yields nothing for the factories and acts. The rule leaves out "a group (a class that holds only statics …), whatever its functions do". `UserRunLimiter.ensureBelowLimits` meets the `Limiter` row (`ensureBelow<Quota>`).
- **`one-concept-one-form`:** each verb names one act at every level, so none is a pun:
  - `ask`: `MessageFactory.ask`, `AskMessageUseCase.ask`;
  - `reply`: `MessageFactory.reply`, `ChatAssistant.reply`, `ReplyToMessageUseCase.reply`;
  - `retry`: `RunFactory.retry`, `RetryMessageUseCase.retry`;
  - `start`: `RunFactory.start`, the reply's private step `start`, the outcome `Started` and the status `started` (see "Where one word now names two things");
  - `complete`: `RunFactory.complete`, `MessageReply.complete`, the reply's private step `complete`, and the status `completed`.

**Other new names said aloud as the story** (proposals, not made):
- `RetryMessageUseCase` → `RetryRunUseCase`. "The user retries the failed Run" is the glossary's sentence ("a failed Run is retried by a new Run"); "retries the message" is not. Cost: the event `MessageRetried` is a deployed queue name and stays, so the use case and its event would name two things. I would keep `RetryMessageUseCase`.
- `QueuedRunInput` → `RunToQueue`. "`RunFactory.queue` returns the Run to queue, which the insert makes" reads as a sentence; "returns the queued Run input" does not. Cost: none beyond the rename. I would make it if the owner agrees.
- `RunStartOutcome`'s `Started` → `Claimed`. Weighed under "The stories"; I would keep `Started`.
- Kept, as each reads as a sentence:
  - `RunWrite.move({ from, to })`, "move the Run from queued to started";
  - `RunWrite.failOnRefusal`, "the Run fails on the queue's refusal";
  - `ChatRead.getChat`, "read the user's chat";
  - `AskedMessage`, "the asked message, with its queued Run";
  - `RunStartOutcome`, "the start: started or abandoned";
  - `alwaysNone`, "a queued Run's failure is always none";
  - `baseRunFields`, the owner's "BaseRun".
  - Names under `infra/` stay technical.

**Searched on purpose and met as written:**
- **Unions:** `implied-value-is-stored`, `invariant-held-by-the-database` (above), `update-writes-only-what-it-changes` (above), `failed-record-keeps-its-text`, `repository-question-is-a-where` (the insert writes all ten columns), `write-names-its-rows`, `stored-record-declared-once` and `absence-spelled-by-its-kind` (above).
- **Matching:** `pure-code-returns-plain-values`, `name-and-body-say-one-thing` (above).
- **Grouping:**
  - `wrap-or-compose-by-who-needs-it`, `wrap-provides-the-same-tag`, `unit-closes-over-its-own-dependencies` (no closed construction of the ask or retry without limits);
  - `module-publishes-a-small-surface` (after the two fixes), `unit-keeps-one-purpose`;
  - `service-only-for-what-the-context-gives` (`RunWrite` and `ChatRead` are groups; the context gives them nothing);
  - `test-support-lives-with-its-users`, and the line on test folders mirroring the source;
  - `apps/CLAUDE.md`'s wire-model line (after the fix).
- **Flows:** `transport-stays-in-the-handler` (one call, no read), `flow-commits-whole-or-writes-nothing`, `started-work-always-ends`, `effect-write-to-its-follow-up-uninterruptible`, `deployed-name-renamed-by-migration` (above).
- **Data:** `kernel/CLAUDE.md`'s migration line ("until a deployed database holds data the migrations stay one `init`, regenerated"), followed by Decision 8's three steps.

**Rules that stop loading:** none.
- `make review-rules` over the deleted files against their replacements: `comm -23` is empty. The edges review rechecked four pairs and found none lost.
- The only rule added is `principles/deployed-names.md`, which already loaded on `apps/rest-api/chat/chat-api.model.ts`.

**What a reader of today's rules would "fix back"** (the implementer and reviewer briefs carry these as decided):
1. A store, a record owner or an aggregate writer over the repositories, or `RunWrite` turned into a `Context.Service` over `RunRepository` (declined: a store again).
2. A move table, `RunStatusInvalidError`, or `<Model>Store.update(…, <Model>Move…)` (`application/CLAUDE.md:51-54`).
3. `RunStatus` or `MessageAuthor` as `Literals` with `.pick`; `activeRunStatuses` moved out of the model into a state group.
4. An always-none column dropped from a variant, typed `null`, or put back on json or update; a variant's own column turned back into an `Option` of its value.
5. `build*` names restored on the factories and acts.
6. `<Union>.match` or `$match` in place of `Match.valueTags` on `RunStartOutcome`, whose two neighbours use `Match.valueTags`. The other direction cannot be written: `Match.valueTags` reads `_tag` alone and does not compile on a union keyed by `status`.
7. The `Result` policies turned back into `Effect.fnUntraced`; the acts typed over picks.
8. `*.entity.ts` and a `<Name>Statement` (`:88-92`); the `infra/data → domain/` import raised (`:15`).
9. `decodeOne` widened again, the two decode pairs merged, or the mappers encoding.
10. The controller's chat read before `askMessage` and `retryMessage` "deduplicated" against the use case's read.
11. `Layer.fresh` dropped from the controller-over-limits case.
12. The missing `.service` suffix, `UseCase` inside a module, the controller's forwarding and verbs, and published units in three folders.
13. New prose about the shape written into `architecture.md` or the glossary in L2: S and D change names and values in place (Decision 4), the account is L3's.
14. A second migration that renames the enum's values, or a shared status enum or column set for any future table (Decision 8, part 54).
15. The glossary's `_Avoid_` list put back to `completed`; `.claude/CLAUDE.md:64-65` edited in L2.
16. The spread of `baseRunFields` turned into `Model.Class`'s `extend`, or `alwaysNone` into `Schema.Null` (Decision 6).

**`lab.md` Later, line by line:**
- **Still true:**
  - the writers through the repositories (narrowed by `RunWrite` and `ChatRead`);
  - the controller fronting ask and retry, and its verbs;
  - the positional ids (no line);
  - one use case per intention (add `cross-module-flow-is-one-use-case`'s definition of the word);
  - the `.service` suffix;
  - folders and import order (add the mapper → `domain/` import);
  - `application/CLAUDE.md:60`; the roles at `:38-50`, `:81-82`;
  - the rule-group kinds (add `RunWrite`, `ChatRead`, `RunMove`, the factories and the acts' `decide`);
  - the move table (now an L3 detail);
  - the acts typed over classes (add `RunFactory`, `RunPolicy`, `buildTokensSize`);
  - the refusal as `Result`;
  - the published units (three folders now);
  - the `__e2e__/data/` phrase;
  - the glossary and the map (add glossary `:401`, `:444`, `:489`, and `architecture.md:233`'s class names);
  - a limit lost for new commands;
  - `usage` and `user` keep `services/`;
  - a user message without its Run (its decode now dies);
  - the README diagrams (their status words change in S; their shape waits);
  - the `queues/` glob; the lab's modes;
  - `.claude/CLAUDE.md:64-65`, a Run's statuses (L3, in place);
  - the generic table of asynchronous work (part 54): where it would live, the enum type's name `run_status`, `domain-lives-in-modules`.
- **Reworded:**
  - "The codec and the entities": rows are decoded in the mappers through the codec's new union statics, and encoded in the use cases, the controller and `RunWrite.move`; the entities are inlined (`application/CLAUDE.md:73-75`, `:88-92`).
- **Gone:**
  - "`null` as a model field type in three Run variants": no model field is typed `null`; the columns a status never fills are always-none `Option`s (part 46).
  - "A move is a plain function (`effect-function-form`)": the factories return values, which the rule does not bind, and `RunWrite.move` is `Effect.fn`.
  - The Intent's three sentences: rewritten in L0.5.
- **New:** the L3 rows of the strict table; the form bends; two refusal forms in one module; the lines under Later below.

#### Assumed

- `[N:ai] Assumed:` `RunWrite` (the moves and the refused send) and `ChatRead` (the not-found reads) are groups in `use-cases/` that take the repository as a parameter.
- `[N:ai] Assumed:` `ApiRun` is wrapped in `Schema.toTaggedUnion` in `rest-api`, so the e2e matches totally.
- `[N:ai] Assumed:` `ApiCompletedRun` is its own identifier, so an assistant message's run stays typed as completed in the client. The completed shape then appears twice in the OpenAPI document: inside `ApiRun`'s `anyOf` and as `ApiCompletedRun`.
- `[N:ai] Assumed:` The reply's cut is written under `{id, userId}` after `summarise`'s chat read.
- `[N:ai] Assumed:` `ReplyChatWhere` becomes `ReplyMessageWhere`, picked from `ActiveRun`.
- `[N:ai] Assumed:` S owns the table, the regenerated `init`, every status literal, and the status words of the docs for people and the README's images; the groups only read them. Why: every group compiles against the enum, and a doc's status word left stale is a false value. `.claude/CLAUDE.md:64-65` waits for L3 (part 8).

#### Visible check

- `bun --bun vitest run --project unit application/core/chat/__tests__/domain` (can ask or busy, can retry or not, each decision's ids, the start's two ends, the factories)
- `bun --bun vitest run --project unit application/core/chat/__tests__/infra/data` (a decode case per status and per author; a row whose columns disagree with its status dies)
- `bun --bun vitest run --project unit application/core/chat/__tests__/use-cases` (the ask and its one refusal, the retry and its wrap order, the start's two ends with today's failure text, the reply written, a rival settles the Run, each move's row)
- `bun --bun vitest run --project unit application/core/chat/__tests__/controllers` (another user's chat; not found before any limit)
- `make migration-check` (passes on the regenerated `init`), and `ls kernel/data/migrations` lists one `<timestamp>_init`
- `make api-snapshot && make api-client-check`
- `make test-e2e`, including `chat.e2e.ts:91` (two concurrent asks of one chat), `:276` (two concurrent retries of one failed chat) and the kernel's `run.entity.e2e.ts` under the new values
- These print nothing:
  - `git ls-files 'application/core/chat/services/**' 'application/core/chat/**/*.entity.ts' 'application/core/chat/**/*.service.ts'`
  - `git grep -n "ChatState\|RunState\|ChatAggregator\|ChatMessager\|ChatMapper\|RunStatus\b" -- application apps`
  - `git grep -nE "build(Queued|Retried|Generating|Done|Failed|User|Assistant)\b" -- application`
  - `git grep -nE "GeneratingRun|DoneRun|generatingRun|doneRun|'generating'|'done'|\"generating\"|\"done\"" -- application apps kernel runtime`
  - `git grep -nw -E "generating|done" -- application/core/chat ':!application/core/chat/infra/adapters/chat-assistant.llm.ts'` (that file's one "done" is English, in a prompt)
  - `git grep -nw "generating" -- docs/knowledge README.md .misc/readme .env.example ':!docs/knowledge/glossary.md'`
- `git grep -nw "generating" -- docs/knowledge/glossary.md` prints one line, the `_Avoid_` list S adds the word to.

#### Gates that could trip

- **migration-check:** fails until S deletes the old `init` and regenerates it (probe: `"status":"ok"` before, `no_changes` after). It counts uncommitted folders locally and only committed ones in CI (`database.md:386-389`), so S commits the new folder.
- **lint:** key order and import order, since the probe's lines are not lint-formatted. `baseRunFields` spreads `runFields` before its three keys to keep the wire's key order; the lint's `sort-keys` was not run on it.
- **typecheck:** the Effect language service (`globalDate`, `schemaSyncInEffect`), and the test files not drafted in the probe.
- **api-client-check:** S regenerates the client.
- **doc-lint and link-check:** the five `architecture.md` lines and the status words in the docs.
- **e2e:** a `.fails` case that passes by accident; a raw-SQL status literal left unrenamed (`chat.e2e.ts:202`, `:326`), which no type check sees.
- **The main tree's next `make app-start`** refuses until the main session's one reset (Decision 8). No gate covers it.

#### Later

- **L3, a rule for every module's unions** (part 46: "for others domains do same"): a variant spreads the record's base fields and narrows a column to its value, or to an always-none `Option` where its status never fills it. That column is off every update and json variant.
- **L3, names in the business's voice** (parts 48, 49): a domain factory or act is named by the business's verb for the arrow it draws or the decision it makes (`queue`, `start`, `complete`, `fail`, `retry`, `decide`). This edits `verb-marks-the-kind-of-work`'s "Domain act" clause, which today reads two ways.
- **`RunWrite` stays two statics over the repository, not a service.** It bends `.claude/CLAUDE.md`'s "a service is a `Context.Service` with its `Layer`" and `one-owner-per-record`: a service wrapping the repository's writes would be a store again, which the owner removed. Ends in L3.
- **The two where shapes:** `AskMessageWhere {chatId, userId}` and `RetryMessageWhere {id, userId}` name one chat two ways. Kept, as no single form falls out for free. Ends in L3 (`one-concept-one-form`, `argument-shapes-derive-from-the-model`).
- **A test that rebuilds a unit `layerChatTest` already builds gets the memoized one.** `effect-app-layer-fresh-in-a-test` names only an application's whole layer, so the lesson (`Layer.fresh` for that unit) is due in its Applicability. Ends in L3.
- **The account of the new shape** (why a union, a factory per arrow, a move typed by its two ends) is not in `architecture.md` or the glossary until L3 writes it (Decision 4); the names of removed units are corrected in L2's round D.
- **The rows marked L3 in `Rules met by the shape`**, including `invariant-held-by-the-database`'s clause once the model checks the relation.
- **Two refusal forms in one module** (`RunLimitPolicy.ensureBelow` stays an Effect). The owner decides.
- **`activeRunStatuses` exists twice**, in the domain (`ActiveRun.discriminants`) and in the kernel. A test holds them equal, and `RunEntityWhere` reads the kernel's.
- **The three name proposals** (`RetryRunUseCase`, `RunToQueue`, `Claimed`). The owner decides.
- **`RunMove` does not tie `to` to `from`**: `RunWrite.move(runs, { from: queuedA, to: RunFactory.fail(queuedB, cause) })` compiles, writes B's failure under A's id and returns B (the Design review, speculative: every caller today takes its `to` from its `from` through a factory). A move made whole by its factory, as `RunStart.decide` returns `{from, to}`, would close it. Open.
- **`.claude/CLAUDE.md:64-65` names `generating` and `done` to every agent for the length of L2**, so each brief of L2 states the four statuses; the line changes in L3.
- **`RunWrite.move` returns `RunMove['to']`, the union of three variants, whatever arrow it is given** (`use-cases/run-write.ts:13-16`), so the reply's start keeps the Run it built and not the one written, whose `updatedAt` differs (the Design review of the skeleton, speculative: `reply` returns nothing today). A signature generic over the move would return the written variant. Open.
- **The builder's case "of a context whose split drops none…"** (`__tests__/use-cases/reply-to-message/chat-context-builder.test.ts:164`) restates what `splitToSummarise`'s new case holds at the domain (`rule-tested-once-at-its-lowest-unit`, form). The Shape keeps the builder's five cases; G3, which rewrites them, keeps there only what the builder adds.
- **E14's row of no member pins the member Effect 4.2.1 reports** (`["value", "status"]`, `Order`'s refusal), so a bump of `effect` may move the path.
- **`make test-e2e`'s setup failed once** under the skeleton's first `make check`: `XX000 tuple concurrently updated`, then "No test files found". It did not recur in the next three runs (two of the implementer's, one of the main session's). Not looked into.
- **A bump of `effect` re-runs the decode, keys and wire probes**, as the Run rests on a module marked unstable with no example of this use in the library. Open.
- **A decode drops a key the model does not declare**, so a column added to `runs` and not to `baseRunFields` would decode with no error (a researcher's probe). Whether E9 should refuse it (`onExcessProperty: 'error'`) is open.

#### Unverified

Unverified:
- `make check`, `bun lint` over the tree and `make test-e2e` were not run on the probe or anywhere else.
  - `bun lint` ran only on the one placeholder probe file, before the renames; `sort-keys` on `baseRunFields` was not run.
  - `doc-lint` and `link-check` were not run on any doc edit, and no doc edit was drafted.
- Of the new tests, only the test support and three probe files compiled and ran (5 passed): `ask-message.use-case.test.ts` (2 cases), `user-chat-controller.test.ts` (E13) and `reply-to-message.use-case.test.ts` (E7 and E5's use-case half). E9's new rows, E12, E15, E16 and the other new or moved test files were not drafted. The decode, key and status facts come from `bun` probes, not tests.
- The apps tests (`chat.handler.test.ts`, the queue handler tests, `chat.e2e.ts`) do not compile in the probe, as S rewrites them.
- The module's repository e2e files (`application/core/chat/__e2e__/infra/data/*.e2e.ts`) are not in the probe copy. That tsc refuses their stale status literals is reasoned from their typed wheres, not run.
- The kernel e2e compiled after the rename (`tsc -b kernel`: 0 errors) but was not run against a database. Neither was the regenerated `init` applied anywhere: no database was touched.
- That `chat.e2e.ts:202`'s old `CHECK (status <> 'done')` would fail loudly on the new enum is reasoned, not run.
- `make reset && make app-start` in the main tree was not run (the main session's, after S). That the old folder's name triggers `RewrittenMigrationHistoryError` is read from Alchemy's doc comment at `AlchemyFormat.ts:336-345`, not seen in a run.
- That a worktree made by `make worktree` holds no database is read from `worktree.service.ts:122-211`, not run. It holds only for a worktree name whose stage no earlier tree left behind.
- `.misc/readme/build.py` was run only in a scratch copy, after a regex rename that missed one line (`:248`, "then to done"). S edits it by hand.
- The races `chat.e2e.ts:91` and `:276` were not run with the controller's extra chat read and the chat loaded inside the transaction.
- The repository e2e was not run on the nested `Keyed` wheres or on the base Run's decode of real rows.
- That every `chat.e2e.ts` case fails while the bodies die is reasoned, not run.
- Test lines added are an estimate. Production lines are measured on unformatted probe code.
- The `context` row's home in today's `chat-replier.use-case.test.ts:376` was cited by its title, not read whole.
- Three readings are mine, not shown by a run:
  - that parts 3, 7, 12 and 22 suffice as the owner's explicit instruction for `one-owner-per-record` and `module-flow-in-its-own-service` (Knowledge records them as decided);
  - that part 9 covers `ActiveRun`;
  - that `update-writes-only-what-it-changes` asks the always-none column off `update`.

#### Redraw for parts 63 to 77: the repositories speak in models, the context is read once

Redrawn from the code at `45d97cfd62` (L2.23) and proved in a probe: `shape-L2-redraw/tree/` under the scratchpad, its own scratch git. Branch `redraw2` (`a39543be`) sits on `base45` (`ad16667b`), whose tracked files match `45d97cfd62` outside `repos/` (`git ls-tree -r` of both, compared: only 268 lines under `repos/` differ, ignored by the probe's git). Only what the redraw changes is here; every other row of L2's Shape stands. Each row says which row of `lab.md` it replaces (`lab.md:<line>` at `42e580be50`, the lines L2.22 and L2.23 left in place). Marks: **built** (in the code at `45d97cfd62`, not redrawn), **changed (parts 63–77)**, **to build**.

**Built, not redrawn:** `infra/settings/` (L2.19), `use-cases/reply-to-message/` unwrapped (L2.20), `domain/chat-context/` (L2.17), the L2.16 fixes, part 63, `services/user-run-limiter.ts` (L2.23).

##### Already there

- **`getOne` that answers the model or the record's not-found:** `application/generic/user/services/facade/user-store.service.ts:35` (`UserStore.getOne`), `application/supporting/usage/services/llm-price/llm-price-store.service.ts:50`. Both are record owners over a `selectOne`. The redraw gives the same shape to the repository itself, because the chat module has no record owner (part 3).
- **`<Name>Statement` with `setColumns`:** `application/supporting/usage/data/llm-price.entity.ts:13` (`LlmPriceStatement`), the form that `application/CLAUDE.md:88-92` names.
- **A class with I/O in the chat module's `services/`:** `application/core/chat/services/user-run-limiter.ts` (L2.23), its key `.../chat/services/UserRunLimiter`, its `layerNoDeps` and `layer`. The two context services and `RunSend` follow it.
- **The where encoder:** `Where.encode` (`kernel/data/data-where.ts`): an `Option` none becomes `{ isNull: true }`, a list becomes `{ in }`, a `WhereRange { from, to }` becomes `{ gte, lte }`. `DbFilter.encode(table, filter: TableFilter<TTable>)` (`packages/db/db-filter.ts:27-29`) and `DbQuery.orDie` come from `packages/db`.
- **`Struct.pick` keeps only the keys its input has.** It iterates `self`'s own keys (`repos/effect/packages/effect/src/Struct.ts:231-235`), so a move to `started` sets no `failure` key at all, not `failure: undefined`.
- **`SchemaRowCodec.makeUpdate` keeps every key it is handed** and adds a renewed `updatedAt` (`packages/schema/schema-row-codec.ts:126-138`). Handed an `id`, it puts the id into the SET (design B's flaw). The statements below pick `setColumns` from its row, so the id never reaches the SET.

##### Decisions

In the lab skill's order: the rules the step departs from or changes, the first-of-its-kind rows, then the `Assumed:` lines by their tag.

**Departures that END:**

| Rule (tier) | Was (`lab.md` row) | Now |
|---|---|---|
| `storage-crossed-in-one-place` (strict: "no code above the crossing encodes a row, decodes one or writes a storage operator") | `:1142`, `:920-931`: encoding spread over 4 use cases, the controller and `RunWrite.move` | `SchemaRowCodec`, `Where.encode`, `DbFilter` and `$inferInsert` appear only in `infra/data/*.repository.ts` (probe: `grep -rlE 'SchemaRowCodec\|Where\.encode\|DbFilter\|\$inferInsert' application/core/chat \| grep -v __` lists those three files alone, run by the Rules review on draft 1; the redraw adds no such call outside them). What remains is two decode pairs in the codec (`decodeOne`, `decodeUnknownOne`), the part 9/10 departure |
| `one-owner-per-record` (strict: one unit codes each record) | `:1138`, first half | each record is coded by its repository alone. The second half (no record owner, no aggregate writer) stays, under parts 3, 12, 22 |
| `not-found-is-a-value-below-its-reader` (form) | `:1200`: `ChatRead` turned absence into not-found with no record owner | the repository's `getOne` turns it into one failure that carries the record key alone, as the clause asks of a record owner |
| `dependencies-point-one-way` | `:1144`: the mappers import `domain/` | the mappers go; the repositories import `domain/` (part 69 A). The L3 fact line `application/CLAUDE.md:15-22` still has to be rewritten |
| `one-source-per-fact` | `:1173`: `ChatRead.getChat` and `getMessage`; the context's read written twice at `45d97cfd62` (`use-cases/chat-context-builder.ts:69-77` and `:79-84`, each reading the chat, then its messages) | `getOne` of each repository; the context's read once, in `ChatContextReader.read`; `ReplyMessageWhere` and `TitleChatWhere` are aliases of `ActiveRunWhere` and `MessageKeyWhere`, not second declarations (Design review D4) |

**Departures that BEGIN** (the commit names each line):

| Rule (tier), clause | Row | Covered by | Cost | L3 end |
|---|---|---|---|---|
| `repository-question-is-a-where` (strict): "the whole row on insert" | the inserts take the factory's input (`QueuedRunInput`, `UserMessageInput`, `AssistantMessageInput`, `Pick<Chat,'userId'>`) and mint the id and times | the owner, parts 72, 73 ([D]: "an insert takes the factory's input") | the always-none columns (`assistantMessageId`, `failure`, `usage` on a queued Run) are seen only in the repository e2e (E20) | rule edit: an insert may take a variant's input |
| same rule (form): "one method per kind of statement" | `getOne` + `getActive` (two select-one methods); `move` beside `update` | `getOne`: part 67. `getActive`, `move`: no owner part; design A as the main session's brief settled it | 2 methods past the list | detail: a select-one per answer type; a guarded move is an update |
| `write-names-its-rows` (form): "it returns nothing" | `RunRepository.update` answers the Run as stored (`L2.41`, part 115; `move` went in `L2.38`); chat `update` answers `Pick<Chat,'updatedAt'>`; an insert answers the made model | inserts: parts 72, 73. `move`, `update`: **no owner part; `[Q:ai]` 1** | the three neighbour repository updates at `42e580be50` return `void` (Rules review R2) | rule edit: a write answers what it wrote |
| `name-carries-its-role` (form), the Repository row: verbs `selectOne`, `selectMany`, `insert`, `update`, `delete`, `count`, `sum` | `getOne` on all three repositories; `getActive` and `move` on `RunRepository` | `getOne`: part 67. `getActive`, `move`: none | a reader of the role table expects a DAO's verbs; `get…` is the Store's verb and `move` an act's | edit of the Repository row's verbs (`getOne`, a select-one by its answer, a guarded move), or the Store role for these repositories |
| `one-owner-per-record`, its definition: "a repository … typed from the table and never the domain model" | every repository signature is in model types | part 64 | none in a run | rule edit |
| `unit-test-doubles-only-its-boundaries` | ids and times are minted inside the repository, so a use case's test sees the recorder's canned model | parts 72, 73 | the always-none nulls, the minted ids and times, and the columns an update writes are proved in repository e2e and statement tests, not in a use case's test | none |

The earlier `insert<Variant>` departure is gone: the message repository has one `insert` (first of its kind, below).

**First of its kind** (searched):
- **A function's overload declarations** (`overloads-are-call-signatures`: "the call signatures of one object type, or a function's overload declarations"): `MessageRepository.insert` (`infra/data/message.repository.ts:80-86` in the probe) and the recorder's `insert`. Searched: `git grep -nE "^\s*(export )?function \w+\(.*\): .*[^{]$" 45d97cfd62 -- application kernel packages apps` prints nothing; `git grep -nE "^\s+\(\w+: [A-Za-z<>]+\): Effect" 45d97cfd62 -- application kernel packages` prints nothing.
- **A unit test of a `<Name>Statement`:** `git ls-files | grep -i statement | grep -v '^repos/'` printed nothing (Rules review).
- **An insert that answers its row as a model:** `git grep -n "readonly insert" 42e580be50 -- 'application/**/*.repository.ts'` shows only `Effect<void>` (Rules review).
- **Data model:** no table or column changes. `UserMessageInput` and `AssistantMessageInput` gain `author` (below).

**`[Q:ai]` 1. Each write answers what it wrote, so no answer of the api changes?** (pull: `write-names-its-rows`' form clause against the Intent's "Preserve existing policies and behavior")
- **The gap:** the clause says a write "returns nothing", and the three neighbour updates follow it (`git grep -n 'readonly update' 42e580be50 -- 'application/**/*.repository.ts'`: chat, run and llm-price, each `Effect<void>`). No owner part names what `move` or the chat's `update` answer.
- **What depends on it:** `RunSend.failOnRefusal` answers the failed Run in the `202` body of an ask or a retry whose send SQS refused; at `45d97cfd62` that Run carries the renewed `updatedAt` (`use-cases/run-write.ts:38`, `new FailedRun({ ...failed, ...set })`). `renameChat` serves the chat with the time it wrote.
- **Options:**
  - (a) **answers what it wrote** (picked): `move` answers `M['to']` with `updatedAt` renewed, the chat's `update` `Pick<Chat,'updatedAt'>`. No extra read; departs from the form clause.
  - (b) answers nothing; the caller re-reads by `getOne` after the write: one more read per rename and per refused send, and the refused send's re-read sits outside the ask's transaction.
  - (c) answers nothing, no re-read: the `202` body after a refused send shows the queue time as `updatedAt`, and `renameChat` serves the read's stale time. A wire change against the Intent.
- **Built:** (a), in the probe; `RunStatement.move` returns the written variant beside its set (E15, 4 rows).

**`[Q:ai]` 2. A chat deleted while the assistant replies: the summary is now asked and billed.**
- **Today (`45d97cfd62`, shown by a unit case run on `base45`, `evidence/base45-reply-deleted-chat.test.ts`):** the reply is billed (`reply`); `ChatContextBuilder.summarise` reads the chat again and fails `ChatNotFoundError` before the summary, so **no summary is asked or billed**; `onError` tries `started → failed`, which finds no row (the Run is deleted with its chat, `kernel/data/chat/run.table.ts:75`, `onDelete('cascade')`) and dies; the exit holds `Die(ChatNotFoundError)` and `Die(<the move's miss>)` (printed: `[ 'Die(ChatNotFoundError)', 'Die(the Run went with its chat)' ]`, billed `[ 'reply' ]`, summaries `0`).
- **Redraw (case "whose chat is deleted after the reply and before its summary…", reply test, passing):** the reader's value is passed in, so the summary **is asked and billed** (`[reply, summary]`); the transaction's first write, the chat's `update` of the cut, finds no row and dies; `onError`'s move dies the same way; the exit holds both defects, no message is stored.
- **Same in both:** no Run remains (deleted with the chat, so neither ends `failed`); the handler is handed a defect, `MessageQueue` logs `queue message failed` and reports the record in `batchItemFailures` (`packages/aws/queue/message-queue.ts:139-160`), SQS delivers it again, and that delivery's `getActive` fails `RunNotFoundError`, logged `reply skipped` and acknowledged (`apps/queues/chat/reply-to-message.handler.ts:22-26`).
- **Options:** (a) accept it (picked): one summary call billed to a user who deleted the chat during the reply, a window as long as the reply; the owner's parts 73, 74 put the read once. (b) the summariser checks the chat again before asking: a read in a class the owner gave none (part 74), the base's behaviour back.

**`[N:ai] Assumed:` (open) `RunStatement` and `ChatStatement` are statics in the repository files.** This reverses item 8 of the Shape's "fix back" list (`lab.md:1258`), which declined `<Name>Statement`.
- **Gain:** the columns a move and an update write, and the move's guard, stay proven by unit tests (`__tests__/infra/data/run.repository.test.ts`, 4 rows; `chat.repository.test.ts`, 2 rows), not by the repository e2e alone.
- **Options:** (a) the statics, following `llm-price.entity.ts:13` (picked); (b) private functions of the repository, that proof in the repository e2e only.
- No `*.entity.ts` comes back: each statement lives in its repository's file.

**`[N:ai] Assumed:` (open) `move` is generic, `<M extends RunMove>(move: M) => Effect<M['to']>`, with no cast.**
- **Seen:** it compiles (`"$(bunx effect-tsgo get-exe-path)" -b` exit 0). tsgo accepts the match's `RunMove['to']` value where `M['to']` is due (`run.repository.ts:81`, `const written: M['to'] = moved`), so a branch that built the wrong variant would compile too; E15's 4 rows pin each arrow's answer.
- **Gain:** the reply's `Started` branch answers `runs.move({ from, to })` itself as a `StartedRun`, its `updatedAt` renewed.
- **Other option:** answer `RunMove['to']`. Callers lose the variant: the reply's start must answer its own `to` (`Effect.as(to)`, the read time), and `RunSend` is unchanged (it answers `Run`).

**`[N:ai] Assumed:` (open) one `insert` on `MessageRepository`, by overload declarations.**
- **Tried first, refused:** the property typed by two call signatures and implemented by one `Effect.fn` over the union fails with TS2322 at `message.repository.ts(65,3)`: "The types returned by 'insert(...)' are incompatible … Type '"assistant"' is not assignable to type '"user"'" (`evidence/insert-one-fn-error.txt`).
- **Built:** `function insert` with two overload declarations and an implementation over the union whose return is annotated as the union (without it, TS2394 "This overload signature is not compatible with its implementation signature"); it forwards to `Effect.fn('MessageRepository.insert')`, which picks `makeInsert(UserMessage)` or `(AssistantMessage)` by `message.author`. No cast, no assertion. As with `move`, tsgo checks the declarations against the implementation only loosely, so a wrong branch would compile; the message e2e's insert cases hold it.
- **Needs:** `UserMessageInput` and `AssistantMessageInput` carry `author` (`MessageFactory.ask` sets `'user'`, `reply` `'assistant'`): without it the two inputs are one structure (`chatId`, `text`, `userId`) and the first overload takes both.
- **Other option:** `insertUserMessage` and `insertAssistantMessage`, departing from "one method per kind of statement" and from the Repository row (`insert<Variant>` is no child table).

**`[N:ai] Assumed:` (open) `failOnRefusal` is `RunSend.failOnRefusal` in `services/run-send.ts`.**
- **Why services/:** ask and retry both call it and it writes through `runs.move` (parts 75, 77).
- **Name:** the group now holds one function, piped on the send of a queued Run's event, so it is named for that send: `send(event).pipe(RunSend.failOnRefusal(runs, queued))`. `RunWrite` no longer fits (its own write, `move`, left for the repository). A plain exported function would depart from the static groups beside it (`RunFactory`, `ChatContextBuilder`).
- **Other options:** `services/run-write.ts` keeping `RunWrite`; inlining it in both use cases (the refusal written twice, `one-source-per-fact`).

**`[N:ai] Assumed:` (decided, the owner's parts 73, 74, 77) the context's classes:** `ChatContextReader.read(where)` reads the chat, then its messages from the context's head, once, and answers `StoredChatContext` `{ context, messages }`, building nothing; `ChatContextSummariser.summarise(userId, current)` splits it by `ChatContextBuilder`, asks the summary, bills it, and answers the new `ChatContext` or none, holding no repository. `ChatContextBuilder.build` is called by whoever sends to the language model: the reply before `assistant.reply`, the summariser before `assistant.summarise`. `CutChatContextUseCase` is not built.

**Decided by the reviews (3):** `getActive` beside `getOne` (each decodes its own union and fails by its own key); the message read by `chatId` alone goes (no caller since L2.16, `minimal-inside-each-unit`); the summariser takes what the reader read (`one-source-per-fact`).

**Correction to the brief (draft 1, stands).** "`selectOne` stays only where a caller takes absence as an answer" leaves none. The reply's active-Run read turns absence into `RunNotFoundError({ where: { userMessageId } })` (`use-cases/reply-to-message.use-case.ts:81` at `42e580be50`). So `selectOne` goes from all three repositories.

**Rest:** read for this pass: `repositories.md`, `names.md`, `typescript.md` (`overloads-are-call-signatures`), `simplicity.md`, `always.md`; the Rules review of draft 1 read the other files of the 39 that `make review-rules` lists over the redraw's files and found no row of theirs changed. This pass's new files (`services/chat-context-reader.ts`, `chat-context-summariser.ts`, `run-send.ts`) load the same 39 (`make review-rules PATHS=…` over them and the changed files, run in the repository).

##### Units

**G2 `infra/data/`, redrawn.** It replaces `lab.md:833-837` (the three repositories' rows and the mappers' row). The codec's row at `:837` stands.

| Unit (file) | Signature as compiled | Neighbour |
|---|---|---|
| `RunWhere`, `RunKeyWhere`, `ActiveRunWhere` (`infra/data/run.repository.ts`) | `Simplify<Pick<Run,'userId'> & { readonly status?: WhereValue<Run['status']> }>`; `Simplify<Pick<Run,'chatId'\|'id'\|'userId'>>`; `Simplify<Pick<ActiveRun,'chatId'\|'userId'\|'userMessageId'>>` | `user-store.service.ts` `UserWhere` |
| `RunStatement` (same file, `:35`) | `static setColumns = ['status','failure','assistantMessageId','usage','updatedAt'] as const satisfies ReadonlyArray<keyof typeof runs.$inferInsert>`; `static move: <M extends RunMove>({from,to}: M) => Effect<{ moved: M['to']; set; where }>`: a total `MovedRun.match(to, …)` over `toTaggedUnion('status')(Union([StartedRun, CompletedRun, FailedRun]))`, each branch `makeUpdate(<Variant>)(Struct.pick(to, <own keys>+'id'))` and `moved: new <Variant>({ ...to, updatedAt })`; `set: Struct.pick(row, setColumns)` (no `id`), `where: Where.encode({ id: from.id, status: from.status })` | `llm-price.entity.ts:13` |
| `RunRepository` | `insert(run: QueuedRunInput): Effect<QueuedRun>`; `move<M extends RunMove>(move: M): Effect<M['to']>` (the Run as written; dies on a guard that touches no row); `getOne(where: RunKeyWhere): Effect<Run, RunNotFoundError>` (`{ where: { id } }`); `getActive(where: ActiveRunWhere): Effect<ActiveRun, RunNotFoundError>` (`{ where: { userMessageId } }`, statuses from `ActiveRun.discriminants`; doc: "a Run settled or missing fails `RunNotFoundError`", D2/R5); `count(where: RunWhere): Effect<number>`; private `selectFirst(filter: TableFilter<typeof runs>)`, its callers passing `Where.encode(where)` (D1: a where with a wrong column or value no longer compiles, TS2345 in the Design review's probe) | `user-store.service.ts:35` |
| `ChatWhere`, `ChatKeyWhere`, `ChatSet` (`infra/data/chat.repository.ts`) | `Simplify<Pick<Chat,'userId'>>`; `Simplify<Partial<Pick<Chat,'title'>> & Pick<Chat,'id'\|'userId'>>`; `RequireAtLeastOne<Pick<Chat,'context'\|'title'>>` (type-fest) | as above |
| `ChatStatement` (`:23`) | `static setColumns = ['title','context','updatedAt']`; `static update: (set: ChatSet, where: Pick<Chat,'id'>) => Effect<{ set: Partial<Pick<typeof chats.$inferInsert, …>>; updatedAt: Chat['updatedAt'] }>` (annotated: tsgo TS2883 refused the inferred type, which names type-fest's internal `_RequireAtLeastOneOfOne`) | `llm-price.entity.ts:13` |
| `ChatRepository` | `insert(chat: Pick<Chat,'userId'>): Effect<Chat>`; `update(set: ChatSet, where: ChatKeyWhere): Effect<Pick<Chat,'updatedAt'>>` (`[Q:ai]` 1); `getOne(where: ChatKeyWhere): Effect<Chat, ChatNotFoundError>` (with its newest Run); `selectMany(where: ChatWhere): Effect<ReadonlyArray<Chat>>`; `delete(where: ChatKeyWhere): Effect<void>` | as above |
| `MessageWhere`, `MessageKeyWhere` (`infra/data/message.repository.ts`) | `Simplify<Pick<Message,'chatId'\|'userId'> & { readonly id?: WhereRange<Message['id']> }>`; `Simplify<Pick<Message,'chatId'\|'id'\|'userId'>>` | as above |
| `MessageRepository` | `insert: { (message: UserMessageInput): Effect<Omit<UserMessage,'run'>>; (message: AssistantMessageInput): Effect<Omit<AssistantMessage,'run'>> }`, implemented by overload declarations (`:80-86`); `getOne(where: MessageKeyWhere): Effect<Message, MessageNotFoundError>`; `selectMany(where: MessageWhere): Effect<ReadonlyArray<Message>>`; private `toRow` and `read` stay | `user.repository.ts:17-18` (one method per statement); overload declarations first of their kind |

All entity and row-typed types go: `ChatEntity`, `MessageEntity`, `*EntityWhere`, `*EntitySelectWhere`, `*EntitySet`, `ChatChange`.

**Domain.** This replaces the tokenizer's row at `lab.md:756` and E2's signature.
- `ChatContextBuilder` (`domain/chat-context/chat-context-builder.ts`, renamed whole from `chat-context-tokenizer.ts`): `build(context, messages)` (was `buildWithContext`). The other statics keep their names: `keepShare`, `summaryLead`, `buildUsageTokensSize`, `buildTokensSize`, `splitToCompact`, `splitToSummarise`.
- `UserMessageInput = Simplify<Pick<UserMessage,'author'|'chatId'|'text'|'userId'>>`, `AssistantMessageInput` the same over `AssistantMessage` (`domain/message/message-factory.ts`); `MessageFactory.ask` answers `author: 'user'`, `reply` `author: 'assistant'`.
- `MessageAsk.decide(chat: Pick<Chat,'id'|'run'|'userId'>, text: string): Result<UserMessageInput, RunActiveError>` (`domain/message/message-ask.ts`). It was `(chat: Pick<Chat,'run'>, message) → Result<QueuedRunInput, …>`.
- Arrow-table rows that change: `ask` is now `decide → UserMessageInput → messages.insert → RunFactory.queue(message) → runs.insert`.

**G3 `services/`, `use-cases/`, `controllers/`.** This replaces `lab.md:888, 889, 892, 894, 895`. `services/` imports `domain/` and `infra/` (and a type of its own folder), never `use-cases/` or `controllers/` (`git grep -n "#chat/use-cases\|#chat/controllers" -- application/core/chat/services application/core/chat/infra application/core/chat/domain` prints nothing in the probe).

| Unit (file) | Change | Neighbour |
|---|---|---|
| `ChatContextReader` (`services/chat-context-reader.ts`, new) | `read(where: ContextChatWhere): Effect<StoredChatContext, ChatNotFoundError>`; `ContextChatWhere = Simplify<Pick<Chat,'userId'> & Pick<Message,'chatId'>>` (the base's name); `interface StoredChatContext { context: Option<ChatContext>; messages: ReadonlyArray<Message> }`; key `'@app-template/application/core/chat/services/ChatContextReader'`; `layerNoDeps`, `layer` (chat and message repositories) | `services/user-run-limiter.ts` |
| `ChatContextSummariser` (`services/chat-context-summariser.ts`, new) | `summarise(userId: Chat['userId'], current: StoredChatContext): Effect<Option<ChatContext>, ChatAssistantError>`; key `…/services/ChatContextSummariser`; `layerNoDeps`, `layer` (the meter) | `services/user-run-limiter.ts` |
| `RunSend` (`services/run-send.ts`, from `use-cases/run-write.ts`) | only `failOnRefusal(runs, queued) => <E>(sent: Effect<void,E>) => Effect<Run>`, answering `runs.move(…)`, the failed Run as written; `RunWrite.move` leaves for `RunRepository.move` | itself |
| `ChatRead` (`use-cases/chat-read.ts`) | **deleted**, with its test | — |
| `ChatContextBuilder` (`use-cases/chat-context-builder.ts`) | **deleted**, with its test; its cases' homes below | — |
| `ReplyToMessageUseCase` | `ReplyMessageWhere = ActiveRunWhere`; `start` answers `runs.move({ from, to })`; `answer` reads `contexts.read(Struct.pick(started, ['chatId','userId']))` once, sends `ChatContextBuilder.build(current.context, current.messages)`, and past the limit `summariser.summarise(started.userId, current)`; `complete` writes `messages.insert(MessageFactory.reply(…))`; the `ChatNotFoundError` → die stays (the reader can fail it); layer provides `ChatContextReader.layer`, `ChatContextSummariser.layer` | itself |
| `TitleChatUseCase` | `TitleChatWhere = MessageKeyWhere`; `getOne` and the chat's `update` | itself |
| `AskMessageUseCase`, `RetryMessageUseCase` | `getOne`, the new inserts, `RunSend.failOnRefusal` | themselves |
| `UserRunLimiter` (`services/user-run-limiter.ts`, built) | `runs.count` with a `RunWhere` | itself |
| `UserChatController` | `getOne` for every read; `renameChat` builds `new Chat({ ...chat, ...renamed, updatedAt })` | itself |

**Files.**
- **Deleted:** `infra/data/{run,chat,message}-row.mapper.ts`, `use-cases/chat-read.ts`, `use-cases/chat-context-builder.ts`, `use-cases/run-write.ts`, and their tests.
- **Renamed:** `domain/chat-context/chat-context-tokenizer.ts` → `chat-context-builder.ts`, and its test.
- **New:** `services/chat-context-reader.ts`, `services/chat-context-summariser.ts`, `services/run-send.ts`; `__tests__/services/{chat-context-reader,chat-context-summariser,run-send}.test.ts`; `__tests__/infra/data/run.repository.test.ts`, `chat.repository.test.ts`.
- **Test support** (`__tests__/testing/`):
  - `chat-repository.test-fake.ts`: `recordChatWrites(reads, { inserted })` (update answers `{ updatedAt: epoch }`), `recordChatReads(found)` on `getOne`, `recordMessageWrites(reads, { assistant, before, user })` whose `insert` is two overload declarations answering by `author` after running `before`, `recordRunWrites(reads, { inserted })` whose generic `move` answers its `to` as handed.
  - `chat.test-fixture.ts`: `+firstMessageStored`, `sureMessage`, `sureMessageStored`.
  - `chat.test-util.ts`: `runMoves(moves)`.
  - `chat.test-layer.ts`: provides `ChatContextReader.layerNoDeps` and `ChatContextSummariser.layerNoDeps`.

##### The stories as code (probe)

```ts
// ask (use-cases/ask-message.use-case.ts), inside transaction.run
const chat = yield* chats.getOne({ id: where.chatId, userId: where.userId })
const input = yield* Effect.fromResult(MessageAsk.decide(chat, text))   // refusal before any write
const message = yield* messages.insert(input)                           // a user message, by author
const run = yield* runs.insert(RunFactory.queue(message))
// after commit: send(...).pipe(RunSend.failOnRefusal(runs, asked.run)) → the failed Run as written

// retry
const chat = yield* chats.getOne(where)
const input = yield* Effect.fromResult(RunRetry.decide(chat))
return yield* runs.insert(input)   // then send + RunSend.failOnRefusal

// reply: start
const active = yield* runs.getActive(where)            // RunNotFoundError passes through
Match.valueTags(RunStart.decide(active), {
  Abandoned: ({ error, from, to }) => runs.move({ from, to }).pipe(Effect.andThen(Effect.fail(error))),
  Started: ({ from, to }) => runs.move({ from, to }),   // a StartedRun, updatedAt renewed
})
// answer, interruptible
const current = yield* contexts.read(Struct.pick(started, ['chatId', 'userId']))   // once
const answered = yield* assistant.reply(ChatContextBuilder.build(current.context, current.messages)).pipe(meter.billTo(…'reply'…))
return isOverLimit ? { answered, cut: yield* summariser.summarise(started.userId, current) } : { answered, cut: Option.none() }
// complete, in transaction.run
yield* Option.match(cut, { onSome: (context) => chats.update({ context: Option.some(context) }, { id: started.chatId, userId: started.userId }) … })
const message = yield* messages.insert(MessageFactory.reply(started, answered.text))   // an assistant message
yield* runs.move({ from: started, to: MessageReply.complete(started, { message, usage: answered.usage }).run })
// error tail
Effect.onError((cause) => runs.move({ from: started, to: RunFactory.fail(started, cause) }))
// ChatNotFoundError → die; uninterruptible as before

// summariser (services/chat-context-summariser.ts)
const { remain, summarised } = ChatContextBuilder.splitToSummarise(current.messages, chatContextTokensLimit)
if (!Arr.isReadonlyArrayNonEmpty(remain)) return Option.none()
const compacted = yield* assistant.summarise(ChatContextBuilder.build(current.context, summarised)).pipe(meter.billTo(…'summary', userId…))
return Option.some({ compacted, headMessageId: Arr.headNonEmpty(remain).id })

// title
const first = yield* messages.getOne(where)
// … billed proposal …
const untitled = { id: where.chatId, title: Option.none(), userId: where.userId }
yield* chats.getOne(untitled)                                   // ChatNotFoundError once titled
yield* chats.update({ title: Option.some(proposed) }, untitled)
```

##### Examples

These change their seam or their expectation. Every other E-id stands.
- **E2:** `MessageAsk.decide(chat with no run, 'text')` → `{ author: 'user', chatId, text, userId }`; `queuedRun` → `RunActiveError`. File `message-ask.test.ts`; `message-factory.test.ts` expects `author` on both.
- **E2u:** the ask's recorder sees `insert({ author: 'user', chatId, text, userId })`, then `insert({ chatId, userId, userMessageId: firstMessageStored.id })`, and the answer is `new UserMessage({ ...firstMessageStored, run: queuedRun })`. The `null` columns leave this case for E20.
- **E9, E10 (mapper decode):** the cases move into the model tests (`run.model.test.ts` +5, `message.model.test.ts` +2, through `decodeUnknownOne`). The rows that decode now go through the repository e2e (`getOne`, `selectMany`).
- **E13:** the double's `getOne` fails `ChatNotFoundError`.
- **E15 (a move):** `RunStatement.move` per arrow → `{ moved: new <Variant>({ ...to, updatedAt: epoch }), set: <own columns> + updatedAt, no id, where: { id: from.id, status: from.status } }`. File `__tests__/infra/data/run.repository.test.ts`, 4 rows. It was `RunWrite.move` in `run-write.test.ts`.
- **E15c:** `ChatStatement.update` of a title, and of a context → `{ set: { <column>, updatedAt }, updatedAt }`, never `id`. File `__tests__/infra/data/chat.repository.test.ts`, 2 rows.
- **E15r (new):** `RunSend.failOnRefusal` on a refused send moves the queued Run to failed with the text of its cause and answers what `move` answered. File `__tests__/services/run-send.test.ts`, 1 case.
- **E18 `getOne` not found:** each repository fails its record's not-found by its key alone: `ChatNotFoundError({ id })` for a stranger's chat and for an untitled where on a titled chat; `MessageNotFoundError({ id })` for another chat's or another user's message; `RunNotFoundError({ where: { id } })` for a stranger's Run; `getActive` → `RunNotFoundError({ where: { userMessageId } })` for another message, and once settled. Repository e2e cases (they compile; not run).
- **E19 insert answers the made model:** `runs.insert(input)` → a UUIDv7 id, `createdAt = updatedAt = epoch`, equal to `getOne`'s read; likewise `chats.insert({ userId })` and `messages.insert({ author: 'user', … })`. Repository e2e cases.
- **E20 (repository e2e holding proofs that leave unit tests):** a queued Run's `assistantMessageId`, `failure` and `usage` stored `null`; `move` per arrow writes the target's columns, `updatedAt` moved, leaving the id and the rest (4 rows); a move under a status a rival left dies and writes nothing; the chat update writes only its columns, keeps a title written since the read, and answers the time it wrote; an update under `title: Option.none()` dies on a titled chat.
- **E21 (new) the reader:** reads the chat by `{ id: chatId, userId }`, then the messages by `{ chatId, userId }` for an uncut chat or `{ chatId, id: { from: headMessageId }, userId }` for a cut one, and answers `{ context: chat.context, messages }` (2 rows); a chat not found fails `ChatNotFoundError({ id: chatId })` and reads no message. File `__tests__/services/chat-context-reader.test.ts`, 3 cases.
- **E22 (moved) the summariser:** from `{ context: <cut>, messages: [long, longReply, short] }` under a limit of 150 it asks the summary of `[<summary lead>, long, longReply]`, billed `summary` to the user, and answers `{ compacted: 'A newer summary.', headMessageId: short.id }`, no repository mocked; a failed summary fails as the assistant did; no message → no summary, none. File `__tests__/services/chat-context-summariser.test.ts`, 3 cases.
- **E23 (new) a chat deleted during the reply:** `[Q:ai]` 2's case, reply test: defects `[chat gone, Run gone]`, billed `[reply, summary]`, one summary asked, moves `['queued → started']`, no message stored.
- **Reply test:** the not-found case's double fails `RunNotFoundError` itself; the two read-where cases of draft 1 move to E21.

**Today's tests, their homes** (replaces `lab.md:1069, 1070, 1074, 1075`). Unit project: `534 → 525` (`bun --bun vitest run --project unit` in the probe: `base45` 89 files, 534 passed; `redraw2` 88 files, 525 passed).
- `run-row.mapper.test.ts` (9): 3 refusals, the union refusal and the active refusal → `run.model.test.ts` (+5); 4 per-status decodes → one model round trip, plus run e2e `getOne` per arrow.
- `message-row.mapper.test.ts` (5): 2 refusals → `message.model.test.ts` (+2); 2 decodes and `toMessages`' order → message e2e `selectMany`.
- `chat-row.mapper.test.ts` (2): the newest Run and the order with a chat with no Run → chat e2e `getOne` and `selectMany`.
- `chat-read.test.ts` (3) → the not-found and owner-filter cases in the chat and message e2e (E18).
- `run-write.test.ts`: 4 move rows → E15; `failOnRefusal` (1) → `run-send.test.ts` (E15r).
- `use-cases/chat-context-builder.test.ts` (5):
  - `getMessages` "an uncut chat, every message" → reader test, uncut row (the reads and the answer); the context it sent → `ChatContextBuilder.build` "sends the messages of an uncut chat as they are" (domain test).
  - `getMessages` "a cut chat, those from the start its context stores, opened by its summary" → reader test, cut row (the head's where); the summary opening → `ChatContextBuilder.build` "opens a cut chat's messages with the summary its context holds"; end to end → reply test "after a cut prompts with the summary and the chat's messages from the start it stored".
  - `summarise` "summarises the messages a cut leaves out…", "whose summary fails…", "of a chat with no message…" → summariser test, 3 cases (E22).
- Controller (16 → 15): "getRun of a Run the database finds none of" → run e2e `getOne` (E18).
- Repository e2e cases: chat 13 → 11 (the three `selectOne` cases merge into `getOne`'s two, and "update given a whole chat" goes); message 5 → 5 (the first-by-`chatId` case goes, one insert case is added; `describe('insert')`); run 6 → 8.

##### Visible check

In the probe, on `redraw2`:
- `"$(bunx effect-tsgo get-exe-path)" -b`: exit 0, no output (the three repository e2e files included).
- `bun lint`: `✓ No problems in 366 files`.
- `bun --bun vitest run --project unit`: `Test Files 88 passed (88)`, `Tests 525 passed (525)`.

##### Rounds

**Measured** in the probe: `git diff -M --shortstat base45 redraw2 -- <paths>` (draft 1's `git diff --cached -M --shortstat base` failed: `base` is a commit's message, not a ref):

| Part (paths under `application/core/chat/`) | Files | +/− |
|---|---|---|
| all | 50 | +2239 / −2436 |
| production (`.` without `__tests__`, `__e2e__`) | 21 | +553 / −598 |
| unit tests and support (`__tests__`) | 26 | +948 / −1035 |
| repository e2e (`__e2e__`) | 3 | +738 / −803 |
| *by folder:* `domain/` and its tests | 8 | +183 / −72 |
| *by folder:* `infra/`, its tests and e2e | 14 | +1145 / −1239 |
| *by folder:* `services/`, `use-cases/`, `controllers/`, their tests and support | 28 | +911 / −1125 |

**Recommended: one implementer, two commits, in this order.**
1. **"Repositories return models"**: the repositories, their statements, tests and e2e; `ChatRead` and the mappers deleted; `MessageFactory`'s inputs with `author`; `RunWrite.failOnRefusal` → `services/run-send.ts`; the use cases, the controller and the test support over the new signatures. `use-cases/chat-context-builder.ts` keeps its two methods, its body over `getOne` and `selectMany`. A repository's new signature breaks each caller and test in the same build, so no split by folder compiles alone (`one-change-per-commit`, strict: green).
2. **"The context read once, summarised apart"**: `ChatContextTokenizer` → `ChatContextBuilder` (`buildWithContext` → `build`) with its callers; `use-cases/chat-context-builder.ts` → `services/chat-context-reader.ts` and `services/chat-context-summariser.ts`; the reply over them; the tests (E21, E22, E23). The rename cannot go first or alone: the domain's new name collides with the class it replaces, and tsgo refuses it (probe branch `split1`: 155 error lines, among them TS2440 "Import declaration conflicts with local declaration of 'ChatContextBuilder'" at `use-cases/chat-context-builder.ts(7,10)`).

The state after commit 2 is the probe's `redraw2`, green (Visible check). The alternative is one commit for all 50 files: one larger diff, and the behaviour change of `[Q:ai]` 2 no longer in a commit of its own.

**Docs made false, round D after commit 2** (lines at `45d97cfd62`):
- `docs/knowledge/database.md`: `:17-25`, `:94-107` (entities, `ChatEntity`, `toRow` → "the repository's file holds the read's row shape and `toRow`; its surface is models"); `:109-126` ("a service codes a row through `SchemaRowCodec`", `selectOne` → "only a repository calls the codec", `getOne`'s body); `:183-197` (`ChatRead.getChat`'s `Pick`, "a service hands a repository Drizzle's filter" → "a repository takes the model's where and encodes it"); `:219-223` (`<Name>EntitySet/Where/SelectWhere` → `<Name>KeyWhere`, `<Name>Set`, `<Name>Statement`); `:256-262`, `:324`, `:331`, `:365-366` (`RunWrite.move`, `RunWrite.failOnRefusal` → `RunRepository.move`, `RunSend.failOnRefusal`); `:291` (`ChatEntityWhere` → `ChatKeyWhere`).
- `docs/knowledge/glossary.md`: `:59` (`ChatContextTokenizer` → `ChatContextBuilder`, with `ChatContextReader` and `ChatContextSummariser`); `:268` (`ChatEntity` with its `Where` and `Set`); `:443-444` (`RunWrite.move(runs, …)` → `runs.move({ from, to })`).
- `docs/knowledge/ai.md`: `:56` (`ChatContextBuilder.getMessages` → `ChatContextReader.read`); `:58`, `:67` (`ChatContextTokenizer.buildWithContext`, `.splitToCompact` → `ChatContextBuilder.build`, `.splitToCompact`); `:66` (`ChatContextBuilder.summarise`, "read again" → `ChatContextSummariser.summarise`, "not read again", and what a chat deleted meanwhile costs, `[Q:ai]` 2).
- `docs/knowledge/architecture.md`: `:332-333`, `:490` ("repository and entity", `<entity>.entity.ts`: the chat module holds no entity file; user and usage still do); the chat module's `services/` (`:27`, `:88`, `:239-248` describe a module's `services/` as the record-owner layer, which the chat's `services/` is not: L3's folder line decides the words).
- `docs/knowledge/roadmap.md`: `:565` (`RunWrite.move`); `:966`: the Later item "`RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile" **ends** (`userId` required, no `selectOne`).
- `docs/knowledge/testing.md:64`: an example double on `selectOne` (generic `Order`; it may stay).
- `README.md:255`, `.misc/readme/build.py:457, 560, 562, 581, 597`, `module-design.svg:53, 56`, `patterns.svg:40, 42, 64, 82`: `ChatRead`, `RunWrite.move(runs, …)`, `RunWrite.failOnRefusal` → `getOne`, `runs.move({ from, to })`, `RunSend.failOnRefusal`.

**Instruction lines, L3's (listed only):** `application/CLAUDE.md:12` ("`data/` (entities and repositories…)"); `:15-22` (the import order: `infra/` imports all of `domain/`, `services/` imports `domain/` and `infra/`); `:51-54`, `:57-58` (the aggregate writer); `:73-75` ("a service codes rows only through `SchemaRowCodec`"); `:88-92` (`<Name>Entity`, never a model); `:93-97` ("a repository's where is Drizzle's filter"); `kernel/CLAUDE.md:26-27`. The rules: `repository-question-is-a-where`, `write-names-its-rows`, the definition in `one-owner-per-record`, `not-found-is-a-value-below-its-reader` (the record owner's clause, now the repository's), and the Repository row of `name-carries-its-role`.

##### Later

- `one-owner-per-record`'s second half (no record owner) and the rule edits above → L3.
- The decode pair in `SchemaRowCodec` (`decodeOne` beside `decodeUnknownOne`) stays a departure (unchanged).
- (Speculative, Design review D7) A read's row reaches `decodeUnknownOne` as `unknown` (`chat.repository.ts`, `run.repository.ts`, `message.repository.ts` reads), where `ChatEntity` and `RunColumns` typed it at the base (the codec's doc, `schema-row-codec.ts:103-106`, counts on the caller's type). A change of a relation's nesting then fails at decode, seen only by the repository e2e. Design C kept a private decode typed by the row. Open, to weigh in L3.
- `move`'s generic answer and `insert`'s overloads are checked by tsgo only against their union, so a wrong variant in one branch compiles; E15 and the message e2e hold them. Open.
- A chat deleted during a reply bills its summary, if `[Q:ai]` 2 is answered (a). Open.

##### Unverified

- **The three repository e2e files compile** (tsgo exit 0) and were **never run**: E18, E19, E20, `getOne` with its newest Run, the order cases, `messages.insert` by author. A wrong SQL (a `{ in }` of `ActiveRun.discriminants`, a `{ gte, lte }` range) would show only there.
- **Commit 1 green alone** was not built: its interim `use-cases/chat-context-builder.ts` over `getOne` was not written in the probe. Commit 2's end state is green.
- **D1's refusal** (a wrong column in a run where fails TS2345) is the Design review's probe; this probe compiled the typed form, not the refused one.
- **The deleted-chat runs** are unit cases with doubles (the chat's `update` and the Run's `move` dying as a missing row makes them); the cascade, the redelivery and the handler's logs are read from the code, not run.
- **`make check`**: its other gates were not run (`migration-check`, `api-client-check`, `doc-lint`, the e2e).

##### Changed since draft 1

- The context's class: `CutChatContextUseCase` (option A) → `ChatContextReader` and `ChatContextSummariser` in `services/`, the reader's value passed to the summariser (R1; parts 70, 73, 74, 77).
- `services/` beside `use-cases/` for classes with I/O any use case calls; the base moved to `45d97cfd62`, `UserRunLimiter` under `services/` (parts 75, 77; D6).
- `failOnRefusal` → `RunSend.failOnRefusal` in `services/run-send.ts`, an `Assumed:` line on the name (brief item 2; R1's "against intent").
- `move` answers the Run as written, generic over its move; `[Q:ai]` 1 (was: `move` answers nothing, option (a) recommended) is now "each write answers what it wrote", listed as a departure from `write-names-its-rows`' form clause with its neighbours; the claim that parts 63–72 cover it is dropped (R2, D3).
- One `insert` on `MessageRepository` by overload declarations, the inputs carrying `author`; the call-signature form's TS2322 recorded (R3).
- `name-carries-its-role`'s Repository row listed as a departure (`getOne`, `getActive`, `move`), with what covers each and its L3 end; the 'Rest' line rewritten (R4, D5).
- `getActive`'s doc: a Run settled or missing fails `RunNotFoundError` (R5, D2).
- `selectFirst` takes `TableFilter<typeof runs>`, its callers `Where.encode(where)` (D1).
- `ReplyMessageWhere` and `TitleChatWhere` are aliases (D4); `one-source-per-fact` added to the departures that end.
- The `decodeUnknownOne` row typing as a Speculative `Later` line (D7).
- `RunStatement`/`ChatStatement` stay an `Assumed:` line tagged open, its gain stated (brief item 8; Rules review "open").
- `[Q:ai]` 2 new: the deleted-chat scenario, today against the redraw, from unit cases on both bases.
- Size command corrected and measured again: 50 files, +2239/−2436 (was 44, +1979/−2375) (Rules review "reran").
- Rounds: two commits reordered (models first, then the rename with the split); the rename alone shown not to compile (was "domain rename first", unmeasured).
- Unit count 534 → 525 (was 523): +1 reader not-found case, +1 deleted-chat case.

##### Decided on the redraw's second review, and by the owner since (parts 80 to 89)

The rows above stand as the second draft wrote them but for these, which the code's round takes:

- **The base is `55b68141c7`.** `UserRunLimiter` is `RunLimiter`, its file `services/run-limiter.ts`, its
  method `ensureWithinLimits` (the owner, parts 84 and 85; `L2.25`); every row above that names the old
  ones reads so.
- **`[Q:ai]` 1 is answered** (the owner, part 82): a write answers what it wrote, option (a).
- **`RunStatement` and `ChatStatement` stay** as statics of the repository files (the owner, part 82),
  which ends "fix back" item 8's refusal of a `<Name>Statement`.
- **`move` is not generic** (Design, Strong): `move: (move: RunMove) => Effect<RunMove['to']>`. The
  generic form's one gain, a started Run with a renewed `updatedAt`, is read by nothing, and it cost a
  line the type checker does not check and generic test doubles; the reply's `Started` branch keeps
  `runs.move({ from, to }).pipe(Effect.as(to))`.
- **One commit for the code**, its docs for people with it (Rules, strict, `one-change-per-commit`): the
  two-commit split was never built green, and the rename alone fails the type check.
- **A case pins that the context is read once** (Design, Strong, shown: a second read before the
  summary passed every test): E23's double fails `getOne` with `ChatNotFoundError` once the chat is
  deleted, and the cut's case asserts one chat read.
- **Two claims corrected** (Design, shown): with `selectFirst` typed by the table's filter a wrong
  *value* no longer compiles, an unknown *key* still does and dies in Drizzle at run time, seen by the
  repository e2e alone; a wrong branch or declaration of the one `insert` does not compile, so only
  `move`'s match is "checked loosely".
- **Two departures added to the table above** (Rules): the roles `Reader` and `Summariser` and the verb
  `read` against `name-carries-its-role` and `verb-marks-the-kind-of-work` (form; the owner, part 74;
  L3 adds both roles to `application/CLAUDE.md:38-50`); the variable `insertMade` that the overload
  declarations forward to, against `effect-function-form`'s "the variable that holds the function takes
  the same name" (form; first of its kind; L3 adds the case to the clause's exceptions).
- **`RunSend.failOnRefusal` stays a static** that takes the repository, in `services/run-send.ts`, for
  this round: the owner asked why a unit that uses a repository is a static (part 87) and put the
  question off until the repositories' step is done (part 89). The word for a status change stays
  "move" (parts 86, 88).
- **`[Q:ai]` 2 is open** with the owner: a chat deleted while the assistant replies now has its summary
  asked and billed before the write dies. Built as drawn meanwhile.

#### Redraw for parts 97 to 107: generic repositories, the domain makes every record (ends in L2.38)

**Already there:**
- `SchemaRowCodec.makeInsert`, `makeUpdate` (keeps the input's keys and renews `updatedAt`) and
  `decodeUnknownOne`: `packages/schema/schema-row-codec.ts:107-138`.
- `Where.encode` and `EntityOrder`.
- `SelectOptionsOf<'<table>'>` (`kernel/data/relations.ts:41-44`), already taken as an argument
  by `application/supporting/usage/data/llm-usage.repository.ts:41`.
- `Run.cases`, `Run.isAnyOf`, `activeRunStatuses`.
- The arrows of `RunFactory` (`run-factory.ts:26-52`).
- `Match.discriminatorsExhaustive` (`message.repository.ts:71-76`).

**Decisions:**
1. A Run's next variant is made by the factory of an arrow the life cycle allows: a factory
   called on any other variant does not compile. The write stores that variant under the id and
   the status the Run was read in; that its set comes from a factory is held by review (the
   Intent's sentence since part 115; the text first drawn here promised a refusal at the write,
   which `update(set: Run, …)` and a variant's public constructor do not give).
   - Cost: the repository no longer checks the arrow, and it writes the whole variant's columns,
     which `update-writes-only-what-it-changes` allows only under the guard the caller passes.
2. A write answers what it wrote; part 82 stands (my earlier Decision 2 misread it).
   - A Run's insert answers the variant its fields' status names, decoded from the row it stored.
   - A message's insert answers its fields with the id and time minted, typed by their author. Its
     model holds a Run it does not have yet.
   - A chat's insert answers the `Chat`.
   - A Run's update answers the Run as stored, of the variant its set's status names (part 115,
     built in `L2.41`). A chat's answers its `updatedAt`: a `Chat` holds its newest Run, which
     the statement does not return.
3. A type parameter carries the caller's narrow type to the answer wherever the answer depends on
   the argument (part 109):
   - `RunRepository.insert` by the status in its fields, `MessageRepository.insert` by their
     author, `RunRepository.getOne` by the statuses its where lists, `RunRepository.update` by
     the status of its set (`L2.41`);
   - no overload and no `new` at a call site stands in for them;
   - none where the answer does not depend on the argument: all five of `ChatRepository` (one
     model), `MessageRepository.getOne` and `selectMany`, `RunRepository.count`.
4. A repository takes the domain's fields and wheres and holds no rule.
   - `getActive` becomes `getOne` with `status`.
   - `RunStatement`, `ChatStatement`, `RunMove` and `MovedRun` go.

**Rows** (signatures; each neighbour is its own file today):
- `domain/run/run-factory.ts`: `RunFields<S extends Run['status'] = Run['status']>`, one member
  per status of `Omit<(typeof Run.cases)[K]['insert']['~type.make.in'], 'createdAt'|'id'|'status'|'updatedAt'> & Pick<…['Type'], 'status'>`.
  - `queue` and `retry` return `RunFields<'queued'>`, with `status: 'queued'`.
  - `RunMove` and `QueuedRunInput` go.
- `domain/message/message-factory.ts`: `MessageFields<A extends Message['author'] = …>`, of the
  same form over `Message.cases`, with `author` kept.
  - `ask` returns `MessageFields<'user'>` and `reply` returns `MessageFields<'assistant'>`.
- `RunRepository`:
  - `insert: <F extends RunFields>(fields: F) => Effect<(typeof Run.cases)[F['status']]['Type']>`
  - `update: <T extends Run>(set: T, where: RunUpdateWhere) => Effect<(typeof Run.cases)[T['status']]['Type']>` (since `L2.41`; first drawn answering `Pick<Run,'updatedAt'>`)
  - `getOne: <S extends Run['status'] = Run['status']>(where: RunWhere<S>) => Effect<(typeof Run.cases)[S]['Type'], RunNotFoundError>`
  - `count: (where: RunsWhere) => Effect<number>`
  - `RunWhere<S> = RunStatusWhere<S> & (Simplify<Pick<Run,'chatId'|'id'|'userId'>> | Simplify<Pick<Run,'chatId'|'userId'|'userMessageId'>>)` (since `L2.41`: the chat and the user required, part 115; first drawn with both optional)
  - `RunStatusWhere<S>` is `{ status?: ReadonlyArray<S> }` while `S` is every status, and
    `{ status: ReadonlyArray<S> }` once `S` is narrower.
  - `RunUpdateWhere = Simplify<Pick<Run,'id'> & { status?: ReadonlyArray<Run['status']> }>`, keyed
    by the id alone, so one update cannot reach every Run of a message.
  - It is named by the rule's `<Model><Method>Where` form because the recorder and the tests read
    it too.
- `MessageRepository`:
  - `insert: <F extends MessageFields>(fields: F) => Effect<F & Pick<Message,'createdAt'|'id'>>`
  - `getOne: (where: MessageWhere) => …`
  - `selectMany: (where: MessagesWhere, options?: SelectOptionsOf<'messages'>) => …`
  - `toRow` picks the Run by `Match.discriminatorsExhaustive('author')`.
  - `withRuns = { assistantMessageRun: true, userMessageRun: { orderBy: newestFirst } }`
- `ChatRepository`:
  - `insert: (fields: ChatFields) => Effect<Chat>`
  - `ChatFields = Simplify<Omit<Chat['insert']['~type.make.in'], 'createdAt'|'id'|'updatedAt'>>`,
    which leaves `title` and `context` optional.
  - `update: (set: ChatSet, where: ChatWhere) => Effect<Pick<Chat,'updatedAt'>>`
  - `getOne` and `delete` take `ChatWhere`; `selectMany: (where: ChatsWhere, options?: SelectOptionsOf<'chats'>)`.
- Kernel: the relations `newestRun` and `replyOf` become `userMessageRun` and `assistantMessageRun`
  (`kernel/data/relations.ts:22-27`).

**Assumed, with their tags** (a `[D]` line is the owner's, by its part):
- [D] (part 97) `getActive` goes into `getOne`, and the domain's factories make every set.
- [D] (part 99) No overloads. The insert types are named `*Fields`.
- [D] (part 100) A read's order is an option the caller passes:
  `selectMany(where, options?)` and `findMany({ ...options, where, with })`. With no option,
  Drizzle emits no ORDER BY (`repos/drizzle/drizzle-orm/src/pg-core/dialect.ts:809-810`, seen by
  the refuter).
- [D] (part 101) An insert takes the fields of any variant, and the database's checks refuse a
  wrong column (`runs_failure_check`, `runs_usage_check`, `runs_assistant_message_id_check`).
- [D] (parts 103 and 105) No Statement classes. `.set(Struct.omit(made.row, ['id']))` writes the
  same columns as today's `RunStatement.move` (four arrows) and `ChatStatement.update` (title and
  context): 6 of 6 equal at run time. `toRow` uses the total match.
- [D] (part 107.1) Inserts answer their fields with what was minted, by a generic signature.
- [D] (part 108) A Run's insert answers the made variant by decoding the stored row. The
  alternatives, `new Run.cases[s](set)` and `.make(set)`, need a cast (TS2351, TS2684).
  `Effect.fromOption(made).pipe(Effect.orDie)` stands for a `None` the `Option.some` row cannot
  give. Without it nothing is lost; the type asks for an answer, and the code dies rather than
  invent one.
- [D] (part 109) Generics where the answer depends on the argument (Decision 3).
- [D] (part 107.2) The order stays `SelectOptionsOf` with `EntityOrder`; a `Later` line for L3.
- [D] (part 107.3) Wheres are named `<Models>Where` and `<Model>Where`; a `Later` line for L3.
- [N:ai] (taken without a question, the owner told and not objecting) The relation names; `title` and `context` optional in
  `ChatFields`; `RunRepository.update` answers `Pick<Run,'updatedAt'>`, and `RunSend` builds its
  `FailedRun` from that.
- [N:ai] (review, Design) `update`'s where is keyed by the id alone. `getOne` requires `status` once
  `S` is narrowed (`getOne<'completed'>({ id })` is refused).
- [N:ai] (review, kept as drawn) The fields types sit in the factory files. A read by message in
  statuses other than the active ones answers any one of several Runs (a `Later` line).
  `RunNotFoundError`'s text is unchanged.

**Examples:**
- `const run = yield* runs.insert(RunFactory.queue(message))` is a `QueuedRun` (`ask-message.use-case.ts:72`, unchanged).
- `return yield* runs.insert(fields)` is a `QueuedRun` (`retry-message.use-case.ts:56`).
- `const active = yield* runs.getOne({ ...where, status: activeRunStatuses })` is an `ActiveRun`.
- `runs.update(to, { id: from.id, status: [from.status] })`
- `messages.selectMany(where, { orderBy: EntityOrder.inCreationOrder })`

**Rounds.** L2.36 is the main session's record. Two commits by one implementer follow, on the
owner's word (part 106) against rail 5's ~400 lines a step; the L2.38 commit names that.
- **L2.37 (OWNER)** renames alone, no behaviour change:
  - the wheres: `RunWhere`→`RunsWhere` first, then `RunKeyWhere`→`RunWhere`; the same for Message
    and Chat;
  - the relations;
  - `*Input`→`*Fields` and `input`→`fields`.
  - Files: the three repositories; `relations.ts`; both factories; `message-ask.ts`;
    `run-retry.ts`; `title-chat.use-case.ts`; `ask-message.use-case.ts` and
    `retry-message.use-case.ts` (the local variable); test support; the controller, reader and
    e2e tests; `database.md` and `roadmap.md` lines.
  - Tests: `make check` green, with no test changed beyond names.
- **L2.38 (OWNER)** the rest:
  - the Fields types, the generic inserts and `getOne`, `update(set, where)`, the order options,
    the `toRow` match;
  - deleted: the Statement classes, `RunMove`, `getActive`, and both statement unit test files
    (`__tests__/infra/data/run.repository.test.ts`, `chat.repository.test.ts`).
  - Call sites: reply, `RunSend`, the reader, the controller.
  - New e2e cases: an insert of a failed Run's fields is read back as a `FailedRun`; a titled chat
    insert stores its title; `getOne` by message with the active statuses fails `RunNotFoundError`
    once the Run is settled. The `move` cases become `update` rows.
  - Docs.

**Rules:**
- Met: `overloads-are-call-signatures` (none are left), `business-rule-is-pure`,
  `status-move-is-a-checked-transition` (factories, and the guard is the status read),
  `effect-module-for-the-shape`, `absence-spelled-by-its-kind`, `variation-is-a-value` (status and
  order as values).
- Bent:
  - `argument-shapes-derive-from-the-model`'s form clause "the type names" (owner, part 107.3).
  - Its clause "the declaring file": `RunFields` and `MessageFields` sit in the factories (kept by
    the review).
- Held per caller: `update-writes-only-what-it-changes` and `concurrent-rule-is-a-guard-in-the-write`.
  `status` is optional in `RunUpdateWhere`, so each caller passes the guard.
- Read two ways: `storage-crossed-in-one-place` on an order passed as the kernel's named value
  (`Later`).

**Made false:**
- Docs:
  - `docs/knowledge/database.md:99-101,192,231-241,269-273,304`;
  - `glossary.md:443-449`;
  - `roadmap.md:966-967`;
  - `.misc/readme/build.py:560-597` and `patterns.svg:40,42,51,82`.
- `lab.md` lines (numbers at `22c78a51a1`): `:14` (takes Decision 1), `:377`, `:1414-1426`,
  `:1444-1459`, `:1469`, `:1477-1484`, `:1636-1643`, `:1695`, and `:2204` (`move` "the Run as
  written" becomes `update` answering its `updatedAt`).

### Notes

- [N:ai] The Shape above was drawn in five drafts by one `shaper` (agent `ac9edf9d25770eb16`,
  `opus high`). Its first draft had a Design review and its second a Rules review, each finding
  fixed in the draft or declined with its end (the declined ones are `Later` lines). What the
  owner's parts 46 to 57 changed since (the base Run, the names, the statuses with the table and
  the migration) has its review before the skeleton, noted here when it is settled.
- [N:ai] Run by the main session in the probe copy of the tree that holds the Shape's code
  (`shaper-L2/tree/` under the scratchpad below): `tsgo -b application packages apps/rest-api
  apps/api apps/queues apps/workers apps/web kernel` fails in four test files alone, the ones the
  skeleton rewrites (42 errors); the three new unit files pass, 5 cases; the decode probe prints
  the five lines the Shape quotes; the move probe compiles its four allowed moves and fails on
  its four refused ones; `make migration-check` exits 0 on the regenerated `init`, whose SQL
  differs from the tree's on lines 2, 39, 40 and 95; the OpenAPI snapshot test passes, and no
  Run of that document holds `failure` or `usage`.
- [N:ai] The research of the libraries the owner asked about (part 58, run `wf_8d377bd4-002`,
  three researchers and a fourth that re-ran their probes against the fourth draft): no finding
  asks for a change of the design, and none contradicts a decision of the owner's. Its five
  records are in the Shape (why no `extend`, no precedent in the libraries, the library's own
  `unknown` row, `toTaggedUnion` returning its argument, the one direction a match can be
  "fixed back"); two more are `Later` lines. The main session read the cited lines of
  `Schema.ts`, `SqlSchema.ts`, `VariantSchema.ts` and counted `Model.ts`'s stability marks; the
  rest is the researchers'. Reports: `precedent-{effect-models,lifecycles,drizzle-rows,comparison}.md`.
- [N:ai] The review of what parts 46 to 57 changed (Rules and Design, each one `reviewer`,
  `opus high`, on `L2.1`), each finding ended in this round, `L2.4`:
  - Design, Strong, shown by reading: a case that expects a die passes on the skeleton's dying
    placeholder. Fixed in Rounds: such a case compares the defect, and a table holds rows of one
    end. Checked by the main session: `schema-row-codec.test.ts:60-62` asserts
    `Schema.isSchemaError(defect)`, and eight cases of the module assert `Exit.hasDies` alone.
  - Design, Worth exploring: the G2 table lists five files S writes whole. Fixed: marked, and
    frozen after S.
  - Design, Speculative: `RunMove` does not tie `to` to `from`. A `Later` line.
  - Design: Decision 6's gain is reached only by a row built past the table's checks. Reworded.
  - Rules 1 and 6, and the Design review's same three lines: the searches of `Visible check`
    missed the glossary's `_Avoid_` line and the tokenizer's three doc comments. Fixed.
  - Rules 2, strict (`one-change-per-commit`): no word of the owner's leaves the docs' names of
    removed units to L3. Fixed by the round D (Decision 4), which ends the departure.
  - Rules 3, against the intent: `MessageFactory` returns an insert's input, which part 50
    answered for the Run alone. Named in Decision 5 as the main session's reading and put to the
    owner; the skeleton draws it so meanwhile.
  - Rules 4 and 5, false facts: the missing key is `failure`, and the count is 154 lines in 26
    files. Corrected, each rerun by the main session.
  - The six `Assumed:` lines: all tagged `decided`.
  - Costs the Shape did not state, now in Decision 8 and `Later`: what `make reset` destroys, the
    other change's worktree, the statuses `.claude/CLAUDE.md` still names.
  - Design found no failure in the base Run's writes, no missing arrow, and no change of outcome
    in the two races of `chat.e2e.ts` (reasoned from the code, not run).
- [N:ai] Reviewed to L2.1 (the Shape, as a plan).
- [N:ai] The skeleton, `L2.6` (an `implementer`, `opus high`, 190,814 tokens, with five agents
  of its own at the default effort, 1,092,517 tokens; the brief for the bodies asks a model and
  an effort on each such spawn): 110 files. `make check` run by the main session on it: exit 0,
  unit 396 passed and 131 expected to fail, e2e 118 passed and 9 expected to fail.
- [N:ai] Its review (Rules in three groups by top folder and Design, `opus high` but the apps'
  group at `medium`; then one verifier a reviewer, `opus medium`; run `wf_1a0eebe2-5c0`,
  1,081,506 tokens): seven findings, each given a verdict by its verifier.
  - Fixed in `L2.8 (REVIEW)`: two decode cases claimed a column and compared the row's root
    (`assertion-sees-what-it-claims`, strict; the issue holds no refused value, so each case is
    retitled and compares the whole issue); the retry's table restated E3's rows; a value of the
    fixture restated; `decodeUnknownMany` with no case to go red; `architecture.md:327` naming a
    use case a domain service (it names `LlmUsageStore` now); and the tie between the tables'
    lists and the unions, lost when the mappers took `unknown`, held again by two cases.
  - Beyond the review, the same implementer: E14's row of no member is refused at
    `["value", "status"]`, not `["value"]`.
  - Declined, each a `Later` line: `RunWrite.move` generic over its move (speculative); the
    builder's case that restates the tokenizer's (the Shape keeps it; G3 rewrites it).
  - The implementer's two `Assumed:` lines, tagged `decided`: a decode's die names its path
    under `value`, the codec's one form (`one-concept-one-form`); the row of
    `architecture.md:327` (Decision 4). The Shape's paths are redrawn to it.
  - No finding: the table and the regenerated migration against the four variants; the OpenAPI
    document and the client against the API models; the layers and the wheres.
- [N:ai] Reviewed to L2.8.
- [N:ai] The three groups are merged into the step's branch by the main session's `git merge`,
  with no PR of their own: the owner set three worktrees and no stop for him (parts 27 to 41),
  and the PR his word waits on is the step's. `.claude/CLAUDE.md`'s "every commit made on that
  branch or on one merged into it by a PR" is read as the step's PR into the lab's branch.
- [N:ai] The course the owner set (parts 27 to 41, 57): the skeleton and its review, the reset of
  the main tree's local database by the main session, the three groups' bodies with no stop,
  the wire's and the races' checks first, one review split by the three groups, L3's draft
  written beside that review.
- [N:ai] Outside the tree, which a reboot may clear, under
  `/private/tmp/claude-501/s/101881527977/scratchpad/`: the five drafts `shape-L2-draft-{1..5}.md`,
  their reviews `shape-L2-design-{A,B}.md` and `shape-L2-rules-{1,2,3}.md`, the probe copy
  `shaper-L2/tree/`, the probes' outputs `shaper-L2b/` and `shaper-L2c/`, and the earlier
  probes of Fit (`shaper-fit2/`, `shaper-fit4/`, `panel-effect-first/`, `audit-probe/`).
- [Q:ai] `MessageFactory.ask` and `reply` return the insert's input, as `RunFactory.queue` does
  (Decision 5). Recommended: yes, for the same reason. Asked in chat; the work does not wait.
- [A] The owner (part 62): "YES". It is a `[D]` line of Knowledge.
- [N:ai] The bodies, by three `implementer`s, each in a worktree of its own: `L2.10` the domain
  (G1, `opus medium`, 282,427 tokens), `L2.11` the mappers and the codec (G2, `opus medium`,
  224,707), `L2.12` the merge of the two and `L2.13` the use cases and the controller (G3,
  `opus high`, 220,278). What each did past its brief: G1 added `message-factory.test.ts`; G2
  unmarked two round-trip cases of G1's model tests and added `chat-row.mapper.test.ts`; G3
  removed the builder's case that restated the tokenizer's (the `Later` line allowed it), reads
  the chat in the controller through `ChatRead.getChat`, and decodes in `TitleChatUseCase`
  through `ChatRowMapper.toChat`. `make check` run by the main session on `L2.13`: exit 0, lint
  "No problems in 369 files", unit 89 files and 533 passed, e2e 20 files and 127 passed; no
  `.fails` and no `fails: true` is left under `application`, `apps`, `packages` or `kernel`, and
  the searches of `Visible check` print nothing. G3's three e2e runs, each 127 passed, are its
  claim, not rerun apart from that one.
- [N:ai] Their review (Intent, Hunt in two, Rules by the three groups, Outside by the
  `code-review` skill at `high`, then two verifiers; `opus high` but the Rules of G1 and G2 at
  `medium`; run `wf_b396d860-8af`, nine agents, 1,360,743 tokens): five findings, each with a
  verdict. No difference of behaviour from the code before the remodel was found in the ask,
  the retry, the reply, the title, the limits and their order, the two races, the owner filter
  or the events after the commit.
  - To fix, as one `(REVIEW)` round: no case reaches the title use case's not-found branch
    (`behaviour-lands-with-its-failing-test`, strict), and `L2.13`'s third `Decision:` claims
    more than the code does, since a rename between the read and the update still dies; no case
    sees that the ask and the retry read the chat inside the transaction (part 22);
    `UserChatController.listChats` is a generator whose steps each feed the next
    (`effect-generator-form`'s Applicability, form). The half of that finding on `getRun` is
    refuted: its last step reads an argument beside the step before it, which the same
    Applicability exempts.
  - Refuted by its verifier's probe: Outside's claim that `deepStrictEqual` cannot tell a
    `Model.Class` instance from a plain object (`for … in` walks the inherited `toString` and
    `pipe`, so the comparison fails; `review-L2-bodies/verify-o1/` under the scratchpad).
  - Put to the owner: the stored `failure.cause` of a Run a worker found already started lost
    its span lines, since `RunStart.decide` builds the cause. He keeps it (part 63).
- [N:ai] Reviewed to L2.13.
- [N:ai] The docs round D, `L2.14` (an `implementer`, `opus medium`, 265,456 tokens): twelve
  files of `docs/knowledge/`, the README and `.misc/readme/`. Its message cites the roadmap's
  open item on the README image at `:986` and `:989`; at that commit the lines are `:988` and
  `:991` (`git grep -n ChatMessager -- docs/knowledge/roadmap.md`, run by the main session).
  `make check` on it, with this round's lines, run by the main session: exit 0,
  unit 89 files and 533 passed, e2e 20 files and 127 passed.
- [N:ai] L3's Shape is drafted (a `shaper`, `opus high`, 215,153 tokens), outside the tree at
  `shaper-L3/shape-L3-draft-1.md` under the scratchpad: 23 rule edits, 13 `CLAUDE.md` lines,
  three docs. It was written before parts 64 to 66, so its rows on the row mappers, the
  not-found read and the codec are redrawn once the owner settles them; no review of it runs
  before.
- [N:ai] Parts 64 to 66 came after the bodies' review, so each is a change the owner asks after
  the review of the step's last round built:
  - part 64 reverses "repositories answer in rows": three `shaper`s each draft and compile one
    design in a probe copy (models in and out with the move inside the repository; an insert
    that takes the factory's input and answers the made model; reads alone), and a Design and a
    Rules `reviewer` compare them (run `wf_4f856d6d-176`, all `opus high`). It changes what the
    Shape's rows state, so it is big: the pick goes to the owner, then the Shape is redrawn and
    reviewed before its code;
  - part 65's first paragraph, an instruction: the chat's context gets a folder of its own under
    `domain/`, as the Run limit has (`domain/chat-context/`: the model, the policy, the
    tokenizer). A move, small.
- [Q] (part 65) Is `UserRunLimit` a value object, and does it move to `domain/`?
- [A:ai] The value object is `RunLimit`, already in `domain/run-limit/run-limit.model.ts`.
  `UserRunLimit` is a per-stage setting: a `Context.Service` whose `layerFromConfig` reads two
  environment variables (`use-cases/user-run-limit.ts:9-29`), which `application/CLAUDE.md:65`
  places beside the unit that reads it, `UserRunLimiter`. Recommended: it stays. Asked in chat.
- [Q] (part 65) Why `ChatRead`; may the repositories hold `get` methods that return the value or
  fail?
- [A:ai] `ChatRead` stands where the stores turned an absence into a not-found. Each of the
  module's five reads of one record fails its caller on an absence
  (`git grep -n "selectOne(" -- application/core/chat` outside tests and `infra/`). Recommended:
  `getOne` on the three repositories, failing with the record's not-found, `selectOne` and
  `chat-read.ts` gone; `not-found-is-a-value-below-its-reader` then gains a line in L3 (the
  repository is the record's owner where no store stands). Asked in chat.
- [Q] (part 66) Do the repositories leave `infra/`?
- [A:ai] Recommended: no. A repository's file holds Drizzle queries and the kernel's tables; its
  `Context.Service` class is already the interface the use cases and the tests' `Layer.mock`
  see, in the model's words after part 64. A port in `domain/` with its implementation in
  `infra/` would be the first `*.port.ts` of the repository and departs from
  `layers-are-statics-of-their-service`. Asked in chat.
- [A] The owner (part 67), on the three: a setting such as `UserRunLimit` or
  `ChatContextTokensLimit` is "definilty not use case place", and where such things live is to
  be thought through; `ChatRead` → `getOne` on the repositories: "ok"; the repositories out of
  `infra/`: "no, domain is a bad place". He adds that `use-cases/reply-to-message/` is unwrapped,
  its use case and `chat-context-builder.ts` moving up, and asks whether a rule forbids `infra/`
  to import `domain/`.
- [A:ai] The settings: `dependencies-point-one-way` keeps a setting out of the domain, and
  `infra/` already holds what a process connects from outside. Options put: `infra/settings/`,
  `infra/config/` (the word of `kernel/config`), a fifth folder `settings/`. He takes the first
  (part 68): "A — infra/settings/.  OK".
- [A:ai] `infra/` importing `domain/`: the rule asks only that the domain import nothing above
  it, which holds (`git grep "#chat/infra\|#chat/use-cases\|kernel" -- application/core/chat/domain`
  prints nothing); the line that forbids it is `application/CLAUDE.md:15`, written when `data/`
  answered rows to the stores. He agrees the line changes and asks for more options (part 68).
- [Q:ai] Which import order L3's fact line states. Today `infra/` imports of `domain/` its
  `.model` and `.util` files alone (seven specifiers, no rule group), and the use cases import
  the repositories, the mappers, the assistant and the queues from `infra/`.
  - A: `infra/` imports all of `domain/`. The plainest line; a repository may then call a policy.
  - B: `infra/` imports of `domain/` its `.model` and `.util` files alone, never a rule group.
    The code already stands so; `RunMove` (`run-factory.ts:21`) moves to `run.model.ts` if the
    move goes into the repository. Held by review.
  - C: ports owned by the use cases, `infra/` implementing them, the use cases importing no
    `infra/`. A `.port.ts` a repository, the assistant and the queues, the first of the tree;
    departs from `layers-are-statics-of-their-service` and from `application/CLAUDE.md:62`.
  - D: ports in `domain/`. He named the domain a bad place.
  Recommended: B. Asked in chat.
- [A] The owner (part 69) takes A: "ok". It is a `[D]` line of Knowledge.
- [N:ai] `L2.19 (OWNER)` and `L2.20 (OWNER)`, the same `implementer` continued (`opus medium`,
  197,570 tokens in all): the two settings in `infra/settings/`, their keys following the
  folder; `use-cases/reply-to-message/` unwrapped, the two services' keys following. `make
  check` on `L2.20`, run by the main session: exit 0, unit 89 files and 534 passed, e2e 20
  files and 127 passed. Left for L3: `application/CLAUDE.md:65`.
- [N:ai] The three designs of repositories that return models (run `wf_4f856d6d-176`, three
  `shaper`s and two `reviewer`s, `opus high`, 1,029,450 tokens), each built in a probe copy
  under `repo-models/` in the scratchpad, each draft's commands rerun by both reviewers:
  - A, models in and out: 66 type errors, all in the two repository e2e files it did not
    rewrite; unit 532 passed. A record's id and times are made in the use case, the repository
    inserts the made value; `runs.move(RunMove)`; wheres typed over the model and encoded inside.
  - B, the insert takes the factory's input and answers the made model: 83 errors in the same
    two files; unit 520 passed. Shown by both reviewers' probes: its updates write `id` in the
    `SET`, since it dropped the `setColumns` pick (`update-writes-only-what-it-changes`,
    strict); it moves `RunFactory.queue` out of `MessageAsk.decide`.
  - C, reads alone: no type error; unit 524 passed. The callers still encode every where and
    write, and the reply restates the active statuses in a match beside `activeRunStatuses`.
  - Both reviewers recommend A with changes: `move` answers nothing, a `getOne` a repository
    (part 67), the active Run's where requiring its three keys, the make step shared with
    `SchemaRowCodec` in place of a second `makeInsert`, the two e2e files rewritten. The cost of
    A and B alike: a unit test no longer sees which columns a chat's update writes, which the
    repository's e2e then holds; `one-owner-per-record`'s "never the domain model" and five
    fact lines change in L3.
  - Open for the owner: what an insert takes (the made value, or the factory's input with the
    made model answered). Put in chat with both asks as code.
- [Q] (part 69) A better name for `ChatContextTokenizer`, by what its methods do.
- [A:ai] It counts no token: it reads a context's size from a Run's usage, splits the messages
  for a cut, and builds what is sent. Three options put (three groups named for what each
  yields; the same with the policy folded into the cut; one new name).
- [A] The owner (part 70): the domain's unit is the `ChatContextBuilder`; the class of that name
  in `use-cases/`, which wraps it and adds the repositories and the language model, takes
  another name, options asked.
- [N:ai] Parts 71 to 77, answered in chat, each decision a `[D]` line of Knowledge:
  - what a repository accepts and how it reads inside, shown as the probes' code; where the
    insert's inputs (`QueuedRunInput`, `UserMessageInput`, `AssistantMessageInput`, in the
    factories' files) and the wheres (in each repository's file, over the model's fields, the
    owner `userId` required) are declared. He takes the insert by design B (part 73);
  - `ChatAssistant` in `use-cases/`? Recommended against: each method is one call out and its
    mapping, and the file holds the provider's package. He quotes the heading and answers "ok"
    (part 72), read by the main session as agreement that the file stays, and told so;
  - the context's class of `use-cases/`: three options shown as code; he proposes two classes
    (part 73) and takes the names `ChatContextReader` and `ChatContextSummariser` (part 74). The
    reader answers the chat's stored context `{ context, messages }` once, the summariser takes
    it and holds no repository; `ChatContextBuilder.build` is called by whoever sends to the
    language model. A context answered as text was argued against (a user message's parts are
    `TextPart | FilePart`, `repos/effect/packages/effect/src/ai/Prompt.ts:1442`; roles; the
    cut's `headMessageId`);
  - what a use case is (parts 74, 75): the top level of execution, entered from outside the
    module (the controller, a queue's handler), owning the order and the transaction. A class
    with I/O that any use case may call is a service in the common sense; a domain service is a
    pure function over several models (the acts, `ChatContextBuilder`). A `web-fetch` agent
    quoted the article of the request's references: "stateless, behavior-only, and named in the
    ubiquitous language". He gives such classes a folder `services/` (part 77);
  - a pasted text on layers, raised events and the outbox (part 76): the module matches it but
    for the send after the commit, which `docs/knowledge/database.md` (Stuck Runs) and the
    roadmap record as deferred by him on 2026-12-16. Not this lab's.
- [N:ai] The redraw of the Shape for parts 64 to 72 runs (`wf_0bf69e0f-936`: a `shaper`, then a
  Rules and a Design `reviewer`, `opus high`), briefed before parts 73 to 77: its rows on the
  context's class and on where the shared classes sit are redrawn after its review.
- [N:ai] `L2.23 (OWNER)`, the same `implementer` (`opus medium`, 212,294 tokens in all its
  rounds): `UserRunLimiter` in the module's new `services/`, its key following. `make check`
  on it, run by the main session: exit 0, unit 89 files and 534 passed, e2e 20 files and 127
  passed. Left for L3: `application/CLAUDE.md:8-19` describes `services/` in the other modules'
  layout.
- [N:ai] The redraw's first draft (`shape-L2-redraw/shape-L2-redraw-1.md` under the scratchpad,
  its probe `shape-L2-redraw/tree/`; 515,569 tokens with its two reviews): the whole tree
  type-checks, lints clean and passes 523 unit cases (534 at its base, each removed case listed
  with its new place); the three repository e2e files compile and were not run. Size: production
  18 files +429 −555, unit tests and support 23 files +820 −1017, repository e2e 3 files +730
  −803. `selectOne` goes from all three repositories, as no caller takes an absence.
- [N:ai] Its review (Rules and Design, each one `reviewer`, `opus high`), each finding decided:
  - redrawn: the context's class as two services and `UserRunLimiter`'s new path (the owner's
    parts 73 to 77 and `L2.23`, later than the brief); `selectFirst` took `object`, so a where
    with a wrong column compiled (Design, Strong, shown): it takes the table's filter;
    `getActive`'s doc said a settled Run dies where it fails `RunNotFoundError`; two wheres of
    the use cases declared again beside the repository's are aliases; the departure from
    `name-carries-its-role`'s Repository verbs (`getOne`, `getActive`, `move`) listed;
  - behaviour (Design, Strong, claimed, and the draft's own question): with `move` answering
    nothing, the 202 body after a refused send would show the Run's `updatedAt` as read, not as
    written. The Intent keeps behaviour, so a write answers what it wrote: `move` the Run as
    written, the chat's `update` its `updatedAt`. It departs from `write-names-its-rows`' form
    clause "returns nothing", which three neighbour repositories follow: put to the owner with
    the other option, a re-read;
  - tried in the probe before the owner is asked: one `insert` for both authors' messages
    (`repository-question-is-a-where`, form), which needs the input to say its author;
  - put to the owner: `RunStatement` and `ChatStatement` as statics of the repository files,
    which reverses item 8 of the Shape's "fix back" list and keeps the columns a move and an
    update write proven by unit tests;
  - a `Later` line: a read's row reaches the decode as `unknown` (Speculative).
  A second pass revises the draft and has the delta reviewed (`wf_231a91dd-5fc`: a `shaper`
  `opus high`, a Rules `reviewer` `opus medium`, a Design `reviewer` `opus high`).
- [N:ai] `L2.25 (OWNER)`, the same `implementer` (`opus medium`, 222,350 tokens in all its
  rounds): `UserRunLimiter.ensureBelowLimits` → `RunLimiter.ensureWithinLimits`, its file and
  key following. `make check` on it, run by the main session: exit 0, unit 89 files and 534
  passed, e2e 20 files and 127 passed. Past its brief by the main session's own check line: the
  roadmap's proposed usage facade `ensureBelowLimits` reads `ensureWithinLimits` too.
- [N:ai] The redraw's second draft and the review of its delta (`wf_231a91dd-5fc`, 588,532
  tokens): the probe on the tree of `45d97cfd62` type-checks whole, lints clean and passes 525
  unit cases (534 at its base); size 50 files +2239 −2436, production 21 files +553 −598. It is
  written into the Shape above as its Redraw, with what the second review and the owner's
  parts 80 to 89 decide under it. Ten findings: nine end as lines of that list; the tenth, the
  form of `RunSend`, waits for the owner after the step (part 89).
- [N:ai] Reviewed to L2.25 (the redraw, as a plan).
- [Q:ai] A chat deleted while the assistant replies: the summary is now asked and billed before
  the write dies, where today the summary's second read fails first and nothing more is billed
  (shown by a unit case on each side, `shape-L2-redraw/evidence/` under the scratchpad).
  Options: accept; or the reply's use case reads the chat again before the summary, one read a
  cut. Recommended: accept. Asked in chat; the code is built as drawn meanwhile.
- [A] 2026-12-22 (part 90): accept. "ok".
- [N:ai] `L2.27 (OWNER)`, an `implementer` (`opus high`, 311,096 tokens), the redraw built whole
  as one commit: 59 files, +2435 −2581. `make check` on it, run by the main session: exit 0, lint
  clean on 366 files, unit 88 files and 525 passed, e2e 20 files and 130 passed. The repository
  e2e, run for the first time, failed one case of 130, the chat's delete: its seed stored a
  user's message without a Run, which a read now refuses as it decodes; the seed gained the Run,
  the repository's SQL stood. The one-read case was seen red with a second `contexts.read`
  (the implementer's run: 2 failed, 20 passed). Its two `Assumed:` lines (a non-generic `move`
  with `Effect.as(to)`; the read pinned in the reply test's shared helper) the Rules pass tags
  `decided`.
- [N:ai] The review of `L2.27` (`wf_500fdc9d-404`, 8 agents, 1,217,489 tokens: Intent `opus
  medium`, Hunt `opus high`, three Rules `opus medium`, Design `opus high`, Outside `opus high`,
  a verifier `opus high`): no behaviour bug found in the production code, by reading; 15
  findings, the verifier's verdict on each. Fixed in the `REVIEW` round: `getActive` has no case
  that reads a `started` Run as active, where the reply's case pinned the status list before
  (Hunt, confirmed); the delete case compares the kept chat's messages by id alone, where it
  compared them whole (Hunt, confirmed); a double of the reply's test stores a set and reads it
  back, against `double-is-the-plainest-for-its-job` (Rules, strict, confirmed);
  `ChatStatement.update` states its type on the static, against `effect-function-form` (Rules,
  form, confirmed; a departure if TS2883 returns); `rowOf` and `defectOf` are declared in two
  model tests, against `test-support-lives-with-its-users` (Rules, form, confirmed); the
  message's `insert` picks its variant by a ternary on `author`, against
  `variation-by-a-closed-key-is-a-total-table` (Design, form, confirmed; the Rules pass's
  strict reading, that a third author would slip through, the verifier refuted: the narrowed
  input refuses it). A false line of `L2.27`'s message, "`UserChatController` calls `getOne`
  for every read" (its two lists call `selectMany`), is corrected in the `REVIEW` round's
  message. Refuted, with the lines quoted: the glossary's "writes the cut's summary" (the entry
  uses "write" for composing the text); the Outside pass's reading of two rows of this file.
  Already decided: the read's row reaching the decode as `unknown` (in `Later`); the form of
  `RunSend` (part 89). To `Later`: two Design candidates, below.
- [N:ai] Reviewed to L2.27.
- [N:ai] The owner's question on the domain's `ChatContextBuilder` (part 91) went to a
  `reviewer` (Design, `opus high`, 75,514 tokens): the class holds three jobs (a size in tokens,
  where to cut, what is sent), the third sharing no line with the other two, and no caller uses
  all three; split recommended. The owner pointed at `ChatContextSummariser` as the example
  (part 92) and took the main session's reading of it (part 93). The change adds a unit, so it
  is big: built as a round of its own, its review gathered with the changes after it and asked
  at the step's close.
- [N:ai] `L2.29 (REVIEW)`, the implementer of `L2.27` (`opus high`, 167,829 tokens for this round
  and the next): five of the review's six findings fixed. The `getActive` case moves its Run to
  `started` and reads it back, seen red with the read narrowed to `queued` (the implementer's
  `make test-e2e`: 1 failed, 129 passed, `RunNotFoundError`); the delete case compares the kept
  messages whole; the cut case's double answers by script and the case asserts the second
  read's where (that double predates `L2.27`, and ends the roadmap's line on it, cut in this
  round's records); `rowOf(schema)` and `defectOf` are declared once in the shared support; the
  message's `insert` picks its variant by `Match.discriminatorsExhaustive('author')`, no cast.
  Kept: `ChatStatement.update` states its type on the static, as the type checker refuses it on
  the generator too (`chat.repository.ts(33,19): error TS2883`, type-fest's
  `_RequireAtLeastOneOfOne` unnameable): a departure from `effect-function-form` (form) that
  L3 ends, as a detail of the clause or by a set type the checker can name.
- [N:ai] `L2.30 (OWNER)`, the same implementer: the domain's class split in three as the owner
  took it (parts 91 to 93): `ChatContextBuilder` (`summaryLead`, `build`), `ChatContextCutter`
  (`keepShare`, `buildTokensSize`, `splitToCompact`, `cut`), `ChatContextPolicy` (`cutShare`,
  `buildUsageTokensSize`, `isOverLimit` over the usage). Their cases: 19 before (16 and 3), 19
  after (2, 13 and 4). No rule refused `cut` or `Cutter`. No review read this round yet: it is
  listed at the step's close.
- [N:ai] `make check` on `L2.30`, run by the main session: exit 0, lint clean on 368 files, unit
  89 files and 525 passed, e2e 20 files and 130 passed.
- [N:ai] The main tree's stage was reset once by the main session (`make reset`, exit 0: 20
  resources removed), as part 57 allows, after the repositories' rewrite and before the owner
  plays the app; `make app-start` follows it.
- [N:ai] The app runs from the main tree on the reset stage (`make app-start`: 30 resources made;
  the web answers 200, the api's `/chats` 401 without a user secret). The step's draft PR is
  #161, into `refactor/chat-domain-unions`, opened on the owner's word (part 95); two facts of
  its first description were false and are corrected in it (a "migration of the stored
  statuses", where the one init migration is regenerated; a dependency "returning", where
  `application/package.json` and the catalogs are unchanged).
- [N:ai] `L2.32 (OWNER)`, the same implementer (`opus high`; 230,139 tokens for its rounds
  `L2.32` to `L2.34`): `RunSend` is a `Context.Service` over `RunRepository`, the ask's and the
  retry's use cases take it from the context, their tests run the real service over the
  recorded repository (`unit-test-doubles-only-its-boundaries`). No static of the module takes a
  repository as an argument any more (`git grep "Repository\['Service'\]"` over its production
  files: nothing).
- [N:ai] The review of `L2.30` and `L2.32` (`wf_33a5a510-bb4`, 5 agents, 661,890 tokens: Intent
  `opus medium`, Hunt `opus high`, Rules `opus medium`, Design `opus high`, a verifier `opus
  high`): no change of behaviour and no bug found; seven findings. Fixed in `L2.33 (REVIEW)`:
  `Types.Simplify` on an inline parameter type, written twice (`effect-module-for-the-shape`,
  form; one alias `ContextUsage` now); a row field of the policy's case that only titled it.
  Corrected in `L2.33`'s message: the per-file case counts of `L2.30` and `L2.32` named no
  command. Tagged `decided` by all three passes that read it: `failOnRefusal` as a plain arrow
  with no span of its own (`effect-function-form`'s Applicability leaves a function that returns
  a function outside the rule). Confirmed as built, no change: `isOverLimit` over the usage;
  `RunSend` as a service. Put to the owner as a `[D:ai]`, since its fix changes what cases go
  through: the cutter's `buildTokensSize` and `splitToCompact` exported while only their class
  and its test read them (`business-rule-is-pure`, form). He took the fix (part 96).
- [N:ai] `L2.34 (OWNER)`: `keepShare`, `buildTokensSize` and `splitToCompact` are unexported
  pieces beside `ChatContextCutter`, whose one static is `cut`; every case goes through `cut`.
  13 cases became 11: two pairs that set the same messages and limit and expected the same
  answer are one case each, and the Run with no size is a table of three statuses where one was
  covered. The implementer broke each piece once and saw a case go red for each (a failed Run's
  size counted: 1 failed; `keepShare` 0.4: 2; the tail comparison flipped: 7; the output's
  tokens dropped from the size: 4 and 3).
- [N:ai] `make check` on `L2.34`, run by the main session: exit 0, lint clean on 368 files, unit
  89 files and 523 passed, e2e 20 files and 130 passed. `L2.33` was checked by its implementer
  alone before `L2.34` was built on it; this run covers both.
- [N:ai] Reviewed to L2.33. Read by no review: `L2.34`.
- [N:ai] `L2.16 (REVIEW)` and `L2.17 (OWNER)`, one `implementer` (`opus medium`, 181,159 tokens):
  the three fixes of the bodies' review, each new case seen red on the code broken for a moment
  (the implementer's claim), with a recorder `recordChatReads` in the module's test support;
  then the chat's context in `domain/chat-context/` (its model, policy and tokenizer; four
  renames, no cycle). `make check` on `L2.17` with this round's lines, run by the main session:
  exit 0, unit 89 files and 534 passed, e2e 20 files and 127 passed.
- [N:ai] The redraw for parts 97 to 109 (2026-12-23). Three options for `RunRepository` came
  first, by a workflow of six agents (`opus`: a fact sheet and a rules check at `medium`, three
  options and a type probe at `high`; 1,128,938 tokens); the owner took none whole and set the
  form himself (part 99). One `shaper` (`opus high`, 550,812 tokens over two passes) drew the
  redraw, each claim that something compiles probed by `effect-tsgo -b application` on untracked
  files it removed. Its review ran before the owner read it: Rules (`opus medium`), Design
  (`opus high`), a refuter of its unverified claims (`opus high`), then one verifier of their
  findings (`opus medium`); 591,587 tokens. Applied from it: an update's where is keyed by the
  id alone; `getOne` requires `status` once its type is narrowed; the order option and the
  where names went to the owner (part 107). The Intent's sentence on a Run's write stands as
  written until the owner answers the text of Decision 1.
- [N:ai] A sweep of the repository for other signatures a type parameter would serve (part 109's
  "Look if you could apply it to others"; six agents, `opus high`, 1,236,133 tokens): one of
  seven candidates stands, `ChatAssistantError<K>` in place of three copies of one alias
  (`services/chat-context-summariser.ts:15`, `use-cases/reply-to-message.use-case.ts:31`,
  `use-cases/title-chat.use-case.ts:20`), which the owner took as a round of its own after the
  two of the repositories (part 110: "ok"); it is `L2.39`.
- [N:ai] `L2.37 (OWNER)`, `L2.38 (OWNER)` and `L2.39 (OWNER)`, one `implementer` (`opus high`,
  339,002 tokens): the renames (`0a0a4e7d27`, 20 files), the generic repositories
  (`bba0f3c631`, 32 files; its tests written first and seen red, 13 of 133 e2e and 36 of 172
  of the chat's unit cases, the titled chat's insert refused by the type check alone), and one
  exported `ChatAssistantError<K>` (`61791a45d6`, 4 files). `L2.38` is `:sparkles: feat`: an
  insert takes any variant's fields and a read of many orders only on its caller's option.
  `make check` on `L2.39`, run by the main session: exit 0, lint clean on 366 files, unit 87
  files and 517 passed, e2e 20 files and 133 passed.
- [N:ai] The review of `L2.37` to `L2.39` (Intent, Hunt, Design and one Rules pass at
  `opus high`, the other Rules pass and the verifier at `opus medium`, Outside by the
  `code-review` skill at `high`; 1,160,558 tokens): 21 findings, 15 confirmed, 1 refuted (a
  message's insert answering fields its value lacks: it spreads the caller's fields), 2
  duplicates, 3 already `Later` lines. No bug in a run. Fixed in `L2.40 (REVIEW)`
  (`38360448a4`, the same `implementer`, 360,777 tokens): the `WORKAROUND(no issue):` marker
  on two notes of `run.repository.ts`; "in no stated order" in the docs of both `selectMany`;
  an e2e case that an update writes neither `createdAt` nor `userMessageId` (seen red on a
  throwaway edit; its `id` part never seen red); three false lines of `database.md`, three
  moved anchors of `roadmap.md`, the order of a test file's parts, and the evidence two earlier
  messages lacked. Put to the owner and taken (part 115): `RunWhere` requires the chat and the
  user (`argument-shapes-derive-from-the-model`, strict); `update` answers the variant it
  wrote; the Intent's sentence says what the types give. `make check` on `L2.40`, run by the
  main session: exit 0, unit 87 files and 517 passed, e2e 20 files and 134 passed.
- [N:ai] `L2.41 (OWNER)` (`1ac60b524e`, the same `implementer`, 193,408 tokens): `RunWhere`'s
  chat and user required (`getOne({ id })` is TS2345), and `update<T extends Run>` answering
  the row `.returning()` gives, decoded by `Run.cases[set.status]`; `insert` decodes by
  `Run.cases[fields.status]`, the refine left to `getOne`. `Assumed:` the recorder's `update`
  answers `Run.makeEffect({ ...set, updatedAt: epoch })`. It bends the form clause "it returns
  nothing" of `write-names-its-rows` on the owner's word; its cost, which the commit's message
  leaves out: the three repositories' updates answer three ways (a Run its Run, a chat its
  time, a price nothing) until L3 settles the rule, and a Run's update returns and decodes its
  whole row. `make check` on `L2.41`, run by the main session: exit 0, lint clean on 366 files,
  unit 87 files and 518 passed, e2e 20 files and 134 passed.
- [N:ai] Three read-only surveys for L3, none of them a change (2026-12-23). The other modules
  held to nine lessons of the redraw (seven agents, `opus high`, 1,427,947 tokens): 33
  candidates, 7 stand, each read and none compiled; they are `Later` lines here and a section
  of the roadmap (part 112). Effect's code style at the pin, after part 114 (eight agents,
  `opus`, 1,514,004 tokens): at 4.2.1 `Effect.if`, `unless`, `loop` and `iterate` are gone and
  the v4 pages write a plain `if` in a generator; of 84 sites in production code a match is
  clearer at 4, the same at 15 and longer at 27, a control-flow operator clearer at none, and
  a flatter generator clearer at 11; no pinned tool tells a table from a match. The main
  session's recommendation (a total match for a choice of behaviour, a table for data, an `if`
  for a choice of two, a flat generator, no new check) the owner took (part 128). The DDD
  building blocks of the three pages of part 119 against the chat module and the rules (four
  agents, `opus`, 634,636 tokens): five of the guide's claims are held already, six rules are
  drafted new, one rewritten, six pulls between the guide and the owner's decisions named with
  their cost, Event Sourcing does not fit, and five choices are the owner's; it is L3's input.
- [N:ai] `L2.42 (REVIEW)` to `L2.44 (OWNER)`, the same `implementer` (`opus high`, 257,842
  tokens): the review of `L2.41` settled (`7eddb08418`: an e2e assert that an update answers
  the stored row, seen red on the repository answering its set, 5 of 134; one `readQueued`;
  the recorders' docs); the ask's transaction answering `{ message, chat }` with
  `MessageAsk.queue` (`aaa72837ff`, parts 120 and 126); the controller taking a where
  (`eeb5b1f9fd`, parts 121, 127, 128; the type check refused all 15 old calls of its test).
  `make check` on `L2.44`, run by the main session: exit 0, lint clean on 366 files, unit 87
  files and 519 passed, e2e 20 files and 134 passed.
- [N:ai] The review of `L2.42` to `L2.44` (four passes and a verifier for each, `opus`, 653,634
  tokens): no bug; 5 findings, 4 confirmed, 1 refuted (`UserChatFields` picked from the model,
  which the rule allows where the variants hold the field alike). Fixed in `L2.48 (REVIEW)`:
  the ask's local `answered`, the main session's working name and a word the module keeps for
  the assistant's reply, is `userMessage`; two places of `database.md` by pattern, not by
  instance, written so on the main session's own brief; the `queue` case in values; `L2.43`'s
  false reason for the order of `queue`'s arguments corrected in the message.
- [N:ai] `L2.45 (OWNER)` to `L2.50 (OWNER)`, the same `implementer` (190,182 and 207,691
  tokens): a message's read narrowed by its author (`4f6a117857`; the generic where compiles
  only with the widening the Run's read has, a second `WORKAROUND(no issue):`); the reply from
  the user's message and its Run (`3c81071fb9`, 11 files; the read seen as one SQL statement
  in a query log; 25 of 25 cases red on the old body; a message gone with its chat is now
  skipped as `MessageNotFoundError`); the Run's read by its user message removed
  (`b1147ef896`); `L2.48 (REVIEW)` (`2ac477fe2d`); `ChatFactory.title`, `ChatFactory.cut` and
  `ChatContextFactory.compact`, `ChatSet` moved beside its factory (`11f0d1d51b`); the ask's
  transaction as a step (`43ef65deb5`). The step is `queueRun`, not the `queueMessage` the
  owner said "ok" to: the glossary keeps "queue message" for a queue's, and the implementer
  took the Run's verb; the owner was told. `L2.50` also gave `completeRun` its span, as
  `effect-function-form` gives a status move. `make check` on `L2.49` and on `L2.50`, run by
  the main session: exit 0, lint clean on 370 files, unit 89 files and 530 passed, e2e 20
  files and 134 passed.
- [N:ai] The review of `L2.45` to `L2.49` (five passes, two of them hunts, and a verifier for
  each, `opus`, 1,061,105 tokens): no bug; the newest Run of a message checked active reads
  the same Run as the old read of its active Run under each interleaving walked (an event
  twice, an old event after a retry, two workers, a retry between the read and the write).
  16 findings, 14 confirmed, 2 refuted. Fixed in `L2.51 (REVIEW)` (`75879ab044`, 227,249
  tokens): the glossary's line on the active Run said more than the code holds;
  `TitleChatWhere`, an alias of the repository's where, had taken its new `author` key and is
  a pick of its own again (`title({ author: 'assistant', … })` seen refused, TS2353); a
  recorder's unused `reads`; the reply's refusal as one case; a paragraph of `database.md` by
  pattern; and in the message what `L2.46` left out: `RunStartOutcome.Started` holds `from`
  alone, so of the act's two arrows one takes its factory in the domain and one in the use
  case, on the owner's form `startRun(queuedRun)`. `make check` on `L2.51`, run by the main
  session: exit 0, lint clean on 370 files, unit 89 files and 529 passed, e2e 20 files and 134
  passed.
- [N:ai] Reviewed to L2.49. Read by no review: `L2.50` (the ask's step, 22 lines of the use
  case, its 11 cases unchanged) and `L2.51`.
- [N:ai] The shapers of this round's redraws, each `opus high`, none of their probes left in the
  tree: the ask's answer (157,326 tokens), the controller's arguments (189,722), the reply's
  steps in two passes (255,343: the first draft passed a key, which the owner did not take),
  `domain/services` (251,558: a folder would change no body; 8 of the domain's 21 statics are
  of one model, 7 join two, 6 sort either way), and the ask, the retry, the title and the four
  services for steps and matching (172,813: one step, no match).
- [N:ai] Rounds of 2026-12-23 after the record `L2.52`, each built by the implementer and green
  under `make check` run by the main session: `L2.53` (`a745a52046`, the reply's where by
  `id`; lint 370 files, unit 529, e2e 134), `L2.54` (`4d79a58e54`, the tokens limit a
  constant of the domain) and `L2.55` (`d3c5426a43`, usage counts at least 0; unit 537),
  `L2.56` (`f00801b32d`, `ChatAsk`), `L2.57` (`40e2781cbd`, `ChatRetry`) and `L2.58`
  (`7e3345a939`, the cut's decision; lint 368 files, unit 88 files and 534, e2e 20 files and
  134). The implementer's resumes: 249,650, 310,801 and 230,677 tokens. Before `L2.55` it
  counted the stored Runs with a negative count on this tree's stage: none, of no Run with a
  usage at all; no deployed stage was counted.
- [N:ai] What was drawn before those rounds, each read-only and `opus high`: the ask without
  `MessageAsk` (one shaper, 242,973 tokens: five variants, four compiled in a probe that was
  removed; the transaction opens a bare `BEGIN` and the chat's read takes no lock); the value
  objects of chat and identity (five agents, 923,523: of 22 candidates five are worth one,
  and its refutation turned down a brand for the tokens limit); the places where rules are
  applied together (four agents, 585,314: of 23 sites one new unit in chat, the context's
  cut, and the default price of usage turned down as a wrapper).
- [N:ai] The review of `L2.50` to `L2.58` (five passes, two of them hunts, and a verifier for
  each, `opus`, 1,533,323 tokens): no bug; under two asks, an ask and a retry, and two
  retries at once the outcomes are those of the code before, the active Run's index refusing
  the second insert. 26 findings, 20 confirmed (most of them one finding met by several
  passes), 6 refuted. One is the owner's: the retry's read before its transaction, where his
  words name the ask. The others are texts: doc lines the range left false or wrote by
  instance, a doc comment's false premise, three statements of earlier messages (`L2.55` left
  out that a stored negative count also kills the chat's reads and its user's list; `L2.56`
  misread `argument-shapes-derive-from-the-model` and called `AskableChat` a type only the
  check makes), and this file's own Intent, Knowledge and Later lines, rewritten in this
  record. A mistake of the main session: it twice told the owner that a later fix of the
  race by `SELECT … FOR UPDATE` was a cost of the read before the transaction, a fix
  `concurrent-rule-is-a-guard-in-the-write` forbids; the implementer found it in `L2.57`.
- [N:ai] The rounds `L2.61` to `L2.69`, each one commit of the implementer (`opus high`: the
  rounds turn on interruption, a refused send and the limits) on the owner's word, each
  checked by the main session's own `make check`, exit 0: `L2.61` (`837a04d853`, a chat's
  set written at the call, `ChatFactory` gone), `L2.62` (`1b0efa4c3d`,
  `MessageReply.buildMessageFields`, `MessageFactory` gone), `L2.63` (`392d4cc9f6`, the
  ask's step `createMessage`), `L2.64` (`82fa3e56c6`, the reply's answer decoded in its
  adapter, `AssistantReply` gone; lint 362 files, unit 85 files and 530, e2e 20 files and
  134), `L2.65` (`50d9511e39`, `RunSend` gone), `L2.66` (`4c5bb44deb`,
  `SchemaUnion.toTagged`), `L2.67` (`70cc2af9ba`, the limits as a line), `L2.68`
  (`16fe100eb1`, 409 before 429; lint 362 files, unit 85 files and 533, e2e 20 files and
  134) and `L2.69` (`aa91b1c28a`, `withStartedRun`; the same counts). The implementer's
  resumes: 247,523, 261,619, 280,590, 285,724 and 323,857 tokens up to `L2.64`, then 188,699
  (`L2.65`, `L2.66`), 260,183 (`L2.67`, `L2.68`) and 285,188 (`L2.69`). Seen red: the two
  refusal cases with the guard or the cause changed (`L2.65`); the helper's test over
  Effect's plain pipe, TS2339 on `json` (`L2.66`); both interrupt cases without
  `Effect.interruptible` on the limits' line (`L2.67`); both order cases before the move
  (`L2.68`); eight of the reply's cases with the step's `Effect.onError` tail dropped
  (`L2.69`).
- [N:ai] The rounds `L2.70` (`b773f052e4`, `SchemaField.alwaysNone` in `packages/schema`,
  its refusal now `Expected null, as this variant never fills the column`; seen red against
  the unannotated field) and `L2.71` (`fb5191b17f`, `Schema.Natural` for both copies of
  `NonNegativeInt`, the usage module's included, `openapi.json` byte-identical), one resume
  of the implementer, 322,521 tokens; the main session's `make check` on `fb5191b17f`: exit
  0, lint 364 files, unit 86 files and 537, e2e 20 files and 134. Two flaws to carry:
  `L2.71`'s message has one body line of 111 characters, past the width, left as committed
  (the lab's squash keeps none of it); `SchemaField.alwaysNone` is a static where
  `operations-grouped-by-meaning` may ask a single fixed value to be a top-level constant,
  the implementer reading a schema built by the library's calls as no such value. `L2.72`
  (`3bd280fb8e`, the main session's, a rename over three files on the owner's parts 183 to
  187: `SchemaField.Never`); its `make check`: exit 0, the same counts.
- [N:ai] What was drawn before those rounds, each read-only and `opus high`, a refuter or a
  checker in each: the layers' form (4 agents, 489,470 tokens: statics on the service's
  class are Effect 4's form, no `*Live`); where a value is made (5, 966,435: of 122 sites 30
  are business facts; two tiers taken, part 177); `RunSend` (4, 688,208: his three objections
  true; the inline catch keeps behaviour); the limits' wrap (4, 678,960: one production
  holder; the line stays interruptible, which the first design missed); `AssistantReply`
  (1, 198,709: no domain model); the models and their unions (4, 819,333: probes compiled
  outside the tree; `extend` cannot narrow a base's column; the refuter showed two forms the
  design called worse compile correctly, so the form was put to the owner as his); the Runs
  under the queues (4, 803,920: a package knows no app; only the handling half stood, as a
  step); the home of helpers (4, 692,230: four real repeats, one in the module; the drafted
  rule restated five others and shrank to one Applicability line); Effect's patterns for the
  reply's step and the always-none field (3, 443,347: no construct beats the tail by
  `Effect.onError`; `Schema.Natural` is the built-in for a count). The Shape of L3 was drawn
  at `82fa3e56c6` (8 agents, 1,612,962) and is held until the code settles. Mistakes of the
  main session, each corrected in its next message to the owner: it reported "every reshaping
  becomes a named helper" and "every alternative form of the model is worse" before their
  refutations came back; it drew the limits' line under `Effect.uninterruptible`; it called
  the title's guard in the use case a bend of `business-rule-is-pure`, where
  `concurrent-rule-is-a-guard-in-the-write` places it at the caller.
- [N:ai] The review of `L2.61` to `L2.71` (five passes, two of them hunts, and a verifier for
  each pass that found anything; nine agents, `opus`, 1,268,956 tokens): no bug; the hunt over
  the reply, the adapter and the models found nothing. Of 31 findings 9 were confirmed, 13
  confirmed in a smaller form, 7 refuted, 1 already known and 1 left to the owner's word. One
  touches behaviour: since `L2.67` a request aborted while the ask or the retry reads or
  checks its chat stores nothing and sends nothing, where the use case's own read ran on
  before, as the limits' interruptible line raises a pending interrupt; shown by a stand-in
  probe, harmless, kept on the owner's "ok" (part 192) and held by a case of each use case.
  The others are a missing case (the ask's lost race after a refused send), two doc comments,
  four doc lines, statements of three commit messages to correct in the PR's description, and
  this file's own Intent and Later lines, corrected in this record. Fixed by the implementer
  in `L2.74` (`5c369f9c66`, three cases and the flows' docs; probes: the ask's catch without
  its guard failed 3 cases, the limits' lines without `Effect.interruptible` 4) and `L2.75`
  (`ca2c5c8497`, two doc comments and four doc lines), 346,078 tokens; the main session's
  `make check` on `ca2c5c8497`: exit 0, lint 364 files, unit 86 files and 540, e2e 20 files
  and 134. Left as `Later` lines: the helper's test that checks the library, its second
  `Object.assign`, the doubles copied in two test files.
- [N:ai] The description of PR #161 (a writer, a checker and the writer again; three agents,
  `opus`, 515,306 tokens): the checker read about 85 statements and all 62 permalinks against
  `80cff8a2f5` and found 14 inexact ones (a guarantee stated for the retry that holds for the
  ask alone, a `tapCause` probe cited from the wrong source, a part number, two links that
  covered half of what they claimed); all 14 fixed. The main session then brought the text to
  `6c35d4015f` (the links' sha, the counts 78 commits and 10,879 insertions, the step's name
  `withRun`, the rounds `L2.77` and `L2.78`) and published it by `gh pr edit 161`. Its
  section "Corrections of earlier commit messages" holds the six false or incomplete
  statements of pushed messages (two of `L2.67`, `L2.66`, `L2.70`, `L2.71`, `L2.65`).
- [N:ai] `L2.77` (`8595c173f9`, the main session's own commit): `withStartedRun` renamed
  `withRun` in the use case, its span's name and the README's tile. `make check` on its
  tree: exit 0, lint 364 files, unit 86 files and 540, e2e 20 files and 134.
- [N:ai] The lab skill's modes (part 196; two researchers, a shaper, a refuter, the shaper
  again; five agents, `opus`, 959,248 tokens): the skill's text already lets a step with no
  new unit run whole, and what made L2 slow was a round for each of the owner's words, not a
  review a round (at least 8 code reviews over 60 rounds that changed code). Of the 74 gaps
  between L2's commits 55 were under 10 minutes, 216 of about 615 active minutes together,
  the most a larger batch can save. The main session's own `make check` after each round ran
  about 40 times and caught nothing the implementer's had not; a Shape's review caught 4
  design errors before code, and one review confirmed two weakened tests. The refuter
  overturned the draft's claim that reviews were per round, one of its two "catches" of the
  implementer's gate, a saving of 8.56M tokens that was the owner's design research, and its
  procedure to cut a finished build into commits (a stash in effect, with a window in which
  the work lives only in a patch). Recommended after it: one default, a step built whole by
  one `implementer` run that commits each unit as it turns green, a skeleton proposed only
  after a signal, the owner's words mid-build gathered into one list; the skill 420 to 426
  lines, no rule changed. Unverified, among others: that a background implementer lets the
  owner's words reach the main session mid-build, and the ~1,000-line point at which a Hunt
  or Rules pass is split.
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
- [N:ai] The modes' change as applied, reviewed before its commit (two reviewers, `opus`,
  259,714 tokens): "not safe to commit as it stands". The diff itself held, but lines it did
  not touch pulled against it: the hand-back asked for a clean tree while the main session
  writes Notes during a build; rail 1, the markers' move and a merge forward still acted on
  the tree mid-build; nothing said what follows a `BLOCKED:` report after some commits, or
  a word that voids a build; the source rule of Rounds asked `(OWNER)` or `(REVIEW)` of a
  build's second commit; a micro lost `run`'s hand-back checks; the `implementer` swept for
  leftovers once before its report and checked the tree after its last commit only, so a
  unit's commit could miss its docs or a file (`one-change-per-commit`, strict); the owner's
  part 209 had an upper bound and no line of its own. All 24 findings are applied in
  `L2.82`, one in another form: his gathered words are built in one run, each unit of
  meaning a commit with `(OWNER)`, not as one commit, which the same rule's "one unit of
  change and meaning" asks. The skill 420 to 450 lines, `implementer` 81 to 89, `shaper` 41
  to 42. No lab step has run under the new text yet.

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

## Later

- The writers through the repositories:
  - which rules: `one-owner-per-record`, `module-flow-in-its-own-service`, `one-unit-per-actor-and-aggregate`;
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
- The move table becomes typed factories (`status-move-is-a-checked-transition`). Open, ends in L3.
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
- `hasAuthor` (`infra/data/message.repository.ts`) and `hasStatusIn` (`infra/data/run.repository.ts`) are one idea over two unions, one taking a value and one a list. Open; a `.util` by part 180 if a third appears.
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
  209) and landed as `L2.82`, with the review's fixes on top of that diff. Open: the replays'
  question; and what no run has shown yet: that the owner's words reach the main session
  while an `implementer` builds in the background and that it can then be stopped, and the
  ~1,000 changed lines past which a Hunt or a Rules pass is split. L3's code pass is the
  first step built this way: its Notes say what held.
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
- A where of the id and the status read counts as "the record as read" (Decision 1's detail): which rule: `status-move-is-a-checked-transition`; where: `run.repository.ts` `update`, `reply-to-message.use-case.ts` start, complete and onError, the ask's and the retry's `catchTag('QueueError', …)` (`run-send.ts` until `L2.65`); status: open, ends in L3.
- Where names `<Models>Where` and `<Model>Where` (owner, part 107.3): which rule: `argument-shapes-derive-from-the-model`'s form clause "the type names" (`<Model>Where`, `<Model><Method>Where`); where: `RunsWhere`, `RunWhere`, `MessagesWhere`, `MessageWhere`, `ChatsWhere`, `ChatWhere`; status: open, ends in L3.
- An order passed as the kernel's named value (`SelectOptionsOf` with `EntityOrder`): which rule: `storage-crossed-in-one-place`, whose Applicability "A value already in the storage's own types … crosses nothing" reads two ways; where: `message.repository.ts` and `chat.repository.ts` `selectMany`, `chat-context-reader.ts`, `user-chat-controller.ts` `listChats` and `listMessages`; status: open, ends in L3 (a detail to that rule).
- A generic that carries the argument's variant to the answer (owner, part 109): which rules: `overloads-are-call-signatures` and `argument-shapes-derive-from-the-model`, beside which a rule line would sit; where: `RunRepository.insert`, `RunRepository.getOne`, `MessageRepository.insert`; status: open, ends in L3.
- `status: []` renders a filter that matches no row (`getOne` not found, `update` dies; the refuter's reading, not run): which rule: `behaviour-only-as-asked` (whether the type should require a non-empty list); where: `RunWhere`, `RunUpdateWhere`; status: open, ends in L3.
- A read by message in statuses other than the active ones answers any one of several Runs (no order in `getOne`): which rule: `repository-question-is-a-where`; where: `run.repository.ts` `getOne`, the `userMessageId` member of `RunWhere`; status: open, ends in L3.
- An update whose where leaves out `status` compiles unguarded: which rule: `concurrent-rule-is-a-guard-in-the-write`; where: `RunUpdateWhere`; status: open, ends in L3.
- The Move form and `<Model>Store.update(…, <Model>Move…)`: where: `application/CLAUDE.md:51-54`; status: open, ends in L3.
- The `<Name>Statement` and entity lines: where: `application/CLAUDE.md:73-75`; status: open, ends in L3.
- A repository's where by `Keyed` and the codec lines: where: `application/CLAUDE.md:88-97`; status: open, ends in L3.
- `RunRepository.update` takes any `Run` under any id and guard: a hand-made variant (`new CompletedRun({ ...queued, … })`) and a where whose id is not the set's both compile (the review of `L2.37` to `L2.39`, shown by a type probe): which rule: `status-move-is-a-checked-transition`; where: `run.repository.ts` `update`, `RunUpdateWhere`; status: open, held by review on the owner's word (part 115), ends in L3 as that rule's detail.
- The generic that carries the argument's variant now also binds `RunRepository.update` (`L2.41`), a place the line above on generics does not list; and a Run's update answers its Run where a chat's answers its time and a price's nothing: which rule: `write-names-its-rows`' form clause "it returns nothing"; where: `run.repository.ts`, `chat.repository.ts`, `application/supporting/usage/data/llm-price.repository.ts`; status: open, ends in L3.
- `ChatRepository.update` cannot answer a `Chat` from its statement: `Chat.run` is filled by the read's `withNewestRun`; a second read, or a decode without the newest Run, would. Where: `chat.repository.ts`, `controllers/user-chat-controller.ts` `renameChat`; status: open, from `L2.41`'s implementer.
- Three types repeat one derivation, the insert variant's input but what the repository mints: `RunFields`, `MessageFields`, `ChatFields`; one type beside the codec would hold it once. Speculative, from the Design review of `L2.37` to `L2.39`. Open.
- `LlmPriceStatement.setColumns` is the one hand-kept list of an update's columns left: a field added to `LlmPrice`'s update variant would be dropped by `Struct.pick` and still answered as written (read, not run). Way out: `.set(Struct.omit(set, ['id']))`, as the chat's updates. Which rules: `one-source-per-fact`'s Applicability "a narrower list a lower layer keeps as its own check", `application/CLAUDE.md:88-90`; where: `application/supporting/usage/data/llm-price.entity.ts`, `llm-price.repository.ts`; status: open, ends in L3 (the sweep, part 112).
- A where type accepts a whole record held in a variable, since only a fresh literal is checked for extra keys, so the strict clause "a caller writes the filter as a literal … never a whole record" of `argument-shapes-derive-from-the-model` is held by review alone. Way out: a kernel type `WhereOf<Model, W>` that refuses every other field of the model, after a probe under `exactOptionalPropertyTypes`. Where: `kernel/data/data-where.ts`, the where types of the chat, user and usage modules; status: open, ends in L3 (the sweep, part 112).
- `encodeRow` (`packages/testing/schema.test-util.ts`) is documented as a stub of a repository's `selectOne`, and each of its four callers, all in the chat module's tests, calls its thunk at once for a row to decode; the repositories now read by `getOne`. Its form, or its removal, is open (the sweep, part 112).
- Effect's code style in the rules (part 114): `variation-by-a-closed-key-is-a-total-table` asks for a table where the owner asks for a match; `effect-module-for-the-shape` and `invariant-lives-in-the-schema`'s subset test meet it. The survey's drafts and its eight choices go into L3's Shape. Status: open, ends in L3; the code of the other modules by changes after the lab.
- DDD's building blocks in the rules (part 119). Status: open, ends in L3, after the survey.
- Two anchors of `docs/knowledge/roadmap.md` were off before this step and stay so: `ask-message.use-case.ts:92` (`layerNoDeps` is at `:102` since `L2.67`, and that roadmap item's "an ask with no limits" no longer holds: see the moot items) and `kernel/data/relations.ts:8-22` (`defineRelations` spans `:15-32`). Open.
- A user message whose Run failed, followed by a new ask, reaches the language model merged with it in one user turn: the context reader reads every message of the chat in creation order (`services/chat-context-reader.ts`), the adapter maps each to a prompt message of its author's role (`infra/adapters/chat-assistant.llm.ts` `buildMessage`), and Effect's Anthropic adapter at the pin groups consecutive messages of one role into one provider message (`groupMessages`). The system prompt says "Answer the last user message"; how the model weighs two texts in the last turn is unverified, no live call made. Ways out: a line of the system prompt that names the last text of a merged turn (it changes the cached prefix once), or the builder leaving out a user message whose Run failed and which another follows (a product rule). Status: open, after the lab, with a test against a live model, on the owner's word (part 132).
- `RunRepository.getOne<S>` narrows by statuses no caller passes since the reply reads its message (`L2.46`, `L2.47`): the type parameter, `RunStatusWhere`, `hasStatusIn`, the refine and its `WORKAROUND` serve no reader, and `MessageRepository.getOne<A>` (`L2.45`) copies the form for the author, a second conditional where and refine. The review of `L2.45` to `L2.49` refuted it as dead code and kept it as a design line. Which rule: the generics line above, `minimal-inside-each-unit`; where: `run.repository.ts`, `message.repository.ts`; status: open, ends in L3 with the generics' rule.
- ~~`ChatFactory.title` and `ChatFactory.cut` answer the wide `ChatSet`, where `RunFactory` and `MessageFactory` answer the narrow instance of their write's input: a `title` that answered `{ context }` would compile. Way out: `ChatSet<K>`. Worth exploring, from the Design review of `L2.45` to `L2.49`; unverified by a compile. Open.~~ Closed by `L2.61`: the factory is gone, on part 163.
- The title's read takes a message of either author (`title-chat.use-case.ts`), where the reply narrows its read to the user's since `L2.45`; narrowing it changes behaviour. Open, the owner's call.
- `RunStart.decide` makes the abandoned Run's next variant and leaves the queued Run's to the use case's `withRun` (`startRun` until `L2.69`) (`L2.46`, the owner's form): the Intent's line on an act names a factory for what comes next. Which line: the Intent's "An act … has a policy ensure the model and a factory make what comes next"; where: `domain/run/run-start.ts`, `use-cases/reply-to-message.use-case.ts`; status: open, ends in L3 as the Intent's line or the act's rule says which holds.
- ~~The ask's step is `queueRun(where, text)` and stores a message and its Run; the owner said "ok" to `queueMessage`. Open until he reads the name.~~ Closed by `L2.56`: `queueMessage`, on part 143.
- `L2.49`'s message has a body line of 81 characters; the squash body is the pull request's description, which wraps it.
- The chat read and checked before the transaction that writes:
  - which rule: `flow-commits-whole-or-writes-nothing`'s "A check over the aggregate the flow writes runs in the unit that writes it, and reads inside that transaction" (strict);
  - where: `use-cases/ask-message.use-case.ts` (the owner's part 143), `use-cases/retry-message.use-case.ts` (`L2.57`; the owner's part 161, asked after the review of `L2.50` to `L2.58` held that part 143 names the ask alone);
  - status: open, ends in L3 as a change of the rule's text or of the code.
- ~~The step `queueMessage` spells the glossary's "queue message", a queue's message (`one-concept-one-form`; the owner's name, parts 143 and 154). A reading cost only. Open, ends in L3.~~ Closed by `L2.63`: `createMessage`, on part 169.
- The chat's acts come in two forms: a domain service whose `ensureAllowed` and `build…Fields` the use case composes (`domain/chat/chat-ask.ts`, `chat-retry.ts`; parts 149 and 156), and one static that checks and makes (`domain/run/run-start.ts` `decide` over `RunPolicy.ensureActive`, `domain/message/message-reply.ts` `complete`; part 133). `ChatAsk` also holds the Policy kind's verbs (`ensure…`, `is…`), which `application/CLAUDE.md:51-54` and the glossary's Policy entry give to `<Model>Policy`; `decide` is a verb of no kind in `verb-marks-the-kind-of-work`. Which rule: `one-concept-one-form`. Open, ends in L3 with the definition of a domain service.
- The retry opens a transaction around its one insert (`L2.57`): a `BEGIN` and a `COMMIT` a retry, kept as `flow-commits-whole-or-writes-nothing` names no exception for a single write. Open, the owner's call.
- Docs for people that name a unit or a file a rename makes false (`one-home-per-requirement`): the map's exemplar table (`docs/knowledge/architecture.md`), the README's tiles (`.misc/readme`, `README.md`), `docs/knowledge/database.md`'s life-cycle diagram. `L2.56` to `L2.58` had to edit nine such lines and two images. Ways out: rewrite them by role or pattern, or an Applicability that makes the map and the tiles a home for code names. Open, the owner's choice.
- A cut over messages with no completed Run among them drops nothing, so it summarises every message, keeps them all and opens them with the new summary: the context grows (`domain/chat-context/chat-context-cutter.ts`; read in the code by the survey of domain services, not run; a limit of 150 in tests reaches it, production hardly can). A cutter case would show it. Open.
- ~~The order of an ask's refusals is written nowhere: with the active-Run limit at 1 and an active Run in the chat, the limiter's `RunLimitReachedError` comes before `RunActiveError` (`services/run-limiter.ts`, `use-cases/ask-message.use-case.ts`; read in the code, not run). Open.~~ Closed by `L2.68`: a chat's own refusal comes before every limit, the Runs' count among them, on part 177; each use case's doc says the order and two cases hold it.
- A count of tokens: since `L2.71` usage and chat read Effect's `Schema.Natural`; the kernel's `RunUsage` keeps `Schema.Int` and so accepts what they refuse. The next lab's, with the shared kernel's question (part 160).
- A message's text as a branded schema (about 14 signatures, every constructor fed a plain string, the summary's text in `ChatContextBuilder`): the next lab's, with the token counts and `Nanousd` (part 148).
