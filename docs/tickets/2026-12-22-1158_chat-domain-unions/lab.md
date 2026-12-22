# Chat domain unions

Flow: lab

## Intent

[N:ai] Proposed at `init`; the owner rewrites it.

The chat module states its rules in its types. A Run is one of four variants, each holding only what its status allows. A message is one of two variants, by author. Factories make each variant, and a group per act (`MessageAsk`, `RunRetry`, `RunStart`, `MessageReply`) decides over them with total matches. The use cases load, stamp, decide, write in one transaction and send their events after the commit. The stores and `ChatAggregator` go; repositories under `infra/` answer in rows. Users and operators see no change: the routes, JSON, queues, refusals and rows stay the same.

The owner's words, of `request.md` (parts 1 to 21, the later overriding the earlier):

> "Move from field checks + Option/if to explicit DDD-style discriminated unions, factories, and exhaustive pattern matching so illegal states are unrepresentable. Preserve existing policies and behavior."

No-gos: No chat union; no message variants by status, and no `DraftMessage`. No events in the domain, no event sourcing, no port. No table or migration change. No other module. No tests of types alone. No chat examples in the rules. No wire change below the full size.

## Context

The owner's words, verbatim, parts 1 to 21, are in `request.md` beside this file and are the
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
  `apps/e2e/api/chat.e2e.ts:92`, `:277` green. The revised Fit below was not audited again; each
  step's Shape is reviewed before its code.

## Fit

**Already there:**
- `AskedMessage` exists (`application/core/chat/domain/message/message.model.ts:45-52`).
- `ChatState` is already a total table (`domain/chat/chat-state.ts:7-12`).
- The Run write is already guarded by `{id, status}` (`services/run/run-store.service.ts:67-72`).
- The table already has a check per status and an index allowing one active Run per chat (`kernel/data/chat/run.table.ts:62-67`, `:88-90`).
- A decision union already exists as `Data.TaggedEnum` with `Match.valueTags` (`application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:12`, `:41`).
- Both e2e race cases exist: two concurrent asks (`apps/e2e/api/chat.e2e.ts:92`) and two concurrent retries (`:277`). A rival settling a Run is a unit case (`__tests__/services/facade/chat-replier.service.test.ts:107-118`).
- No `import/no-restricted-paths` zone names a chat folder (`bunfig.toml:30-35`).
- `infra/`: none, searched `git ls-files 'application/**/infra/**'`.

**Decisions:**
1. **Sizes:** minimal has 7 steps. Medium adds the rename. Full also puts the unions on the wire. Pick: minimal.
2. **`[Q:ai]` The wire, a deployed contract.**
   - (a) `ApiRun` = `Run.json` and `ApiMessage` = the union. The OpenAPI becomes `anyOf` 4 and `anyOf` 2 (audit c4), and the web client is regenerated. This is against "preserve existing behavior".
   - (b) The wire stays as today. A flat `ApiRun` in `apps/rest-api/chat/chat-api.model.ts`, filled by a `Run.match` in `apps/api/chat/chat.mapper.ts`. About 20 lines; the snapshot doesn't change.
   - Recommend (b) for minimal and medium; (a) is the full size.
3. **Rules departed** (the owner's part 7 decided this; each ends in the last step):
   - **Writers.** `one-owner-per-record`, `module-flow-in-its-own-service`, `one-unit-per-actor-and-aggregate` and `application/CLAUDE.md:57-58` (the one writer) all give way. No store and no `ChatAggregator`; the use cases call the repositories.
     - Cost: `chats` is written by `UserChatController` (`:54-72`), `ChatTitleGenerator` (`:50`) and `ChatReplier` (the cut).
     - Each of them turns a write that touched no row into `ChatNotFoundError`. Today `ChatStore.update` reads, then writes (`chat-store.service.ts:72-76`).
     - `messages` and `runs` are written by two use cases instead of one.
   - **Where each folded unit's purpose goes:**
     - `ChatAggregator`'s "message and Run together" → the act's one record, plus the use case's transaction, plus the index.
     - `ensureUnstarted` (`run-policy.ts:9-16`) → `RunStart`'s `generating` arm.
     - `RunStore.update(from, to)` → `RunRepository.update`, whose where requires `status`.
     - `MessageStore` and `ChatStore` reads → the row mappers.
   - **Status moves.** `status-move-is-a-checked-transition`: the table `moveRunRules` (`run-move.ts:13-18`) → factories typed by the variant they take. A wrong move becomes a type error, where today it dies at run time.
   - **Function form.** `effect-function-form`: the factories are plain functions, not `Effect.fn` (`run-move.ts:39-53`). Cost: no span per move; the use case's span stays.
   - **Entities.** `storage-crossed-in-one-place`, `application/CLAUDE.md:73-75` (the codec) and `:88-92` (entities and `Statement`): the entities are inlined into the repositories.
   - **Order.** Part 1's "First: Run only" vs finding 12: the services leave `ChatAggregator` and the stores first (L2–L4), so the union step edits only units that are kept.
4. **First of their kind and data model:**
   - `Model.Union` + `Schema.toTaggedUnion`. Searched `git grep -n "toTaggedUnion\|Model.Union"`: none.
   - `nullOnInsert`. Searched `withConstructorDefault(Effect.succeed(null))`: none.
   - `RunFactory`. Searched `[A-Z][a-z]+Factory\b`: none.
   - `infra/`: see above.
   - The Run's four variants, the Message's two, and `AskedMessage`. No table, column or migration changes.
5. **Kinds never deferred:**
   - The guarded move. A second delivery without the status guard would overwrite a settled Run and bill twice. This is claimed, not run.
   - The wire, as in 2.

**Across the layers:**
- `kernel/data/chat/*.table.ts` stays as it is, and `activeRunStatuses` (`run.table.ts:98`) stays for the index.
- `apps/rest-api/chat/chat.http.ts:59` reads `MessageText` where it now reads `Message.fields.text`; so does `domain/assistant-reply/assistant-reply.model.ts:13`.
- `apps/e2e/api/chat.e2e.ts:35` compares `run.status` with `ActiveRun.discriminants`.
- `application/package.json:18` `./chat/queues` → `./core/chat/infra/queues/index.ts`.
- Five rule `paths:` globs gain `application/*/*/infra/data/**` or `…/infra/queues/**`: `data/tables.md:4`, `data/models.md:4`, `data/repositories.md:4`, `tests/backend.md:15`, `principles/deployed-names.md:3`.
- `__e2e__/data/` stays, as the root `CLAUDE.md` names it.
- Neither `apps/queues/` nor `runtime/` changes.

**Through `application/core/chat` (in DDD order):**

*Value objects:*
- Brands: `ChatId`, `MessageId`, `RunId`. Checked strings: `ChatTitle`, `MessageText`. Structs: `ChatContext`, `RunUsage`, `RunFailure`. A model: `AssistantReply`. A derived value: `ChatState`, a total table by status (`chat-state.ts:7-12`, kept).

*Entities and their unions:*
- `domain/run/run.model.ts`: `QueuedRun | GeneratingRun | DoneRun | FailedRun`, each a `Model.Class` with `status: Schema.tag(…)`.
  - `Run = Object.assign(variants, Schema.toTaggedUnion('status')(variants))`.
  - `ActiveRun`: a schema subset of `Run`, the glossary's Active Run. It replaces `activeRunStatuses` (`run.model.ts:110-114`).
  - Gone: `RunStatusInvalidError` (`:31-39`).
- `domain/message/message.model.ts`:
  - `UserMessage` (`run: Run`) | `AssistantMessage` (`run: DoneRun`) → `Message`, tagged by `author`.
  - `AskedMessage`: its own `Model.Class` with `run: QueuedRun`.
  - `ContextMessage` stays.
- `domain/chat/chat.model.ts`: `Chat` stays one model, `run: Option<Run>`.

*Factories and policies:*
- `RunFactory.queued(message)`, `.retried(failed: FailedRun)`, `.generating(run: QueuedRun)`, `.done(run: GeneratingRun, reply, usage)`, `.failed(run: ActiveRun, cause)`. They replace `run-move.ts`; neighbour `ChatState.build` (`chat-state.ts`).
- `MessageFactory.user(chat, text)` and `.assistant(run, reply)` build insert inputs.
- `ChatPolicy.ensureNoActiveRun(chat): Result<void, RunActiveError>` (`chat-policy.ts:12-19`).
- `RunPolicy.ensureRetryable(chat): Result<FailedRun, RunNotRetryableError>` (`run-policy.ts:22-30`).
- Both match over the variants with `Run.match`.
- `run-state.ts` goes.

*Acts* (kind `<Model><Value>` with `build`, `application/CLAUDE.md:51-55`):
- `MessageAsk.build(chat, message: UserMessageNew, run: QueuedRunNew): Result<AskedMessage, RunActiveError>`.
- `RunRetry.build(chat): Result<QueuedRunNew, RunNotRetryableError>`.
- `RunStart.build(run: ActiveRun): RunStarted`, a `Data.TaggedEnum` of `Started { run: GeneratingRun }` and `Abandoned { run: FailedRun, error }`.
- `MessageReply.build(run: GeneratingRun, message: AssistantMessageNew, reply: AssistantReply): AssistantMessage`, where `run` is the `DoneRun`.

*Events:*
- `infra/queues/chat.events.ts` (moved, unchanged): `UserMessageCreated`, `MessageRetried`, `ChatInitialized`.
- The use case builds them and sends them after the commit.

*Repositories and `infra/`:*
- `infra/data/{chat,message,run}.repository.ts` answer in rows. The entity, `Where` and `Set` types are inlined there.
  - `RunRepository.insert(row: RunColumns)` takes `QueuedRun.insert`'s row (`nullOnInsert`, audit c2b).
  - `RunRepository.update(set, where: Pick<RunRow, 'id' | 'status'>)`.
- `infra/data/*-row.mapper.ts` turns rows into variants. Neighbour `apps/api/chat/chat.mapper.ts:5`.
- `infra/queues/chat.queues.ts` and `infra/adapters/chat-assistant.llm.ts` move unchanged.

*Services:*
- `ChatMessager.ask(where, text)`: load in the transaction → stamp → `MessageAsk` → insert both → commit → send.
- `ChatMessager.retry(where)` follows the same pattern. `layerWithLimits` stays (`:132-171`).
- `ChatReplier.reply(event)`: load `ActiveRun` → `RunStart` → a guarded write → the model call → `isOverLimit` picks the cut (`:63`) → stamp → `MessageReply` → a transaction writing the cut, the message and the guarded `done`. On error, `RunFactory.failed`.
- `ChatTitleGenerator`, `UserChatController` and `ChatContextBuilder` read and write through the repositories and mappers.

**Assumed:**
- `[N:ai] Assumed:` **The order inside a use case.**
  - (a) Stamp, then decide, then persist. `makeInsert` mints ids before any write (`rev-design-probe/ids-first.ts`).
  - (b) Insert, then decide on the stored ids.
  - Pick (a).
- `[N:ai] Assumed:` **Where the load runs.**
  - (a) Inside the transaction (`flow-commits-whole-or-writes-nothing`). Today the check reads outside it (`chat-aggregator.service.ts:80`).
  - (b) As today.
  - Pick (a). A run must show `chat.e2e.ts:92` and `:277` still green. `ask` and `retry` then take a where, not a `Chat`.
- `[N:ai] Assumed:` **The guard on Run writes.**
  - (a) `RunRepository.update`'s where requires `status` by type.
  - (b) A shared `moveRun`.
  - Pick (a). That an unguarded write would cost anything is claimed, not run.
- `[N:ai] Assumed:` **Where rows become variants.**
  - (a) A row mapper per record in `infra/data/`.
  - (b) The codec called in each use case.
  - Pick (a): `storage-crossed-in-one-place`, and part 1's "Persistence mapping … lives in the adapter".
  - The row is `unknown` to the decode, because a union variant is narrower than the row type (audit c8b). The lost column check comes back as one codec case per status, built from `runs.$inferSelect`.
- `[N:ai] Assumed:` **The form of a refusal.**
  - (a) `Result`, by `effect-module-for-the-shape` and `pure-code-returns-plain-values`. Cost: an `Effect.fromResult` per caller, and tests assert `Result.isFailure`.
  - (b) A plain function returning an `Effect` failure, the house form today (`chat-policy.ts:12-19`, `run-policy.ts:9-30`). Cost: the acts become Effects.
  - Pick (a). It departs from those three neighbours.
- `[N:ai] Assumed:` **When `ChatInitialized` is sent.**
  - (a) `ChatState.isNew(chat)` in the use case, as at `chat-messager.service.ts:103`.
  - (b) An `opening` fact in the act's result, against part 20's one record.
  - Pick (a). Like `isOverLimit`, it is a business choice that selects I/O, and it stays in the use case.
- `[N:ai] Assumed:` **The start's result.**
  - (a) The `RunStart` union. The handler never holds the `Sensitive` fields of a `FailedRun`.
  - (b) A typed failure carrying the `FailedRun`.
  - Pick (a).
- `[N:ai] Assumed:` **The failure text of an abandoned Run.** The act builds `Cause.fail(error)`, so the stored text keeps its first line (`RunStartedError: Run … ended`) and loses the stack lines (audit c7). Pick: accept it. The tests at `chat-aggregator.service.test.ts:110` and `chat-replier.service.test.ts:693` match only the first line.
- `[N:ai] Assumed:` **The tokenizer.** Sizes come out equal on every storable history (audit c6). Two unit cases change: `chat-context-tokenizer.test.ts:27-32` (135 → 0) and `:118-126`.
- `[N:ai] Assumed:` **The rename.**
  - (a) Keep `ChatMessager`.
  - (b) `ChatAsker`: the glossary says the user asks, and asks for a retry.
  - (c) `RunQueuer`.
  - Pick (a) in minimal; (b) in medium, as a step of its own.
- `[N:ai] Assumed:` **When the rule `paths:` are re-pointed.** In the move step (L1), so the data rules load on the repositories in L2–L4. This is a rule edit, which needs the owner's word.
  - The same step moves the `*.entity.ts` files that L4 deletes. Git sees a rename at 100% similarity, with no line edited.

## Options

**Minimal: the whole intent, the wire as today.**

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L1 | Move `adapters/`, `data/`, `queues/` under `infra/`; re-point the export and five rule `paths:` · visible: `make review-rules PATHS=application/core/chat/infra/data/run.repository.ts` lists `repository-question-is-a-where`; `make check` | minimal | build |
| L2 | Move the reply off `ChatAggregator`: `start`, `complete` and `fail` inlined in `ChatReplier` over the stores · visible: `bun --bun vitest run --project unit application/core/chat/__tests__/services/facade/chat-replier.service.test.ts` (the start's two ends, the reply written, a rival settles) | minimal | build |
| L3 | Move the ask and retry off `ChatAggregator`, the load inside the transaction; delete `ChatAggregator` · visible: `git ls-files 'application/core/chat/services/chat/chat-aggregator*'` prints nothing; `make test-e2e` (`chat.e2e.ts:92`, `:277`) | minimal | build |
| L4 | Remove the stores; inline the entities; add the row mappers; the where requires `status` · visible: `git ls-files 'application/core/chat/**/*-store.service.ts' 'application/core/chat/**/*.entity.ts'` prints nothing; `make check` | minimal | build |
| L5 | Run union, `RunFactory`, total policies, `RunStart`, `RunRetry`, `MessageReply`; flat `ApiRun` · visible: a decode case per status; `make api-snapshot && git diff --exit-code apps/rest-api/openapi.json` | minimal | build |
| L6 | Message union; `MessageAsk` → `AskedMessage`; tokenizer by author · visible: unit cases for can ask, busy, can retry, a decode per author; `make check && make test-e2e` | minimal | build |
| L7 | Update the rules, `CLAUDE.md` lines, `architecture.md` and the glossary for the shape · visible: `make doc-lint`; `make review-rules BASE=main` | minimal | build |

- **Trade-offs:**
  - A flat `ApiRun` and its mapper sit beside the union.
  - Three use cases write `chats`.
  - L2 and L3 inline today's helpers, which L5 then rewrites.
- **Risks:**
  - L5 may pass 400 lines, since every reader of the Run changes at once. If so, it splits into the form (failing bodies), then the bodies.
  - No table constraint refuses a user message without its Run. Such a row dies at decode.
- **Left to `Later`:** the wire union, the rename, other modules.

**Medium:** minimal, plus a step L7 that renames `ChatMessager` to `ChatAsker` (the routes stay; the glossary and `architecture.md` are updated). Visible: `git grep -n ChatMessager -- ':!docs/tickets'` prints nothing. The rules move to L8.
- Trade-off: one more step that touches every caller.
- Risk: none in behaviour.
- `Later`: the wire union.

**Full:** medium, plus L8: `ApiRun` = `Run.json` piped through `toTaggedUnion`, and `ApiMessage` = the union. The web client is regenerated. Visible: `make api-snapshot && make api-client-check`. The rules move to L9.
- Trade-off: the wire says what the domain says, and the flat mapper goes.
- Risk: a queued Run's JSON is expected to lose `"assistantMessageId": null` (unverified). That breaks "preserve behavior" for any client that reads the key.
- `Later`: none.

[N:ai] Assumed: the order of the steps. The rows above move the services off `ChatAggregator` and
the stores first, so that no step edits a unit a later one deletes; the unions then land in L5 and
L6. The owner's part 1 says "First: Run only … Keep Chat as-is for now. Get it green, review,
commit." The other order: L1 the move under `infra/`; L2 the Run union with its factory, policies
and acts, the stores and `ChatAggregator` adjusted to it; L3 the Message union; L4 the reply's flow
off `ChatAggregator`; L5 the ask's and the retry's, `ChatAggregator` removed; L6 the stores out,
the entities inlined, the row mappers; L7 the rules. Its cost: `RunStore.update` and
`ChatAggregator` are edited in L2 and deleted in L5 and L6. Pick: the other order, Run first, as
the owner asked; the shape is proven on the Run before four steps of restructuring.

## Map

[N:ai] Drawn from the size the owner picks.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|

## Knowledge

## Later

- `one-owner-per-record`, `module-flow-in-its-own-service`, `one-unit-per-actor-and-aggregate`: the use cases write through the repositories. Place: `application/CLAUDE.md:57-58`. Open, ends in the last step.
- `status-move-is-a-checked-transition`: a table becomes typed factories. Place: `domain/run/run-move.ts:13-18`. Open, ends in the last step.
- `effect-function-form`: a status move is a plain function. Place: `run-move.ts:39-53`. Open, ends in the last step.
- `storage-crossed-in-one-place` and the codec and entity lines. Place: `application/CLAUDE.md:73-75`, `:88-92`. Open, ends in the last step.
- The kinds of rule group: add `<Model>Factory` and the acts. Place: `application/CLAUDE.md:51-55`. Open, ends in the last step.
- The folders: add `infra/`. Place: `application/CLAUDE.md:8-10`. Open, ends in the last step.
- The refusal as `Result`, against the house form. Place: `chat-policy.ts:12-19`. Open, ends in the last step.
- The DDD map, and the glossary's `ChatMessager` entries. Place: `docs/knowledge/architecture.md:237-259`, `docs/knowledge/glossary.md`. Open, ends in the last step.
- The `usage` and `user` modules keep their stores. Place: `application/supporting/usage/`, `application/generic/user/`. Open.
- A user message without its Run is refused only at decode. Place: `kernel/data/chat/message.table.ts:33-44`. Open.
- An abandoned Run's stored failure loses its stack lines. Place: `run-move.ts:51`. Open.
