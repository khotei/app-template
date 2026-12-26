# Code the lab built for unlikely cases: the audit against the trunk

Asked by the owner in part 442 of `request.md`. Five `researcher`s (`opus high`), one per area of
`git diff 4e31a77c48..d4a3133a01` (the lab's code against its merge base with `main`), each list read
by a second reader (`reviewer`, `opus high`) who tried to refute it: ten agents, 2,459,791 tokens.
A second pass by the written record alone is `by-the-record.md` beside this file. Each line as it
came. Nothing is removed on this file: the owner decides.

**62 places from 5 of 5 areas; after the second reader: 32 remove-candidates, 30 keep, 0 unsure, 4 refuted**

## The areas

- chat-flows: The lab added little handling of unlikely cases in this area; most of what is there
  (status conditions on Run writes, uninterruptible flows, abandoning a Run found started, the title
  written only while untitled, the reply's transaction) was already in the trunk. There are two
  clear candidates. The first is the ask and the retry making their message or Run twice (L11.5,
  about 74 lines with tests); it guards two overlapping calls whose rival is stored and fails within
  the limits' few database reads, and L11.9 now covers the stuck chat it was built against. The
  second is the interruptible hole around the limits' check (L2.67, L2.74, about 124 lines with
  tests and rule text); without it a client that aborts in those milliseconds gets the answer it
  asked for. Three groups of tests also stage a race that another case already holds or that nobody
  acts on (about 160 lines). The lab also removed such handling: the Run status table that died on
  an illegal move (53 lines plus 98 of tests), a second read of the chat and messages before a
  summary, and the typed error for a rename lost to a delete. One decision is the owner's: the
  title's write condition is from the trunk and saves a user's rename from a race of milliseconds, a
  kind of race he said needs no guard, but removing it loses that rename silently. My probes were
  unit runs in a copy of my own, since removed; what happens on Postgres is read from code, or from
  the lab's own research runs where I say so.

- chat-data: My area holds little code of this kind: about 25 lines of live source, about 140 lines
  of repository tests and about 35 lines of docs and method docs. Most race handling here is the
  trunk's: the unique index on active Runs, the status condition on a Run's update, the title
  condition on a chat's update, updates and deletes that die on no row, the id tie-break,
  DbQuery.orDie and DbTransaction. The clearest candidate is L11.9, built for clocks seconds apart
  or overlapping retries. It repairs a hole the lab opened itself: the trunk's worker read its Run
  by status, and L2.46/L2.47 replaced that with "the newest Run". Reverting L11.9 returns the freak
  case to a chat stuck for good (one Info line, then 500s) with nothing billed. Keeping it answers
  that chat, but the chat still shows failed and a retry is billed twice, which is also what the
  trunk's code reads as doing. The second group is tests and doc sentences for update calls nobody
  makes: an update with no `where`, and an update of a list half written without a transaction. In
  the reverse direction, the lab dropped the trunk's column-only chat update, so two crossing writes
  now silently undo each other (the owner accepted this). L11.13 brought a chat's missed update back
  to the trunk's die. I could not measure the real clock difference between instances.

- modules: My area (usage, user, identity) has one real pile of code for an unlikely case: the guard
  on the price refresh. It writes a price only while its row still has the `updated_at` it was read
  with. It costs about 30 source lines, about 120 to 150 test lines and about 20 lines of docs and
  rule text. It protects a command that only a person starts by hand (`make llm-prices`). The trunk
  had no guard. In my probe on Postgres without the guard, two refreshes at once both succeeded and
  stored the listed price.
  The guard also does harm: a price row edited by hand with microseconds in `updated_at` makes every
  refresh that changes its price die. Without the guard the same row was updated. The owner did say
  ok to the guard (parts 333 and 350), but on part 349 he asked "Why this should happen? Like we run
  it once?". Removing it therefore needs his word.
  The other candidates are small: the order of the two reads chosen for that same race, two test
  cases that stage two creates at once or two registrations with one secret, and two tests of a
  refused list insert that no caller sends.
  The rest of the area is plain. The budget and limit checks accept a concurrent overshoot, as on
  the trunk. Two first requests of one browser simply make two users, as on the trunk, and no
  newcomer or known path was built. The transactions around registration and refresh, and the
  fallback to default prices, were already on the trunk. In one place the lab removed race handling:
  a second read of each price and a not-found error turned into a defect.
  I could not judge how often prices change on Anthropic's page between two overlapping refreshes.
  That is the only way the missing guard could store an older price, until the next refresh.

- packages-kernel: Little of the lab's change in packages (without packages/db) and kernel (without
  kernel/data) serves an unlikely case. I count about 10 lines of source and 170 to 200 lines of
  tests, and nearly all of it comes from two review findings on code the trunk already had. The two
  biggest candidates are the poll's failed hide (L8.12, L8.15, L8.16: one line of source, about 85
  lines of tests and test double, in a loop no deployed stage runs) and the settings writer's
  interrupted write and failed cleanup (L8.4, plus an L8.10 edit: about 6 lines of source, about 84
  of tests, against an empty, gitignored temporary file). Probes in my own copy: without the hide
  line the batch is not deleted, so it is redelivered as on the trunk, and 1 of 14 cases fails.
  Without the write's shield, 1200 interrupted writes left 4 temporary files, all empty, and the
  settings file was whole every time. Smaller candidates are the minted-keys guard for a model
  nobody has, the custom message for a row the table's checks refuse, and one ConfigToggle test row.
  I found no race guard, re-read, re-dating or lost-race error in this area. The retry-after limit,
  the re-hide loop, the receive retry and the refused-entry logs are the trunk's own; the lab also
  removed one unreachable typed error. I left two items unsure for the owner: the 19-arm transport
  check, whose failure would be a silent double charge rather than a loud error, and the settings
  writer's property test.

- apps-runtime-scripts: Almost all such handling in area A is in scripts/worktree/remove-worktree,
  from L7.8 to L7.17; the apps and runtime changes add one catch, one doc sentence and one test,
  nothing more. About 280 test lines, about 45 source lines and 4 doc lines exist for a change made
  while a removal's prompt waits or its reset runs, or for a dead git entry whose name a link takes.
  In a copy of d4a3133a01 I took out both re-checks (8 test cases red) and the dead-entry handling
  (3 red); the other scripts cases stayed green. In my scratch repository git refuses most of these
  cases itself with exit 128: late files, a locked tree, a folder replaced by a link. What is then
  lost is mostly a floci stage the person had just agreed to destroy. The exceptions, both exit 0
  and silent, are a worktree added inside the tree in an ignored folder and a file hidden by the
  user's git config; both must happen during the seconds of the reset. The owner said "ok" to part
  of this: the check after the prompt (part 274) and the real paths (part 399). L7.17's additions
  were decided without him, and its note marks the main one [D:ai], his to strike. I did not run a
  real reset through Alchemy or GNU Make 4.

## Remove-candidates

- C1 [chat-flows] application/core/chat/use-cases/ask-message.use-case.ts:85 — L11.5 (REVIEW),
  d69d956ba4. Asked for by the review of L11.4 (findings I1, HA1, HC1 in
  research/l11/domain-acts-build-review.md). It decided the double making itself, under the night's
  leave ('his to strike in the PR', lab.md near 5650). The need arises because L2.68 (OWNER) moved
  the chat's refusal before the limits, and L11.4 made the check and the making one act. — trunk had
  it: partly — class freak — While one ask or retry waits for the limits' check, a second one of the
  same chat is stored and also fails, so the first is then stored with an older date than the failed
  one. — needs: Two overlapping calls of one user on one chat. The rival must read, pass its limits,
  insert, be refused by SQS or fail in the worker, and be written failed, all within the first
  call's limits' check. That check is at most a few database reads, and none when no limit is set
  (the user's and the global limiter each return at once on None, and so does the Run count). —
  without it (read): The older-dated Run is still answered, because since L11.9 a message is read
  with its active Run first (message.repository.ts:65-72, held by message.repository.e2e.ts:343).
  While it waits, further asks and retries of that chat die on runs_chat_id_active_index, a 500.
  After a retry's reply, the chat shows the rival's failure, so the user may retry an answered
  message and be billed again. The research showed this end state by real calls; the owner sent it
  to the roadmap and not to a build (parts 438-440). For two asks, the first message is answered and
  nothing is billed twice. — cost: Source: about 12 lines (ask 85-90 and 92, retry 61-65 and 67).
  Tests: 62 lines (ask test 422-456, retry test 250-276). Docs: none. My probe with one making
  before the limits: 199 unit cases pass and only these 2 fail. — finder: remove-candidate; second
  reader: confirmed → remove-candidate (harm if removed: wrong-charge): The class holds. The rival
  must read, pass its own limits, insert and be written failed inside the first call's limits' check
  (run-limiter.ts:46-63, at most three reads, none for a limit that is off), and that failure is
  itself an SQS refusal or a worker's failed reply. The trunk made the record once, after the limits
  (chat-messager.service.ts, layerWithLimitsNoDeps: `yield* ensureBelowLimits(chat.userId); return
  yield* inner.ask(chat, text)`), so the double making is the lab's, from d69d956ba4 (L11.5).
  It was built against a stuck chat (that commit's message). 3ccdac0731 (L11.9) removed that harm:
  message.repository.ts:65-72 nests the active Run first, so the older-dated queued Run is still
  answered.
  Without it (read): until that Run ends, an ask or a retry passes the policy on the failed newest
  Run and dies on runs_chat_id_active_index, a 500. After a retry is answered, the chat still shows
  the rival's failure, so one more press of retry is accepted and billed. That is the worst outcome,
  and it needs the user's own extra retry. The double making only narrows it:
  research/l11/later-failed-run.md showed the same state (path P2) with the double making in place,
  by a stall between the second making and the insert. The owner sent that state to the roadmap, not
  to a build (part 440).
  My probe, one making before the limits: 199 of 201 chat unit cases pass and exactly the two 'whose
  limits take a second to check' cases fail. The cost is counted right. — removal touches:
  ask-message.use-case.ts and retry-message.use-case.ts: make the record once before the limits'
  check and store it. The 409 before 429 order the owner asked for in L2.68 stays. The two 'whose
  limits take a second to check' cases go. No signature changes.

- C2 [chat-flows] application/core/chat/use-cases/ask-message.use-case.ts:91 — L2.67 (OWNER),
  70cc2af9ba, when the owner had the limits moved into the use case; he asked for the move, and the
  hole kept the old behaviour. L2.74 (REVIEW), 5c369f9c66, added the read cases and doc text. L3.22
  added the rule's sentence. — trunk had it: partly — class rare — The client drops its request
  while the api is still reading the chat or checking the limits, before anything is stored. —
  needs: A client abort landing in the few database reads before the first write. — without it
  (shown): The flow runs on: the message is stored, sent, answered and billed once, exactly as for
  an abort a few milliseconds later. Nothing is lost or stuck. This outcome is not an error, so it
  is silent, but it is what the user asked for. — cost: Source: 2 pipes and about 8 doc lines (ask
  67-69, retry 50-53). Tests: 105 lines, 4 cases (ask test 506-534 and 536-564, retry test 322-344
  and 346-369). Rules: about 5 lines in .claude/rules/effect/errors.md:98-104. My probe without the
  pipes: exactly these 4 cases fail, besides C1's two. — finder: remove-candidate; second reader:
  corrected → remove-candidate (harm if removed: none-loud-error): The case, the cost and the
  verdict stand; two facts need correcting.
  1. The trunk had the behaviour without any code: its chat read and its limits ran outside the
  uninterruptible inner ask, so an abort there cancelled. The pipe is the lab's price for moving the
  limits into the use case (70cc2af9ba, L2.67). Removing it drops a behaviour the trunk had.
  2. The window is even less reachable when deployed. The api is a Lambda, and the interrupt its
  code speaks of is the invocation's deadline (runtime/apps/api.app.ts, runAsRequestRoot:
  'Interruptible, so the invocation's deadline still ends it'). That a browser's abort does not
  reach a Lambda handler is general knowledge, not checked here. The case is then real mainly for
  the Bun process of a local run.
  Without the pipe the ask runs on, is stored, sent, answered and billed once, as for an abort a few
  milliseconds later. Nothing is stuck, lost or charged twice. The outcome is quiet, not a loud
  error, but it is the answer the user asked for. One side effect (read): a hung limits read could
  no longer be ended by the deadline's interrupt, but the chat's read just before it already cannot.
  My probe without the two pipes: exactly the 4 cases named fail, 197 pass. The sentence in
  .claude/rules/effect/errors.md:98-101 and the clause 'and a step before the first write' at
  :102-104 would go. The rule's clause on a long outside call stays, as the reply uses it
  (reply-to-message.use-case.ts:121). — removal touches: The `.pipe(Effect.interruptible)` in both
  use cases, their doc comments, the 4 cases, and the sentence of rule
  effect-write-to-its-follow-up-uninterruptible. The outer Effect.uninterruptible stays (C8).

- C3 [chat-flows] application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:748 —
  L2.27 (OWNER), 9f73d60f51. The owner's round was about repositories speaking in models; the case
  is a Decision of the build, to pin that the context is read once and to record a changed billing.
  — trunk had it: no — class rare — The user deletes a chat while the assistant is replying in it,
  and that same reply is large enough to call for a cut of the context. — needs: A delete during the
  reply's model call, in a chat whose reply passes 0.8 of a 1,000,000-token limit. — without it
  (read): The running behaviour does not change, only the test goes. That a missing chat dies is
  still held by the case at 407-437, and the two chat reads by the case at 439-492. — cost: Source:
  0. Tests: 59 lines (748-806), with its own scripted getOne and guard. — finder: remove-candidate;
  second reader: confirmed → remove-candidate (harm if removed: none-loud-error): It is a test alone
  (reply-to-message.use-case.test.ts:748-806, 59 lines, from 9f73d60f51, L2.27). No source line
  exists for the case: the ChatNotFoundError to defect catch at reply-to-message.use-case.ts:170 is
  the trunk's (chat-replier.service.ts, the same comment and catch).
  Deleting a chat during a reply is not very rare by itself, as the reply lasts seconds. The case
  also needs a reply due a cut, over 0.8 of the tokens limit, and that makes it rare.
  What stays held without it: a missing chat dies and the Run's failure is attempted (test 407-437),
  and the second chat read before the cut (439-492). The behaviour itself, one summary billed for a
  chat already gone, is the lab's change from the trunk, whose `summarise` read the chat again first
  and died unbilled. Removing the test leaves that as it is. — removal touches: Only this case.

- C4 [chat-flows] application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:201 — L2.74
  (REVIEW), 5c369f9c66, after L2.65 (OWNER) had each use case catch its own send, which turned one
  shared helper into two copies. — trunk had it: partly — class freak — SQS reports a refused send
  but took the event after all, and a worker has already picked the Run up when the api writes it
  failed. — needs: A send that errors for the client yet is delivered, and a worker that starts the
  Run before the api's next statement. — without it (shown): Without the status condition a finished
  Run still dies, because the table's checks refuse failed over completed
  (kernel/data/chat/run.table.ts:62-67). A Run only started would be written failed, the worker's
  completion would then die, and a billed reply would be dropped. Without this test alone nothing
  changes: in my probe, taking the condition out also failed the cases at ask test 164-199 and
  236-255 and retry test 126-158. — cost: Source: the condition, 3 lines in each use case, and 1
  comment line in each (all from the trunk's behaviour). Tests: 34 lines for the ask (201-234) and
  33 for the retry (160-192, the trunk's), plus part of the `guard` option of recordRunWrites, which
  the reply's cases also use. — finder: remove-candidate; second reader: confirmed →
  remove-candidate (harm if removed: none-loud-error): This concerns the tests alone. The ask's copy
  (ask-message.use-case.test.ts:201-234) is the lab's, 5c369f9c66 (L2.74). The retry's (160-192) is
  the trunk's: chat-messager.service.test.ts:345, 'a refused send whose Run a worker settled
  meanwhile dies on the write's guard'. Only the 34 lines of the ask's copy count as the lab's
  addition.
  My probe with the status condition taken out of both use cases: 5 cases fail, these two and three
  ordinary ones (the refused send of the ask, that of the retry, and 'interrupted while SQS refuses
  its event'). So the condition stays held without these two. On Postgres run.repository.e2e.ts:320
  holds that such a write dies.
  The condition itself must stay: it is the trunk's (RunStore.update wrote under `status:
  from.status`), and without it a Run a worker has just started would be written failed and its
  billed reply rolled back. The `guard` option of recordRunWrites also stays, as the reply's race
  cases use it. — removal touches: The ask's case, and the retry's if wanted; the RunUpdateWhere
  import in both test files. No source.

- C5 [chat-flows] application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:148 — L11.4,
  b045bb4956 (a typed error for the lost race), changed by L11.13 (OWNER), 28a586c24a, to a die, on
  parts 408 and 431. — trunk had it: partly — class rare — The user renames, or deletes, the chat in
  the moment between the title job's last read and its write. — needs: A rename or delete landing
  between two consecutive statements of the title job. — without it (shown): The behaviour is the
  same. The ordinary title case asserts the write's condition (title test 53-58), and the
  repository's e2e holds that a missed write dies. In my probe, dropping the condition failed both
  the ordinary case and this one. — cost: Source docs: about 4 lines (title-chat.use-case.ts:30-33).
  Tests: 35 lines (148-182) and the constant at 21-22. Outside the area: 3 lines in
  apps/queues/chat/chat-initialized.handler.ts. — finder: remove-candidate; second reader: corrected
  → remove-candidate (harm if removed: none-loud-error): The test and the prose can go and the
  behaviour stays. My probe without the write's condition: two cases fail, this one and the ordinary
  title case (title-chat.use-case.test.ts:26), so the condition is held elsewhere.
  chat.repository.e2e.ts:295, 'where the chat is untitled dies on a titled one', holds the die on
  Postgres.
  The doc cost is undercounted. Besides title-chat.use-case.ts:30-33 and
  apps/queues/chat/chat-initialized.handler.ts:9-11, docs/knowledge/database.md:297-304 tells the
  same case: a rename between the title's read and write, the die, the redelivery, the second billed
  title, and a rename whose chat is deleted 'in that same moment'. That is about 5 lines. The trunk
  had a shorter form of the same story there ('a rename landing between its read and its write wins,
  and the title's handling dies and fails'), so only part of it is the lab's. The test case is new
  in b045bb4956 (L11.4) and was reworded in 28a586c24a (L11.13). — removal touches: The case, the
  constant rowTitled, the doc sentence of `title` and the handler's sentence.

- C11 [chat-flows] application/core/chat/controllers/user-chat-controller.ts:58 — L11.13 (OWNER),
  28a586c24a, on parts 408 and 431. — trunk had it: partly — class rare — The user's chat is deleted
  in the moment between the rename's read and its write. — needs: A delete of the same chat between
  two consecutive statements. — without it (read): The same 500. The read must stay, or a missing
  chat would answer 500 where it answers 404. — cost: Source: about 1.5 doc lines (58-60). Tests:
  none; L11.13 removed the controller's 22-line case of this race. — finder: remove-candidate;
  second reader: confirmed → remove-candidate (harm if removed: none-loud-error): Only the clause
  'dies when the chat is deleted between the two' (user-chat-controller.ts:58-60) is about the race.
  It was added by 28a586c24a (L11.13), which also removed the controller's 22-line case of it.
  The read before the write is the trunk's (ChatStore.update and delete, `getOne(where)` first) and
  serves the ordinary 404 of a missing or another user's chat, so it stays. A chat deleted in
  between makes the update write no row and die, a 500, with or without the clause. The saving is a
  line and a half. — removal touches: The doc comment of renameChat.

- D1 [chat-data] application/core/chat/infra/data/message.repository.ts:69 — L11.9 (REVIEW), commit
  3ccdac0731, asked for by finding F1 of the base's code review (lab.md:5492, 5542), not by the
  owner. L11.15 (5da58e16e2) added a third case row. The state it answers was opened by the lab
  itself: L2.46 made the worker take a message's newest Run, and L2.47 (b1147ef896) removed the
  Run's read by its user message. — trunk had it: partly — class freak — A user message holds a
  failed Run dated later than the queued Run stored after it, so a read of the newest Run hides the
  queued one from its worker. — needs: Either (1) one api instance's clock is ahead of another's by
  more than the time from the failed Run's creation to the user's retry (failure, click, read,
  limits), with the ask and the retry on different instances. Or (2) two overlapping retries of one
  message, where the first stalls between dating its Run and inserting it while the second is dated,
  inserted, refused by SQS and marked failed. research/l11/later-failed-run.md: 0 of 400 trials with
  2 and with 4 retries at once on a local socket, 1 of 150 with 4 at once and packets delayed 0-20
  ms, half the sends refused. — without it (read): The worker logs 'reply skipped' at Info
  (reply-to-message.handler.ts) and acknowledges the event. The Run stays queued, and every later
  ask or retry in that chat dies on the index (500) until the chat is deleted or repaired by hand.
  Nothing is billed and no message is lost. The first sign is quiet, the later ones are loud. —
  cost: Source: 8 lines in kernel/data/data-entity-order.ts and +18/-3 in message.repository.ts,
  with wording changes in run-pickup.ts, message.model.ts, reply-to-message.use-case.ts,
  ask-message.use-case.ts and relations.ts. Tests: one three-row e2e case of 46 lines. Docs: about 6
  lines (glossary.md Active Run and Pickup, database.md). Existing only for it:
  EntityOrder.buildNewestFirst, a second form of 'newest first'; the drawn but unbuilt L11.16, 8
  files +14/-15, which merges the two forms; the Later lines R3, D1, H4, R4 and D9. — finder:
  remove-candidate; second reader: corrected → remove-candidate (harm if removed: stuck-record): The
  class (freak) and both outcomes hold; I ran them. Probe: the real use cases and repositories on my
  own Postgres 18, with a failed Run dated 5 s after the queued retry.
  - As built: an ask while the Run waits dies on the unique index. The worker succeeds (billed 1).
  The chat still shows failed, a retry is accepted, and the worker replies again (billed 2).
  - With 3ccdac0731's source reverted: the worker ends in RunNotFoundError, which the handler logs
  at Info and acknowledges. A redelivery does the same, the Run stays queued, billed 0, and every
  later ask or retry dies (UniqueViolation).
  So without the code the result is not simply 'a loud error': the first sign is one Info line, then
  the chat is blocked for good, with nothing stored lost and nothing billed.
  The trunk had the outcome through its worker's read: ChatAggregator.start read the Run by user
  message and `status: activeRunStatuses`. A plain revert therefore leaves the lab worse than the
  trunk in this one state. Restoring the trunk's form (the reply reads its Run by message and active
  status) avoids that for one more query. By reading the trunk, it would also reach the double bill
  on a further retry.
  Reach: the active Run is always a retry's. It needs a clock ahead by more than the time from
  failure to retry, or a retry stalled between dating and inserting its Run while a rival retry is
  stored and fails.
  Corrections to the cost: also chat.model.ts:41-44 and the 'Chat state' entry of
  glossary.md:138-139 (both L11.15). The e2e hunk does not revert cleanly, because L11.15 reworked
  it into three rows; those three rows are the only cases of the 42 in the chat's infra e2e files
  that fail after the revert. The source hunks reverse cleanly and tsc -b printed no error outside
  my probe file.
  The verdict rests on the owner's word that clock and overlapping-retry cases go to the roadmap. He
  should be told that the price is a blocked chat, not a 500 alone. — removal touches: Options. (a)
  Plain revert: message.repository.ts back to `userMessageRun: { orderBy: EntityOrder.newestFirst
  }`, buildNewestFirst deleted, the e2e case removed, the wording put back; no public signature
  changes and L11.16 is no longer needed. I tried it in a copy: everything but the e2e file reverts
  cleanly, tsc -b printed no error, and the 201 chat unit cases passed; the e2e run was not made.
  (b) The trunk's form: the reply reads its Run by user message and active status, immune to dates
  with no sort, at the price of one more query and of undoing L2.47, an (OWNER) removal. (c) Keep
  it.

- D2 [chat-data] application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:371 — L11.4
  (b045bb4956), the two cases split by L11.5 (d69d956ba4). The optional where is the owner's (part
  387: no condition is required). The cases and the doc sentences are the lab's. L3.8 had made the
  status required, so the unguarded call did not compile then. — trunk had it: no — class freak — A
  Run is updated with no status condition after another writer has already moved it. — needs: A
  caller that leaves out the where, which no production code does (all five calls in the ask, retry
  and reply use cases pass a status), and a second writer of the same Run in the same window. —
  without it (read): The same behaviour at run time, as no production code goes away. The table's
  checks still refuse a finished Run another status. — cost: Source: 2 lines of method doc
  (run.repository.ts:45-46). Tests: two e2e cases, 36 lines (run.repository.e2e.ts:371-406). Docs:
  about 3 lines in database.md's 'Update under a where'. — finder: remove-candidate; second reader:
  confirmed → remove-candidate (harm if removed: none-loud-error): All five production calls of
  runs.update pass a status: ask-message.use-case.ts:103, retry-message.use-case.ts:81,
  reply-to-message.use-case.ts:87, 92 and 149. The two cases at run.repository.e2e.ts:371-406 stage
  a rival for a call nobody makes. The trunk's RunStore.update always passed the id and the status,
  so it had no such call. The table's checks that the second case relies on are held separately by
  kernel/data/__e2e__/chat/run.table.e2e.ts. Removing the two cases and the doc sentence changes no
  run-time behaviour. The where that callers do pass must stay (see D9). The optional parameter is
  the owner's (parts 385 and 387). — removal touches: The two cases, the sentence 'With no `where`
  it writes over a rival's move…' in run.repository.ts, and its twin in docs/knowledge/database.md.
  No signature changes. LlmPriceRepository's doc holds a similar sentence, outside my area.

- D3 [chat-data] application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:328 — L11.4
  (b045bb4956), extended by L11.5 (d69d956ba4) and L11.13 (28a586c24a). The one-or-a-list overload
  is the owner's order (part 354). The cases about a half-written list are the lab's. — trunk had
  it: no — class freak — An update of a list fails in the middle with no transaction around it, so
  the records before the failure stay written. — needs: A caller that updates a list of chats or
  Runs (none exists), without DbTransaction, and a record in the middle whose row was changed or
  deleted since it was read. — without it (read): The same: the update still dies at the first
  record that writes nothing, a loud defect. — cost: Tests: 24 lines in
  chat.repository.e2e.ts:328-351 and 26 in run.repository.e2e.ts:408-433. Source docs: 2 lines in
  chat.repository.ts:49-50 and 2 in run.repository.ts:48-49. The list overload around them is about
  20 more source lines in each repository plus its mirror in chat-repository.test-fake.ts, with no
  production caller; that is the owner's form, not a rare case. — finder: remove-candidate; second
  reader: corrected → remove-candidate (harm if removed: none-loud-error): True that no production
  code updates a list of chats or Runs: a grep of every `.update(` in application/, apps/ and
  scripts/ finds only single records. The half-written list outside a transaction is an operation
  nobody performs.
  One correction on what to remove. For chats the plain list case (chat.repository.e2e.ts:311) stays
  and holds the order. For Runs, the case at run.repository.e2e.ts:408-433 is the only one that
  writes a list at all (its last `runs.update([newerFailed, older])`). Shorten that one to the plain
  list write rather than delete it, as long as the owner's list form (part 354) stays. The same case
  has a twin outside this area: llm-price.repository.e2e.ts:177. — removal touches: The two e2e
  cases, or only their half without a transaction, and the last doc sentence of each update. No
  signature changes. Dropping the list form of update as well needs the owner's word against part
  354.

- D4 [chat-data] application/core/chat/infra/data/chat.repository.ts:46 — L11.4 (b045bb4956) wrote
  the first text. L11.13 (OWNER, 28a586c24a, parts 408 and 431) rewrote it for the update that dies.
  — trunk had it: partly — class rare — Doc sentences walk through what happens when a rename, an
  automatic title, a reply's context cut or a delete of one chat cross within milliseconds. — needs:
  Two writers of one chat between one read and the write right after it. — without it (read): The
  behaviour is the same: the update still dies loudly on a missed row. — cost: About 15 lines:
  chat.repository.ts:46-47; title-chat.use-case.ts:30-33; user-chat-controller.ts:58-60;
  chat-initialized.handler.ts:9-13; about 7 lines of the bullet 'Update of a chat, whole' in
  docs/knowledge/database.md. One test also stages a rival only to pin the accepted overwrite:
  chat.repository.e2e.ts:272-293, which is at the same time the case of the whole write. — finder:
  remove-candidate; second reader: confirmed → remove-candidate (harm if removed: none-loud-error):
  The sentences are at chat.repository.ts:46-47, title-chat.use-case.ts:30-33,
  user-chat-controller.ts:58-60, chat-initialized.handler.ts:9-11 and database.md's 'Update of a
  chat, whole'. The trunk's handler doc and method doc had no such text, and its database.md
  explained the window in one bullet. No code depends on them. Keep one sentence: 'a missed row
  dies; the last writer wins, so read right before the write'. It is the only written reason for the
  re-read in cutChat (reply-to-message.use-case.ts:122-127). The e2e case at
  chat.repository.e2e.ts:272-293 must stay as the only case of a whole-chat write that also returns
  the Run it was handed; only its rival title and staging can go. — removal touches: Text in the
  five places above, and the title of one e2e case. No code and no signature.

- D5 [chat-data] kernel/data/data-where.ts:10 — L4.162 (15fb83128c), for the guard on `updatedAt` in
  the price refresh, whose own code is another area's. — trunk had it: no — class rare — Two runs of
  `make llm-prices` at once, where one would write over a price the other has just changed. — needs:
  Two refreshes started by hand on one stage at the same time, or a hand edit of a price row while a
  refresh reads the page. — without it (read): As in the trunk: the later refresh writes over the
  earlier one, both from the same public page, and the next refresh corrects any difference. If the
  page changed between the two runs, an older price could stay until then, a silent and temporary
  error in usage costs. — cost: In my area about 4 changed source lines and 2 test lines
  (data-where.test.ts:49-63), plus the renames Bound to Item. In docs/knowledge/database.md the
  11-line bullet 'Update of the prices a refresh read'. The rest (LlmPriceUpdateWhere, its cases,
  the refresh's race cases) is outside my area. The open question in lab.md:4398 about a DateTime
  alone in a where also comes from it. — finder: unsure; second reader: corrected → remove-candidate
  (harm if removed: silent-wrong-data): New in the lab, and the list arm for dates has one reader,
  `prices.update(price, { updatedAt: [price.updatedAt] })` at refresh-llm-price.use-case.ts:58. It
  goes only together with that guard.
  What the first reader missed:
  (1) The lab widened the window itself. The trunk read the stored prices inside the transaction,
  after the page. L4.162 reads them before the page, so the race now spans the network read.
  (2) Without the guard the harm is close to nothing. Two refreshes read the same public page and
  write the same values. Prices differ only if Anthropic changes the page between the two reads, and
  the next refresh corrects that. A hand edit made meanwhile would be overwritten by the next
  refresh anyway, whenever it differs from the page.
  (3) The guard has an ordinary cost of its own, stated in L4.162's message: a row written by hand
  with now() makes every refresh that changes its price die until its time is corrected.
  The refresh is started only by hand (`make llm-prices`); a daily schedule is a roadmap line.
  The cost outside this area is larger than in it: three race blocks at
  refresh-llm-price.use-case.e2e.ts:99-168, three where cases at llm-price.repository.e2e.ts:151-177
  onward, and an 11-line bullet in database.md. I read this and did not run it. — removal touches:
  Together with the price guard: LlmPriceUpdateWhere and its use in
  refresh-llm-price.use-case.ts:58, the list arm of Where.encode with its type and test line, the
  price's race cases, the database.md bullet.

- M1 [modules] application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:57 — L4.162
  (15fb83128c), its comments and tests extended by L4.163 (6e0f0d497f). Asked by: part 333 ('ok but
  maybe we could construct it in some way (params)'), kept by part 350 ('yes'). The form of one
  update per price under its own time came from a review finding, R1/D1 of L4's Shape v11
  (lab.md:951, 1128, 1866). In part 349 the owner had asked 'Why this should happen? Like we run it
  once?'. — trunk had it: no — class freak — Two price refreshes overlap, and the second would write
  over a price the first has just stored. A sub-case is a rival's new time equal to the time at
  which another price was read. — needs: Two people, or two terminals, run `make llm-prices` on one
  stage within the same second or so. Nothing schedules it and no deploy runs it (Makefile:52;
  lab.md, answer to part 349). For a different result, Anthropic's page must also change between the
  two reads. The sub-case also needs two timestamps equal to the millisecond. — without it (shown):
  Both refreshes succeed and the row holds the listed price. The hand-edited row is updated
  normally. Only if the page changed between the two reads could the older price win, until the next
  refresh. Usages billed meanwhile would then carry a slightly wrong internal cost; no user is
  charged money. The trunk behaved this way. — cost: Source, about 30 lines:
  llm-price.repository.ts:15-18 (LlmPriceUpdateWhere), 33-38 (doc), and the `where?` parameter
  through two overloads, updateOne and updateGiven; refresh-llm-price.use-case.ts:24-25, 35-39,
  53-59. Also the `DateTime` in a list in kernel/data/data-where.ts (EncodedWhereItem,
  encodeWhereItem in the array arm), whose only caller is this guard. Tests, about 120 to 150 lines:
  llm-price.repository.e2e.ts:151-203 (three cases); refresh-llm-price.use-case.e2e.ts:18-25, 39 and
  56-65 (rival doubles, `meanwhile`, holdForSecond), 69-82, 99-143, and the 'raise a stored price'
  row at 146; the `where` recording in refresh-llm-price.use-case.test.ts:26-47 and 96-98; a phrase
  and a case in kernel/data/__tests__/data-where.test.ts. Docs, about 20 lines: database.md:226 and
  273-283, ai.md (the clause on another refresh), roadmap.md (the daily run's lost race), and
  .claude/rules/data/repositories.md:93-96. It also leaves the list overload of `update` with no
  production caller, since one where cannot serve a list. — finder: remove-candidate; second reader:
  corrected → remove-candidate (harm if removed: silent-wrong-data): The case and class hold: freak
  for a wrong result. The trunk had no guard: LlmPriceStore.update wrote `where model` alone. The
  only production caller is refresh-llm-price.command.ts, behind `make llm-prices`; the roadmap's
  daily run is not built.
  Shown in my own copy of d4a3133a01 on my own Postgres. Without the guard, two refreshes at once
  both succeed and store the listed price. Exactly three e2e cases go red: 'a rival updates one
  while the page is read', 'a rival updates one at the time another was read', and 'two at once that
  raise a stored price'. With the guard, a row whose updated_at holds microseconds makes a refresh
  that changes it die with NoSuchElementError and stay at the old price; without the guard the
  refresh writes it.
  Three corrections.
  1. 'Without' is not always loud. A refresh holding an older page (2010) after a rival stored 3000
  succeeded and left 2010, with no error. That needs Anthropic's page to change between two
  overlapping hand-started runs. It lasts until the next refresh, which nothing schedules, and it
  skews only the internal cost that usages and limits count. The trunk had the same exposure.
  2. The removal is incomplete if it only swaps the loop for `prices.update(update)`. The whole-row
  copy would then be read before the page and written after it with no condition. repositories.md's
  `update-takes-the-record-just-read` (strict) forbids that: 'after any call to the outside and
  inside the transaction where one is open'. So M1 goes together with M2, back to the trunk's order:
  page, then select and write inside the transaction. I ran that form without the guard: the same
  three cases fail, nothing else.
  3. The cost list misses docs/knowledge/roadmap.md:776-779 ('as each has a guard of its own'). The
  commit that removes it must also name the strict rule `concurrent-rule-is-a-guard-in-the-write`
  (writes.md:58), which asks for a guard on state with more than one writer. The owner's word
  settles that, as parts 333 and 350 said ok to the guard. L4.162 also dropped the trunk's case
  'update of a model no row holds dies', pointing to the guard's case instead, so that case must
  come back when the guard's goes. — removal touches: refresh-llm-price.use-case.ts: `updated:
  prices.update(update)` replaces the per-price loop (this ran in my probe; the list overload gets
  its caller). LlmPriceRepository.update loses `where?`, and LlmPriceUpdateWhere goes. data-where.ts
  can go back to copying a list. The cases listed above go or lose their where; keep or restore one
  case 'update of a price no row holds dies', as the trunk had. In my probe exactly three e2e cases
  and one unit case went red. Docs: database.md:226 and 273-283, ai.md, roadmap.md, and the
  Applicability example in repositories.md:93-96. It reverses parts 333 and 350, so it needs the
  owner's word.

- M2 [modules] application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:41 — L4.162
  (15fb83128c). Asked by part 287, answer 3 ('ok' to the stored prices being listed before the page
  is read), kept by part 333; described as Decision 3 at lab.md:952. The comment was corrected by
  L4.163 after finding HS2. — trunk had it: no — class rare — The stored prices are read before the
  page, so that a price another refresh stores during the page fetch counts as a lost race and is
  not simply seen. — needs: Another refresh, or a hand edit, writes a price during the second or so
  that this refresh spends fetching the page. — without it (read): In the trunk's order the refresh
  sees the rival's value and writes back the listed price, so the stored price is right after one
  run. Reading first is useful only as the partner of M1; without M1 it only makes the copy older. —
  cost: Source: the order of two lines plus 5 comment lines (35-39), where the trunk needed 1. Docs:
  sentences in database.md:276 and ai.md. In lab.md: Decision 3, the HS2 correction and an open
  choice put to the owner (lab.md:1955 onward). — finder: remove-candidate; second reader: confirmed
  → remove-candidate (harm if removed: none-loud-error): New in the lab
  (refresh-llm-price.use-case.ts:41-42, L4.162). The trunk read the page first, then ran
  `prices.list()` inside the transaction.
  The built order is the worse one in the one case where the two differ silently. Shown on Postgres:
  the stored price equals the page's (2000) and a rival stores 3000 while the page is read. As
  built, the refresh succeeds and the row stays at 3000. In the trunk's order it succeeds and the
  row is back at 2000. L4.163 (HS2) and lab.md's 'sixth thing an operator can see' record the same
  behaviour.
  Going back removes a silent wrong price and adds none beyond the older-page case named under M1.
  It also satisfies `update-takes-the-record-just-read` without the exception clause in
  repositories.md:93-96, which exists for this one caller. It should be done in the same change as
  M1. It reverses part 287, answer 3. — removal touches: The same method as M1: read the page first,
  then select the stored prices, and shorten the comment to the trunk's one line. No signature
  changes. In my probe with this order and no guard, only the same three race cases failed. It
  reverses the owner's ok in part 287, answer 3.

- M3 [modules] application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:147
  — L4.162 (15fb83128c), from the Shape's seam at lab.md:1121 and review finding R2 (show the race
  by two real refreshes at once). — trunk had it: partly — class rare — Two refreshes started at
  once both try to create the first price of the same model. — needs: Two hand-started `make
  llm-prices` runs overlap within the same second, on a stage that has no price for that model yet.
  — without it (shown): Production behaves the same, because the index does the work and not this
  test. In my probe this case stayed green with the M1 guard removed. A list insert that repeats a
  model is already proven to die in llm-price.repository.e2e.ts:67-78. — cost: Test only: the row at
  line 147, and its share of holdForSecond (56-65) and of the case body (145-166), about 30 lines
  shared with M1's 'raise a stored price' row. — finder: remove-candidate; second reader: confirmed
  → remove-candidate (harm if removed: none-loud-error): Test only:
  refresh-llm-price.use-case.e2e.ts:147 with holdForSecond (56-65) and the case body (145-166).
  About 32 lines are freed only once M1's row goes too.
  The refusal is the trunk's unique index llm_prices_model_index. It is proven twice elsewhere:
  kernel/data/__e2e__/llm/llm-price.table.e2e.ts:46 (on the trunk too) and
  llm-price.repository.e2e.ts:67-78. The row stayed green in my run without the guard, so it does
  not test the guard.
  One point to add. If M2 is reversed, this case should not be kept. holdForSecond holds both
  refreshes at the page read 'so both have read the stored prices' (line 56). In the trunk's order
  the stored prices are read after that point, so nothing guarantees both see an empty table, and
  the second may answer 'unchanged' instead of dying. It passed 25 of 25 runs in that order, so the
  flake is read from the code, not seen. — removal touches: Delete lines 56-65 and 145-166 together
  with M1's row, and the then unused imports. Keep the unique index and the repository case. No
  signature changes.

- M4 [modules] application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts:43 — L6.5
  (e3b67266bc), from the seam at lab.md:2143 and Decision 11 at lab.md:2023 ('A credential two
  registrations share is stopped by credentials_pkey'). — trunk had it: partly — class freak — Two
  registrations at the same moment carry the same secret hash. — needs: The server must draw the
  same 32 random bytes twice. A secret sent by a browser is never stored:
  identity-authenticator.ts:51-59 always makes a fresh one. So even two first requests of one
  browser carry two different hashes. — without it (read): Production does not change: the primary
  key refuses the second credential and the transaction takes its user back. The case just above it
  (lines 29-41) still proves that refusal and that rollback. — cost: Test only: 13 lines (43-55). No
  source line exists for it. — finder: remove-candidate; second reader: confirmed → remove-candidate
  (harm if removed: none-loud-error): register-user.use-case.e2e.ts:43-55, 13 lines, L6.5.
  Two registrations share a hash only if the server draws the same 32 random bytes twice.
  identity-authenticator.ts:51-59 always hashes a fresh secret and never stores the one a client
  sent. Two first requests of one browser therefore make two users with two hashes, as on the trunk
  and as lab.md's Decision 11 says.
  No source line serves the case. credentials_pkey and transaction.run were both on the trunk. The
  case at lines 29-41 still proves the refusal and the rollback, and user.repository.e2e.ts:102-116
  the constraint. testing.md's line that user's registration is proven by integration tests stays
  true through lines 29-41. — removal touches: Delete lines 43-55; `holders` and `readIds` stay for
  the first case. No signature changes. Keep lines 29-41, which prove that a user is never left
  without a credential.

- P1 [packages-kernel] packages/aws/queue/queue-poll.ts:155 — L8.12 (REVIEW), its tests extended in
  L8.15, its doc corrected in L8.16. Asked for by finding HD1 of the review of the lab's whole
  branch (research/base/review-all.md:11), which itself says the fault is older than the lab's
  range. — trunk had it: no — class rare — SQS fails the whole call that hides a batch's failed
  messages, and the handled messages of the same batch are then not deleted. — needs: A batch of two
  or more messages, at least one reported failed and at least one handled, and the whole
  changeMessageVisibilityBatch call failing at that one statement (after the client's own three
  attempts, per lab.md). Only in the process loop of `make app-start` dev/local and the e2e run: per
  lab.md and the commit, a deploy runs Lambdas with batchSize 1 and never this loop. — without it
  (shown): One Warn `The queue delivers the batch again` with SQS's failure, and the whole batch is
  redelivered within 30 s. Shown by my probe: no delete is made, 1 of 14 cases fails. Per lab.md a
  second handling mostly logs a skip; a title request may be paid twice on the developer's key, and
  a reply is lost only if its user also retried a failed Run in those seconds. — cost: Source: 1
  line of code and about 4 net doc lines. Tests: the 36-line case, plus the double's `unhidable`
  branch, `hideRefused` and the `receipts` field on `Asked` (about 25 lines). Also a review round of
  its own with six findings, and the fixes L8.15 and L8.16. — finder: remove-candidate; second
  reader: corrected → remove-candidate (harm if removed: none-loud-error): The source claim holds.
  The lab's only code is `Effect.ignore({ log: 'Warn', message: 'messages not hidden' })` at
  queue-poll.ts:155; the trunk had only the tap, so its outer ignore logged 'The queue delivers the
  batch again'. The loop's only caller is apps/workers/workers.layer.ts:63 (the process entry and
  the e2e); a Lambda goes through consumeQueueMessages with batchSize 1 (queues.ts:170). Shown in my
  own copy: with the line removed, 1 of 14 cases of the file fails and no delete is made, so the
  batch is redelivered after a Warn. The worst I can read from that is a title request sent twice on
  the developer's key, or one reply failed if its user also retried in those seconds. The same
  redelivery already follows a failed delete, which the code accepts. The removal cost is wrong,
  because the test cannot simply go. Since L8.15 this case is the only one that shows WHICH messages
  a partly failed batch deletes. Shown by a mutant that deletes `Arr.take(Messages, done.length)`,
  that is, deletes the failed message (lost for good) and leaves a handled one: 1 of 26 queue cases
  failed, this one. The case `names a batch call's entries by their messages' indexes in the call`
  (:404) compares ids alone, which are positions, and stays green. So the line and the staged hide
  failure may go, but the `receipts` field must stay and the :404 case must also pick `receipts`.
  Otherwise a silent loss of a message is held by no unit test. — removal touches: queue-poll.ts
  (one line, the doc sentences of `poll`) and queue-poll.test.ts (the case `deletes the acknowledged
  messages when the hide of the failed ones fails`, its double's branch). No signature changes. The
  `receipts` field may stay for the queue-visibility case.

- P2 [packages-kernel] packages/aws/queue/__tests__/queue-poll.test.ts:383 — L8.15 (REVIEW), finding
  H2 of the review of L8.12's own fix. — trunk had it: no — class freak — The hide call dies with a
  defect instead of failing, and a test holds that the loop then ends and deletes nothing. — needs:
  A defect (a bug, not an SQS failure) inside the SQS client at the hide of a batch that has failed
  messages. It exists only as the double's message `defective`. — without it (read): The code
  behaves the same: a defect ends the loop loudly. Only the test is gone. — cost: Tests: a 20-line
  case, the `defective` branch of the double (5 lines), `hideDefect` and a doc clause. It exists
  only to guard P1's line. — finder: remove-candidate; second reader: confirmed → remove-candidate
  (harm if removed: none-loud-error): The 20-line case at queue-poll.test.ts:383, `hideDefect` and
  the double's `receipt-defective` branch exist only to stop P1's `Effect.ignore` from becoming
  `Effect.ignoreCause` (L8.15's commit says so). The trunk has no such case. With P1's line gone the
  case has nothing to guard: a defect passes the outer `Effect.ignore` and ends the loop through
  `FiberSet.join`, as on the trunk (read). It needs no replacement. — removal touches:
  queue-poll.test.ts alone: the case, `hideDefect`, the double's `receipt-defective` branch and the
  doc clause. It goes with P1.

- P3 [packages-kernel] packages/config/writer/config-writer.ts:104 — L8.4, its test tightened in
  L8.10 (REVIEW). Asked for by finding packages-1 of the L5 audit (research/l5/packages.md:39,
  pattern P21 `Uninterruptible from a write to its follow-up`). — trunk had it: partly — class rare
  — Someone presses Ctrl-C while the small temporary settings file is being written, and the file
  lands after its cleanup already ran. — needs: An interrupt inside the write of one small file,
  during a developer's `make app-start` stack apply or `make worktree`, and the platform finishing
  the write after the removal. — without it (shown): Sometimes an empty `app.env.<x>.tmp` or
  `.env.<x>.tmp` is left. In my probe without the shield, two runs of 600 interrupted writes left 2
  files each, all empty, with the settings file whole 1200 of 1200. With the shield, one run of 600
  left none. The lab's own run reports 150 of 600 left, every one empty (lab.md:3596). The file
  would be mode 0600, and lab.md says git ignores both places. — cost: Source: 2 lines (the call and
  its comment). Tests: the 37-line case `removes its temporary file once the write an interrupt met
  has ended`, with a double that holds the write open. — finder: remove-candidate; second reader:
  confirmed → remove-candidate (harm if removed: none-loud-error): The trunk already removed the
  temporary file on an interrupt; the lab adds `Effect.uninterruptible` and its comment
  (config-writer.ts:103-104). I ran a probe of my own in a copy: 3000 interrupted writes for each
  form, a settings text of about 1.7 KB, interrupts spread over 0 to 0.6 ms. Without the shield 62
  temporary files were left, none with any content, and the settings file was whole, old or new,
  3000 of 3000. With the shield none was left. The only leftover is an empty file, and .gitignore
  already ignored `.env.*.tmp` and `.alchemy/` on the trunk. It is quiet, not loud, but nothing is
  lost or exposed. Writers are only the stack's app.env (runtime/common/app-env.ts:71) and `make
  worktree` (scripts/worktree/worktree.service.ts:242), both developer commands. The case at the
  chmod still holds the trunk's cleanup. — removal touches: config-writer.ts (2 lines) and
  config-writer.test.ts (that one case). No signature changes. The trunk's removal on an interrupt
  stays, held by `makes its file at mode 0600, leaving none when interrupted before the rename`.

- P4 [packages-kernel] packages/config/writer/config-writer.ts:108 — L8.4, from finding packages-5
  of the L5 audit (research/l5/packages.md:40, `the settings writer's cleanup fails silently`). —
  trunk had it: partly — class freak — The settings write fails, and then the removal of its
  temporary file fails too. — needs: Two file-system failures in a row on a developer's machine: a
  refused write, chmod or rename, and then a refused removal of the same file. — without it (read):
  The write still fails loudly with its own error; only the leftover copy goes unmentioned. That
  copy is created at mode 0600 beside the settings file's own path, so it exposes nothing more than
  that file does. — cost: Source: about 4 lines where the trunk had 1. Tests: two cases of 27 and 19
  lines, one of which exists only to hold `force: true`, which exists only because of the Warn. A
  `Later` note in lab.md (line 9425) lists a further false warning of this same line. — finder:
  remove-candidate; second reader: confirmed → remove-candidate (harm if removed: none-loud-error):
  The trunk had `Effect.onError(() => fs.remove(temporary).pipe(Effect.ignore))`; the lab adds the
  Warn and `{ force: true }`. The Warn needs a failed write, chmod or rename and then a failed
  removal, and the first failure is already returned as the write's own PlatformError. Without the
  Warn, a full copy of the settings could stay with no line saying so, but at mode 0600 beside a
  file with the same secrets and ignored by git, so nothing more is exposed. `force: true` exists
  only to keep the Warn quiet when no file was made. lab.md's Later (the L8.10 line) records one
  more false Warn, where a parent of the path is a regular file. The two tests (`warns of a
  temporary file it could not remove…`, `warns of nothing when its temporary file was never made`)
  go with it. The write's own failure is then asserted by no case, but that was so on the trunk too.
  Not run: I read this one. — removal touches: config-writer.ts back to the trunk's one line;
  config-writer.test.ts loses `warns of a temporary file it could not remove, failing with its own
  error` and `warns of nothing when its temporary file was never made`, and the imports only they
  use. No signature changes.

- P5 [packages-kernel] packages/schema/schema-model.ts:59 — The guard in L11.2, its test fixture and
  doc sentence in L8.13 (REVIEW), from finding HD3 of the whole-branch review
  (research/base/review-all.md:33). — trunk had it: no — class freak — A model has a field that only
  its insert variant holds and that has a default, so generating the id and times would also
  generate that field. — needs: Someone writing such a model. Both HD3 and lab.md say no model of
  the codebase has one. — without it (shown): For that model the value holds one extra key its type
  does not show. My probe with the line removed gives the extra key `source: 'web'` in the fixture,
  1 of 25 cases failing; every other case passes. No model in the app is affected. — cost: Source: 1
  line and half a doc sentence. Tests: the `source` field of the fixture and its doc, about 7 lines.
  A `Later` item asks for the matching test on the update side. — finder: remove-candidate; second
  reader: confirmed → remove-candidate (harm if removed: none-loud-error): Shown in my copy: with
  `Rec.has(model.fields, key)` removed, only the case with the `source` fixture fails (one extra
  key, `source: 'web'`); all other schema cases pass. No model in the code has an insert-only field:
  every FieldOnly outside SchemaField.Never is `['select']` (chat.model.ts:47, message.model.ts:41,
  47, 61). For such a future model the extra key would be one the type does not show. The factories
  I read (run-factory.ts, chat-factory.ts, and refresh-llm-price.use-case.ts:47) spread `...minted`
  first, so a value given explicitly would still win. It is a correct mirror of the type
  `MintedKeys`, at one line of source and about seven of tests, so the gain is close to nothing.
  Rank it last. The unused `Record as Rec` import goes with it. — removal touches: schema-model.ts
  (one line, the end of the `MintedKeys` doc) and schema-model.test.ts (the field `source`, the
  case's name). No signature changes.

- P6 [packages-kernel] packages/schema/schema-field.ts:13 — Reached this file in L2.70 (OWNER),
  which moved the always-none field here; I did not trace the round that first wrote the text in the
  chat module. — trunk had it: no — class freak — A stored row fills a column its status never
  fills, and the decode should say so in a sentence of its own. — needs: A row that breaks the
  table's own checks (`runs_failure_check`, `runs_assistant_message_id_check`, `runs_usage_check` in
  kernel/data/chat/run.table.ts), so a check would have to be dropped or bypassed. — without it
  (read): The read dies just the same, on the same path, with the library's own text, which the code
  comment gives as `never | null`. — cost: Source: 2 lines (the annotation and its comment). Tests:
  the message assertion inside an 18-line case. The helper `issuesOf` has other users and would
  stay. — finder: remove-candidate; second reader: confirmed → remove-candidate (harm if removed:
  none-loud-error): SchemaField.Never is used for three columns only (run.model.ts:94, 96, 98), and
  each has a two-way check in run.table.ts:62-67 (`(status = …) = (column is not null)`), so
  Postgres refuses such a row for every status. The decode refuses a filled column because of
  `Schema.Never`, not because of the annotation; only the message's words differ, on the same path.
  Removing the annotation costs a clearer sentence in a defect nobody can reach. Keep the test with
  its path alone, as it holds that the decode refuses. `issuesOf` keeps another user
  (schema-row-codec.test.ts, the row of no member). — removal touches: schema-field.ts (2 lines) and
  schema-field.test.ts (the expected message, or the path alone). No signature changes.

- P7 [packages-kernel] packages/config/__tests__/config-toggle.test.ts:16 — L4.160, from a
  plan-review finding R3 (lab.md:1331). — trunk had it: no — class freak — A process starts with an
  environment that has no variable whatsoever. — needs: A completely empty environment, with not
  even PATH set. — without it (shown): The code is the same, since `Config.withDefault(false)` is
  there for the ordinary unset toggle; my probe over an undefined environment gives `false`. Only
  the test row is gone. — cost: Source: none of its own. Tests: 1 row and a 4-line comment. —
  finder: remove-candidate; second reader: confirmed → remove-candidate (harm if removed:
  none-loud-error): config-toggle.ts has no code for the empty environment:
  `Config.withDefault(false)` serves the ordinary unset toggle. Per L4.160's commit, the old union
  form failed the start only when neither key NOR any other variable was set, which no real process
  has. Only the row `no variable is set` and its four-line comment go; the row `the toggle is unset`
  holds the ordinary case. ConfigToggle itself stays: it replaced three copies of one reading and
  fixed doubled key names in the error. — removal touches: config-toggle.test.ts alone: the row `no
  variable is set` and the comment above it.

- A2 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:286 — L7.11, from finding
  scripts-1/3/5/12 of L5's pass; the owner's 'ok' to 'All four refusals of the commands' (part 274,
  answer 13). — trunk had it: no — class rare — The tree gets new work, a lock or a nested worktree
  while the question 'Remove ... and destroy its stage?' waits for an answer. — needs: An
  interactive run without YES=1, and another person or agent changing that same tree between the
  question and the 'y'. With YES=1, which an agent or CI must pass, there is almost no window. —
  without it (shown): The stage is reset, which the person had just confirmed ('destroy its stage,
  its dev data with it?'). Then git refuses a late file or a lock with exit 128 and the work is
  kept. What is lost is dev data in the local emulator, which the person had agreed to lose. A
  worktree added in an ignored folder during the prompt would be deleted silently, as in A1. — cost:
  Source: 1 line, plus remove answering the Worktree and taking a path in place of the Worktree
  (about 8 lines with docs). Tests: 24 lines (:383-406), the second block of expected calls, and the
  scripted answers of recordSpawner. Docs: one clause in tooling.md:374. It also made the case of A3
  worse, by resolving the path again, which A3 then had to repair. — finder: remove-candidate;
  second reader: confirmed → remove-candidate (harm if removed: lost-data): New in the lab (L7.11);
  trunk checked once, before the prompt. With YES=1 there is almost no window. If A1's check stays,
  removing this one loses no file: work, a lock or a nested tree added during the prompt is still
  refused, after the reset. What is lost is the local floci stage the person had just agreed to
  destroy; for a tree an agent locked meanwhile, that is dev data in the emulator. If A1 goes too, a
  worktree nested in an ignored folder during the prompt is deleted silently, so drop A2 only while
  A1 stays. Then the cost is smaller than listed: one source line (:286), the case at :383-406, one
  block of expected calls, the prompt row of A3, one tooling.md clause and part of the interface
  doc. No signature changes, because `remove` still answers the later read. My run with only this
  line removed: 7 of 131 red; besides those cases, the scripted answers of A1's cases go red because
  they count the calls. The owner's 'ok' (part 274, answer 13) was to 'All four refusals of the
  commands' (lab.md:7006), so removing it reopens that answer. — removal touches:
  worktree.service.ts, remove-worktree.command.ts. remove takes the Worktree and its error type
  narrows from ProgramError | WorktreeKeptError to ProgramError. With A1 and A3 gone too, 8 cases go
  or change, as run in my copy: 123 of 131 stayed green.

- A3 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:276 — L7.17 (REVIEW), finding HW3
  ('rare: the folder must become a link within the prompt'), which L7.11's re-resolving had made
  worse. — trunk had it: no — class freak — The worktree's folder is deleted and a symlink to
  another worktree takes its exact path while the prompt waits or the reset runs. — needs: Someone
  deletes the folder and creates a link of the same name to another tree within that window. Moving
  the readable link given as DIR is a different case, A8. — without it (shown): With the re-check
  gone too and the confirmed path handed to git: `make -C <path> reset` follows the link and resets
  the other tree's stage, then git refuses with `validation failed ... does not point back`, exit
  128. Nothing is deleted, but the other tree's emulator stage is empty until a new `make
  app-start`. — cost: Source: 8 lines (getRemovableAt, :276-283) and 2 lines of interface doc.
  Tests: 40 lines (:502-541). Support: Change, Recorder, layerPromptTest and layerResetTest, 26
  lines (:83-108), shared with A5 and A8 only. — finder: remove-candidate; second reader: confirmed
  → remove-candidate (harm if removed: lost-data): New in the lab. I replaced a worktree's folder by
  a link to another tree and ran `git worktree remove <confirmed absolute path>`. I tried three
  ways: the swapped name sorting before the victim's, sorting after it, and the folder deleted
  instead of moved. Each time git refused with `validation failed ... does not point back`, exit
  128, and nothing was deleted. The harm left is that `make -C <path> reset` follows the link first,
  so the other tree's local stage is emptied before that loud error. That holds only while git is
  handed the confirmed path, as now; the review's worse outcome (HW3, the other tree removed) came
  from L7.11 resolving the path again. The trunk had the same exposure. It can go while A1 stays:
  replace `getRemovableAt` by `getRemovable`. With A2 and A3 both out, 8 of 131 cases are red, all
  of them A1's, A2's or A3's. — removal touches: worktree.service.ts, the table of two rows,
  layerPromptTest and layerResetTest once A5 and A8 go. No public signature.

- A4 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:159 — L7.17 (REVIEW), finding HW1,
  a regression that L7.8 and L7.9 had opened. Marked [D:ai] in lab.md, 'his to strike'. — trunk had
  it: no — class rare — A worktree folder was deleted by hand without `git worktree prune`, and a
  readable link to another live tree later took the same name, so two of git's entries lead to one
  folder. — needs: A hand-deleted worktree, no prune since, a link of exactly that name beside it
  pointing at another tree, and the dead entry listed first. This is a lasting state, not a race. —
  without it (shown): The report may advise `git branch -D <the dead entry's branch>`; git refuses
  that with `cannot delete branch ... used by worktree at ...`, exit 1, until someone prunes. A
  locked tree would be reset, then git keeps it with exit 128, its stage gone. For a detached tree
  the report could name the wrong commit. The picker offers the folder twice. — cost: Source: 22
  lines net (:138-171, isByLink, sort, dedupe, two comments) and 2 lines of interface doc. Tests: 77
  lines in remove-worktree (:272-320, :711-738), one row in create-worktree (stays green without the
  code), one row 'c-name' in the nested table (also green). The commit message argues at length over
  two rival fixes. — finder: remove-candidate; second reader: corrected → remove-candidate (harm if
  removed: lost-data): New in the lab, a repair of a regression L7.8 and L7.9 opened; marked [D:ai],
  his to strike. It is a lasting state, not a race, and needs a hand-deleted, unpruned worktree
  whose exact name a link to a live tree later takes. Two corrections. (1) The handling has a hole.
  In that state `git worktree lock ../wf`, given a relative path, puts the lock on the dead entry.
  The lab's sort and dedupe drop that entry, so the lab's own command reset and removed the locked
  tree with exit 0 (run from a copy of d4a3133a01). With the lock given by absolute path it refused,
  exit 1. By reading, without the sort the dead entry comes first and its lock would have been seen.
  (2) The harm without it is a little more than a stage. `git branch -D old-work` is refused with
  exit 1 while the dead entry stands, but once the removal has deleted the link the entry is
  prunable, and after a prune the same advice deletes that branch's unmerged commits. For a detached
  tree the report names the wrong commit and the right one dangles. Both need a further hand step. A
  locked tree (absolute path) is reset, then git keeps it, exit 128. Removing the sort and dedupe
  turns exactly 3 cases red; the create-worktree row and the 'c-name' row stay green, as stated. The
  realPath of A9 stays. — removal touches: worktree.service.ts list (one realPath per entry with
  NotFound caught) and three cases. Run in my copy: those 3 red, 128 green. No signature.

- A5 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:288 — L7.17 (REVIEW), finding D3,
  which the review itself rated 'Speculative'. — trunk had it: no — class freak — Reading the parent
  folder for symlinks fails at that exact moment, or the link naming the tree disappears during the
  reset. — needs: A failed readDirectory, lstat or readLink on a folder that was readable a moment
  before, or a second process deleting the same link during the reset. — without it (read): The tree
  is already removed, then the command ends with the platform's error instead of its report: loud.
  For a detached tree the commit is not named, though the object stays until git gc prunes it. —
  cost: Source: the comment at :288 and `{ force: true }` at :318; the order itself costs nothing.
  Tests: 38 lines (:543-581), one with a doctored file system, one with layerResetTest. — finder:
  remove-candidate; second reader: confirmed → remove-candidate (harm if removed: none-loud-error):
  The trunk read the links after git's removal and removed them without force, so the order and `{
  force: true }` are the lab's. The review itself rated it Speculative (D3) and its second reader
  called the trigger contrived. Without force, a link gone meanwhile ends the command with the
  platform's NotFound after the tree is already removed: loud, nothing deleted that should stay.
  Only for a detached tree is the commit then not named, and it stays as a dangling object. The
  order of the statements costs nothing and should stay. What can go is the option at :318, the
  comment at :288 and the two staged cases at :543-581 (38 lines). By reading; I did not run this
  one. — removal touches: Two cases, one comment, one option. No signature.

- A6 [apps-runtime-scripts] scripts/__tests__/worktree/remove-worktree.command.test.ts:632 — L7.7 (a
  `die` for a list it cannot decode) and L7.17 (REVIEW), findings I1, I2 and R2, which asked for the
  cases. — trunk had it: partly — class freak — Git prints its worktree list or its two directories
  without a line it always prints. — needs: A git that breaks its own documented output format. —
  without it (read): The parsed values are Options, so some handling is needed; an unwrapping that
  throws gives a defect too, with a poorer text. Skipping the entry would leave a tree out of the
  checks. — cost: Source: about 6 lines (two orDie blocks with texts). Tests: 34 lines (:632-665),
  10 lines (worktree-state.test.ts, 'lacks its path / commit'), one row 'one line'. — finder:
  remove-candidate; second reader: confirmed → remove-candidate (harm if removed: none-loud-error):
  The candidate is the tests, not the source. The trunk died on a missing common dir with the same
  text (`Effect.die('git printed no common dir of ...')` in WorktreePolicy.ensureLinked) and had one
  policy case for it, 'refuses git dirs of one line'. The death on a list entry without its path or
  commit is new; trunk's line filter skipped such lines silently. The source must unwrap an Option
  anyway and `orDie` is the right end, so it stays. The table at
  remove-worktree.command.test.ts:632-665 and the two rows in worktree-state.test.ts stage a git
  that breaks its own output format. Without them the behaviour is unchanged and still a loud
  defect; only the proof goes. — removal touches: The table in remove-worktree.command.test.ts and
  the two rows of worktree-state.test.ts. The source can stay as it is.

- A7 [apps-runtime-scripts] scripts/__tests__/worktree/create-worktree.command.test.ts:418 — L7.13,
  the second name check when the link is made. — trunk had it: partly — class freak — A file or
  folder takes the worktree's readable name in the milliseconds while git renames the branch. —
  needs: Another process creating a file of exactly that name between two adjacent statements. —
  without it (read): The catch of AlreadyExists is needed for an ordinary rerun, where the link
  stands. If it simply passed, the set-up would finish without the readable link: nothing lost. —
  cost: Tests: 20 lines with a doctored symlink function. Source: the call of ensureNameFree inside
  the catch (:238), one more lstat. The check before the rename (:230) is for the ordinary taken
  name and is no part of this. — finder: remove-candidate; second reader: corrected →
  remove-candidate (harm if removed: none-loud-error): The source half is the trunk's, not the
  lab's: trunk caught AlreadyExists on the symlink, read lstat and failed WorktreeNameTakenError
  where it was no link. L7.13 moved that check into `ensureNameFree`, called it once more before the
  rename (an ordinary taken name) and kept this call. L7.13's message says the new case is green
  over the source before it. So the lab's addition for this window is the test alone,
  create-worktree.command.test.ts:418-437, 20 lines with a doctored `symlink`. Remove the test and
  keep the call in the catch. Turning the catch into `Effect.void` saves no lines and would let the
  set-up finish without its readable link and without a word. — removal touches: One case; in the
  source `() => ensureNameFree(link)` may become `() => Effect.void`. No signature.

- A8 [apps-runtime-scripts] scripts/__tests__/worktree/remove-worktree.command.test.ts:479 — L7.17
  (REVIEW), finding HW5, a case for a decision of L7.11. — trunk had it: partly — class freak — The
  readable link given as DIR is pointed at another tree while the prompt waits. — needs: Someone
  moves that link between the question and the 'y'. — without it (read): The same: the code passes
  the resolved path by itself. Only the test would go. — cost: Tests: 22 lines and layerPromptTest
  (8 lines, shared with A3). Source: none. — finder: remove-candidate; second reader: confirmed →
  remove-candidate (harm if removed: none-loud-error): A test only. The trunk's command also passed
  on the resolved real path (`worktrees.remove(worktree)`), so the behaviour predates the lab. No
  source exists for it. Removing remove-worktree.command.test.ts:479-500 changes nothing at run
  time. `layerPromptTest` goes with it once A3's prompt row goes. — removal touches: One case, and
  layerPromptTest once A3 goes too.

- A10 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:312 — L7.17 (REVIEW), finding HS1,
  which the review called a nit. — trunk had it: no — class freak — GNUMAKEFLAGS=-i or -n is
  exported in the shell, make is GNU Make 4, and the script is run directly instead of through `make
  worktree-remove`. — needs: All three at once. By the review it is not reached through make
  worktree-remove, nor on GNU Make 3.81, the version on this machine. — without it (read): A failed
  or only printed reset passes as a success; git removes the tree and its stage stays orphaned in
  the local emulator. — cost: Source: one entry of env and half a sentence of the comment. Tests:
  one line in buildReset. The neighbouring MAKEFLAGS (L7.12) is separate: a STAGE=<other> on make's
  line would reset another tree's stage, so it stays. — finder: remove-candidate; second reader:
  confirmed → remove-candidate (harm if removed: stuck-record): New in the lab. Shown here on GNU
  Make 3.81: `GNUMAKEFLAGS=-i make reset` with a failing recipe exits 2, so the variable is ignored,
  while `MAKEFLAGS=-i` exits 0. So only MAKEFLAGS matters on this machine, and it stays. On GNU Make
  4 it still needs the variable exported and the script run directly; that part is the review's run,
  not mine. The outcome is a tree removed with its stage left orphaned in the local emulator,
  silently. The saving is one env entry, half a comment sentence and one line of buildReset, so it
  hardly matters. — removal touches: One entry of env, the comment, one line of buildReset.

- A11 [apps-runtime-scripts] docs/knowledge/tooling.md:373 — L7.17 (REVIEW), finding HW7 (the
  submodule sentence); L7.7 (`-z`) with L7.17's sentence on git 2.36. — trunk had it: no — class
  freak — A worktree with an initialised submodule, and a lock whose reason holds a line break. —
  needs: This repository tracks no submodule outside repos/ (the review's reading); and somebody
  typing a two-line lock reason. — without it (shown): Submodule: the same behaviour, undocumented.
  Lock's reason: without -z git prints it quoted on one line, `locked "an agent\nworks here"`, which
  the refusal would show as it is. — cost: Docs: 1.5 lines on the submodule and 1 line on git 2.36,
  at tooling.md:362 and :373-374. Tests: one row of 8 lines in worktree-state.test.ts. Source: the
  separators alone. The `-z` form adds a minimum git version. — finder: remove-candidate; second
  reader: corrected → remove-candidate (harm if removed: none-loud-error): Two things of different
  worth. The submodule sentence (tooling.md, 'A tree with an initialised submodule is no such
  refusal') describes a tree this project does not have: there is no .gitmodules, and the only
  gitlinks at d4a3133a01 are three under repos/alchemy/submodules. It can go, 1.5 lines. The `-z`
  form buys more than a two-line reason. Without it git C-quotes any non-ASCII reason: a lock with a
  Russian reason printed as `locked "\320\260\320\263..."` in my run, and as plain text with `-z`.
  That is an ordinary lock for this owner, only cosmetic, but going back would touch the parser, the
  call, the helper and the tests for no gain. So remove the submodule sentence and keep `-z` with
  its git 2.36 line. — removal touches: tooling.md; for -z also worktree-state.ts, the service's
  call, printWorktrees and one row.

- A12 [apps-runtime-scripts] apps/queues/chat/chat-initialized.handler.ts:10 — L11.13 (OWNER), parts
  408, 430 and 431: a chat's missed update dies. — trunk had it: no — class rare — The user renames
  or deletes a chat in the milliseconds between the title job's last read and its write. — needs:
  The user's request landing between two adjacent statements of the job. — without it (read): The
  same behaviour, a logged defect and a redelivery (which, by L11.13's message, bills a second title
  when the chat was renamed), just not described here. — cost: Docs: 2 lines of the handler's
  comment; the use case's doc tells the same at more length (another area). No source or test here.
  — finder: remove-candidate; second reader: confirmed → remove-candidate (harm if removed:
  none-loud-error): The behaviour is the reverse case: L11.13 (OWNER) removed the typed answer the
  trunk had, and a missed write now dies. The handler gained only the sentence at
  chat-initialized.handler.ts:10-12. TitleChatUseCase.title's doc already says the same at more
  length, including that a chat titled meanwhile asks the assistant once more. Removing the sentence
  changes nothing at run time. The outcome it narrates is a logged defect and a redelivery that ends
  as 'title skipped', with a second title billed when the user renamed the chat, as L11.13's message
  states. — removal touches: Two comment lines.

## Keep

- C6 [chat-flows] application/core/chat/use-cases/title-chat.use-case.ts:63 — L2.13 wrote it in the
  use case, L2.38 and L11.4 reshaped it. The behaviour comes from the trunk, not from a round. —
  trunk had it: yes — class rare — The user renames the chat while the assistant is thinking of a
  title. The read's condition covers the seconds of the model's call; the write's condition covers
  only the moment between that read and the write. — needs: For the read: a rename during the
  model's call. For the write's condition: a rename between two consecutive statements. — without it
  (read): Without the write's condition the generated title silently overwrites the user's rename in
  that narrow window. Without the read's condition this would happen for any rename during the
  model's call. — cost: In this area about 2 lines. In the repository it is the only reason for the
  type ChatUpdateWhere and the optional `where` on ChatRepository.update and its fake. — finder:
  unsure; second reader: corrected → keep (harm if removed: silent-wrong-data): The facts are right:
  the trunk had it (chat-title-generator.service.ts, `chats.update({ title }, { id, title:
  Option.none(), userId })`, read and written under that where), so it is not the lab's addition.
  I settle the open verdict as keep. The write's condition is one argument at
  title-chat.use-case.ts:65. Without it a user's rename landing in the milliseconds between the read
  and the write is replaced by the generated title with no error. That is stored data silently
  wrong, which the standard keeps, where every remove-candidate ends in a loud error or loses
  nothing.
  The owner's 'we don't need it' (parts 425 and 430) answered whether to build a new guard for a cut
  and a rename that cross. It did not order an existing one removed. If he wants the same answer
  here it is his to say: the removal would take ChatUpdateWhere, the optional where of
  ChatRepository.update and of its fake, chat.repository.e2e.ts:295 and part of the list case after
  it. — removal touches: If dropped: the second argument at line 65, ChatUpdateWhere and the `where`
  parameter in chat.repository.ts, recordChatWrites and keepWhere in the fake, and their e2e cases.
  C5 goes with it.

- C7 [chat-flows] application/core/chat/use-cases/reply-to-message.use-case.ts:123 — L11.4,
  b045bb4956, by the owner's instruction that an update writes the whole record (part 383). — trunk
  had it: no — class ordinary — The user renames the chat while the assistant is replying and
  summarising, and the reply then stores the chat with its cut context. — needs: A rename at any
  time during a reply's model calls, in a chat whose context is due a cut. The window is as long as
  those calls. — without it (read): The chat as read before the model's calls would be written back
  and the user's rename silently undone. — cost: Source: about 3 lines (the comment and the read in
  cutChat). Tests: about 15 lines inside the case at 439-492. Rule update-takes-the-record-just-read
  states it. — finder: keep; second reader: corrected → keep (harm if removed: silent-wrong-data):
  Keep is right: the window is as long as the model's calls, and writing back the chat read before
  them would silently undo a rename made during the reply.
  'trunkHadIt: no' is not exact. The trunk's cut also read the chat right before its write
  (ChatStore.update: `const chat = yield* getOne(where)`) and wrote the context column alone, so the
  lab adds no query. What changed is why the read matters. The write is now of the whole chat, so
  the read carries the rename, where in the trunk the narrow write protected it. The comment, about
  15 lines of the case at 439-492 and the rule sentence are the lab's.
  The part of the race that stays open, a rename between this read and the write, is a regression
  against the trunk; see missed.

- C8 [chat-flows] application/core/chat/use-cases/ask-message.use-case.ts:100 — Carried from the
  trunk; rewritten in L2.13 and L2.65. Same in retry-message.use-case.ts:78-86 and
  reply-to-message.use-case.ts:152-172. — trunk had it: yes — class fault — The client aborts, or
  SQS refuses the send, after the Run is stored but before its event is sent; or a worker is told to
  stop while it replies. — needs: A client abort or an SQS refusal right after the commit; a worker
  shutdown during a reply. — without it (read): The Run stays queued or started for good, every
  later ask is refused as busy and a retry is refused too, with no error raised. — cost: Source:
  about 25 lines with comments across the three use cases. Tests: about 8 cases, all but C4's from
  the trunk. — finder: keep; second reader: confirmed → keep (harm if removed: stuck-record): The
  trunk had it: `Effect.uninterruptible` on ask and retry, failRunOnRefusal, and the reply
  'Uninterruptible but for the model's calls' (chat-messager.service.ts, chat-replier.service.ts),
  with cases for an interrupt during the insert, during the refusal and during the reply's end.
  Without it a Run is stored queued with no event. ChatPolicy.ensureNoActiveRun then refuses each
  ask and RunRetry each retry with a 409, and nothing ends that Run: docs/knowledge/database.md:358
  says a Run no worker settles stays active and its chat queued. No error is raised.

- C9 [chat-flows] application/core/chat/use-cases/reply-to-message.use-case.ts:82 — Carried from the
  trunk; L2.69 (OWNER) and L2.77 (OWNER) gave it its shape `withRun`, L11.4 its domain unit
  run-pickup.ts. — trunk had it: yes — class fault — A worker dies in the middle of a reply and its
  event is delivered again, or SQS delivers one event twice. — needs: A worker crash or timeout, or
  a duplicate delivery, both of which SQS allows. — without it (read): A chat busy for good after a
  crash. On a double delivery without the first write's status condition, two model calls would be
  made and billed. — cost: Source: about 35 lines (withRun, the pickup, the conditions). Tests:
  about 170 lines of race cases (568-606, 832-860, 862-888, 890-940, 942-966) and rivalWriter, all
  renamed from the trunk. — finder: keep; second reader: confirmed → keep (harm if removed:
  stuck-record): The trunk had each part: ChatAggregator.start failed a Run found started ('was left
  by a worker that died, so it fails as it is read'), RunStore.update wrote under the status read,
  and complete ran in transaction.run.
  The race cases are the trunk's too: chat-aggregator.service.test.ts:154, and
  chat-replier.service.test.ts:592, 624, 652 and 707. The lab carried and renamed them.
  A crashed worker or a second delivery is an ordinary SQS fault. Without the abandon the chat stays
  busy for good. Without the start's condition two deliveries could both ask the model and be billed
  twice.
  Two of the carried cases hold nearly the same race, a Run finished during the reply (568-606 and
  832-860). They sat in two test files of the trunk and now sit in one, so one could go as a
  duplicate, not as an unlikely case.

- C10 [chat-flows] application/core/chat/domain/chat/chat.model.ts:42 — L11.15 (REVIEW) wrote this
  doc; L11.9 (REVIEW), 3ccdac0731, made the read it explains, and also touched message.model.ts and
  run-pickup.ts's docs. L11.9 repairs a gap opened by L2.46 (OWNER). — trunk had it: partly — class
  freak — A failed Run of the same message is dated later than the queued one, so 'the newest Run'
  is not the one waiting to be answered. — needs: Two overlapping retries with one failing in the
  gap, or two api instances whose clocks differ by more than the time from a failure to the user's
  retry. — without it (read): The worker logs 'reply skipped' at Info and acknowledges the event;
  the Run stays queued and every later ask or retry of the chat answers 500 until repaired by hand.
  The lab's research ran this on the commit before the fix (later-failed-run.md, section 3); I did
  not repeat it. — cost: In this area about 3 doc lines. Outside it: about 9 lines in
  message.repository.ts:65-72, buildNewestFirst in kernel/data/data-entity-order.ts, and one e2e
  case of three rows. — finder: keep; second reader: corrected → keep (harm if removed:
  stuck-record): Keep is right. The trunk found the active Run by its status (`runs.getOne({
  ...where, status: activeRunStatuses })` in ChatAggregator.start). 3c81071fb9 (L2.46) replaced that
  by the message's newest Run, and 3ccdac0731 (L11.9) restored it as an order. Without it the worker
  fails RunNotFoundError, logs 'reply skipped' at Info and acknowledges the event; the Run stays
  queued and each later ask or retry dies on the index.
  The doc cost is undercounted. Besides chat.model.ts:42-43 and message.model.ts,
  docs/knowledge/glossary.md:129-130 and 138-139 and docs/knowledge/database.md:157-158 explain it.
  The e2e case of three rows (message.repository.e2e.ts, 'reads a user's message with its active
  Run, not with a failed one dated later') is about 47 lines, one row staging a clock ahead and one
  a rival retry.
  The order's source should stay. The clock and rival wording and two of the three rows could go, as
  any one row holds the order. — removal touches: If the owner wants less text, the sentence at
  chat.model.ts:42-43 can go alone.

- C12 [chat-flows] application/core/chat/domain/run/run-factory.ts:28 — Removals by the lab: L2.6
  with L2.10 (the status table), L2.27 (OWNER) (the second read before a summary), L11.13 (OWNER)
  (the typed error for a chat gone between a read and its write, which L11.4 had added). — trunk had
  it: yes — class rare — A Run moved to a status it cannot reach; a chat or its messages changed
  between the reply and its summary. — needs: A bug in a caller for the first; a delete during the
  reply's model call for the second. — without it (read): Nothing is lost by the removals. The one
  cost is that a chat deleted during a reply that calls for a cut is billed one summary before the
  flow dies, stated in L2.27's message. — cost: Removed: run-move.ts (53 lines) and its test (98
  lines), RunStatusInvalidError, one chat read and one messages read per cut, and the controller's
  case of a rename lost to a delete (22 lines). — finder: keep; second reader: corrected → keep
  (harm if removed: none-loud-error): The three removals are real: run-move.ts deleted in dbd8bd788e
  (L2.6) with RunStatusInvalidError, the summary's second read of the chat and messages gone with
  9f73d60f51 (L2.27), and the typed error of a missed chat update gone in 28a586c24a (L11.13). The
  last was not the trunk's: its repository died on a missed write, so that is the lab undoing its
  own L11.4.
  Nothing is lost: RunFactory's moves take only the variant they may leave, so tsc refuses an
  illegal one.
  The list leaves out the one removal that does lose something, the chat's update of its changed
  columns alone. See the first line of missed.

- D6 [chat-data] application/core/chat/infra/data/chat.repository.ts:22 — Trunk's handling, reshaped
  by L11.4 (b045bb4956) into `ChatUpdateWhere`. Do not count it as the lab's addition. — trunk had
  it: yes — class rare — The user renames a chat in the milliseconds between the title job's last
  read of the chat and its write. — needs: A rename call inside that window. The web has no rename
  (lab.md:5559), so only an API caller can do it. — without it (read): The automatic title silently
  replaces the user's new one; one title is billed. — cost: Source: the 2-line type and a `where?`
  in about 8 places of chat.repository.ts, one argument in title-chat.use-case.ts:65. Tests: 16
  lines in chat.repository.e2e.ts:295-309, about 38 in title-chat.use-case.test.ts:148-183, a
  `where` kept by the recorder in chat-repository.test-fake.ts. — finder: unsure; second reader:
  corrected → keep (harm if removed: silent-wrong-data): The trunk had this condition with the same
  outcome: ChatTitleGenerator.title updated with `title: Option.none()` in the where, the write died
  on a miss, and an e2e case held it. It is not the lab's addition. Without it a user's new title is
  silently replaced by the automatic one, with a 200 to the user and no log line, which the standard
  lists as a reason to keep. The window is one read followed at once by one write
  (title-chat.use-case.ts:64-65), and only an API caller can rename, as the web has only the
  generated client method. The cost is small: one type, one argument, two cases. The owner's words
  pull the other way (part 388: such a where solves nothing; parts 425 and 430: no guard). So
  dropping it would be his choice, but it would remove trunk behaviour rather than lab waste. —
  removal touches: ChatUpdateWhere and the `where` parameter of ChatRepository.update and of its
  fake, title-chat.use-case.ts:63-65 (the read keeps its condition), the two cases, the sentences of
  D4.

- D7 [chat-data] application/core/chat/infra/data/chat.repository.ts:87 — L11.4 (b045bb4956), on the
  owner's word (part 383). The cost was accepted in parts 425 and 430; the guard drawn as L11.14 was
  never built. — trunk had it: yes — class rare — A rename and a reply's context cut (or the
  automatic title) of one chat cross within milliseconds. — needs: Two writers of one chat, each
  reading before the other's write commits. — without it (read): With the trunk's form each write
  touches its own column and both survive, with no guard and no retry. — cost: The lab's form is
  simpler to call (a whole model in and out). It does cost the re-read right before the cut's write,
  `cutChat` in reply-to-message.use-case.ts:123-127; the trunk's ChatStore.update also read first. —
  finder: keep; second reader: confirmed → keep (harm if removed: unknown): This is a removal by the
  lab. The trunk wrote `.set(Struct.pick(set, ChatStatement.setColumns))` over the changed fields
  alone, and its e2e case 'update writes only the fields it sets, keeping a title written since the
  read' held it. The lab writes the whole row (chat.repository.ts, updateOne), so two crossing
  writers undo each other silently. All three callers read right before writing:
  user-chat-controller.ts:119-120, reply-to-message.use-case.ts:125-126 and
  title-chat.use-case.ts:64-65. The two losses differ. A lost title is lost for good. A lost context
  cut should be made again by a later reply over the limit, at the price of another summary call
  (read, not run). The owner accepted this in parts 425 and 430 after being told the trunk had no
  such loss. There is nothing to remove. — removal touches: Nothing to remove. Going back would mean
  an update that takes the changed fields, against parts 383 and 387.

- D8 [chat-data] application/core/chat/infra/data/chat.repository.ts:91 — L11.13 (OWNER),
  28a586c24a, parts 408 and 431. — trunk had it: yes — class rare — A chat's update finds no row, as
  the chat was deleted or titled since it was read. — needs: A delete or a rename in the
  milliseconds between a read and its write. — without it (read): With no check the update would
  report success while writing nothing, a silent miss. — cost: 4 source lines. The round itself made
  the area smaller: 65 lines added, 85 removed over 8 files, with one controller case (22 lines)
  gone. — finder: keep; second reader: confirmed → keep (harm if removed: silent-wrong-data): The
  trunk's ChatRepository.update had the same `Effect.filterOrFail((rows) =>
  Arr.isReadonlyArrayNonEmpty(rows))` with DbQuery.orDie. L11.13 restored it in place of L11.4's
  typed error, on the owner's parts 408, 431 and 432. Without the check, a rename of a chat just
  deleted would answer 200 with a chat that does not exist. It is four lines, and it is the form the
  owner asked for. — removal touches: Nothing.

- D9 [chat-data] application/core/chat/infra/data/run.repository.ts:73 — Trunk's handling, reshaped
  by L2.27, L3.8 and L11.4. Do not count it as the lab's addition. — trunk had it: yes — class fault
  — Two writers move one Run: a second delivery of the same event, or a send SQS reported refused
  but had accepted. — needs: Callers pass the status they read: queued for a refused send in the ask
  and the retry; the read status for the start; started for the completion and for the failure. It
  matters when SQS delivers an event twice or after its 15-minute visibility timeout while the first
  worker still runs, or when a send fails on the wire after SQS took it. — without it (read): Two
  deliveries that both read the Run queued would both start it and ask the model twice, two billed
  calls and possibly two replies; a late failure could be written over a Run that is being answered.
  — cost: Source: the 3-line RunUpdateWhere and one argument in each of five calls. Test support the
  lab added for the trunk's own cases: the `guard` option of recordRunWrites (about 4 lines in
  chat-repository.test-fake.ts:146), in place of the trunk's wrapper. — finder: keep; second reader:
  corrected → keep (harm if removed: wrong-charge): Trunk's handling (RunStore.update by id and
  status), correctly not counted. The harm without it is worse than the item says; I ran two
  deliveries that both read the Run queued, on my own Postgres.
  - With the where: one succeeds, the other dies, billed 1, and the chat's messages list normally.
  - With the where dropped from every Run update: both succeed, billed 2, and two assistant messages
  are stored while the Run names only one. MessageRepository.select of that chat then dies with a
  SchemaError ('Expected object at [1]["run"]'), so the chat's messages can no longer be listed.
  Keep the condition in every caller. — removal touches: Nothing.

- D10 [chat-data] kernel/data/chat/run.table.ts:89 — Trunk's handling. The lab changed only the
  status names (queued/generating/done became queued/started/completed). Do not count it. — trunk
  had it: yes — class rare — Two asks or retries of one chat overlap, and both saw no active Run. —
  needs: Two calls of one user within milliseconds. — without it (read): Two active Runs in one
  chat: two replies at once and two billed calls. — cost: 3 source lines. The lab added one e2e case
  for a list with a second active Run (run.repository.e2e.ts:236-248, about 13 lines), for a list
  insert no production code makes. — finder: keep; second reader: confirmed → keep (harm if removed:
  wrong-charge): runs_chat_id_active_index, the plain insert that dies on it, and its 500 are the
  trunk's; the lab's diff of run.table.ts only renames statuses. DbTransaction's diff is doc text
  alone. The probe of D1 shows the index refusing an ask as a loud defect. The one lab addition here
  is the list case at run.repository.e2e.ts:236-248. It stages two active Runs in one insert that no
  production code makes, repeats what line 183 holds for one record, and can go with D3. — removal
  touches: Nothing for the index. The list case at run.repository.e2e.ts:236 could go with D3.

- M7 [modules] application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:184 —
  L4.163 (6e0f0d497f), review finding HS1. — trunk had it: partly — class ordinary — A usage is
  timed before its period is read, so the first usage of a period falls just before that period's
  start and is left out of the period's sum. — needs: Only that the two lines in
  user-llm-usage-meter.ts (67 and 78) are swapped, and that the clock moves by a millisecond between
  them. — without it (read): If someone swapped the lines, the first request of a period could go
  uncounted with no error. — cost: Test: about 3 lines (the clock step in the `select` double and
  two expected times). No extra source line. — finder: keep; second reader: confirmed → keep (harm
  if removed: silent-wrong-data): Ordinary, not rare: it is the first usage of every period. The
  trunk had the same order in code (periods.getCurrent, then usages.create, which minted the id and
  time) but its test left createdAt out of the comparison, so a swap stayed green.
  Shown in my copy: with generateMinted moved above periods.getCurrent, two cases of
  user-llm-usage-meter.test.ts fail and six pass. With such a swap the usage's createdAt falls
  before its period's startedAt, and UserLlmUsageCalculator sums only `createdAt >=
  period.startedAt` (user-llm-usage-calculator.ts:27-30), so the spend is missed by the limit with
  no error. It costs about three test lines and no source.

- M8 [modules] application/generic/identity/__tests__/services/identity-authenticator.test.ts:169 —
  L6.5 (e3b67266bc); the commit names the wrong body it catches: 'a dead read that registers'. —
  trunk had it: partly — class fault — The database fails while a returning browser is being
  recognised. — needs: One failed database read during a visit. — without it (read): The code has no
  line for this case. The test only stops a later change from registering a new user on a failed
  read, which would silently replace the browser's secret and cut the user off from their chats. —
  cost: Test only: 18 lines (169-186). — finder: keep; second reader: confirmed → keep (harm if
  removed: lost-data): Fault class: one failed database read during a visit. No source line exists
  for it: recognise catches IdentityUnknownError alone (identity-authenticator.ts:66), as on the
  trunk. The 18-line test (169-186) is new in L6.5.
  Without the test nothing changes today. It stops a later wider catch from registering a new user
  on a failed read and answering a new secret, which would cut the browser off from its chats with
  no error. Read from the code; I ran no such mutation.

- M9 [modules] application/supporting/usage/infra/data/llm-price.repository.ts:56 — L4.162
  (15fb83128c), which removed LlmPriceStore. — trunk had it: yes — class freak — A price row
  disappears between the refresh's list and its update. — needs: Someone deletes a price row by hand
  during a refresh. No code deletes prices. — without it (read): This is the state the lab left: one
  query fewer per changed price and the same loud result. — cost: Zero now. The lab took out one
  extra read per price, one error branch and its comment. — finder: keep; second reader: confirmed →
  keep (harm if removed: none-loud-error): A removal by the lab, correctly listed for the record.
  The trunk's LlmPriceStore.update called getOne for each price before writing it and could fail
  LlmPriceNotFoundError, which the refresher made a defect ('A row gone between the list and its
  update is a lost race, which no caller settles').
  The lab updates by id. An update that returns no row dies through filterOrFail and DbQuery.orDie
  (llm-price.repository.ts:59-67), a check the trunk's repository already had. The result is as
  loud, with one query fewer per changed price. LlmPriceNotFoundError itself stays, as the meter's
  fallback to default prices needs it. Nothing to remove.

- P10 [packages-kernel] packages/aws/queue/queue-error.ts:3 — L8.5, from finding packages-4 (lab.md,
  the table of what an operator sees). — trunk had it: partly — class fault — A send to SQS fails,
  and the log and the stored text of the failed Run should say which queue it was. One doc line adds
  that a send that timed out may have arrived all the same. — needs: SQS failing or timing out on a
  send, which does happen in production. — without it (read): Per L8.5's commit the stored text and
  the log said `QueueError: ` with an empty text and only the cause below it. — cost: Source: about
  9 lines, one of them the doc line on the timed-out send. Tests: 1 assertion. — finder: keep;
  second reader: confirmed → keep (harm if removed: unknown): The trunk's QueueError had only
  `cause` and so an empty message; the lab adds `queue` and a text. A failed send to SQS is an
  ordinary production fault, and the text is what the log and the stored failure show. Without it
  nothing is lost, only the queue's name in that text. It handles no window. The doc line on a send
  that timed out states a fact and has no code behind it.

- P11 [packages-kernel] packages/aws/queue/__tests__/queue-poll.test.ts:246 — L8.6, tests alone,
  from the L5 audit's unit on packages (lab.md:359, `tests for three poll limits`). — trunk had it:
  partly — class ordinary — The poll's own limits: ten batches at once, five seconds at most between
  failing receives, and a failed message given back for the queue's own visibility. — needs: A full
  queue, an SQS that is down for some seconds, or a handler that dies. None needs a race. — without
  it (read): The same runtime behaviour, with those numbers held by no test. — cost: Tests: about 75
  lines. No source. — finder: keep; second reader: confirmed → keep (harm if removed: unknown): The
  three cases (queue-poll.test.ts:246, :274, :294) are new in L8.6 over limits the trunk already
  had: batchesInFlight, receiveRetry, and the hide for the queue's own visibility. They cover a full
  queue, an SQS outage and a handler that dies, all ordinary or fault cases. No runtime effect if
  removed; only the numbers would be held by no test.

- P12 [packages-kernel] packages/aws/queue/queues.ts:274 — L8.7, from finding packages-10 of the L5
  audit (`a typed error for a case that cannot come`). — trunk had it: yes — class freak — A worker
  Lambda's variable names a queue that passed the list of allowed names and is yet not found in the
  same list. — needs: It cannot happen: `Config.Literals` has already refused any other name. —
  without it (read): The trunk's version gave a typed configuration error for the same unreachable
  case. — cost: Source: 2 lines fewer than the trunk, with a one-line comment. — finder: keep;
  second reader: confirmed → keep (harm if removed: none-loud-error): The reverse direction. The
  trunk mapped the unreachable miss after `Config.Literals` to a typed ConfigError through
  `Effect.mapError`; the lab replaced it with `Effect.orDie` and a one-line comment
  (queues.ts:274-275), and dropped the ConfigProvider import. It is simpler and dies, as the owner's
  standard asks.

- P13 [packages-kernel] packages/aws/queue/queue-poll.ts:140 — Before the lab; git blame gives
  341ef8c23a for most of the loop. Not the lab's addition and not counted. — trunk had it: yes —
  class fault — The loop hides a batch again every 10 seconds while it is handled, retries a failed
  receive, logs entries SQS refuses, and dies if the queue reports no visibility. — needs: A long
  handling, a stopped process, an SQS outage, or a refused entry. — without it (read): Messages
  would stay hidden for the queue's full visibility after a stop, and a failed receive would end the
  loop. — cost: None added by the lab. — finder: keep; second reader: confirmed → keep (harm if
  removed: stuck-record): The lab's diff of queue-poll.ts touches only P1's line and the doc of
  `poll`. `keepHidden`, `receiveRetry`, `logRefused` and the missing-visibility defect are the
  trunk's, so they are not counted. Without the re-hide loop, a message whose developer process was
  stopped would stay hidden for the queue's full visibility.

- P14 [packages-kernel] kernel/llm/llm-call.ts:28 — Before the lab: the lead on retry-after. Not the
  lab's addition and not counted. — trunk had it: yes — class fault — The provider asks to wait, and
  the app waits that long, or gives up when the wait is over 30 seconds. — needs: A rate limit or an
  overloaded provider, which happens under normal load. — without it (read): The app would retry too
  early, or a wait would outlast the handling. — cost: None added by the lab. — finder: keep; second
  reader: confirmed → keep (harm if removed: unknown): `getRetryAfter`, `isRetryableSoon` (at most
  30 s), `isWorthRetrying` and `retrySchedule` stand unchanged in 4e31a77c48:kernel/llm/llm-call.ts.
  It is the trunk's own and serves rate limits and overload, which are ordinary.

- A1 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:315 — L7.17 (REVIEW), findings D1,
  D2 and HW4 of L7's build review (research/l7/scripts-build-review.md). It corrects L7.11, whose
  text said git meets every change made during the reset. — trunk had it: no — class freak —
  Somebody changes the worktree during the seconds its stage is being reset, after its removal was
  confirmed. — needs: The removal is already confirmed, the reset is running, and in that time
  someone adds a file, adds a worktree inside the tree, or commits on a detached HEAD. A plain late
  file is met by git anyway, so real harm also needs an ignored folder, or
  `status.showUntrackedFiles=no`, or a detached HEAD. — without it (shown): Late file under default
  git config: `fatal: ... contains modified or untracked files`, exit 128, file kept. Worktree added
  in an ignored folder: git deletes it with its uncommitted file, exit 0. File hidden by the user's
  config: deleted, exit 0. Commit on a detached HEAD: the tree is removed, the report names the
  older commit, and the new one stays as a dangling object until git gc prunes it. — cost: Source:
  about 3 lines (:315-316) and 3 lines of the interface doc. Tests: 69 lines
  (remove-worktree.command.test.ts:408-430, :432-477) plus the third block of expected calls in the
  first case. Support: the script-of-answers form of recordSpawner (about 10 lines), used only by
  these cases and A2's. Docs: one clause in tooling.md:374-376. Git's reads run three times in a
  removal. — finder: unsure; second reader: corrected → keep (harm if removed: lost-data): New in
  the lab: trunk's `remove` had no check between the reset and `git worktree remove`. The harm is
  real and silent. In my scratch repositories (git 2.54), a worktree added in an ignored folder was
  deleted with its uncommitted file, exit 0. An untracked file hidden by
  status.showUntrackedFiles=no was deleted too, exit 0. A late commit on a detached HEAD became a
  dangling commit. A plain late file, or a nested tree in a folder git does not ignore, is refused
  loudly with exit 128. Two corrections. First, the 'ignored folder' is this project's own layout:
  .gitignore:44 ignores `.claude/worktrees`, so a nested agent's worktree is exactly the case git
  deletes without a word. Second, the check stands after both the prompt and the reset, so it covers
  the prompt's window as well; if A2 goes, this one check still catches everything git would delete.
  I ran that: with A2 and A3 taken out, a nested worktree added during the reset was still refused
  and kept. That makes it rare rather than freak, and its loss is uncommitted work. The source costs
  one call and one comment (worktree.service.ts:315-316). The waste is in its tests (:408-477, 69
  lines), which one case could replace. Taking out A1 alone turns 6 of 131 scripts cases red. —
  removal touches: worktree.service.ts (remove hands back the worktree read earlier), the two table
  cases, the expected calls of the first case, tooling.md. No signature changes if only this check
  goes.

- A9 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:138 — L7.8, finding D1 of the third
  plan's review; the owner's '1. ok' in part 399, asked as a loss of data in today's code. — trunk
  had it: no — class rare — A worktree nested inside another was added with a path typed in another
  letter case, on a Mac disk that ignores case, so the outer tree's removal does not see it. —
  needs: One `git worktree add` typed in another case, and that tree nested in the one removed. A
  lasting state, not a race. The review found no worktree of this repository listed that way. —
  without it (shown): Exit 0, with the inner worktree and its uncommitted files deleted (the lab's
  scratch run in L7.8). My probe shows git itself deletes a nested worktree in an ignored folder
  without a word. Two smaller faults: a tree so listed is refused by its own removal, and its
  PORT_BASE moves on a rerun. — cost: Source: about 12 lines and a 5-line comment (:138-158 less
  A4's part). Tests: 39 (:232-270) + 23 (:322-344) + 23 (create-worktree:94-116). It opened the
  regression A4 repairs. — finder: keep; second reader: confirmed → keep (harm if removed:
  lost-data): New in the lab; trunk compared git's paths as printed. It is a lasting state, not a
  race. My scratch run confirms the harm: `git worktree remove` deletes a worktree nested in an
  ignored folder together with its uncommitted file, exit 0, so this comparison is the only thing
  that stops it. Such a folder is this project's layout (.gitignore:44). The owner said yes to
  exactly this (part 399, answer 1). The NotFound arm at worktree.service.ts:149 belongs to it:
  without it, one hand-deleted worktree would stop every command that lists. The letter-case run
  itself is the lab's; I did not repeat it.

- A13 [apps-runtime-scripts] scripts/worktree/worktree-policy.ts:37 — L7.9: a locked tree (part 274,
  answer 13) and a folder git does not list (a loss of data by the Shape); L7.10: untracked files
  whatever git's config; L7.12: MAKEFLAGS. — trunk had it: no — class ordinary — The tree given is
  locked by an agent, belongs to another repository, hides untracked files by the user's git
  setting, or make's line carries STAGE=<other>. — needs: One wrong argument, a setting or a lock
  that simply stands. No race and no overlap. — without it (shown): Locked: its stage is reset, then
  git refuses with exit 128 (git's refusal shown). Hidden untracked file: git deletes it with exit 0
  (shown). Another repository's folder: that folder's own `make reset` runs. STAGE=<other>: another
  tree's stage is destroyed. The last two are read from L7.9's and L7.12's messages. — cost: Source:
  about 45 lines with the two errors. Tests: about 90 lines, most of them rows of one table. —
  finder: keep; second reader: confirmed → keep (harm if removed: lost-data): Not handling of an
  unlikely case: one wrong argument, a standing lock, a git setting or a STAGE on make's line is
  enough. The trunk had none of the four. In my runs git deleted a hidden untracked file with exit
  0. A locked tree is refused by git only after the reset, exit 128. `MAKEFLAGS=-i` turned a failed
  reset into exit 0. The other-repository and STAGE=<other> outcomes are read from L7.9's and
  L7.12's messages. This is what the command is for, and the owner's answer 13 covers it.

- A14 [apps-runtime-scripts] apps/queues/chat/reply-to-message.handler.ts:24 — L2.46 (OWNER): the
  reply starts from the user's message, so its first read can miss the message. — trunk had it:
  partly — class fault — The user deletes the chat while its message is still in the queue, or the
  queue delivers the event again after the delete. — needs: A delete between the ask and the
  worker's pickup, seconds under load, or a redelivery. — without it (guessed): The handler would
  fail with a typed error in place of ending; how the consumer's types and redelivery take that I
  read only from the handler's doc, not from a run. — cost: Source: 1 line. Tests: one row of 6
  lines. The rename kept the table's size about even. — finder: keep; second reader: corrected →
  keep (harm if removed: none-loud-error): The 'without it' part was a guess; it is a compile error.
  `QueueHandlers.handle` takes `(message) => Effect.Effect<unknown, never, RH>`
  (packages/aws/queue/queues.ts), so an uncaught MessageNotFoundError does not typecheck and some
  arm is required. Were it a die, the end would be a logged defect and redeliveries until the
  dead-letter queue, for something a user does by plain use: deleting a chat while its message waits
  in the queue. The trunk ended the same case as RunNotFoundError with the same 'reply skipped'
  line; since L2.46 the first read is of the message, so the tag changed. One line and one table
  row, needed.

- A15 [apps-runtime-scripts] apps/api/__tests__/chat/chat.handler.test.ts:177 — L10.13, finding
  apps-1 of L5's pass; the owner's 'ok' in part 274, answer 16. — trunk had it: no — class rare — A
  user sends a text of 10,001 to 20,000 emoji, which the contract allows and the api refused. —
  needs: More than ten thousand emoji in one message. — without it (read): 400 with a sentence
  naming the limit: loud, and nothing lost. — cost: Source: no more code, isMaxCodePoints in place
  of isMaxLength, plus one comment line. Tests: 21 lines for the emoji case and a 7-line row. Docs:
  a roadmap item on the title's count. — finder: unsure; second reader: corrected → keep (harm if
  removed: none-loud-error): It is no handling of an unlikely case but a constraint swapped one for
  one: `isMaxLength(20_000)` became `isMaxCodePoints(20_000)`. The published contract carries
  maxLength 20000 and the web's generated client already checks code points, so the api refused with
  400 what its own client had accepted. The source costs no code beyond one comment line, and the
  owner chose it (part 274, answer 16). Without it the result is a loud 400 and nothing is lost, but
  the server and its contract disagree. Only the 21-line case at chat.handler.test.ts:177 and the
  20,001-emoji row could be judged too much, and they are what tells the right limit from a wrong
  one.

- A16 [apps-runtime-scripts] scripts/worktree/worktree.service.ts:301 — L7.5, the owner's '1 ok' in
  part 285. — trunk had it: yes — class ordinary — A worktree's reset would recreate the one shared
  floci container and empty every tree's stage, as its Alchemy pins another image or its settings
  differ. — needs: A worktree on another Alchemy version than the running container, which happens
  around each version bump. — without it (read): Every tree's local stage could be emptied (read by
  the lab in Alchemy's Floci.ts, not run). — cost: A removal of code: L7.5 took out 79 source and
  144 test lines and added 15 and 27. What stays is one entry of env and a 4-line comment. — finder:
  keep; second reader: confirmed → keep (harm if removed: lost-data): The trunk had the handling,
  and more of it: ensureFlociImage, buildFlociImage with its regular expression, `docker inspect`
  through readUnchecked, and FlociImageMismatchError. The lab deleted all of that and passes
  ALCHEMY_FLOCI_EXTERNAL=1, on the owner's '1 ok' (part 285). Not an addition of the lab. Without
  the variable a removal could recreate the shared container and empty every tree's stage; that is
  read from the code's comment and L7.5, not run.

- A17 [apps-runtime-scripts] apps/e2e/api/chat.e2e.ts:102 — None: both cases stand on the trunk; the
  lab only renamed what they call (L2, L10.14, L10.15, L10.27). — trunk had it: yes — class rare —
  One user sends two asks, or two retries, of one chat at the same moment. — needs: Two overlapping
  calls of one user, which the UI is to block. — without it (read): The behaviour stays (the index
  on the active Run); only its proof goes. — cost: About 95 test lines, all the trunk's. — finder:
  keep; second reader: confirmed → keep (harm if removed: none-loud-error): Trunk's
  apps/e2e/api/chat.e2e.ts holds both cases under the same titles (:92 'of two concurrent asks of
  one chat ...', :277 'of two concurrent retries of one failed chat ...'). The lab's diff there only
  renames endpoints and statuses and reads the Run without an Option. Not an addition of the lab.
  Removing them changes no behaviour; the index on the active Run stays.

## Refuted or corrected by the second reader

- C2: corrected → remove-candidate: The case, the cost and the verdict stand; two facts need
  correcting.
  1. The trunk had the behaviour without any code: its chat read and its limits ran outside the
  uninterruptible inner ask, so an abort there cancelled. The pipe is the lab's price for moving the
  limits into the use case (70cc2af9ba, L2.67). Removing it drops a behaviour the trunk had.
  2. The window is even less reachable when deployed. The api is a Lambda, and the interrupt its
  code speaks of is the invocation's deadline (runtime/apps/api.app.ts, runAsRequestRoot:
  'Interruptible, so the invocation's deadline still ends it'). That a browser's abort does not
  reach a Lambda handler is general knowledge, not checked here. The case is then real mainly for
  the Bun process of a local run.
  Without the pipe the ask runs on, is stored, sent, answered and billed once, as for an abort a few
  milliseconds later. Nothing is stuck, lost or charged twice. The outcome is quiet, not a loud
  error, but it is the answer the user asked for. One side effect (read): a hung limits read could
  no longer be ended by the deadline's interrupt, but the chat's read just before it already cannot.
  My probe without the two pipes: exactly the 4 cases named fail, 197 pass. The sentence in
  .claude/rules/effect/errors.md:98-101 and the clause 'and a step before the first write' at
  :102-104 would go. The rule's clause on a long outside call stays, as the reply uses it
  (reply-to-message.use-case.ts:121).

- C5: corrected → remove-candidate: The test and the prose can go and the behaviour stays. My probe
  without the write's condition: two cases fail, this one and the ordinary title case
  (title-chat.use-case.test.ts:26), so the condition is held elsewhere. chat.repository.e2e.ts:295,
  'where the chat is untitled dies on a titled one', holds the die on Postgres.
  The doc cost is undercounted. Besides title-chat.use-case.ts:30-33 and
  apps/queues/chat/chat-initialized.handler.ts:9-11, docs/knowledge/database.md:297-304 tells the
  same case: a rename between the title's read and write, the die, the redelivery, the second billed
  title, and a rename whose chat is deleted 'in that same moment'. That is about 5 lines. The trunk
  had a shorter form of the same story there ('a rename landing between its read and its write wins,
  and the title's handling dies and fails'), so only part of it is the lab's. The test case is new
  in b045bb4956 (L11.4) and was reworded in 28a586c24a (L11.13).

- C6: corrected → keep: The facts are right: the trunk had it (chat-title-generator.service.ts,
  `chats.update({ title }, { id, title: Option.none(), userId })`, read and written under that
  where), so it is not the lab's addition.
  I settle the open verdict as keep. The write's condition is one argument at
  title-chat.use-case.ts:65. Without it a user's rename landing in the milliseconds between the read
  and the write is replaced by the generated title with no error. That is stored data silently
  wrong, which the standard keeps, where every remove-candidate ends in a loud error or loses
  nothing.
  The owner's 'we don't need it' (parts 425 and 430) answered whether to build a new guard for a cut
  and a rename that cross. It did not order an existing one removed. If he wants the same answer
  here it is his to say: the removal would take ChatUpdateWhere, the optional where of
  ChatRepository.update and of its fake, chat.repository.e2e.ts:295 and part of the list case after
  it.

- C7: corrected → keep: Keep is right: the window is as long as the model's calls, and writing back
  the chat read before them would silently undo a rename made during the reply.
  'trunkHadIt: no' is not exact. The trunk's cut also read the chat right before its write
  (ChatStore.update: `const chat = yield* getOne(where)`) and wrote the context column alone, so the
  lab adds no query. What changed is why the read matters. The write is now of the whole chat, so
  the read carries the rename, where in the trunk the narrow write protected it. The comment, about
  15 lines of the case at 439-492 and the rule sentence are the lab's.
  The part of the race that stays open, a rename between this read and the write, is a regression
  against the trunk; see missed.

- C10: corrected → keep: Keep is right. The trunk found the active Run by its status (`runs.getOne({
  ...where, status: activeRunStatuses })` in ChatAggregator.start). 3c81071fb9 (L2.46) replaced that
  by the message's newest Run, and 3ccdac0731 (L11.9) restored it as an order. Without it the worker
  fails RunNotFoundError, logs 'reply skipped' at Info and acknowledges the event; the Run stays
  queued and each later ask or retry dies on the index.
  The doc cost is undercounted. Besides chat.model.ts:42-43 and message.model.ts,
  docs/knowledge/glossary.md:129-130 and 138-139 and docs/knowledge/database.md:157-158 explain it.
  The e2e case of three rows (message.repository.e2e.ts, 'reads a user's message with its active
  Run, not with a failed one dated later') is about 47 lines, one row staging a clock ahead and one
  a rival retry.
  The order's source should stay. The clock and rival wording and two of the three rows could go, as
  any one row holds the order.

- C12: corrected → keep: The three removals are real: run-move.ts deleted in dbd8bd788e (L2.6) with
  RunStatusInvalidError, the summary's second read of the chat and messages gone with 9f73d60f51
  (L2.27), and the typed error of a missed chat update gone in 28a586c24a (L11.13). The last was not
  the trunk's: its repository died on a missed write, so that is the lab undoing its own L11.4.
  Nothing is lost: RunFactory's moves take only the variant they may leave, so tsc refuses an
  illegal one.
  The list leaves out the one removal that does lose something, the chat's update of its changed
  columns alone. See the first line of missed.

- D1: corrected → remove-candidate: The class (freak) and both outcomes hold; I ran them. Probe: the
  real use cases and repositories on my own Postgres 18, with a failed Run dated 5 s after the
  queued retry.
  - As built: an ask while the Run waits dies on the unique index. The worker succeeds (billed 1).
  The chat still shows failed, a retry is accepted, and the worker replies again (billed 2).
  - With 3ccdac0731's source reverted: the worker ends in RunNotFoundError, which the handler logs
  at Info and acknowledges. A redelivery does the same, the Run stays queued, billed 0, and every
  later ask or retry dies (UniqueViolation).
  So without the code the result is not simply 'a loud error': the first sign is one Info line, then
  the chat is blocked for good, with nothing stored lost and nothing billed.
  The trunk had the outcome through its worker's read: ChatAggregator.start read the Run by user
  message and `status: activeRunStatuses`. A plain revert therefore leaves the lab worse than the
  trunk in this one state. Restoring the trunk's form (the reply reads its Run by message and active
  status) avoids that for one more query. By reading the trunk, it would also reach the double bill
  on a further retry.
  Reach: the active Run is always a retry's. It needs a clock ahead by more than the time from
  failure to retry, or a retry stalled between dating and inserting its Run while a rival retry is
  stored and fails.
  Corrections to the cost: also chat.model.ts:41-44 and the 'Chat state' entry of
  glossary.md:138-139 (both L11.15). The e2e hunk does not revert cleanly, because L11.15 reworked
  it into three rows; those three rows are the only cases of the 42 in the chat's infra e2e files
  that fail after the revert. The source hunks reverse cleanly and tsc -b printed no error outside
  my probe file.
  The verdict rests on the owner's word that clock and overlapping-retry cases go to the roadmap. He
  should be told that the price is a blocked chat, not a 500 alone.

- D3: corrected → remove-candidate: True that no production code updates a list of chats or Runs: a
  grep of every `.update(` in application/, apps/ and scripts/ finds only single records. The
  half-written list outside a transaction is an operation nobody performs.
  One correction on what to remove. For chats the plain list case (chat.repository.e2e.ts:311) stays
  and holds the order. For Runs, the case at run.repository.e2e.ts:408-433 is the only one that
  writes a list at all (its last `runs.update([newerFailed, older])`). Shorten that one to the plain
  list write rather than delete it, as long as the owner's list form (part 354) stays. The same case
  has a twin outside this area: llm-price.repository.e2e.ts:177.

- D5: corrected → remove-candidate: New in the lab, and the list arm for dates has one reader,
  `prices.update(price, { updatedAt: [price.updatedAt] })` at refresh-llm-price.use-case.ts:58. It
  goes only together with that guard.
  What the first reader missed:
  (1) The lab widened the window itself. The trunk read the stored prices inside the transaction,
  after the page. L4.162 reads them before the page, so the race now spans the network read.
  (2) Without the guard the harm is close to nothing. Two refreshes read the same public page and
  write the same values. Prices differ only if Anthropic changes the page between the two reads, and
  the next refresh corrects that. A hand edit made meanwhile would be overwritten by the next
  refresh anyway, whenever it differs from the page.
  (3) The guard has an ordinary cost of its own, stated in L4.162's message: a row written by hand
  with now() makes every refresh that changes its price die until its time is corrected.
  The refresh is started only by hand (`make llm-prices`); a daily schedule is a roadmap line.
  The cost outside this area is larger than in it: three race blocks at
  refresh-llm-price.use-case.e2e.ts:99-168, three where cases at llm-price.repository.e2e.ts:151-177
  onward, and an 11-line bullet in database.md. I read this and did not run it.

- D6: corrected → keep: The trunk had this condition with the same outcome: ChatTitleGenerator.title
  updated with `title: Option.none()` in the where, the write died on a miss, and an e2e case held
  it. It is not the lab's addition. Without it a user's new title is silently replaced by the
  automatic one, with a 200 to the user and no log line, which the standard lists as a reason to
  keep. The window is one read followed at once by one write (title-chat.use-case.ts:64-65), and
  only an API caller can rename, as the web has only the generated client method. The cost is small:
  one type, one argument, two cases. The owner's words pull the other way (part 388: such a where
  solves nothing; parts 425 and 430: no guard). So dropping it would be his choice, but it would
  remove trunk behaviour rather than lab waste.

- D9: corrected → keep: Trunk's handling (RunStore.update by id and status), correctly not counted.
  The harm without it is worse than the item says; I ran two deliveries that both read the Run
  queued, on my own Postgres.
  - With the where: one succeeds, the other dies, billed 1, and the chat's messages list normally.
  - With the where dropped from every Run update: both succeed, billed 2, and two assistant messages
  are stored while the Run names only one. MessageRepository.select of that chat then dies with a
  SchemaError ('Expected object at [1]["run"]'), so the chat's messages can no longer be listed.
  Keep the condition in every caller.

- M1: corrected → remove-candidate: The case and class hold: freak for a wrong result. The trunk had
  no guard: LlmPriceStore.update wrote `where model` alone. The only production caller is
  refresh-llm-price.command.ts, behind `make llm-prices`; the roadmap's daily run is not built.
  Shown in my own copy of d4a3133a01 on my own Postgres. Without the guard, two refreshes at once
  both succeed and store the listed price. Exactly three e2e cases go red: 'a rival updates one
  while the page is read', 'a rival updates one at the time another was read', and 'two at once that
  raise a stored price'. With the guard, a row whose updated_at holds microseconds makes a refresh
  that changes it die with NoSuchElementError and stay at the old price; without the guard the
  refresh writes it.
  Three corrections.
  1. 'Without' is not always loud. A refresh holding an older page (2010) after a rival stored 3000
  succeeded and left 2010, with no error. That needs Anthropic's page to change between two
  overlapping hand-started runs. It lasts until the next refresh, which nothing schedules, and it
  skews only the internal cost that usages and limits count. The trunk had the same exposure.
  2. The removal is incomplete if it only swaps the loop for `prices.update(update)`. The whole-row
  copy would then be read before the page and written after it with no condition. repositories.md's
  `update-takes-the-record-just-read` (strict) forbids that: 'after any call to the outside and
  inside the transaction where one is open'. So M1 goes together with M2, back to the trunk's order:
  page, then select and write inside the transaction. I ran that form without the guard: the same
  three cases fail, nothing else.
  3. The cost list misses docs/knowledge/roadmap.md:776-779 ('as each has a guard of its own'). The
  commit that removes it must also name the strict rule `concurrent-rule-is-a-guard-in-the-write`
  (writes.md:58), which asks for a guard on state with more than one writer. The owner's word
  settles that, as parts 333 and 350 said ok to the guard. L4.162 also dropped the trunk's case
  'update of a model no row holds dies', pointing to the guard's case instead, so that case must
  come back when the guard's goes.

- M5: refuted → keep: This is not handling of an unlikely case. The two tests hold the documented
  contract of the list overload the owner ordered (parts 324 and 354): 'each of a list in one
  statement ... dies, storing none' (llm-usage.repository.ts:55-57, user.repository.ts:24-25). They
  catch an ordinary coding mistake: e4573dee64 records that an insert of 'a statement each' failed
  its cases on Postgres. They stage no overlap, no clock and no crash, and no source line exists for
  them.
  The first reader is right that no production code inserts a list of users or usages:
  register-user.use-case.ts:28 and user-llm-usage-meter.ts:83 each insert one. So the real question
  is the unused list overloads, which are the owner's own order. If those go, these 11 and 15 lines
  go with them; alone they are not worth a change.
  Nothing is lost in production either way. The foreign key is still proven at
  kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:65, which the trunk had too.

- M6: refuted → keep: This is typing of a value, not handling of an unlikely case: no race, clock,
  crash or odd client input is involved. UserSecretHash (user.model.ts:12-15) makes passing the raw
  secret where its hash belongs a compile error; the trunk's `hash: string` let it compile.
  The run-time part is one `isPattern` on one line, plus a 21-line test. The pattern repeats the
  table's credentials_hash_check, which the trunk had. Without the pattern, a write of a wrong form
  is still refused loudly by the table, and a wrong form on a read would be an unknown identity.
  Digest.digestHex gives lower-case hex, so neither happens.
  The raw secret could not have been stored even on the trunk, since the check refuses anything but
  64 hex digits, so no exposure hangs on the pattern. Dropping the pattern and its test is an
  optional trim of about 22 lines, outside this audit's standard. It would also touch
  database.md:47, which names the brand as a second statement of the hash's form.

- P1: corrected → remove-candidate: The source claim holds. The lab's only code is `Effect.ignore({
  log: 'Warn', message: 'messages not hidden' })` at queue-poll.ts:155; the trunk had only the tap,
  so its outer ignore logged 'The queue delivers the batch again'. The loop's only caller is
  apps/workers/workers.layer.ts:63 (the process entry and the e2e); a Lambda goes through
  consumeQueueMessages with batchSize 1 (queues.ts:170). Shown in my own copy: with the line
  removed, 1 of 14 cases of the file fails and no delete is made, so the batch is redelivered after
  a Warn. The worst I can read from that is a title request sent twice on the developer's key, or
  one reply failed if its user also retried in those seconds. The same redelivery already follows a
  failed delete, which the code accepts. The removal cost is wrong, because the test cannot simply
  go. Since L8.15 this case is the only one that shows WHICH messages a partly failed batch deletes.
  Shown by a mutant that deletes `Arr.take(Messages, done.length)`, that is, deletes the failed
  message (lost for good) and leaves a handled one: 1 of 26 queue cases failed, this one. The case
  `names a batch call's entries by their messages' indexes in the call` (:404) compares ids alone,
  which are positions, and stays green. So the line and the staged hide failure may go, but the
  `receipts` field must stay and the :404 case must also pick `receipts`. Otherwise a silent loss of
  a message is held by no unit test.

- P8: refuted → keep: This is not handling of an unlikely runtime case. Every reason answers as on
  the trunk, and the change is only a match the compiler checks for completeness. The project's own
  rule asks for that form: .claude/rules/principles/choices.md, 'one choice names every case … never
  a default arm, a branch on one case', a library's set included, and a predicate on one case is
  named there as the break. The trunk's one line would therefore be a rule break. Its failure mode
  is also silent: a new retryable reason that means a cut request would be sent up to twice more,
  each perhaps billed, with no log of it. Many reasons in the library are already `isRetryable`. The
  cost is as stated, about 21 net lines, with no test and no helper. If the owner finds 18 `false`
  arms too much, that is a question about the rule's form for a library's set, not about edge cases.

- P9: refuted → keep: The test stages no race, clock, crash or partial failure. It checks the
  writer's ordinary promise, that any value it accepts reads back alike in Bun and Effect, over
  generated values. The owner was asked about this very test, with its cost of 25 process starts
  explained, and answered '4 ok' (request.md, part 283). A break it catches is silent: a setting
  that reads back changed with no error. The behaviour (`unwritableValue`) is the trunk's own. The
  size is as stated, about 60 lines. Only a few generated pieces (NUL, a byte order mark, U+2028)
  are far-fetched, and dropping them saves three lines.

- A1: corrected → keep: New in the lab: trunk's `remove` had no check between the reset and `git
  worktree remove`. The harm is real and silent. In my scratch repositories (git 2.54), a worktree
  added in an ignored folder was deleted with its uncommitted file, exit 0. An untracked file hidden
  by status.showUntrackedFiles=no was deleted too, exit 0. A late commit on a detached HEAD became a
  dangling commit. A plain late file, or a nested tree in a folder git does not ignore, is refused
  loudly with exit 128. Two corrections. First, the 'ignored folder' is this project's own layout:
  .gitignore:44 ignores `.claude/worktrees`, so a nested agent's worktree is exactly the case git
  deletes without a word. Second, the check stands after both the prompt and the reset, so it covers
  the prompt's window as well; if A2 goes, this one check still catches everything git would delete.
  I ran that: with A2 and A3 taken out, a nested worktree added during the reset was still refused
  and kept. That makes it rare rather than freak, and its loss is uncommitted work. The source costs
  one call and one comment (worktree.service.ts:315-316). The waste is in its tests (:408-477, 69
  lines), which one case could replace. Taking out A1 alone turns 6 of 131 scripts cases red.

- A4: corrected → remove-candidate: New in the lab, a repair of a regression L7.8 and L7.9 opened;
  marked [D:ai], his to strike. It is a lasting state, not a race, and needs a hand-deleted,
  unpruned worktree whose exact name a link to a live tree later takes. Two corrections. (1) The
  handling has a hole. In that state `git worktree lock ../wf`, given a relative path, puts the lock
  on the dead entry. The lab's sort and dedupe drop that entry, so the lab's own command reset and
  removed the locked tree with exit 0 (run from a copy of d4a3133a01). With the lock given by
  absolute path it refused, exit 1. By reading, without the sort the dead entry comes first and its
  lock would have been seen. (2) The harm without it is a little more than a stage. `git branch -D
  old-work` is refused with exit 1 while the dead entry stands, but once the removal has deleted the
  link the entry is prunable, and after a prune the same advice deletes that branch's unmerged
  commits. For a detached tree the report names the wrong commit and the right one dangles. Both
  need a further hand step. A locked tree (absolute path) is reset, then git keeps it, exit 128.
  Removing the sort and dedupe turns exactly 3 cases red; the create-worktree row and the 'c-name'
  row stay green, as stated. The realPath of A9 stays.

- A7: corrected → remove-candidate: The source half is the trunk's, not the lab's: trunk caught
  AlreadyExists on the symlink, read lstat and failed WorktreeNameTakenError where it was no link.
  L7.13 moved that check into `ensureNameFree`, called it once more before the rename (an ordinary
  taken name) and kept this call. L7.13's message says the new case is green over the source before
  it. So the lab's addition for this window is the test alone,
  create-worktree.command.test.ts:418-437, 20 lines with a doctored `symlink`. Remove the test and
  keep the call in the catch. Turning the catch into `Effect.void` saves no lines and would let the
  set-up finish without its readable link and without a word.

- A11: corrected → remove-candidate: Two things of different worth. The submodule sentence
  (tooling.md, 'A tree with an initialised submodule is no such refusal') describes a tree this
  project does not have: there is no .gitmodules, and the only gitlinks at d4a3133a01 are three
  under repos/alchemy/submodules. It can go, 1.5 lines. The `-z` form buys more than a two-line
  reason. Without it git C-quotes any non-ASCII reason: a lock with a Russian reason printed as
  `locked "\320\260\320\263..."` in my run, and as plain text with `-z`. That is an ordinary lock
  for this owner, only cosmetic, but going back would touch the parser, the call, the helper and the
  tests for no gain. So remove the submodule sentence and keep `-z` with its git 2.36 line.

- A14: corrected → keep: The 'without it' part was a guess; it is a compile error.
  `QueueHandlers.handle` takes `(message) => Effect.Effect<unknown, never, RH>`
  (packages/aws/queue/queues.ts), so an uncaught MessageNotFoundError does not typecheck and some
  arm is required. Were it a die, the end would be a logged defect and redeliveries until the
  dead-letter queue, for something a user does by plain use: deleting a chat while its message waits
  in the queue. The trunk ended the same case as RunNotFoundError with the same 'reply skipped'
  line; since L2.46 the first read is of the message, so the tag changed. One line and one table
  row, needed.

- A15: corrected → keep: It is no handling of an unlikely case but a constraint swapped one for one:
  `isMaxLength(20_000)` became `isMaxCodePoints(20_000)`. The published contract carries maxLength
  20000 and the web's generated client already checks code points, so the api refused with 400 what
  its own client had accepted. The source costs no code beyond one comment line, and the owner chose
  it (part 274, answer 16). Without it the result is a loud 400 and nothing is lost, but the server
  and its contract disagree. Only the 21-line case at chat.handler.test.ts:177 and the 20,001-emoji
  row could be judged too much, and they are what tells the right limit from a wrong one.

## Named by the second readers as not listed

- [chat-flows] application/core/chat/infra/data/chat.repository.ts:82 (used at
  use-cases/reply-to-message.use-case.ts:126, use-cases/title-chat.use-case.ts:65 and
  controllers/user-chat-controller.ts:120): the lab REMOVED a protection the trunk had. The trunk
  wrote only the changed columns ('Only `fields` and the time … so a rival's column keeps its
  value', chat-store.service.ts); the lab writes the title and the context together, so a rename and
  a cut that cross between a read and a write silently undo one another. Class rare; the owner
  accepted it in parts 425 and 430, so there is nothing to build, but the audit should name it.

- [chat-flows] docs/knowledge/database.md:297-304: about 8 lines, partly new in b045bb4956 (L11.4)
  and 28a586c24a (L11.13), tell three races of milliseconds on a chat's row (a rename against the
  title, a rename against a delete, a cut against a rename). Remove-candidate as text: only the
  sentence that the title is written while the chat is untitled describes a rule in force.

- [chat-flows] application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:371-401: two
  integration cases, about 32 lines, new in d69d956ba4 (L11.5), stage a rival that failed or
  completed a Run before an update 'with no where'. No production caller makes such a call: all five
  `runs.update` calls of the use cases pass a status. The matching sentences are in
  infra/data/run.repository.ts:44-46 and database.md:264-266. Remove-candidate: the tests and the
  prose hold a path nobody runs.

- [chat-flows] application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:407-433 and
  chat.repository.e2e.ts:328 onward: two cases new in d69d956ba4 (L11.5) and later edited, about 25
  to 30 lines each, stage a list update whose second record is refused, with and without a
  transaction. No use case or controller passes a list to either `update`, so the partial write they
  hold cannot happen today. Unsure rather than remove, as the list form of update is a choice of the
  repository's interface that I did not trace to the owner's words.

- [chat-flows] application/core/chat/use-cases/reply-to-message.use-case.ts:157 with
  apps/queues/chat/reply-to-message.handler.ts (the MessageNotFoundError line) and
  reply-to-message.use-case.test.ts:999-1021: since 3c81071fb9 (L2.46) a chat deleted while its
  event waits in the queue ends as MessageNotFoundError beside the trunk's RunNotFoundError, a
  second typed error, a catch and a case of about 23 lines. Keep: a delete during the queue's wait
  is ordinary, and without the catch the handler would not end the event as 'reply skipped'.

- [chat-flows] application/core/chat/domain/chat-context/chat-context-cutter.ts:92-94: `None … for a
  context with no message` handles a state a reply cannot reach, as its own user message is always
  in the context. The trunk had the same branch in ChatContextBuilder.summarise ('none for a chat
  with no message') and a test of it, so it is not the lab's addition; the case at
  chat-context-cutter.test.ts:180 carries it on.

- [chat-data] application/core/chat/domain/chat/chat.model.ts:41 and docs/knowledge/glossary.md:138
  - L11.15 added sentences saying a failed Run dated later hides the active one on a chat; they
  exist only for D1's clock case and go with it.

- [chat-data] application/core/chat/infra/data/run.repository.ts:76 - the updated row is decoded and
  then checked to hold the status just written, dying otherwise; the statement sets that status
  itself, so the die cannot fire and mostly narrows a type (about 3 lines, repeated in
  chat-repository.test-fake.ts; the trunk returned the model it was handed).

- [chat-data] application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:220 - the delete case
  passes a chat with a title the row does not hold, to show that a stale copy is still deleted; it
  costs one argument and one comment, and is harmless.

- [chat-data] kernel/data/__e2e__/user/user.table.e2e.ts:23 - L6.4 added about 27 lines of cases for
  credentials_hash_check, a check the trunk already had, over hashes that are too short, too long or
  upper-case, which I expect the app's own hashing never produces (not checked); this is a
  table-check test, not a race.

- [chat-data] kernel/data/__e2e__/chat/run.table.e2e.ts:148 - L9.46 added a row for a queued Run
  holding a failure, which no factory makes; it is 5 lines beside the trunk's own rows of the same
  kind.

- [chat-data] application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:34 - outside area
  D but the source of D5: L4.162 moved the read of stored prices out of the transaction to before
  the page read, which widened the window its own guard then closes; the trunk's order had a window
  of milliseconds and no guard.

- [modules] application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:84 -
  'dies and stores no new price when Postgres refuses a changed one' (L4.162, new in the lab, 14
  lines plus the refusedHaiku constant at 15-16) stages a listed price past the column's integer,
  about $2,147 per million tokens, so one write fails after another; the transaction it proves was
  on the trunk, and a half-kept new price would be a correct listed price beside a loud failure, so
  it is a small remove-candidate (read, not run without the transaction).

- [modules] docs/knowledge/roadmap.md:776 - the item on Drizzle's bulkUpdate explains the
  one-statement-a-price loop by 'each has a guard of its own' (L4.162), a sentence that exists only
  because of M1 and must change with it.

- [modules] docs/knowledge/roadmap.md:901 - the lab added two sentences to the trunk's one-line
  'daily run' item, on a refresh that loses a race and who reruns it; they go with M1 (the first
  reader names roadmap.md for this without a line).

- [modules] .claude/rules/data/repositories.md:93 - the Applicability of
  update-takes-the-record-just-read that allows a copy older than an outside call 'under its own
  update time as read' (L13.3) was written for this one refresh; reversing M1 and M2 leaves it with
  no caller in this area.

- [modules] application/generic/identity/__tests__/services/identity-authenticator.test.ts:146 - 'of
  an unknown secret twice registers two users, each by a secret of its own' (L6.5, 23 lines, new in
  the lab) looks like the two-first-requests case but is sequential; it catches a secret drawn once
  and shared by every new user, which would expose one user's chats to another, so keep.

- [modules] application/generic/user/__tests__/use-cases/register-user.use-case.test.ts:61 - 'gives
  each user registered an id of their own' (L6.5, 11 lines) is likewise sequential and catches an id
  drawn once at start, which would break every second registration, an ordinary case, so keep.

- [packages-kernel] packages/schema/__tests__/schema-field.test.ts:32 - L8.6 split out a 14-line
  case that builds a variant with a value the type already refuses (`@ts-expect-error a placed order
  takes no carrier`), so it stages a call only untyped code could make; no source exists for it, the
  result is a loud refusal, and it is a small remove-candidate beside P6.

- [packages-kernel] packages/schema/__tests__/schema-row-codec.test.ts:103 - a new 14-line case for
  a stored row whose status belongs to no member of the union, which a column typed as a Postgres
  enum refuses; no source of its own, the decode dies either way, and it also covers old code
  reading a new status during a deploy, so I would keep it.

- [packages-kernel] packages/aws/queue/queue-poll.ts:96 - the doc sentence L8.16 added ('nothing
  hides the batch again meanwhile') explains a hide so slow to fail that the batch's 30 seconds run
  out, which is freak class with no code behind it; it goes with P1.

- [packages-kernel] packages/aws/queue/__tests__/queue-poll.test.ts:404 - the reverse gap: this case
  compares entry ids, which are positions, so apart from P1's case no unit case shows that the
  failed message is the one not deleted; if P1's case is removed, `receipts` must be added here, as
  deleting the wrong message is a silent loss.

- [apps-runtime-scripts] scripts/worktree/worktree.model.ts:51 (with
  scripts/__tests__/worktree/remove-worktree.command.test.ts:359): L7.17 (HW2) added the clause
  'each worktree it holds by a path of its own' to the not-found sentence and an assertion of it,
  for a tree that holds a nested worktree, was moved by hand and then repaired; rare, a few words
  and one test line, remove-candidate, though the end it warns of is git silently deleting the
  nested tree.

- [apps-runtime-scripts] docs/knowledge/tooling.md:111 (with
  scripts/__tests__/testing/spawner.test-fake.ts:7-37): the clause 'one for every call or a script
  of them' and the fake's Answers, isScript, turn and 'a call past the script' exist only because
  the cases of A1 and A2 need a different answer on the second and third read; they go, or shrink,
  with those cases.

- [apps-runtime-scripts] scripts/worktree/worktree.service.ts:166: a hole in A4's handling, shown by
  a run: over a dead entry whose name a link takes, `git worktree lock ../<tree>` by a relative path
  locks the dead entry, which this sort and dedupe drop, so the lab's command reset and removed the
  locked tree with exit 0.

- [apps-runtime-scripts] scripts/worktree/worktree.service.ts:149: the NotFound arm of `list` keeps
  the printed path of a folder deleted by hand; it is a lasting, plain state and not a rare one,
  needed as soon as A9's realPath stands, so keep.

- [apps-runtime-scripts] scripts/__tests__/stage/reset.command.test.ts:92: L7.17 (HS5) added the
  assertion that a failed destroy removes no env file; it is a fault that does happen (floci down),
  over trunk's own order of statements, one line, keep.

## Not judged

- chat-flows not judged: I read every use case, controller, service and domain source file of the
  area at d4a3133a01. Of the trunk I read all the services, but in domain only run-move, run-policy,
  run-state, run.model, chat-policy, chat-state, chat.model and chat-context-policy. I did not open
  the trunk's chat-context-tokenizer.ts, message.model.ts, run-limit-policy.ts or
  assistant-reply.model.ts, so I did not compare the context cutter, the message model or the Run
  limit's check with their old forms.
  Tests: I read the ask's and the retry's cases, and of the reply's and the title's only the parts
  about a race, an interrupt or a missing chat. For the controller, the run limiter and the run
  pickup I read case names only, and the remaining domain and service tests not at all.
  The repositories, the kernel's order helper, the handlers and the e2e files were read only to
  learn what happens without a guard; their own cost is not counted here except where named. I ran
  no Postgres probe. Statements about the database rest on code, on the e2e cases' text, or on the
  lab's research notes, which I did not repeat. I did not measure how long the limits' check takes.
  My probe copy was removed.

- chat-data not judged: I did not run any e2e or database probe. The outcomes of D1 rest on lines I
  read and on the probes recorded in
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l11/later-failed-run.md, which I did not
  rerun. The real clock difference between deployed instances is unmeasured.
  Seen in part only: kernel/data/__e2e__/{llm,user}, message.table.e2e.ts and chat.table.e2e.ts
  (diffs or stat), the first halves of the chat and message repositories' e2e files,
  packages/db/__e2e__ (no change by the lab), the migration's snapshot.json, and
  chat-assistant.llm.test.ts and user-run-limit.test.ts (not opened).
  Read whole with nothing of this kind found that the trunk lacked: chat-assistant.llm.ts (the
  U+0000 strip and the blank-summary refusal are the trunk's), infra/queues, infra/settings,
  database.client.ts, relations.ts, db-filter.ts. `hasAuthor` with its die in
  message.repository.ts:38-42 and 128-131 (L2.45, L11.5) narrows a type and guards no race, so it is
  not listed.
  `recordRivalledChat` does not exist in the code at d4a3133a01; `git log -S` over all .ts files
  found no commit holding it, only kept drafts under docs/tickets.
  Met here but belonging to other areas: the record made twice around the limits' check (L11.5,
  ask-message.use-case.ts:85-93 and retry-message.use-case.ts:61-67; the trunk checked limits first
  and dated once), the uninterruptible regions, the use cases' rival tests, and the price refresh's
  guard behind D5.
  My probe copy is removed and the audited tree is clean.

- modules not judged: I read every changed source file of the three modules whole, in both the lab's
  and the trunk's version. Of the tests, I read these only by their titles or in part:
  llm-price-page.client.test.ts, the two infra/settings tests, the two limiter tests,
  llm-usage-pricing.test.ts, llm-usage-totals-policy.test.ts, user-reader.test.ts, and the domain
  tests the lab did not change. In lab.md I read only the lines a search for prices, races and
  registration found.
  Outside my area and not judged: apps/api's identity and usage handlers, the system tests in
  apps/e2e, the tables' own tests in kernel/data (beyond noting that data-where.ts's list of times
  serves only M1), and ConfigToggle in packages/config.
  How it was checked: the probes for M1 to M3 ran in a copy of d4a3133a01 on a Postgres container I
  started. Both the copy and the container are removed. By mistake I also wrote a small file,
  /tmp/x, outside my directory; its creation time showed it was mine, and I deleted it. `make
  llm-prices` itself was not run. Line counts are taken from the cited ranges and are approximate
  where a range is shared between two items.

- packages-kernel not judged: Diffs I saw only as a list of changed lines, not as whole files:
  packages/ui/config, packages/ui/index.ts, kernel/llm/index.ts,
  packages/aws/queue/__tests__/queues.test.ts and message-queue.test.ts. Not opened:
  packages/schema/__tests__/schema-union.test.ts, packages/aws/s3/__e2e__/s3.client.e2e.ts,
  packages/aws/queue/__tests__/testing/queue.test-fixture.ts. For kernel/config I read only the diff
  (a log text and a return type). For kernel/llm/__tests__/llm-call.test.ts and queue-poll.e2e.ts I
  read only the diff. No e2e and no emulator run was made. Several costs of a second handling (a
  title paid twice, a lost reply) and the statement that deploys run Lambdas with one message each
  are taken from lab.md and the L8.12 commit, not re-run by me. The L2.83 and L3.2 workaround that
  keeps `effect/schema` out of the web page's entry (packages/ui/index.ts) is not listed: it broke
  CI on every cold cache, so it is ordinary. L11.5, which makes an ask's record twice, touches this
  area only through packages/schema tests; its code is in application/. The archived copy, probe
  script and saved originals I made in the scratchpad are removed. One probe command overran its
  timeout into the background and was stopped by its task id; its results had already printed.

- apps-runtime-scripts not judged: Read only as a diff, not whole: apps/rest-api/openapi.json and
  apps/web/shared/api.generated.ts (generated, sizes only), the unchanged files of apps/web (server,
  features), runtime/common/app-env.ts, runtime/templates/lambda-worker.template.ts and the unit
  tests of worktree-policy and stage-command. I found no change there made for an unlikely case, but
  did not read each whole. Small additions left out of the list as not of this kind:
  AppEnvMissingError (L7.16, a script run before make app-start), the kind check in test-e2e (L7.14,
  one line, the owner's ok), the link made after the branch rename (L7.13), the port-base property
  test (L7.6), the Vite cold-cache test (L2.83), app-process.test.ts (L9.38). Not run: a reset
  through Alchemy or docker, GNU Make 4, a Linux disk, the e2e run. The use cases behind the queue
  handlers (application/) were read only as far as the handlers need them; they are another area.
  Line counts of tests are read from the case boundaries at d4a3133a01; the worktree's own HEAD is a
  later commit (bc761c25f4), so everything was read by ref.
