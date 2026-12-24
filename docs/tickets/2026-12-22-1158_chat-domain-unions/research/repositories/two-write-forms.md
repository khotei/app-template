# Two forms of a repository's writes, built end to end and compared

The whole result of the workflow `two-write-forms-end-to-end`, ordered by the owner in part 377 of
`request.md` and kept at `L4.139`: a `researcher` at `opus high` an option, then a `reviewer` at
`opus high` that compared them. 851,016 tokens, 114 tool calls, 97 minutes. **The builder of the
whole-models option failed on a network error**: it left source edits, no test, no report. The
comparer made that source compile and ran the rival writes and its own probes on it, so every
statement about whole models (M) is the comparer's. Everything is an agent's, each run in a
scratch copy with its own Postgres container; the main session reran none of it and checked one
thing, that the three patches apply (below). Paths are relative to the repository root.

**Base of every patch:** `HEAD` with `research/l11/domain-acts-shape-v4.diff` applied. Seen by
the main session at `44c5fd5597` in fresh scratch copies, `git apply --check` exit 0 for each:

| Patch | What it is | Size |
|---|---|---|
| [forms-d-drafts-and-sets.diff](forms-d-drafts-and-sets.diff) | D, drafts and sets, as its builder delivered it | 13 files, +600 −164 |
| [forms-mixed-insert-over-d.diff](forms-mixed-insert-over-d.diff) | over D: an insert that takes a draft or a whole model, the comparer's | 5 files, +39 −16 |
| [forms-m-whole-models-source.diff](forms-m-whole-models-source.diff) | M, whole models: the source its builder left, with the comparer's fix; 147 type errors stay in 15 test files | 21 files, +312 −280 |

The probe output is in `forms-runs/`: `d-builder-*.txt` the builder's runs of D, `compare-*.txt`
the comparer's (`m`, `mt` and `m-own` on M; `d-*` on D; `x-types` on the mixed insert). The probe
scripts are not kept, as they name a removed container's connection.

## The comparison

Yes, those are the options, but they are two separate choices: what `insert` takes, and what `update` takes. One warning first: only the drafts option (D) was delivered. The builder of the whole-models option (M) left unfinished source, with no report, no tests and no runs. I fixed its one type error and ran the rival writes and my own probes on it, so what I say about M is my evidence, not its builder's.

With whole models, a factory makes the complete record, id and times included. It must then read the clock, so seven domain functions become Effects. In return the use cases get shorter, and one call can make a message together with its Run.

With drafts, the domain stays pure and `insert` mints the id. The cost is four draft classes, and the Run can only be made after its message is stored.

On `insert` neither option loses data. A whole chat, message and failed Run handed to M read back exactly equal.

On `update` they differ. Writing the whole chat lost a title or a context whenever the other write landed between the read and the write. With a rename and a context cut running at once, all 40 of 40 chats lost one of the two. In the reply that gap lasts as long as the model takes to answer. Adding the title as read to the where did not repair it: it refused the user's rename and still lost the context. `update(set, where)` lost nothing in any order.

I would take `insert` accepting a draft or a whole model of any variant, and `update(set, where)`. I built that insert over D: 5 files, +39 -16, type check, lint, 222 unit cases and the integration cases pass. For a Run nothing changes, because its set is already the whole next model, guarded by its status. The decision is yours.

### Side by side

M = whole models (unfinished source, made to compile by me). D = drafts and sets (delivered). Paths are under `application/core/chat/`.

| Concern | M: whole models | D: drafts and sets |
|---|---|---|
| What a factory answers | The whole record: `ChatFactory.makeChat`, `MessageFactory.makeUserMessage` (an `AskedMessage` with its queued Run), `makeAssistantMessage` (with its completed Run), `RunFactory.queue`, `retry`. All are Effects | A draft with no id or times: `new ChatDraft`, `draftUserMessage`, `draftAssistantMessage`, `RunFactory.queue`, `retry`. All are plain functions |
| Status moves of a Run | `RunFactory.start`, `complete`, `fail`: the whole next variant, pure | The same |
| What insert takes | `insert(model)` or `insert([model])`, any variant. Bare fields without an id are refused | `insert(draft or insert fields)`, one or a list, any variant. A record already read is refused by its type |
| What update takes | `update(chat, where)`, `update([{ set: chat, where }])`; the same for a Run | `update({ title }, where)`, `update([{ set, where }])`; for a Run the set is the whole next variant |
| Where the id is minted | In the factory, before the limits are checked and before the write | In the insert, when absent; an id handed in is kept |
| Flow: ask | `message = yield* ChatAsk.ask(chat, text)`; `messages.insert(message)`; `runs.insert(message.run)` | `draft = ChatAsk.ask(chat, text)`; `stored = messages.insert(draft)`; `run = runs.insert(RunFactory.queue(stored))` |
| Flow: reply | `chats.update(new Chat({ ...chat, context }), key)`; `message = makeAssistantMessage(started, answered)`; `messages.insert(message)`; `runs.update(message.run, { id, status })` | `chats.update({ context }, key)`; `message = messages.insert(draftAssistantMessage(...))`; `runs.update(RunFactory.complete(started, { assistantMessageId: message.id, usage }), { id, status })` |
| Flow: rename | `return chats.update(new Chat({ ...chat, title }), key)` | `{ updatedAt } = chats.update({ title }, key)`; the controller builds the renamed chat |
| Flow: automatic title | `chats.update(new Chat({ ...chat, title }), { ...key, title: none })` | `chats.update({ title }, { ...key, title: none })` |
| Flow: retry | `queued = yield* ChatRetry.retry(chat)`; `runs.insert(queued)` | `draft = ChatRetry.retry(chat)`; `queued = runs.insert(draft)` |
| New machinery | `SchemaModel.generate`, `InsertOf`, `SchemaRowCodec.encodeInsert`, `ChatFactory`; the four draft classes and `omitMinted` go | `RunStored`, `decodeStored`, an overloaded front on five write methods; drafts and `omitMinted` stay |
| Files and lines | Source only: 21 files, +312 -280. Still owed: 15 test files with 147 type errors, and the docs | All: 13 files, +600 -164. Source: 4 files, +253 -99. No caller changed |
| What a caller must remember | Read the chat again just before the write, and even then a gap stays; the where must name the same chat as the model | Pass only the changed fields; the title job must add `title: none` |
| Rivals lost | 3 of the pairs, at 0 ms and at 1 s: rename then cut (title gone), cut then automatic title (context gone), cut then rename (context gone). At once: 40 of 40 chats lost a column | None. All 40 distinct lines equal the base's |
| The same with the title as read in the where | Cut then rename and cut then title still lose the context; the user's rename and the cut now die when a title landed first | Not needed |
| Runs under rivals | Same as the base | Same as the base |
| What the compiler refuses | A partial set; bare insert fields; a Run's where with no status. It accepts an insert that stores nothing and hands its argument back, and an update that does the same | An insert that hands its argument back; a failed Run with no failure; an empty set; a Run's where with no status. It accepts a whole chat as the set |
| A new required field (`pinned`) | 1 error in source, `chat-factory.ts` | 2 errors in source (controller, repository), 27 in tests |
| A new status (`paused`) | 6 errors in source | 6 errors in source, 1 in a unit test, and more in `apps/e2e` |

### The mixed pairs

Insert and update do not depend on each other, so there are four pairs.

**Whole model in, set and where on update.** Factories as in M, `SchemaRowCodec.encodeInsert` in the repositories, and D's updates. It loses nothing: M's inserts read back equal, and D's updates pass every rival. You pay for the factories as Effects (7 functions) and for 15 test files to rewrite. I did not build this exact pair; each half ran in its own tree.

**Draft in, whole model on update.** D's insert with M's update. This is the worst pair. It keeps the four draft classes and still loses a chat's title or context, because the loss comes only from the update.

**My pick: the first pair, widened, so insert takes either form.** D as built, with the insert's type also accepting the whole model. D's insert already stored a whole chat correctly when I forced one through a cast; only its type refused it. The change is one type and a wider `makeInsert`:

```diff
// application/core/chat/infra/data/chat.repository.ts
- export type ChatFields = (typeof Chat.insert)['~type.make.in']
+ export type ChatFields = (typeof Chat.insert)['~type.make.in'] | InsertOf<typeof Chat>
```

It is 5 files, +39 -16 over D. Now `runs.insert(failedRun)`, `messages.insert(userMessage)`, `chats.insert(chat)` and a list mixing a whole message with a draft all compile. A whole failed Run read back equal, and a whole message kept its id and time. An insert with a missing user, a missing failure, a missing status or an explicit `run` is still refused. All rival lines equal the base. The factories can stay as drafts now, and any one of them can move to whole models later without touching a repository.

Patch: forms-mixed-insert-over-d.diff

### Each claim, judged

- **M, refuted.** The option was built and reported
  - What is true: No report was handed to me, and its patches/ and runs/ folders are empty. Its copy holds uncommitted source edits (21 files), no changed test and no changed doc. Its container twoForms-models-pg is still running.
  - Shown by: ls of scratchpad/twoForms-models; git status and git diff --stat in its copy; docker ps
- **M, refuted.** The source as left compiles
  - What is true: One place fails: packages/schema/schema-row-codec.ts:126, because `InsertableModel` does not say its encoding needs no service. Adding `EncodingServices: never` clears every source error. 147 errors stay in 15 test files.
  - Shown by: effect-tsgo -b on my copy, before and after the fix
- **M, holds.** insert(model) stores the model as given, field for field
  - What is true: A whole chat with its own times, a message with its Run and a whole failed Run read back with no differing field. A time of 1000.4 ms was already 1000 in the model, so nothing was lost at the insert.
  - Shown by: my probes O7, O7b, O7c, O8 on Postgres 18.6
- **M, refuted.** update(model, where) on a chat keeps rival writes
  - What is true: It loses the other column in three pairs whenever the rival lands after the read, at 0 ms and at 1 second. At once on two connections, 34 chats lost the title and 6 lost the context, of 40.
  - Shown by: the builders' rival script ported to M (C4, C5, and the added cut-then-rename pair), and my probe O10
- **M, refuted.** Naming what was read in the where repairs it (the title as read)
  - What is true: The user's rename dies when the automatic title landed first, and the cut dies when a rename landed first. A cut context is still lost, as the where has no context field.
  - Shown by: second rival run on M, title as read added to the where
- **M, holds.** A Run's update(model, where) keeps its guard
  - What is true: Every Run rival line equals the base's.
  - Shown by: the same rival run, cases R1 to R4 and P2
- **D, holds.** Type check, lint, format, 560 unit cases and 38 integration cases pass
  - What is true: Type check 0, lint and format clean, 560 unit. Integration ran together with the probes: 91 cases passed, 38 of them the repository cases by the builder's count.
  - Shown by: rerun on my copy and my own Postgres
- **D, holds.** All rival-write lines are identical to the base's
  - What is true: All 40 distinct lines are equal. The builder's 41 counts one line printed twice.
  - Shown by: rerun of its probe, compared with models-runs/draw-base.txt
- **D, holds.** The added probes: failed Run inserted whole, a list in its own order, a list failing at its third record, an id already stored, `title: undefined` under a cast
  - What is true: Each gave the result reported, the 40-chat races included.
  - Shown by: rerun of lists.probe.e2e.ts
- **D, holds.** 38 wrong bodies: 10 refused by the compiler, the rest caught by integration cases, none by a unit case, one caught by nothing
  - What is true: The rerun matches line by line. The one caught by nothing is the chat's list update answered in reverse.
  - Shown by: rerun of the builder's wrong.py, all 38
- **D, not judged.** The base's own guard case misses a dropped status in the Run's where
  - What is true: With the rewritten case, a dropped status turns it red. I did not run the change against the base's text.
  - Shown by: wrong-body rerun, last line
- **D, holds in part.** A record already read cannot be passed to insert
  - What is true: Only the type refuses it. At run time the insert takes a whole new chat and stores it equal, field for field.
  - Shown by: my probe O7 on D, and the mixed insert, which compiles and runs
- **D, holds.** A whole chat passed as the set compiles and would write back every column as read (left unverified by its builder)
  - What is true: It compiles and does erase a rival's column: a chat read before the cut, handed over for a rename, left the context null.
  - Shown by: my probe O5 on D
- **D, refuted.** A new required field costs four type errors
  - What is true: 29 errors: controller 1, repository 1, fixture 1, unit test 1, and 25 in the chat's integration file, which the report leaves out. In production code it is 2.
  - Shown by: `pinned: Schema.Boolean` added to Chat, effect-tsgo -b
- **D, holds in part.** A new status of a Run costs seven type errors
  - What is true: Seven inside `application/`, as listed. `apps/e2e/api/chat.e2e.ts` also fails, at lines 19 and 52, with more errors that follow from them.
  - Shown by: a `paused` variant added to Run, effect-tsgo -b
- **D, holds.** No model, factory, policy, controller or use case changed; 13 files, +600 -164
  - What is true: The sizes are exact, and source is 4 files, +253 -99.
  - Shown by: git diff --numstat against the base
- **D, holds.** The patch was not checked on a newer commit
  - What is true: I closed that gap: it applies and passes on d0cddd6de8 with the domain draft applied.
  - Shown by: my copy was made from that commit
- **D, not judged.** One call opens one span, a list included
  - What is true: By reading only: D names the span on the list function. M names it on the per-record function for updates, so a list of N opens N spans.
  - Shown by: d chat.repository.ts:112, m chat.repository.ts:82; no trace was taken

### Findings

- M, `application/core/chat/infra/data/chat.repository.ts:82` (updateOne) — bug, data loss: a rename while a reply is being written is erased when the reply stores its cut context. Shown: rival case C4 ended `title=null context=cut`. By reading, the gap covers the whole model call, since the chat is read before the reply is asked for and written after it (reply-to-message.use-case.ts, `answer` then `completeRun`).

- M, the callers' `new Chat({ ...chat, title })` in user-chat-controller.ts, title-chat.use-case.ts and reply-to-message.use-case.ts — breaks `update-writes-only-what-it-changes` (strict): 'only the fields it changes … not `{ ...order, note }`'. Fix: D's set.

- M, `application/core/chat/domain/run/run-factory.ts`, `message-factory.ts`, `chat-factory.ts`, `chat-ask.ts`, `chat-retry.ts` — breaks `business-rule-is-pure` (strict): 'a pure function of the values passed in (the time and ids included)'. Seven functions now read the clock. A form where the caller passes the id and the time would keep the rule; nobody built it.

- M, `chat.repository.ts:82`: the where and the model can name two different chats. Chat A handed over under chat B's where wrote A's title into B. Shown: my probe O9. D has no id in its set, so named fields cannot do this, though a whole chat as the set still can.

- M, `chat.repository.ts`, `run.repository.ts`: an insert with its database statement removed still compiles, because it answers its own argument. Shown: two mutations, type check clean. In D the compiler refuses the same body.

- M, a list update naming one chat twice, both made from one read, a title then a context: the second record erased the first one's title. Shown: my probe O3. In D the same list keeps to the named fields, so only a repeated field is overwritten.

- M, `chat.repository.ts`, the update's doc says it answers 'the chat as stored', but its Run is the one the caller handed in: a chat holding a failed Run was answered as failed while the stored Run was queued. Shown: my probe O4. D answers only `updatedAt`, though its controller also keeps the Run it read.

- M left out: every test file, the docs, the comparison of the row stored, the rival runs and the smallest repair, all of which its brief asked for.

- D, `docs/knowledge/database.md:124-131`: the example still shows the insert of one row, `db.insert(chats).values(row)`, which the patch replaced with a list of rows. Breaks `one-change-per-commit` (strict): 'its tests and docs with it'. Shown by reading the patched file.

- D, `docs/knowledge/database.md:101`: the edited line is 120 characters long and the paragraph was not wrapped again. Reading cost only.

- D, `chat.repository.ts`, `ChatSet`: a whole chat is accepted as the set and brings M's loss back. Shown: my probe O5. A type that refuses a set holding `id` would close it; I did not build one.

- D bends `write-opens-no-transaction` (strict) and `variation-is-a-value` (form) for a list update, one statement a record. Its report names both, and your word on lists orders it, so the rules' text must follow. M does the same.

- Owner's word bent by D: 'insert should accept any type not only draft'. D takes any variant's fields but refuses a whole model. The mixed insert meets the word in full.

- Owner's word bent by M: 'update has one more where', with nothing said of losing a write. M follows the word, and the loss is its price.

### Questions for the owner

- What should `insert` take? (a) a draft or insert fields only, as D is built; (b) a whole model only, as in M; (c) either one, any variant. My pick: (c). It is +39 -16 lines over D and already runs.

- What should a chat's `update` take? (a) `update(set, where)` with only the changed fields; (b) the whole chat and a where, which lost a title or a context in my runs; (c) the chat as read and the next chat, `update({ from, to })`, built earlier: its kept runs lose no column, but a user's rename to the title they had read is skipped if another rename landed in between. I did not rerun (c). My pick: (a).

- Who makes the id of a new record? (a) the insert, so factories stay pure and answer drafts; (b) the factory, which then reads the clock and bends the rule that a business rule is pure; (c) the caller passes the id and time in, which keeps factories pure but adds an argument at each call, and nobody built it. My pick: (a). With an insert that takes either form you can change this later without touching a repository.

- If drafts stay, should both factories say so? Today a message says `draftUserMessage` and a Run says `queue`, which is what made you ask why a Run is not a draft. (a) `draft…` on both; (b) leave the names. My pick: (a).

- Should a whole chat be refused as an update's set? (a) refuse it by type; (b) leave it to review. My pick: (a), if the type stays short. It is not built yet.

### Unverified by the comparer

- M's report, patch and claims do not exist, so nothing its builder meant to say could be checked. My M runs use its unfinished source plus my fix of three lines.
- M's unit and integration cases: its tests were never rewritten. 23 of 28 chat unit files fail to load, and the three repository integration files fail, as they still use the drafts and bare fields.
- M's repair by a version of the row, or by passing the chat as read, was not rerun by me. The earlier runs kept in models-runs/ cover them: guarded by updatedAt it refuses or loses, and `update(to, from)` keeps both columns.
- The exact pair 'M's insert with D's update' was not built as one tree. The insert that takes either form was.
- The rivals ran against the repositories and the domain functions, not through the api, the workers or a real queue.
- No make check, no system test and nothing against the AWS emulator was run, as the limits forbid.
- Spans, the time of a long list, and deadlocks between two lists were not measured.
- The usage, user and price repositories were not looked at in either form.
- I read the rules that bear on this choice, not every rule file, so the list of bends may be incomplete.
- The branch moved to 44c5fd5597 while I worked. By its file list that commit changes only the ticket's docs; I did not rerun on it.
- Left behind: my container twoForms-compare-pg is removed and no process of mine runs. My folder scratchpad/twoForms-compare holds three trees (d, m, x), runs/, probes/ (M's rival and own probes) and patches/ (option-m-compiles.diff, mixed-insert-over-D.diff). The container twoForms-models-pg belongs to M's builder and still runs; I did not touch it. I wrote nothing in the repository.
- Not judged: D's test doubles beyond the type check, their passing cases and one reading; M's comments and docs.

## Option D as its builder reports it

A factory answers a draft for a new record and the whole next model only for a status move of a Run. Insert takes the model's insert fields, so a draft fits, and so do the fields of a failed Run. Update takes a set and a where, and both insert and update take one record or a list. The base already worked this way for one record, so no model, factory, policy, controller or use case changed. The work is in the three repositories (+252 -98), the test doubles and the integration cases; one unused type export went. Type check, lint, format, 560 unit cases and 38 integration cases on my own Postgres 18 pass. All 41 rival-write lines are identical to the base's: the user's rename always wins over the automatic title, no column is lost, and one Run is started once. A failed Run inserts and reads back whole, and a list insert answers each record in its own place. A list update that fails at its third record keeps the first two unless the caller opened a transaction. What did not hold: the compiler does not notice a list answered for one record, or one for a list; only integration cases do. A record already read from the database cannot be passed to insert, because its times lack the brand the insert type asks for. Two mistakes still compile at a call: a whole chat as the set, which would write back every updatable column as read, and a whole chat as the where.

### The full API

Copied from the build. Files are under `application/core/chat/`. Only the repository part is new; the models, factories and policies are the base's, unchanged.

**Drafts** (`domain/**/*.model.ts`, unchanged)

```ts
export class ChatDraft extends Schema.Class<ChatDraft>('ChatDraft')(SchemaField.omitMinted(Chat)) {}
export class UserMessageDraft extends Schema.Class<UserMessageDraft>('UserMessageDraft')(
  SchemaField.omitMinted(UserMessage),
) {}
export class AssistantMessageDraft extends Schema.Class<AssistantMessageDraft>(
  'AssistantMessageDraft',
)(SchemaField.omitMinted(AssistantMessage)) {}
export class QueuedRunDraft extends Schema.Class<QueuedRunDraft>('QueuedRunDraft')(
  SchemaField.omitMinted(QueuedRun),
) {}
```

**Factories, acts and policies** (signatures, unchanged)

```ts
MessageFactory.draftUserMessage = (chat: Pick<Chat, 'id' | 'userId'>, text: string): UserMessageDraft
MessageFactory.draftAssistantMessage = (started: StartedRun, text: string): AssistantMessageDraft
RunFactory.queue = (message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>): QueuedRunDraft
RunFactory.retry = (failed: FailedRun): QueuedRunDraft
RunFactory.start = (queued: QueuedRun): StartedRun
RunFactory.complete = (
  started: StartedRun,
  reply: { readonly assistantMessageId: MessageId; readonly usage: RunUsage },
): CompletedRun
RunFactory.fail = (active: ActiveRun, cause: Cause.Cause<unknown>): FailedRun
RunFactory.startOrAbandon = (active: ActiveRun): RunStartOutcome

ChatAsk.ask = (chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: string): Result.Result<UserMessageDraft, RunActiveError>
ChatAsk.isNew = (chat: Pick<Chat, 'run'>): boolean
ChatRetry.retry = (chat: Pick<Chat, 'run'>): Result.Result<QueuedRunDraft, RunNotRetryableError>
RunStart.start = (newest: Run): Result.Result<RunStartOutcome, RunNotFoundError>

ChatAskPolicy.ensureNoActiveRun = (chat: Pick<Chat, 'run'>): Result.Result<void, RunActiveError>
RunStartPolicy.isActive = Run.isAnyOf(activeRunStatuses)   // narrows to ActiveRun
RunRetryPolicy.isRetryable = Run.isAnyOf(['failed'])       // narrows to FailedRun
```

**ChatRepository** (`infra/data/chat.repository.ts`)

```ts
export type ChatFields = (typeof Chat.insert)['~type.make.in']
export type ChatSet = RequireAtLeastOne<Omit<typeof Chat.update.Type, 'id' | 'updatedAt'>>
export type ChatWhere = Types.Simplify<Partial<Pick<Chat, 'title'>> & Pick<Chat, 'id' | 'userId'>>
export interface ChatUpdate {
  readonly set: ChatSet
  readonly where: ChatWhere
}

readonly insert: {
  (fields: ChatFields): Effect.Effect<Chat>
  (fields: ReadonlyArray<ChatFields>): Effect.Effect<ReadonlyArray<Chat>>
}
readonly update: {
  (set: ChatSet, where: ChatWhere): Effect.Effect<Pick<Chat, 'updatedAt'>>
  (updates: ReadonlyArray<ChatUpdate>): Effect.Effect<ReadonlyArray<Pick<Chat, 'updatedAt'>>>
}
```

**MessageRepository** (`infra/data/message.repository.ts`). It has no update, because a message is never changed.

```ts
export type MessageFields<A extends Message['author'] = Message['author']> = {
  readonly [K in A]: Types.Simplify<
    Omit<(typeof Message.cases)[K]['insert']['~type.make.in'], 'author'> &
      Pick<(typeof Message.cases)[K]['Type'], 'author'>
  >
}[A]
type MessageMinted = Pick<Message, 'createdAt' | 'id'>

readonly insert: {
  <F extends MessageFields>(fields: F): Effect.Effect<F & MessageMinted>
  <F extends MessageFields>(
    fields: ReadonlyArray<F>,
  ): Effect.Effect<ReadonlyArray<F & MessageMinted>>
}
```

**RunRepository** (`infra/data/run.repository.ts`)

```ts
export type RunFields<S extends Run['status'] = Run['status']> = {
  readonly [K in S]: Types.Simplify<
    Omit<(typeof Run.cases)[K]['insert']['~type.make.in'], 'status'> &
      Pick<(typeof Run.cases)[K]['Type'], 'status'>
  >
}[S]
export type RunUpdateWhere = Types.Simplify<
  Pick<Run, 'id'> & { readonly status: ReadonlyArray<Run['status']> }
>
export interface RunUpdate {
  readonly set: Run
  readonly where: RunUpdateWhere
}
export type RunStored<R extends Pick<Run, 'status'>> = Extract<
  Run,
  { readonly status: R['status'] }
>

readonly insert: {
  <F extends RunFields>(fields: F): Effect.Effect<RunStored<F>>
  <F extends RunFields>(fields: ReadonlyArray<F>): Effect.Effect<ReadonlyArray<RunStored<F>>>
}
readonly update: {
  <T extends Run>(set: T, where: RunUpdateWhere): Effect.Effect<RunStored<T>>
  <U extends RunUpdate>(
    updates: ReadonlyArray<U>,
  ): Effect.Effect<ReadonlyArray<RunStored<U['set']>>>
}
```

**What a call may pass** (my compiler probe, `runs/types.txt`)

| Call | Verdict |
|---|---|
| `chats.insert(new ChatDraft({ userId }))`, `chats.insert({ userId })` | compiles |
| `runs.insert({ chatId, failure: { cause }, status: 'failed', userId, userMessageId })` | compiles, answers `FailedRun` |
| the same with no `failure`, or with no `status` | refused |
| `chats.insert(storedChat)`, `messages.insert(storedMessage)`, `runs.insert(storedFailedRun)` | refused: a time as read is not branded `Override` |
| `chats.insert({ run, userId })`, the relation given | refused |
| `chats.insert({ createdAt: Model.Override(time), userId })` | compiles |
| `chats.update({}, where)`, an `id` or `updatedAt` written as a literal in the set, set and where swapped | refused |
| `chats.update(wholeChat, where)`, `chats.update(set, wholeChat)` | compiles |
| `runs.update(RunFactory.start(queued), { id })`, no status in the where | refused |
| `runs.update(RunFactory.start(queued), { id, status: ['completed'] })`, a wrong guard | compiles |

### The five flows

Copied from the build. No caller changed against the base: `git diff base..HEAD` over `domain/`, `use-cases/` and `controllers/` is empty.

#### 1. A user asks in a new chat

```ts
// controllers/user-chat-controller.ts, createChat
return yield* chats.insert(new ChatDraft({ userId }))

// use-cases/ask-message.use-case.ts
const createMessage = Effect.fnUntraced(function* (draft: UserMessageDraft) {
  const stored = yield* messages.insert(draft)
  const run = yield* runs.insert(RunFactory.queue(stored))
  return new AskedMessage({ ...stored, run })
}, transaction.run)

const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const draft = yield* Effect.fromResult(ChatAsk.ask(chat, text))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const message = yield* createMessage(draft)

// the queue refused the event
runs.update(RunFactory.fail(message.run, Cause.fail(error)), {
  id: message.run.id,
  status: [message.run.status],
})
```

The message and its queued Run are stored in one transaction. The Run is drafted from the stored message, whose id exists only after its insert. A second active Run in the chat dies on the unique index, and the failure after a refused send is guarded by the status the Run was stored in.

#### 2. The worker replies, with a cut context

```ts
// use-cases/reply-to-message.use-case.ts
Started: ({ from, to }) => runs.update(to, { id: from.id, status: [from.status] }),

// completeRun, inside transaction.run
yield* Effect.transposeOption(
  Option.map(context, (next) =>
    chats.update(
      { context: Option.some(next) },
      { id: started.chatId, userId: started.userId },
    ),
  ),
)
const message = yield* messages.insert(
  MessageFactory.draftAssistantMessage(started, answered.text),
)
const completed = RunFactory.complete(started, {
  assistantMessageId: message.id,
  usage: answered.usage,
})
yield* runs.update(completed, { id: started.id, status: [started.status] })
```

The start is written first, on its own. The context column alone, the assistant's message and the completed Run are then stored in one transaction. The Run's writes are guarded by the status it was read in. The context needs no guard, since it writes no other column.

#### 3. The user renames

```ts
// controllers/user-chat-controller.ts, renameChat
const chat = yield* chats.getOne({ id, userId })
const renamed = { title: Option.some(title) }
const { updatedAt } = yield* chats.update(renamed, { id: chat.id, userId })
return new Chat({ ...chat, ...renamed, updatedAt })
```

Only the title and `updatedAt` are written. The where holds the chat and its user, with no title in it, so the user's rename always lands.

#### 4. The title job

```ts
// use-cases/title-chat.use-case.ts
// Only the user's untitled chat takes the title, so a rename by the user always wins.
const untitled = { id: where.chatId, title: Option.none(), userId: where.userId }
yield* chats.getOne(untitled)
yield* chats.update({ title: Option.some(proposed) }, untitled)
```

Only the title is written, and only while the chat has none. A rename that landed in between makes the write match no row, so it dies.

#### 5. A retry of a failed Run

```ts
// use-cases/retry-message.use-case.ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const draft = yield* Effect.fromResult(ChatRetry.retry(chat))
yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
const queued = yield* runs.insert(draft)

// the queue refused the event
runs.update(RunFactory.fail(queued, Cause.fail(error)), {
  id: queued.id,
  status: [queued.status],
})
```

One new queued Run of the same user message is stored. The unique index on active Runs refuses a second one, and the failure after a refused send is guarded by the queued status.

#### The list forms and a failed Run

No production code calls these; they are from my integration cases.

```ts
const stored = yield* runs.insert([
  { ...fields, failure: { cause: '529 overloaded' }, id, status: 'failed' },
  new QueuedRunDraft({ chatId, userId, userMessageId }),
  { ...fields, assistantMessageId: replyId, status: 'completed', usage },
])
const written = yield* chats.update([
  { set: { title: Option.some(lisbon) }, where: keyOf(third) },
  { set: { title: Option.some(trip) }, where: keyOf(first) },
])
```

### What had to be written

Lines are from `git diff --numstat base..HEAD`.

| File | What | Lines | Kind |
|---|---|---|---|
| `infra/data/chat.repository.ts` | `ChatFields` and `ChatSet` read off the model's insert and update variants; `ChatUpdate`; insert and update overloaded | +85 -28 | overload bodies are new, the statements only moved |
| `infra/data/message.repository.ts` | `MessageFields` read off the insert variant; insert overloaded | +53 -22 | same |
| `infra/data/run.repository.ts` | `RunFields` now lets the id and times in; `RunUpdate`, `RunStored`; insert and update overloaded; `decodeStored` | +114 -48 | `RunStored` and `decodeStored` are new |
| `packages/schema/index.ts` | `MintedKeys` no longer exported, as nothing outside reads it | +1 -1 | removal |
| `docs/knowledge/database.md` | what an insert takes, the list update | +6 -4 | docs |
| `__tests__/testing/chat-repository.test-fake.ts` | doubles that answer one or a list; `storedAs`, `stubRunUpdate`, a `before` option | +121 -41 | new test support |
| four unit test files | inline doubles replaced by the shared ones | +17 -14 | changed calls |
| three integration files | list cases, a kept id, a rewritten guard case | +203 -6 | new cases |

**New machinery in production code**
- Per repository, an inner `insertMany` or `updateMany` with an overloaded function in front that picks one or a list. This is written five times.
- One helper type, `RunStored`, and one helper, `decodeStored`, which narrows a decoded Run to the status written with no cast.
- No new codec function, no minting service, no new domain unit.

**Kept from the base:** the four draft classes and `SchemaField.omitMinted`. `SchemaRowCodec.makeInsert` and `makeUpdate` are unchanged.

### Size

Against the base: 13 files, +600 -164.
- Source: 4 files, +253 -99 (three repositories and one export line).
- Tests: 8 files, +341 -61.
- Docs: 1 file, +6 -4.
- Models, factories, policies, use cases, controllers: 0 lines.

### Rival writes

**Against the base:** the same probe script was run on this build. All 41 lines equal `models-runs/draw-base.txt` (`diff` empty). It was rerun after the last test edit with the same result. "After" means the rival lands between this call's read and its write; "before" means it landed before the read. Results were the same at 0 ms and at 1 second.

| Probe | After | Before |
|---|---|---|
| Two titles in turn | second died, first stays | refused before the write (`ChatNotFoundError`) |
| User's rename, then automatic title | title died, the user's stays | refused before the write, the user's stays |
| Automatic title, then rename | wrote, the user's stays | the same |
| Rename, then cut context | wrote, both kept | the same |
| Cut context, then automatic title | wrote, both kept | the same |
| Rename to Other, then to the title as read | wrote, the asked title stays | the same |
| Two deliveries start one queued Run | second died, row started | the domain answers Abandoned and the Run is failed |
| Complete a Run failed meanwhile | died, row failed | refused before the write (`RunNotFoundError`) |
| Refused send, a worker started the Run | died, row started | not applicable: it never re-reads |
| Refused send, a worker completed the Run | died, row completed | not applicable |

On two connections at once: two titles, 1 of 2 wrote; two starts, 1 of 2 wrote. A chat whose `updated_at` has microseconds is renamed normally.

**Added probes** (no base run to compare with)
- Cut context, then rename: wrote, both kept, in all four combinations.
- Automatic title, then cut context: wrote, both kept, in all four combinations.
- Two titles at once, 40 chats: exactly one writer each time.
- Rename and automatic title at once, 40 chats: every row ended with the user's title.
- Insert of a failed Run: answers a `FailedRun` with its cause, `getOne` reads the same, the row holds status failed and the failure text.
- List insert of three messages, compared place by place with no sort: each id's row holds that message's text.
- List update of five, the third misses its guard: inside a transaction no row changed; outside one the first two stayed written and the last two did not run.
- Insert with an id already stored: died.
- A set holding `title: undefined`, forced through a cast: wrote, and erased the stored title. The compiler refuses it without the cast.

### Wrong bodies

38 wrong bodies, each type-checked, and where it compiled run against the chat's unit and integration cases (`runs/wrong.txt`). No unit case caught any that compiled, because unit tests replace the repositories.

**Refused by the compiler**
- The argument handed back in place of a stored record: every insert, for one and for a list, and the chat's update for one.
- A message insert that drops the draft's fields.
- A Run write that answers any variant, or always the queued one.

**Accepted by the compiler, an integration case turns red**
- A list answered for one, and one answered for a list: all five methods.
- A list answered in reverse: all three inserts and the Run's update.
- A list written last to first: both updates.
- Nothing stored while the made value is answered: all three inserts and the chat's update.
- A Run update that hands its set back, unstored or in place of the row.
- A message answered with another author, or with another message's id.
- A Run's status narrowed through a type argument typed by hand.
- A chat's where that loses its title.
- A Run's where that loses its status. The base's case stayed green on this, because a table check refused that write anyway. I rewrote the case to a refused send against a started Run, and it now turns red.

**Accepted and caught by nothing**
- A chat list update that answers in reverse. It answers only times, which are equal under the test clock.

### Checks

Run on the final code; output in `runs/checks.txt`.

| Command | Result |
|---|---|
| `"$(bunx effect-tsgo get-exe-path)" -b` | exit 0 |
| `bun lint` | no problems in 371 files |
| `bun fmt --check` | all 407 files formatted |
| `bun --bun vitest run --project unit application/core/chat packages/schema kernel/data` | 232 passed |
| `bun --bun vitest run --project unit` | 560 passed |
| the three repositories' integration files, my Postgres 18.6 | 38 passed |
| `git apply` of the patch on a fresh `77b172d68e` plus `domain-acts-shape-v4.diff` | applies; `application`, `packages` and `docs` equal my copy |

`make check` was not run, as the limits forbid it.

### What a developer lives with

**What a caller must remember**
- The where carries the guard. The compiler asks for a Run's `status` but not for the right one, and does not ask the title job for `title: Option.none()`. Unit cases of the use cases check what was passed.
- A set names only the changed fields. A whole chat as the set compiles, and by the known behaviour it would overwrite a rival's column.
- A new record has two forms, the draft and later the model, so there are four draft classes to know.
- A record already read cannot go into insert as it is. To store a failed Run you write its fields.
- A rename gets back only `updatedAt`, and the controller builds the renamed chat.
- A list update is all or nothing only inside the caller's transaction.

**What a test double must do**
- Answer both forms, and for a Run the right variant. The shared doubles grew by 80 lines net. A one-line inline stub of an insert or update no longer compiles unless it dies.

**A new field of a model** (tried: a required `pinned` on `Chat`)
- It reaches the draft, the insert fields and the set by itself. Four type errors: the controller's `ChatDraft`, the row insert until the table has the column, one fixture, one test.

**A new status of a Run** (tried: `paused`)
- Seven type errors: the ask's policy, the context cutter, four in the Run's repository against the database's list of statuses, and one model test. The insert, update and answer types follow with no edit. A draft class is needed only if a factory makes a new Run in that status.

**A new repository:** about 20 lines of overload code for each write method, repeated by hand.

### Rules and words it bends

- write-opens-no-transaction (strict: a write is one statement): a list update is one statement a record. Cost: outside a transaction the earlier records stay written. It follows the owner's word that update takes a list.
- variation-is-a-value (form: a write that sets other values on each record is one call per record): the list update takes them in one call, on the same word. Cost: the rule's text must change.
- one-concept-one-form, as the base already bends it: RunFactory.queue and retry answer drafts without saying draft, while MessageFactory says draftUserMessage. Not changed here. I did not open this rule's file; the bend is as the base's account states it.
- Owner's word 'but why draft for insert?? Our model and factory create true model with id, and etc.': this option keeps drafts. A factory makes no id, and the insert mints it. That is what the option is.
- Owner's word 'insert should accept any type': met for any variant's fields, not for a whole model already read. The compiler refuses a stored FailedRun because its times are not branded Override.
- The drafted, not yet accepted rule answer-type-follows-the-argument allows an overload only where production callers pass each form. No production code passes a list today, so its text would need the exception already worded in generics/rule-revision.md.
- choice-over-a-closed-set-is-total (strict): the bodies branch by a ternary on whether the argument is one or a list. Only the drafted rule text clears that by name.

### Unverified by the builder

- That a whole chat passed as the set overwrites a rival's title or context: I showed only that the call compiles. The loss was shown by the earlier build's runs, not by mine.
- That the base's own guard case misses a dropped status: I saw it on my build, where that case was still the base's text. I did not run the change on the base itself.
- The rivals ran against the repositories and domain functions, not through the api or the workers.
- No system test, no make check and nothing against the AWS emulator was run.
- The time of a long list update was not measured. The earlier report has 54 to 101 ms for 100 chats, one statement each.
- Tracing was not observed. By reading, one call opens one span named for the operation, a list included, and an empty list opens none.
- The usage, user and price repositories were not touched or tried in this form.
- The patch was checked on 77b172d68e. The branch has since moved to be5c80f42c, and I did not check it there.
- The rule list was read by name from make review-rules (42 files, always-loaded ones included). I read about ten of those rule files, not every one, so the list of bends may be incomplete.

