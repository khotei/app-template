# How a user message comes to hold an active Run and a failed Run dated later

The answer of a `researcher` (`opus high`, 202,834 tokens), asked after the review of the chat's
fix showed a second reply and a second bill (its finding O1) and the owner asked how the state
can exist (parts 437 and 438). As it came, but for this heading. Paths are the tree's at
`f328819912`; `UC` is `application/core/chat/use-cases/`.

**The reviewer's report is reproduced by real calls: the state leads to a second reply and a
second bill.**

- **With skewed clocks:** two api instances reach the state in an ordinary ask, failure, retry
  sequence. No calls need to overlap.
- **With one clock:** it takes two overlapping retries of one message, and is rare.
- **Fixes:** none of (i), (ii), (iii) closes every path alone. (i) plus a re-read under a lock
  inside the retry's insert closed every path I ran.

**How I ran it.** The real controller, use cases, repositories, `ChatAssistant` and usage meter,
on my own Postgres (`postgres:18-alpine`). "billed" is the row count of `llm_usages`. Only SQS's
send and Anthropic's HTTP were stubs. No Run row was inserted by hand and no date was chosen.
Clock skew was an offset on one instance's Effect `Clock`.

## 1. How the state comes to exist

**Who dates a Run**

- The api process does, from its own wall clock: `createdAt` defaults to `DateTime.now`, and the
  live clock is `Date.now()`. `read` (effect 4.2.1 `Model.ts:499-501, 577-581`,
  `internal/effect.ts:6516`)
- Both flows mint twice. The stored Run is the second mint, after the limits' wait and before the
  insert: retry `UC/retry-message.use-case.ts:65-68`, ask `UC/ask-message.use-case.ts:90-93`.
  `read`
- The chat is read once, before the limits, and never again (retry line 56). `read`
- No worker mints a Run's date, and a failure keeps it (`run-factory.ts:54`). `read`

**What orders the Runs**

- `runs_chat_id_active_index` allows one active Run per chat (`run.table.ts:88-90`), and a
  refused insert dies (`run.repository.ts:135`). `read`
- So the active Run A is always inserted after the failed Run F has ended. The state needs A
  dated earlier although stored later.
- A is always a retry's Run, because an ask's Run is its message's first. F is an ask's or a
  retry's. `read`
- A refused send marks the Run `failed` (ask 100-107, retry 78-85). A worker's failure does the
  same (`UC/reply-to-message.use-case.ts:91`). Either can produce F.

| Path | Needs | Evidence |
|---|---|---|
| **P1** Ask or retry on instance 1 fails, user retries on instance 2 | Instance 1's clock ahead by more than the real time from F's mint to A's mint: insert, failure, the user's click, the read, the limits | `shown` with 5 s of skew, F failed by SQS and F failed by the worker |
| **P2** Two retries of one message overlap, clocks equal | Retry 1 stalls between lines 67 and 68. In that gap retry 2 mints, inserts and fails | `shown` on two instances, retry 1's pool being busy for 300 ms |
| **P3** One instance's clock steps back | A step larger than P1's interval | `read` only |

**What a single instance with one clock can reach**

- Only P2; P1 needs two clocks.
- I ran retries at once with half the sends refused. `shown`

| Setup | Trials with the state |
|---|---|
| Local socket, 2 retries at once | 0 of 400 |
| Local socket, 4 retries at once | 0 of 400 |
| Each packet delayed 0-20 ms, 2 at once | 0 of 150 |
| Each packet delayed 0-20 ms, 4 at once | 1 of 150, F later by 4 ms |

- An ask overlapping a retry cannot make it for one message: until the ask's Run has failed there
  is nothing to retry. `read`
- The deployed api is a Lambda (`runtime/apps/api.app.ts:69`). That its overlapping requests land
  on separate instances is general AWS knowledge, `unverified` here.

**P4, a neighbour outside your definition, with the same harm.** One clock and no refusal: retry
1 stalls while a rival retry is stored and completes, then retry 1 is stored from its stale read.
The message is answered twice, billed 2. `shown`

## 2. What happens now

All `shown`, the same for P1 and P2 except where noted:

| Step | Result |
|---|---|
| `GET` while A waits | chat: F `failed`; message: A `queued` |
| Ask or retry while A waits | Both die on `runs_chat_id_active_index`, not a typed refusal |
| Worker's pickup | Takes A, succeeds, billed 1 |
| `GET` after A completes | chat: F `failed`; user message: F `failed`; assistant message: A `completed` |
| Retry after A completes | Accepted |
| Worker again | Second assistant message, **billed 2** |

- After the second reply, P2 heals: the chat shows the new completed Run.
- P1 still shows F `failed` until the clocks pass F's date, so a further retry would be accepted
  again (that last step `read`).
- A new ask after A completes is accepted.

## 3. Before `3ccdac0731`

I ran the same probe on `3ccdac0731^`. `shown`

- The message also nested F, so the worker failed `RunNotFoundError`, which the handler logs and
  acknowledges.
- A stayed `queued`, and every later ask and retry died on the index. Nothing was billed.
- P4 also left its second Run stuck, billed 1.

So the change turned a permanently stuck chat into an answered one that can be answered and
billed again.

## 4. Smallest changes

Each was run as a quick patch in my copy. For P2 and P4 I put an explicit 400 ms pause between
the mint and the insert, because an extra query in a patch would otherwise move the wait.

| Change | Touches | P1 | P2 | P4 |
|---|---|---|---|---|
| (i) Retry's Run dated after the failed Run it follows | `RunFactory.createRetryRun` | closed | open | open |
| (ii) Chat nests its active Run first | `withNewestRun` in `chat.repository.ts` | second bill open | second bill open | open |
| (iii) Retry refused if its message has a completed Run | one more read in the retry | second bill closed, state stays | second bill closed, state stays | open |
| (iv) Retry locks the chat row, re-reads the chat, then mints and inserts, in one transaction | `RetryMessageUseCase` | open | closed | closed |
| (v) `createdAt` from the database at insert | `RunRepository.insert` | closed | closed | open |
| (vi) Chat nests active first, then its latest message's completed Run, then newest | `withNewestRun` | second bill closed, state stays | second bill closed, state stays | open |
| **(iv) + (i)** | both | closed | closed | closed |

What each leaves:

- **(i)** An ask from the lagging instance can still be dated before the chat's newest Run, so the
  chat shows `completed` while that ask is queued. `shown`
- **(ii)** Fixes only the waiting phase: ask and retry get `RunActiveError` and
  `RunNotRetryableError` instead of dying.
- **(iii)** The chat keeps showing `failed` while its retry is refused; a new ask works. The check
  is not atomic with the insert, hence P4. While A waits, both calls still die.
- **(iv)** Adds a transaction and a row lock. Roadmap 39 (`docs/knowledge/roadmap.md:511-521`)
  already plans a transaction in the retry, and says a lock there reverses
  `concurrent-rule-is-a-guard-in-the-write`.
- **(v)** Contradicts `docs/knowledge/database.md:32-35`: times come from the app's clock and the
  database's is never read.
- **(vi)** The user message still shows F `failed`.

## Unverified

- The real clock difference between deployed instances, and how long a real SQS refusal takes.
- P3, and P2 with the rival failed by its worker rather than by SQS.
- The HTTP status of the calls that die: I called the controller, not the HTTP api.
- The three limits were off in every run. With the active-Runs limit on, an ask while A waits may
  get `RunLimitReachedError` instead.
- Whether (iv)'s lock also holds back a concurrent ask. I expect it through the ask's foreign key,
  but did not run it.
- The query cost of (ii) and (vi), whose order the existing index does not hold.

## Started and removed

- **Container:** `retry-order-probe-pg`, stopped and gone.
- **Directories:** `retry-order-probe` and `retry-order-probe-before` in the scratchpad, paths
  printed, then removed.
- **Left as it was:** no process remains, and the worktree is still clean.
