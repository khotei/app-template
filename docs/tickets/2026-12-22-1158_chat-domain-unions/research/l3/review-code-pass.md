# The review of L3's code pass, `L3.5` to `L3.11`

Five read-only passes over `92117e7f2b..555b35fc80`, each pass's findings then checked by a second
reviewer told to refute them (ten agents, `opus`: Hunt and Design `high`, the rest `medium`;
1,500,072 tokens). 17 findings: 16 confirmed, 1 refuted; no bug, no strict break. The texts below
are the agents', as returned; the ends each took are in `lab.md`, L3's Notes and `Later`.

## Intent

Verdict: the range builds what the Shape settles, no less and no more. There is no bug, no lost case and no hunk outside a unit. The one finding is a nit.

How I checked:
- **Against the draft:** I applied code-pass.diff to an export of 92117e7f2b and compared it with 555b35fc80 over application/, docs/knowledge and .misc. One line differs, the declared lambda around Run.guards.failed.
- **Units 1 to 7:** I read each against its row, its snippet, its tests and docs, N1 to N7 and the Examples.
- **Tests:** I listed case names at both ends and ran the chat's unit cases on the tree and at each of the seven commits. In a scratch copy outside the repository I ran 11 mutations, 9 of which failed cases. The other two put a wrong owner in the retry's and the ask's chat read; they are the finding.
- **Visible check:** the five searches print nothing, and the chat's unit run gives 25 files and 191 cases. make typecheck exits 0.
- **No-gos:** the name-only diff is empty over every forbidden path.

The two claims left without an "unverified" mark:
- **L3.7, the stored stack:** true. A probe's stored cause names run-factory.ts below its first line.
- **L3.11, the lost span:** agrees with the vendored SqlClient source, which traces a transaction under a `sql.transaction` span. I read it and ran no trace.

Not run by me: make check, any e2e, lint, doc-lint, or a type check of the intermediate commits. "Green behind every commit" is therefore shown for the chat's unit cases only.

git status --short stayed empty.

### I1 — nit, confirmed

- Where: application/core/chat/use-cases/retry-message.use-case.ts:55 and application/core/chat/use-cases/ask-message.use-case.ts:74 (both L3.10, bc77ddf50c)
- Problem: No unit case checks the owner by whom the retry and the ask read their chat. The implementer's leftover names the retry alone and says its whole where is unheld. In fact the id half is held in both, the userId half in neither. The gap was there before the range, but unit 6 rewrote or relies on both lines. The type checker covers most of the risk, as userId takes a UserId, so this is optional.
- Evidence: Scratch copy of 555b35fc80, `bun --bun vitest run --project unit application/core/chat`. With `userId: where.id as any` in the retry: 191 passed. With the same in the ask as well: 191 passed. With id and userId swapped, 1 case fails in each file, 'in a chat the user has none of fails ChatNotFoundError before any limit is checked'. The mutation needs a cast to compile.
- Rule: none
- Fix proposed: Either leave it and correct the leftover's wording in the step's record to: "no unit case holds the owner the ask and the retry read their chat by; the id is held by the ChatNotFoundError case". Or, in the first case of each test file, read the chat through `recordChatReads` and add `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])`, as reply-to-message.use-case.test.ts:440 asserts its chat reads.
- The check: Shown in a scratch copy of 555b35fc80 (git archive), running `bun --bun vitest run --project unit application/core/chat`.
- As committed: 191 passed.
- Both use cases changed to `getOne({ id: where.id, userId: where.id as any })`: 191 passed.
- userId dropped under a cast: 191 passed.
- The id half replaced by userId: 2 failed, one per file, both 'in a chat the user has none of fails ChatNotFoundError before any limit is checked'.
So the id is held in both files and the owner in neither, as the reviewer says.

Code at 555b35fc80:
- ask-message.use-case.test.ts:97-100 counts the chat reads but never compares their where.
- retry-message.use-case.test.ts:59-61 answers any where.
- user-chat-controller.test.ts:48-64 has stranger rows for renameChat, deleteChat and listMessages only, so it does not cover the ask or the retry either.

It is not a bug, for two reasons:
- The committed code passes the right owner.
- Without a cast, `tsc -b application` refuses both slips: a dropped userId is TS2741 and a ChatId in its place is TS2322, at ask-message.use-case.ts:74 and retry-message.use-case.ts:55. What stays unheld is a wrong value of type UserId, and `where.userId` is the only one in scope.

The gap is older than the range: at 92117e7f2b the retry read `getOne(where)` and the ask `{ id: where.chatId, userId: where.userId }`.

The finding cites no rule, but one fits: `rule-tested-once-at-its-lowest-unit` says a use case's test checks 'what it hands its boundaries'. Its Tier is form, so no strict clause is broken.
- The check's fix: The reviewer's second option is right and small; do it in L3's second build.
- ask-message.use-case.test.ts, first case: add only `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])`, as `recordChatReads` is already in place there.
- retry-message.use-case.test.ts, first case: use `const chats = recordChatReads(retriableChat)`, provide `chats: chats.mock`, add the same assertion, and import `recordChatReads` (the import line must then be wrapped by the formatter).
No new case or helper is needed. Shown in the scratch copy: 191 passed on the committed code, and exactly those two first cases fail once the userId is mutated.

The leftover in lab.md (line 1449, 'No unit case holds the where the retry reads its chat by') is outside the range and too wide. Reword it to: 'No unit case holds the owner by whom the ask and the retry read their chat; the id is held by each file's ChatNotFoundError case, and the type checker refuses a missing or non-UserId owner.' Close its 'Open' with: the assertion is optional and goes into L3's second build.

Checked and found right:

- Unit 1 (L3.5): the RunNotFoundError match equals the snippet; RunFields sits after Run with its doc and body unchanged; the five importers follow; two text cases added (N7); the ternary in the reply's test is gone.
- Unit 2 (L3.6): ensureBelow returns a Result and the limiter raises it by Effect.fromResult; the same three cases (9, 10, 11) are kept. `>` for `>=` fails the policy's case of 10 and one limiter case; dropping fromResult fails 2 limiter cases, as the message says.
- Unit 3 (L3.7): run-start.ts and its test are gone; RunStartOutcome and its doc moved; the class doc gained its clause; both moved cases keep every assertion.
- The dropped case 'refuses a Run no longer active' is covered: run-policy.test.ts holds the completed and failed refusals, and the reply's test holds that nothing is written and no assistant asked. withRun without ensureActive fails 1 case; another cause fails 3.
- Unit 4 (L3.8): getOne takes one plain where; RunStatusWhere, hasStatusIn, the refine and getOne's WORKAROUND are gone; status is a required list (N4); only the e2e title changed.
- Unit 5 (L3.9): the default on the off shape and the two arms match the snippet (N1); 5 setting cases and 3 model cases exist (N6). The old off shape under the new match fails the 'unset' case.
- Unit 6 (L3.10): both wheres are Pick<Chat, 'id' | 'userId'> and each unit writes { id, userId } itself, the retry included (N2). The messages' read under another key fails 3 cases.
- Unit 7 (L3.11): bare insert, DbTransaction gone from the use case and its layer, comment says 'from the insert on'. The order read, limits, insert stays held by its own case; no case on the absent transaction (N5).
- Case names before and after: only the moves, additions, retitles and the one drop the Shape names; no other assertion was weakened, and the retry's count at the transaction's open and close goes as the Shape says.
- Chat unit cases pass at every commit: 184, 184, 183, 183, 191, 191, 191.
- The Examples' seams are tested: the retry over recorders, buildStartOutcome with ensureActive and the reply, ensureBelow at 9 and 10, layerFromConfig with the toggle unset.
- Doc lines the Shape names are changed and true: architecture.md:324, database.md:103-104, and roadmap.md's lock entry, retry-race entry, reply's-start entry, toggle entry and count anchor; the settled Tests entry is removed.
- Running .misc/readme/build.py in a scratch copy reproduces the committed .misc folder exactly.
- No other line of docs/knowledge or README.md that I searched still gives the retry a transaction, or names RunStart, RunStatusWhere or hasStatusIn.
- Visible check: the five searches print nothing at 555b35fc80; the first four print 17, 4, 3 and 1 lines at 92117e7f2b.
- No-gos: git diff --name-only is empty over .claude, every CLAUDE.md, migrations, openapi.json, kernel, packages, runtime, apps, scripts, the queue events and docs/tickets.
- Every hunk belongs to a unit: the range equals the compiled draft but for the one declared line in reply-to-message.use-case.test.ts.
- Commits: one unit each with its tests and docs, in the Shape's order, each body naming its reading order. Each departure the Decisions list is named in its commit with its cost, and the code departs no further.
- RunStartOutcome.Started without `to`, and apps/CLAUDE.md, are left out by design (part 226) and not raised.

## Hunt

Hunt pass over 92117e7f2b..555b35fc80: no behaviour bug found. There are two nits, neither needing a code change.

I read each changed file with its callers, doubles and layers. I then ran both revisions side by side in scratch copies outside the repository.

- **Run limit setting (L3.9):** 20 environments, each through two providers, gave the same result, error text and keys loaded at both revisions.
- **Reply (L3.7):** the base revision's own reply, limiter and policy tests pass over the new code.
- **Error text (L3.5):** the new text equals the old expression for both keys, before and after a wire round trip.
- **Break tests:** I broke the changed lines one at a time. The unit tests caught every break except a wrong user in the ask's and the retry's chat read (H1).
- **Checks:** `make typecheck` printed no error and `make lint` reported no problems. A type error planted in the scratch copy's Run e2e file was refused, so the e2e files are type-checked.

Two concurrent retries and a kill between the insert and the send were read from the code, not run, because they need Docker. The loser's insert still dies as the same defect on `runs_chat_id_active_index`, a bare 500, or it reads the winner's Run and gets `RunNotRetryableError`, as before.

One premise in the brief is false. `recordRunWrites` in `chat-repository.test-fake.ts` never filtered by status, before or after. It records the where, and the cases assert it.

The repository's `git status --short` is unchanged.

### H1 — nit, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/use-cases/ask-message.use-case.ts:74 and /Users/v/lab/app-template/application/core/chat/use-cases/retry-message.use-case.ts:55, both lines written by bc77ddf50c (L3.10)
- Problem: No unit case holds the where by which the ask reads its chat, nor the retry's. The implementer named only the retry as a leftover. L3.10's message says "the chat's read under another user: 3 failed" without naming the unit. That holds for ChatContextReader alone, so a reader may take all three reads as covered. The gap was there before the range, and the risk is low: ChatWhere requires userId, so a read with no user does not compile.
- Evidence: In a scratch copy at 555b35fc80 I replaced `userId: where.userId` with another user's id. In the ask: `bun --bun vitest run --project unit application/core/chat apps`, 249 passed. In the retry: 249 passed. In ChatContextReader's getOne: 3 failed. The same break at 92117e7f2b, over application/core/chat: 183 passed for each of the two. The ask's first case only counts the reads (ask-message.use-case.test.ts:86, `Arr.length(yield* chats.reads)`).
- Rule: claim-only-what-was-seen, strict: "it names what showed it (a command and its result...), or it is marked unverified, or it is left out", for the message's unnamed unit. None for the test gap.
- Fix proposed: In the ask's first case, after the ask, add `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])`; the recorder `recordChatReads` is already there. For the retry, the same line over `recordChatReads(retriableChat)` in its first case. Otherwise add the ask to the named leftover.
- The check: Shown in a git-archive copy of 555b35fc80, by `bun --bun vitest run --project unit application/core/chat apps`. As committed: 249 passed. Another user's id put in getOne's where at ask-message.use-case.ts:74: 249 passed. The same at retry-message.use-case.ts:55: 249 passed. The same in services/chat-context-reader.ts:36: 3 failed. So no unit case holds the ask's where or the retry's. The stranger cases of user-chat-controller.test.ts do not hold them either, since they stayed green. In apps/e2e/api/chat.e2e.ts the one stranger case is the delete (line 142, git grep); no e2e was run. The reviewer says the gap predates the range (92117e7f2b); I did not rerun that. The claim-only-what-was-seen part is weaker than reported. The sentence in bc77ddf50c, "the chat's read under another user: 3 failed", is true and names its command. It only omits that the unit broken was ChatContextReader, so it is ambiguous, not false, and no strict break.
- The check's fix: The reviewer's test fix is right, and I ran it. In the ask's first case, add `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])`. In the retry's first case, import `recordChatReads`, use `const chats = recordChatReads(retriableChat)`, pass `chats: chats.mock`, and add the same assertion. With both lines the committed code gives 249 passed, and each broken where fails exactly 1 case. The retry's import line then passes 100 characters, so it needs wrapping by the formatter. Leave the commit message as it is. If the change's description repeats the line, name the unit: "ChatContextReader's chat read under another user: 3 failed".

### H2 — nit, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/use-cases/retry-message.use-case.ts:58, with /Users/v/lab/app-template/application/core/chat/infra/data/run.repository.ts:75-85; the message of 555b35fc80 (L3.11)
- Problem: The message says "the transaction only added a round trip before and after it". It also covered what RunRepository.insert does after its statement: it decodes the stored row and dies if that fails. Inside the transaction such a death took the insert back. Now it would leave a queued Run with no event, and that chat would refuse both an ask and a retry. I found no input that reaches this: the row was just encoded by the same variant that decodes it.
- Evidence: Read, not run. run.repository.ts runs `yield* DbQuery.orDie(db.insert(runs).values(row))`, then `SchemaRowCodec.decodeUnknownOne(Run.cases[fields.status])(Option.some(row))` and `Effect.fromOption(made).pipe(Effect.orDie)`. packages/db/db-transaction.ts runs the effect in `sql.withTransaction`, so a defect inside it rolled the insert back.
- Rule: claim-only-what-was-seen, strict: "it names what showed it (a command and its result...), or it is marked unverified, or it is left out"
- Fix proposed: No code change. If the cost is restated in the change's description, add: "a defect after the statement, inside RunRepository.insert, no longer takes the Run back; no input is known to cause one".
- The check: The mechanism is confirmed, but no input reaches it. At 555b35fc80, run.repository.ts:78-85 decodes the row after the insert statement and dies if the decode fails, and DbTransaction.run is sql.withTransaction. Shown by a probe in a scratch copy: Effect's makeWithTransaction with recording callbacks, around an insert followed by Effect.die, logs exactly `begin,insert,rollback`. So the old transaction did take the insert back on such a defect, and "the transaction only added a round trip before and after it" is slightly too wide. The same probe ran RunFactory.queue's fields through SchemaRowCodec.makeInsert(QueuedRun), and the row decoded back to a Run. The success path is therefore sound and I found no input that causes the defect. The outcome is the state the commit's Decision already names for a lost process: a queued Run with no event. Dropping the transaction is the owner's decision (part 212, answer 2), so only this wording is at issue, not the code.
- The check's fix: No code change and no rewrite of the commit. If the change's description restates the cost, extend the existing sentence: "A process lost between the insert and the send, or a defect in RunRepository.insert after its statement (no input is known to cause one), leaves a queued Run with no event."

Checked and found right:

- L3.11 order: chat read, check, limits, insert, send. Moving the insert before the limits fails 5 unit cases (run).
- L3.11 interruption: the flow stays Effect.uninterruptible but for the limits' check. The cases interrupted during the chat's read, the limits' check and the insert pass (run).
- L3.11 two concurrent retries: the loser's unique violation dies through DbQuery.orDie as before, a bare 500, or it reads the winner's Run and gets RunNotRetryableError. apps/e2e/api/chat.e2e.ts accepts both (read; the e2e was not run).
- L3.11 a process killed between the insert and the send leaves a queued Run with no event, as a kill just after the commit did before. The commit message names it (read).
- L3.11 layers: DbTransaction is still provided to the ask and the reply, whose make takes it, and to user's and usage's services. RetryMessageUseCase neither takes nor provides it. The test layer still needs it for the ask and the reply. make typecheck printed no error (run).
- L3.8 getOne: the callers are the controller's getRun and the e2e files, and none passes a status. The not-found error and the decode of an unread status are unchanged (read).
- L3.8 RunUpdateWhere: every update in the ask, the retry and the reply passes a status list. Widening the start's guard in the reply fails 13 cases (run).
- L3.8 e2e files are type-checked: a type error planted in the scratch copy's run.repository.e2e.ts gave TS2322 (run).
- L3.9 toggle unset, empty or 'false', with any count: none, and the count is never read (run at both revisions, same output).
- L3.9 toggle 'true' with a count of 5: Some(5). 'true' with the count missing, empty, 0 or 2.5: ConfigError (run at both revisions, same text).
- L3.9 toggle 'yes', 'FALSE', 'TRUE', '1' or ' true': ConfigError (run at both revisions, same text).
- L3.9 keys loaded from the provider are the same at both revisions, so Alchemy's plan hook, which copies the keys it sees loaded into the Lambda's environment, captures the same ones (loads run; hook read in repos/alchemy Platform.ts).
- L3.9 encoding: nothing encodes this schema. AppEnv.written holds none of its keys, the schema is private to its file, and .env.example still describes the behaviour (read).
- L3.7 withRun: same check, writes, guards and errors, and the Match.valueTags arms are unchanged. The base revision's reply, limiter and RunPolicy tests pass over the new code (run).
- L3.10 every where literal passes the chat's id with the user: the controller, the ask, the retry, the reply (userMessage.chatId) and the reader. Passing the message's id in the reply fails 3 cases, and a wrong chatId in the reader's message read fails 3 (run).
- L3.5 RunNotFoundError: the text equals the old expression for both keys, also after encode and decode. The wire body holds only _tag and where, so the text is never sent (run).
- L3.6 ensureBelow: `>` in place of `>=` fails 2 cases. The limiter still fails with RunLimitReachedError in its error channel (run).
- No leftover of RunStart, run-start, RunStatusWhere or hasStatusIn in application, apps, docs/knowledge, .claude or .misc (git grep at 555b35fc80).

## Rules

Rules pass over 92117e7f2b..555b35fc80: the code breaks no strict clause, and no departure goes further than the Shape names. Each named departure has its Decision and cost in its message. Five small findings remain: one test gap, three message points and one doc nit.

I read all 38 rule files that `make review-rules` lists, `.claude/CLAUDE.md`, `application/CLAUDE.md`, the full diff, the seven messages and the Shape. The `apps`, `kernel`, `packages`, `runtime` and `scripts` CLAUDE.md files sit above no changed file; I saw only the first two, and those in part.

I ran the chat's unit cases at HEAD (191 passed) and ten mutations in a scratch copy. Library behaviour was read in `repos/effect`. I ran no typecheck, lint, `make check` or e2e, so the messages' figures for those stay the implementer's.

**The two unmarked statements are both true:**
- L3.7: "What is stored, sent and logged stays the same but for a failed Run's stored stack, which names run-factory.ts below its first line." Shown by a run. Text for the next message: F3.
- L3.11: "the retry's trace loses its transaction's span." Shown from the source only, and incomplete: the BEGIN and COMMIT spans go too. Corrected text: F4.

**The Later item on the retry's where:** an assertion is owed, for the ask as well (F1). L3.10's evidence line reads as if it covered both, and it does not (F2).

**Inconclusive:** `backend-behaviour-proven-on-the-backend` (no e2e run), `entry-import-measures-the-reload` (no process entry changes) and `pull-requests.md` (no PR text in the range). I left no listed rule file unread.

### F1 — test-gap, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/use-cases/retry-message.use-case.ts:55 and /Users/v/lab/app-template/application/core/chat/use-cases/ask-message.use-case.ts:74 (L3.10); tests __tests__/use-cases/retry-message.use-case.test.ts:77 (L3.11) and __tests__/use-cases/ask-message.use-case.test.ts:76
- Problem: No unit case holds the user the ask or the retry reads its chat under. L3.10 rewrote both wheres by hand, and its Decision rests on what they contain. The retry's gap existed before the range; the ask has the same one. A dropped or swapped field does not compile, so only a wrong value of the right type gets through.
- Evidence: Scratch copy, `bun --bun vitest run --project unit application/core/chat`: `userId: 'y'` in the ask's getOne gives 191 passed; the same in the retry's getOne gives 191 passed. A wrong `id` in the retry fails 1 case (the ChatNotFoundError one). The same change of user in chat-context-reader.ts fails 3.
- Rule: rule-tested-once-at-its-lowest-unit (form): "a service or a use case: the order of its steps, what it hands its boundaries, what it sends"
- Fix proposed: Add one assertion to each file's first case, no new case. Ask (the recorder is already there): `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])`. Retry: restore the import of `recordChatReads`, `const chats = recordChatReads(retriableChat)`, pass `chats: chats.mock`, and add the same assertion.
- The check: Shown, in a scratch copy of 555b35fc80 with `bun --bun vitest run --project unit application/core/chat`. `userId: 'y'` in the ask's getOne (ask-message.use-case.ts:74): 191 passed. The same in the retry's (retry-message.use-case.ts:55): 191 passed. A wrong id fails 1 case in each file. A wrong user in chat-context-reader.ts:36 fails 3. The rule's text covers it: rule-tested-once-at-its-lowest-unit (form), "what it hands its boundaries". No Decision of the Shape excuses it. lab.md's Later list (near line 1449) keeps the retry's half open for this review to decide; the ask's half is new. Limits on the harm: no wrong UserId stands in scope at either line, and a dropped field does not compile. The repository's owner filter is covered by its own e2e case (chat.repository.e2e.ts:79). It is a coverage gap, not a bug.
- The check's fix: The reviewer's fix is right and minimal. I applied it in the scratch copy: 191 passed as committed, and each wrong-user mutation then fails exactly 1 case, the first of its file. `effect-tsgo -b` in application/, `bun lint` and `bun fmt --check` on the use-cases tests pass. Ask: add `assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])` to the first case. Retry: import `recordChatReads` again (the import then breaks over several lines), add `const chats = recordChatReads(retriableChat)`, pass `chats: chats.mock` in the first case only (`chatsReading` stays for the others), and add the same assertion. Then close the Later item in lab.md, which should name the ask too.

### F2 — message-fact, confirmed

- Where: commit bc77ddf50c (L3.10), its Seen list; code at application/core/chat/services/chat-context-reader.ts:36, use-cases/ask-message.use-case.ts:74, use-cases/retry-message.use-case.ts:55
- Problem: The message says "the chat's read under another user: 3 failed". The commit edits three reads of the chat (the reader's, the ask's, the retry's), and the figure holds for the reader's alone. A reader of the message takes the ask and the retry as covered.
- Evidence: Mutation runs in a scratch copy: another user in the reader's getOne, 3 failed and 188 passed; in the ask's, 191 passed; in the retry's, 191 passed.
- Rule: claim-only-what-was-seen (strict): "it names what showed it (a command and its result, ...), or it is marked unverified, or it is left out"
- Fix proposed: The commit stays. In the next text the branch keeps: "A correction to L3.10: its 'the chat's read under another user: 3 failed' is the read of ChatContextReader alone. The same change in the ask's or the retry's read fails no unit case." If F1 lands in that commit, add that its assertions now hold both.
- The check: Shown by the same mutation runs: another user in the reader's getOne, 3 failed and 188 passed; in the ask's, 191 passed; in the retry's, 191 passed. The figure in bc77ddf50c is true of ChatContextReader alone. The message does not say which read it changed, though the commit edits three reads of a chat. So the text is ambiguous rather than false: beside "the messages' read", which only the reader has, it can be read as the reader's. A reviewer would still take the ask and the retry as covered. claim-only-what-was-seen (strict) sends the correction of a pushed message to a later text, and the branch is on origin.
- The check's fix: The commit stays. One sentence in the next commit's message, and in the PR description, which the squash keeps: "L3.10's 'the chat's read under another user: 3 failed' is ChatContextReader's read alone; the same change in the ask's or the retry's read failed no unit case." If F1's assertions land in that commit, add "until this commit, where each fails 1".

### F3 — message-fact, confirmed

- Where: commit 84ee85bd56 (L3.7), first paragraph; code at application/core/chat/domain/run/run-factory.ts:58
- Problem: "What is stored, sent and logged stays the same but for a failed Run's stored stack, which names run-factory.ts below its first line." The stack part has no evidence and no unverified mark. It is true, but only for the Run a reply abandons, the one path whose error this commit moves; "a failed Run" is wider than that.
- Evidence: `bun -e` in application/, printing `RunFactory.buildStartOutcome(<a started Run>).to.failure.cause`: line 1 is "RunStartedError: Run ... was started by a worker that stopped before it ended", line 2 is "at started (.../domain/run/run-factory.ts:58:27)". The error was made in run-start.ts before (git show 92117e7f2b).
- Rule: claim-only-what-was-seen (strict): "it names what showed it ..., or it is marked unverified, or it is left out"
- Fix proposed: Next text the branch keeps: "L3.7 left one fact unmarked. Seen since: the stored text of a Run a reply abandons keeps its first line, and the stack's next line names domain/run/run-factory.ts, where it named run-start.ts (`RunFactory.buildStartOutcome` over a started Run, its `failure.cause` printed)."
- The check: The missing mark is shown by the message of 84ee85bd56: its Seen list has nothing on the stack. The fact itself is true. In the scratch copy, `RunFactory.buildStartOutcome(startedRun).to.failure.cause` prints the RunStartedError line, then `at started (.../domain/run/run-factory.ts:58:27)`. The old `RunStart.decide`, restored from 92117e7f2b, prints the same first line, then `at started (.../domain/run/run-start.ts:36:29)`. The message is wider than the fact: only the Run a reply abandons changes, not every failed Run. The branch already names the gap: lab.md's build note, committed in d8b03c130b (L3.12), lists this line as stated "without the mark, and unverified". What is left is to record that it has now been seen.
- The check's fix: Shorter than the reviewer's, in the next commit's message or lab.md's build note, replacing "unverified" there: "Seen since: the stored text of a Run a reply abandons keeps its first line; its next line names domain/run/run-factory.ts, where it named run-start.ts (both forms run over a started Run and `failure.cause` printed). No other failed Run's text changes."

### F4 — message-fact, confirmed

- Where: commit 555b35fc80 (L3.11), first paragraph; code at application/core/chat/use-cases/retry-message.use-case.ts:58
- Problem: "the retry's trace loses its transaction's span" has no evidence and no unverified mark, and it is incomplete. The transaction's BEGIN and COMMIT each had a client span of their own, and those go too.
- Evidence: Read in the pinned source, not traced in a run: repos/effect/packages/effect/src/sql/SqlClient.ts:741-742 opens `sql.transaction`; its `control` helper opens a client span each for "BEGIN" and "COMMIT" with `parent: span`; packages/db/db-transaction.ts calls `sql.withTransaction`.
- Rule: claim-only-what-was-seen (strict): "it names what showed it ..., or it is marked unverified, or it is left out"
- Fix proposed: Next text the branch keeps: "L3.11 left one fact unmarked. The retry's trace loses the `sql.transaction` span and the BEGIN and COMMIT spans under it (read in Effect's sql/SqlClient.ts, `makeWithTransaction`; no trace was captured)."
- The check: The missing mark is shown by the message of 555b35fc80. The incompleteness, which the reviewer only read, I ran: the pinned Effect's `SqlClient.makeWithTransaction` over a stub connection, with a recording tracer. With the transaction the spans are retry, sql.transaction under retry, BEGIN, insert and COMMIT under sql.transaction. Bare, they are retry and insert under retry. The source agrees: repos/effect/packages/effect/src/sql/SqlClient.ts, `useSpan("sql.transaction")` and `control("BEGIN")` / `control("COMMIT")`. This was a stub, not a trace of the app over Postgres. The statement is true but partial. lab.md's build note (d8b03c130b) already marks it unverified, and the lost BEGIN and COMMIT round trips are named in the message itself.
- The check's fix: In the next commit's message or lab.md's build note: "L3.11: the retry's trace loses the `sql.transaction` span and the BEGIN and COMMIT spans under it, and the insert's span now sits under the retry's (seen with Effect's `makeWithTransaction` over a stub connection and a recording tracer; no trace of the app was captured)."

### F5 — form, confirmed

- Where: commit 181e944058 (L3.5), first Decision; code at application/core/chat/domain/run/run.model.ts:39
- Problem: The message calls `Match.when` over an object pattern "the first of its kind here" and does not name the search that found none. The Shape has the search; the message does not. `Match.when` itself is already used over predicates in kernel/data/data-where.ts:49-61, so a reader who greps meets an apparent contradiction.
- Evidence: `git grep -n "Match.when\|Match.exhaustive" -- application apps kernel packages runtime scripts`: the only uses outside the range's two files are data-where.ts:49, 53, 57 and 61, each over a predicate and closed by `Match.orElse`. The claim is true.
- Rule: one-concept-one-form (form): "where none exists, the change's message names the search that found none"
- Fix proposed: Next text the branch keeps: "L3.5's 'first of its kind': `git grep 'Match.exhaustive\|Match.defined' -- application apps kernel packages runtime scripts` found nothing before it; `Match.when` stood only over predicates, in kernel/data/data-where.ts."
- The check: Shown: 181e944058's message says "the first of its kind here" and names no search. The claim is true. `git grep` at 92117e7f2b finds no `Match.exhaustive` or `Match.defined`, and `Match.when` only at kernel/data/data-where.ts:49, 53, 57 and 61, each over a predicate and closed by `Match.orElse`. Two parts of the finding are weak. The cited one-concept-one-form has as its Subject "a new name or signature", and a match inside a getter is neither. There is also no contradiction for a reader who greps, as the message says "over an object pattern". The line that does cover the gap is claim-only-what-was-seen: a fact in a commit message names what showed it. The search is written in the Shape (lab.md, near line 520), in the ticket folder that the commit's Refs names.
- The check's fix: Optional: one clause in the next commit's message, or in the PR description: "L3.5's 'first of its kind': `git grep 'Match.exhaustive\|Match.defined' -- application apps kernel packages runtime scripts` found nothing before it." The sentence on data-where.ts is not needed.

### F6 — nit, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/infra/data/run.repository.ts:44 (L3.8)
- Problem: The rewritten doc `/** The Run `where` names. */` on `getOne` now says only what the name, `RunWhere` and the return type say. The part that carried information (the variant of a listed status) went with the generic.
- Evidence: Read of the file. Neighbours: ChatRepository.getOne's doc adds "with its newest Run" and MessageRepository.getOne's adds its Run and variant; UserChatController's `getChat` and `getRun` carry no doc. Only `count` in the same file restates its signature, so two neighbours do not agree against the rule.
- Rule: comment-says-why (form): "a member of a shape or a class carries a doc only where it has something to say that its name, its types and the rules do not"
- Fix proposed: Delete the line `/** The Run `where` names. */`.
- The check: Read at run.repository.ts:44: `/** The Run `where` names. */` over `getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>` adds nothing to the name and the types. comment-says-why (form): "A comment or a doc never restates the code, a name or a type". Neighbours do not outvote it. ChatRepository.getOne's doc adds "with its newest Run", and MessageRepository.getOne's adds the Run and the author's variant, so neither met the choice of a doc with nothing to add. LlmPriceRepository.selectOne carries no doc. `count` in the same file and `/** Every row. */` on LlmPriceRepository.selectMany do restate, but they are other methods, and the second is in another module. The line comes from the compiled draft (code-pass.diff:778); no Decision of the Shape names it as a departure.
- The check's fix: Delete that one line. Leave `count`'s doc, which the range did not write.

Checked and found right:

- words.md, names.md: `buildStartOutcome` is a pure `build`; `RunWhere`, `RunUpdateWhere`, `AskMessageWhere` and `ContextChatWhere` follow their neighbours; Run, retry, ask, reply and message are used as the glossary says. No finding.
- comments.md: every other comment the range adds or edits says a limit, an order or a why. The WORKAROUND on `getOne` went with the generic it worked around; `insert`'s marker (run.repository.ts:79) stays, in form, with its removal condition. Only F6.
- functions.md, units.md, simplicity.md, business-rules.md: `RunLimitPolicy.ensureBelow` and `buildStartOutcome` are pure; the second purpose of `RunFactory` and the `ActiveRun` parameter are the named departures and go no further.
- run-start.ts deleted: its check lives in `RunPolicy.ensureActive`, its choice in `RunFactory.buildStartOutcome`. `git grep` finds no leftover of RunStart, run-start, RunStatusWhere, hasStatusIn or RunWhere<S> in application, apps, kernel, packages, docs/knowledge, .misc or README.
- effect/*.md: `Match.when` needs its key present (internal/matcher.ts) and `Schema.withDecodingDefault` covers an absent or undefined key (Schema.ts); with the old optional schema the unset case fails with "exhaustive: absurd", as L3.9 says.
- callback-is-a-lambda: `Option.filter((run) => Run.guards.failed(run))` in the reply's test is right, and is the one line that differs from the compiled draft.
- data/*.md: `getOne`, `count` and `update` take typed wheres with their keys required; `status` is required on an update; no filter runs after a read; `{ id: where.id, userId: where.userId }` is the literal argument-shapes-derive-from-the-model asks for.
- writes.md, deliveries.md, records.md, flows.md: check, limits, insert, send stay in order, and the retry stays uninterruptible from the insert on. The missing transaction is the named departure.
- deliveries.md, failures.md, imports.md, module-edges.md, module-flows.md, modules.md, services.md, steps.md, layers.md, modules.md (effect), typescript.md, tables.md, models.md: no finding.
- tests/*.md: file parts in order; describe names match their neighbours; the limit is tested at both edges (9 and 10; 1 and 0); user-run-limit.test.ts and run-limit.model.test.ts follow usage's twin files; `Struct.pick(error, ['id'])` on one field has two agreeing neighbours, so no finding.
- tests/doubles.md: `recordChatReads` and `DbTransaction.layerTestAround` still have users after L3.11, so no dead support is left.
- Reds reproduced on the final state: limiter without `Effect.fromResult` 2 failed; `withRun` without the check 1; another cause in `fail` 3; `>` for `>=` 1 in the policy's file and 1 in the limiter's; reader's two wheres 3 and 3; off shape as before 1.
- commits.md: subjects are 35 to 45 characters past the prefix and round id; no body line passes 72; every message has its Refs paragraph before the trailer; the gitmoji and type pair is a listed one.
- commit-scope.md: each commit is one unit of the settled Shape, with its tests, docs and reading order. L3.5 holds two moves in one file, as the Shape's unit 1 groups them.
- Docs: architecture.md, database.md and roadmap.md lines the range makes false are updated. `.misc/readme/build.py` run in a scratch copy gives every SVG byte for byte.
- always.md, rules-for-rules.md, agents.md: no break in the range. The repository's `git status --short` was empty at the end; the scratch copies are removed.

## Design

Design pass over 92117e7f2b..555b35fc80. I read the chat module's domain/, use-cases/, services/, infra/data, infra/settings and controller whole, with the seven commit messages and the Shape. In the repository I ran `make typecheck` (no error printed) and the chat's unit cases (191 passed); I did not run lint or e2e. Alternatives were compiled and run in a scratch copy at 555b35fc80, without lint.

Verdict: no bug. The build matches the Shape, and each changed unit reads like its neighbours. One simpler form is worth taking before L4 copies the current one twice: the toggle setting (DS1). DS2 to DS4 are design options for the owner. DS5 and DS6 are small leftovers.

Answers to the brief:
- `status: []`: compiles. The SQL is `... and (1 = 0)`, so the update writes nothing and dies. The recorder answers as if it had written.
- Whole record as a where: `RunUpdateWhere` refuses it. The chat wheres are written out field by field. Two message reads still pass their where on (DS4).
- Layers: each use case's `layer` provides every kernel or module service its `make` takes, except those left to the composition root.
- L4 will meet usage's two toggle settings in the old form and `LlmUsageTotalsPolicy`, which still returns an `Effect`.

My own mistake: a probe command briefly put a stray symlink, `node_modules`, inside the gitignored /Users/v/lab/app-template/application/node_modules. I removed it, and `git status --short` is empty. I also unpacked files into an existing scratch folder, /private/tmp/claude-501/s/766244732130/scratchpad/probe, and may have overwritten an earlier probe's package.json, tsconfig.base.json and vitest.config.ts there.

### DS1 — design, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/infra/settings/user-run-limit.ts:9-19 and :28-38 (L3.9, fab6cad11d)
- Problem: Strong. The setting is a union of two env shapes whose only discriminator is a boolean literal, then a `Match` over object patterns to recover that boolean. The pinned library has a plainer form: read the toggle, then read the count only when it is on (`Config.flatMap` with `Boolean.match`, total over both sides). The union also gives the operator a misleading error. With the toggle on and no count, it first says the toggle should be "false" or unset. The misleading text comes from the union shape, not from the new match. N1's three options did not include this form, and L4 is due to copy the current one into usage's two settings.
- Evidence: Shown. The alternative type-checks in a scratch copy, and both forms were run over six environments. Unset gives none, off with count `abc` gives none, and on with `1` gives some(1), the same in both. On without a count, now: `Expected "false" | undefined at [USER_ACTIVE_RUNS_LIMIT_ENABLED]; Missing key at [USER_ACTIVE_RUNS_LIMIT]`; alternative: `Expected string at [USER_ACTIVE_RUNS_LIMIT]`. Toggle `yes`, now: two issues on the toggle; alternative: one, `Expected "true" | "false"`. `Config.flatMap` is at repos/effect/packages/effect/src/Config.ts:269.
- Rule: minimal-inside-each-unit, form: "the plainest body" ("the fewest concepts ... the flattest nesting"). It would also end the departure L3.9 names from effect-module-for-the-shape (form): "A choice by a literal of a closed set (a status, a stage) is no `Match`". The default stays on the schema, as invariant-lives-in-the-schema asks.
- Fix proposed: Before:
```ts
const UserRunLimitEnv = Schema.Union([off shape, on shape])
Config.schema(UserRunLimitEnv).pipe(Config.map((env) => Match.value(env).pipe(
  Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: false }, () => Option.none()),
  Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: true }, (on) => Option.some(on.USER_ACTIVE_RUNS_LIMIT)),
  Match.exhaustive)))
```
After:
```ts
import { Boolean as Bool, Config, Context, Effect, Layer, Option, Schema } from 'effect'

const UserRunLimitEnabled = Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))

Config.schema(UserRunLimitEnabled, 'USER_ACTIVE_RUNS_LIMIT_ENABLED').pipe(
  Config.flatMap((isEnabled) =>
    Bool.match(isEnabled, {
      onFalse: () => Config.succeed(Option.none<RunLimit>()),
      onTrue: () =>
        Config.schema(RunLimit, 'USER_ACTIVE_RUNS_LIMIT').pipe(Config.map((limit) => Option.some(limit))),
    }),
  ),
)
```
In user-run-limit.test.ts the two failing rows then expect one path each: `[['USER_ACTIVE_RUNS_LIMIT']]` and `[['USER_ACTIVE_RUNS_LIMIT_ENABLED']]`. One small loss: a missing count reads "Expected string" instead of "Missing key".
- The check: Shown in a scratch copy at 555b35fc80. I ran both forms over 6 environments: values and pass/fail agree in all of them, only the error text differs. With the toggle `true` and no count, the code now says `Expected "false" | undefined at USER_ACTIVE_RUNS_LIMIT_ENABLED` and then `Missing key at USER_ACTIVE_RUNS_LIMIT`; the alternative names only the count's key (`Expected string`). With the toggle `true` and count `0`, the first line now also blames the toggle, though it is correct. With the alternative and the two expected paths edited, tsc -b, bun lint and fmt pass, and 191 of 191 chat cases pass. `Config.flatMap` is in the vendored Config.ts. Limits: this is no bug and no strict break. The misleading first line comes from the union, which is older than L3.9, and usage's two settings have the same union. The Match itself is a departure the Shape names, and N1 settled the schema default with two arms. N1's options do not include this form, so taking it reopens N1 and is the owner's choice. `Boolean.match` is still a total match, as parts 157 and 158 ask.
- The check's fix: The reviewer's fix works as written: `Config.schema(toggle).pipe(Config.flatMap(Bool.match(...)))`, plus one expected path in each failing row of user-run-limit.test.ts. It also needs the class or toggle doc to keep the sentence that the count is never read while the toggle is off, because the fix drops the comment on `UserRunLimitEnv`. Put it to the owner as an option before L4 copies the form into usage's two settings.

### DS2 — design, refuted

- Where: /Users/v/lab/app-template/application/core/chat/infra/data/run.repository.ts:19-22 and :87-97 (L3.8, 553660e3b2)
- Problem: Worth exploring. `RunUpdateWhere` is wider than any caller needs. All 6 production calls and the 11 e2e calls I rewrote build the same thing by hand from the one Run they read: `{ id: x.id, status: [x.status] }`. The list form lets two mistakes compile: an empty list, which writes nothing and dies while the recorder answers success, and an id and status taken from different Runs. N4 refused `Pick<Run, 'id' | 'status'>` because a whole Run passed as the where would filter by every column. That goes away if the repository picks the two fields itself, the remedy N2 already uses in the services. This reopens N4, so it is the owner's choice. It does not catch every wrong guard: `update(started, started)` would still compile, as `{ id: started.id, status: [started.status] }` does today.
- Evidence: Shown. `{ id, status: [] }` type-checks and renders `where (("runs"."id" = $1) and (1 = 0))` through `DbFilter.encode(runs, Where.encode(...))`; `recordRunWrites().mock.update` answers the same call with a started Run. The alternative was built in the scratch copy: 17 call sites shortened, chat type-checks, and 190 of 191 unit cases pass after the recorder, the `runMoves` helper and the expected guards follow. The one failure is the test-local copy of the guard's text at reply-to-message.use-case.test.ts:889, which I left unedited (DS5). The e2e files were type-checked only.
- Rule: none broken. In favour: status-move-is-a-checked-transition, strict: "the write that stores a move takes the record as read with the move's result". repository-question-is-a-where still holds, as the id stays required.
- Fix proposed: Before:
```ts
export type RunUpdateWhere = Types.Simplify<
  Pick<Run, 'id'> & { readonly status: ReadonlyArray<Run['status']> }
>
runs.update(RunFactory.start(from), { id: from.id, status: [from.status] })
```
After:
```ts
/** The Run an update writes, as its caller read it: its id, guarded on its status. */
export type RunUpdateWhere = Types.Simplify<Pick<ActiveRun, 'id' | 'status'>>
// update(set, { id, status }: RunUpdateWhere)
.where(DbFilter.encode(runs, Where.encode({ id, status })))
runs.update(RunFactory.start(from), from)
```
Smaller step if the list stays: `readonly status: Arr.NonEmptyReadonlyArray<Run['status']>`. No existing chat caller changes, and tsc refuses `[]` (TS2322, shown).
- The check: The observation is true: `{ id, status: [] }` compiles and renders `("runs"."id" = $1) and (1 = 0)` (shown). But no caller does it, and in production such an update dies loudly, because `update` dies when it writes nothing. The proposed change is worse than what it replaces. N4 is settled as picked (required list). I also built the proposed type in the scratch copy: with `RunUpdateWhere = Pick<ActiveRun, 'id' | 'status'>`, both `runs.update(started, queued)` and the swapped `runs.update(queued, started)` type-check, so a swap would write `queued` over a started Run unseen. With the committed list form, tsc refuses a whole Run as the where (TS2345). The proposal therefore opens what `parameters-readable-at-the-call` (strict) forbids: "no two positional parameters of one type that can swap unseen". Its exception for a time order is "the record as read, then the record it becomes", the reverse of `update(set, read)`. The rule cited in its favour, `status-move-is-a-checked-transition`, is already met: each call passes the id and status of the Run as read.
- The check's fix: No change to the committed code. An optional one-word tightening keeps N4: `readonly status: Arr.NonEmptyReadonlyArray<Run['status']>`. The whole project type-checks with it, e2e included, and no caller changes (shown). It is not owed.

### DS3 — design, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/domain/run/run.model.ts:28-48 (the match by L3.5, 181e944058; the union is older)
- Problem: Worth exploring. The first-of-its-kind `Match` over `Match.defined` patterns exists because one error class names two failures: a Run not found by id, which the api serves, and a found Run that is no longer active, which only the worker meets. The second case is not a "not found". Because they share a class, the api's contract advertises a `{ userMessageId }` variant that no route produces. Splitting the class removes the union and the match. It changes openapi.json and the generated web client, and the Intent says the refusals stay the same, so it is a proposal for the owner and not a fix to this range.
- Evidence: Shown by search at 555b35fc80. In production `userMessageId` is put in this error only at domain/run/run-policy.ts:11 and :13. `ensureActive` is called only from use-cases/reply-to-message.use-case.ts:75, which runs in the worker (apps/queues/chat/reply-to-message.handler.ts:25 logs it as 'reply skipped'). The api's 404 schema carries both variants (apps/rest-api/openapi.json:1071, apps/web/shared/api.generated.ts:64). The split itself was not compiled.
- Rule: none broken. Relevant: wire-error-is-a-schema-tagged-error, strict: "one that never reaches the wire is a `Data.TaggedError`", which the new class would follow.
- Fix proposed: Before: `where: Schema.Union([Schema.Struct({ id: RunId }), Schema.Struct({ userMessageId: MessageId })])` with the two-arm `Match`.
After:
```ts
export class RunNotFoundError extends Schema.TaggedError<RunNotFoundError>()(
  'RunNotFoundError', { id: RunId }, { httpApiStatus: 404 },
) { override get message() { return `no Run ${this.id}` } }

/** A reply refused: the newest Run of the user message is no longer active. */
export class RunNotActiveError extends Data.TaggedError('RunNotActiveError')<{
  readonly userMessageId: MessageId
}> { override get message() { return `no active Run for message ${this.userMessageId}` } }
```
`RunPolicy.ensureActive`, the reply's signature and its handler's `catchTags` follow, then openapi.json and the web client are regenerated. If declined, the code stands as it is.
- The check: The facts hold by git grep at 555b35fc80. In production `{ userMessageId }` is put in the error only at domain/run/run-policy.ts:11 and :13. The only production call of `ensureActive` is use-cases/reply-to-message.use-case.ts:75, which runs in the worker. The api's one endpoint that declares `RunNotFoundError` is `getRun` (apps/rest-api/chat/chat.http.ts:79-80), fed by `RunRepository.getOne`, which gives `{ id }` only. apps/web/shared/api.generated.ts:64 and openapi.json still advertise the `userMessageId` variant. This is older than the range: L3.5 only changed how the text is chosen, and the Shape names that match as a decided departure and states that openapi.json and the web client stay untouched. No rule is broken. The split itself was not compiled.
- The check's fix: No change in this range. Offer it to the owner as a Later item, since it changes a served contract. A smaller form keeps the body the api serves today, `{ where: { id } }`, and only drops the second member of the union; the reviewer's `{ id: RunId }` also changes the body's shape. Either way the worker's refusal becomes a `Data.TaggedError` of its own, and `RunPolicy`, the reply's signature, its handler's `catchTags`, the tests, domain/index.ts, openapi.json and the generated client follow.

### DS4 — design, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/use-cases/reply-to-message.use-case.ts:154 and /Users/v/lab/app-template/application/core/chat/use-cases/title-chat.use-case.ts:48 (left as they were by L3.10, bc77ddf50c)
- Problem: Worth exploring. L3.10 settled that each unit writes the fields of its where itself, because any extra field of a wider record becomes a filter condition. It did so for the chat reads of the ask, the retry and the context reader. Two message reads in the same folder still pass their where on: `messages.getOne({ ...where, author: 'user' })` and `messages.getOne(where)`. `ReplyMessageWhere` and `TitleChatWhere` accept a whole message, so the same slip is open there. The Shape does not name this second form. No caller does it today: the reply's handler builds the three fields by name.
- Evidence: Shown. In the scratch copy a whole `UserMessage` type-checks as `ReplyMessageWhere`. Spread as reply-to-message.use-case.ts:154 does, it type-checks as `MessageWhere<'user'>`, and `DbFilter.encode(messages, Where.encode(...))` throws `DrizzleError: Unknown relational filter field: "run"`. This ran through the core-builder path; the relational `findFirst` was not run. The failure would be loud, not a silent wrong read.
- Rule: none. The form is L3.10's own Decision: "every field of a where becomes a condition, so each unit writes `{ id, userId }` itself".
- Fix proposed: reply-to-message.use-case.ts:154
```ts
- const userMessage = yield* messages.getOne({ ...where, author: 'user' })
+ const userMessage = yield* messages.getOne({
+   author: 'user', chatId: where.chatId, id: where.id, userId: where.userId,
+ })
```
title-chat.use-case.ts:48
```ts
- const first = yield* messages.getOne(where)
+ const first = yield* messages.getOne({ chatId: where.chatId, id: where.id, userId: where.userId })
```
- The check: Shown in the scratch copy. A whole `UserMessage` type-checks as `ReplyMessageWhere` and as `TitleChatWhere`, and spread with `author: 'user'` it type-checks as `MessageWhere<'user'>`. I also ran the path the reviewer had not: the relational `db.query.messages.findFirst({ where })` with an extra `run` throws `DrizzleError: Unknown relational filter field: "run"`. So the failure is loud, never a silent wrong read. Both real callers (the two handlers in apps/queues/chat) build the three fields by name. No rule is broken by these lines. N2 decided the form for the wheres keyed by a chat only, and the general gap (a where type accepts a whole record held in a variable) is already an open Later item with its own way out, `WhereOf`.
- The check's fix: The reviewer's fix type-checks, lints, and passes all 191 chat cases. It is optional: either take it with the second build for one form across the folder, or add these two places to the existing Later item on whole records passed as a where, whose type-level end would make the hand-copying unnecessary.

### DS5 — nit, confirmed

- Where: /Users/v/lab/app-template/application/core/chat/__tests__/testing/chat.test-util.ts:43 and /Users/v/lab/app-template/application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:889 (made dead by L3.8, 553660e3b2)
- Problem: L3.8 made `status` required in `RunUpdateWhere`, but two test texts still fall back for a missing one: `Arr.join(where.status ?? [], ' | ')`. The fallback can no longer be reached. It also tells a reader that an unguarded update is still possible, which is what the commit removed.
- Evidence: Shown. `git grep -n 'status ??' 555b35fc80 -- application/core/chat` prints these two lines. `RunUpdateWhere.status` is `ReadonlyArray<Run['status']>`, not optional, at infra/data/run.repository.ts:20-22. Neither commit L3.8 nor the Shape mentions them.
- Rule: minimal-inside-each-unit, form: "dead code removed". Judged as code the change made dead.
- Fix proposed: In both places: `Arr.join(where.status ?? [], ' | ')` becomes `Arr.join(where.status, ' | ')`.
- The check: `git grep 'status ??' 555b35fc80` prints exactly chat.test-util.ts:43 and reply-to-message.use-case.test.ts:889, while `RunUpdateWhere.status` is required at run.repository.ts:20-22. With both fallbacks removed, tsc -b, lint and fmt pass, and 191 of 191 chat cases pass. L3.8 made the fallback dead. It falls under the form part of `minimal-inside-each-unit` (dead code removed) and is in test code only, so no behaviour or test is lost.
- The check's fix: In both places `Arr.join(where.status ?? [], ' | ')` becomes `Arr.join(where.status, ' | ')`.

### DS6 — stale-doc, confirmed

- Where: /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:1395 (line at HEAD d8b03c130b; made false by L3.8, 553660e3b2)
- Problem: The Later item saying `hasAuthor` and `hasStatusIn` "are one idea over two unions" is still marked open, but L3.8 deleted `hasStatusIn`, so no pair is left. The Shape's list of Later items this build ends does not name it, so it could be missed at the step's close. Two items the Shape does list as ended or partly ended, at :1549 and :1552, also still read as open.
- Evidence: Shown. `grep -rn hasStatusIn` over application, apps, docs/knowledge and lab.md finds it only in lab.md (:590, :730, :1395, :1549). `hasAuthor` remains at infra/data/message.repository.ts:46.
- Rule: none. This is the ticket's open-work list.
- Fix proposed: Close :1395 with "ended by `L3.8`: `hasStatusIn` is gone, `hasAuthor` stands alone". Mark :1549 ended for the Run by `L3.8`, with `MessageRepository.getOne<A>` kept as its caller narrows. Mark :1552 ended in part by `L3.7`, whole once the owner's part 226 unit lands.
- The check: At HEAD, lab.md:1395 still says `hasAuthor` and `hasStatusIn` are one idea over two unions, open. git grep at 555b35fc80 finds `hasStatusIn` only in lab.md, and `hasAuthor` alone in message.repository.ts:46. The Shape's list of Later items this build ends (lab.md:770) does not name this item. :1549 and :1552 also still read as open. The ticket is the main session's record, not part of the seven commits, so no commit in the range is at fault.
- The check's fix: Close :1395 as ended by `L3.8`. The reviewer's list is short. Also close :1534 (an update without `status` compiles unguarded; ended by `L3.8`) and :1561 (the retry's transaction around its one insert; ended by `L3.11`), both of which the Shape says this build ends. Mark :1549 ended for the Run by `L3.8`, its `MessageRepository.getOne<A>` half staying with the generics rule. Mark :1552 and :1560 ended in part by `L3.7`, since both still name the deleted run-start.ts. Do it in the step's record, together with the part 226 unit that ends :1552 whole.

Checked and found right:

- Neighbours: `RunLimitPolicy.ensureBelow` follows `RunPolicy.ensureActive`; `RunFields` sits in its model's file as `MessageFields` does; the toggle's default has the form of kernel/config/config-stage.ts:28; the retry's bare insert follows `createChat` in user-chat-controller.ts:93.
- `RunStartOutcome` beside `RunFactory`: same placement as `AskableChat` in chat-ask.ts and `ChatContextCut` in chat-context-cutter.ts, each beside the unit that makes it. No other unit has its purpose: `git grep RunStartOutcome` finds only run-factory.ts and its test.
- `Match.exhaustive` in `RunNotFoundError.message` does refuse a new key: adding a third struct to the where's union in the scratch copy fails tsc at run.model.ts:46 (TS2345).
- No new or renamed module service in the range, so `name-carries-its-role` has nothing new to judge.
- `RunUpdateWhere` refuses a whole Run and a missing status, as commit L3.8 states (types read, not rerun). `RunWhere` accepts a whole Run, but its one production caller, user-chat-controller.ts:152, writes the three fields out.
- `Effect.fnUntraced` in chat's domain/: none left. Ternaries over a status or a `_tag`, and `'key' in` tests, in chat's production code: none found by search.
- The remaining generic `getOne` is `MessageRepository.getOne<A>`, and the reply narrows it to 'user'. It is kept by L3.8's Decision.
- Layers: `RetryMessageUseCase.layer` no longer provides `DbTransaction` and its `make` no longer asks for it. The test layer still offers one for the ask and the reply, and `make typecheck` passes over the apps that compose the real layers.
- New tests: the `RunLimit` bounds (1, 0, 2.5), the setting's five cases and the moved `buildStartOutcome` cases state outcomes by value. The two `RunNotFoundError` text cases are the settled N7. None only asserts the code back to itself.
- The dropped `RunStart` refusal case is held by run-policy.test.ts and by the reply's test, as commit L3.7 says (read, not rerun with a break).
- `git status --short` in the repository is empty at the end of this pass.

## Outside

Outside pass over 92117e7f2b..555b35fc80: the importers, docs, settings, e2e flows and traces beyond the changed files.

Verdict: nothing outside the changed files breaks. One line of docs/knowledge is now inexact (fix now). One rule line waits for L3's second build, and its drafted diff does not yet reword it.

How I checked:
- `make typecheck` exits 0. The whole unit project passes, 87 files and 550 cases.
- `git grep` for each changed or removed name ran over application, apps, kernel, packages, runtime, scripts, docs/knowledge, .misc, README, .claude and every CLAUDE.md.
- `build.py` ran in a scratch copy of 555b35fc80; all seven SVGs match the committed ones.
- The old and new `UserRunLimit.layerFromConfig` ran side by side over 13 environments, with the same outcome in each.
- I read apps/e2e/api/chat.e2e.ts and searched the module's `__e2e__` for its Run reads and updates.

Not run: `make check`, any e2e, and a live trace. The observability finding comes from reading the code.

The stale roadmap entry near 841-845 predates the range, and the implementer already named it, so I do not raise it. The root CLAUDE.md's Run statuses (`generating`, `done`) also predate the range, and research/l3/rules.diff already removes `generating`. No commit message was found to hide a departure outside chat.

### O1 — stale-doc, confirmed

- Where: /Users/v/lab/app-template/docs/knowledge/observability.md:10 (left unchanged by L3.11, 555b35fc80, which made it inexact)
- Problem: The line says that under the api's POST come the services' spans, then `sql.transaction` and each statement, then `MessageQueue.send`. Both POSTs that send a reply event (ask and retry) matched it before. After L3.11 a retry's trace has no `sql.transaction` span. An operator following a retried message by this line looks for a span that is never there.
- Evidence: `git grep -n 'transaction' 555b35fc80 -- application/core/chat/use-cases/retry-message.use-case.ts` prints nothing, and `runs.insert(...)` runs bare. The span is made only by `withTransaction`, at repos/effect/packages/effect/src/sql/SqlClient.ts:742. L3.11's own message says "the retry's trace loses its transaction's span", yet the range does not touch this file. No live trace was run.
- Rule: none (a doc line made false by the change; one-change-per-commit, strict: "its tests and docs with it")
- Fix proposed: FIX-NOW. In docs/knowledge/observability.md:9-10 replace "spans, `sql.transaction` and each statement with `db.query.text`, then `MessageQueue.send`." with "spans and each statement with `db.query.text`, an ask's writes under one `sql.transaction`, a retry's one insert under none, then `MessageQueue.send`." and rewrap the paragraph.
- The check: Shown by static reads and searches at 555b35fc80; no live trace was run. docs/knowledge/observability.md:9-10 still says that under the api's POST come the services' spans, `sql.transaction` and each statement, then `MessageQueue.send`. In application/core/chat/use-cases/retry-message.use-case.ts the write is a bare `yield* runs.insert(ChatRetry.buildRunFields(failed))`, and neither the use case nor its layer has `DbTransaction`. In the vendored Effect the span name `sql.transaction` occurs once, at repos/effect/packages/effect/src/sql/SqlClient.ts:742, inside `withTransaction`. `git grep withTransaction` over application, kernel and packages gives one caller, packages/db/db-transaction.ts:15. `DbTransaction` is used only by ask-message, reply-to-message, user-store (`create`) and llm-price-refresher, and by nothing the retry calls (RunLimiter, ChatRepository, RunRepository, usage limits). So an accepted retry's POST has no `sql.transaction` span, while an ask's still has one. L3.11's own message says the retry's trace loses the span, but the commit edits only docs/knowledge/roadmap.md among the docs. No Decision of the Shape names this doc line as left stale.
- The check's fix: The reviewer's place is right, but the wording can be shorter. In docs/knowledge/observability.md:9-10 replace "spans, `sql.transaction` and each statement with `db.query.text`, then `MessageQueue.send`." with "spans and each statement with `db.query.text`, an ask's writes under one `sql.transaction`, then `MessageQueue.send`." and rewrap the paragraph. The clause about the retry's insert having no transaction is not needed.

### O2 — stale-doc, confirmed

- Where: /Users/v/lab/app-template/.claude/rules/principles/writes.md:37-38 (rule text; the code departs from it since L3.11, 555b35fc80)
- Problem: The departure itself is decided and named, so it is not raised. What is open is the follow-up. The lab's Decision and L3.11's message both promise that this line changes in the second build, but the drafted research/l3/rules.diff edits only the next bullet and the Purpose, and leaves this line as context. Applied as drafted, the rule would still ask for a transaction around the retry's one insert.
- Evidence: `grep -n 'The writes commit in one' docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/rules.diff` gives line 1219 only, an unchanged context line of the writes.md hunk. L3's Notes in lab.md (D15) say the wording still has to be fixed before the line lands.
- Rule: flow-commits-whole-or-writes-nothing, strict: "The writes commit in one transaction of this module, opened through the codebase's one way to open a transaction"
- Fix proposed: FOR-L3's-SECOND-BUILD. Add the reworded bullet to the writes.md hunk, for example: "Writes that must commit together do so in one transaction of this module, opened through the codebase's one way to open a transaction, which the project's instructions name; a single write commits alone and opens none." Check it against the next item's "stored afterwards, in a transaction of its own", as the D15 note asks.
- The check: Shown, but narrower than stated: this is a gap in a draft for the second build, not a defect of the range. `grep -n 'commit in one' research/l3/rules.diff` gives only line 1219, an unchanged context line. The writes.md hunk there edits only the next bullet and the Purpose, so applied alone it would leave the rule asking for a transaction around the retry's insert. The follow-up is not lost, though. lab.md:775-777 has a Later item that ends in L3's second run with the reworded line. lab.md:1306-1308 (part 212) records the wording the owner accepted: "A write that commits alone is that one statement, with no transaction opened." An earlier wording is drafted in research/l3/probes/D15-A.diff. The departure in the code is decided and named in L3.11's message.
- The check's fix: Nothing changes in the range. In the second build, add to the writes.md hunk of rules.diff the wording the owner accepted in part 212, not the reviewer's new sentence: "A write that commits alone is that one statement, with no transaction opened." It goes under `flow-commits-whole-or-writes-nothing`, where D15-A.diff put its line (the Applicability). In the same edit, settle the pull that L3's D15 note names with the next item, "its answer is stored afterwards, in a transaction of its own", for example as "its answer is stored afterwards, outside that transaction". That second wording is my proposal and needs the owner's word.

Checked and found right:

- Importers: `make typecheck` exits 0; no reference to `RunStart`, `RunStatusWhere`, `hasStatusIn` or `run-start` is left in application, apps, docs/knowledge, .misc or README, and no `.decide` in application or apps
- Published names: chat's index.ts and domain/index.ts are not in the range's diff; `RunStart`, `RunFields`, `RunWhere`, `AskMessageWhere` and `ContextChatWhere` were never exported from them
- Chat's /testing entry: the recorder it re-exports now takes the required `status`; the api and queues tests that import the entry name no recorder of Run writes, and they pass
- Run updates: every `runs.update` call found in chat's code, tests and `__e2e__` passes a status, so the required guard changes no caller
- No file under kernel, packages, runtime, scripts, apps, the migrations or the queues' folder changed (`git diff --name-only`)
- README images: `build.py` in a scratch copy rewrites all seven SVGs to the committed bytes; its pattern tiles and how-it-works text still match the code (the one-transaction tile is the ask's)
- docs/knowledge/architecture.md:324 names existing files and classes; the module map and the factory row are still true
- docs/knowledge/database.md: the where paragraph, the guards, the flows that open a transaction (it never listed the retry), the Run's life, stuck Runs and the sends are true after the range
- docs/knowledge/glossary.md: the Ask, Run, Retry, Policy and Move entries are not made false by the range
- docs/knowledge/roadmap.md: the edited entries (advisory lock, retry race, reply's start, toggle copies, `$count` anchor) match the code; `apps/api/api.layer.ts:62-66` still lands on the three settings
- Toggle: old and new settings gave the same outcome over 13 environments (unset, empty, false, true, True, 0, with and without the count); .env.example:33-39, aws.md:164-165 and tooling.md:429,432 stay right
- runtime/ and scripts/ neither write nor name USER_ACTIVE_RUNS_LIMIT*; an unset toggle in a Lambda still reads as off
- apps/e2e: the stand provides `UserRunLimit` as none; the retry and retry-race cases rely on the active Run's index and the row count, not on a transaction, and the comment "dies on a write" still holds
- Traces: no test or source file in application, apps, kernel, packages, runtime or scripts mentions a tracer or a span, so none reads the retry's span tree
- Instruction files: application/CLAUDE.md:70-72 (a transaction opens only through `DbTransaction.run`) and `write-opens-no-transaction` stay true with the bare insert
- Unit project: 87 files, 550 cases pass; the repository's `git status --short` is empty at the end

