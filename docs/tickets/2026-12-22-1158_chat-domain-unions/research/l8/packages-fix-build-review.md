# The review of the fix of L8 as built

Intent and Rules (`reviewer`, `opus medium`), Hunt and Design (`opus high`) over the three commits `L8.12` to `L8.14`, then a second reader (`opus high`) on each finding; 708,873 tokens. Beside them an outside read by one `general-purpose` agent (`opus high`, 120,314 tokens), and after the fixes one `reviewer` (`opus medium`, 126,698 tokens) over `L8.15` and `L8.16`. Kept as it came. Each finding's end is in `lab.md`, `## L8`.

## The answer

6 findings from 4 of 4 reviewers; second reader: 6 confirmed, 0 refuted, 0 unsettled; of a kind never deferred: 0

## Confirmed by the second reader

- R1 [rules] rule case-owns-its-environment (strict) packages/aws/queue/__tests__/queue-poll.test.ts:341 — The new case is about a failed hide, not a delay or an expiry, yet moves the clock by TestClock.adjust('1 second') only to let the loop run; the rule says a clock is moved only in a case about a delay or an expiry. Low harm: each it.effect has its own TestClock. Line 291, outside the range, does the same. — shown — second reader: confirmed: The clock move is not needed and breaks the clause's text. Its harm is low, since each it.effect has its own TestClock and the verdict is determined either way. Smallest fix: replace line 341 with `yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))`, the form already at :243-244. Line 291 is outside the range and has the same break. — fix: Replace it with `yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))`, the form of countReceives at lines 243-244; or, on the owner's word, add a detail to the rule that a clock the case alone owns may be moved to let a forked loop run.
- R2 [rules] message claim-only-what-was-seen (strict) packages/schema/__tests__/schema-model.test.ts:38 — The message of 2e7c4cbbed (L8.13) states the check 'could be dropped with every gate green' and names no run that showed it; its Seen paragraph shows only the new case turning red. Only the unit part is confirmed by my run. — shown — second reader: confirmed: The claim is probably true, but the commit names no run for it, and the e2e part is still unshown. claim-only-what-was-seen asks for the run, a mark of unverified, or leaving it out. Smallest fix: no code change; the next text the trunk keeps (the PR description) says 'with the check removed, the unit cases, the lint and the type check of packages/ stay green; the e2e was not run that way'. — fix: In the PR description, say 'with the 25 unit cases of packages/schema green', or name the run that showed every gate; do not rewrite the commit if it is already shown for review.
- H1 [hunt] test packages/aws/queue/__tests__/queue-poll.test.ts:346 — The new case 'deletes the acknowledged messages…' asserts entry ids only, which are positions in the call, so it cannot see which messages were deleted. With the batch [unhidable, p1, p2] and unhidable failed, a body that deletes the first N messages of the batch deletes the failed message (lost) and leaves p2, and every case stays green. The case at :356 has the same blind spot, and the e2e cases send one message at a time. — shown — second reader: confirmed: HEAD's code is right, but the new case does not show what its name claims: that the acknowledged messages, not the failed one, are deleted. Smallest fix: add `receipts` to `Asked` and to the double's hide and delete records, then expect ['receipt-p1', 'receipt-p2'] in the new case and ['receipt-retried'] in the whole-call assertion at :296. — fix: Record each entry's ReceiptHandle in the double's `Asked` (for example `receipts`) and expect ['receipt-p1', 'receipt-p2'] in the new case; the whole-call assertion at :296 then also names its receipt.
- H2 [hunt] test packages/aws/queue/queue-poll.ts:154 — Minor: no case holds that a defect of the hide still ends the loop, which the Shape promises and HEAD does. With `Effect.ignore` changed to `Effect.ignoreCause`, a hide that dies becomes a Warn and the loop goes on, and every case stays green. The older outer `ignore` at :183 has the same gap. — shown — second reader: confirmed: HEAD behaves as the Shape says: a defect of the hide still ends the loop. No case holds that. The range did not change this behaviour and the gap at :183 is older, so this is minor and may go to Later. Smallest fix: one case with a Layer.mock(SQSService) whose changeMessageVisibilityBatch dies, asserting that QueuePoll.poll ends with that defect. — fix: Add one case where the SQS double's hide dies and `QueuePoll.poll` is expected to end with that defect.
- D1 [design] design packages/aws/queue/queue-poll.ts:183 — Worth exploring: the hide now settles its own failure, but the delete's still ends in a catch-all around the whole batch. That catch-all lets any unsettled step in handleBatch compile (the cause of HD1), and its text 'The queue delivers the batch again' (like the doc at line 95) overstates a failed delete after a hide that worked, where the failed messages stay hidden for the queue's own visibility. — shown — second reader: confirmed: The outer catch-all does let an unsettled step of handleBatch compile. The rewording half of the proposed fix goes against the settled Shape, which keeps a failed delete's log as today. The type half needs no visible change. Smallest fix: move the same Effect.ignore, its text unchanged, from around handleBatch(Messages) onto the deleteMessageBatch pipe at :160; no test changes. The text's wording is a separate Later item. As a design improvement of code older than the range, all of it may be deferred. — fix: Pipe `Effect.ignore({ log: 'Warn', message: 'messages not deleted' })` onto deleteMessageBatch, drop the outer Effect.ignore so handleBatch has no error and FiberSet.make<void, never>() refuses an unsettled step; update the expected text at queue-poll.test.ts:319 and the doc at line 95. It changes the delete's log text, which the Shape keeps as today, so accept it or put it on the Later list.
- D2 [design] doc packages/schema/__tests__/schema-model.test.ts:13 — The fixture's doc calls `source` only 'a column the insert alone holds' and omits its default, without which the case no longer holds the guard: a reader who drops the default keeps every case green and the guard unheld. — shown — second reader: confirmed: The case holds the guard only because `source` has a default as well as being insert-only, and the doc names only the second property. This is a wording nit; the test is right as it stands. Smallest fix, doc only: '`status` defaults on a read too, and `source`, which the insert alone holds, has a default as well.' — fix: Say both properties: "`status` defaults on a read too, and `source`, which the insert alone holds, has a default as well."

## Unverified

- rules not judged: none of the four files; that each commit is green under `make check` rests on the messages, as this pass may not run it.
- hunt not judged: none in the range. Not run: the AWS emulator and `queue-poll.e2e.ts` (outside my limits), so every hide failure here is over a double.

## The outside read

Three findings, no bug in the source: (1) the new case compared ids, which are positions in the call, so a body deleting the first N messages of the batch, the failed one among them, stayed green (shown: 13 passed with `Entries: buildBatchEntries(Arr.take(Messages, done.length))`); (2) no case separated `Effect.ignore` from `Effect.ignoreCause` on the hide (shown: 13 passed with the swap); (3) the doc said a failed hide "holds up no delete", true only once the hide has failed (shown over a double: a hide failing after 35 s gave the calls hide at 0, delete at 35000; that SQS redelivers in between is its reading, not a run). Tried and found sound: a hide that dies still ends the loop with no delete (Effect's `ignore` with `log` lets a cause that holds a defect through, read at `repos/effect/packages/effect/src/internal/effect.ts`); an interrupt from inside is not swallowed; the log lines cannot fail the loop; `Minted` under `Types.Simplify` equals the plain `Pick` by a type probe.

## The read of the fixes

No finding: each of the five asked changes is done as asked and nothing else changed; with each wrong body the case its finding names turned red (`1 failed | 13 passed (14)`), and the unchanged source gave `14 passed (14)` for the poll and `2 passed (2)` for the schema file.

## The reports

### intent

# Intent (I): L8.12, L8.13, L8.14 against packages-fix-shape-v2

No findings. The range is what the Shape settles, both Examples are held by a case, and I found no message sentence that the diff or a run contradicts.

All paths are under a path outside the tree Probes ran in a copy of my own, since removed; the tree is clean.

## The diff against the rows
- The changed lines of `git diff 1356ea0752..HEAD` are identical to those of `packages-fix-shape-v2.diff` (compared by `diff` over the `+`/`-` lines). There are 4 files and nothing outside `packages/`.
- `669ffbc397` (L8.12) holds rows 1 and 2: `packages/aws/queue/queue-poll.ts` and its test. It is the same as the Shape's commit 1.
- `2e7c4cbbed` (L8.13) holds row 3: `packages/schema/__tests__/schema-model.test.ts` alone.
- `436628da2e` (L8.14) holds rows 4 and 5: `packages/schema/schema-model.ts` alone. Row 5 sits here and not in L8.13, as the brief says the main session decided; that is the only difference from the Shape's cut.
- No statement, guard or check is deleted. The `Rec.has(model.fields, key)` guard stands. One doc sentence of `MintedKeys` is replaced by row 5's text. No assertion is widened or removed. One case is renamed, and its message names both names.
- The log line at `packages/aws/queue/queue-poll.ts:154` is `Effect.ignore({ log: 'Warn', message: 'messages not hidden' })`, the Shape's text and level. The batch's own line at `:183` is unchanged.

## The Examples
| Example | Case | Seen |
|---|---|---|
| A failed hide: the other two are deleted, one `Warn` carries SQS's failure | `packages/aws/queue/__tests__/queue-poll.test.ts:326`; asserts the delete's ids, the one line's level and text, and `logs[0]?.error` as the hide's failure | Red over the source of `1356ea0752`: 1 failed, 12 skipped, `expected [] to deeply equal [ { action: 'delete', …(2) } ]`. Green at HEAD: 1 passed, 12 skipped. Red over option (b) by the log's text, as the Shape says |
| A defaulted insert-only field: the id and the times alone | `packages/schema/__tests__/schema-model.test.ts:38` | Red with the guard removed: 1 failed, 24 passed, the answer holding `"source": "web"`. Green at HEAD |

Row 4 owes no case; the `toEqualTypeOf` in the second case holds the type's fields.

## The messages
Each opens with its round id, gives its reading order and ends in its `Refs` paragraph before the trailer. No line passes 72 past the subject.

- **L8.12.**
  - The fault's age is true: `341ef8c23a` adds `packages/aws/queue/queue.ts`, whose `handleBatch` already ran the hide, unsettled, before the delete. Git follows that file to `queue-poll.ts` through `573ea67eb6`.
  - The lost reply matches the case at `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:888`, and the paid title the last case of `title-chat.use-case.test.ts`.
  - `batchSize: 1` is at `packages/aws/queue/queues.ts:170`.
  - "The existing case on the order of the two calls turns red" is true: option (b) turned `names a batch call's entries by their messages' indexes in the call` red, whose expected list is the hide, then the delete.
  - Its two `Decision:` paragraphs carry the pick, the three rejected options and the log's text.
- **L8.13.**
  - `8b5ca584d5` (L11.2) wrote the guard, as "Fixes L11.2" says.
  - "Held by no case" is true: with the guard removed at `1356ea0752`, `packages/schema` passes 25 of 25. The type check of `packages` also exits 0 with the guard removed at HEAD.
  - "No model of the codebase has such a field" is true: `git grep 'FieldOnly('` finds `['insert']` in the test's fixture alone.
  - Its `Decision:` names the rejected removal and its cost.
- **L8.14.**
  - `8b5ca584d5` wrote both `Minted` and the old doc sentence.
  - `effect-module-for-the-shape` does ask `Types.Simplify` (`.claude/rules/effect/modules.md:43`), and `Written` at `packages/schema/schema-row-codec.ts:88` is wrapped.
  - It has no `Decision:` paragraph; the Shape records no rejected option for RC2.

Counts rerun at HEAD: the poll's file 13 passed, `packages/schema` 25, `packages` 90, the whole unit project 603. At the base: 89 and 602.

## Seen, and not raised as findings
- L8.12 says a failed hide and a failed delete give two lines. No case of the range holds this, and the Shape lists no Example for it. The plan's run over the double shows it (`runs-v2/hd1-options.txt`, "both fail"); I did not rerun that one.
- No message names the lab skill's "each review's fixes as one `REVIEW`" line that the three commits bend (Shape, Decision 5). The brief lists the split as decided, so I only note it for the PR's description.
- I could not confirm `make check: exit 0` or the 166 e2e cases that all three messages quote, as the limits forbid both runs. The 603 unit cases beside them are confirmed at HEAD only; for each commit alone I read the plan's check files.

Not judged: none

### rules

# Rules pass, L8 fix, `1356ea0752..436628da2e`

Two findings, neither in source code. R1 is one line of the new test. R2 is one sentence of a commit message. All paths are under ``.

## Findings

- **R1** `packages/aws/queue/__tests__/queue-poll.test.ts:341` — `case-owns-its-environment` ("A clock is moved only in a case about a delay or an expiry, inside that case") — strict.
  - The new case is about a failed hide, not a delay. It moves the clock with `TestClock.adjust('1 second')` only to let the loop run. Nothing it checks waits on that second, since the re-hide comes at 10 s.
  - The harm is low, because each `it.effect` has its own `TestClock`. The case at line 291, outside the range, does the same, but one neighbour does not outvote a strict clause.
  - Fix: `yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))`, the form of `countReceives` at lines 243-244.
  - Shown in my own copy: with that line the case passes over HEAD's source (1 passed, 12 skipped). With the `Effect.ignore` line removed it fails with `expected [] to deeply equal [ { action: 'delete', …(2) } ]`.
  - If the owner finds the Purpose not at stake under a clock each case owns, the other end is a detail in the rule (`difference-ends-in-rule-or-code`). Line 291 then follows either end.
- **R2** `packages/schema/__tests__/schema-model.test.ts:38` (the message of `2e7c4cbbed`, L8.13; the line is the case it speaks of) — `claim-only-what-was-seen` — strict.
  - The body says the check "could be dropped with every gate green". Its `Seen:` paragraph shows only the new case turning red, never the old suite staying green.
  - My run covers the unit part only: with the guard line removed and the test file as at `1356ea0752`, `packages/schema` gives 25 passed. The type check, lint and e2e gates were not run that way by me, and the message names no run.
  - Fix: state it in the PR description as "with the 25 unit cases of `packages/schema` green", or name the run that showed every gate. Do not rewrite the commit if it is already shown for review.

## What was read hardest

- **`log-recover-annotate-apart`** — none.
  - `queue-poll.ts:154` is outside a delivery handler's tail. The Applicability names the transport's own consumer as no delivery handler, and lets a failure no one waits on end by `Effect.ignore` with `{ log, message }`.
  - The `log` option emits the full `Cause` (`repos/effect/packages/effect/src/Effect.ts`, doc of `ignore`), and the case checks the failure by identity.
  - `messages not hidden` names the work and its outcome alone. `Warn` agrees with `queue-poll.ts:53` and `:183`. A defect still passes through, by the same doc.
- **`failures-handled-once-in-a-tail`** — none. The hide's failure is settled on its own step and cannot reach the tail at line 183, which now settles the delete's failure alone.
- **`effect-function-form`, `effect-generator-form`, `callback-is-a-lambda`** — none. No function form changed; line 154 is a whole step of a pipe; the double's predicate (test line 89) is a lambda.
- **`effect-module-for-the-shape`** — none. `Minted` (`schema-model.ts:35`) is wrapped as `Written` (`schema-row-codec.ts:88`). `InsertOf` is a conditional type, which the rule exempts. The three-part filter at `schema-model.ts:59-61` is a callback and is unchanged.
- **`comment-says-why`** — none. `MintedKeys`' doc matches both its type and `buildMintedKeys`. `poll`'s doc states a limit and an open case. The docs of `Order` and of the SQS double are true.
- **`one-source-per-fact`** — none. The case compares the run-time copy with the type, by `toEqualTypeOf` and `deepStrictEqual` on one value. Shown: with the guard removed, 1 failed and 24 passed, the answer holding `"source": "web"`.
- **`behaviour-only-as-asked`** — none. The recovery and its line are the Shape's row 1; nothing is added beyond the rows.
- **`test-checks-a-requirement`, `case-reads-whole`, `assertion-sees-what-it-claims`** — none. The log is compared by level with message, the failure by identity, and the recorded call by named fields.
- **Commit rules** — none beyond R2. Subjects are 46, 46 and 45 characters past prefix, round id and source. No body line passes 72. The gitmoji and type pairs are in the list. `Refs:` is the last paragraph before the trailer, and the reading order is given. L8.14 has no `Decision:` paragraph and makes no non-obvious choice. `341ef8c23a (#97)` is confirmed by `git log -S` as the loop's origin.

## Each rule

Listed by `make review-rules`, plus the two `CLAUDE.md`. `none` means checked, no break. A file marked "no Subject" has nothing in the changed lines that its rules bind.

- `always/always.md`: `two-rules-pull-apart` none; `library-facts-from-the-pinned-version` none (`Effect.ignore`'s doc read at the pin); `claim-only-what-was-seen` **R2**
- `always/rules-for-rules.md`: `one-home-per-requirement`, `tier-sets-how-a-rule-is-read`, `difference-ends-in-rule-or-code` none
- `data/models.md`: `stored-record-declared-once`, `storage-crossed-in-one-place` none; `effect-model-variants` none (the fixture's insert-only field is the edge under test, no stored record)
- `data/repositories.md`, `data/tables.md`: no Subject, none
- `deploy/deploy.md`: `disposable-resource-in-the-scope-that-closes-it`, `alchemy-stack-value-not-read-at-plan` none
- `effect/errors.md`: `log-recover-annotate-apart` none; `wire-error-is-a-schema-tagged-error`, `error-carries-what-its-readers-read`, `effect-write-to-its-follow-up-uninterruptible` none
- `effect/functions.md`: `effect-function-form`, `effect-generator-form`, `callback-is-a-lambda` none
- `effect/layers.md`: all four none (`layerSqsTest` keeps its form)
- `effect/modules.md`: `effect-module-for-the-shape`, `pipeable-function-takes-its-subject-last`, `pure-code-returns-plain-values` none
- `effect/schemas.md`: `invariant-lives-in-the-schema`, `absence-spelled-by-its-kind`, `json-schema-annotation-on-the-encoded-side` none
- `principles/arguments.md`, `business-rules.md`, `deployed-names.md`, `flows.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `records.md`, `services.md`, `writes.md`: no Subject, none
- `principles/choices.md`: `choice-over-a-closed-set-is-total` none (the double's ternary is over open data)
- `principles/comments.md`: `comment-says-why` none
- `principles/deliveries.md`: `delivery-is-safe-to-repeat` none (the message says a title is paid again); the other three none
- `principles/failures.md`: `error-channel-holds-what-callers-settle`, `not-found-is-a-value-below-its-reader`, `failures-handled-once-in-a-tail`, `failed-record-keeps-its-text` none
- `principles/functions.md`: all four none, no signature changed
- `principles/imports.md`: `module-publishes-a-small-surface`, `dependencies-point-one-way` none; `entry-import-measures-the-reload` none (the one import added is a type)
- `principles/names.md`: `name-carries-its-role`, `verb-marks-the-kind-of-work` none
- `principles/simplicity.md`: `minimal-inside-each-unit`, `one-source-per-fact`, `behaviour-only-as-asked` none
- `principles/steps.md`: `flow-reads-in-run-order`, `plumbing-sits-on-the-step-it-serves`, `step-used-once-stays-in-its-flow` none
- `principles/units.md`: all three none
- `principles/words.md`: `name-and-body-say-one-thing`, `one-concept-one-form` none (`hideRefused` and `unhidable` follow `deleteRefused` and `undeletable`)
- `tests/backend.md`: `backend-behaviour-proven-on-the-backend` none (the case shows the code's own answer to a failure)
- `tests/cases.md`: `test-checks-a-requirement`, `rule-tested-once-at-its-lowest-unit`, `case-reads-whole`, `fixture-is-a-default-and-its-variants` none
- `tests/doubles.md`: all three none (the double fails one named message, as it did for `undeletable`)
- `tests/effect.md`: all four none
- `tests/levels.md`: both none, no case removed
- `tests/source.md`: `behaviour-lands-with-its-failing-test` none; `red-test-questions-the-code-first` none (the renamed case is named in its message); `test-support-stays-in-tests` none
- `tests/verdicts.md`: `test-verdict-is-determined`, `assertion-sees-what-it-claims` none; `case-owns-its-environment` **R1**
- `typescript/typescript.md`: all five none
- `workflow/agents.md`: `agent-model-fits-the-task` inconclusive, as the range names no spawn; `destroy-or-expose-only-on-the-owners-word` none in the range
- `workflow/commit-scope.md`: `one-change-per-commit` whole: none; green: inconclusive, as `make check` is claimed in each message and I may not run it
- `workflow/commits.md`: all seven none
- `workflow/pull-requests.md`: inconclusive, no PR in the range
- `packages/CLAUDE.md`: none
- `.claude/CLAUDE.md`: none (a test file's parts are in order; the round id opens each subject; the three pairs are listed)

## The Shape's `Assumed:` lines

All three are `decided`:
- how a failed hide stops holding the delete: `failures-handled-once-in-a-tail`, "is settled on that step";
- what the line says: `log-recover-annotate-apart`, "a text that names the work and its outcome alone";
- a case or the guard's removal: `one-source-per-fact`, "is compared with its source by a test".

Probes ran in my own copy in the scratchpad, since removed. The tree is clean by `git status --short`.

Not judged: none of the four files; that each commit is green under `make check` rests on the messages, as this pass may not run it.

### hunt

# Hunt (H): L8.12 to L8.14, `1356ea0752..436628da2e`

**The fix does what it claims, and I found no behaviour bug in it.** There are two findings, both of kind `test`: wrong bodies that keep every case green. H1 is the one worth acting on.

All runs used my own copy, `a scratch copy`, which I left in place.

**I made one unintended write in the tree, and it is undone.** My first link loop put six self-referencing symlinks inside package folders under the tree's gitignored `node_modules/.bun`: vitest, typescript, effect, drizzle-orm, drizzle-kit and markdownlint-cli2.
- I checked each one was mine (a symlink, created 09:09:47) and unlinked those six by name.
- A search for later links finds none, `git status --short` is empty and HEAD is `436628da2e`.
- They existed for a minute or so from 09:09:47. If a gate of yours walked `node_modules` then and failed oddly, rerun it.

## Findings

- `packages/aws/queue/__tests__/queue-poll.test.ts:346` — H1, the case cannot see which messages are deleted — body changed to `Entries: buildBatchEntries(Arr.take(Messages, done.length))`, batch `[unhidable, p1, p2]` with `unhidable` failed → the failed message is deleted (lost) and `p2` is left, yet all 25 cases of `packages/aws/queue` pass — shown — record each entry's `ReceiptHandle` in the double and expect `['receipt-p1', 'receipt-p2']`.
  - The recorder keeps only entry ids, which are positions in the call, so `['0', '1']` fits any two messages. The case's name says "the acknowledged messages".
  - The `:356` case has the same blind spot. The e2e cases in `queue-poll.e2e.ts` do not cover it either: they send one message at a time.
  - I tried the fix. The HEAD body passes 13 of 13, and the wrong body turns exactly this case red. The whole-call assertion at `:296` then needs its receipt too.
- `packages/aws/queue/queue-poll.ts:154` — H2 (minor), no case holds that a defect of the hide still ends the loop — `Effect.ignore` changed to `Effect.ignoreCause`, hide dies → the defect becomes a `Warn` and the loop goes on, yet all 25 cases pass — shown — add one case where the double's hide dies and `poll` is expected to die with it.
  - The Shape promises this behaviour ("a defect still ends the loop as today"), and HEAD does it.
  - The older outer `Effect.ignore` at `:183` has the same gap: the same change there also passes 25 of 25.

## The receive loop, by combination

This is a probe over a double, batch `a, b, c`, run on HEAD and on `1356ea0752`. "Some failed" means `a` failed.

| Batch | Hide | Delete | HEAD | Before |
|---|---|---|---|---|
| all handled | not called | ok, fails or refuses | delete of a, b, c; a failure or refusal is logged | same |
| some failed | ok | ok | hide a at 900, then delete b, c | same |
| some failed | **fails** | ok | hide a, `messages not hidden`, **delete b, c** | no delete, `The queue delivers the batch again` |
| some failed | ok | fails | hide a, delete tried, `The queue delivers the batch again` | same |
| some failed | **fails** | fails | both tried, two lines | no delete, one line |
| some failed | entry refused | entry refused | `message not hidden` for a, `message not deleted` for b | same |
| some failed | dies, or fails and dies | not reached | no delete, no line, loop ends with the defect | same |
| some failed | never answers | not reached | no delete, no line (already decided) | same |
| none handled | ok | not called | hide of all three | same |
| none handled | **fails** | not called | `messages not hidden`, no delete | same calls, older text |

- **Deleted but not handled:** never.
- **Hidden but should not be:** never. Only the failed messages get the 900 seconds.
- **Neither deleted nor hidden for 900 seconds:**
  - the failed messages of a failed hide, and any entry SQS refuses;
  - the handled messages of a failed delete;
  - the handled messages when the process stops or a defect lands before the delete.

  All of these come back within `visibilitySeconds`, and none is a new case.
- **Interrupt between the two calls:** run with the stop landing during the hide, for a hide that then succeeds and one that then fails. No delete is made, nothing is logged, and the poll ends interrupted. The handled messages come back within 30 seconds. On the old code this is read, not run.
- **Order and visibility:** hide first, then delete, with failed messages at the queue's own visibility. Both are as before.

**The new log line.** `Effect.ignore` with `log` (effect 4.2.1, `internal/effect.ts`) logs only when the cause holds a recoverable failure and passes the rest on.
- It hides the hide's typed failure and nothing else. The operator learns of it by the `Warn`, which carries SQS's error.
- A defect surfaces as before.
- A cause holding both a failure and an interrupt is logged and dropped, as the outer `ignore` already did.
- The line adds no typed failure. A logger that throws was not run.

## Weakenings of the fix

| Weakening | Red cases |
|---|---|
| Delete dropped after a failed hide (old code; also logged, then return) | `deletes the acknowledged messages when the hide of the failed ones fails` |
| Hide's failure swallowed with no line | the same case |
| The two calls swapped, new `ignore` kept | `names a batch call's entries by their messages' indexes in the call` |
| The two calls swapped, no `ignore` | both cases |
| Delete takes the wrong messages | **none: H1** |
| `ignoreCause` on the hide | **none: H2** |

## Minted keys

- **Guard removed** (`schema-model.ts:59`): `generates id and times alone, no starting value, relation or insert-only field` turns red. Removing either of the other two conditions turns it red too.
- **`source` held by both variants, default on both:** the case stays green, and stays green with the guard removed as well. The "insert-only field" part of its name would then be false, and `source` would only repeat `status`. So the case means what it says only while `source` is `FieldOnly(['insert'])`, which it is at HEAD.
- **`source` held by both variants, default on the insert alone:** the case turns red because `source` is generated. This matches the reworded doc of `MintedKeys`.

## The type change of L8.14

- **No emitted code path changes.** `Bun.Transpiler` output before and after differs only in the whitespace of the import.
- **The type is the same.** For `Order`, the old and new `Minted` are assignable both ways, have the same keys (`createdAt`, `id`, `updatedAt`) and identical field types. The new type is identical to the old one's fields mapped flat. A wrong expectation placed as a control did fail to compile.

Not judged: none in the range. Not run: the AWS emulator and `queue-poll.e2e.ts` (outside my limits), so every hide failure here is over a double.

### design

Design pass over 1356ea0752..436628da2e. The range is sound: its changed lines are identical to the settled Shape's diff (compared line by line). I raise two findings, neither blocking: one change to the shape and one fixture doc. The probes ran in my own copy of HEAD, now removed; the tree was not edited.

## Findings

### D1 - Worth exploring - `packages/aws/queue/queue-poll.ts:183`

After L8.12, two sibling failures in `handleBatch` are settled in two forms. The hide settles its own at line 154. The delete's failure still leaves the function and ends in a catch-all around the whole batch.

That catch-all has two costs:

- **Wiring that compiles.** It is the construct that caused HD1: any step's failure inside `handleBatch` ends there silently, skipping the steps after it. With line 154 deleted at HEAD, tsc reports nothing; only the new case notices. A third call added later would have the same gap and no case. With each call settling its own failure and the outer `ignore` gone, `handleBatch` has no error left, and `FiberSet.make<void, never>()` (line 163) makes tsc refuse an unsettled step.
- **A text wider than its failure.** The outer line now carries only a failed delete, yet says "The queue delivers the batch again". When the hide worked and only the delete failed, the messages reported failed were hidden for the queue's own visibility (900 s in the test's queue), and only the handled ones come back within 30 s. The same overreach is in the doc at line 95 ("a batch whose delete fails comes back after `visibilitySeconds`"). Both texts are older than the range.

Before:
```ts
yield* sqs
  .deleteMessageBatch({ Entries: buildBatchEntries(done), QueueUrl: queueUrl })
  .pipe(Effect.tap((response) => logRefused('message not deleted', done, response)))
// ...
handleBatch(Messages).pipe(
  Effect.ignore({ log: 'Warn', message: 'The queue delivers the batch again' }),
  Effect.ensuring(inFlight.release(1)),
),
```
After:
```ts
yield* sqs.deleteMessageBatch({ Entries: buildBatchEntries(done), QueueUrl: queueUrl }).pipe(
  Effect.tap((response) => logRefused('message not deleted', done, response)),
  Effect.ignore({ log: 'Warn', message: 'messages not deleted' }),
)
// ...
handleBatch(Messages).pipe(Effect.ensuring(inFlight.release(1))),
```

Shown in the copy: the after form type-checks. 12 of 13 cases pass; the one red is the log text expected at `packages/aws/queue/__tests__/queue-poll.test.ts:319`. With the hide's `ignore` then deleted, tsc refuses with TS2769, `TimeoutError | ... is not assignable to type 'never'`.

It keeps pick (a) and its order. It does change the delete's log text, which the Shape says stays "as today", so it is a proposal to accept or to put on the Later list, not a deviation of this round.

### D2 - doc - `packages/schema/__tests__/schema-model.test.ts:13`

The fixture's doc gives `source` one property, "a column the insert alone holds", and leaves out the one that makes it hold the guard: its default. A reader who drops the default as unneeded keeps every case green and leaves the guard unheld again.

Shown in the copy, with `Rec.has(model.fields, key) &&` removed from `schema-model.ts`:

- fixture as written: 1 failed, 1 passed, the answer holding `"source": "web"`
- `source` without `withConstructorDefault`: 2 passed

Fix: "`status` defaults on a read too, and `source`, which the insert alone holds, has a default as well."

## What was asked, and holds

- **The failed hide.** Its failure is settled on the hide, the step that knows its meaning, by one added operator and no new branch. It is the same construct as the neighbour at line 183; D1 is about where the neighbour sits.
- **What an operator learns.**
  - `messages not hidden` alone: the failed messages come back early, the handled ones are gone.
  - Both lines: the whole batch comes back within 30 s, and the second line's text is true there.
  - The delete's line alone: overstated for a batch with a hidden message (D1).
  - No line names a time or the messages. `queue message failed` (`packages/aws/queue/message-queue.ts:159`) already logs each failed one.
- **Doc comments of `queue-poll.ts`.**
  - `poll`: the new sentence is true of a hide that fails. "A failed delete or such a hide logged" is true, if dense. The sentence on the unlogged refusal of a repeated hide still holds. The one overreach is line 95, in D1.
  - `visibilitySeconds`, `batchesInFlight`, `receiveRetry`, `logRefused`, `buildBatchEntries`: the body still bears them out.
- **The minted keys case.** Its name states the requirement without the review behind it. `source` is one field on the existing fixture, and both its parts are needed: the insert-only form and the default.
- **The doc of `MintedKeys`.** It says which field counts and which does not. The first sentence alone would let an insert-only field through; the second is the limit that closes it, so it does not restate the code.
- **`Minted` at its uses.**
  - `git grep -nw Minted` finds five parameter positions in four domain files: `message-factory.ts:17,18`, `run-factory.ts:24,36`, `run-retry.ts:18`, `llm-usage-pricing.ts:42`; and `schema-model.ts:76,79`. All read it as a plain object type, and none depends on it being a `Pick`.
  - Type probe, the value assigned to a `number`. Wrapped: `Type '{ readonly createdAt: Utc; readonly id: string & Brand<"RefundId">; }' is not assignable`. Unwrapped: `Type 'Minted<typeof Refund>' is not assignable`. An error now shows the fields, with `readonly` and the brand kept; I read no editor hover.

## The three claims

- **Neighbours.** Row 1 uses the construct of `queue-poll.ts:183` (D1 on its place). Row 2's case and double follow the failed delete's (`queue-poll.test.ts:297` and the `undeletable` branch). It differs by a one-second clock step in place of a `Deferred`, as the hide case above it does. Row 3 follows its named neighbour's idea. Row 4 has the form of `Written`, `schema-row-codec.ts:88`.
- **A second unit with the same purpose.** The range adds no exported unit, so no grep per unit applies.
- **Module services.** None added or renamed.

## Beyond or short of the Shape

- Added without being asked: nothing.
- Left out: nothing. The doc of `MintedKeys` landing in L8.14 is the change the brief names.

Not judged: none

