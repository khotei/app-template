### Shape of the fix: the chat's differences from itself, and what the review found

**What changed since v4**

- **The commit that makes a chat's missed update die is now the last, `L11.13`,** so the fix can land with it or
  without it. Order: the factory `L11.7`, the two texts `L11.8`, the pickup `L11.9`, the tests `L11.10` to
  `L11.12`, the update `L11.13`. No hunk had to move between commits: each test hunk that needs the update was
  already in its commit, and the three test commits apply without it.
- **Checked with `L11.12` as the last commit:** the type check, lint, format, `make doc-lint`, 606 unit cases of every
  workspace, 41 integration cases of the chat on a Postgres of mine; all green. **With `L11.13` as the last:** the
  same, 605 and 41. Each commit before them is green alone too
  ([runs-v5/commits-alone.txt](runs-v5/commits-alone.txt)).
- **One question opens `Decisions:`**, whether `L11.13` lands now.
- `L11.7`, the phrase added to `business-rule-is-pure`, word for word, after
  "`{ note: Option.some(text) }`)": ", but for a new record that starts with a stored value none of its inputs holds (an
  order with no note yet), which its model's factory makes and states: such a value is no schema default, which every
  other construction would take unseen, as a field a read alone fills may be." The file is at 118 lines of 120. The
  examples of the two rules it meets still pass it: the review a read alone fills keeps its default
  (`effect-model-variants`), and no default moves to a builder but this one stored value (`invariant-lives-in-the-schema`).
- `L11.9` mends the texts the pickup made inexact and v4 had missed: `docs/knowledge/database.md:98`, the comment at
  `kernel/data/relations.ts:21`, and the case "of a message with no active Run fails RunNotFoundError, …". That case is
  one: the lines 969 and 1011 of the review are the same title. Row 10 lists the search.
- `L11.10`'s subject counts seven cases.
- `L11.13`: `database.md` names the automatic title too among what no `where` closes; its cost table gains the cut, the
  log line and the second title.
- The commits' bodies: one sentence each. `Later`: the text of `RunNotRetryableError`, and the message beside the chat in
  the line on the hidden Run.
- The deferred part: what is seen, the trunk, a gloss beside each number, and form (d), run. `L11.14` of v4 did not apply
  over `L11.13` in one paragraph of `database.md`; it and the two alternatives are drawn again over it, else unchanged.

A fix of L11, on the owner's order (`request.md`, parts 408 and 414) and on the review of the lab's branch.
Drawn as [chat-form-fix-shape-v5.diff](chat-form-fix-shape-v5.diff): 33 files, +359 −242, of it 13 source files,
+98 −51. Without `L11.13`: 29 files, +294 −157, of it 10 source files, +69 −25. Paths are under `application/core/chat/` unless said; a line number is the base's.

`Already there:` the form of each fix. A factory that makes a whole new record from what it is handed and its
`minted` id and times (`domain/run/run-factory.ts:22`, `domain/message/message-factory.ts:26`). An update that
dies when it writes nothing (`application/supporting/usage/infra/data/llm-price.repository.ts:65`,
`infra/data/run.repository.ts`). A `message` getter on every domain error of `application/` but two and
`IdentityUnknownError`. `ChatFactory`: none, searched `class ChatFactory`.

`Decisions:`

- `[Q:ai]` **A chat's update that dies on a miss makes three outcomes worse until the guard is decided, and none better.
  Does `L11.13` wait with the guard?** Recommended: yes, hold it back and land the other six.

| | What it gives | What it costs |
|---|---|---|
| Land it now, as drawn | the order of part 408 (the three places where the chat differs from itself) is done whole; the chat behaves as the trunk does already, where a miss dies | until the guard: a rename of a chat deleted in that instant answers `500`, not `404`; a title's job beaten by a rename bills a second title and logs an error; a title's job on a deleted chat logs an error and is delivered again |
| **Hold it back with the guard,** land the other six | nobody sees a change; nothing is redrawn, `L11.13` is the tip | the first of the three places stays different until the lab's end; `L11.14` waits on it too |

  Reason: he was last told that these costs go with the guard, which he has since deferred. And both forms of the guard
  that end every race, (b) and (d) below, give the callers a typed miss again, so landing `L11.13` now would bring the
  three costs only to take them back. The case for landing it: his order was explicit, the windows are milliseconds wide,
  and nothing gets worse than what the trunk does. The second reader of the review recommends that.

**1. A new chat is made by `ChatFactory.createChat`. Answered: yes, the chat alone.**

- *Reversed:* the end of part 134 ("a new chat's fields keep no factory") and L11's sentence "A new
  chat has no factory, as its making decides no rule". *Kept:* part 163, so the copies for a rename, a
  title and a cut stay with their callers.
- The clause of `business-rule-is-pure` that sent such a value to its caller gains, in `L11.7`, the
  phrase quoted under "What changed since v4". A new user and a new price hold only what they are handed, so L4's
  Decision 5 and L6's Decision 7 stand.

**2. A chat's update that writes nothing dies, as a Run's and a price's do. Answered: yes.**

- *Reversed:* L11's Decision 9, the open `[D:ai]` that keeps "a title job … is skipped at once", and the
  proposed rule edit (1) of L11's Notes. The commit is `L11.13`. *Kept:* part 90, a chat deleted during a reply still ends as a
  defect; and the title's write keeps `{ title: Option.none() }`, so a rename still wins over the job.
- What it costs while the guard is not there ([runs-v5/races.txt](runs-v5/races.txt)):

| In the window between the read and the write | Before, and with `L11.12` | With `L11.13` |
|---|---|---|
| the chat of a rename is deleted | `404` | `500`, logged at Info as `undefined` |
| the chat of a title's job is renamed | Info "title skipped"; 1 title billed | an error line, a second delivery, "title skipped"; **2 titles billed** |
| the chat of a title's job is deleted | Info "title skipped"; 1 title billed | an error line, a second delivery, "title skipped"; 1 title billed |
| the chat of a reply's cut is deleted | an error line that names the chat, a second delivery, "reply skipped" | the same, but the line names no chat (`NoSuchElementError`) |

- The four races of two writers of one chat are neither made nor ended by this fix: they are in `Later`.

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

*Drawn.* The nested Runs are ordered active first, then newest; "newest" keeps its one definition,
`EntityOrder` of `kernel/data/data-entity-order.ts:3`, which gains the same order as a list of terms, as
an order that mixes in a term of its own takes the callback form. No second query, no change of a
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

- `[N:ai] Assumed:` (`decided`, the neighbours) **the name is `createChat`.** `create<What>`, as
  `createUserMessage` and `createChatContext`; there is one way to make a chat, so nothing to tell apart as
  `createFirstRun` does. Touches row 1. Other option: `createUntitledChat`.
- `[N:ai] Assumed:` (`open`) **the repository's e2e helper makes its chats by the factory too,** as the same
  file does its messages and Runs. Touches row 3. Other option: its own copy of the two `Option.none()`.
- `[N:ai] Assumed:` (`decided`, two agreeing neighbours) **the defect of `L11.13` is the library's
  `NoSuchElementError`,** as the price's update and the chat's delete die. Touches row 4. Other option:
  `Effect.die(new ChatNotFoundError({ id }))`, whose log line names the chat; one more form.
- `[N:ai] Assumed:` (`open`) **the rename's unit case of a missed write goes, the title's is edited.** A defect
  that only passes through the controller is no behaviour of its own; the title's case also holds the `where`
  and that the use case does not swallow the miss. Touches rows 2, 5. Other option: both.
- `[N:ai] Assumed:` (`open`) **the pickup's two cases sit at `MessageRepository.getOne`,** as two rows of one
  table: what each flow leaves in `runs`, stated by value. It is the lowest unit that states the order
  (`rule-tested-once-at-its-lowest-unit`). Touches row 11. Other option: the reader's whole flows under
  `__e2e__/use-cases/`; they need a pool of their own, moves of the clock and a real wait of 200 ms. I ran
  them and left them out.
- `[N:ai] Assumed:` (`open`) **the list form is named `buildNewestFirst`,** beside `newestFirst`: drizzle
  takes an order either as an object or as a callback's list. Touches row 7. Other option: spell the two
  `desc` in the message's repository, a second copy of what "newest" means.
- `[N:ai] Assumed:` (`decided`, `case-owns-its-environment`) **RA1 ends in the cases, not in the rule.** The
  rule is strict and L4 took the same end. Touches rows 11 to 14. Other option, the owner's word: a detail that
  lets a case move its own `TestClock`, as no case reaches another by it.

**Units**

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat-factory.ts` `ChatFactory` | new | `domain/run/run-factory.ts:20` |
| 2 | `controllers/user-chat-controller.ts` `createChat`; the doc of `renameChat` | calls row 1; the rename's miss dies | itself, `:91` |
| 3 | `__e2e__/infra/data/chat.repository.e2e.ts` `createChat` | calls row 1 | its `storeAsked` |
| 4 | `infra/data/chat.repository.ts` `update` | dies on a miss | `application/supporting/usage/infra/data/llm-price.repository.ts:65`; its own `delete`, `:128` |
| 5 | `use-cases/title-chat.use-case.ts` `title`; `apps/queues/chat/chat-initialized.handler.ts:9` | doc alone | — |
| 6 | `domain/run/run.model.ts` the two errors | a getter each | `RunStartedError`, `:50` |
| 7 | `kernel/data/data-entity-order.ts` `EntityOrder.buildNewestFirst` | new | `newestFirst`, `:3` |
| 8 | `infra/data/message.repository.ts` `activeThenNewestFirst`, `withRuns` | the order of a user message's nested Runs | first of its kind, searched: `orderBy: (`, `desc(`; beside it `withNewestRun`, `infra/data/chat.repository.ts:31` |
| 9 | `domain/run/run-pickup.ts` `startOrAbandonRun`; `use-cases/reply-to-message.use-case.ts` `withRun` | the parameter `newest` is `run` | — |
| 10 | the texts it makes inexact: `domain/message/message.model.ts:40`, `domain/run/run-pickup.ts:17`, `use-cases/reply-to-message.use-case.ts:54`, `use-cases/ask-message.use-case.ts:88`, `toRow`'s doc, `docs/knowledge/glossary.md:109,128-131`, `docs/knowledge/database.md:98`, `kernel/data/relations.ts:21`, a case's name at `reply-to-message.use-case.test.ts:969` | doc alone | — |
| 11 | `__e2e__/infra/data/message.repository.e2e.ts` | the pickup's two cases; HB1; four clock moves | its case at `:274` |
| 12 | `__e2e__/infra/data/run.repository.e2e.ts` | HB4, `seed` with a second chat; one clock move | `message.repository.e2e.ts:246` |
| 13 | `__e2e__/infra/data/chat.repository.e2e.ts` | four clock moves: `createChat` and `storeChat` take a `createdAt` | row 11's `createAsked` |
| 14 | `__tests__/testing/chat-repository.test-fake.ts` `recordRunWrites` | takes `writtenAt`, `epoch` when left out | the option it has for a Run's `where` |
| 15 | `__tests__/testing/chat.test-fixture.ts` `retriedRun`, `retriedRunMinted`; `run-factory.test.ts`, `run-retry.test.ts` | HA2 | `queuedRunMinted`, `:70` |
| 16 | `run-limiter.test.ts`, `reply-to-message.use-case.test.ts`, `title-chat.use-case.test.ts` | HA1, HB2, HB3: one case edited in each | themselves |
| 17 | `docs/knowledge/database.md`, `roadmap.md` | the chat's exception goes; `RunNotRetryableError` leaves "Errors without context"; RC3's two anchors | — |
| 18 | `.claude/rules/principles/business-rules.md` | one phrase, with row 1 | — |

Row 10 comes from `git grep -n "newest" -- application/core/chat kernel/data docs/knowledge apps`. What it prints beside
the lines above is left: the chat's own newest Run (the policy, the retry, the models, the wire, the glossary's chat
state, `run.table.ts:91`, `database.md:148,155,254`), which this fix does not change; `EntityOrder.newestFirst`; two cases
of the message's read (`message.repository.e2e.ts:244,289`) and a comment (`chat-context-cutter.test.ts:32`) whose message
has no active Run, so its newest is what is read; and `roadmap.md:630-638`, on the chat's.

`catchTag('ChatNotFoundError', die)` at `use-cases/reply-to-message.use-case.ts:170` still serves the reply's
reads.

```ts
// domain/chat/chat-factory.ts · Minted: packages/schema/schema-model.ts
ChatFactory.createChat: ({ userId }: Pick<Chat, 'userId'>, minted: Minted<typeof Chat>) => Chat

// infra/data/chat.repository.ts · ChatUpdateWhere stays { readonly title: Chat['title'] }
readonly update: {
  (chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat>
  (chats: ReadonlyArray<Chat>, where?: ChatUpdateWhere): Effect.Effect<ReadonlyArray<Chat>>
}

// kernel/data/data-entity-order.ts
static readonly buildNewestFirst = (row: {
  readonly createdAt: AnyColumn
  readonly id: AnyColumn
}) => [desc(row.createdAt), desc(row.id)]

// infra/data/message.repository.ts · the callback form of a relational orderBy:
// repos/drizzle/drizzle-orm/src/relations.ts:641
const activeThenNewestFirst: SelectOptionsOf<'runs'>['orderBy'] = (run) => [
  desc(inArray(run.status, activeRunStatuses)),
  ...EntityOrder.buildNewestFirst(run),
]
```

**Examples:**

- Seam `ChatFactory.createChat`. Given a user and a minted id and times, When their chat is made, Then it is
  untitled, with no context and no Run.
- Seam `ChatRepository.update`, on Postgres. Given an unknown chat or another user's, When it is written, Then
  it dies and creates none. Given a titled chat, When it is written where untitled, Then it dies and the title
  stays. Given two chats, the second titled, When both are written where untitled in a transaction, Then it dies
  and the first is as it was.
- Seam `TitleChatUseCase.title`. Given a write that dies, Then the job dies with that defect.
- Seam `MessageRepository.getOne`, on Postgres. Given a user message with a queued Run and a failed one dated
  later, When the message is read, Then it holds the queued Run; so too with a third Run, failed earlier.
- Seam `RunLimiter.ensureWithinLimits`. Given no Run limit and the global budget reached, When a user asks, Then
  it fails with `LlmUsageGlobalBudgetReachedError`.
- Seam `RunRepository.getOne`, on Postgres. Given a Run in one chat, When it is read by its id under another chat
  of the same user, Then `RunNotFoundError`.
- Seam `RunActiveError.message`. Given a Run's id, Then the text names that Run.

**Cases.** Unit 604 → 606 at `L11.12`, 605 at `L11.13`; the chat's integration cases 39 → 41. No source had to change for the review's test
findings: every edited case is green over today's bodies.

Each wrong body was put into the source and the chat's cases run, over the cases before `L11.10` and over the
draft's ([runs/mutants.txt](runs/mutants.txt), run over v2's base; the hunks of `L11.10` and `L11.11` are unedited
since):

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
  ([runs/red-first.txt](runs/red-first.txt), [runs/mutants.txt](runs/mutants.txt)). The order drawn anew in
  `L11.9` was tried again: without its first term the pickup's two are red, and with `buildNewestFirst` turned
  round two cases of the message's read ([runs-v4/guard-mutants.txt](runs-v4/guard-mutants.txt), last two).
  `RunNotRetryableError`'s text is a constant and gets none (`test-checks-a-requirement`).
- Edited in `L11.13`, for Decision 2: three of `ChatRepository.update`, red over today's repository
  ([runs/repository-cases.txt](runs/repository-cases.txt)); one of `TitleChatUseCase.title`, not red over
  today's use case, whose code does not change; its double does.
- Removed in `L11.13`: "of a chat deleted between its read and its write fails `ChatNotFoundError`" (the controller's). The
  step drops the behaviour it claimed; the repository's case of an unknown chat holds that a missed write dies.
- RA1: all eleven moves are gone. A row that must be older or newer is made with its time; a write that must show
  a moved `updatedAt` starts from a record made before `epoch`. The moves left in the module are about a wait.

**Commits,** in order, each green alone on the checks named above. If the round that writes this Shape takes
`L11.7`, each moves up by one.

| Subject | Files, lines | Holds | Its body names |
|---|---|---|---|
| `:recycle: refactor(chat-domain-unions): L11.7 (OWNER) Make a new chat in ChatFactory` | 5, +38 −7 | rows 1 to 3, 18: [diff](v5-commits/commit-L11.7.diff) | the clause of `business-rule-is-pure` it changes ("is made by its caller as any other step"), the owner's yes (part 414) and the end of part 134 it reverses |
| `:bug: fix(chat-domain-unions): L11.8 (OWNER) Say why an ask or a retry is refused` | 3, +21 −4 | row 6, its line of `roadmap.md`: [diff](v5-commits/commit-L11.8.diff) | `Decision:` `RunNotRetryableError` keeps no id, so the `409` bodies stay; its text names no chat |
| `:bug: fix(chat-domain-unions): L11.9 (REVIEW) Read a message with its active Run` | 12, +87 −34 | rows 7 to 10, the two cases of row 11: [diff](v5-commits/commit-L11.9.diff) | opens "Fixes L2.46: a message's newest Run was taken for its active one", the premise of `3c81071fb9`; `Decision:` the order in the read, not the Run's id in `MessageRetried` |
| `:white_check_mark: test(chat-domain-unions): L11.10 (REVIEW) Make seven cases catch a wrong body` | 8, +70 −41 | HA1, HA2, HB1 to HB4: [diff](v5-commits/commit-L11.10.diff) | the wrong body each of the seven let pass; `Decision:` no source changes, as each is green over today's |
| `:white_check_mark: test(chat-domain-unions): L11.11 (REVIEW) State the times of the chat's cases` | 6, +78 −71 | RA1: [diff](v5-commits/commit-L11.11.diff) | `Decision:` the cases give up their clock moves, and `case-owns-its-environment` stays as it is |
| `:memo: docs(chat-domain-unions): L11.12 (REVIEW) Point two anchors at the moved test` | 1, +2 −2 | RC3: [diff](v5-commits/commit-L11.12.diff) | the move that made the two lines of `roadmap.md` stale |
| `:bug: fix(chat-domain-unions): L11.13 (OWNER) Let a chat's missed update die` | 8, +65 −85 | rows 4, 5, the doc of row 2, `database.md`: [diff](v5-commits/commit-L11.13.diff) | the outcomes of the table under Decision 2; the three cases of `ChatRepository.update` and the title's it edits and the controller's it removes, each with its reason above; that the races of two writers stay (part 423) |

- **`L11.13` is last so that it can be left out.** The tree at `L11.12` holds no line of it: `ChatRepository.update` still
  fails `ChatNotFoundError` on a miss, and `database.md` says so. If the owner holds it back, `L11.14` waits with it.
- `L11.14` applies over `L11.13`, and so does each alternative, each tried by `git apply` and run.

**What a later merge will meet.** The seven commits, and `L11.14` after them, also apply one by one over L9's branch as it
stood at `3549f4b6d5`, with no conflict; nothing was run there. My hunks in the shared docs, by the base's lines:
`docs/knowledge/database.md` 98-99, and with `L11.13` 247-249 and 298-300; `glossary.md` 109, 111, 128-131; `roadmap.md`
652-653, 1011, 1119. `business-rules.md:36` is L13's file. The five doc lines L12's review changed are untouched.

**Visible check:** `bun --bun vitest run --project unit application/core/chat apps/api apps/queues apps/rest-api`
(250 passed at `L11.12`, 249 at `L11.13`), and `git grep -n 'ChatFactory.createChat(' -- application`, which prints three lines:
the controller's, the factory's case and the repository's e2e helper. The integration cases by `make test-e2e`;
the whole by `make check`.

**What anyone can see.** A user: with Decision 4, the reply they retried for where the chat stayed stuck, and that Run on the
message in `GET` of the chat's messages while it is active. An operator: nothing. With `L11.13` too, a user gets a `500` in
place of a `404` when their chat is deleted in the moment they rename it, and an operator an error line and a second delivery
where the title's job said "title skipped" at once, and a second title billed when a rename beat it. A deployed stage: no
table, route, queue, message body, setting or wire shape changes.

`behaviour-only-as-asked`, each addition and what the system loses without it:

- A missed write that dies (`L11.13`), asked in part 414: without it a chat's update differs from a Run's and a price's.
- The two texts, asked by the order: without them a printed refusal says its class and nothing else.
- The pickup's order, which gives back what the worker did before the lab.

**For `Later`**

- **For the lab's end, the owner's word (part 423): two writers of one chat undo each other.** The user gets a
  `200` and the operator no line in each of these, but where said ([runs-v5/races.txt](runs-v5/races.txt)):
  (1) a rename and the title's job: the row ends with the user's title and nothing is lost, whichever is second;
  when the job is second it ends as "title skipped", and with `L11.13` as an error line and a second billed title. (2) A rename and a
  reply's cut: the one that writes second wins the row whole, so either the context is lost or the
  user's title is. (3) The title's job and a cut: the same, the context or the
  automatic title is lost. (4) Two renames: the second one stays, nothing else is lost. Drawn and ready:
  [Deferred to the lab's end: the guard](#deferred-to-the-labs-end-the-guard).
- A chat still nests its newest Run by time (`infra/data/chat.repository.ts:31`), as before the lab. While the
  hidden Run is active the chat reads as failed, so an ask or a retry passes the check and its Run's insert dies on
  `runs_chat_id_active_index` (`kernel/data/chat/run.table.ts:88`): a `500` where a `409` is due. Once the hidden Run
  completes, a failed Run dated later still makes the chat, and its user message, read as failed, and a retry stores another Run for a
  message already answered. Read, not run. Way out: decide what a chat's newest Run is when two instances' clocks
  differ.
- The abandon's refusal is derived twice (`domain/run/run-pickup.ts:36`,
  `use-cases/reply-to-message.use-case.ts:88`). The `if` stands while `RunPickupOutcome` has two variants
  (`choice-over-a-closed-set-is-total`, the early return of a choice of two); a third ends that exemption.
- A missed write's defect names no record: `NoSuchElementError`, and the consumer's line beside it carries the queue
  and the queue message's id, no chat (`packages/aws/queue/message-queue.ts`, `buildConsume`;
  `infra/data/run.repository.ts`, `llm-price.repository.ts:65`, and with `L11.13` a chat's update). Way out: one form
  for all, a defect that carries the record's key.
- **The text of `RunNotRetryableError` names no chat** ("no failed newest Run to retry in the chat"), which
  `error-carries-what-its-readers-read` asks for: its exception is for a caller whose own identity is the key, not for a key
  the caller sent. The owner saw the text and it stays. Two ends, his to pick: the error carries the chat's id (a new field in
  the `409` body, so the OpenAPI snapshot and the web client change), or the rule gains a detail for a key the caller sent (no
  wire change, and a printed refusal does not say which chat).

**`Unverified:`**

- The rule phrase's effect on what an agent writes: no run with it and without it.
- The integration cases ran on a Postgres 18 container migrated by the tree's migrations, not under `make test-e2e`;
  `make check` and `apps/e2e` were not run.
- Each redelivery: the probe handed the same queue message to the consumer again. The 2 minutes and the 3 receives
  are read in `infra/queues/chat.queues.ts:33`, not timed on SQS.
- The language model was a double: "billed" counts the calls handed to the usage meter.
- How often any of these windows is hit: not measured.
- The plan Postgres takes for the new order of a message's Runs: not read.

---

### Deferred to the lab's end: the guard

This part reads alone. It is what the owner is asked at the lab's end; nothing of it lands before.

**The question.** Two writers of one chat each read it, change one field and write the whole chat back, so the second one
undoes the first. Three things write a chat: its user's rename, the job that titles it, and the cut a reply makes in its
context. Shall one of these end it: (a), (b), (c), (d), or none? The owner took (b) in part 419 (his "ok" to a typed lost
race and a second read) before he deferred it (part 423).

- What is seen today: the user gets a `200` and the operator no line, while a title or a context is gone.
- The trunk has no such loss. On `origin/main` an update writes only the fields it is handed
  (`application/core/chat/data/chat.repository.ts:65`, `.set(Struct.pick(set, ChatStatement.setColumns))`). The lost update came
  with this lab's write of the whole row.
- So the answer is due before the lab's branch merges into `main`.
- Each of the three already reads the chat right before its write (what the owner suggested in part 424, on the rename and the
  cut). That makes the window a few milliseconds; it does not close it. How often it is hit was not measured.

Each race was run over the real repositories, use cases, handlers and api on Postgres, the rival writing whole between
the loser's read and its write ([runs-v5/races.txt](runs-v5/races.txt)). The first column is the state without any of
them, after `L11.13`; (d) ends each row as (b) does. With `L11.13` held back, that column has the title's job end as "title
skipped" with 1 billed when a rename or a delete beats it, and a rename of a deleted chat a `404`; its lost titles and contexts
are the same:

| The one that loses its window | None | (a) time stated, a miss dies | (b) time stated, read again | (c) writes what differs |
|---|---|---|---|---|
| rename, to the title's job | `200`, the user's title | **`500`, the automatic title stays** | `200`, the user's title | `200`, the user's title |
| title's job, to a rename | the user's title; an error line; **2 titles billed** | the same; **2 titles billed** | "title skipped"; 1 billed | the user's title; an error line; **2 titles billed** |
| rename, to a reply's cut | `200`, **the context lost** | **`500`**, the context kept | `200`, both kept | `200`, both kept |
| reply's cut, to a rename | **the user's title lost**, the reply stored | the user's title; **no reply, the Run failed, reply and summary billed**; an error line | both kept, the reply stored | both kept, the reply stored |
| title's job, to a cut | **the context lost** | both kept; an error line; **2 titles billed** | both kept; 1 billed | both kept; 1 billed |
| reply's cut, to the title's job | **the title lost**, the reply stored | the title; **no reply, the Run failed, reply and summary billed**; an error line | both kept, the reply stored | both kept, the reply stored |
| rename, to another rename | `200`, the last one wins | **`500`**, the first one stays | `200`, the last one wins | `200`, the last one wins |
| rename, to a delete | `500` | `500` | `404` | `500` |
| title's job, to a delete | an error line, then "title skipped"; 1 billed | the same | "title skipped"; 1 billed | an error line, then "title skipped"; 1 billed |
| reply's cut, to a delete | an error line, then "reply skipped"; reply and summary billed | the same | the same | the same |

| | Units | What it costs |
|---|---|---|
| (a) an update states the time its chat was read with; a miss dies | [diff](v5-commits/alt-a-guard-that-dies.diff): 10 files, +64 −33 | the bold cells: an ordinary rename answers `500`, and a paid reply is thrown away |
| **(b)** the same, but the miss is `ChatChangedError`, and `ChatUpdate.retry` runs the read and the write again, three times at most | [diff](v5-commits/commit-L11.14.diff): 15 files, +543 −98, of it 7 source files, +100 −38 | one error, one combinator, the update's type in four overloads, one Postgres suite of four cases; a burst can still run out (below) |
| (c) an update takes the chat as read and as wanted, and writes only the columns that differ | [diff](v5-commits/alt-c-writes-what-differs.diff): 8 files, +81 −52 | the second billed title and the `500` on a delete stay; every caller hands two chats; the chat it answers may show a field another writer has changed since; `update-takes-the-record-just-read` ("which writes its every column") has to be reworded for it |
| (d) as (c), but a miss stays `ChatNotFoundError`, as it is up to `L11.12` | not drawn; run on its source alone, 5 files, +60 −28 over `L11.12` ([runs-v5/d-source-over-c.diff](runs-v5/d-source-over-c.diff)) | a chat's miss stays typed where a Run's dies, as under (b); two chats handed over and the rule reworded, as under (c) |

**5. The pick: (b).**

- **The first of the owner's three places differs again** (part 408: a chat's missed update was typed where a Run's dies).
  Under (b) no real update of a chat dies on its miss at the
  repository. All three callers state a time, so a lost race and a deleted chat both come back as `ChatChangedError`;
  the next read tells them apart, and only the fourth lost race in a row is a defect, in `ChatUpdate.retry`. A Run's
  and a price's update die at the repository. An update with no `where` still dies there, as `L11.13` made it, and no
  caller in the source makes one.
- The form of (c) was refused once: "insert/update just do simple job" (part 383, on what an insert and an update take), and
  in part 370 the owner chose the model with a `where` over the model as read beside the next one. For it: it is the
  smallest, has nothing to read again and no burst that runs out. The lab's own runs, both writers at once, 40 pairs
  each (`research/l11/v5-runs/rivals.txt`): a rename and a cut, both kept 40 of 40; a cut and the title's job, both kept
  40 of 40; a rename and the title's job, the user's title kept 40 of 40, the job missing 7 times, each a second billed
  title. The title's `{ title: Option.none() }` has to stay: without it the user's title was lost 9 times of 40.
- (b) over (c): it ends the second billed title and the `500` on a delete. That holds only over `L11.13`, which makes both.
- **(d) ended every one of the ten rows exactly as (b) did,** with no second read, no new error and no burst that runs out. It
  needs `L11.13` left out or taken back. Against it stand its price in the table and his two answers against the form. It is to be
  drawn and put beside (b) when he is asked.
- No user, operator or bill shows a race under (b) while three more reads suffice. Past them a rename is a `500`; a cut
  leaves a failed Run and no reply, with the reply and its summary billed; a title's job dies and is billed again on its
  next delivery.
- Forgetting `ChatUpdate.retry` fails the type check, as `ChatChangedError` is in none of the callers' types. A
  forgotten `where` compiles: the callers' own cases hold it (three are red without the rename's, two unit and one on
  Postgres), and so it is with a Run's and a price's.
- *Not taken:* a refusal to the user (a `409`): they would send the same rename again, and the two jobs have nobody to
  answer. A lock on the read: the third way of part 370, not chosen there.

*What (b) leaves:*

- A burst ([runs-v4/contention.txt](runs-v4/contention.txt)). The probe's writers only read and write a chat; the three
  real ones do more in between, and the cut writes in the reply's transaction. A rename, a title and a cut at once on 40
  chats: three reads at most, none died. Five renames with a title and a cut: 98 of 280 writes died. Twenty renames with
  them: 660 of 880 died. In all of them no context whose write was acknowledged was lost.
- A row whose `updated_at` SQL wrote by `now()` is finer than a model's millisecond, so no update of that chat matches
  until its time is one a model holds. The price's update has the same limit (`docs/knowledge/database.md`). It is why the
  reads are counted. No code writes such a time (searched `now()`).
- Two updates of a chat in one millisecond hold one time, so a read between them passes. For the title this is closed:
  its write also states that the chat is untitled (the third plan review's finding on a lost title). A rename and a cut can still undo each other there. Read from the
  code, not run.

**Units of `L11.14`**

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `domain/chat/chat.model.ts` `ChatChangedError` | new | `ChatNotFoundError`, `:22` |
| 2 | `infra/data/chat.repository.ts` `ChatUpdateWhere`, `update` | the where holds the time, and the title if stated; a miss under it is typed, with none it dies | the price's, `llm-price.repository.ts:65`; the typed miss is first of its kind, searched `filterOrElse(` |
| 3 | `use-cases/chat-update.util.ts` `ChatUpdate.retry`, its test | new | `LlmCall.retry`, `kernel/llm/llm-call.ts:66`; for a write first of its kind, searched `Effect.retry(` |
| 4 | `controllers/user-chat-controller.ts` `renameChat`; `use-cases/reply-to-message.use-case.ts` `cutChat`; `use-cases/title-chat.use-case.ts` `titleUntitled` | each states its time, the title's `untitled` too, and is read again | `application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:58` |
| 5 | `__tests__/testing/chat-repository.test-fake.ts` `recordChatWrites` with `ending`; `recordRivalledChat` | a script: the reads answer a list in turn, the first update fails and the later ones are stored, and each update handed over is kept | `recordRunWrites`, in the same file |
| 6 | `__e2e__/controllers/user-chat-controller.e2e.ts` | new: a rename that crosses a job, over the real use cases and transaction | `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:36` |
| 7 | the docs of `L11.13` it makes inexact: `chat-initialized.handler.ts:9`, `database.md` | the sentences on a job that dies go | — |

```ts
// domain/chat/chat.model.ts
class ChatChangedError extends Data.TaggedError('ChatChangedError')<{ readonly id: ChatId }>

// infra/data/chat.repository.ts
interface ChatUpdateWhere {
  readonly title?: Chat['title']
  readonly updatedAt: ReadonlyArray<Chat['updatedAt']>
}
readonly update: {
  (chat: Chat): Effect.Effect<Chat>
  (chat: Chat, where: ChatUpdateWhere): Effect.Effect<Chat, ChatChangedError>
  (chats: ReadonlyArray<Chat>): Effect.Effect<ReadonlyArray<Chat>>
  (chats: ReadonlyArray<Chat>, where: ChatUpdateWhere):
    Effect.Effect<ReadonlyArray<Chat>, ChatChangedError>
}

// use-cases/chat-update.util.ts, the last argument of each of the three Effect.fn
// Effect.retry's `times` and `while`: repos/effect/packages/effect/src/Effect.ts:4356
ChatUpdate.retry: <A, R>(
  readAndUpdate: Effect.Effect<A, ChatChangedError | ChatNotFoundError, R>,
) => Effect.Effect<A, ChatNotFoundError, R>

// controllers/user-chat-controller.ts, renameChat; the cut takes the same form
const chat = yield* chats.getOne({ id, userId })
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }), {
  updatedAt: [chat.updatedAt],
})
```

- `[N:ai] Assumed:` (`open`) **three more reads, then a defect.** A chat's writers are its user's renames, its title's
  job and its one active Run; each of the two others may win once, and one read is to spare. Other option: two, as the
  language model's call has.
- `[N:ai] Assumed:` (`open`) **the caller states the time,** as the price's refresh does, though the repository could take
  it from the chat it is handed: `write-names-its-rows` makes a condition its caller's choice.
- `[N:ai] Assumed:` (`open`) **the name `ChatUpdate.retry`,** in a `.util`. It is no domain unit, so the owner's word on
  names of acts does not reach it; it says what it does to a chat's update, as `LlmCall.retry` does to a call
  (`kernel/llm/llm-call.ts:66`). "Retry" of a Run stays the domain's word, always with its object. Other options:
  `ChatUpdate.readAgain` (v3's), `ChatUpdate.retryWhenChanged`.

**Examples of `L11.14`:**

- Seam `ChatRepository.update`, on Postgres. Given a chat, When it is written under another time than its row holds, Then
  it fails `ChatChangedError` and the row stays. Given a chat titled at the very time it was read with, When it is written
  under that time and untitled, Then it fails and the title stays. Given two chats of one time, When one is written under
  it, Then the other stays. Given two chats of two times, When both are written under the first's in a transaction, Then it
  fails and the first is as it was.
- Seam `ChatUpdate.retry`. Given three lost races, Then the fourth run answers. Given four, Then it dies. Given a chat not
  found, Then `ChatNotFoundError` and no more reads.
- Seam `UserChatController.renameChat`, on Postgres, the language model a double. Given a reply that has read the chat for
  its cut, When the user renames it, both having read it or the rename stored before the cut goes on, Then the title, the
  context and the reply are kept. Given a title's job that has read the chat, When the user renames it, in the same two
  orders, Then the user's title is kept and the assistant was asked once.
- Seams `renameChat`, `TitleChatUseCase.title`, `ReplyToMessageUseCase.reply`, on the script. Given one lost race, Then the
  second write is made from the second read, and both hand over the time of the read they come from.

**Its cases.** Unit 605 → 610; integration 41 → 47. Nineteen wrong bodies were tried, each turns at least one case red
([runs-v4/guard-mutants.txt](runs-v4/guard-mutants.txt); its last two are `L11.9`'s; run on v4, whose sources these are). For the Postgres cases:

| Wrong body | Red on Postgres |
|---|---|
| the repository drops the where | the title's and both of the cut's, and three of the repository's |
| the rename states no time | the cut's, both having read |
| the cut states no time | the cut's, the rename stored |
| the title's write states nothing | the title's, the rename stored |
| any of the three is not run again | the rows where it is the one to miss |
| the repository drops the where's title | the repository's, titled at the very time |
| the reply's transaction at REPEATABLE READ | the cut's, the rename stored: its second read, inside the open transaction, has to see the rival's commit |

The four cases of a crossing passed 25 runs of 25 ([runs-v4/crossings-repeated.txt](runs-v4/crossings-repeated.txt)). They
hold the job at a named read, so no order is left to chance but which of two writes that both have read lands first.

**Commit,** over `L11.13`, green on the same checks:
`:bug: fix(chat-domain-unions): L11.14 (OWNER) Guard a chat's update by its time`. Its drafted body:

```
A rename, the automatic title and a reply's cut each write their chat
under the time they read it with. A chat changed in between fails the
write as ChatChangedError, and ChatUpdate.retry reads and writes again,
at most three times, then dies. So none of the three undoes another, a
rename of a chat deleted meanwhile is its 404 again, and a title a
rename beat is billed once.

Decision: no real update of a chat now dies on its miss at the
repository, so a chat's update differs again from a Run's and a price's,
the first of the places L11.13 made alike. A miss that dies (the
alternative) answers an ordinary rename with a 500 and drops a reply
already billed.

Decision: the title's write also states that the chat is untitled, as two
updates in one millisecond hold one time.

Read chat.model.ts, chat.repository.ts and chat-update.util.ts, then the
three callers, then their cases.

Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/
```

**With it, for `Later`:** a Run's, a price's and a chat's update ask their caller for the `where` in prose alone. Way out:
a `where` every update requires.

**`Unverified:`** the integration cases ran on a Postgres 18 container, not under `make test-e2e`, and `make check` and
`apps/e2e` were not run; each redelivery was the same message handed over again; "billed" counts calls to a double of the usage
meter; (b)'s burst with the three real writers; two updates in one
millisecond on a rename and a cut; that the diffs still apply at the lab's end (tried over L9's `3549f4b6d5` for (b) alone); (d) beyond the
ten rows, as its cases and docs are not written.
