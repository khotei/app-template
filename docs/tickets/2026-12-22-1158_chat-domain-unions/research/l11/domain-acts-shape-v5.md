### Shape (v5, drawn over `f70bf6363f`; no source file differs at `6ed29fdfbc`)

`Already there:` whole models with minted ids and times on their insert variant (`Model.UuidV7Insert`, `repos/effect/packages/effect/src/schema/Model.ts:939`); a factory whose move answers the next variant (`RunFactory.start`, `domain/run/run-factory.ts:42`); a check that answers nothing (`RunLimitPolicy.ensureBelow`, `domain/run-limit/run-limit-policy.ts:10`); a predicate that narrows to the statuses it names (`isAnyOf`, `repos/effect/packages/effect/src/Schema.ts:6441`); the user's answer to a missed title, "title skipped" (`apps/queues/chat/chat-initialized.handler.ts:22`).

`Decisions:` each line is what is picked, its cost, and the patch that draws the other side. No question is left.

1. **A repository writes the whole model:** `insert(model)`, `update(model, where?)`, `delete(model)`. Cost: two writers of one chat who read at the same moment put back each other's column (table below). `update-writes-only-what-it-changes` (strict) is replaced by `update-takes-the-record-just-read`. Other side: `alt-update-from-to-v5.diff`, +70 −41, which lost no column in 40 of 40.
2. **The where is optional everywhere, the Run's too.** Cost: a forgotten one compiles; each of the six places that need it is held by unit cases only (2 to 14 turn red). Other side: not drawn, on part 387.
3. **A rival is stopped by the where, not by a lock.** Other sides: `alt-read-then-write-no-where-v5.diff`, `alt-locking-read-v5.diff`; the table below puts the three side by side.
4. **A factory is pure and checks nothing; the use case hands it the new ids and times** (`SchemaModel.generateMinted`). Cost: two more lines in the ask, and a refused ask generates two ids for nothing. Other side: `alt-factory-as-effect-v5.diff`, +144 −167; it bends `business-rule-is-pure`.
5. **Between the policy and the factory stands one unit, under the names he took (part 392):** `MessageAdmission`, `RunRetry`, `RunPickup`, `ChatContextCutter`. Cost: in the ask, a use case that skips `MessageAdmission` compiles, and one unit case catches it; in the retry and the pickup it does not compile.
6. **`create…` makes a new record and stores nothing; `moveTo…` makes a Run's next variant.** Cost: both blind readers said `create` may read as stored. `verb-marks-the-kind-of-work` gains the exception.
7. **One or a list, by overloads.** An insert of a list is one statement; an update of a list is one a record, under one where for all. Cost: `write-opens-no-transaction` now says so, and a list with no transaction around it stays half written when a row is missed.
8. **`delete(chat)` takes the chat and reads its id and user off it.** Other side: `alt-delete-by-where-v5.diff`, +8 −9.
9. **A chat's missed update fails `ChatNotFoundError`; a Run's dies.** Every caller of the chat's already has that error; no caller of a Run's has an answer to it.
10. **Two rule edits stand as in the fourth draft:** the new block `act-that-refuses-is-one-static`, and the line of `method-applies-its-own-rules` that lets a factory refuse nothing. The word for the unit in rules and glossary is "combining group".

**Three ways of guarding**, 40 pairs each, both writers fired at once ([v5-runs/rivals.txt](v5-runs/rivals.txt)). In the app the window is the few milliseconds between a read and its write.

| | read right before, with a where (drawn) | read right before, no where | locking read, no where |
|---|---|---|---|
| a rename and the reply's cut | one of the two columns lost, 40 | the same, 40 | both kept, 40 |
| a rename and the automatic title | the user's title kept, 40 | the user's title lost, 6 | the user's title kept, 40 |
| the cut and the automatic title | one column lost, 40 | the same, 40 | both kept, 40 |
| two deliveries of one message | one call of the model, 40 | **two calls of the model, 40** | one call, 40, once the status is compared again; without that the live reply is failed, 40 |
| the caller writes | the read, `update(model, where)` | the read, `update(model)` | a transaction, `getOne(…, { forUpdate: true })`, the comparison, `update(model)` |
| the rule line it bends | `update-writes-only-what-it-changes`, replaced | that, and `concurrent-rule-is-a-guard-in-the-write` (strict) | "Never a lock" of the same rule; its new text is in the patch |
| its size | — | +94 −528; 8 unit and 2 integration cases go, as nothing holds what they claim | +339 −315, with one transaction more in the start, the failure, the rename, the title and both refused sends |

- A transaction around a plain read and its write changes nothing: the same column is lost, 40 of 40. So the rename and the title job open none.
- Locks taken in opposite order deadlock, 40 of 40; in one order, none. `FOR UPDATE` on a chat holds back a new message in it; `FOR NO KEY UPDATE`, which the patch takes, does not.

**What a missed where does, at each of the nine production updates**

| Update | Where | A miss |
|---|---|---|
| rename | none | the chat is gone: `ChatNotFoundError`, `404` |
| title job | `{ title: Option.none() }` | the user named the chat meanwhile, or it is gone: `ChatNotFoundError`, which its handler logs as "title skipped" and takes as done |
| the reply's cut | none | the chat is gone: a defect, and the transaction takes all back |
| the ask's refused send | `queued` | a worker took the Run after all: dies, the Run stays as the worker left it |
| the retry's refused send | `queued` | the same |
| the start | the status read | another delivery took it: dies before the model is called |
| the abandon, the same call | the status read | the same |
| the reply's end | `started` | the Run was failed elsewhere: dies, and message and cut are taken back |
| the reply's failure | `started` | the Run has ended already: dies beside the first cause, the Run untouched |

**The names, final**

| Unit | File | Method | Takes | Answers | Said aloud | Why a reader knows |
|---|---|---|---|---|---|---|
| `MessageAdmission` | `domain/message/message-admission.ts` | `createUserMessage` | the chat, `{ minted, text }` | `AskedMessage`, or `RunActiveError` | at the message's admission, create the user's message, or refuse it | an admission can be denied, and the method names what comes back |
| `RunRetry` | `domain/run/run-retry.ts` | `createQueuedRun` | the chat, `minted` | `QueuedRun`, or `RunNotRetryableError` | for the retry, create a queued Run in this chat, or refuse | Retry is the glossary's noun for a new Run of a failed one's message |
| `RunPickup` | `domain/run/run-pickup.ts` | `startOrAbandonRun` | the message's newest `Run` | `RunPickupOutcome` (`StartedRun` or `FailedRun`), or `RunNotFoundError` | at the pickup, start the Run or abandon it | both outcomes are in the name; the doc says a completed or failed Run is refused |
| `ChatContextCutter` | `domain/chat-context/chat-context-cutter.ts` | `cutIfDue` (was `cut`) | the messages, `{ context, tokensLimit, usage }` | `Option` of `ChatContextCut` | cut the context, if a cut is due | "if due" says why there may be none |
| `LlmUsagePricing` | usage's, L4's Shape, not changed here | `createLlmUsage` | the request, the price | `LlmUsage` | at pricing, create the usage of this request | — |

- `MessageAdmission.createUserMessage` keeps its name though it answers the message with its queued Run: a `UserMessage` cannot be built without one (`message.model.ts:37-42`).
- `ChatAsk.isNew` is `ChatPolicy.isNew`; the ask's local `createMessage` is `storeMessage`. The end of a reply has no unit: the use case calls the two factories.

**How the factories work.** Every function, pure, by its kind. Old lines are of `f70bf6363f`.

| Function | Kind | Was | Its caller |
|---|---|---|---|
| `MessageFactory.createUserMessage(chat, { minted, text })` → `AskedMessage` | new | `ChatAsk.buildMessageFields` (`ask-message.use-case.ts:59`) | `MessageAdmission` |
| `MessageFactory.createAssistantMessage(completed, { createdAt, text })` → `AssistantMessage` | new | `MessageReply.buildMessageFields` (`reply-to-message.use-case.ts:139`) | the reply's end |
| `RunFactory.createFirstRun(message, minted)` → `QueuedRun` | new | `RunFactory.queue` (`ask-message.use-case.ts:60`) | `MessageFactory` |
| `RunFactory.createRetryRun(failed, minted)` → `QueuedRun` | new | `ChatRetry.buildRunFields` (`retry-message.use-case.ts:58`) | `RunRetry` |
| `RunFactory.moveToStarted(queued)` → `StartedRun` | change | `RunFactory.start` (`run-factory.ts:58`) | `RunPickup` |
| `RunFactory.moveToCompleted(started, { assistantMessageId, usage })` → `CompletedRun` | change | `RunFactory.complete` (`message-reply.ts:26`) | the reply's end |
| `RunFactory.moveToFailed(active, cause)` → `FailedRun` | change | `RunFactory.fail` (`run-factory.ts:64`; `ask-message.use-case.ts:87`; `retry-message.use-case.ts:71`; `reply-to-message.use-case.ts:86`) | `RunPickup`, the reply's tail, both refused sends |
| `ChatContextFactory.createChatContext(remain, compacted)` → `ChatContext` | new | `ChatContextFactory.compact` (`chat-context-summariser.ts:45`) | the summariser |

`moveTo…` over "transform": it names the status reached, so the call reads as the arrow of the life cycle. A new chat has no factory, as its making decides no rule: `new Chat({ ...minted, userId })`; a rename, a title and a cut are copies their callers write.

Where the id and the times come from, both sides:

```ts
// drawn · ask-message.use-case.ts
const minted = yield* Effect.all({
  message: SchemaModel.generateMinted(UserMessage),
  run: SchemaModel.generateMinted(QueuedRun),
})
const message = yield* Effect.fromResult(MessageAdmission.createUserMessage(chat, { minted, text }))

// alt-factory-as-effect-v5.diff
const message = yield* MessageAdmission.createUserMessage(chat, text)
```

The patch reads shorter and is no longer pure: each case of a factory runs an Effect and reads the generated id off the answer, and a call no longer shows by `Effect.fromResult` that it can refuse.

**The flows**

*Update one, update many*

```ts
yield* chats.update(renamed)                                  // … WHERE id = … AND user_id = …
yield* chats.update(titled, { title: Option.none() })         // … AND title IS NULL
yield* chats.update([first, second])                          // one statement a chat, in this order
yield* chats.update([first, second], { title: Option.none() }) // the where holds for each
yield* runs.update(started, { status: ['queued'] })           // answers StartedRun as stored

// infra/data/chat.repository.ts
readonly update: {
  (chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat, ChatNotFoundError>
  (chats: ReadonlyArray<Chat>, where?: ChatUpdateWhere): Effect.Effect<ReadonlyArray<Chat>, ChatNotFoundError>
}
// infra/data/run.repository.ts
readonly update: {
  <T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
  <T extends Run>(runs: ReadonlyArray<T>, where?: RunUpdateWhere): Effect.Effect<ReadonlyArray<RunOf<T>>>
}
```

A list answers its records in the order given, and nothing for an empty one. Its first miss ends it. No use case of the chat writes a list yet: the caller is usage's price refresh (`application/supporting/usage/services/facade/llm-price-refresher.service.ts:44`), which L4's Shape takes.

*The user asks* (`ask-message.use-case.ts`)

```ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const minted = yield* Effect.all({ message: …, run: … })
const message = yield* Effect.fromResult(MessageAdmission.createUserMessage(chat, { minted, text }))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
yield* storeMessage(message) // one transaction: messages.insert(message), runs.insert(message.run)
```

*A reply completes* (`reply-to-message.use-case.ts`)

```ts
// the start
const next = yield* Effect.fromResult(RunPickup.startOrAbandonRun(newest))
const started = yield* runs.update(next, { status: [newest.status] })
if (started.status === 'failed') return yield* new RunStartedError({ id: started.id })

// the end, one transaction
yield* Effect.transposeOption(Option.map(context, (next) => cutChat(started, next)))
const { createdAt, id } = yield* SchemaModel.generateMinted(AssistantMessage)
const completed = RunFactory.moveToCompleted(started, { assistantMessageId: id, usage: answered.usage })
yield* messages.insert(MessageFactory.createAssistantMessage(completed, { createdAt, text: answered.text }))
yield* runs.update(completed, { status: [started.status] })
```

*A rename* (`user-chat-controller.ts`)

```ts
const chat = yield* chats.getOne({ id, userId })
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }))
```

*The title job* (`title-chat.use-case.ts`), after the model has answered

```ts
const untitled = { title: Option.none() }
const chat = yield* chats.getOne({ ...untitled, id: where.chatId, userId: where.userId })
yield* chats.update(new Chat({ ...chat, title: Option.some(proposed) }), untitled)
```

**Units** (under `application/core/chat/` unless said; all still to build, all drawn in the diff)

| # | Unit | Change | Since the fourth draft | Neighbour |
|---|---|---|---|---|
| 1 | `packages/schema/schema-model.ts` `SchemaModel.generateMinted`, `Minted`, `InsertOf` | the id and times of a new record; what an insert takes | new (`omitMinted` gone) | first of its kind, searched: `constructorDefault` |
| 2 | `packages/schema/schema-row-codec.ts` `encodeInsert` | a whole new record as its row | new | `makeInsert`, `:118` |
| 3 | `domain/message/message-factory.ts` `MessageFactory` | new; `MessageReply` gone | changed: answers messages, not drafts | `domain/run/run-factory.ts:31` |
| 4 | `domain/run/run-factory.ts` `RunFactory` | the names above; `RunStartOutcome` gone | changed | itself |
| 5 | `domain/message/message-admission.ts` | new; `ChatAsk` gone | changed: name, folder, whole answer | `domain/chat/chat-ask.ts:13` |
| 6 | `domain/run/run-retry.ts` | new; `ChatRetry` gone | changed: name, folder, whole answer | `domain/chat/chat-retry.ts:12` |
| 7 | `domain/run/run-pickup.ts` | new | changed: name; answers a Run | `domain/run/run-factory.ts:56` |
| 8 | `domain/chat/chat-policy.ts` `ChatPolicy` | new: `ensureNoActiveRun`, `isNew` | changed: named for its model | `domain/run-limit/run-limit-policy.ts:8` |
| 9 | `domain/run/run-policy.ts` `RunPolicy` | `isActive`, `isRetryable`; `ensureActive` gone | changed: one policy, not two | itself, `:6` |
| 10 | `domain/run/run.model.ts` | the active and the finished Runs as two lists; `FinishedRun` | new | `ActiveRun`, same file |
| 11 | `infra/data/{chat,run,message}.repository.ts` | `insert`, `update`, `delete` of models; `select` (was `selectMany`) | new | themselves, `:34`, `:24`, `:75`; a list's insert: `usage/data/llm-price.repository.ts:30` |
| 12 | the four use cases and the controller | the flows above | changed | themselves |
| 13 | the context's cutter, policy, builder and factory, the run limit's policy, limiter and summariser | names only | built by the fourth but `cutIfDue`, `createChatContext` | — |

No table, column or migration.

```ts
// packages/schema/schema-model.ts · constructorDefault: repos/effect/packages/effect/src/SchemaAST.ts:631
export type Minted<M extends InsertableModel> = Pick<M['Type'], MintedKeys<M> & keyof M['Type']>
export type InsertOf<M> = /* the record less its relations; of a union, each variant's */
SchemaModel.generateMinted: <M extends InsertableModel>(model: M) => Effect.Effect<Minted<M>>
// packages/schema/schema-row-codec.ts
SchemaRowCodec.encodeInsert: <M extends WritableModel>(model: M) => (record: InsertOf<M>) => Effect.Effect<M['insert']['Encoded']>

// domain/chat/chat-policy.ts · Result: repos/effect/packages/effect/src/Result.ts
ChatPolicy.ensureNoActiveRun: (chat: Pick<Chat, 'run'>) => Result.Result<void, RunActiveError>
ChatPolicy.isNew: (chat: Pick<Chat, 'run'>) => boolean
// domain/run/run-policy.ts · isAnyOf: Schema.ts:6441
RunPolicy.isActive = Run.isAnyOf(activeRunStatuses)  // (run: Run) => run is ActiveRun
RunPolicy.isRetryable = Run.isAnyOf(['failed'])      // (run: Run) => run is FailedRun

// domain/message/message-admission.ts · Result.map: Result.ts:844
MessageAdmission.createUserMessage = (chat: Pick<Chat, 'id' | 'run' | 'userId'>, parts: UserMessageParts):
  Result.Result<AskedMessage, RunActiveError> =>
  ChatPolicy.ensureNoActiveRun(chat).pipe(Result.map(() => MessageFactory.createUserMessage(chat, parts)))

// domain/run/run-retry.ts · Result.fromOption: Result.ts:453
RunRetry.createQueuedRun = (chat: Pick<Chat, 'run'>, minted: Minted<typeof QueuedRun>):
  Result.Result<QueuedRun, RunNotRetryableError> => chat.run.pipe(
    Option.filter((run) => RunPolicy.isRetryable(run)),
    Result.fromOption(() => new RunNotRetryableError()),
    Result.map((failed) => RunFactory.createRetryRun(failed, minted)),
  )

// domain/run/run-pickup.ts · Result.liftPredicate: Result.ts:942
export type RunPickupOutcome = FailedRun | StartedRun
RunPickup.startOrAbandonRun: (newest: Run) => Result.Result<RunPickupOutcome, RunNotFoundError>

// infra/data/chat.repository.ts · message's and Run's inserts have the same two overloads
readonly insert: {
  <C extends ChatInsert>(chat: C): Effect.Effect<C>
  <C extends ChatInsert>(chats: ReadonlyArray<C>): Effect.Effect<ReadonlyArray<C>>
}
readonly delete: (chat: ChatKey) => Effect.Effect<void>
```

No drawn call writes a type argument or annotates its answer.

**Assumed** (the tag is the `shaper`'s proposal; the review sets it)

- `[N:ai] Assumed:` (`decided`, part 390) **a unit answers a model.** `RunPickupOutcome` is the Run itself, `StartedRun | FailedRun`, not today's tagged pair with its error; the use case tells the two by `status`. Touches rows 7 and 12. The other option, today's `Data.TaggedEnum`.
- `[N:ai] Assumed:` (`open`) **the user's limits stay in `RunLimiter`.** Its check counts other records, which no pure unit can read. Touches no unit. The other option, the count handed to `MessageAdmission`.
- `[N:ai] Assumed:` (`open`) **"combining group" is the word for the unit in the rules and the glossary.** No line of them depends on a unit's name but the glossary's two entries and its examples. The other option, no word, each place saying "a rule group that applies policies and calls factories".
- `[N:ai] Assumed:` (`open`) **`minted` is the word for the id and the times.** Touches rows 1, 3 to 6 and 12. The other options, `fresh`, `generated`.
- `[N:ai] Assumed:` (`open`) **one list, one where.** A where for each record would need pairs; no caller asks for one. Touches row 11.
- `[N:ai] Assumed:` (`decided`, `verb-marks-the-kind-of-work`) **`createFirstRun` and `createRetryRun`** are the factory's two makings of a queued Run, apart from `RunRetry.createQueuedRun`. Touches row 4.
- `[N:ai] Assumed:` (`open`) **an insert answers what it was handed,** so an asked message keeps its Run. Touches row 11. The other option, the row read back.
- `[N:ai] Assumed:` (`decided`, `one-home-per-requirement`) **`ChatPolicy` and `RunPolicy` are named for their models,** as the fourth draft's names carried the refused words. Touches rows 8 and 9.

**Rules the step changes** (`domain-acts-rules-v5.diff`, 12 files, +122 −93; lands on his word once the code is accepted). Rule files under `.claude/rules/`.

| Line | Edit | Cost |
|---|---|---|
| `update-writes-only-what-it-changes` (`data/repositories.md`) | replaced by `update-takes-the-record-just-read`; its name in `.claude/skills/lab/review.md` too | the lost column of Decision 1 |
| `repositories.md`, what an insert takes, what a write answers, `write-opens-no-transaction` | the whole record; one or a list; an update answers the record | a list half written outside a transaction |
| `effect-model-variants` (`data/models.md`) | ids and times come from the variants' defaults, run by a write or by the one function `application/CLAUDE.md` names | none seen |
| `verb-marks-the-kind-of-work` (`principles/names.md`) | "`create` stores a new record" gains "but in a factory or a rule group that calls one"; `moveTo<Status>`; `ensure` hands back nothing; `select` | `create` may read as stored |
| `argument-shapes-derive-from-the-model` (`arguments.md`) | `<Model>Insert`, `<Model>UpdateWhere`; an update and a delete take the record | none seen |
| `business-rule-is-pure`, `status-move-is-a-typed-function`, new `act-that-refuses-is-one-static` (`business-rules.md`) | as the fourth draft, "service" and drafts gone | the ask of Decision 5 |
| `method-applies-its-own-rules` and the record written whole (`records.md`) | a factory refuses nothing | the same |
| `choice-over-a-closed-set-is-total` (`choices.md`) | a policy may name the variants | a status added later is refused with no compile error, though it must be put among the active or the finished |
| `pure-code-returns-plain-values` (`effect/modules.md`), `deliveries.md`, `units.md` | wording | none |
| `application/CLAUDE.md`, "Rule groups by kind", the files of `domain/`, `encodeInsert`, `generateMinted` | the old forms `<FirstModel><Operation>`, `ensureAllowed` go | none |

`variation-is-a-value` is not bent: one and many are two overloads that differ in what they answer, not a flag. The docs (`domain-acts-docs-v5.diff`, 10 files, +144 −129): the glossary's new entries Admission and Pickup, "Combining group" for "Domain service", Rule, Policy, Move, "finished" for "settled"; `architecture.md`, `database.md`, `ai.md`, `testing.md`, `roadmap.md`, the README's pictures.

**Examples:**

- Seam `MessageAdmission.createUserMessage`. Given a chat with no Run in work, When the user asks "Hi", Then the message with that text, its id and its queued Run. Given one whose newest Run is started, Then `RunActiveError` naming that Run.
- Seam `RunRetry.createQueuedRun`. Given a chat whose newest Run failed, When the user retries, Then a new queued Run of the same user message. Given one that completed, or no Run, Then `RunNotRetryableError`.
- Seam `RunPickup.startOrAbandonRun`. Given a queued Run, Then it started. Given one already started, Then it failed, with the text of `RunStartedError`. Given a completed or failed one, Then `RunNotFoundError` naming its message.
- Seam `ChatRepository.update`, on Postgres. Given a chat titled since it was read, When it is written with a context, Then the title is the one read. Given the where "no title yet" on a titled chat, Then `ChatNotFoundError` and nothing written.
- Seam `ChatRepository.update` of a list, on Postgres. Given two chats, the second titled, When both are written where untitled in a transaction, Then `ChatNotFoundError` naming the second, and the first as it was.
- Seam `TitleChatUseCase.title`. Given a chat its user renames between the job's read and its write, Then `ChatNotFoundError`, and the user's title stays.
- Seam `RunRepository.insert`, on Postgres. Given a failed and a queued Run, When both are inserted at once, Then one statement, both answered in the order given.
- Seam `SchemaModel.generateMinted`. Given a model with an id, times and a field with a default of its own, Then the id and the times alone.
- Seam `AskMessageUseCase.ask`. Given a chat with a Run in work, When the user asks, Then `RunActiveError`, no insert, no event.

`behaviour-only-as-asked`: nothing a user sees changes, but for the lost column of Decision 1. Two effects nobody asked for: an ask's ids and times are generated before the limits are checked, not at the insert; a text the model refuses dies there too, and the api refuses it first (`apps/rest-api/chat/chat.http.ts:59`).

**Visible check:** `bun --bun vitest run --project unit application/core/chat packages/schema` (226 passed), and `git grep -nE 'AskableChat|ChatAsk\b|ChatRetry\b|MessageReply|selectMany|buildStartOutcome' -- application/core/chat` prints nothing.

**Commits.** The first two were taken apart from the diff in a copy and checked alone, the third is the whole ([v5-runs/checks-commits.txt](v5-runs/checks-commits.txt)).

| # | Commit | Holds |
|---|---|---|
| 1 | `:sparkles: feat` | rows 1 and 2 with their cases: 5 files, +184 |
| 2 | `:recycle: refactor` | row 13 with its cases, but the context reader: 13 files, +64 −55 |
| 3 | `:recycle: refactor` | rows 3 to 12 with their cases, 44 files, +1611 −1233; and the docs, 10 files |
| 4 | `:memo: docs` | the rules and `application/CLAUDE.md`, 12 files, once the code is accepted |

Commit 3 is large, as an insert's contract changes with every caller and fake. Its skeleton lands first where `/lab` asks for one. Its message names the rule lines the code breaks until commit 4: `update-writes-only-what-it-changes`, `effect-model-variants`, `verb-marks-the-kind-of-work`, `argument-shapes-derive-from-the-model`, `method-applies-its-own-rules` (all with the costs above).

**The Intent, proposed** (the act's sentence and the No-go; the main session writes them):
> An act on a chat, its messages or its Runs that can be refused is one pure static of the domain (`MessageAdmission`, `RunRetry`, `RunPickup`): it applies the policy and answers the whole model a factory made, or the refusal. A factory checks nothing. A repository inserts, updates and deletes models, one or a list; an update may state what its row must still hold.

> No chat union; no message variants by status, and no draft types: a new record is the whole model, its id and times handed to the factory.

**Open work this leaves, for `Later`**

- The places where an `ensure…` still hands back a value, as the fourth draft lists them: `kernel/llm/llm-call.ts:84` (L9), `scripts/stage/stage-policy.ts:10`, `scripts/worktree/worktree-policy.ts:17` and `:26`, `scripts/scripts-program.service.ts:28` (L7).
- Usage and user take the form in L4 and L6: `LlmUsagePricing.createLlmUsage` on a line of its own before the store's write, `selectMany` → `select`, the price refresh's list update.
- `services/`, `controllers/` and the other infrastructure keep their names (part 391).
