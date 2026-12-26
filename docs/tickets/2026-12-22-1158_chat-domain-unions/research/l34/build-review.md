# L34: the triage's small fixes, the build and its review

An `implementer` and a `reviewer`, each `opus medium`; 463,407 tokens.

## Summary

Range e143f5f4b6..5f18de240e: 5 commits, 5 files, +84 -16, no production file touched. One defect and five notes.

The defect is one clause of the new worktree item in the roadmap. It says git refuses the taken name without `KEEP=1`. That holds only where the first tree was also made without it.

**The test is right.** With `inFlight.release(1)` removed, the new case alone fails: 1 failed, 11 passed of 12. With the source untouched it passed 20 runs of 20, at 19-20 ms by the reporter, on no real clock.

**Gates in my copy of HEAD:** `make typecheck` exit 0; `make lint` exit 0 (379 files linted, 415 formatted); unit project 505 passed of 505 in 89 files.

**Intent:** all four fixes and all five roadmap items are there, and nothing unasked was added. The `.env.example` edit is a needed correction of a sentence that contradicted the fix.

**Rules read whole, no finding:**
- tests: `cases`, `verdicts`, `effect`, `doubles`, `source`, `levels`
- always and workflow: `always`, `rules-for-rules`, `commits`, `commit-scope`, `agents`; `pull-requests` does not apply, as no PR is in the range

**Rules inconclusive:**
- `tests/backend`: read only up to the first clauses of its one rule. It concerns backend behaviour, which this case does not claim.
- `principles/*`, `effect/*`, `typescript`, `deploy`: listed by `make review-rules` for the test file, but not opened.

Not judged: none of the range's files.

## defects

- F1 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/roadmap.md:840 [Brief (3): each roadmap item true against the code at the head; claim-only-what-was-seen]: The item says "without `KEEP=1` git refuses the second branch `wt/<name>`". That is true only if the first tree was also made without `KEEP=1`. If the first tree used `KEEP=1` (the lab's own way, by tooling.md), no branch `wt/<name>` exists. A second tree with the same name and no `KEEP=1` then also passes silently, with the same `STAGE`. A reader who trusts the clause would limit the fix to `KEEP=1` and leave half the hole open. || shown: scripts/worktree/worktree.service.ts, setUp: `if (!keep) yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(name)])` is the only refusal by branch, and `STAGE` of the other trees is never read. Probe in a scratch repository: first worktree left on `lab/one` (as `KEEP=1` leaves it), then `git branch -m wt/x` in the second: exit 0. `make worktree` itself was not run. || proposal: Replace the clause with: "git refuses the second branch `wt/<name>` only where both trees were made without `KEEP=1`". Open the item with "in a second tree, where either tree has `KEEP=1`".

## notes

- F2 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/aws.md:182 [Brief (2): no claim beyond the lab's records]: The cause is supported by the records, but the words "with no message" are not. They come from the triage's text. The lab says the repair hangs "instead of failing". Its record of 2026-12-23 has a repair that printed `InvalidVpcID.NotFound` and then hung. A developer who sees that error and then a hang falls between this row and the one above it. || shown: `git grep` in lab.md: lines 12320-12328 and 16407-16411 (oom, 33 containers, 155 MiB, 7.7 GiB, hung 15 minutes in four trees, a push in its hook) say nothing about output; line 16700: "`InvalidVpcID.NotFound`, two runs of two), then hung". `ProgramService.run` inherits stdout and stderr. || proposal: Drop "with no message": "a `git push`, `make check` or `make test-e2e` hangs".

- F3 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/aws.md:182 [Brief (2): is the sentence true and useful against the records]: The row ends by pointing to `make worktree-remove` for trees no longer used, as the way to have fewer stages up. That works before the kill. After it, by the lab's record, the old database containers still stand and no stage reaches them, so neither `make reset` nor `make worktree-remove` frees their memory. The reader is not told, and the emulator can be killed again. || shown: lab.md:12331-12333: "The 31 database containers from before the restart still stand, unreachable by any stage: the owner's to remove". Not reproduced; no Docker was run. || proposal: Add at most one clause: "the database containers from before the restart stay and are removed by hand". Or leave it, if the owner wants the row minimal.

- F4 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/aws.md:179 [Brief (2): a neighbouring sentence contradicted]: The row "a deploy fails midway" still says "or run `make app-start` again". The new roadmap item (roadmap.md:847-855) says that rerun can stop at the repair with code 3. Both now stand in the docs. The roadmap item names the row and links to it, and the implementer disclosed it. || shown: Read: repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:67-71 and :105-106 set code 3; `StageService.start` runs drift first through `runAll`; `ProgramService.run` fails on any code but 0. Not run. || proposal: Leave it with the roadmap item, or add six words to the row: "if its repair stops, `make reset`".

- F5 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/roadmap.md:865 [Brief (3): each item true to its source]: The item on a chat created with its first message leaves out one part of the lab's entry: the chat and its first message are stored by one command, and the flow after it stays as it is. It then lists as open "whether the chat stays when a limit refuses the ask". Stored together, after the limits' check that `AskMessageUseCase.ask` makes before its write, a refused ask would leave no chat. So the lab's entry already leans to an answer. || shown: lab.md:16701 ("the chat and its first message are stored by that one command, and the flow after it stays as it is"); `AskMessageUseCase.ask` calls `limiter.ensureWithinLimits` before `storeMessage`. The owner's own line, lab.md:13562-13564, does not say it, so the detail may be the main session's. || proposal: Add "the chat and its message stored by one command" to the item, and keep only the question about `ChatInitialized` as open.

- F6 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/roadmap.md:874 [Brief (3): each item true against the code at the head]: "`ChatContextReader.read` hands over every message" holds for an uncut chat only. After a cut it reads from the context's head message on. The conclusion stands, since the unanswered message and the new one are normally after the head. || shown: application/core/chat/services/chat-context-reader.ts: `onSome: ({ headMessageId }) => ({ id: { from: headMessageId } })`; its doc: "the messages from that head, every message of an uncut chat". || proposal: Optional: "hands over every message from the context's head".

## unverified

- `make worktree`, `make check` and `make test-e2e` were not run, as the limits forbid them. The worktree items are read from code, plus one git probe in a scratch repository.

- The hang of `alchemy drift --repair`, the memory kill and the leftover containers come from the lab's record only.

- Exit code 3 after an interrupted deploy is read from Alchemy's source, not run.

- How the model weighs an unanswered message beside the new one needs a live call, as the item itself says.

- The implementer's `make check` and `make docs` results were not repeated.

## checkedRight

- C1 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/packages/aws/queue/__tests__/queue-poll.test.ts:242 [test-checks-a-requirement, case-reads-whole, test-verdict-is-determined, case-owns-its-environment, effect-test-is-an-effect, effect-double-is-a-layer, test-support-lives-with-its-users]: The case catches the lost release and only it, does not flake, waits on no real time, and follows the file's form. The 200 yields, the literal 11 and `layerSqsTest` are used the same way by its neighbours. || shown: Release removed in my copy: `AssertionError: expected [] to deeply equal [ 'p1' ]`, `Tests 1 failed | 11 passed (12)`. Source untouched, 20 runs: 12 passed each time, the case 19-20 ms, the file's run 171-186 ms. || proposal: None.

- C2 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/aws.md:215 [Brief (2): every path exists]: Both places now name `infra/queues/`, and the rest of the "Queues" paragraph is only rewrapped. architecture.md already names the same folder at lines 244, 303, 329-330, 526-527 and 617. || shown: `git ls-files application` lists only core/chat/infra/queues/{chat.events,chat.queues,index}.ts as queues files. The paths I spot-checked in the two sections are tracked: runtime/resources, application/package.json, apps/queues/app.queues.ts, packages/aws/s3, runtime/apps/workers.app.ts, runtime/templates/lambda-worker.template.ts, apps/workers/workers.main.ts and Alchemy's FunctionBundle.ts. || proposal: None.

- C3 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/tooling.md:384 [Brief (2): behaviour as the code reads]: The `make worktree` sentences, the `PORT_BASE` row and the `.env.example` comment are true. The file is written whole from three entries, with the main tree's key, and `make setup` only appends a name that is missing. The `.env.example` edit was needed, as its old comment said the opposite. || shown: worktree.service.ts, setUp encodes `TreeDotEnv` with ANTHROPIC_API_KEY, PORT_BASE and STAGE; config-writer.ts:73 "Replaces the file whole", :104 `fs.rename(temporary, path)`; Makefile:38-43 greps before each append. Read, not run. || proposal: None.

- C4 /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/docs/knowledge/roadmap.md:836 [Brief (3): true, in the section's form, no duplicate]: Apart from F1, F5 and F6, the five items hold, in the section's form (a dated bullet, the place, the ways out). None repeats another roadmap line. The two corrections against the triage that I traced in the code are right: each tree's own `.alchemy/` with a random name suffix, and two text blocks in one user turn. || shown: Alchemy's PhysicalName.ts:74 takes the suffix from `instanceId`, and runtime/CLAUDE.md:19 says a resource has no physical name; message-queue.ts `buildConsume` annotates only `queueMessageId` and `queue`, both handlers annotate the same three ids; the chat events hold ids alone; `ChatHttp` `create` has no payload; AnthropicLanguageModel.ts:935-960 pushes one text block per message of the group. A grep of roadmap.md for KEEP=1, drift, createChat, `queue message failed`, `first message` and unanswered found no earlier item; line 495 only lists the drift workaround for ticket 37. || proposal: None.

- C5 6e59df430e..5f18de240e (commit messages) [commit-format, subject-line, refs-paragraph, round-id-opens-the-subject, gitmoji-and-type, one-change-per-commit, claim-only-what-was-seen]: Subjects are 36 to 45 characters past the prefix and round id, imperative, with allowed gitmoji and type pairs. No body line passes 72. Each has `Refs:` before the trailer. A build's commits carry no source, as the lab skill says. Each fact names what showed it, or says it was only read or comes from the lab's record. || shown: `git log --format='%s%n%b' | awk 'length>72'` prints only the five prefixed subjects. The red run and the 12 of 12 were reproduced. The implementer's own `make check` runs were not repeated. || proposal: None.

## The build's report

L34 is built: five commits on `chore/chat-domain-unions-L34` in `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple`. The tree is clean and nothing is pushed.

## Commits
| Hash | Subject | Files |
|---|---|---|
| `6e59df430e` | `:white_check_mark: test(chat-domain-unions): L34.2 Show the poller frees an empty receive's slot` | `packages/aws/queue/__tests__/queue-poll.test.ts` (+18) |
| `3f04eea22c` | `:memo: docs(chat-domain-unions): L34.3 Point the queue guide at infra/queues` | `docs/knowledge/aws.md` (+14 −13) |
| `a072368cd3` | `:memo: docs(chat-domain-unions): L34.4 Say a worktree's rerun rewrites .env` | `docs/knowledge/tooling.md`, `.env.example` (+5 −3) |
| `8ec7e15d17` | `:memo: docs(chat-domain-unions): L34.5 Name the push that hangs on a full emulator` | `docs/knowledge/aws.md` (+1) |
| `5f18de240e` | `:memo: docs(chat-domain-unions): L34.6 Move five deferred items to the roadmap` | `docs/knowledge/roadmap.md` (+46) |

Total from `e143f5f4b6`: 5 files, +84 −16.

## Verification
- **`make check` before the first commit:** exit 0, 504 unit and 144 e2e cases.
- **`make check` after the last commit:** exit 0, 505 unit and 144 e2e cases.
- **One `make check` in between:** exit 2, at `docs`, on a 106-character line of my uncommitted roadmap text. I rewrapped it before the commit.
- **Each docs commit:** made behind `make docs` exit 0.
- **The test commit:** made behind `make lint typecheck` exit 0, with the unit file green.

**The test** is `QueuePoll.poll > handles a message received after more empty receives than batches in flight`: eleven empty receives, then a message.
- With `inFlight.release(1)` removed: `AssertionError: expected [] to deeply equal [ 'p1' ]`, 1 failed and 11 passed of 12.
- With it back: 12 of 12 passed, and the diff of `queue-poll.ts` is empty.

## Doc fixes, before and after
- **L34.3, two places in `aws.md`:**
  - Before: "add its class to its module's `queues/<module>.events.ts` …" and "module's `queues/<module>.events.ts` holds its events …".
  - After: the same sentences with `infra/queues/…`, and `infra/queues/index.ts`. The rest of that paragraph is only rewrapped.
  - Every other path the two sections name is tracked.
- **L34.4, `tooling.md`, Worktrees:**
  - Before: "Every step is safe to repeat, so a rerun finishes a run that stopped midway."
  - After: "… that stopped midway; but it writes the tree's `.env` anew, with the main tree's `ANTHROPIC_API_KEY`, the stage and a port base alone, so any other line you added there is lost: keep a copy first."
  - The `PORT_BASE` troubleshooting row now adds: "a line you added to its `.env` is lost (Worktrees)".
- **L34.4, the `.env.example` comment:**
  - Before: "and each writes a name only when no `NAME=` line holds it yet."
  - After: "`make setup` writes a name only when no `NAME=` line holds it yet, `make worktree` the whole file anew."
- **L34.5, a new row in `aws.md`, When the stand fails** (nothing named the hang before):
  - When: "a `git push`, `make check` or `make test-e2e` hangs with no message".
  - Then: "the e2e run's `alchemy drift --repair` may not return after floci restarted without its resources, as when Docker killed it for memory with many trees' stages up (seen with 33 database containers in 7.7 GiB); stop the command, `make reset`, then run it again, at the cost of the tree's dev data; `make worktree-remove` destroys the stage of a tree you no longer use".

## Roadmap items
All five are at the end of "From `chat-domain-unions`", dated 2026-12-26. None was there before in other words.
1. **E009.a with E052.d:** `make worktree … KEEP=1` with a taken name gives two trees one `STAGE` in silence. The kept link still leads to the first tree. Ways out: refuse a stage another tree's `.env` holds, or leave the names to whoever gives them.
2. **E034.d:** after a deploy is cut off midway, `drift --repair` exits 3, so `make app-start` and `make test-e2e` stop before the deploy that would recover it. Ways out: go on to the deploy on code 3, or wait until the repair step itself goes (ticket 37).
3. **E022.d:** `queue message failed` names the queue and SQS's message id, not the chat, message or user. Way out: `buildConsume` annotates the decoded message's fields, and the two handlers drop theirs.
4. **E058:** a chat created with its first message and an optional title in one request, by the owner's word of 2026-12-23. To settle: whether the chat stays when a limit refuses the ask, and whether `ChatInitialized` is still sent for a chat that came with a title.
5. **E099.a:** an unanswered message and the new one reach the model in one user turn. The item says how the model weighs them needs a live call and was not run. Ways out: leave the unanswered message out, mark it, or explain such a turn in the prompt.

**Corrected against the triage:**
- **E009.a:** by reading, a reset of one tree does not destroy the other's database. Each tree's state is in its own `.alchemy/`, and physical names end in a random instance id. The command also refuses the name when a file or folder beside the tree bears it.
- **E034.d:** exit 3 also follows a repair that ran, if a resource is still mid-flight.
- **E099.a:** the two texts are sent as separate blocks of one turn, not merged into one text.

## Deviations
- **Assumed:** should L34.4 also touch `.env.example`? The options were that comment too, or `tooling.md` alone. I fixed the comment, because it said the opposite of the new sentence (`one-home-per-requirement`, and the search for leftovers).
- **Assumed:** the L34.5 row says "may not return". The lab's records hold both a repair that failed with `InvalidVpcID.NotFound` and one that hung.

## Unverified
- `make worktree` was not run, as the limits forbid it.
- The hang, the memory kill and the way out come from the lab's record, not a new run.
- The exit-3 stop and the claim that a reset leaves the other tree's database are read from code only.
- The two `.env` files with one `STAGE` were seen by an earlier agent, by the lab's record.

## Later
- `docs/knowledge/aws.md:179` still advises running `make app-start` again after a deploy that failed midway, which roadmap item 2 says can stop at the repair. Its fix belongs with that item.
- `.env.example:51` is a comment line over 100 characters, there before this step.