# Chat domain unions

Flow: lab

## Intent

[N:ai] Rewritten by the main session on the owner's word (`request.md`, part 55), from his parts
1 to 54, a later part over an earlier one.

The chat module states its rules in its types and tells its flows in the business's words:
- A Run is one of four variants by its stored status (`queued`, `started`, `completed`, `failed`). Each spreads one base list of the Run's columns: a column its status fills holds its value, one it never fills is always none.
- A message is one of two variants, by author, each with its Run: a user message its newest Run, an assistant message the completed Run that wrote it. A chat stays one model with its newest Run, if any.
- Each arrow of the life cycle is a factory named by the business's verb (`queue`, `retry`, `start`, `complete`, `fail` for a Run; `ask`, `reply` for a message). An act (`MessageAsk`, `RunRetry`, `RunStart`, `MessageReply`) has a policy ensure the model and a factory make what comes next.
- Code branches by a total match over a union, or reads a field of a variant known by type. A write of a Run takes a move the life cycle allows; any other does not compile.
- Every pure unit sits in `domain/`.
- The use cases in `use-cases/`, one per intention (`AskMessageUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase`, `TitleChatUseCase`), load the chat inside their transaction, decide, write, and send their events after the commit.
- `UserChatController` in `controllers/` is the user's one way in.
- Repositories that answer in rows, a row mapper per record, the queues and the adapter sit in `infra/`.
- The stores, `ChatAggregator`, `ChatState`, `RunState`, the table of moves, the entity files and `services/` go.

Users and operators see three changes. A chat on the wire carries its newest Run in place of `state`, and the UI derives the state from it. A Run serves only its variant's own keys: `assistantMessageId` when completed, never `failure` or `usage`. The status words change, `done` to `completed` and `generating` to `started`, words that fit any table of asynchronous work. The routes, the queues and their names, the refusals and their order, the limits and the stored text of a failure stay the same.

> "Move from field checks + Option/if to explicit DDD-style discriminated unions, factories, and exhaustive pattern matching so illegal states are unrepresentable. Preserve existing policies and behavior."

No-gos: No chat union; no message variants by status, and no `DraftMessage`. No events in the domain, no event sourcing, no port. No new table or column: the one change of the schema is the values of the Run's status, with its checks and the one `init` migration regenerated. No generic table of asynchronous work in this lab. No other module remodelled; a file outside the chat module changes only where the remodel needs it. No tests of types alone. No edit of a rule or a `CLAUDE.md` line before the code is accepted. No chat examples in the rules.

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
| L2 | The remodel in its final form, a skeleton round then its bodies: unions, factories, policies, acts, row mappers, inlined repositories, the four use cases, the controller as the one way in, `ChatState` out and the wire derived; the stores and `ChatAggregator` deleted · visible: `bun --bun vitest run --project unit application/core/chat/__tests__/infra/data` (a decode case per status and per author, from `runs.$inferSelect` and `messages.$inferSelect`); `bun --bun vitest run --project unit application/core/chat/__tests__/use-cases` (can ask, busy, can retry, not retryable, the start's two ends, the reply written, a rival settles the Run); `bun --bun vitest run --project unit application/core/chat/__tests__/controllers` (another user's chat not found); `make api-snapshot && make api-client-check`; `make test-e2e` (`chat.e2e.ts:92`, `:277`); `git ls-files 'application/core/chat/services/**' 'application/core/chat/**/*.entity.ts' 'application/core/chat/**/*.service.ts'` and `git grep -n "ChatState\|RunState\|ChatAggregator\|ChatMessager\|ChatMapper" -- application apps` print nothing | minimal | build | todo |
| L3 | The rules, the `CLAUDE.md` lines, `architecture.md` and the glossary, after the code is accepted · visible: `make doc-lint`; `make review-rules BASE=main`; then ask the owner about replays | minimal | build | todo |

`.claude/CLAUDE.md` is at 120 of 120 lines. L3 rewrites its `__e2e__/data/` phrase in place and adds no line.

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

## L2 — The remodel of the chat module, whole

### Notes

- [N:ai] State on 2026-12-22, saved a second time on the owner's word (`request.md`, part 53).
  The step's branch is not cut yet: it is cut from the lab's branch, which holds L1 since its
  PR #160 merged on the owner's word (part 58), CI green on its head. The Shape is
  not in this file yet. What exists, all outside the tree under the scratchpad named below:
  - `shape-L2-draft-3.md` (784 lines), the newest draft saved: life cycle, a matching inventory
    of 23 places, units by three groups (G1 `domain/`; G2 `infra/`, `apps/`, `packages/schema`;
    G3 `use-cases/`, `controllers/`, `__tests__/testing/`), seams, examples E1 to E16, the home
    of each of today's 125 test cases, the rounds (a skeleton S, then G1 and G2, then G3, which
    merges both), `Rules met by the shape`. It lacks parts 46 to 51 and still asks two questions
    the owner has answered (part 50);
  - its reviews, each finding decided and fixed in the draft or declined with its end:
    `shape-L2-design-{A,B}.md` (of draft-1), `shape-L2-rules-{1,2,3}.md` (of draft-2);
  - the `shaper`'s probe copy of the tree with the new production code, `shaper-L2/tree/`, and
    its probes' outputs, `shaper-L2b/`; the main session's probe of part 46's base Run,
    `owner-base/base.ts`.
- [N:ai] Draft-4 is with the same `shaper` (agent `ac9edf9d25770eb16`, `opus high`, continued by
  `SendMessage`), asked for three things: the base Run of part 46 in place of `nullOnInsert`
  (and whether `decodeUnknownOne` is still needed); the business-voice names of parts 48 to 50
  with a new section `### The stories`; part 51's rename (`done` → `completed` applied, the
  table, its checks, the one `init` migration regenerated, the docs that name a status), the
  in-flight word left as `generating` until the owner picks it. If the agent is lost, a fresh
  `shaper` starts from draft-3 and `request.md` parts 46 to 51.
- [N:ai] A research the owner asked about (part 58), run `wf_8d377bd4-002`: three researchers
  read `repos/effect`, `repos/alchemy` and `repos/drizzle` for how the libraries' own code
  models a record with a lifecycle as a union (shared fields, a field a variant never has, the
  decode by a discriminator, typed transitions, what Drizzle's side could carry), and a fourth
  holds their findings against draft-4. Until then the library facts in Context are the API
  read at the pin and the probes' output, not a precedent. Its confirmed findings go to the
  `shaper` before the Shape is written here.
- [N:ai] Nothing is open with the owner. The reset of the main tree's local database is allowed
  (part 57) and waits for the skeleton's regenerated migration: a database that applied the old
  `init` refuses the next deploy (a researcher's reading of
  `repos/alchemy/packages/sql/src/Migrations/AlchemyFormat.ts:340-345`, not run). The research
  on the word (run `wf_d9f529d4-53e` and a second researcher on the generic angle) is done:
  `started` (part 56). The places the rename touches, by that research: the enum and two checks
  of `kernel/data/chat/run.table.ts`, the `init` migration, about 110 lines of the chat module
  (87 in tests), `apps/e2e/api/chat.e2e.ts` (11, a raw SQL check at `:202` among them), the wire
  and the generated client, and the docs (`glossary.md`, `database.md`, `ai.md`,
  `architecture.md:233`, `roadmap.md`, `README.md`, `.misc/readme/build.py` and the images it
  writes, a comment of `.env.example`, `.claude/CLAUDE.md:64-65`); no queue name, message tag or
  event name holds a status word.
- [N:ai] Next, in order: draft-4 (saved as `shape-L2-draft-4.md`, 877 lines) redrawn by the
  `shaper` with the rename of parts 51 and 56 and its claims run by
  the main session in the probe copy (`tsgo -b` clean outside test files, the wire's bytes, a
  row with a column its status never fills refused at decode, the four allowed moves compiling
  and the four refused ones failing); the Shape written here under `### Shape`; the branch
  `refactor/chat-domain-unions-L2` cut; `L2.1`; then, with no stop for the owner (parts 38, 41):
  the skeleton by an `implementer` and its review (Rules and Design), the bodies by three
  implementers in worktrees `chat-domain-unions-L2-{domain,infra,use-cases}`, one review split
  the same way, L3's draft written beside it, one audit over both.
- [N:ai] Seen by the main session in the probe copy, on draft-3's code: `tsgo -b application
  packages apps/rest-api apps/api apps/queues apps/workers apps/web` fails only in four test
  files (42 errors), production clean; the three new unit files pass, 5 cases; a move
  `queued → done`, a settled `from`, `generating → generating` and an update where
  `{ id, status: 'done' }` each fail the type check, the four allowed moves compile. Claimed by
  the `shaper`, not run: the nested `Keyed` where, `openapi.json` at 49,997 bytes, the
  placeholders passing the lint. Run by nobody: `make check` and `make test-e2e` on the new
  shape.
- [N:ai] The `shaper` that drew Fit and L1's Shape was asked for this step's Shape and had not
  answered. Its brief, to repeat to a fresh `shaper` if that one is lost: the life cycle first (a
  table per model, each variant with exactly its properties, the factory of each arrow); a
  matching inventory (each place of `application/core/chat` and the apps' chat files that
  branches on `status`, `author` or the absence of `run`, `failure`, `usage`,
  `assistantMessageId`, `title`, `context`, with its `path:line` and its form after the step: a
  total match, a parameter typed as one variant, or an `Option` kept with its reason); every
  signature exact and compiled where new in kind (models per variant and per select, insert,
  update and json; factories, policies, acts; repositories with inlined row, where and set
  types, reads requiring `userId`, `RunRepository.update` where `{id, status}`; row mappers; the
  use cases' services, keys and layers; `UserChatController`'s ten methods; `failRunOnRefusal`,
  `UserAskLimiter`; the entries' exports; the apps' calls and layers; the test layer and fakes);
  the wire as the unions' json with no `null` key, the nested `run` with its own json variant so
  `failure` and `usage` stay off it, and how a variant's insert row still fills every column;
  `Examples:` per rule with the test file that holds each, and where each existing case moves or
  dies; three groups that write the bodies in parallel worktrees after one skeleton round
  (`domain/`; `infra/` with `apps/`; `use-cases/` with `controllers/` and `__tests__/testing/`),
  the seams between them, the shared files only the skeleton touches, the order of merging back.
- [N:ai] The course the owner set for this step (parts 27 to 41): its Shape, the Shape's review
  (Rules and Design, not skipped: nearly every row is first of its kind), the owner reads the
  Shape, then the skeleton and the three groups' bodies with no stop, the wire's and the races'
  checks first (`make api-snapshot && make api-client-check`, `make test-e2e`), one review split
  by the three groups, L3's draft written beside that review.
- [N:ai] Probes outside the tree, which a reboot may clear, under
  `/private/tmp/claude-501/s/101881527977/scratchpad/`: `shaper-fit4/wire2.ts` (the wire with
  the nested Run's json variant), `shaper-fit2/shape.ts` (the variants, a factory, a policy,
  `MessageAsk`, `RunStart`, the ask's flow), `panel-effect-first/` (the panel's winning design),
  `rev-intent/asked.ts` (`AskedMessage` as its own class), `rev-design-probe/ids-first.ts` (ids
  minted before any write), `audit-probe/` (what does not compile and why), and the reports
  `audit-*.md`, `panel-verdict.md`, `redraw-review-{1,2,3}.md`, `fit-draft-{1,2,3,4}.md`.

## Knowledge

- [D] 2026-12-22 (owner, `request.md` parts 7, 10, 11): the variants are `Model.Class`; the Run a
  union on `status`; the message a union by author, its Run required; the chat one model; matches
  total and the union's own; no tests of types alone.
- [D] 2026-12-22 (parts 7, 13, 16, 17, 20): factories make the variants; a group per act named for
  what it yields, pure; repositories answer in rows, entities inlined, stores gone; the events are
  built and sent by the use case after the commit; an ask yields one record, `AskedMessage`.
- [D] 2026-12-22 (part 8): the rules and `CLAUDE.md` lines are edited after the code is accepted;
  until then a departure is a `Later` line.
- [D] 2026-12-22 (part 22, "other ok"): size medium; a row becomes a variant in a row mapper under
  `infra/data/`; the rule `paths:` globs are re-pointed in the step that moves the folders; a
  refusal is a `Result`; the chat is loaded inside the transaction.
- [D] 2026-12-22 (part 22): `ChatState` goes, the UI derives a chat's state from its newest Run;
  every pure unit sits in `domain/`; no `.service` suffix; the module's folders are `domain/`,
  `use-cases/`, `controllers/`, `infra/`.
- [D] 2026-12-22 (parts 23 to 25): `*` is the module; a use case per intention
  (`AskMessagesUseCase`, `RetryMessageUseCase`, `ReplyToMessageUseCase`); `UserChatController`
  holds all a user needs, `askMessage` and `retryMessage` too, each method taking the user first,
  positional.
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
  - status: no line, since the repositories keep their where and the controller builds it.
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
- A refusal as `Result`, against the house form (`chat-policy.ts:12-19`). Open, ends in L3.
- `null` as a model field type in three Run variants (`absence-spelled-by-its-kind`, form). Open, ends in L3.
- The published units sit in two folders (`files-sit-with-what-changes-with-them`). Open, ends in L3.
- The root `.claude/CLAUDE.md`'s `__e2e__/data/` phrase. Open, ends in L3.
- The glossary and the map:
  - glossary `:71-74` (the user asks a chat; the code says `AskMessage`), `:91-95` (Retry names `ChatMessager.retry`), `:119` (Chat state), `:422-424` (Policy, over a `<Model>Store`), `:429` (State);
  - `docs/knowledge/architecture.md:237-259`;
  - status: open, ends in L3.
- A limit lost for new commands:
  - what: "a command added later fails tsc" (`chat-messager.service.ts:168`). A new use case that queues a Run gets no limit unless its author adds a wrap;
  - status: open.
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
  `one-change-per-commit`. Open, ends at the lab's close on the owner's word.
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
