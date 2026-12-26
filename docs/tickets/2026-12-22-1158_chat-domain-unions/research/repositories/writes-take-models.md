# A repository's writes taking models: the owner's form built three ways, read against the rules, and refuted

The answer of the workflow `repository-writes-take-models` (2026-12-24, part 354 of the
request): a `researcher` (`opus high`) drew the form, a `reviewer` (`opus medium`) read it
against the rules, a `reviewer` (`opus high`) tried to refute it; 726,296 tokens, 168 tool
calls, 44 minutes. Everything below is the agents' own text and their own runs, each in a
scratch copy with its own Postgres container; the main session reran none of it and checked
one thing, that the six patches apply over the base (below). "I" is the agent a section names.

**Base of every patch:** `HEAD` with `research/l11/domain-acts-shape-v4.diff` applied.
Seen by the main session at `364cb4fa28` in a scratch copy, `git apply --check` exit 0 for
each:

| Patch | What | Files |
|---|---|---|
| [models-u1-to-and-from.diff](models-u1-to-and-from.diff) | U1, `update(to, from)`, the draw's pick | 22, +776 −428 |
| [models-u2-moves.diff](models-u2-moves.diff) | U2, `update(move)`, a domain value holds the move | 26, +817 −479 |
| [models-u3-model-alone.diff](models-u3-model-alone.diff) | U3, `update(model)` alone | 25, +753 −525 |
| [models-insert-only.diff](models-insert-only.diff) | the insert overloads alone, which every option shares | 11, +349 −207 |
| [models-u1-one-argument-source.diff](models-u1-one-argument-source.diff) | the rules reader's `update({ from, to })`, source alone, tests not rewritten | 11, +254 −161 |
| [models-u4-one-record.diff](models-u4-one-record.diff) | the refuter's `update({ from, to, where? })`, the row's key taken from `to`, with its tests | 22, +759 −424 |

The probes' output is kept in `models-runs/`: the draw's rival writes for the base and each
option (`draw-base.txt`, `draw-u1.txt` to `draw-u3.txt`, `draw-u3p.txt` for U3 without
`updatedAt`), its list runs (`draw-list.txt`), its wrong bodies (`draw-wrong-*.txt`), and the
refuter's (`refute-u4.txt`, `refute-extra-u1.txt`, `refute-extra-u4.txt`). The scripts that
made them stayed in the scratchpad and are not kept.

## The draw's answer

Your form holds. In all three chat repositories `insert` and `update` take one record or a list, and answer one or a list in the same order. I built it three ways; type check, lint, unit and Postgres cases pass on each.
I would take the first way: `runs.update(completed, started)`, where you hand over the new model and the one it was made from. Your factories stay as they are and only make the next model.
The repository takes the guard from the second model: a Run must still be in the status it was read in, and a chat gets only the fields that differ.
`update(model)` alone is not enough. In my runs a chat's title or context was lost, or the user's rename was refused, when another write came between the read and the write.
One case needs an extra word. The user's rename and the automatic title are the same two chats to the repository, so the title job also passes `{ title: Option.none() }` (still untitled). With it, the rename won in every order I ran.
A list update is one statement per record. If the third of five fails, all are taken back only when the caller opened a transaction; outside one, the first two stay.
Cost: 11 source files, +261 -161 against the current draft, and the test doubles must accept both forms.
The compiler refuses a wrong Run variant and swapped Runs. It does not notice a list answered for one record, or two swapped chats; tests turn red on those.

## Signatures and call sites (U1, the draw's pick)

```ts
// chat.repository.ts
export type ChatGuard = Types.Simplify<Pick<Chat, 'title'>>
export interface ChatUpdate { readonly from: Chat; readonly to: Chat; readonly where?: ChatGuard | undefined }

readonly insert: {
  (draft: ChatDraft): Effect.Effect<Chat>
  (drafts: ReadonlyArray<ChatDraft>): Effect.Effect<ReadonlyArray<Chat>>
}
readonly update: {
  (to: Chat, from: Chat, where?: ChatGuard): Effect.Effect<Chat>
  (updates: ReadonlyArray<ChatUpdate>): Effect.Effect<ReadonlyArray<Chat>>
}

// message.repository.ts (a message is never updated, so there is no update)
type MessageMinted = Pick<Message, 'createdAt' | 'id'>
readonly insert: {
  <D extends MessageDraft>(draft: D): Effect.Effect<D & MessageMinted>
  <D extends MessageDraft>(drafts: ReadonlyArray<D>): Effect.Effect<ReadonlyArray<D & MessageMinted>>
}

// run.repository.ts
export type MovedRun = Exclude<Run, QueuedRun>
export interface RunUpdate<T extends MovedRun = MovedRun> { readonly from: ActiveRun; readonly to: T }
type RunOf<T extends Run> = Extract<Run, { readonly status: T['status'] }>

readonly insert: {
  (draft: QueuedRunDraft): Effect.Effect<QueuedRun>
  (drafts: ReadonlyArray<QueuedRunDraft>): Effect.Effect<ReadonlyArray<QueuedRun>>
}
readonly update: {
  <T extends MovedRun>(to: T, from: ActiveRun): Effect.Effect<RunOf<T>>
  <U extends RunUpdate>(updates: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<RunOf<U['to']>>>
}
```

Call sites, base to picked form (line numbers are the base's):

```diff
// application/core/chat/controllers/user-chat-controller.ts:119  (the user's rename)
-      const renamed = { title: Option.some(title) }
-      const { updatedAt } = yield* chats.update(renamed, { id: chat.id, userId })
-      return new Chat({ ...chat, ...renamed, updatedAt })
+      return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }), chat)

// application/core/chat/use-cases/title-chat.use-case.ts:61  (the automatic title)
-      const untitled = { id: where.chatId, title: Option.none(), userId: where.userId }
-      yield* chats.getOne(untitled)
-      yield* chats.update({ title: Option.some(proposed) }, untitled)
+      const untitled = { title: Option.none() }
+      const chat = yield* chats.getOne({ ...untitled, id: where.chatId, userId: where.userId })
+      yield* chats.update(new Chat({ ...chat, title: Option.some(proposed) }), chat, untitled)

// application/core/chat/use-cases/reply-to-message.use-case.ts:132  (the cut context)
-          chats.update(
-            { context: Option.some(next) },
-            { id: started.chatId, userId: started.userId },
-          ),
+          chats.update(new Chat({ ...chat, context: Option.some(next) }), chat),

// application/core/chat/use-cases/reply-to-message.use-case.ts:81, 146  (a Run's start and its end)
-        Started: ({ from, to }) => runs.update(to, { id: from.id, status: [from.status] }),
+        Started: ({ from, to }) => runs.update(to, from),
-      yield* runs.update(completed, { id: started.id, status: [started.status] })
+      yield* runs.update(completed, started)

// application/core/chat/use-cases/ask-message.use-case.ts:91  (a refused send)
-          runs.update(RunFactory.fail(message.run, Cause.fail(error)), {
-            id: message.run.id,
-            status: [message.run.status],
-          }),
+          runs.update(RunFactory.fail(message.run, Cause.fail(error)), message.run),

// inserts of one record read as before: chats.insert(new ChatDraft({ userId })), messages.insert(draft),
// runs.insert(RunFactory.queue(stored)). The list form, today called by tests alone:
+      const written = yield* runs.update([
+        { from: second, to: RunFactory.fail(second, cause) },
+        { from: first, to: RunFactory.start(first) },
+      ])
```

## A list update's SQL

Built in all three options: one UPDATE statement per record, in list order, by Effect.forEach, with no transaction of its own (the same as L4's Decision 19). An empty list runs no statement and answers []. One record in answers one record; a list answers a list in the order given. An insert of a list is one INSERT statement.

What my runs on Postgres 18 showed (saved in models-runs/draw-list.txt):

| Case | One statement a record | One UPDATE ... FROM (VALUES ...) |
|---|---|---|
| Third of five no longer matches its guard | Dies. Inside a transaction no row changed; outside one the first two stayed written | No error, 4 rows answered: the miss is silent unless counted |
| Order of the answer | As given | Handed 43210, answered 0134 |
| Types | Encoded by the row codec | Refused without casts: `operator does not exist: uuid = text` |
| Same chat twice in a list | Both run, the last wins | One applied, the first |
| 100 chats | 54 to 101 ms in a transaction | 2 to 3 ms |

Two transactions that update the same two chats in opposite orders deadlock: one wrote, the other died with `deadlock detected`. I ran that with one-record lists.

I would keep one statement a record. No production code updates a list today, so the time costs nothing now, and it keeps the guard and the order. If a large list appears, the single statement needs casts, a count of the rows and a reorder by id.

Generic and overloaded at once: yes. The message insert compiles with no cast. A user message's draft, alone or in a list, answers a user's message, and `@ts-expect-error` lines confirmed that an assistant's draft, or a mixed list, does not. The limit: the compiler checks an overload's body only against the union of its answers, so it does not notice a list answered for one record, nor an author changed by a spread. Integration cases turn red on both.

## What follows for the other repositories (signatures only, none built)

```text
Signatures only, none of this is built.

Price (L4 v10 diff) already has the overloads:
  insert(fields: LlmPriceFields): Effect<LlmPrice>; insert(fields: ReadonlyArray<LlmPriceFields>): Effect<ReadonlyArray<LlmPrice>>
  update(price: LlmPrice): Effect<LlmPrice>; update(prices: ReadonlyArray<LlmPrice>): Effect<ReadonlyArray<LlmPrice>>
Its update takes the model alone, guarded by model and updatedAt as read, which is U3's form. The same-millisecond gap I saw on chats would apply there by the same reasoning; I did not run it on prices. In U1's form it would be:
  update(to: LlmPrice, from: LlmPrice): Effect<LlmPrice>
  update(updates: ReadonlyArray<{ readonly from: LlmPrice; readonly to: LlmPrice }>): Effect<ReadonlyArray<LlmPrice>>

Usage (application/supporting/usage/data/llm-usage.repository.ts) has one insert that answers nothing, and no update:
  insert(usage: LlmUsageColumns): Effect<void>
  insert(usages: ReadonlyArray<LlmUsageColumns>): Effect<void>
With a draft or model in place of the columns if L4 brings one; I did not read what v10 makes of this file.

User (application/generic/user/data/user.repository.ts) has insert and insertCredential, both answering nothing, and no update:
  insert(user: UserEntity): Effect<void>; insert(users: ReadonlyArray<UserEntity>): Effect<void>
  insertCredential(credential: CredentialColumns): Effect<void>; insertCredential(credentials: ReadonlyArray<CredentialColumns>): Effect<void>
A list of users still needs its credentials in the same transaction, as that file's comment asks.

Neither usage nor user updates a record, so neither needs an update by this form.
```

## The three options

### U1 (pick)

**What:** update(to, from): the next model and the model as read. A Run's guard is from.id and from.status. A chat's guard is id and user, and only the fields of `to` that differ from `from` are written. The automatic title adds a third argument, { title: Option.none() }. A list is a list of { from, to } (plus `where` for a chat).

**Signatures:**

```ts
chats.update(to: Chat, from: Chat, where?: ChatGuard): Effect<Chat>; chats.update(updates: ReadonlyArray<ChatUpdate>): Effect<ReadonlyArray<Chat>>; runs.update<T extends MovedRun>(to: T, from: ActiveRun): Effect<RunOf<T>>; runs.update<U extends RunUpdate>(updates: ReadonlyArray<U>): Effect<ReadonlyArray<RunOf<U['to']>>>. Inserts as in `signatures`.
```

**Size:** Against the base: 22 files, +776 -428. Source 11 files, +261 -161. Tests 11 files, +515 -267. Without the insert overloads, which every option shares, the update alone is 8 source files, +149 -94.

**Rival writes:**

Each run with 1 second and 0 ms between the writes. (a) = rival lands between this call's read and its write; (b) = rival landed before the read.
- Two deliveries start one queued Run: (a) refused, row started; (b) the domain answers Abandoned and the Run is failed, as in the base.
- Two starts at once on two connections: 1 of 2 wrote.
- Refused send against a Run a worker started or completed: refused, row kept (order (a) only; a refused send never re-reads).
- Completing a Run failed meanwhile: (a) refused at the write; (b) refused before the write.
- Rename, then automatic title: (a) refused, the user's title stays; (b) refused before the write (ChatNotFoundError).
- Automatic title, then rename: both orders wrote, the user's title stays.
- Rename, then cut context: both orders wrote, both fields kept.
- Cut context, then title: both orders wrote, both fields kept.
- Two titles at once on two connections: 1 of 2 wrote.
One difference from the base: a rename to the very title the chat was read with writes no title, so a rival rename in between stays (base and U2 write it again).

**Wrong bodies:**

Compiler refuses: a Run update that answers another variant, any variant, or the model handed in; a Run insert that answers another variant; a message insert that drops the draft; Run arguments swapped at a call.
Compiler accepts, integration case red: one answered as a list, a list answered as one, reversed or cut to its first (all five methods); a message insert that changes the author; a dropped status guard; a dropped `where`; the whole chat written; the chat answered as handed in.
Compiler accepts, unit case red: swapped chats, and a title use case that forgets `where`.
Two holes found and closed: the old guard case stayed green without the guard, because a CHECK constraint refused that write, so it now uses a refused send against a started Run; and nothing pinned the Run a chat update answers with.

**Cost:** The caller passes two models. Two chats can be swapped with only a unit test to notice. The title job must remember its third argument. ChatContextReader.read now answers the chat in place of its context, so the cut needs no second read. Test doubles need one-or-list helpers.

**Rule lines it bends, as the draw lists them:**

- variation-is-a-value (form): a write that sets other values on each record is one call per record; the list update takes them in one call, on the owner's word, as L4's Decision 19 does
- write-opens-no-transaction (strict clause: a write is one statement): a list update is one statement a record, in the caller's transaction, on the same word

**Built:** "$(bunx effect-tsgo get-exe-path)" -b: exit 0. bun lint: no problems in 371 files. bun fmt --check: clean. Unit over application/core/chat, packages/schema, kernel/data: 232 passed; the whole unit project: 560 passed. Integration of the three repositories on my own Postgres 18: 36 passed.

**Patch:** `models-u1-to-and-from.diff`

### U2

**What:** update(move): a domain value holds the move. RunFactory.start, complete and fail return { from, to }. A new ChatFactory returns a tagged move (Renamed, Titled, Cut), and the repository maps each kind to the column it writes and its guard.

**Signatures:**

```ts
interface RunMove<F extends ActiveRun = ActiveRun, T extends Run = Run> { from: F; to: T }; runs.update<T extends Run>(move: RunMove<ActiveRun, T>): Effect<RunOf<T>>; runs.update<M extends RunMove>(moves: ReadonlyArray<M>): Effect<ReadonlyArray<RunOf<M['to']>>>; type ChatMove = Data.TaggedEnum<{ Cut: { to: Chat }; Renamed: { to: Chat }; Titled: { to: Chat } }>; chats.update(move: ChatMove): Effect<Chat>; chats.update(moves: ReadonlyArray<ChatMove>): Effect<ReadonlyArray<Chat>>
```

**Size:** Against the base: 26 files, +817 -479. Source 13 files, +299 -185. Tests 13 files, +518 -294. The update alone: 10 source files, +188 -119.

**Rival writes:**

All probe lines came out identical to the base: every guard refused as in U1, no field lost, and the user's title stays in both orders. A rename to the title as read is written again.

**Wrong bodies:**

As U1: the compiler refuses a wrong Run variant and accepts the one/list mix-ups, a dropped guard and the whole chat written; an integration case turns red on each. The use cases build a move only through a factory, so a swapped pair cannot arise there; a hand-made { from, to } still can.

**Cost:** The shortest and safest call sites, runs.update(RunFactory.start(queued)). It is also the largest change: a new ChatFactory with its test, and every reader of a factory's result now reads `.to`. A new kind of chat change needs a new move and a new branch in the repository.

**Rule lines it bends, as the draw lists them:**

- status-move-is-a-typed-function (strict): a move function returns the variant it reaches; here it returns a pair
- business-rule-is-pure (strict): the repository maps 'Titled' to 'only while untitled', a condition the use case should state
- variation-is-a-value and write-opens-no-transaction: the list update, as in U1

**Built:** Type check exit 0. Lint: no problems in 373 files. Format clean. Unit over the three paths: 235 passed; the whole unit project: 563 passed. Integration: 36 passed.

**Patch:** `models-u2-moves.diff`

### U3

**What:** update(model) alone. A Run's guard is id, the lawful earlier statuses of its new status (RunFactory.predecessors) and updatedAt as read. A chat's guard is id, user and updatedAt as read, and title and context are both written.

**Signatures:**

```ts
chats.update(chat: Chat): Effect<Chat>; chats.update(chats: ReadonlyArray<Chat>): Effect<ReadonlyArray<Chat>>; runs.update<T extends Run>(run: T): Effect<RunOf<T>>; runs.update<T extends Run>(runs: ReadonlyArray<T>): Effect<ReadonlyArray<RunOf<T>>>
```

**Size:** Against the base: 25 files, +753 -525. Source 12 files, +238 -161. Tests 13 files, +515 -364. The update alone: 9 source files, +126 -94.

**Rival writes:**

All losses are in order (a), rival between the read and the write; order (b) matched the base.
1 second apart: the user's rename after an automatic title is REFUSED and the automatic title stays; the cut context after a rename is refused; the title after a cut context is refused.
Within one millisecond: the automatic title OVERWRITES the user's rename; a second title overwrites the first; a cut context wipes the title; a title wipes the context; a refused send fails a Run a worker started.
A chat whose updated_at has microseconds cannot be updated at all, with no rival (shown on a row set by SQL).
Two starts of one Run, and completing a failed Run, are still refused.
Without updatedAt (statuses alone, chat by id), the same overwrites happen at any distance, and 2 of 2 simultaneous titles wrote.

**Wrong bodies:**

As U1 for the overloads and Run variants. A dropped updatedAt turns integration cases red. A dropped status guard was seen by neither compiler nor test, so I added the case 'dies on a Run in no status its next one is reached from', which now turns red.

**Cost:** The call reads exactly as asked, but it loses or refuses the user's writes. The chat must be read again inside the reply's transaction. It also needs a fix in kernel/data: Where.encode gives a bare Date, which Drizzle dropped from the filter at run time (the type check does refuse it). L4's v10 diff carries the same fix.

**Rule lines it bends, as the draw lists them:**

- update-writes-only-what-it-changes (strict): the whole chat is written
- concurrent-rule-is-a-guard-in-the-write (strict): the status a Run was read in is guessed, not known; inside one millisecond a refused send fails a started Run
- the owner's rule that the user's rename always wins over the automatic title
- variation-is-a-value and write-opens-no-transaction: the list update, as in U1

**Built:** Type check exit 0. Lint: no problems in 371 files. Format clean. Unit over the three paths: 232 passed; the whole unit project: 560 passed. Integration: 36 passed.

**Patch:** `models-u3-model-alone.diff`

**Left behind by the draw:** My Postgres container writesModels-opus-pg is removed, and no test process of mine is running. The folder stays, 8.7 GB, mostly dependencies: copies base, common, u1, u2 and u3 (with commits inside the copies only), harness (scripts), runs (probe output) and patches. `git status` in the tree is clean and I wrote nothing there. A fourth patch, patches/insert-only.patch, holds the insert overloads alone (5 source files, +114 -69).

## The rules reader's pick

The pick stands as an idea (the next model beside the model as read), but not as drawn: U1 breaks two strict clauses the draw does not name.
1. `chats.update(to, from)` puts two chats of one type in reverse time order, and swapped chats compile.
2. The chat's update builds `{ where: undefined }`, and two unit tests assert it.
I would put first the same U1 with one argument, `update({ from, to })`, or a list of the same pairs. It ends both breaks. `RunStart`'s outcomes already hold `from` and `to`. I built its source: type check clean outside tests, lint clean, tests not rewritten.
U2 is second: its repository decides that a `Titled` move needs an untitled chat (strict). U3 is not admissible: within one millisecond its guards let losing writes through (strict), and its repository holds the Run's life cycle.
One question for the owner: in U1, a rename to the title the chat was read with writes no title, so a rival rename in between stays. The base and U2 write it.
Seven rule lines need new words for the owner's decision (F5 to F10, F13); the draw names two.

## The refuter's pick

The idea behind U1 stands: the repository needs the model as read beside the next one. I could not make a Run's guard, a cut context or the user's rename over the automatic title lose, with uncommitted rivals and two connections included.
Its spelling does not stand. `chats.update(to, from, where?)` breaks a strict rule the draw does not name (`parameters-readable-at-the-call`): two chats in a row swap unseen, and a swap wrote a stored title back to null on Postgres.
It also writes one record's values into another: a chat B handed with chat A as `from` put B's title and context into A, with no error.
I would put first a form the draw did not try: one named record, `update({ from, to, where? })`, or a list of the same records, with the row's key taken from `to`.
I built it: type check, lint, 560 unit and 36 integration cases pass, all rival results equal U1's, source +261 -159, and test support gets shorter. One integration case that pinned a foreign id had to change.
U3 (the model alone) loses writes as the draw says. U2 works, but brings back the chat factory the owner removed.
Before he picks, tell him: a list update is not all-or-nothing outside a transaction, and one wrong list answer of a message insert passes every check.

## Claims of the draw the two readers corrected

Each line: who, the claim, the verdict, what is true, what showed it.

- rules | Those two are the only rule lines U1 bends | refuted | U1 also breaks parameters-readable-at-the-call (strict, F1) and absence-spelled-by-its-kind (strict, F2). The owner's form further bends argument-shapes-derive-from-the-model (strict and form), repository-question-is-a-where, storage-crossed-in-one-place, write-names-its-rows and the drafted answer-type-follows-the-argument. | Findings F1, F2, F7 to F10 and F13
- rules | U2 bends status-move-is-a-typed-function (strict) | holds in part | The Requirement says a move 'returns the variant it reaches', and U2's returns a pair. The parts the Tier names strict still hold: the move is typed from its variant, and the write takes its result. | u2 run-factory.ts, `start = (queued: QueuedRun): RunMove<QueuedRun, StartedRun>`; business-rules.md, that rule's Tier
- rules | U3 bends update-writes-only-what-it-changes (strict) | holds in part | The Applicability allows a whole record 'under a guard on the field each rival write moves', and `updatedAt` is such a field at 1 second. Within one millisecond it does not move, so the strict clause is broken there. | runs/u3.txt, 0 millis after the read: C4 row title=null context=cut; C5 row title=ByLlm context=null
- rules | U3's bends are listed in full | refuted | Its repository also reads `RunFactory.predecessors`, so it applies the life cycle (business-rule-is-pure, strict). That table is a second statement of the arrows the move functions' types already hold, with no test comparing them (one-source-per-fact, strict). | u3 run.repository.ts:85, run-factory.ts:33; the patch's run-factory.test.ts never reads `predecessors`
- refute | In U1 every guard holds and no field is lost, in both orders and with two calls at once | holds in part | It holds for rename against automatic title, title against cut context, two starts, complete against fail, and start against refused send. I added three kinds of run: a rival landed before the read, a rival still uncommitted when the second write is sent, and 40 repeats on two connections. The exception is a rename to the title the chat was read with: a rival rename in between stays, and the call still succeeds. The draw states this in its options but not in its answer or in question 1 ('Every guard kept'). | rivals probe, 39 cases per copy: U1 differs from base only in C6 (rival after the read), title=Other where base leaves Kept. Extra probe, 40 repeats each: rename and title at once always ended title=ByUser; rename and cut context always kept both; title and cut context always kept both; complete/fail and start/refused send wrote 1 of 2 all 40 times. Uncommitted rename, then title: second write died
- refute | Every wrong body the compiler accepts turns a test red | holds in part | True for the ones I repeated: one answered as a list, a reversed list, a dropped status guard, a dropped where, a dropped userId, the chat answered as handed in, from and to exchanged. False for one the draw did not try: a list insert of messages that answers each message with another one's id. The compiler accepts it and no unit or integration case fails, because the case compares the ids after sorting both sides. | my mutation run on U1: 'compiler: accepts, unit red 0, integration red 0'; the case at application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:118-124 in the U1 patch
- refute | The single UPDATE ... FROM (VALUES ...) form misses silently, answers in another order, needs casts, and for a chat given twice applies the first | holds in part | The silent miss, the order and the cast error are true. 'The first' is not: in my run the last of the two values was applied. Which one wins should be reported as not defined. | psql on Postgres 18 with a temporary table: 'operator does not exist: uuid = text'; handed 4,3,2,1,0, answered 0,1,3,4 with no error; the row given twice came back 'again', the second value
- refute | 100 chats take 54 to 101 ms one by one and 2 to 3 ms in one statement | not judged | I did not time it. | none ran
- refute | The insert takes the draft alone | holds in part | For Runs yes: a started Run, a completed Run and plain fields are refused. For chats and messages a stored record still compiles. It wrote nothing twice in my run: it died on the primary key. | type probe: runs.insert(started), runs.insert(completed), runs.insert(plain fields) refused with TS2769; chats.insert(storedChat) and messages.insert(storedMessage) accepted. Postgres probe: DIED chats_pkey, DIED messages_pkey
- refute | U1 bends only variation-is-a-value and write-opens-no-transaction | refuted | It also breaks `parameters-readable-at-the-call`, whose strict part refuses two positional parameters of one type that can swap unseen. The rule's exception is the record as read, then the record it becomes; U1 has them the other way round. Its form part also asks for a third parameter in an options object. For chats the swap compiles and loses data. | .claude/rules/principles/functions.md:27-48; Postgres probe I4: swapped rename over a stored title WROTE, title null
- refute | The price update should stay update(price) | not judged | I ran nothing on prices. The draw also says it did not run the same-millisecond gap there. | none ran

## Findings and what the draw missed

Each line: who, the finding's id or "missed", then the finding as its reader wrote it.

- rules | F1 | U1: application/core/chat/infra/data/chat.repository.ts:62, 126 (and the double, __tests__/testing/chat-repository.test-fake.ts:55) | `update(to: Chat, from: Chat, where?)` has two positional parameters of one type in reverse time order. Swapped, the call compiles and writes the old title back over the new one. The draw notes that only a unit test notices, but not that a strict clause refuses it. Runs are safe, as their two types differ. | rule: parameters-readable-at-the-call: 'No two positional parameters share a type, so that a swap at the call fails to compile.' Its exception is 'one kind of value in a time order (the record as read, then the record it becomes)', and U1 gives the opposite order. Tier: 'strict, outside test code: no two positional parameters of one type that can swap unseen'. The third positional `where` bends its form clause. | shown: my probe `chats.update(chat, new Chat({ ...chat, title }))` type-checks; the control line `runs.update(b, a)` is refused | fix: Take the pair as one argument, the list's own item: `(update: ChatUpdate): Effect.Effect<Chat>` and `(updates: ReadonlyArray<ChatUpdate>): …`; `<T extends MovedRun>(update: RunUpdate<T>): Effect.Effect<RunOf<T>>` for Runs. Calls: `chats.update({ from: chat, to: new Chat({ ...chat, title: Option.some(title) }) })`, and `Started: ({ from, to }) => runs.update({ from, to })`. The body becomes `'to' in updates ? updateOne(updates) : Effect.forEach(updates, (one) => updateOne(one))`, so the rest-tuple goes. I built this over U1: no type error outside __tests__ and __e2e__, lint clean, saved as models-u1-one-argument-source.diff. The smaller fix is `update(from, to, { where })`.
- rules | F2 | U1: application/core/chat/infra/data/chat.repository.ts:25, 135-136; asserted in __tests__/controllers/user-chat-controller.test.ts:165 and __tests__/use-cases/reply-to-message.use-case.test.ts:440 | A rename and a context cut build `{ from, to, where: undefined }` on `ChatUpdate`, a type of the codebase's own. The type was widened to `| undefined` to allow it, and two unit cases now state `where: undefined` as expected. | rule: absence-spelled-by-its-kind, Tier: 'strict: never `{ key: undefined }` on an object of the codebase's own type'; and 'a narrowing a caller may leave out is an absent key (`key?: T`)' | shown: with `readonly where?: ChatGuard`, effect-tsgo -b gives TS2379 at chat.repository.ts:136 and at the double, line 65, and TS2375 in the two tests | fix: Declare `readonly where?: ChatGuard`. With F1's one argument no code builds the key; with positional arguments write `updateOne({ from, to, ...UndefinedOr.map(where, (where) => ({ where })) })`. Drop `where: undefined` from the two expected values.
- rules | F3 | U1: application/core/chat/infra/data/chat.repository.ts:34-38 and controllers/user-chat-controller.ts:60, 119 | A rename to the title the chat was read with writes no title. If another rename lands in between, the row keeps that one, and the call answers the chat with the rival's title. The base and U2 write the asked title. The draw gives the row but not the answer, no case pins either, and the method's doc becomes untrue. | rule: behaviour-lands-with-its-failing-test (strict): a change of behaviour 'lands in the same change as a test that fails without it'. name-and-body-say-one-thing (form): the doc says 'Sets the title of the user's chat, and nothing else of it.' | shown: runs/u1.txt C6, rival after the read: row title=Other; base.txt and u2.txt: row title=Kept. That the call answers Other follows from reading `.returning()` in updateOne; not run. | fix: Put it to the owner as part of question 1: 'A rename to the title already shown writes nothing, so another rename made at the same moment stays. Accept?' On yes, the doc reads: 'Sets the title of the user's chat, and nothing else of it; a title equal to the one read is not written, so a rename that landed since stays.' Add one integration case for it. On no, U1 must be told which fields the caller sets.
- rules | F4 | U1: application/core/chat/infra/data/run.repository.ts:29-32, 99 | Nothing ties `to` to `from`. The next variant of one Run over another Run compiles and is written on `from`'s row; so do a queued Run written as completed and a started Run written over itself. The draw names only the swap. No strict break, since the rule leaves this to review, but it should be said. | rule: status-move-is-a-typed-function, Applicability: 'Where the write's type accepts any variant, review holds that its value came from a move and that its filter names the same record.' | shown: my probe compiles `runs.update(RunFactory.fail(a, …), b)`, `runs.update(a, a)` and `runs.update(completed, queued)`. The written row is by reading `where = { id: from.id, … }`; not run. | fix: Add to the option's cost: 'The compiler does not check that `to` was made from `from`; each call builds `to` by RunFactory from the same Run, which review holds.' All production calls in the patch do this.
- rules | F5 | U1, U2, U3: every `update` over a list; .claude/rules/data/repositories.md, write-opens-no-transaction | A list update is one statement a record, against a strict clause. Decided by the owner, so only the words are missing. | rule: write-opens-no-transaction: 'a write is one statement and opens no transaction.' Tier: strict | shown: `Effect.forEach` in each patch's `update`; runs/list.txt | fix: Requirement: 'a write of one record, and an insert of a list, is one statement; an update of a list is one statement a record, in the list's order; none opens a transaction.' Applicability, one item: 'An update of a list that must commit whole runs in its caller's transaction, which the update's doc says.'
- rules | F6 | U1, U2, U3: every `update` over a list; .claude/rules/principles/units.md, variation-is-a-value | The line forbids the owner's list update in so many words. The draw names the bend but gives no words. | rule: variation-is-a-value, Applicability: 'A write that sets other values on each record is one call per record'. Tier: form | shown: read against the three patches; generics/rule-revision.md, if_the_owner_answers_always, line 4, says the same | fix: Replace the item's opening: 'A write that sets other values on each record takes one record or a list of them, where the rule on a repository's methods says so, else is one call per record; its pass may read each record by its key for its own write: …'
- rules | F7 | U1, U3: `update` with no where; U1, U2, U3: inserts that take a draft; .claude/rules/data/repositories.md, repository-question-is-a-where | The rule asks every write for a where, and no line says an insert and an update take one or a list. The strict part holds, since each model carries its id, so no write matches every row. | rule: repository-question-is-a-where: 'a read or a write takes a where typed from the model, one of its record keys required'. The strict Tier part is 'a record key … required, so no where matches every row'. | shown: u1 chat.repository.ts:62-63, run.repository.ts:56-57; the file has 112 of 120 lines | fix: Two items in the Requirement: 'an insert takes the record's draft and an update the record's next model, with the model as read where a guard or the changed fields need it; the update's filter is built from that model's own key' and 'an insert and an update take one record or a list of them, and answer in kind'. In the where item, 'a read or a write' becomes 'a read or a delete'.
- rules | F8 | U1, U3: `from` or the model, from which the repository takes the filter; U1: the type name `ChatGuard`; all options: inserts taking `ChatDraft`, `QueuedRunDraft`, `MessageDraft`; .claude/rules/principles/arguments.md | A whole record now stands where the rule wants a literal filter (a strict clause), and the insert's type is `<Model>Draft`, not `<Model>Fields` (form). The Purpose is not at stake, since the body picks only the id, the user and the status. `ChatGuard` follows no name of the list, and the owner's decision does not ask for it. | rule: argument-shapes-derive-from-the-model: 'A caller writes the filter as a literal of the fields it filters by, never as a whole record passed in' (strict); 'The fields a repository's insert takes are `<Model>Fields`', '`<Model><Method>Where` where a method needs another' (form) | shown: u1 chat.repository.ts:19, 104-110; run.repository.ts:99 | fix: Applicability, one item: 'A repository's insert and update take models, not filters: the draft (`OrderDraft`), and the record's next model beside the record as read (`OrderUpdate`), from which the repository picks the key and the guard.' Drop the two sentence parts that name `<Model>Fields` and `<Model>Set` for a repository. In the code, rename `ChatGuard` to `ChatUpdateWhere`.
- rules | F9 | U1: chat.repository.ts:110 `const guard = { ...where, id: from.id, userId: from.userId }`; U1, U2, U3: the chat's update answers `run` from the model it was handed; .claude/rules/data/models.md and repositories.md | (a) The repository copies the caller's where into another object before the crossing. The rule reads two ways here, because its exception names a caller and a service, not a repository. (b) The update answers a whole Chat although the write does not hold `run`; the rule then wants only `updatedAt`. | rule: (a) storage-crossed-in-one-place (strict): 'Nothing between the caller's where and the storage's filter copies, picks or tests the where's fields'. (b) write-names-its-rows (form): returns 'the record as stored where the write holds all of the model …, else the fields the write generated (`{ updatedAt }`)' | shown: u1 chat.repository.ts:110, 119-123; no rule run possible | fix: (a) In that rule's last Applicability item: 'by a caller for a service, by a service for its storage or by a repository from the model its write was handed'. models.md has 120 of 120 lines, so this must reuse the item's lines. (b) 'an update handed the model returns it with the columns as stored, a field only a read fills kept from the model it was handed'.
- rules | F10 | U1, U2, U3: every list signature; answer-type-rule-v3.diff, answer-type-follows-the-argument, steps 4 and 5 | The draw says the list form is today called by tests alone. The drafted rule allows an overload only where a caller outside tests passes each shape, and its step 5 uses a repository's insert as the example of a list alone. The two would contradict the owner's decision on the day they land. | rule: answer-type-follows-the-argument (drafted, form), step 4: 'each passed by a caller outside tests that knows which it holds'; step 5: '(a repository's one insert takes the list)' | shown: the draw's own line 'The list form, today called by tests alone'; the drafted text | fix: End of the Applicability: 'A repository's insert and update take one record or a list whoever calls them: step 4, which then stands.' Cut the parenthesis from step 5. Both are already worded in generics/rule-revision.md, if_the_owner_answers_always.
- rules | F11 | U1, U2, U3: the ternaries `'userId' in drafts ? …`, `'to' in moves ? …`, `args.length === 1`; .claude/rules/principles/choices.md | These bodies branch on which shape an argument has. The line that allows it exists only in the draft, so on today's rules it is a choice with no line that clears it. U1's chat uses an `if` with an early return where both sides work, which even the draft does not name. | rule: choice-over-a-closed-set-is-total (strict), as answer-type-rule-v3.diff amends it: 'a ternary … on which shape of its overloads an argument has, is the language's form of that choice' | shown: u1 chat.repository.ts:96, 133; run.repository.ts:86, 121; the diff's choices.md hunk | fix: Say in the plan that the rule draft lands before or with this change. Write the chat's branch as the ternary F1 gives. The same holds for the drafted effect-function-form words that allow `insertMany = Effect.fn('ChatRepository.insert')`.
- rules | F12 | U2: application/core/chat/domain/chat/chat-factory.ts and infra/data/chat.repository.ts:23-27 | The repository decides that `Titled` writes only an untitled chat (strict, named by the draw). Two form breaks are unsaid: ChatFactory's three functions only copy a chat with one field set, which decides no rule and belongs to the caller; and `ChatMove` calls a change of a title or context a move, a word the rules keep for a change of status. | rule: business-rule-is-pure: 'never in the repository' (strict); its Applicability: a value 'copied … is no rule and is made by its caller' (form). one-concept-one-form: a new name is 'not a word already used for another concept' (form); status-move-is-a-typed-function: 'a move is one allowed change from one status to the next' | shown: u2-moves.patch, chat-factory.ts and `encodeMove` | fix: If U2 is taken, keep `runs.update(move)` and give the chat U1's `{ from, to, where }`, so the use case states `{ title: Option.none() }`, ChatFactory is not added, and `RunMove` alone keeps the word.
- rules | F13 | U1: application/core/chat/infra/data/{chat,run}.repository.ts, `updateOne`; .claude/rules/effect/functions.md | A list update of N records opens N spans named `ChatRepository.update`, and an empty list opens none, for insert as well. The caller invoked one operation. | rule: effect-function-form, Purpose: 'A trace shows once each operation a caller invokes'; drafted overloads-are-call-signatures: the body 'hands each shape to one wrapped function'. Tier: form for the first | claimed: by reading `Effect.forEach(args[0], (one) => updateOne(one))` with `updateOne = Effect.fn('ChatRepository.update')`; no trace was taken. L4's price draft does the same. | fix: Either accept it in words in the drafted item ('… hands each shape, or each record of a list, to one wrapped function'), or wrap the list: `updateMany = Effect.fn('ChatRepository.update')` over the untraced per-record step, with one record passed as `[update]`, as the inserts do.
- rules | F14 | U1, U2, U3: __e2e__/infra/data/run.repository.e2e.ts, the base case "stores a failed Run's fields as the failed Run getOne reads" | The case is deleted with the insert of a failed Run, and the draw does not say where its claim now lives. By reading, the arrows table keeps it: 'queued → failed' and 'started → failed' compare the stored Run whole with the factory's. | rule: removed-case-leaves-its-claim-proven (strict): 'the change's message names it' | shown: diff of the base's file against U1's; that the other case turns red on a lost `failure` is by reading | fix: One sentence in the change's message: 'The case that inserted a failed Run goes with that insert; "queued → failed" and "started → failed" of the update prove its failure text is stored and read back.'
- rules | missed | The one-argument form `update({ from, to })`, which the draw's own list already uses for its items, was not offered. It ends both strict breaks of U1 (F1, F2) and removes the rest-tuple from both repositories and both doubles.
- rules | missed | U1's `MovedRun` is `Exclude<Run, QueuedRun>`. After the owner's part 361 it can read as `StartedRun | FinishedRun`, with `FinishedRun` exported from the model. Not a rule break; the type is only declared once in run.repository.ts.
- rules | missed | The order of landing is unsaid: the drafted rule on signatures, with its hunks in choices.md and effect/functions.md, must land before or with this change, and models.md and effect/functions.md are at their 120-line limit.
- rules | missed | ChatDraft is made by the controller and by no factory, so it sits in the model's file only by the words of F8; argument-shapes-derive-from-the-model otherwise asks for the file of the unit that takes it (form).
- refute | F1 | application/core/chat/infra/data/chat.repository.ts (U1 patch), `update: (to: Chat, from: Chat, where?: ChatGuard)` | Two positional chats swap unseen, and a swap erases a stored title. The draw names the swap as a cost but not the strict rule it breaks. | rule: parameters-readable-at-the-call, strict (.claude/rules/principles/functions.md:27-48): no two positional parameters of one type that can swap unseen; its exception is 'the record as read, then the record it becomes', the reverse of U1 | Postgres probe I4 on U1: chats.update(c, kept) WROTE, title null; the swap compiles at all three chat call sites | fix: Take one named record, `update({ from, to, where? })`, and a list of the same records. `where` is then a field, not a third parameter.
- refute | F2 | application/core/chat/infra/data/chat.repository.ts and run.repository.ts (U1 patch), the key taken from `from` | A pair of two different records writes one record's values into the other. `to` = chat B, `from` = chat A gives A the title and context of B. `to` = started Run B, `from` = queued Run A starts A. Nothing refuses either. The base could not do this for a chat, as its set carried only named fields. | rule: bug | extra probe E1 on U1: WROTE; A title=BofB context=cut; E2: A started, B queued, answered Run A | fix: Take the row's key from `to` (`id: to.id, userId: to.userId`; for a Run `id: to.id, status: from.status`). Run in my form: B's values went to B and A stayed untouched. The Run case 'writes neither the id nor a column only the insert sets' pins the present behaviour and loses its foreign id.
- refute | F3 | application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:118-124 (U1 patch) | A list insert that answers message A with the id of message B passes the compiler and every test, because both id lists are sorted before they are compared. | rule: wrong-answer-is-refused, strict in the draft answer-type-rule-v3.diff: a wrong body is refused by the compiler or by a test of the value for each shape | mutation of insertMany's answer (ids reversed): compiler accepts, unit red 0, integration red 0 | fix: Compare id, author and text of each stored row with the answer at the same place, with no sort.
- refute | F4 | application/core/chat/controllers/user-chat-controller.ts (U1 patch), the rename | The user renames to the title the chat was read with while another rename lands in between: the call succeeds, but the other title stays. The answer's text says 'Every guard kept', and only the options section admits this. | rule: intent: the owner is asked to choose on what each form loses | rivals probe C6, rival after the read: base row title=Kept, U1 row title=Other, second write WROTE | fix: Say it in question 1. It comes from writing only the fields that differ, so my record form has it too. It needs two renames within one request's read and write.
- refute | F5 | docs/knowledge/database.md:279-282 and 300-306; docs/knowledge/glossary.md:453 | The docs still describe `RunRepository.update(set, where)` and a chat's `updatedAt` answer. The draw's patch leaves them and the report does not say so. | rule: one-change-per-commit, strict (.claude/rules/workflow/commit-scope.md): one unit of change 'its tests and docs with it' | git grep in docs/knowledge; git apply --stat of the U1 patch lists no doc file | fix: Add the three passages to the fold. The example in .claude/rules/principles/steps.md:24 (`orders.update(OrderFactory.ship(order), where)`) also shows the old form and changes only on the owner's word.
- refute | F6 | the draw's `bends` for U2 | U2 brings back ChatFactory.title and ChatFactory.cut, which the owner removed: a simple value is written at the call. The draw counts the new factory as size only. | rule: lab.md Knowledge, [D] 2026-12-23 (parts 162, 163): 'for simple stuff just inline such things' | read in lab.md; U2 patch adds a chat factory | fix: Name it as an earlier word U2 takes back.
- refute | F7 | the draw's `bends` for all three options | Two earlier words are not named. (1) 'pass "rules" from top': the caller passes the guard a write runs under; in U1 the repository builds the status guard itself, and in U2 the title guard too. (2) The entry of part 324 says a list is written 'by one statement'; the list update is one statement a record. | rule: lab.md Knowledge, [D] 2026-12-23 (parts 97, 99, 100) and [D] 2026-12-24 (part 324). 'By one statement' is the main session's wording, and part 332 left the list update's form open | read in lab.md | fix: Say both to the owner in one line each beside the pick.
- refute | F8 | the draw's `list_update_sql` table, row 'Same chat twice in a list' | 'One applied, the first' is not a fact to rely on: my run applied the second. | rule: claim-only-what-was-seen, strict (.claude/rules/always/always.md) | psql on Postgres 18: the id given twice came back with the second value, 'again' | fix: Write 'one of the two is applied, which one is not defined'.
- refute | missed | A simpler form of the same guard, which the brief itself hinted at ('a list of such pairs'): one named record for one and for many. I built it over U1. Signatures: `chats.update(update: ChatUpdate): Effect<Chat>`, `chats.update(updates: ReadonlyArray<ChatUpdate>): Effect<ReadonlyArray<Chat>>`, `runs.update<U extends RunUpdate>(update: U): Effect<RunOf<U['to']>>`, and the list of U. The two bodies lose their argument tuples, and `RunStart`'s outcome is handed over as it is: `Started: (move) => runs.update(move)`.
- refute | missed | Results of that form: type check 0, lint and format clean, 560 unit and 36 integration cases passed, rivals probe differs from base only in C6 as U1 does, all my extra probes as U1 but for the mixed pair, which now writes the right record. Source 11 files +261 -159, tests 11 files +498 -265. Named fields make a swap visible, but the compiler still accepts one for chats.
- refute | missed | Patch, which applies on HEAD 6651756a48 plus domain-acts-shape-v4.diff: models-u4-one-record.diff. It changes one case: the Run case with a foreign id in `to` no longer sets that id.
- refute | missed | One integration case was removed: 'stores a failed Run's fields as the failed Run getOne reads'. That is right, as an insert takes the queued draft alone. The moves' cases still read a failed Run back through getOne, but no case now checks the raw `failure` column.
- refute | missed | No caller in the code is left on the old form: the type check passes and a search of application, apps, kernel, runtime and scripts found chat and Run writes only in the files the patch changes. The docs are left (F5).
- refute | missed | The test doubles still record what each update is handed (`from`, `to`, `where`), so the use-case tests keep checking the guard. Every dropped guard in the repository is caught by integration cases alone, never by a unit case.
- refute | missed | `RunOf` is declared twice in U1, in run.repository.ts and in the test fake.
- refute | missed | The question put to the owner does not say that a list update outside a transaction leaves the earlier records written, though the answer above it does.

## Claims of the draw that held

- rules | U1 bends variation-is-a-value (form): the list update takes other values on each record in one call
- rules | U1 bends write-opens-no-transaction (strict): a list update is one statement a record
- rules | U1 keeps a Run's guard: concurrent-rule-is-a-guard-in-the-write (strict)
- rules | U1 writes a chat's changed columns alone: update-writes-only-what-it-changes (strict)
- rules | U1's title guard sits in the use case, so the repository holds no rule
- rules | In U1 the compiler refuses swapped Runs
- rules | U1's overloads meet the drafted wrong-answer-is-refused (strict)
- rules | U1 type-checks, lints and passes its unit cases
- rules | The patches were not checked on the newer commit
- rules | U2 bends business-rule-is-pure (strict)
- rules | U3 bends concurrent-rule-is-a-guard-in-the-write (strict)
- rules | The price repository may keep update(price) as L4 drafted it
- rules | The message insert is generic and overloaded at once with no cast in its body
- refute | U1, U2 and U3 build: type check, lint, format, unit and integration cases pass
- refute | U1's size: 11 source files +261 -161, tests 11 files +515 -267; the insert overloads alone are 5 source files +114 -69
- refute | The third argument { title: Option.none() } makes the user's rename win over the automatic title in every order
- refute | U3 (the model alone) loses or refuses the user's writes
- refute | U2's rival results are identical to the base
- refute | The compiler refuses a wrong Run variant and swapped Runs
- refute | Swapped chats, and a title job that forgets `where`, turn a unit test red
- refute | A list update is one statement a record; the third of five failing is taken back only inside a transaction
- refute | A signature that is generic and overloaded at once compiles, and a user's draft answers a user's message, alone or in a list
- refute | Your factories stay as they are and only make the next model (U1)

## The questions the workflow puts to the owner

**How should an update of a model keep its guard? You asked for update(model), but in my runs the model alone lost a chat's title or context, or refused the user's rename, when another write came between the read and the write.**

- U1: update(to, from), the new model and the one it was made from. Every guard kept, factories unchanged, 11 source files
- U2: update(RunFactory.start(queued)), the factory returns the move. Every guard kept, 13 source files, a new ChatFactory, two strict rules bent
- U3: update(model) alone. The shortest call, but it loses or refuses the user's writes as described

The draw's pick: U1: update(to, from)

**The price repository's update takes the price alone and guards it by updatedAt. Should it move to the same (to, from) form as the chat's?**

- Leave it as drafted in L4: update(price)
- Move it to update(to, from), so every repository's update reads the same

The draw's pick: Leave it as drafted in L4: a price update writes all four prices at once, so it has no separate fields for a rival to lose

## Unverified, as each agent says

- draw | The base is commit 9504dd6089 plus domain-acts-shape-v4.diff. The branch has since moved (6651756a48 when I finished). All patches pass `git apply --check` on my base copy; I did not check them on the newer commit.
- draw | I did not run make check, the system tests, or anything against the AWS emulator, as the limits forbid.
- draw | The rival writes ran against the repositories and the domain functions, not through the api or the workers.
- draw | U2's and U3's rival runs came before the last edits to their integration files; their source did not change after. U1's were run again on its final source.
- draw | I considered a fourth way, a Run that carries the status it was read in as a hidden field, and did not build it. It would allow runs.update(started) for Runs, but a chat would still not say whether a title is the user's or automatic.
- draw | 20 messages inserted in one list read back in the order given, in two runs, though they shared 2 distinct createdAt values. I did not check what guarantees that order within one millisecond.
- draw | The time for 100 records is from a local container; a database over a network would widen the gap between the two list forms.
- rules | I ran no integration case and started no Postgres. Every statement about rows rests on the draw's logs in models-runs (the files named draw-*), which I read.
- rules | The one-argument form was only type-checked and linted in its source files. The tests and doubles were not rewritten (they fail to compile, as expected), and nothing was run on it.
- rules | Unit cases were rerun for U1 in application/core/chat only. U2 and U3 were read and checked with `git apply --check`, not rebuilt.
- rules | The proposed rule words were not applied, counted against the 120-line limit or run through `make doc-lint`.
- rules | That the price's refresh is its only writer is taken from repository-forms.md.
- rules | Rules read whole with no finding of their own: business-rules.md for U1, records.md, failures.md, flows.md, steps.md, deliveries.md, modules.md, module-edges.md, module-flows.md, services.md, imports.md, names.md, comments.md, simplicity.md (one-source-per-fact is broken by U3 alone), tables.md, deploy.md, deployed-names.md, effect/errors.md, effect/layers.md, effect/modules.md, tests/backend.md, tests/cases.md, tests/doubles.md, tests/effect.md, tests/verdicts.md, application/CLAUDE.md, packages/CLAUDE.md, chat/CLAUDE.md. Inconclusive: tests/levels.md and tests/source.md beyond F3 and F14, and one-change-per-commit and the commit rules, as there is no commit yet.
- rules | Not judged: kernel/CLAUDE.md was not opened, though U3 edits kernel/data/data-where.ts; U2's and U3's test files were not read whole; U1's ask-message, reply-to-message and retry-message test files were read only where they assert an update.
- refute | The timing of 100 records, the order of 20 messages inserted at once, and everything on prices, usage and users: I ran nothing there.
- refute | U3 without updatedAt (statuses alone, chat by id): not run.
- refute | The mixed-pair probe used two chats of one user. By reading, the U1 key comes from `from`, so another user's values in `to` would be written too; I did not run that.
- refute | For U2 and U3 I ran the draw's rival cases, not my extra probes, and I did not repeat their wrong bodies.
- refute | For my own form I did not repeat the wrong-body runs. After its last edit, removing one unused import from an integration file, I reran the type check, lint and format, not the cases.
- refute | The rivals ran against the repositories and the domain functions, not through the api or the workers. I did not run make check or any system test.
- refute | My Postgres container is removed and my copies are deleted; harness, run outputs and the patch stay in the session scratchpad, writesModels-refute. I wrote nothing in the tree. Its HEAD moved to 9878ad6ca1 while I worked, with no change under application, packages or kernel.
- refute | Not judged: the U2 and U3 patches line by line; I read U1's source and integration files whole and its use-case tests in part.
