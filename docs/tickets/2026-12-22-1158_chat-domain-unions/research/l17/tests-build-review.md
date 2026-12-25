# L17, the tests by level: the build review

One workflow over `15f012be8e..451a1039ed` (`L17.7` to `L17.9`): Intent (`opus medium`), Rules
and Hunt (`opus high`), then a second reader (`opus high`) over every finding. Four agents,
873,526 tokens. Its answer: 7 findings from 3 of 3 reviewers; second reader: 7 confirmed (0 for the owner), 0 refuted, 0 unsettled; of a kind never deferred: 0. All seven are fixed in `L17.10`.

## Confirmed

- I1 [intent] doc docs/knowledge/testing.md:161 — The row "two requests at once -> a race on Postgres: rival requests, an outcome that holds whoever wins" no longer describes the suite: after Decision 1 two asks or two retries at once are not raced, the only concurrent e2e case is one queue message delivered twice, and the active Run's index is proven by a second insert in sequence. The Shape's list of sentences made false missed it. — shown — second reader: confirmed: The right side of the row still holds, and it is the form the strict race clause asks for. The left side promises a race for two requests, which the suite no longer has; what is raced is one queue message delivered twice. Smallest change: the left side of docs/knowledge/testing.md:161 becomes `one message delivered twice`, with the right side kept. This is a wording fix in a doc, of low weight. — fix: Reword the row's left side to what is raced, e.g. "one message delivered twice", keeping the right side.

- I2 [intent] doc docs/knowledge/roadmap.md:264 — "the e2e's scripted assistant producing a file" names a double this range removed: the stand now runs the chat's own assistant over a scripted Anthropic API. — shown — second reader: confirmed: The double the line names is gone: the stand runs the real ChatAssistant over a scripted Anthropic API. Smallest change: `the e2e's scripted Anthropic API producing a file` at roadmap.md:264, rewrapped. — fix: Write "the e2e's scripted Anthropic API producing a file".

- R1 [rules] message removed-case-leaves-its-claim-proven (strict) apps/e2e/api/chat.e2e.ts:152 — L17.9's message cuts the removed title 'an ask whose Run is refused leaves no message and no chat change' at an ellipsis and names only L17.7's refused-write cases for it. The refused ask (ask-message.use-case.e2e.ts:34) asserts the defect and the messages, never the chat, so 'no chat change' has no named successor. The behaviour is still proven, by the unit case "reads the chat, inserts the user's message, …, writing no chat, …" (ask-message.use-case.test.ts:50); only the message is incomplete. — shown — second reader: confirmed: The behaviour is still proven by the unit case at ask-message.use-case.test.ts:50, so the suite lost nothing. Only the message fails `removed-case-leaves-its-claim-proven`, whose clause says `the change's message names it`. Smallest change: name that unit case as the proof of 'no chat change' in the next commit's message or the PR's description, with no amend and no code edit. — fix: Name that unit case as the proof of 'no chat change' in the PR's description or the next commit's message; no code change and no amend.

- R2 [rules] rule effect-module-for-the-shape (form) application/core/chat/__e2e__/use-cases/reply-to-message.use-case.e2e.ts:104 — The new race case maps over a filter, `Arr.map(Arr.filter(usages, …), …)`, where the rule asks 'filter then map `Arr.filterMap`'. Only one neighbour filters then maps (reply-to-message.use-case.test.ts:162), and queue-poll.test.ts:358 takes Arr.filterMap for this shape, so no two agreeing neighbours outvote the clause. — n/a — second reader: confirmed: This is a form break in new code. Smallest change: `Arr.filterMap(usages, ({ purpose, userId }) => purpose === 'reply' ? Result.succeed(userId) : Result.failVoid)`, compared with `[owner]`, and `Result` added to the import from 'effect'. — fix: Write `Arr.filterMap(usages, ({ purpose, userId }) => purpose === 'reply' ? Result.succeed(userId) : Result.failVoid)`, still compared with `[owner]`.

- H1 [hunt] test application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:307 — Lost claim: no case shows that the ask's event is sent after the COMMIT. Input: transaction.run moved from storeMessage to the whole ask, or the send moved to the end of storeMessage. Wrong outcome: the event goes out before the commit; a worker that reads first gets MessageNotFoundError, which ReplyToMessageHandler logs as skipped, so the Run would stay queued and the chat busy (last step read, not run). The case narrowed by L17.7 caught the first break, so the message of 8d122eb891 ('the refused ask holds it') is false for it. — shown — second reader: confirmed: No unit or integration case shows that the event is sent after the commit. The narrowed unit case held that for break 1, so the message of 8d122eb891 ('the refused ask holds it') is false on this point; break 2 was not caught before the range either. Assumed (h) does not settle it: it gives the rollback to Postgres and says the event after the store 'stays a unit's', and the cost it states does not name this loss. Smallest change: in the order case at :307 pass `transaction: DbTransaction.layerTestAround(record('transaction'))` and expect 'transaction' before 'message inserted' and after 'Run inserted', ahead of 'event sent'. The commit's message should say why the ask's unit file takes that double again. No case is added and no production code changes. — fix: In the same order case pass transaction: DbTransaction.layerTestAround(record('transaction')) and expect 'transaction' before 'message inserted' and after 'Run inserted', ahead of 'event sent'. Tried in the copy: green on the code, red on both breaks.

- H2 [hunt] test application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:494 — Lost claim: no case shows that the context's cut is written inside the completion's transaction when the break moves it after. Input: cutChat run after completeRun's transaction. Wrong outcome: the reply commits without its cut, and a cut that then fails leaves a completed Run whose paid summary is lost. The refused completion cannot see it, as the refusal stops the reply before the late cut, so the Shape's 'red with either write out of the transaction' holds only for a write moved before it. — shown — second reader: confirmed: The claim is lost only for a cut written after the commit; the reply's message needs nothing more. Smallest change: in reply-to-message.use-case.test.ts:494 add `chatWrites: (yield* repositories.chats.updates).length` to what `count` pushes, and expect 0 at the transaction's open and 1 at its close. This is an extra count in a kept case, not a new case. — fix: Add chatWrites (the length of repositories.chats.updates) to what the kept case at :494 counts: 0 at the transaction's open, 1 at its close. Tried in the copy: green on the code, red with the cut before or after the transaction.

- H3 [hunt] test application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:721 — Low, there before the range and left open by the new integration case. Input: the delivery that loses the start's guard writes the Run failed. Wrong outcome: the user is billed and gets no reply, while 'of one message delivered twice at once bills its user for one reply' and every unit case stay green; the unit case's title claims 'leaving the rival's Run to it' but never looks at the writes. — shown — second reader: confirmed: This is a test gap older than the range, not a bug in the code: the unit case never checks the half of its title about the rival's Run. The break needs both an error write on the start and no guard on it, as a write guarded by 'queued' would match no row, so the weight is low. Smallest change: in the case at :721 count the calls of `runs.update` in its double and assert 1; leave the integration case as it is. — fix: In the unit case at :721 count the calls of runs.update and assert 1. Tried in the copy: green on the code, red on the break. Leave the integration case as it is: a second delivery that reads the Run already started fails it by design, so asserting the status there could change from run to run.

## Not judged

- intent not judged: the runtime behaviour of the e2e cases (apps/e2e/api/chat.e2e.ts, apps/e2e/testing/stand.test-layer.ts and the two new files under application/core/chat/__e2e__/use-cases/), read but not run, as make test-e2e is the Hunt reviewer's; so also the 152 count by a run, the breaks the messages call seen red, and floci's refusal timings.
- rules not judged: none unread; by reading alone, without a run: application/core/chat/__e2e__/use-cases/ask-message.use-case.e2e.ts, application/core/chat/__e2e__/use-cases/reply-to-message.use-case.e2e.ts, application/core/chat/__e2e__/infra/data/run.repository.e2e.ts, apps/e2e/api/chat.e2e.ts, apps/e2e/testing/stand.test-layer.ts (they need a backend, which the brief leaves to the Hunt pass or to a Postgres I did not start)
- hunt not judged: docs/knowledge/ (ai.md, architecture.md, roadmap.md, testing.md, tooling.md), as this pass hunts in the tests; the system cases' breaks, read only, as they cannot be made in a copy; the slowest system case, as the target prints no time per case; kernel/data/__e2e__/chat/run.table.e2e.ts as the index's second proof, as my limits allow only files under application/.

## The intent report

# L17, pass Intent (I), range 15f012be8e..451a1039ed

**The build is its Shape: two small doc findings, no lost claim and no scope creep.** I applied the five drawn diffs (L17.4 to L17.6, then the yes of questions 2 and 3) to an archive of 15f012be8e and compared it with an archive of 451a1039ed by `diff -ru`, leaving out `.git` and the ticket folders. Only two files differ.

## Findings

- `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L17-tests/docs/knowledge/testing.md:161` — I1, doc, intent "does any other sentence turn false" — "two requests at once ─▶ a race on Postgres: rival requests, an outcome that holds whoever wins" → a reader expects two asks or two retries at once to be raced. After Decision 1 they are not: the one concurrent case left in any `.e2e.ts` is a queue message delivered twice, and the active Run's index is proven by a second insert, one after the other. The Shape's list of false sentences missed this row. — shown: `git grep -nE "concurrency: 'unbounded'" -- '*.e2e.ts'` finds only reply-to-message.use-case.e2e.ts:100 — reword the row's left side to what is raced, e.g. "one message delivered twice". Low.
- `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L17-tests/docs/knowledge/roadmap.md:264` — I2, doc, same intent line — "the e2e's scripted assistant producing a file" → the e2e has no scripted assistant now; the stand runs the chat's own assistant over a scripted Anthropic API, so a reader of that plan looks for a double that is gone. — shown: `git grep -niE 'scripted' -- docs/knowledge` finds it; stand.test-layer.ts builds `ChatAssistant.layer` over `layerAnthropicTest` — write "the e2e's scripted Anthropic API producing a file". Low.

## The Shape, row by row

**T2**
- The three drawn cases are at their paths, under `<UseCase>` › `ask` or `reply`, with the Shape's titles. Both refusals compare the constraint's name; the paid calls are checked as `reply` and `summary`.
- The three rows marked "not drawn" have no case.
- The two unit cases of the reply's transaction, and 'reads a completed Run by its id', are removed.
- The 3,000-character title case is folded, the reply's title is narrowed, and the ask's two cases are narrowed and extended, as drawn.
- The three files that held a copy of the scripted answer changed no assertion.

**T3**
- `chat.e2e.ts` holds five cases: the journey, the stranger's delete, the retry, the refused event and the spend limit. `identity.e2e.ts` is gone.
- The handler case for the message's 200 is there.

**Deleted cases.** I listed every deleted `it(` line and title. Each is a row of the Shape; nothing else was removed.

**The three answers**
1. Both race cases are gone, and no case replaces them.
2. There is no handler case of a bare 500.
3. The spend-limit case has no second user, and its title ends at "is refused the next ask".

**Counts**
- Unit: 598 passed in 95 files, run by me in the tree.
- System: 11 before, 5 after, counted from the source.
- The e2e run's 152 is the main session's figure, not rerun. It agrees with the arithmetic: 156 + 3 − 1 − 8 + 2.
- Lines per commit match the messages. L17.7 and L17.8 equal the drawn numbers.

**Outside tests and docs.** Only `kernel/package.json` changed (+4 −2: the entry and its alias, Decision 2). No production file, rule or `CLAUDE.md` changed.

## Departures from the drawn diffs

- `replySpendLimit` of 50,000 in place of 1. The reason is in L17.9's message. The figures hold by the default prices: a title costs 1,000 + 2,500 + 1,000 + 2,500 = 7,000, a reply 20,000 + 50,000 + 10,000 + 50,000 = 130,000.
- One rewrapped line, architecture.md:538. No message names it; it only follows from the longer name, so it is no finding.
- The break for the stranger's delete is no difference in the diff. L17.9 says where it was made ("the user out of the read a delete starts with"), and `deleteChat` does read by user first (user-chat-controller.ts:116).
- I found none beyond the implementer's three.

## Assertions dropped inside kept cases (no finding)

- The retry case reads the failed Run before the retry and no longer again after it. The removed race of two retries had also seen that Run stay failed. `RetryMessageUseCase.retry` never writes the old Run, so no line of ours removed would break this.
- The journey no longer asserts each listed Run's status. It still asserts the Run's id on both messages, and separately that this Run is completed.
- The removed refused ask also claimed "no chat change". The ask writes no chat, which its unit case still claims.

## Docs

- Every sentence the Shape lists in testing.md, tooling.md, ai.md, architecture.md and roadmap.md is edited and reads true. "Three still build a stand each" is right.
- `StandTest`, `identity.e2e` and a scripted `ChatAssistant` are found nowhere outside the tickets, `docs/research` and `repos/`.
- `make doc-lint` exits 0.

## Messages

- Each names every removed, folded or narrowed case with the case that holds its claim. I searched for six of the cited titles and each exists; the other cited ones appeared in the files I read.
- L17.7 names the probe of Decision 2, with TS2307.
- L17.9 names Decision 1 with `backend-behaviour-proven-on-the-backend`, `two-rules-pull-apart` step 1, parts 430, 445, 451 and 471 and the cost, and both other answers.
- `HttpServerError.ts:379` is the line of the empty 500.
- One loose phrase, no finding: L17.9 opens "keeps five cases of its eleven", while three are kept and two are new. The same paragraph says "The last two are new", and the end gives "eight system cases go, two come".
- The breaks seen red, floci's timings and the e2e totals are the implementer's or the main session's runs; I did not repeat them.

I opened, beyond the named sources, the chat's use cases and controller, the default prices and the vendored `HttpServerError.ts`, to check the messages' facts. My copy is removed.

Not judged: the runtime behaviour of the e2e cases (apps/e2e/api/chat.e2e.ts, apps/e2e/testing/stand.test-layer.ts and the two new files under application/core/chat/__e2e__/use-cases/), read but not run, as make test-e2e is the Hunt reviewer's; so also the 152 count by a run, the breaks the messages call seen red, and floci's refusal timings.

## The rules report

# L17, Rules pass (label R), range 15f012be8e..451a1039ed

Two findings: one strict (a commit message), one form. No case, double or support file in the range breaks a strict clause. I read the range and the cases it names as successors. I ran the unit project, the type check and three breaks in a copy of my own, since removed. I ran no backend case.

## Findings

- `R1` `apps/e2e/api/chat.e2e.ts:152` — removed-case-leaves-its-claim-proven: "each behaviour the case claimed has another case that turns red when that behaviour breaks, and the change's message names it" — strict.
  - The removed system case is 'an ask whose Run is refused leaves no message **and no chat change**' (`15f012be8e:apps/e2e/api/chat.e2e.ts`). L17.9's message cuts its title at "…" and names only "the two cases of a refused write of `L17.7`".
  - The case it means, `application/core/chat/__e2e__/use-cases/ask-message.use-case.e2e.ts:34`, asserts the defect and `messages` alone. It never reads the chat, so it does not see the second half.
  - The behaviour itself is still proven, by the unit case "reads the chat, inserts the user's message, …, writing no chat, …" (`application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:50`). With `chats.update(chat)` added to the ask, that case is among 9 red of 12.
  - So nothing is lost in the suite; only the message is incomplete.
  - Fix: name that unit case for "no chat change" in the next text the trunk keeps (the PR's description, or the next commit's message). No code change, and no amend of a commit already shown.
- `R2` `application/core/chat/__e2e__/use-cases/reply-to-message.use-case.e2e.ts:104` — effect-module-for-the-shape: "filter then map `Arr.filterMap`" — form.
  - The new race case writes `Arr.map(Arr.filter(usages, …purpose === 'reply'), …userId)`.
  - Neighbours do not outvote the clause. One filters and then maps (`application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:162`). One test file takes `Arr.filterMap` for this shape (`packages/aws/queue/__tests__/queue-poll.test.ts:358`).
  - Fix: `Arr.filterMap(usages, ({ purpose, userId }) => purpose === 'reply' ? Result.succeed(userId) : Result.failVoid)`, still compared with `[owner]`.

## The rules read hardest

**behaviour-proven-at-its-lowest-level: none.**
- The three integration cases claim a rollback, a rollback with a surviving bill, and a guarded write won by one of two. No double can show any of these.
- The send's order after the store went down to a unit case (`ask-message.use-case.test.ts:307`), and the message's 200 to a handler case.
- The five system cases are one journey, another user's answer, two refusing dependencies, and a limit one process records and the other enforces. These are the kinds the rule lists.

**removed-case-leaves-its-claim-proven: R1.** I opened every other successor the messages name; each asserts the claim it takes over.
- Reload and identity: the journey compares `chat.userId` with the recognised user, and the two listed messages with their Run's id. `GET /identity` has its own case at `apps/api/__tests__/identity/identity.handler.test.ts:87`.
- A message read by its id: the new handler case holds the 200 and the body. The ids the handler hands on are held by the 404 row 'a message not found among the user's', red when `params.messageId` is swapped (1 failed of 37).
- Refused completion: the message, the chat's context, the Run and both usages are each asserted.
- "Finished meanwhile": the death is at `reply-to-message.use-case.test.ts:693`, and the status guard on the completed write is compared at `:193`.
- Title fold: the cut's edges stay at `application/core/chat/__tests__/domain/message/message.util.test.ts:9`. A short text is still asked whole at `title-chat.use-case.test.ts:141`.
- 'reads a completed Run by its id': `run.repository.e2e.ts` 'started → completed …' reads it through `getOne` and compares it whole but for `updatedAt`, which it checks apart.
- Refused registration: `register-user.use-case.e2e.ts:29` reads both tables.

**backend-behaviour-proven-on-the-backend: none beyond the settled race of two asks and two retries.**
- Both files enter at the use case that runs the flow, by its closed `layer`.
- Only the queue (the ask) and Anthropic's API under the real metered client (the reply) are doubled. The limits are settings set to none.
- Atomicity is shown by a write Postgres refuses.

**assertion-sees-what-it-claims: none.**
- Both refused writes are compared by the driver's tag and the constraint's name.
- The limit's refusal is compared by its class and whole, `renewsAt` taken from the actual, as the rule allows for a part the code leaves open.
- Usages are compared by named purposes.

**test-verdict-is-determined: none.**
- Two deliveries at once: one `Effect.all`, unbounded. In each interleaving I read (`run-pickup.ts`, `withRun`), exactly one start wins, and the winner bills its reply before any later write. A late second delivery finds the Run started or ended and asks no model. One reply is billed whichever wins.
- Spend limit: at the defaults (`llm-price.model.ts`), 10, 20, 100 and 5 tokens cost 7,000 nanousd for Haiku and 130,000 for Sonnet, by my own sum. The limit of 50,000 is reached by the reply's bill alone, whether or not the title is billed yet. The case's database holds no imported price, so the defaults are fixed by code. If they move past 50,000 on either side, the case turns red or stops isolating the reply; the constant's doc says which relation must hold.
- Each poll of 15 s sits inside a case limit of 60 s.

**case-owns-its-environment: none.** Each `ALTER TABLE` runs on a database copied from the template for that case and dropped with its layer (`packages/db/__tests__/testing/e2e/postgres.test-layer.ts`), so it needs no undo. Each fault case has its own stand, queues and `Ref`. The journey's block runs its cases in turn and says so.

**The doubles' rules: none.**
- effect-double-is-a-layer: each double reaches a layer that leaves it open.
- double-is-the-plainest-for-its-job: the Anthropic stub answers and stores nothing.
- test-support-lives-with-its-users: `buildAnthropicAnswer` has five users. `buildAnthropicRefusal` with one user is Assumed (k), settled. The setup repeated in the two new files (user, then chat) follows the three repository suites, each with a seed of its own, so neighbours agree and I raise nothing.

**effect-test-comparators: none.** No tag alone, and no `deepStrictEqual` on an `Error`.

**Titles, file order and `CLAUDE.md`'s test lines: none.** Imports, constants, doubles, setup, the flow's function, then `describe('<Unit>')` with `describe('<method>')`. The handler and system files keep the describes they had.

**comment-says-why: none.** Exported support names its role, the comments on the constraints say why that write was picked, and "135 tokens pass 0.8 of a context's limit of 150" is right (over 120).

**Commit rules: R1 only.** Subjects are 39, 36 and 39 characters past the id. Bodies wrap within 72 characters (three bytes of an ellipsis make some lines look longer). There is one `Decision:` paragraph per choice, a reading order in each body, and `Refs:` last before the trailer. Each commit is one author's unit with its docs.

## Every other rule file and CLAUDE.md, read whole

- `tests/levels.md` — R1; `tests/backend.md`, `tests/cases.md`, `tests/verdicts.md`, `tests/doubles.md`, `tests/effect.md`, `tests/source.md` — none.
- `tests/checks.md` — none. The probe L17.7 names was repeated: `tsc -b` refuses both deep imports from `application/`, while the entry resolves. The code is TS2882 for a side-effect import, where the message's TS2307 is for a named one.
- `effect/modules.md` — R2.
- `effect/layers.md` — none. In provide-from-the-nearest-dependency, `layerStandTest`'s `Layer.provideMerge(layerAppsTest(options))` (`apps/e2e/testing/stand.test-layer.ts:95`) publishes what no case reads, and `Layer.provide` type-checks in its place. Two neighbours do the same (`apps/api/__tests__/testing/api.test-layer.ts:77`, `apps/api/__tests__/identity/identity.handler.test.ts:62`), so the form clause yields.
- `effect/errors.md`, `effect/functions.md`, `effect/schemas.md`, `typescript/typescript.md` — none.
- `principles/choices.md` — none. The new stub reads a request's body by one tag and dies on every other. The two test files with the same read do so too (`chat-assistant.llm.test.ts:31`, `llm.client.test.ts:45`).
- `principles/simplicity.md` — none.
- `principles/imports.md` — none. The wildcard is the allowed form for a support entry.
- `principles/comments.md`, `names.md`, `words.md`, `functions.md`, `steps.md`, `units.md` — none.
- `principles/arguments.md`, `business-rules.md`, `deliveries.md`, `failures.md`, `flows.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `records.md`, `services.md`, `writes.md` — none; the range changes no production file they bind.
- `deploy/deploy.md` — none. The stand's queues are made in the layer's scope, and the refused queue is an address, no resource.
- `always/always.md` — none. L17.9 names the bent clause, the owner's word and the cost, as two-rules-pull-apart asks; prices and counts name their runs.
- `always/rules-for-rules.md` — none; the docs edited state facts and link rules, not requirements.
- `workflow/commits.md`, `workflow/commit-scope.md` — none beyond R1.
- `workflow/pull-requests.md` — inconclusive: no PR text is in the range.
- `workflow/agents.md` — inconclusive: it binds the session's spawns, not these files.
- `.claude/CLAUDE.md`, `application/CLAUDE.md`, `application/core/chat/CLAUDE.md`, `apps/CLAUDE.md`, `kernel/CLAUDE.md` — none.

The step's `Assumed:` lines (a) to (k) are settled by the brief, so I do not tag them again.

## What I ran

- In my copy at 451a1039ed: the unit project over the chat module, the api's chat, `kernel/llm` and usage's services, 262 passed. The Effect type check exits 0, with the `Layer.provide` variant above too.
- In the tree: git reads and `make review-rules`. I also ran `make doc-lint`, but its output was cut from what I read, so I claim no result for it.
- Not run by me, so taken from the code and the messages: the three integration cases, the five system cases, their breaks, and floci's answer for an absent queue.

Not judged: none unread; by reading alone, without a run: `application/core/chat/__e2e__/use-cases/ask-message.use-case.e2e.ts`, `application/core/chat/__e2e__/use-cases/reply-to-message.use-case.e2e.ts`, `application/core/chat/__e2e__/infra/data/run.repository.e2e.ts`, `apps/e2e/api/chat.e2e.ts`, `apps/e2e/testing/stand.test-layer.ts` (they need a backend, which the brief leaves to the Hunt pass or to a Postgres I did not start)

## The hunt report

Hunt (H), L17, 15f012be8e..451a1039ed. There are three findings. In two of them the range drops a claim that no case holds any more, though the commit message and the Shape name a successor. The third is a gap that existed before. I found no changing verdict and no case that passes for the wrong reason.

All breaks were made in my copy, /private/tmp/claude-501/s/964436684703/scratchpad/l17-review/hunt, on my own Postgres container `l17r-hunt-pg` (removed at the end), with the AWS endpoint at 127.0.0.1:9. "Unit" below is the chat's unit cases (189). "Integration" is the chat's five __e2e__ files (38 cases). The breaks behind H1 and H2 were also run over the unit cases of application, apps/api, apps/workers and apps/queues (325) and all 71 integration cases of application/. Both breaks type-check (`effect-tsgo -b application`: 0 errors).

FINDINGS

- H1 `application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:307`: bug (lost claim). Input: `transaction.run` is moved from `storeMessage` to the whole `ask`, or the send is moved to the end of `storeMessage`. Wrong outcome: the event goes to SQS before the COMMIT.
  - A worker that reads first gets MessageNotFoundError. `ReplyToMessageHandler` logs that as "reply skipped" and ends the handling. The Run would then stay `queued`, the chat busy and its retry refused (this last step is read from the code, not run).
  - Shown: with the first break, 325 unit and 71 integration cases stay green. A probe reading the messages on a second connection at each send saw 1,1 rows at 451a1039ed and 0,0 with the break.
  - The case narrowed by L17.7 caught the first break: the 15f012be8e unit files, run against it, turn red on "reads the chat, then inserts … in one transaction, …". They did not catch the second break.
  - So the message of 8d122eb891 ("loses the count at the transaction's open and close: the refused ask holds it") is false for this break. Assumed (h) states the cost only for a transaction removed, not for one widened.
  - The new order case shows "sent after the store", not "after the commit". The system journey could see this only by a race; I could not run that break there.
  - Fix, seen working: in that same order case pass `transaction: DbTransaction.layerTestAround(record('transaction'))` and expect 'transaction' before 'message inserted' and after 'Run inserted', ahead of 'event sent'. It is green on the code and red on both breaks, and also red with the limits checked inside the transaction.

- H2 `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:494`: bug (lost claim). Input: `cutChat` is run after `completeRun`'s transaction instead of in it. Wrong outcome: the reply commits without its cut, so a cut that then fails leaves a completed Run whose paid summary is lost.
  - Shown: 325 unit and 71 integration cases stay green. The two unit cases L17.7 removed both turn red on it.
  - The refused completion cannot see it, because the refusal stops the reply before the late cut runs.
  - The Shape's row "the refused completion (red with either write out of the transaction)" therefore holds only for a write moved before the transaction. The reply itself cannot move after the Run's completion, as the foreign key refuses it.
  - Fix, seen working: the kept case at :494 already counts at the open and the close, so add `chatWrites` to its count (0 at the open, 1 at the close). It is green on the code and red with the cut before or after.

- H3 `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:721`: bug, low, there before the range; the new integration case beside it leaves it open too. Input: the delivery that loses the start's guard writes the Run failed (an unguarded `onError` on the start write). Wrong outcome: the user is billed and gets no reply.
  - Shown: "of one message delivered twice at once bills its user for one reply" is green in 10 runs of 10 with the break, and all 189 unit cases are green. The database then held Run `failed`, 1 message and usages reply and summary, in 10 of 10; on the code it holds `completed` and 2 messages, in 20 of 20.
  - The unit case's title claims "leaving the rival's Run to it", but it never looks at the writes.
  - Fix, seen working: count the calls of `update` in that unit case and assert 1. I would not add the Run's status to the integration case: a second delivery that reads the Run already `started` fails it by design, so that assertion could change from run to run.

1. NEW INTEGRATION CASES, BREAKS THE SHAPE DID NOT TRY
- Ask, red: only the Run's insert in the transaction; the refusal caught and swallowed. Ask, green: H1's two breaks and the limits checked inside the transaction (harmless alone). A chat written before the store stays green here but turns nine unit cases red.
- Refused completion, red: the whole of `withRun` in the transaction (the Run failed before the rollback); the answer, and so the usage rows, in the transaction; the refusal swallowed after failing the Run; the summary unbilled; no write of the failure; the cut before the transaction. Green: H2.
- Two deliveries at once, red: the start's guard gone, 20 runs of 20; the guard also accepting `started` (a stale read served), 10 of 10; the Run started only after the answer, 5 of 5. Green: H3.

2. REMOVED, FOLDED AND NARROWED CASES
Each break turned a named successor red, except H1 and H2.
- 'reads a completed Run by its id': `getOne` finding no completed Run turns both named cases red. An insert refusing a completed Run turns three message.repository cases red.
- The title's fold: the text passed whole, or cut at 3,000, turns the folded case red.
- The refused credential: the registration's transaction off turns register-user's case red.
- The two races: the active Run's index made non-unique turns both run.repository cases red.
- The completion's guard gone: four unit cases red, as the message says.
- The message read by id: a wrong chat, id or user in the handler turns the route's 404 row red. The new 200 case ignores its where, but that row holds it.
- Not made, by the owner's word or Assumed (c): the refused delete, the bare 500, rivals sent at once.

3. ORDER AND FLAKINESS
- 'delivered twice at once' alone: green in 25 runs of 25. Each new file alone is green. With the three repository files: 38 of 38 in 5 runs, and once more in one worker without isolation. All of application/: 71 of 71.
- No ALTER TABLE or row can leak. `PgClientTest` copies the template into a database of its own for each build, and each case builds its own.

4. SYSTEM SUITE
`make test-e2e` in the tree, five runs one at a time: exit 0 each time, 23 files and 152 of 152 cases each time. Vitest's durations were 9.49, 9.47, 7.52, 11.01 and 8.24 s. The target's output prints no time per case, so I cannot name the slowest case. Read for a pass with the behaviour gone:
- Journey: none found. The title, the reply's text, the ids and the newest Run are all compared.
- Stranger's delete: the refusal is compared whole and the owner's chat is read back, so it cannot pass without the check.
- Retry: the failed status, the completed status and the new Run's id are asserted. That the first Run stays failed after the retry is no longer read here.
- Refused event: the failed Run comes back in the answer and is read again. It does not say which refusal failed the Run, so any QueueError would do; that is the behaviour claimed.
- Spend limit: the reply's text is in the reloaded list, so a failed reply cannot pass for a billed one.

5. THE NUMBER 50,000
- The scripted tokens are 10 input, 20 cache write, 100 cache read and 5 output. The billed model is the request's (`payload.model`, kernel/llm/llm.client.ts), not the scripted body's 'claude-sonnet-5-5'.
- Sonnet, the reply: 10*2,000 + 20*2,500 + 100*100 + 5*10,000 = 130,000. Haiku, the title: 10*100 + 20*125 + 100*10 + 5*500 = 7,000. The stand holds no imported price, so the defaults apply. 50,000 is between them, even with a title billed three times (21,000).
- What moves it: `llmPriceDefaults`, the tokens of `buildAnthropicAnswer`, or the stand's two models. A reply below 50,000 fails loudly, as the second ask is accepted. Only title bills reaching 50,000 (about seven times today's) would silently hide an unbilled reply.

6. THE STAND
- No option leaks. Each `layerStandTest(options)` call builds new layers, and `Effect.provide` builds them in each case's own memo map (repos/effect internal/layer.ts:8-22, Layer.ts:621-628). `Layer.fresh` wraps the apps, and queue names carry a random stage. The journey's two cases share one stand on purpose, with no option set.
- The scripted API is lenient, not strict: any model but the title's gets the reply's answer, and neither the path nor the method is looked at. I found no case this misleads. A title sent to the reply's model gets text that is not the title's JSON, and a reply sent to the title's model shows the title's JSON in the journey's list (read, not run). No finding.
- The stand names the two models itself, so a swap in apps/workers/workers.layer.ts is not seen by any system case. The mocked assistant before the range did not see it either.

Left on disk: my copy and the five run logs (hunt-e2e-1.log to hunt-e2e-5.log) under /private/tmp/claude-501/s/964436684703/scratchpad/l17-review/. The tree is unchanged: `git status --short` is empty.

Not judged: docs/knowledge/ (ai.md, architecture.md, roadmap.md, testing.md, tooling.md), as this pass hunts in the tests; the system cases' breaks, read only, as they cannot be made in a copy; the slowest system case, as the target prints no time per case; kernel/data/__e2e__/chat/run.table.e2e.ts as the index's second proof, as my limits allow only files under application/.
