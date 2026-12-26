# The review of the plan for the fix of L8

Rules (`opus medium`) and Design (`opus high`) over the first draft of the fix of three findings in `packages/` (`L8.12` on), then a second reader (`opus high`) on each finding; 484,045 tokens. Kept as it came. Each finding's decision is in `lab.md`, `## L8`.

## The answer

11 findings from 2 of 2 reviewers; 0 of a kind never deferred (contract or data-loss); second reader: 11 confirmed, 0 refuted, 0 unsettled

## Confirmed by the second reader

- R1 [rules] doc comment-says-why (form) packages/schema/schema-model.ts:17 — The doc of MintedKeys says 'A field with a starting value on its insert alone counts as generated'. The plan's fixture adds `source`, a field with a starting value that the insert alone holds, and its case asserts it is not generated, so the sentence now reads as the opposite of the case. — n/a — second reader: confirmed: Read alone, the last sentence covers `source`, which is not generated; it means only a field both variants hold. The proposed wording matches the run on both halves. The ambiguity is older than the plan, though: no plan commit changes that doc or makes it wrong. comment-says-why is form, and tier-sets-how-a-rule-is-read holds unchanged code for form only against two agreeing neighbours, none cited. So it is a worthwhile one-line clarification, not a rule break the plan must fix. — fix: In L8.13, reword to: 'A field both variants hold, with a starting value on its insert alone, counts as generated; one the insert alone holds does not.'
- R2 [rules] rule .claude/skills/lab/SKILL.md:68 (form) packages-fix-shape-v1.md:117 — The plan lands one review's fixes as three REVIEW commits, while .claude/skills/lab/SKILL.md:68 ('each review's fixes as one `REVIEW`') and .claude/skills/lab/review.md:93 ('The fixes land as one `REVIEW` commit') ask for one, and the plan does not say it departs. one-change-per-commit allows the cut, so no code is at stake. — n/a — second reader: confirmed: The plan departs from the lab skill without saying so. Either fix holds: one line in Decisions naming the skill's line and the reason for the split, or one commit. The split breaks no rule (one-change-per-commit), and the lab's log already has a review's fixes split by kind (L2.74 test, L2.75 docs), so naming the departure is enough. — fix: Add one line to Decisions naming the skill's line and why three commits (a fix, a test and a refactor take different gitmoji and type pairs), or land them as one commit.
- R-A1 [rules] rule failures-handled-once-in-a-tail tag=decided packages-fix-shape-v1.md:100 — Assumed line on how a failed hide stops holding back the delete, pick (a): settled by 'A failure whose meaning one step's outcome decides ... is settled on that step, the tail of the smallest flow; the flow goes on with the value it returns'. The pick follows it. — n/a — second reader: confirmed: The tag `decided` is right and pick (a) follows the line. The rule settles where the hide's failure ends; what rules out (b) is the shaper's run (delete failing, hide never tried), which the plan also cites. — fix: None: the pick stands.
- R-A2 [rules] rule log-recover-annotate-apart (form) tag=decided packages-fix-shape-v1.md:101 — Assumed line on the log text, pick (a) 'messages not hidden': settled by 'a text that names the work and its outcome alone, never what went wrong'. The pick follows it. — n/a — second reader: confirmed: The tag `decided` is right. 'messages not hidden' names the work and its outcome and leaves the reason to the error. Today's text would name a false outcome for the acknowledged messages once the delete works. — fix: None: the pick stands.
- R-A3 [rules] rule one-source-per-fact (strict) tag=decided packages-fix-shape-v1.md:102 — Assumed line on HD3 ending in a case, pick (a): settled by 'Such a copy is compared with its source by a test ... unless the reader's type check ... refuses every difference'; the shaper's run records tsc exit 0 without the guard, so the type check does not refuse it. The pick follows the rule. — shown — second reader: confirmed: The tag `decided` is right. The type check does not refuse the difference and the plan's new case does, so ending HD3 in a case follows the rule. — fix: None: the pick stands.
- D1 [design] message claim-only-what-was-seen (strict) packages-fix-shape-v1.md:22 — The plan says the lost reply is composed from two cases and was not run as one (repeated at :150). An existing case at application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:888 runs it as one: the redelivered event starts the retry's Run, the retry's own event fails it as started, and the first reply's write dies. The owner is told a shown loss is unverified. — shown — second reader: confirmed: One existing case already runs the plan's second cost row end to end at the use case. Line 22 ('not run as one') and line 150 are wrong. The proposed fix holds; add that the case runs over doubles. It asserts the dead write and no `completed` move, and that the reply is not stored follows from completeRun writing the message and the Run in one transaction. — fix: Cite the case at :888 in the cost table and drop the Unverified line at :150.
- D2 [design] message claim-only-what-was-seen (strict) packages-fix-shape-v1.md:112 — The After cell says 'neither' (no title paid twice, no reply lost). Under (a) a failed message whose hide failed still comes back at 30 s and can meet its user's retry, so that reply can still be lost; with the delete failing too, the acknowledged messages come back as well and a title is paid again. Option (a) narrows the risk, it does not end it. The comebacks are shown; the loss for the failed message is read from RunPickup.startOrAbandonRun. — shown — second reader: confirmed: 'neither' at line 112 is too strong. It holds for the acknowledged messages the delete took, not for the failed message, nor for any of them when the delete fails too. The proposed wording holds, and the loss for the failed message is shown by the case at :888, not only read. — fix: Write 'neither, for the messages the delete took; the failed one still comes back within 30 s, as today', and say the row does not cover a delete that fails too.
- D3 [design] message claim-only-what-was-seen (strict) packages-fix-shape-v1.md:33 — 'Neither call can stop the other' is false. Under (a) a hide that never answers, or a stop while the hide is pending, leaves the acknowledged messages undeleted; they are handled again at 30 s and nothing is logged. Line 151 admits the first; the stop is named nowhere. Both are the same as today, and no rule or finding asks for a timeout. — shown — second reader: confirmed: Only a failure of one call no longer stops the other; a pending hide still holds the delete back, as today. The proposed wording and the addition to line 151 hold. No code change is asked. — fix: Write 'neither call's failure stops the other', and add the stop during the hide to line 151 as unchanged from today.
- D4 [design] message packages-fix-shape-v1.md:110 — The table of what an operator sees leaves out a batch whose every message failed. There the hide's failure changes only the log text, from 'The queue delivers the batch again' to 'messages not hidden'; no message is deleted, though the row's After promises the handled ones are. — shown — second reader: confirmed: The behaviour is as claimed: only the log text changes. The omission is minor and nothing in the row is false. Its Who cell ('the hide of a batch's failed messages') includes this batch, and its After promise about the handled messages is empty there, not broken as the finding suggests. The proposed clause is accurate and optional. — fix: Add to the row: 'where no message was handled, only the line's text changes'.
- D5 [design] message packages-fix-shape-v1.md:144 — The Later line on packages/schema/schema-row-codec.ts:64 is rightly left out of this fix, but it understates the guard and marks its recipe 'not tried'. Without the guard, an update-only Overrideable field with default 7 makes makeUpdate write 7 over the caller's 3, and write 7 when the field is left out: a silent wrong write. — shown — second reader: confirmed: The guard prevents a silent wrong write, and the recipe turns red without it, so 'not tried' can go. One correction to the recipe: a plain `step: 3` fails the type check (number is not Brand<"Override">); the case must pass `step: Model.Override(3)`, which type-checks and gives the same results. No production fault today, as the guard stands. — fix: Put the recipe (step: Model.Field({ update: VariantSchema.Overrideable(Schema.Number, { defaultValue: Effect.succeed(7) }) })) and its result in the Later line.
- D6 [design] design Speculative packages/aws/queue/queue-poll.ts:150 — Running the hide and the delete at once, each settling its own failure, also deletes the acknowledged messages when the hide hangs or a stop lands during it, which (a) does not. Without it the system keeps today's exposure in those two cases, on a developer's process and the e2e only. The plan's option list compares (a) only with a delete-first that settles no failure of its own. — shown — second reader: confirmed: The option works as claimed when the delete answers at once; a stop while the delete is also pending would still lose it. Keeping (a) is right: a hanging hide or a stop is outside HD1, is unchanged from today, and touches only the process loop, not a deployed stage. Naming the option in the plan's list is optional, not a needed change. — fix: Keep (a) in this fix; name this option in the plan's option list with its cost (a second ignore, both guards rewritten as values).

## Unverified

- rules not judged: the three commit bodies, which the plan describes but does not draw; the four changed files were all judged.
- design not judged: none in the plan's four source and test files; the commit subjects and rule conformance beyond the rules cited here belong to the Rules pass.

## The reports

### rules

Rules pass over the plan's diff (L8.12, L8.13, L8.14), judged on 8db0a381b7. The code breaks no strict clause. There are two form findings: one doc line the new HD3 case makes read wrong, and one departure from the lab skill that the plan does not state. All three Assumed lines are `decided`.

## What I ran
Two copies made by git archive, with bun install --frozen-lockfile:
- **Red before the fix:** L8.12's test change alone, over today's source, gives `expected [] to deeply equal [ { action: 'delete', ...` (1 failed, 24 passed in packages/aws/queue). This matches runs/hd1-red.txt and the case in the diff.
- **Each commit applied in turn:**
  - Type check (`effect-tsgo tsc -b`): exit 0 after each of the three.
  - `bun lint`: no problems in 372 files after each.
  - `bun fmt --check`: clean after each.
  - `vitest --project unit packages`: 90 passed after each.
  - Whole unit project: 571 passed after commit 3. I did not run it after commits 1 and 2; the shaper's files claim 571 there.
- **HD3 guard removed over the full plan:** the renamed case is red (1 failed, 24 passed in packages/schema).
- **`make doc-lint`:** exits 1 on README.md:104 and README.md:194 in a copy of the untouched base as well, so the plan did not cause it. I did not look for the cause (possibly the copy itself).

## Findings
- `packages/schema/schema-model.ts:17` (R1) — comment-says-why: "A comment a change makes wrong was restating code: it goes", and its Purpose, a stale comment "is acted on with full confidence" — form — The doc of `MintedKeys` says "A field with a starting value on its insert alone counts as generated". The plan's fixture adds `source`, a field with a starting value that the insert alone holds, and its case asserts that `source` is NOT generated. The sentence means a field both variants hold, defaulted on the insert only, but its words now describe exactly the field the new case refuses. Fix, in L8.13: "A field both variants hold, with a starting value on its insert alone, counts as generated; one the insert alone holds does not."
- `packages-fix-shape-v1.md:117` (R2) — `.claude/skills/lab/SKILL.md:68` "each review's fixes as one `REVIEW`", and `.claude/skills/lab/review.md:93` "The fixes land as one `REVIEW` commit" — form — The plan lands one review's fixes as three REVIEW commits and does not say it departs from that line. `one-change-per-commit` allows the cut, since each commit is a whole and green unit, so nothing in the code is at stake. Fix: one line in Decisions that names the skill's line and why three (a fix, a test and a refactor take different gitmoji and type pairs), or one commit.

## Assumed lines
- **A3 (plan line 102, HD3 as a case): decided.** `one-source-per-fact`: "Such a copy is compared with its source by a test (the same values accepted and refused), unless the reader's type check ... refuses every difference". The type check does not refuse it: runs/hd3-red.txt records tsc exit 0 without the guard. What speaks for removal is only the form clause of `minimal-inside-each-unit` (dead code), and the guard is not dead: `Model.FieldOnly(['insert'])` reaches it.
- **A1 (plan line 100, log on the hide, then delete): decided.** `failures-handled-once-in-a-tail`: "A failure whose meaning one step's outcome decides ... is settled on that step, the tail of the smallest flow; the flow goes on with the value it returns". Option (b) would also turn the case at queue-poll.test.ts:319 red for a requirement nobody asked to change (`red-test-questions-the-code-first`).
- **A2 (plan line 101, the text): decided.** `log-recover-annotate-apart`: "a text that names the work and its outcome alone, never what went wrong".

No line is `pull`, `open` or `against intent`.

## The rules read hardest
- **log-recover-annotate-apart:** none. The new line is a recovery, not a tap. It falls under "Outside a delivery handler's tail, a failure no one waits on may end by `Effect.ignore`: with `{ log, message }`", and the next clause says the transport's own consumer is no delivery handler. Level `Warn` equals the neighbour at queue-poll.ts:181. `Effect.ignore` leaves defects through (repos/effect/packages/effect/src/Effect.ts:4610, whose sibling `ignoreCause` is the one that takes defects). `logRefused` stays a tap before it.
- **failures-handled-once-in-a-tail:** none. The hide's failure is settled once, on the hide. The delete's failure is still settled once, at :181.
- **error-channel-holds-what-callers-settle:** none. `handleBatch` is an inner function with an inferred error type. After the change only the delete's typed failure is left in it, and :181 settles that. `poll` still declares `never`.
- **behaviour-lands-with-its-failing-test:** none. Red reproduced, in the same commit as its fix.
- **red-test-questions-the-code-first:** none. No existing case turns red and no expected value changes. The one edited case is renamed and gains a fixture field, and the plan names it.
- **test-checks-a-requirement:** none. The HD3 case checks the rule `MintedKeys` states at its edge, through the public `generateMinted`, not the guard. The HD1 log assertion names an outcome of the unit.
- **effect-module-for-the-shape, types clause:** none. `Minted` is a named alias whose own expression is a `Pick`, so the clause asks for the wrap. No exclusion applies: it is not a generic helper's own mapped or conditional type, and not another named generic. `InsertOf` is a conditional type and rightly stays bare.
- **comment-says-why:** R1. The new sentence of `poll`'s doc states a limit and is true after the change.
- **one-change-per-commit:** the rule itself, none. See R2 for the skill's line.
- **commit-format, subject-line, scope-of-the-subject, round-id-opens-the-subject, gitmoji-and-type:** none. Subjects are 46, 46 and 45 characters past the prefix, within 50; the pairs are allowed.
- **decision-paragraph, refs-paragraph:** inconclusive, because the plan describes the bodies and does not draw them. When written, each needs its reading order and `Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/`, which the plan does not mention. L8.13's body names the renamed case. `Fixes L11.2` is right for both places: `git log -S` finds 8b5ca584d5 for each.

## Every other listed file
- always/always.md: none. The plan's library claims carry a path in repos/ or a pinned version; the reply lost in Decision 1 is marked as composed, not run.
- always/rules-for-rules.md: none for its rules on instruction files (no instruction file changes); see R2 for the unnamed difference.
- data/models.md: none. `source` sits in a test's fixture model, no stored record.
- data/repositories.md, data/tables.md: none, no repository, write or table.
- deploy/deploy.md: none, no resource acquired and no stack value read.
- effect/errors.md, other rules: none, no error class and no write with a follow-up.
- effect/functions.md: none. The ignore is a pipe step on its call.
- effect/layers.md: none. The double stays a `Layer.mock` in its test file.
- effect/modules.md, other rules: none.
- effect/schemas.md: none. The fixture's default sits on its schema.
- principles/arguments.md, business-rules.md, choices.md, flows.md, imports.md, module-edges.md, module-flows.md, modules.md, records.md, services.md, writes.md: none, nothing in the diff is their Subject beyond a type import from `effect`.
- principles/deliveries.md: none. The change lowers redeliveries; the paid repeat of a title is already in the plan's Later.
- principles/deployed-names.md: none, no name another process reads changes.
- principles/failures.md, other rules: none.
- principles/functions.md, names.md, words.md, units.md: none, no new unit and no new signature.
- principles/simplicity.md: none. The one added recovery is asked by HD1, and the plan says what is lost without it.
- principles/steps.md: none. The plumbing sits on the step it serves.
- tests/backend.md: none. The case shows the unit's own answer to a boundary's error, which `behaviour-proven-at-its-lowest-level` puts at the unit level.
- tests/cases.md: none. Same shape as its neighbour at queue-poll.test.ts:294.
- tests/doubles.md: none. `unhidable` copies the double's `undeletable`.
- tests/effect.md: none. `hideRefused` is compared by identity, as a failure passed on unchanged.
- tests/levels.md: none, no case removed.
- tests/source.md, test-support-stays-in-tests: none.
- tests/verdicts.md: none. Log lines are compared by level with message, and the failure by identity.
- typescript/typescript.md: none.
- workflow/agents.md: none on the diff. The model of the coming spawn is not in the plan.
- workflow/pull-requests.md: inconclusive, the plan draws no PR.
- .claude/CLAUDE.md: none. packages/CLAUDE.md: none, no package learns of the app and `schema` imports nothing new from the project.

No contract outside the named sources was opened. My two copies are still on disk: a scratch copy and a scratch copy

Not judged: the three commit bodies, which the plan describes but does not draw; the four changed files were all judged.

### design

# Design review of packages-fix-shape-v1 (label D)

**Verdict.** Build the plan's code as drawn. Option (a) is the smallest change that ends HD1. HD3 ends rightly in a case. RC2 is right. No finding asks for a source change; five correct the plan's text, which the owner and the commit bodies will repeat.

I ran everything in my own copy, `a scratch copy`: base 8db0a381b7 without `repos/`, plus the three commits. The probes are kept in `a scratch copy`. With all three commits applied, `tsc -b` printed no error and the unit project gave 571 passed in 91 files.

## HD1 as behaviour
Setup: `probe.test.ts` runs `QueuePoll.poll` over an SQS double that keeps each message's visibility on the TestClock. The batch is `bad`, `p1`, `p2`, received at 0 s and handled in 5 s. `bad` is reported failed and the queue's visibility is 900 s. Only the first final hide and the first delete are broken.

| Case | Today | (a), the plan | (b), as the plan drew it |
|---|---|---|---|
| Hide fails, delete succeeds | no delete; all three back at 30 s; `The queue delivers the batch again` | p1, p2 deleted; `bad` back at 30 s; `messages not hidden` | p1, p2 deleted; `bad` back at 30 s; today's text |
| Hide succeeds, delete fails | `bad` hidden 900 s; p1, p2 back at 30 s; today's text | same as today | hide not tried; all three back at 30 s |
| Both fail | delete not tried; all back at 30 s; one line | both tried; all back at 30 s; two lines | hide not tried; all back at 30 s; one line |
| Stopped while the hide is pending | nothing deleted; all back at 30 s; no log | **same as today** | p1, p2 deleted; `bad` back at 30 s; no log |
| Hide never answers | nothing deleted; all back at 30 s; no log | **same as today** | p1, p2 deleted; `bad` back at 30 s; no log |
| All failed, hide fails | all back at 30 s; today's text | all back at 30 s; `messages not hidden` | as today |
| All failed, hide succeeds | all hidden 900 s; no delete; no log | same | same |
| None failed | one delete, no hide, no log | same | same |

- **The plan's Examples** match my runs. The HD1 case passes over (a). Over (b) it is red by the log's text, as the plan says.
- **Is (b) really worse?** Only when the delete fails or hangs: the failed message then returns at 30 s, not 900 s, and uses one of its three receives early. When the hide hangs or a stop lands during it, (b) is better than (a). (a) still wins for this fix: one line, today's order of calls, a true log line, no existing case edited.
- **A smaller change than (a):** none found; it is one line.
- **A timeout on the hide:** neither the finding nor any rule I read asks for one, and `behaviour-only-as-asked` (strict) refuses one unasked. The plan is right to leave it out.

## Where QueuePoll runs: the plan's claim holds
- `QueuePoll.poll` has one production caller, `HandledQueue.poll` (`packages/aws/queue/queues.ts:151`). It is reached only through `WorkersApp.pollProcess`, by `apps/workers/workers.main.ts:20` and the e2e's `apps/workers/__tests__/testing/workers.test-layer.ts:19`.
- `runtime/app.stack.ts:148-153` maps both `deploy` and `stack` to `AppsLambda`. Its workers run `handled.consume`, the event source with `batchSize: 1`. Only `dev` starts `workers.main.ts`; in `local` the developer does.
- So no deployed stage runs this code, and the finding is neither `contract` nor a deployed `data-loss`.

## What a second handling costs
By reading, all three rows of the plan's cost table are right. The lost reply is not only a composition: an existing case runs it as one (D1). Option (a) ends the second handling of acknowledged messages when the hide fails and the delete works. It only narrows the risk overall (D2, D3).

## HD3: the guard is live code, and a case is the right end
- At the pinned effect, `extract` in `repos/effect/packages/effect/src/schema/VariantSchema.ts` copies a field into a variant only if that variant has a schema for it. `fields` is the select variant's. So `Model.FieldOnly(['insert'])` gives an insert key that `model.fields` lacks.
- No model in the codebase has such a field today. With the guard removed, the plan's case goes red with `"source": "web"`.
- `MintedKeys` and `buildMintedKeys` state one rule twice, and the cast hides any drift from tsc, so `one-source-per-fact` asks for the comparing test.

**The same guard at `packages/schema/schema-row-codec.ts:64`** is rightly left for Later. `one-concept-one-form` governs names and signatures, not which guards have a case, and the owner's limit is the three findings. The Later line understates it, though (D5).

## Findings
- `packages-fix-shape-v1.md:22` (D1) — false fact: "composed from the two cases named, not run as one", repeated at :150 — `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:888` already runs it: the redelivered event starts the retry's Run, the retry's own event fails it as started, the first reply's write dies → the owner is told a shown loss is unverified — shown: `bun --bun vitest run --project unit <that file> -t "delivered again after its retry"`: 1 passed — cite :888 and drop the Unverified line.
- `packages-fix-shape-v1.md:112` (D2) — false fact: "neither" — the hide of a message whose handler died fails, and its user retries within the 30 s → that failed message still returns at 30 s and can meet the retry's Run, so the reply can still be lost; with the delete failing too (the row above), the title is paid again — shown for the comebacks (cases 1 and 3), claimed for the loss, by reading `RunPickup.startOrAbandonRun` — say "neither, for the messages the delete took; the failed one still comes back within 30 s, as today".
- `packages-fix-shape-v1.md:33` (D3) — false fact: "neither call can stop the other" — a hide that never answers, or a stop while it is pending → p1 and p2 are not deleted and return at 30 s, with no log; line 151 admits the first, nothing mentions the stop — shown: cases 4 and 5 — write "neither call's failure stops the other", and add the stop to :151 as unchanged from today.
- `packages-fix-shape-v1.md:110` (D4) — incomplete table — every message failed and the hide fails → the only change is the log text, from `The queue delivers the batch again` to `messages not hidden`; the row promises "the handled messages are deleted", and there are none — shown: case 6 — add "where none was handled, only the line's text changes".
- `packages-fix-shape-v1.md:144` (D5) — the Later line understates the guard and marks its recipe "not tried" — with the guard at `schema-row-codec.ts:64` removed, `makeUpdate(Counter)({ id, step: Model.Override(3) })`, `step` being an update-only `VariantSchema.Overrideable` with default 7 → writes `step: 7`, silently dropping the caller's 3, and writes 7 when `step` is left out — shown: `probe-codec.test.ts`: 1 passed with the guard, `expected 7 to equal 3` without — put that recipe and result in the line, so it is ranked as a silent wrong write.

## Wiring, neighbours, names
- A wiring mistake that still compiles: none found. `Effect.ignore` placed before the `tap` would hand `logRefused` a void, which its parameter type refuses.
- A library construct built by hand: none. `Effect.ignore({ log, message })` is the library's own, and it lets defects through.
- Neighbours: row 1 follows `queue-poll.ts:181`; row 3 follows `step` of `Counter` (`schema-row-codec.test.ts:242`); row 4 follows `Written` (`schema-row-codec.ts:88`). `InsertOf` in the same file stays unwrapped, which `modules.md:68-69` allows for a generic helper's conditional type. No divergence.
- The plan adds no exported unit and no module service, so there is no purpose to `git grep` and no name to check.

## Design candidate
### D6. Run the hide and the delete at once — Speculative
`packages/aws/queue/queue-poll.ts:150`

```ts
// before (the plan)
if (Arr.isReadonlyArrayNonEmpty(retried)) {
  yield* hide(retried, queueVisibility).pipe(tapRefused, Effect.ignore({ log: 'Warn', message: 'messages not hidden' }))
}
if (Arr.isReadonlyArrayEmpty(done)) return
yield* sqs.deleteMessageBatch(…)

// after: each call settles its own failure, neither waits for the other
yield* Effect.all([hideRetried, deleteDone], { concurrency: 'unbounded', discard: true })
```

- **Scenario:** the hide hangs, or the process stops while it is pending. (a) then deletes nothing, so a title may be paid twice or a retried reply lost. At once, p1 and p2 are deleted in both cases. A failed or hanging delete costs no more than under (a).
- **Shown:** `probe-e.ts` in cases 4, 4b, 5 and 5b. With today's delete text kept, all 13 cases of the plan's `queue-poll.test.ts` pass over it.
- **Without it:** the system keeps today's exposure in those two cases, on a developer's process and the e2e only.
- **Cost:** a second `ignore`, and both guards rewritten as values. Nobody has seen a hide hang outside a double, and the finding names a failed call, so I would not put it in this fix. Name it in the plan's option list, which compares (a) only with a delete-first that settles no failure of its own.
- **Delete first with each failure settled** (`probe-d.ts`) is not worth proposing: it turns `queue-poll.test.ts:319` red and brings the failed message back early when the delete hangs.

## Not run
`queue-poll.e2e.ts`, `apps/e2e`, anything against floci or AWS, and `make check`. A failed or hanging hide was provoked over doubles only. I read the SQS client's lack of a default request timeout in the installed `@smithy/node-http-handler` 4.12.1 and did not provoke it.

Not judged: none in the plan's four source and test files; the commit subjects and rule conformance beyond the rules cited here belong to the Rules pass.

