### Shape

Drawn over `d804544df4` as eleven commits, `L14.5` to `L14.15`. Marks: `run` (a command showed it),
`read` (read in the code or the record), `unverified`.

Already there: every form this step goes back to but one stands in git: the trunk's
(`4e31a77c48`) for the refresh's order, `QueuePoll.poll`, the settings writer's cleanup, `Where` and
`EntityOrder`; the lab's own form before the round that added the handling for the ask and the
retry (blob `278f4330da`, `L11.4`), the message's read (`3ccdac0731^`) and the worktree's list
(`L7.8`). First of its kind: none. Tables, columns, model fields, events, routes: none changes.

#### Decisions

**Rules this step departs from, each on the owner's explicit instruction
(`two-rules-pull-apart`, step 1); the commit names the rule and the cost**

1. `concurrent-rule-is-a-guard-in-the-write` (strict), the price refresh, `L14.5` (parts 445, 430,
   432). It also reverses his ok of parts 287 (answer 3), 333 and 350. Cost: of two refreshes at
   once the later write wins and says nothing. Both read one page, so the loss is a page that
   changed between their two reads, put right by the next `make llm-prices`. Two refreshes that
   both create one model's price still end in one stored and one dead, by
   `llm_prices_model_index` (read).
2. `removed-case-leaves-its-claim-proven` (strict): these claims stay in the code or its docs with
   no case.
   - A list of git's that lacks a tree's path or commit dies (A6, `L14.6`). What goes: the two rows
     of `remove-worktree.command.test.ts` and the two of `worktree-state.test.ts`. What stays: both
     `orDie`s in the source, untouched, and the row "one line" of the git dirs, the trunk's claim.
   - A list handed to `ChatRepository.update` or `RunRepository.update` holds its `where` for each
     record, and dies at the first that misses. With the `where` dropped from the list's path, all
     36 Postgres cases of the chat stay green (run). No production call passes a list there (read).
   - `ensureNameFree` when the link itself is made (A7): the call is the trunk's and stays.
3. `effect-write-to-its-follow-up-uninterruptible` is **not** broken by `L14.8`. Its sentence on a
   step before the first write says "may be `Effect.interruptible`", a permission, not an ask. The
   removal leaves that sentence and a clause of its Purpose with no user. Cost of the removal: an
   abort while the ask or the retry reads its chat or checks its limits no longer stops it; it is
   stored, sent, answered and billed once. A hung read of the limits can no longer be ended by the
   Lambda deadline's interrupt; the chat's read just before it already could not (read).

**Rule text left with no user: the diffs I propose, not built, each on your word**

```diff
 # .claude/rules/data/repositories.md, update-takes-the-record-just-read
-- **Applicability:** a record a move of its status made is written under the status it left. A copy
-  written under its own update time as read, where every writer renews that time, may be older than
-  a call to the outside: a change since has moved the time, so the write stops
-  (`orders.update(order, { updatedAt: [order.updatedAt] })`).
+- **Applicability:** a record a move of its status made is written under the status it left.
```

```diff
 # .claude/rules/effect/errors.md, effect-write-to-its-follow-up-uninterruptible
-  needs none. A start's own read and write sit inside the region of the flow that calls them. A
-  step before the flow's first write, inside its uninterruptible `Effect.fn`, may be
-  `Effect.interruptible` on its own: an interrupt that arrived earlier in the flow then ends it
-  there, before any write.
+  needs none. A start's own read and write sit inside the region of the flow that calls them.
 - **Purpose:** an interrupt (a shutdown, a timeout, a caller's abort) waits for the region to
-  end, so it never lands between a write and its follow-up; only the long call and a step before
-  the first write stay cancellable.
+  end, so it never lands between a write and its follow-up; only the long call stays cancellable.
```

After `L14.5` the first diff's example cannot be followed as written: `Where.encode` no longer
turns a `DateTime` inside a list into a `Date` (read).

**Taken by the owner with its cost (part 451): a blocked chat, `L14.7` with `L14.9`**

A worker takes the newest Run of the message, by time. Where a retry's queued Run is dated before
another Run of that message that has already ended, the worker fails `RunNotFoundError`, the
handler logs `reply skipped` at Info and acknowledges, the Run stays queued and each later ask of
the chat dies on `runs_chat_id_active_index`, until the chat is deleted or the row repaired by
hand. Nothing stored is lost and the stuck Run bills nothing. Run on Postgres with the real use
cases, three ends worth knowing:

- Two overlapping retries of one message, the rival **failed**: blocked.
- The same with the rival **completed** inside the first's check of the limits: blocked too. Before
  this step that state ended in a second reply and a second bill.
- Two overlapping **asks**: not blocked. Each Run is its own message's only one, so it is answered.

It is worse than the trunk in that one state: the trunk's worker read its Run by status (read).
`L14.7` alone was mild while `L11.9` stood; the two together give the block, and the gap for the
second way is now the whole check of the limits, at most three reads.

**A case that may be of a kind never deferred (a loss of stored data)**

- [D:ai] **A4, a dead entry whose name a link takes (`L14.6`).** State: an agent's folder was
  deleted by hand, git still lists it, and a link of the same name points at a living tree.
  Commands run in a scratch repository, real git, a `make reset` that only prints:
  - The living tree is removed as asked, and the report names the **dead** entry's branch:
    `git branch -D dead-branch deletes it`. That command is refused (exit 1) while the entry
    stands. After a `git worktree prune` by hand it succeeds, and the dead branch's unmerged commit
    is gone.
  - A **locked** living tree is no longer refused before its reset: the reset runs, then git
    refuses with exit 128. Its stage's data is gone; the tree and its files stay. Today's code
    refuses it first (exit 1).
  - Against keeping it: the handling has a hole of its own. A lock put on by a relative path lands
    on the dead entry, which the handling drops, so today the locked tree is reset and removed with
    exit 0 (read, the second reader's run).

  My reading: the second end is a real loss of a local stage's data, in a state that needs three
  hand steps to exist. It is not deferred here but dropped on the owner's word, which the lab
  allows; it must be told to him as it is, since the audit named only the branch. My pick: drop it,
  as he said. To keep it, strike the hunk of `list` in `worktree.service.ts` and three cases from
  `L14.6`: 22 lines of source, 77 of tests by the audit's count.

**Assumed**

- `[N:ai] Assumed:` **which form of "newest first" stays** once nothing spreads it. (a) The
  callback `buildNewestFirst` as it stands: no file more; it keeps two imports of Drizzle and a
  form unlike `inCreationOrder` beside it, with no reason left. (b) The object `newestFirst`, the
  trunk's file line for line: eight files, +9 −14, one line in most. Pick: (b), as `L14.10` alone,
  so striking that commit gives (a). One form stays either way (part 437).
- `[N:ai] Assumed:` **A9's proofs stay though A4 goes.** The row `c-name` of the nested table and
  the row "a tree gone from the disk whose name the tree now takes" of
  `create-worktree.command.test.ts` pass without A4's code and hold A9, a keep. Pick: they stay.
- `[N:ai] Assumed:` **`-z` stays, its docs too (A11).** It is how the list is read, not a case;
  only the sentence on a submodule goes.
- `[N:ai] Assumed:` **the refresh's case of a refused write stays** (`dies and stores no new price
  when Postgres refuses a changed one`). The second reader called it a small candidate, but
  `backend-behaviour-proven-on-the-backend` asks for a transaction's case, and it alone turns red
  with the transaction removed (run).
- `[N:ai] Assumed:` **one case more goes under part 451**: `refuses a value a variant is built with`
  in `schema-field.test.ts`, a call the types refuse; the second reader named it beside P6.
- `[N:ai] Assumed:` **the clause on nested trees in the not-found sentence stays**
  (`worktree.model.ts:51`): it warns of git silently deleting a nested tree, the owner's work.
- `[N:ai] Assumed:` **the Run list's case now writes a second failure over the older Run**, so it
  shows that both are written. Before, one record of its list was unchanged.
- `[N:ai] Assumed:` **one step over several modules** (rail 5 says one): it removes only, and the
  owner opened it as one.

`behaviour-only-as-asked`: the step adds no behaviour. No `[Q:ai]`.

#### Examples

Prices (`L14.5`)
- Given a stored price for Haiku and a page that cannot be read, When the prices are refreshed, Then
  it dies having read no stored price and written none. Seam: `RefreshLlmPriceUseCase.refresh`,
  unit (run).
- Given two refreshes at once over one page, When both write Haiku's changed price, Then both
  succeed and the later write stands; today the second dies. Read; no case.
- Given a price no row holds, When it is updated, Then the update dies and writes nothing. Seam:
  `LlmPriceRepository.update`, Postgres (run).

A worktree's removal (`L14.6`)
- Given a tree that gains an untracked file while the prompt waits, When its removal is confirmed,
  Then its stage is reset, and the check after the reset keeps the tree, exit 1. Seam:
  `remove-worktree.command.test.ts`, `keeps a tree given a file git does not track during its
  reset`; also run on real git with the file made by the reset.
- Given a tree whose folder becomes a link to another tree while the prompt waits, When its removal
  is confirmed, Then the other tree's stage is reset, and git refuses the path. Read; no case.

The ask and the retry (`L14.7`, `L14.8`, `L14.9`)
- Given a chat whose newest Run is active and a user past their spend, When the user asks, Then the
  refusal is `RunActiveError`, not the limit's. Seam: `AskMessageUseCase.ask`, unit (run).
- Given a failed message whose retry waits in the limits' check, When a second retry is stored and
  fails, and the first is then stored, Then the first is answered `queued`, the worker ends in
  `RunNotFoundError`, and the next ask dies on the index. Seam: none by the owner's word; run by
  the probe.
- Given an ask whose client goes away while the limits are checked, When the check passes, Then the
  message is stored, sent and answered. Seam: `interrupted while its Run is stored still sends its
  event` holds the region; the point itself has no case.

The poll and the settings writer (`L14.11`, `L14.12`)
- Given a batch of three with the first reported failed, When SQS takes both calls, Then the first
  is hidden and the other two are deleted, by their receipts. Seam: `QueuePoll.poll`, unit (run).
- Given the same batch and a refused hide, Then nothing is deleted, one Warn `The queue delivers the
  batch again`, and the three come back within 30 s. Read here, run by the audit.
- Given a settings write interrupted while the file is written, Then an empty `.env.<x>.tmp` may
  stay, ignored by git; the settings file is whole. Read here, run by the audit.

The staged races (`L14.13` to `L14.15`)
- Given a chat its user renames between the title job's read and its write, When the job writes,
  Then it dies and the user's title stays, as today. Seam: `ChatRepository.update`, `where the chat
  is untitled dies on a titled one`, Postgres (run).

#### Rows

| Commit | Unit | Change | Neighbour |
|---|---|---|---|
| 5 | `RefreshLlmPriceUseCase.refresh` (`usage/use-cases/refresh-llm-price.use-case.ts:36`) | page first; stored prices, `insert(creations)` and `update(list)` in one transaction | trunk `services/facade/llm-price-refresher.service.ts` |
| 5 | `LlmPriceRepository.update` | loses `where?`; `LlmPriceUpdateWhere` goes | its own `insert`, same file |
| 5 | `Where.encode` (`kernel/data/data-where.ts`) | a list is copied, its items not encoded | trunk, same file |
| 6 | `WorktreeService.list` | one `realPath` a tree, `NotFound` caught; no sort, no dedupe | itself at `L7.8` |
| 6 | `WorktreeService.remove` | one check, after the reset; `getRemovableAt`, `GNUMAKEFLAGS`, `force` go | itself at `L7.12` |
| 7 | `AskMessageUseCase.ask`, `RetryMessageUseCase.retry` | the record made once, before the limits' check | both at `L11.4` |
| 8 | the same two | the limits' check no longer interruptible on its own | trunk `chat-messager.service.ts`, `Effect.uninterruptible` whole |
| 9 | `MessageRepository`, `withRuns` | a user message's Runs newest first; `buildActiveThenNewestFirst` goes | `withNewestRun`, `chat.repository.ts:31` |
| 10 | `EntityOrder.newestFirst` | the object again | trunk, same file; `inCreationOrder` beside it |
| 11 | `QueuePoll.poll`, `handleBatch` | a failed hide ends the batch as a failed delete does | trunk, file equal to it |
| 12 | `ConfigWriter.write` | the write interruptible; the cleanup's failure ignored | trunk, same line |
| 13 | `SchemaModel.generateMinted`, `SchemaField.Never` | no check for an insert-only field; no text of its own | `packages/schema` beside them |
| 14 | docs and cases of chat, `ChatInitializedHandler` | text and cases of races go; no code | — |
| 15 | `register-user.use-case.e2e.ts` | the case of two at once goes | the case above it, lines 29-41 |

Signatures that change:

```ts
// LlmPriceRepository
readonly update: {
  (price: LlmPrice): Effect.Effect<LlmPrice>
  (prices: ReadonlyArray<LlmPrice>): Effect.Effect<ReadonlyArray<LlmPrice>>
}
// EntityOrder: buildNewestFirst(row) → the object
static readonly newestFirst = { createdAt: 'desc', id: 'desc' } as const
```

The use case's body after `L14.7` and `L14.8`:

```ts
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const minted = yield* SchemaModel.generateMinted(QueuedRun)
const queued = yield* Effect.fromResult(RunRetry.createQueuedRun(chat, minted))
yield* limiter.ensureWithinLimits(where.userId)
yield* runs.insert(queued)
```

#### Cases removed or replaced, and what holds each claim

"Red" is the case seen to fail with that line of the code broken. "Dropped" is a behaviour the step
itself drops.

| Commit | Case | Its claim | Held by |
|---|---|---|---|
| 5 | refresh e2e: `updates every price that differs, each last changed at its own time` | each price under its own time | dropped; that each is written: unit `creates the price of a model with none, updates one that differs, and returns both` |
| 5 | refresh e2e: `… rival updates one while the page is read`; `… at the time another was read`; `of two at once …`, two rows | a lost race stores nothing | dropped; one price a model: `llm_prices_model_index`'s case in the price table's e2e |
| 5 | price repository e2e: three cases of a `where` | the guard | dropped; a missed row dies: `of a price no row holds dies and writes nothing`, back from the trunk (red) |
| 5 | unit `writes nothing when the page cannot be read` → `reads no stored price and writes none …` | nothing written; now the order too | itself (red with the old order) |
| 5 | `data-where.test.ts`, a list of times | a time in a list | dropped |
| 6 | `refuses a tree given work while its prompt waited` | the check before the reset | dropped; after it: `keeps a tree given a file …`, `… a worktree added inside it during its reset` (red) |
| 6 | `refuses a locked tree whose link has the name of a tree gone …`, `names the branch of the tree, not of one gone …`, `offers a folder once …` | A4 | dropped; a locked tree in any other state keeps its own case |
| 6 | two rows `refuses a tree whose folder a link to another takes …`; `removes the tree confirmed where the link given is moved …` | A3, A8 | dropped |
| 6 | `stops where the folder that holds the links cannot be read`; `reports the removal where the link … goes during its reset` | A5 | dropped |
| 6 | two rows `dies where git leaves out …`; two of `worktree-state.test.ts` | the `die` | **none** (Decisions 2) |
| 6 | create: `refuses a file that takes the name while git renames the branch` | A7 | **none** at that moment; a taken name before it keeps its case |
| 7 | ask and retry: `whose limits take a second to check stores … as created after them` | the date after the limits | dropped; 409 before 429: `refused by its chat's Run in work …` and `when the chat's newest Run is completed …` (both red with the limits first) |
| 8 | ask and retry: `interrupted while its chat is read …`, `interrupted while a limit is checked …` | an abort stores nothing | dropped; the region: four cases `interrupted while …` (red with it gone) |
| 9 | message e2e: three rows `reads a user's message with its active Run, not with a failed one dated later` | active first | dropped; newest first: `reads a user's message with the newest Run that answers it …`, `narrowed to a user's …` (both red with the oldest first) |
| 11 | `deletes the acknowledged messages when the hide of the failed ones fails` | the delete past a failed hide; which messages are deleted | the first dropped; the second: `names a batch call's entries …`, which now compares the receipts (red) |
| 11 | `ends with the defect of a hide that dies, deleting nothing` | P1's own line | dropped |
| 12 | `removes its temporary file once the write an interrupt met has ended`; `warns of a temporary file …`; `warns of nothing …` | P3, P4 | dropped; the cleanup: `makes its file at mode 0600, leaving none when interrupted before the rename` (red) |
| 13 | row `no variable is set` | an empty environment | row `the toggle is unset` |
| 13 | the field `source`; the message's text; `refuses a value a variant is built with` | P5, P6 | dropped; a filled column is refused: `refuses a row that fills it, naming the column` (red) |
| 14 | reply: `whose chat is deleted after the reply and before its summary …` | a missing chat dies | `whose chat the database finds none of dies …` (red). That the summary is billed for a chat already gone: **none** |
| 14 | ask: `a refused send whose Run a worker finished meanwhile …` | the status on the failing write | `fails the Run as stored on SQS's refusal …`, `interrupted while SQS refuses its event …` (both red); the retry's copy, the trunk's, stays |
| 14 | title: `renamed by its user between …` | the `where` of the title's write | `titles the user's untitled chat …` (red); Postgres: `where the chat is untitled dies on a titled one` (red) |
| 14 | run e2e: two cases `with no where …` | a write with no status | the checks: `run.table.e2e.ts`; a call with no `where`: the list's case |
| 14 | chat e2e: `of a list holds its where for each chat …`; the same half of the run's | the half-written list | the list's plain cases (red with one record left out); its `where`: **none** (Decisions 2) |
| 14 | chat e2e: `writes the chat whole, over a title a rival wrote …` → `writes the title and the context …` | both columns written, the Run answered | itself (red with either column left out) |
| 15 | `of two at once with one credential …` | the refusal, the user taken back | `of a credential another user holds dies and stores no user` (red with no transaction) |

By level: 619 → 589 unit cases (run); 138 → 124 integration cases on Postgres (run). No system case
changes.

#### Sentences made false

In `docs/knowledge/`, each edited in its commit:
- `ai.md`, item 4: the order of the reads; "as does another refresh that stored a price this run
  writes meanwhile".
- `database.md`: a `DateTime` "in a list or a range too"; "the time a price last changed at"; the
  bullet "Update of the prices a refresh read", whole; "the active one, else the newest"; "ordered
  the active one first, then the newest"; "a call without it writes over a rival's move …"; the
  races of "Update of a chat, whole", one sentence kept as the reason for the read before the write.
- `glossary.md`: Active Run, Pickup, Chat state.
- `tooling.md`: "A tree with an initialised submodule …"; "checked again once the prompt is
  answered".
- `roadmap.md`: the item on `bulkUpdate`, the daily run, three `path:line` anchors that move, and
  the item of "From `chat-domain-unions`", rewritten to the blocked chat with its two ways there and
  five ways out.

In comments, each edited in its commit: `refresh-llm-price.use-case.ts`, `llm-price.repository.ts`,
`data-where.ts`, `data-entity-order.ts`, `relations.ts`, `worktree.service.ts` (four), the ask's and
the retry's use cases, `chat.model.ts`, `message.model.ts`, `run-pickup.ts`,
`reply-to-message.use-case.ts`, `queue-poll.ts`, `config-writer.ts`, `schema-model.ts`,
`schema-field.ts`, `title-chat.use-case.ts`, `user-chat-controller.ts`, `chat.repository.ts`,
`run.repository.ts`, `chat-initialized.handler.ts`.

In the Intent, for the main session to replace:
- "A message is one of two variants, by author, each with its Run: a user message its active Run, or
  its newest when none is active, an assistant message the completed Run that wrote it."
  → "… each with its Run: a user message its newest Run, an assistant message the completed Run that
  wrote it."
- "A request aborted while the ask or the retry reads or checks its chat stores nothing and sends
  nothing, as on the trunk, where the handler read the chat (`L2.67`; held by a case since
  `L2.74`)."
  → "A request aborted once the ask or the retry has begun runs to its end, stored, sent, answered
  and billed, where on the trunk an abort before the first write stored nothing (part 451)."
- "One cost is taken, as for any update (parts 383, 425, 430): …" stays; add after it: "A second is
  taken (part 451): a retry's Run dated before another Run of its message that has ended is found by
  no worker, and its chat is blocked, where the trunk's worker read its Run by status."

#### Commits, in order

| Commit | Subject after the id | Source | Tests | Docs |
|---|---|---|---|---|
| `L14.5` | `:fire: chore` Drop the guard on a price's update time | +38 −63 | +30 −206 | +17 −33 |
| `L14.6` | `:fire: chore` Drop the removal's checks for unlikely states | +12 −49 | +2 −317 | +6 −8 |
| `L14.7` | `:fire: chore` Drop the second making of a new Run | +6 −23 | +2 −68 | |
| `L14.8` | `:fire: chore` Drop the interruptible limits' check | +5 −11 | 0 −109 | |
| `L14.9` | `:fire: chore` Drop the read of the active Run first | +9 −31 | +1 −48 | +37 −40 |
| `L14.10` | `:recycle: refactor` Put newest first back as an object | +4 −9 | +4 −4 | +1 −1 |
| `L14.11` | `:fire: chore` Drop the delete past a failed hide | +7 −10 | +6 −77 | |
| `L14.12` | `:fire: chore` Drop the settings writer's unlikely cleanup | +1 −7 | 0 −90 | |
| `L14.13` | `:fire: chore` Drop the packages' code for unlikely cases | +3 −19 | +5 −35 | |
| `L14.14` | `:fire: chore` Drop the chat's staged races | +7 −18 | +15 −226 | +7 −13 |
| `L14.15` | `:fire: chore` Drop the race over one credential | | 0 −14 | |
| **All** | 49 files, +224 −1528 | +91 −239 | +65 −1194 | +68 −95 |

What each message must also say (`Decision:`): `L14.5` the strict rule and its cost; `L14.6` A4's
two ends and the `die` with no case; `L14.7` and `L14.9` the blocked chat; `L14.8` the rule's
sentence left with no user, and the hung read. `L14.10` depends on `L14.9`; the rest of the order is
for reading.

Against the audit's estimate, net lines (the audit's are its cost lines added up by me):

| Group | Source | Audit | Tests | Audit |
|---|---|---|---|---|
| Prices | −25 | about 40 | −176 | 150 to 180 |
| Worktree | −37 | about 40 | −315 | about 290 |
| C1 | −17 | 12 | −66 | 62 |
| C2 | −6 | about 10 | −109 | 105 |
| D1 with the object form | −27 | about 25 | −47 | 46 |
| P1, P2 | −3 | about 5 | −71 | about 85 |
| P3, P4 | −6 | 6 | −90 | 83 |
| Group five | −27 | about 20 | −255 | about 225 |

Visible check: `make check`, exit 0, with 589 unit cases and, expected from 170 less 14, 156 e2e
cases; and `git grep -nE 'LlmPriceUpdateWhere|getRemovableAt|buildActiveThenNewestFirst|messages not
hidden' -- application kernel packages scripts` finds nothing.

#### The 27 places "named as not listed"

- **Go with a group (12):** `database.md:297-304` (14); `run.repository.e2e.ts:371-401` (14); the
  chat's and the Run's list cases (14); `chat.model.ts:41` with `glossary.md:138` (9);
  `refresh-llm-price.use-case.ts:34` (5); `roadmap.md:776` (5); `roadmap.md:901` (5);
  `schema-field.test.ts:32` (13); `queue-poll.ts:96` (11); `queue-poll.test.ts:404` (11, `receipts`
  added); `worktree.service.ts:166` (6, the hole goes with A4); `repositories.md:93` (a rule: the
  diff in Decisions).
- **Stay, needed (8):** the `MessageNotFoundError` skip; the atomicity case of the refresh;
  `identity-authenticator.test.ts:146`; `register-user.use-case.test.ts:61`;
  `schema-row-codec.test.ts:103`; the `NotFound` arm of `list`; `reset.command.test.ts:92`; the
  spawner fake's scripts with `tooling.md:111`, which A1's cases use.
- **Nothing to build (1):** a chat's write of whole columns, accepted in parts 425 and 430.
- **For `Later` (6),** below.

#### For `Later`

- `run.repository.ts:76`: the `die` on a status the statement itself set cannot fire; it narrows a
  type, about 3 lines, repeated in `chat-repository.test-fake.ts`.
- `chat.repository.e2e.ts:220`: a stale title handed to the delete, one argument and a comment.
- `user.table.e2e.ts:23`: about 27 lines on the form of a hash.
- `run.table.e2e.ts:148`: a queued Run holding a failure, 5 lines.
- `chat-context-cutter.ts:92-94`: a context with no message; the trunk's.
- `worktree.model.ts:51`: a clause and one test line; my pick is to keep it.
- The list form of `ChatRepository.update` and `RunRepository.update` has no production caller
  (part 354, his).
- Lines of `lab.md` this step ends: L9's open decision 13 (a lone `DateTime` in a where) loses its
  one user, and its form (b) is no longer needed by the price; the notes from `L8.10` on the false
  warning of `config-writer.ts:110`, from `L8`'s fix on `queue-poll.ts:183` ("overstates a failed
  delete after a hide that worked") to be read again, and the `Later` lines on
  `activeThenNewestFirst` and on the two forms of newest first.

**Unverified:**

- `make check` whole and `make test-e2e`: not run. The integration cases ran on a Postgres of my
  own (`postgres:18-alpine`, removed); `FileRepository`'s six need floci's bucket, the queues' and
  the system cases need the stage. None of their files changes. `sh-lint` was not run.
- The clock's way to the blocked chat: read, not run on this code.
- A3 (the other tree's stage reset through a swapped link), A5, A7, A8, P3 and P4 without their
  handling: read, or the audit's runs.
- Two refreshes at once in the new order.
