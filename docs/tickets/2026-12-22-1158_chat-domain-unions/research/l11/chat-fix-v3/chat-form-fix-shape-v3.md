### Shape of the fix: the chat's differences from itself, what the review found, and the guard

**What changed since v2**

- Decisions 1 and 2 are answered: yes to both (`request.md`, part 414). `L11.7` now carries the
  sentence of `business-rule-is-pure` beside the factory.
- New, on his word: a guard on `updatedAt` in the chat's update (`L11.14`, Decision 5). It is the last
  commit, so dropping it is leaving out the tip.
- The base: `1356ea0752` with L13's six rule diffs over it. The seven commits of v2 applied unedited.
- Two costs of Decision 2 go with `L11.14`: the `500` for a rename and the second billed title.

A fix of L11, on the owner's order (`request.md`, parts 408 and 414) and on the review of the lab's
branch. Drawn as [chat-form-fix-shape-v3.diff](chat-form-fix-shape-v3.diff), 31 files, +613 −263.
Paths are under `application/core/chat/` unless said; a line number is the base's.

`Already there:` the form of each fix: a factory that makes a whole new record from what it is
handed and its `minted` id and times (`domain/run/run-factory.ts:22`,
`domain/message/message-factory.ts:26`); an update that dies when it writes nothing
(`application/supporting/usage/data/llm-price.repository.ts:56`, `infra/data/run.repository.ts:77`);
an update stated under the time its record was read with
(`application/supporting/usage/services/facade/llm-price-refresher.service.ts:58`); a `message`
getter on every domain error of `application/` but two and `IdentityUnknownError`. `ChatFactory`:
none, searched `class ChatFactory`. A write read again after a lost race: none, searched
`Effect.retry(` (two uses, both calls to the outside).

`Decisions:`

- `[Q:ai]` **The guard with a miss that dies turns an ordinary rename into a `500`, and fails a reply
  already paid for. Shall a lost race be typed and the chat read again instead?** Recommended: yes,
  (b) of Decision 5, drawn as `L11.14`.

**5. A chat's update states the time it was read with; a lost race reads the chat again. Pick: (b).**

The answers to Decision 2 (a miss dies) and to the guard meet here. With the guard, losing a race is
a miss. Each race was run over the real repositories, use cases, handlers and api on Postgres, the
rival writing whole between the loser's read and its write
([runs/guard-races.txt](runs/guard-races.txt)):

| The one that loses its window | No guard (`L11.13`) | (a) guard, a miss dies | (b) guard, read again |
|---|---|---|---|
| rename, to the title's job | `200`, the user's title | **`500`, the automatic title stays** | `200`, the user's title |
| title's job, to a rename | the user's title; an error line; **2 titles billed** | the same; **2 titles billed** | the user's title; Info "title skipped"; 1 title billed |
| rename, to a reply's cut | `200`, **the context lost** | **`500`**, the context kept | `200`, both kept |
| reply's cut, to a rename | **the user's title lost**, the reply stored | the user's title; **no reply stored, the Run failed, reply and summary billed**; an error line | both kept, the reply stored |
| title's job, to a cut | **the context lost** | both kept; an error line; **2 titles billed** | both kept; 1 title billed |
| reply's cut, to the title's job | **the title lost**, the reply stored | the title; **no reply stored, the Run failed, reply and summary billed**; an error line | both kept, the reply stored |
| rename, to another rename | `200`, the last one wins | **`500`**, the first one stays | `200`, the last one wins |
| rename, to a delete | `500` | `500` | `404`, as before this step |
| title's job, to a delete | an error line, then "title skipped"; 1 title billed | the same | "title skipped"; 1 title billed |
| reply's cut, to a delete | an error line, then "reply skipped"; reply and summary billed | the same | the same |

- After a failed Run under (a) the user must retry, and the retry is one more billed reply.
- Under (b) no user, operator or bill shows that a race took place.

| | Units | Cost | Rule line |
|---|---|---|---|
| (a) a miss dies | [alt-guard-that-dies.diff](alt-guard-that-dies.diff), in place of `L11.14`: 9 files, +60 −33 | the bold cells of its column | `write-names-its-rows`: "a miss under it is the same defect" |
| **(b)** a miss under the time is `ChatChangedError`, and `ChatUpdate.readAgain` runs the read and the write again, three times at most | 12 files, +349 −103; the source alone 5 files, +86 −36 | one error, one combinator, and the update's type in four overloads in place of two | none bent: "A typed answer to a lost race is added behaviour, outside this rule"; `update-takes-the-record-just-read` asks for the time as the condition |

- Decision 2 stands: an update with no `where` still dies on a miss. No caller in the source makes
  one after `L11.14`.
- No caller can forget the second read: without `ChatUpdate.readAgain` the three callers fail the type
  check, as `ChatChangedError` is in none of their types ([runs/guard-mutants.txt](runs/guard-mutants.txt)).
- *Not taken:* a refusal to the user (a `409`). He would have to send the same rename again, and the
  two jobs have nobody to answer.
- The cut reads again inside the transaction that completes the Run. It sees the rival's commit, as
  the transaction runs at Postgres's default level; the two rows on the cut above ran in it.

*What the guard leaves, in both forms:*

- A burst. A rename, a title and a cut fired at once on 40 chats took three reads at most, and none
  died. Five renames of one chat at once with a title and a cut did run out: 97 of 280 writes died
  ([runs/contention.txt](runs/contention.txt)). No write that was answered was lost.
- A row whose `updated_at` SQL wrote by `now()` is finer than a model's millisecond, so no update of
  that chat matches until its time is one a model holds. The price's guard has the same limit
  (`docs/knowledge/database.md`). It is why the reads are counted: without a count, this row would be
  read for ever. No code writes such a time (searched `now()`).
- Two updates of a chat in one millisecond hold one time, so a read between them passes the guard.
  Read from the code, not run.

**1. A new chat is made by `ChatFactory.createChat`. Answered: yes, the chat alone.**

- *Reversed:* the end of part 134 ("a new chat's fields keep no factory") and L11's sentence "A new
  chat has no factory, as its making decides no rule". *Kept:* part 163, so the copies for a rename, a
  title and a cut stay with their callers.
- The clause of `business-rule-is-pure` that sent such a value to its caller gains, in `L11.7`: "but
  for a new record that starts with a value none of its inputs holds (an order with no note yet),
  which its model's factory makes". A new user and a new price hold only what they are handed, so L4's
  Decision 5 and L6's Decision 7 stand.

**2. A chat's update that writes nothing dies, as a Run's and a price's do. Answered: yes.**

- *Reversed:* L11's Decision 9, the open `[D:ai]` that keeps "a title job … is skipped at once", and
  the proposed rule edit (1) of L11's Notes. *Kept:* part 90, a chat deleted during a reply still
  ends as a defect.
- On its own (`L11.14` dropped) it costs what the first column above shows: a `500` for a rename whose
  chat is deleted in the window, and a second billed title when a rename wins over the title's job.

**3. `RunActiveError` and `RunNotRetryableError` get a `message`. Pick: both.**

Nothing reversed; `error-carries-what-its-readers-read` (form) asks for it.

| Error | Carries | Printed today | Drawn |
|---|---|---|---|
| `RunActiveError` | `id`, the Run's | `RunActiveError: ` | `the chat's newest Run <id> is still active` |
| `RunNotRetryableError` | nothing | `RunNotRetryableError: ` | `no failed newest Run to retry in the chat` |

- The wire does not change. A getter on the prototype is no field of the schema: the encoded errors
  and the `409` bodies are equal before and after ([runs/error-text.txt](runs/error-text.txt)), and
  the OpenAPI snapshot's case passes with no update. At the pin a `Schema.TaggedError` needs nothing
  for it (`repos/effect/packages/effect/src/Schema.ts:17763`; the neighbour `ChatNotFoundError`,
  `domain/chat/chat.model.ts:22`).
- `RunNotRetryableError` gets no `id`: a field would be on the wire, and the caller holds the
  chat's id. Its text covers every way it is raised: a queued, a started or a completed newest Run,
  or none.
- The reason for `IdentityUnknownError`'s empty text does not apply here. That error stays empty so
  that no secret reaches a reply or a log (`docs/knowledge/roadmap.md:654`), and L6 left it as
  nobody had asked. Here he asked, and the text holds only a Run's id, which the wire already serves
  to the same user.
- Cost, and who reads it: today no operator does. The api logs a refused ask as "Sent HTTP
  response" without its error (same run). The text shows where the error is printed: a failed test,
  the typed client, a later log line. L10 declined a text for `RequestInvalidError` on that ground.

**4. A user message is read with its active Run, else its newest. A bug, confirmed.**

*What is wrong.* The worker takes the Run that `messages.getOne` nests, the newest by `createdAt`
(`infra/data/message.repository.ts:59-63`). A failed Run dated later hides the queued one:

```
retry A ─▶ Run A made at 1 s, its insert waits for a connection
retry B ─▶ Run B made at 2 s, stored, its send refused ─▶ failed
retry A ─INSERT Run A, queued─▶ Postgres ─MessageRetried─▶ worker
worker ─reads the message with its newest Run, B, failed─▶ "reply skipped", acknowledged
Run A stays queued: each later ask or retry dies on runs_chat_id_active_index, a 500
```

A clock ahead does the same with no race: an ask refused on one instance, its retry on another.
Before the lab the worker read the Run by its active status (`4e31a77c48`,
`services/chat/chat-aggregator.service.ts:113`). `3c81071fb9` (`L2.46`) changed it on the premise
"The message's newest Run is its active one when one is active", which the two runs above break.

*Seen by me.* The second reader's two flows, over the real handler, use cases and repositories on
Postgres: both fail before the fix and pass with it ([runs/pickup.txt](runs/pickup.txt)). After it
the queued Run completes and the next ask goes through.

*Drawn.* The nested Runs are ordered active first, then newest. No second query, no change of a
queue's message, and part 131's one read of the message with its Run stays.

`Decision:` the order in the read, not the Run's id carried in `MessageRetried`. The id would change
the body of a message already in deployed queues, for the worker alone: `GET` of the chat's messages
would still show the failed Run while another is queued. Its gain, a delivery that names exactly its
Run, is not needed while the index allows one active Run a chat. *Also not taken:* a second read of
the Run by status, as before the lab: one more query a reply, and the message still read wrong.

- Cost: the order of the nested Runs is an expression no index holds, so Postgres sorts the Runs of
  each message read: as many as its retries.
- What it does not repair: a chat already stuck in a deployed stage, its event acknowledged. Whether
  one exists was not looked at.
- For the owner, his line and not redrawn: the Intent (`lab.md:12`) says "a user message its newest
  Run". With the fix that is its active Run, or its newest when none is active.

**Assumed**

- `[N:ai] Assumed:` (`open`) **three more reads, then a defect.** A chat's writers are its user's
  renames, its title's job and its one active Run; each of the two others may win once, and one read is
  to spare. Touches row 17. Other option: two, as the language model's call has, which leaves none.
- `[N:ai] Assumed:` (`open`) **the time replaces the title's own condition** (`{ title: none }` on the
  write). A title set since the read has moved the time, and the read that comes again asks for an
  untitled chat, so a rename still wins. Touches rows 4, 5. Other option: both conditions on the write.
- `[N:ai] Assumed:` (`open`) **the caller states the time,** as the price's refresh does, though the
  repository could take it from the chat it is handed: `write-names-its-rows` makes a condition its
  caller's choice. Touches rows 2, 4, 5, 16.
- `[N:ai] Assumed:` (`open`) **the names** `ChatChangedError` and `ChatUpdate.readAgain`. Touches rows
  4, 17.

- `[N:ai] Assumed:` (`decided`, the neighbours) **the name is `createChat`.** `create<What>`, as
  `createUserMessage` and `createChatContext`; there is one way to make a chat, so nothing to tell
  apart as `createFirstRun` does. Touches row 1. Other option: `createUntitledChat`.
- `[N:ai] Assumed:` (`open`) **the repository's e2e helper makes its chats by the factory too,** as
  the same file does its messages and Runs. Touches row 3. Other option: it keeps its own copy of
  the two `Option.none()`.
- `[N:ai] Assumed:` (`decided`, two agreeing neighbours) **in `L11.8` the defect is the library's
  `NoSuchElementError`,** as the price's update and the chat's delete die. Touches row 4. Other
  option: `Effect.die(new ChatNotFoundError({ id }))`, whose log line names the chat; one more
  form. `L11.14` makes it `ChatChangedError`, which names the chat.
- `[N:ai] Assumed:` (`open`) **in `L11.8` the rename's unit case goes, the title's is edited.** A defect that
  only passes through the controller is no behaviour of its own; the title's case also holds the
  `where` and that the use case does not swallow the miss. Touches rows 2, 5. Other option: both.

- `[N:ai] Assumed:` (`open`) **the pickup's two cases sit at `MessageRepository.getOne`,** as two
  rows of one table: what each flow leaves in `runs`, stated by value. That is the lowest unit that
  states the order (`rule-tested-once-at-its-lowest-unit`), and both turn red without it. Touches
  row 9. Other option: the reader's whole flows as `__e2e__/use-cases/`, the module's first; they
  need a pool of their own, moves of the clock and a real wait of 200 ms. I ran them, and left them
  out.
- `[N:ai] Assumed:` (`open`) **`newest` keeps its name** in `RunPickup.startOrAbandonRun` and
  `withRun`, though the Run handed over is now the active one first. Touches rows 7, 8. Other
  option: rename it `run` in both.
- `[N:ai] Assumed:` (`decided`, `case-owns-its-environment`) **RA1 ends in the cases, not in the
  rule.** The rule is strict and L4 took the same end. Touches rows 9 to 12. Other option, the
  owner's word: a detail that lets a case move its own `TestClock`, as no case reaches another by it.

**Units**

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat-factory.ts` `ChatFactory` | new | `domain/run/run-factory.ts:20` |
| 2 | `controllers/user-chat-controller.ts` `createChat`; the doc of `renameChat` | calls row 1; the rename states the time and reads again | itself, `:91`, `:113` |
| 3 | `__e2e__/infra/data/chat.repository.e2e.ts` `createChat` | calls row 1 | its `storeAsked`, `:58` |
| 4 | `infra/data/chat.repository.ts` `update` | dies on a miss (`L11.8`); under a time a miss is `ChatChangedError` (`L11.14`) | `application/supporting/usage/data/llm-price.repository.ts:56` |
| 5 | `use-cases/title-chat.use-case.ts` `title` | its doc (`L11.8`); the read and the write become `titleUntitled`, read again (`L11.14`) | its `:59-63`; `cutChat`, `use-cases/reply-to-message.use-case.ts:124` |
| 6 | `domain/run/run.model.ts` the two errors | a getter each | `RunStartedError`, `:50` |
| 7 | `infra/data/message.repository.ts` `activeThenNewestFirst`, `withRuns` | the order of a user message's nested Runs | first of its kind, searched: `orderBy: (`, `desc(`; beside it `withNewestRun`, `infra/data/chat.repository.ts:31` |
| 8 | the texts it makes inexact: `domain/message/message.model.ts:40`, `domain/run/run-pickup.ts:17`, `use-cases/reply-to-message.use-case.ts:54`, `use-cases/ask-message.use-case.ts:88`, `toRow`'s doc, `docs/knowledge/glossary.md:109,127-131` | doc alone | — |
| 9 | `__e2e__/infra/data/message.repository.e2e.ts` | the pickup's two cases; HB1; four clock moves | its case at `:274` |
| 10 | `__e2e__/infra/data/run.repository.e2e.ts` | HB4, `seed` with a second chat; one clock move | `message.repository.e2e.ts:246` |
| 11 | `__e2e__/infra/data/chat.repository.e2e.ts` | four clock moves: `createChat` and `storeChat` take a `createdAt` | row 9's `createAsked` |
| 12 | `__tests__/testing/chat-repository.test-fake.ts` `recordRunWrites` | takes `writtenAt`, `epoch` when left out; the ask's and the retry's case state it | its `guard` |
| 13 | `__tests__/testing/chat.test-fixture.ts` `retriedRun`, `retriedRunMinted`; `run-factory.test.ts`, `run-retry.test.ts` | HA2 | `queuedRunMinted`, `:70` |
| 14 | `run-limiter.test.ts`, `reply-to-message.use-case.test.ts`, `title-chat.use-case.test.ts` | HA1, HB2, HB3: one case edited in each | themselves |
| 15 | `docs/knowledge/database.md`, `roadmap.md` | the chat's exception goes, its guard comes; `RunNotRetryableError` leaves "Errors without context"; RC3's two anchors, moved to today's lines | — |
| 16 | `use-cases/reply-to-message.use-case.ts` `cutChat` | states the time and reads again | itself, `:124` |
| 17 | `infra/data/chat-update.util.ts` `ChatUpdate.readAgain`, its test | new | the retry of a call, `kernel/llm/llm-call.ts:66`; for a write first of its kind, searched `Effect.retry(` |
| 18 | `__tests__/testing/chat-repository.test-fake.ts` `recordChatWrites` takes a `guard`; `recordRivalledChat` | the row a rival writes in a caller's window | `recordRunWrites`' `guard`, in the same file |
| 19 | `.claude/rules/principles/business-rules.md` | one sentence, with row 1 | — |

`catchTag('ChatNotFoundError', die)` at `use-cases/reply-to-message.use-case.ts:170` still serves the
reply's reads. No file of `apps/`, `kernel/`, `packages/` or `runtime/` changes.

```ts
// domain/chat/chat-factory.ts · Minted: packages/schema/schema-model.ts
ChatFactory.createChat: ({ userId }: Pick<Chat, 'userId'>, minted: Minted<typeof Chat>) => Chat

// infra/data/chat.repository.ts, after L11.14
interface ChatUpdateWhere { readonly updatedAt: ReadonlyArray<Chat['updatedAt']> }
class ChatChangedError extends Data.TaggedError('ChatChangedError')<{ readonly id: ChatId }>
readonly update: {
  (chat: Chat): Effect.Effect<Chat>
  (chat: Chat, where: ChatUpdateWhere): Effect.Effect<Chat, ChatChangedError>
  (chats: ReadonlyArray<Chat>): Effect.Effect<ReadonlyArray<Chat>>
  (chats: ReadonlyArray<Chat>, where: ChatUpdateWhere):
    Effect.Effect<ReadonlyArray<Chat>, ChatChangedError>
}

// infra/data/chat-update.util.ts, the last argument of each of the three Effect.fn
// Effect.retry's `times` and `while`: repos/effect/packages/effect/src/Effect.ts:4356
ChatUpdate.readAgain: <A, R>(
  readAndUpdate: Effect.Effect<A, ChatChangedError | ChatNotFoundError, R>,
) => Effect.Effect<A, ChatNotFoundError, R>

// controllers/user-chat-controller.ts, renameChat; the title's and the cut's take the same form
const chat = yield* chats.getOne({ id, userId })
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }), {
  updatedAt: [chat.updatedAt],
})

// infra/data/message.repository.ts · the callback form of a relational orderBy:
// repos/drizzle/drizzle-orm/src/relations.ts:641
const activeThenNewestFirst: SelectOptionsOf<'runs'>['orderBy'] = (run) => [
  desc(inArray(run.status, activeRunStatuses)),
  desc(run.createdAt),
  desc(run.id),
]
```

**Examples:**

- Seam `ChatFactory.createChat`. Given a user and a minted id and times, When their chat is made,
  Then it is untitled, with no context and no Run.
- Seam `ChatRepository.update`, on Postgres. Given a chat, When it is written under another time than
  its row holds, Then it fails `ChatChangedError` and the row stays. Given two chats of one time, When
  one is written under it, Then the other stays. Given two chats of two times, When both are written
  under the first's in a transaction, Then it fails and the first is as it was. Given an unknown chat
  or another user's and no time, Then it dies and creates none.
- Seam `ChatUpdate.readAgain`. Given three lost races, Then the fourth run answers. Given four, Then it
  dies. Given a lost race, then a chat not found, Then `ChatNotFoundError` and no more reads.
- Seam `UserChatController.renameChat`. Given a chat a reply cuts between the read and the write, When
  it is renamed, Then the context and the new title are both written.
- Seam `TitleChatUseCase.title`. Given a chat its user renames between the job's read and its write,
  Then `ChatNotFoundError`, no title written, the assistant asked once.
- Seam `ReplyToMessageUseCase.reply`. Given a chat renamed between the read of the cut and its write,
  Then the new title, the context and the reply are all written.
- Seam `MessageRepository.getOne`, on Postgres. Given a user message with a queued Run and a failed
  one dated later, When the message is read, Then it holds the queued Run; so too with a third Run,
  failed earlier.
- Seam `RunLimiter.ensureWithinLimits`. Given no Run limit and the global budget reached, When a user
  asks, Then it fails with `LlmUsageGlobalBudgetReachedError`.
- Seam `RunRepository.getOne`, on Postgres. Given a Run in one chat, When it is read by its id under
  another chat of the same user, Then `RunNotFoundError`.
- Seam `RunActiveError.message`. Given a Run's id, Then the text names that Run.

**Cases.** Unit 602 → 608; the chat's integration cases 39 → 42. No source had to change for the
review's test findings: every edited case is green over today's bodies.

Each wrong body was put into the source and the chat's cases run, over the cases before `L11.11` and
over the draft's ([runs/mutants.txt](runs/mutants.txt), run over v2's base; its commits are
unedited):

| Finding | Wrong body | Before | Draft | The case |
|---|---|---|---|---|
| HA1 | no Run limit skips the global budget | green | red | runs with no Run limit, as a deployment does by default |
| HA2 | a retry keeps the failed Run's id, or its times | red elsewhere, green at the two units | red at both units | the retry's Run has an id and times of its own |
| HB1 | a read of messages drops its order | green | red | the later row is stored first |
| HB2 | the summary is billed to another id | green | red | the billed owners compared whole |
| HB3 | the title job drops the stored context | green | red | the chat read holds a context |
| HB3, rename | the rename drops it | red | red | none needed |
| HB4 | a Run is read under any chat of its user | green | red | read under the user's other chat |
| Decision 4 | the newest Run by time alone | red (its two cases) | red | — |
| RA1 | six bodies on orders and times | red | red | the times are values; no case lost its claim |

- Added: `ChatFactory.createChat`; `RunActiveError`'s text; the pickup's two. Each seen red first
  ([runs/red-first.txt](runs/red-first.txt), [runs/mutants.txt](runs/mutants.txt)).
  `RunNotRetryableError`'s text is a constant and gets none (`test-checks-a-requirement`).
- Edited for Decision 2: three of `ChatRepository.update`, red over today's repository
  ([runs/repository-cases.txt](runs/repository-cases.txt)); one of `TitleChatUseCase.title`, not red
  over today's use case, whose code does not change; its double does.
- Removed: "of a chat deleted between its read and its write fails `ChatNotFoundError`" (the
  controller's). The step drops the behaviour it claimed; that a missed write dies is held by the
  repository's case of an unknown chat.
- For the guard: added are three of `ChatUpdate.readAgain`, one of the rename, one of the cut and one
  of the repository. Edited are two of the repository, the title's lost race, and the three that
  state the `where` a caller hands over. Fifteen wrong bodies were tried, and each turns at least one
  case red ([runs/guard-mutants.txt](runs/guard-mutants.txt)).
- RA1: all eleven moves are gone. A row that must be older or newer is made with its time; a write
  that must show a moved `updatedAt` starts from a record made before `epoch`, as the rename's case
  does. The moves left in the module are about a wait.

**Commits,** in order, each green alone on types, lint, format, the doc lint, every unit case and the
chat's integration cases ([runs/commits-alone-v3.txt](runs/commits-alone-v3.txt)). If the round that
writes this Shape takes `L11.7`, each moves up by one.

| Subject | Holds |
|---|---|
| `:recycle: refactor(chat-domain-unions): L11.7 (OWNER) Make a new chat in ChatFactory` | rows 1 to 3, 19: [commit-L11.7.diff](commit-L11.7.diff) |
| `:bug: fix(chat-domain-unions): L11.8 (OWNER) Let a chat's missed update die` | row 4's first half, the two docs, `database.md`: [commit-L11.8.diff](commit-L11.8.diff) |
| `:bug: fix(chat-domain-unions): L11.9 (OWNER) Say why an ask or a retry is refused` | row 6, its line of `roadmap.md`: [commit-L11.9.diff](commit-L11.9.diff) |
| `:bug: fix(chat-domain-unions): L11.10 (REVIEW) Read a message with its active Run` | rows 7, 8, the two cases of row 9: [commit-L11.10.diff](commit-L11.10.diff) |
| `:white_check_mark: test(chat-domain-unions): L11.11 (REVIEW) Make six cases catch a wrong body` | HA1, HA2, HB1 to HB4: [commit-L11.11.diff](commit-L11.11.diff) |
| `:white_check_mark: test(chat-domain-unions): L11.12 (REVIEW) State the times of the chat's cases` | RA1: [commit-L11.12.diff](commit-L11.12.diff) |
| `:memo: docs(chat-domain-unions): L11.13 (REVIEW) Point two anchors at the moved test` | RC3: [commit-L11.13.diff](commit-L11.13.diff) |
| `:bug: fix(chat-domain-unions): L11.14 (OWNER) Guard a chat's update by its time` | rows 2, 4, 5, 16 to 18, `database.md`: [commit-L11.14.diff](commit-L11.14.diff) |

- **`L11.14` is last, not among the owner's places,** so that it can be dropped or swapped for
  [alt-guard-that-dies.diff](alt-guard-that-dies.diff) with no edit of the others. Placed after
  `L11.9` it met `L11.11` in two lines of the title's case. Without it the tip is `L11.13`, green.
- Its tests come first: the case of each caller and of the repository is red without the guard
  ([runs/guard-mutants.txt](runs/guard-mutants.txt)).
- The body of `L11.8` names the `404` that becomes a `500` and the title billed again on the
  redelivery; that of `L11.10` the premise of `3c81071fb9` it corrects, and its `Decision:`; that of
  `L11.14` that it takes both costs of `L11.8` back, and its `Decision:` against (a).

**What a later merge will meet.** Over this draft L9's newest diff
(`research/l9/kernel-runtime-shape-v5.diff`) passes `git apply --check` whole. L12's
(`research/l12/modules-layout-shape-v1.diff`) is refused in `roadmap.md:919` and `tooling.md:104`, and
is refused there by the base alone too: neither is mine. My hunks in the shared docs, by the base's
lines: `docs/knowledge/database.md` 247-251 and 297-301; `glossary.md` 109, 111, 128-131; `roadmap.md`
652-653, 1011, 1119. `business-rules.md:36` is L13's file. The fix of `packages/` shares none.

**Visible check:** `bun --bun vitest run --project unit application/core/chat apps/api apps/queues
apps/rest-api`, and `git grep -n 'ChatUpdate.readAgain)' -- application/core/chat`, which prints three
lines: the rename's, the title's and the cut's (with `L11.14`). The integration cases by
`make test-e2e`; the whole by `make check`.

**What anyone can see.** A user: a rename, an automatic title and a reply's context no longer undo each
other; with Decision 4, the reply they retried for, where the chat stayed stuck, and that Run on the
message in `GET` of the chat's messages. An operator: nothing new, but a defect that names the chat
when a burst outruns three reads. A deployed stage: no table, route, queue, message body, setting or
wire shape changes.

`behaviour-only-as-asked`, each addition and what the system loses without it:

- The guard, asked in part 414: without it one writer's column is lost.
- The typed lost race and the read again, asked of him above: without them the bold cells of (a).
- The count of three, then a defect: without it a row with a time by `now()` is read for ever.
- The two texts, asked by the order: without them a printed refusal says its class and nothing else.
- The pickup's order, which gives back what the worker did before the lab.

**For `Later`**

- A chat still nests its newest Run by time (`infra/data/chat.repository.ts:31`), as before the lab.
  Once the hidden Run completes, a failed Run dated later still makes the chat read as failed, and a
  retry stores another Run for a message already answered. The second reader's, read and not run.
  Way out: decide what a chat's newest Run is when two instances' clocks differ.
- The abandon's refusal is derived twice (`domain/run/run-pickup.ts:36`,
  `use-cases/reply-to-message.use-case.ts:88`). The `if` stands while `RunPickupOutcome` has two
  variants (`choice-over-a-closed-set-is-total`, the early return of a choice of two); a third ends
  that exemption.
- A missed write's defect names no record: `NoSuchElementError`, and the consumer's line beside it
  carries the queue and the queue message's id, no chat (`packages/aws/queue/message-queue.ts`,
  `buildConsume`; `infra/data/run.repository.ts:77`, `llm-price.repository.ts:65`; a chat's update
  names its chat from `L11.14`). Way out: one form for all, a defect that carries the record's key.
- The second half of the open line on the title job ("an update's zero rows … dies as the same
  defect") was stale from `L11.4`, is true with `L11.8` and stale again with `L11.14`: it is to be cut
  with that commit. The first half (the model asked before "untitled" is checked) stands.
- A Run's and a price's guard asks its caller for its `where` in prose alone, a chat's update now too:
  `chats.update(chat)` compiles and writes over a rival. The callers' cases hold it. Way out: a `where`
  every update requires.

**`Unverified:`**

- The rule sentence's effect on what an agent writes: no run with it and without it.
- The integration cases ran on a Postgres 18 container migrated by the tree's migrations, not under
  `make test-e2e`; `make check` and `apps/e2e` were not run.
- Each redelivery: the probe handed the same queue message to the consumer again. The 2 minutes and
  the 3 receives are read in `infra/queues/chat.queues.ts:33`, not timed on SQS.
- The language model was a double: "billed" counts the calls handed to the usage meter.
- How often any of these windows is hit: not measured.
- The plan Postgres takes for the new order of a message's Runs: not read.
- What L9 and L12 will draw next: only the diffs above were tried.
