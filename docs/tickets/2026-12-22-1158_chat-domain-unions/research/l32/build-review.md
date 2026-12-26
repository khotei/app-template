# L32: the build and its review

An `implementer` (`opus medium`), an Intent and Rules reviewer (`opus medium`), a Hunt reviewer (`opus high`); 548,936 tokens.

## Summaries

- intent-rules: Intent: the range builds the Shape. It equals the shaper's final diff except the rule example's two lines, which the implementer reported and which I judge right. No production file and nothing of L33 is in it.

Rules: three defects, none in production.
- F1 (form): the recorder's insert loop leaves out `discard: true`.
- F2 (form): the new rule's own text does not cover seven sites this range writes.
- F3 (strict, message only): L32.2 states facts about the library without saying what showed them. I checked that the facts are true.

Run in my copy of HEAD:
- `make typecheck` exit 0.
- `make lint` exit 0, `No problems in 380 files`, 416 files formatted.
- Whole unit project: 89 files, 504 tests passed.

Rules read whole, with their findings:
- always/always.md: F3. always/rules-for-rules.md: none broken, though F2's end is one of its three.
- tests/doubles.md: F2. tests/effect.md, cases.md, verdicts.md, source.md, levels.md, backend.md: none.
- effect/modules.md: F1. effect/functions.md, layers.md, errors.md, schemas.md: none.
- principles/words.md: F3 (the first-of-its-kind search). principles/names.md: N1, a note only.
- principles/ arguments, business-rules, choices, comments, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, records, services, simplicity, steps, units, writes: none.
- typescript/typescript.md and deploy/deploy.md: none.
- rules-for-rules/layers-and-form.md and set-and-loading.md: none.
- workflow/commits.md and commit-scope.md: none. workflow/agents.md: none on the files; its model and effort table is inconclusive, as I do not see the spawns. workflow/pull-requests.md: inconclusive, no PR in the range. workflow/toolkit.md: N4, a reminder.
- No listed rule was left unread.

CLAUDE.md files read: the root (at the range), application, application/core/chat, apps, packages: none.

`Assumed:` lines: the implementer's report has none. The Shape's four were settled before this range, so I did not tag them again.

Not judged: none of the range's 21 files is left out.

- hunt: No test in the range is lost or weakened, and no changed double behaves otherwise.

- **Cases:** base and head each pass 504 unit cases with identical names per file (131 in the 11 changed files).
- **Mutations:** 65 mutations of chat's production code failed the same cases, with the same first message line, on base and head. The base caught none that the head missed.
- **Doubles:** a differential probe of chat's shared doubles gave byte-identical output on both.
- **Flakes and spies:** 10 runs of the changed files had no flake, and no spy is module-level or shared by two cases.
- **Helper:** `ranWith` refuses a two-argument spy at typecheck. It accepts a spy of no argument and a plain function (one note).

Work was done in my own copies under /private/tmp/claude-501/s/964436684703/scratchpad/l32-review/hunt/ (`base`, `head`, `mut.py`, `mut.log`). Nothing in the repository was touched.

## defects

- intent-rules/F1 application/core/chat/__tests__/testing/chat-repository.test-fake.ts:42 [effect-module-for-the-shape (form): "an effect per element of a list `Effect.forEach`, with `{ discard: true }` where its results are not read"]: The new loop in `recordInserts` keeps each record by `Effect.forEach(…, (record) => inserts(record), { concurrency: 1 })`. The next step, `Effect.as(given)`, drops the results, so the clause asks for `discard: true`. The range wrote this loop: the base file had only the two `forEach` calls of the updates, whose results are answered. The neighbours that drop results all write `discard: true`: apps/web/__tests__/vite.config.test.ts:47, packages/aws/queue/__tests__/queue-poll.test.ts:28, packages/aws/__tests__/testing/e2e/bucket.test-util.ts:13-15, packages/aws/s3/__e2e__/s3.client.e2e.ts:133-135. So nothing outvotes the clause. No behaviour is wrong. || shown: `git grep -n -A3 "Effect.forEach(" HEAD` over the test folders and packages; `git show 70bf3037b6:<file> | grep -n forEach` lists only lines 78 and 189. With `discard: true` added in my copy: `make typecheck` exit 0, `bun lint` no problems, `vitest --project unit application/core/chat` 189 passed. `bun fmt --check` then asks to rewrap that line. || proposal: Write `{ concurrency: 1, discard: true }` and run `make fmt`.

- intent-rules/F2 .claude/rules/tests/doubles.md:65-67 [effect-recorder-keeps-in-a-spy, Requirement (its Tier names only "form: a spy or a `Ref`" beside the strict reading by runs, so I read this clause as form); the end by difference-ends-in-rule-or-code]: The new text says the spy "is the double's method, or takes what the method keeps, where that is not its one argument as handed", with four cases in brackets. Seven sites in this range hand the spy exactly the method's one argument and still do not make the spy the method. Three are in application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:30-34 (`reply: flow(contexts, …)`, `summarise`, `proposeTitle`). Four are the table rows of apps/api/__tests__/chat/chat.handler.test.ts (`getChat`, `listMessages`, `getMessage`, `getRun`, each `wheres(where).pipe(Effect.andThen(Effect.fail(…)))`). Both have a good reason. The assistant's method is left out until a case answers it, while its history is always handed back. The table shares one spy over four methods, which L32.3's `Decision:` states. The rule's bracket names neither case, so the next reviewer or the L33 writer meets the difference again. || shown: Read of the two files at HEAD against doubles.md:61-77. The Shape's row for `chat-assistant.test-fake.ts` draws this form ("three spies; an unanswered method is still left out"), so the code follows the Shape and the rule text falls short. || proposal: End it as a detail in the rule, on the owner's word. Add to the bracket the two cases met, for example "a method given only when the case answers it, one spy the rows of a table share". doubles.md is at 105 of 120 lines. The code needs no change.

- intent-rules/F3 commit 89f01f1320 (L32.2), message, `Decision:` paragraphs 1 and 3 [claim-only-what-was-seen (strict): "A fact or an example a rule states is shown in the message of the change that writes the rule"; one-concept-one-form (form): "where none exists, the change's message names the search that found none"]: The commit writes a rule that states facts about the library, and its message does not show them. (a) "Those two list an effect that was built and never run" is asserted with no source line or run named. (b) The rule's other fact, that `Spy.calls` and `Spy.args` "list once an effect that ran twice", is not in the message at all. (c) "`ranWith` … is the project's first use of Spy" names no search. The facts are true, so only the evidence is missing. || shown: `git log -1 --format=%B 89f01f1320`. For (a) and (b), my probe in the copy (one effect built and never run, one run twice) passed with `Spy.args` = [['never'], ['twice']], 2 calls, and `ranWith` = ['twice', 'twice']. It agrees with repos/effect/packages/effect/src/testing/Spy.ts (`spyOn` records at the call, `recordRuns` inside `Effect.suspend`). For (c), `git grep` for `Spy` and `effect/testing'` at 70bf3037b6 over `*.ts` and `*.md` finds only `TestClock` and `TestConsole` imports in the code. || proposal: The commit is not pushed (`git branch -r --contains` prints nothing), but it has been shown for review. State the evidence in the next message the trunk keeps (the fix commit or the PR's description): the file Spy.ts at 4.2.2 or the probe above for (a) and (b), and the search `Spy|effect/testing` for (c). The one-line change of the rule's example against the approved Shape could be named there too, as neither message mentions it.

## notes

- intent-rules/N1 apps/api/__tests__/chat/chat.handler.test.ts:464, 520; application/core/chat/__tests__/testing/chat-repository.test-fake.ts:37, 59; application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:26-28 [verb-marks-the-kind-of-work (form)]: Several spies are functions but keep the noun of the old `Ref` or array: `wheres(where)`, `updates({ … })`, `inserts(record)`, `texts`, `contexts`. They read well as `ranWith(updates)` and oddly as a call. The approved Shape draws these names (`const updates = Spy.effect(…)`), and they agree among themselves, so I raise no defect. || shown: read only || proposal: None needed. If F1 or F2 touches these lines, a verb such as `keepUpdate` would read better at the call.

- intent-rules/N2 docs/knowledge/glossary.md:645 [none]: The Fake entry now says a `.test-fake.ts` is "over a `Spy`". At this head four of them still hold a `Ref`: usage's llm-usage-repository and user-llm-usage-meter, packages/aws/queue's queue, and scripts' spawner. The Shape asks for this wording. The first three come into line with L33, while the Shape keeps `recordSpawner` on its `Ref` for good. || shown: Count of `Ref.` and `Spy.` over `git ls-files '*.test-fake.ts'` at HEAD: `Ref.` 3 times and `Spy.` 0 in each of the four; chat's two hold only `Spy.`. || proposal: Nothing if L33 lands before the merge to the trunk. If L33 is dropped, reword the line.

- intent-rules/N3 commit 89f01f1320 (L32.2), message, `Seen:` paragraph [none]: The wrap at 72 breaks the `git grep` pattern in the middle of its path (`':(glob)application/core/chat/**/` then `__tests__/**'`). Pasted from `git log`, the command does not run as written. The counts it reports are right. || shown: `git log -1 --format=%B 89f01f1320`. My own run with the pattern in one piece gives 6 lines at HEAD, and the per-file counts at 70bf3037b6 add up to 33. || proposal: In the PR's description put the command on a line of its own.

- intent-rules/N4 .claude/rules/tests/doubles.md:61, .claude/rules/tests/effect.md:49, application/CLAUDE.md:106 [toolkit-replays-on-the-owners-word (strict)]: The range changes two rule files and a `CLAUDE.md`. Once it lands, the owner is to be asked whether to run the replays, with their cost. This is a step for the main session, not a break in the range. || shown: read only || proposal: Ask it when L32 lands, or once for L32 and L33 together.

- hunt/H1 packages/testing/spy.test-util.ts:8 [none]: `ranWith` refuses a spy of two arguments (an optional second included), but its type accepts a spy of no argument and a plain function that is not a spy. The first reads as `undefined` per run. The second dies with `TypeError: Expected a spy`. Neither can make a case pass silently: a wrong read shows as `[undefined]` or as a defect. No site in the range does either. || shown: `make typecheck` in my copy with a probe file: errors only at lines 4 (`(_n: number, _m: string)`: "Target signature provides too few arguments. Expected 2 or more, but got 1"), 5 (`_m?: string`) and 7 (`_n?: number`). None at `ranWith(Spy.effect(() => Effect.void))` or `ranWith((_n: number) => Effect.void)`. Runtime probe: `no-arg spy [null]` (JSON of `[undefined]`), `not a spy Failure(Cause([Die(TypeError: Expected a spy)]))`. || proposal: No change needed. The docblock already says the spy takes one argument.

## unverified

- intent-rules: `make check`, the e2e run and `make docs` (Markdown lint and link check, which needs Docker) were not run, as the brief's limits say. The counts of 144 e2e tests in 22 files are the implementer's.

- intent-rules: The implementer's breaks for Example 1 (`getRun` without its user), Example 2 (a Run write kept before its guard), the api's delete and the two queue handlers were not repeated. I repeated only the title's.

- intent-rules: The shaper's comparison over 22 mutations was not rerun.

- intent-rules: Each commit alone was not built. I ran typecheck, lint and the unit project on HEAD only, so 'green' for L32.2 by itself rests on the implementer's report.

- intent-rules: Whether the new rule changes what an agent writes was not tried.

- intent-rules: `.claude/skills/lab/SKILL.md` was not read, so the round id's form is judged by the root `CLAUDE.md` line and the neighbouring commits only.

- hunt: The e2e run, `make check` and Docker were not run, as the brief's limits say.

- hunt: The rule text, `application/CLAUDE.md` and the docs changes were read but not judged. They belong to the other passes.

- hunt: The mutations were not typechecked. They compare runtime failures only, so some of them the compiler would also refuse.

- hunt: `chat-assistant.llm.test.ts` was checked by reading, equal case names, the base and head runs and the 10 repeats, not by a mutation of the adapter itself.

## checkedRight

- intent-rules/C1 70bf3037b6..HEAD [Shape: the How table, Build in order]: Every row of the How table is built. The two commits have the Shape's subjects, order and split. The 21 files are test code, test support, two rule files, one `CLAUDE.md` and three docs, with no production file and nothing of L33. || shown: `diff` of `l32-final.diff` against `git diff 70bf3037b6..HEAD` (index lines dropped) differs only in the two lines of the rule's example. `git diff --name-only` filtered for anything outside tests, docs, `.claude`, `CLAUDE.md` and packages/testing prints nothing. || proposal: none

- intent-rules/C2 .claude/rules/tests/doubles.md:69-70 [rules-agree-where-they-meet (strict), callback-is-a-lambda (form)]: The one deviation from the Shape is right. `Ref.update(reads, Arr.append(where))` is the partial call that callback-is-a-lambda names (`Arr.append(line)`), and both rules load on the same test files. The new example passes, and its meaning is the same. || shown: effect/functions.md:86-96 against doubles.md:69 || proposal: none

- intent-rules/C3 application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:55 [Shape, Example 3]: A title whose update is built and never run turns its case red, as the Example asks. Examples 1 and 2 have their cases in the diff; I did not repeat the implementer's breaks for them. || shown: In my copy, `yield* chats.update(…)` changed to `const _lost = chats.update(…)`: `expected [] to deeply equal [ { chat: Chat{ …(7) }, …(1) } ]`, 1 failed, 2 passed. Then restored. || proposal: none

- intent-rules/C4 application/core/chat/__tests__, apps/api/__tests__/chat, apps/queues/__tests__/chat [effect-recorder-keeps-in-a-spy (strict: read by its runs; form: a spy or a `Ref`)]: No project `.ts` file uses `Spy.calls` or `Spy.args`. The six `Ref.make` lines left in chat's tests each hold what a double answers from: the number of requests sent before, whether the rival finished, the count that picks the next chat or page (three lines), and the Run found. The two Refs in apps/api belong to identity and usage, which are L33. || shown: `git grep -n -E "Spy\.(calls|args)" HEAD` finds only doubles.md:65 and :75. `git grep -n "Ref.make"` over chat's tests gives 6 lines, each read in its body. `git grep "\.push("` over the api's and queues' tests: 14 lines at the base, none at HEAD. || proposal: none

- intent-rules/C5 the 11 changed test files [red-test-questions-the-code-first, removed-case-leaves-its-claim-proven, assertion-sees-what-it-claims]: No case is removed and no expected value changes. Arguments of several parts reach the spy as named fields, never as a tuple. The one changed comparator, `strictEqual(count, 1)` to `lengthOf(yield* ranWith(update), 1)` in reply-to-message, claims the same number. || shown: Read of the whole diff; 504 tests passed in my copy, the same count as the Shape states for the base. || proposal: none

- intent-rules/C6 .claude/rules/tests/doubles.md:61-77, .claude/rules/tests/effect.md:49-66, application/CLAUDE.md:106-110 [one-home-per-requirement, rule-is-one-trait, rule-reads-whole-alone, line-sits-in-its-layer, rule-loads-where-it-can-be-broken, instruction-file-within-its-limit]: How a recorder keeps its calls now sits in one rule. effect-double-is-a-layer lost its three `Ref` phrases, and the `Layer.mock(OrderRepository, {})` clause stays. The new block has the five fields, names no path or project symbol, and shares the scope of its file. No other instruction line is made false. The files hold 105, 118 and 110 lines. || shown: `git grep -n -i -E "recorder|Ref\b" HEAD -- .claude '*CLAUDE.md' docs/knowledge`, each hit read; `wc -l`. In the docs only the glossary line of N2 runs ahead of the code. testing.md row (3) and the roadmap's anchor `chat-assistant.test-fake.ts:26` are right. || proposal: none

- intent-rules/C7 commits 89f01f1320 and e38195a8ad [commit-format, subject-line, round-id-opens-the-subject, decision-paragraph, refs-paragraph, one-change-per-commit]: The subjects are 43 and 37 characters past the prefix and round id. No body line is over 72. Both have `Decision:` paragraphs, a reading order and `Refs:` before the trailer. The gate results name `make check`, and the 22 mutations are marked as the shaper's run, not repeated. || shown: `awk 'length>72'` over each message prints only the subject line; `sed` and `awk` for the subject lengths. || proposal: none

- intent-rules/C8 packages/testing/spy.test-util.ts:8 [test-support-lives-with-its-users, composed-function-states-its-type, comment-says-why, library-facts-from-the-pinned-version]: `ranWith` is used by chat's support and by cases in three workspaces, states its type in full, and its doc names its role. The doc's "in the order they started" and "a call whose effect never ran is none" match the library at the pin. || shown: Spy.ts: `runs` "Returns the live history of runs, in the order they started"; the probe of F3. || proposal: none

- hunt/H2 application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:737 [none]: Cases and assertions, all 11 changed test files: no case is dropped or renamed, and the count of `assert` lines per file is unchanged. Every changed assertion keeps its expected value and compares the kept call whole. The two order logs, the merged read order of `listMessages` and the counts (`[Spy.runs(tried).length, …]` is 2, `lengthOf(…, 1)`) are as exact as before. The `[0]` reads were `[0]` before. The "nothing was called" assertions (`updates`, `deletes`, `texts`, `contexts` equal to `[]`) are kept. || shown: `bun --bun vitest run --project unit --reporter=json` on base and head: 504 passed each, and the multiset difference of (file, full name, status) is empty both ways. Per file, base/head: ask 12/12, llm 20/20, context-reader 3/3, chat-initialized 4/4, chat.handler 34/34, reply handler 7/7, reply 21/21, retry 8/8, run-limiter 6/6, title 3/3, controller 13/13. I also read the whole diff. || proposal: none

- hunt/H3 application/core/chat/__tests__/testing/chat-repository.test-fake.ts:36 [none]: The changed shared doubles answer exactly as before. A `before` or guard that dies keeps nothing, and a list is kept row by row. An empty list keeps none, and an effect built but not run keeps none. One effect run twice is kept twice. The written time is set. A pending assistant call is kept, and stays kept once interrupted. An unanswered method dies with `UnimplementedError … Unimplemented method "proposeTitle"`. `Spy.ts` adds the run when the effect starts, before its body, so a spied effect that then fails is kept, as the old `Ref.update` followed by the failure did. || shown: One probe test run in both copies over `recordMessageWrites`, `recordRunWrites`, `recordChatWrites`, `recordChatReads` and `recordChatAssistant`: 19 output lines each, `diff probe-base.txt probe-head.txt` empty. `repos/effect/packages/effect/src/testing/Spy.ts`, `recordRuns`: `history.add(run); return self` inside `onExitPrimitive`. || proposal: none

- hunt/H4 application/core/chat/use-cases/reply-to-message.use-case.ts:88 [none]: Mutation comparison: 65 mutations of production code, run over chat's unit tests and the api and queue chat handlers' tests. They cover the four use cases, the controller, `ChatContextReader`, `RunLimiter`, the api handler and both queue handlers. Kinds: a write dropped, built but not run, doubled or swapped; a where clause or a guard dropped; a status changed; a send skipped or doubled; a read doubled; the transaction removed. Each failed at least one case, and the failing set was the same on base and head every time. || shown: `python3 mut.py` ended `65 / 65`, with no `DIFF` line and no difference in the first line of any failure message. Examples (base | head failures): `title: update built, not run | 1 | 1`, `ask: insert built, not run | 2 | 2`, `reply: start write unguarded | 12 | 12`, `retry: failed write twice | 1 | 1`, `ctl: listMessages reads messages first | 2 | 2`, `api: delete built, not run | 1 | 1`, `queue: reply twice | 1 | 1`. Full log: /private/tmp/claude-501/s/964436684703/scratchpad/l32-review/hunt/mut.log || proposal: none

- hunt/H5 apps/api/__tests__/chat/chat.handler.test.ts:520 [none]: Concurrency: every spy is made inside a case's body or inside a recorder function the case calls. None is at module level or shared by two cases. The `it.effect.each` table of `chat.handler.test.ts` takes the spy as a parameter and makes it per case. No flake was seen. || shown: `git grep -n "Spy\b" HEAD -- '*.ts' ':!repos'`, each site read. `git grep -nE "^(export )?const .*(Spy\.|record[A-Z][A-Za-z]*\()" HEAD -- '*.ts' ':!repos'` prints nothing. The 11 changed files run 10 times at the head: `Tests 131 passed (131)` each time. || proposal: none

- hunt/H6 packages/testing/spy.test-util.ts:11 [none]: `ranWith` reads the live history each time it is yielded. It returns `[]` for a spy never run and for one built but not run, one entry per run of the same effect, and an entry for a run that failed. The head typechecks and lints clean. || shown: Runtime probe: `never []`, `built []`, `1 ran twice, 3 failed [1,1,3]`. `make typecheck` exit 0 and `make lint` `No problems in 380 files` in my copy of the head once the probe was removed. || proposal: none

## The build's report

**Step L32 is built, ready for review: two commits on `test/chat-domain-unions-L32`, `make check` exit 0 before each.** The tree is clean.

## Commits
```
89f01f1320 :white_check_mark: test(chat-domain-unions): L32.2 Keep the calls chat's doubles take in spies
 .claude/rules/tests/doubles.md                     |  18 ++++
 .claude/rules/tests/effect.md                      |   7 +-
 application/CLAUDE.md                              |   2 +-
 .../controllers/user-chat-controller.test.ts       | 119 +++++++--------------
 .../infra/adapters/chat-assistant.llm.test.ts      |   9 +-
 .../__tests__/services/chat-context-reader.test.ts |  32 +++---
 .../chat/__tests__/services/run-limiter.test.ts    |  16 ++-
 .../__tests__/testing/chat-assistant.test-fake.ts  |  29 +++--
 .../__tests__/testing/chat-repository.test-fake.ts |  50 ++++-----
 .../use-cases/ask-message.use-case.test.ts         |  24 ++---
 .../use-cases/reply-to-message.use-case.test.ts    |  36 +++----
 .../use-cases/retry-message.use-case.test.ts       |  21 ++--
 .../use-cases/title-chat.use-case.test.ts          |  46 ++++----
 docs/knowledge/glossary.md                         |   2 +-
 docs/knowledge/roadmap.md                          |   6 +-
 docs/knowledge/testing.md                          |   2 +-
 packages/testing/index.ts                          |   1 +
 packages/testing/spy.test-util.ts                  |  11 ++
 18 files changed, 191 insertions(+), 240 deletions(-)

e38195a8ad :white_check_mark: test(chat-domain-unions): L32.3 Spy on the calls chat's handlers make
 apps/api/__tests__/chat/chat.handler.test.ts       | 102 +++++++++------------
 .../chat/chat-initialized.handler.test.ts          |  17 ++--
 .../chat/reply-to-message.handler.test.ts          |  15 +--
 3 files changed, 54 insertions(+), 80 deletions(-)
```

- **Hunks:** both diffs applied whole with plain `git apply`; none was refused.
- **Reading:** no expected value changed and no production file changed. Every kept call is read by `ranWith`, plus one `Spy.runs(tried).length`. No project `.ts` file uses `Spy.calls` or `Spy.args`.
- **Library names:** `Spy.effect` and `Spy.runs` were checked in `repos/effect/packages/effect/src/testing/Spy.ts`, version 4.2.2.

## Verification
- **`make check`, both commits:** exit 0, lint `No problems in 380 files`, 504 unit tests in 89 files, 144 e2e tests in 22 files.
- **Breaks I made and undid**, by unit file; each turned the test red:

| Break | Failing line |
|---|---|
| Title's `chats.update` built, never run (Example 3) | `title-chat.use-case.test.ts:55` `expected [] to deeply equal [ { chat: Chat{ …(7) }, …(1) } ]` |
| `getRun` reads without `userId` (Example 1) | `user-chat-controller.test.ts:255` `expected [ { …(2) } ] to deeply equal [ { …(3) } ]` |
| Run write kept before its guard (Example 2) | `reply-to-message.use-case.test.ts:714` `expected [ 'queued → started', …(2) ] to deeply equal [ 'queued → started' ]`, also `:784` and `:821` |
| Api's `deleteChat` built, never run | `chat.handler.test.ts:428` `expected [] to deeply equal [ { …(2) } ]` |
| Each queue handler without `id` | `chat-initialized.handler.test.ts:29` and `reply-to-message.handler.test.ts:37` `expected [ { …(2) } ] to deeply equal [ { …(3) } ]` |

**Visible check 1, after commit one.** The command as the Shape writes it, `git grep -n "Ref.make" -- 'application/core/chat/**/__tests__/**'`, prints nothing. Without `:(glob)` the pattern misses `chat/__tests__/`, so it proves nothing. With `':(glob)application/core/chat/**/__tests__/**'` the count goes from 33 lines to the six expected:
```
infra/adapters/chat-assistant.llm.test.ts:26       requests
use-cases/reply-to-message.use-case.test.ts:152    finished
use-cases/reply-to-message.use-case.test.ts:454    chatReads
use-cases/reply-to-message.use-case.test.ts:626    chatsRead
use-cases/reply-to-message.use-case.test.ts:627    messageWheres
use-cases/reply-to-message.use-case.test.ts:760    found
```
Commit one's message names the `:(glob)` form.

**Visible check 2, after commit two.** `git grep -n "\.push(" -- 'apps/api/__tests__/**' 'apps/queues/__tests__/**'` goes from 14 lines to none.

**Line counts, `70bf3037b6..HEAD`:**

| Part | Files | Lines |
|---|---|---|
| `*.ts` | 15 | +219 −309 |
| Instruction files | 3 | +22 −5 |
| `docs/` | 3 | +4 −6 |
| All | 21 | +245 −320 |

`doubles.md` is 105 lines, `effect.md` 118, `application/CLAUDE.md` 110.

## Deviations
One change against the shaper's diff, in the example of `effect-recorder-keeps-in-a-spy` (`.claude/rules/tests/doubles.md:69-70`). It is not recorded in the commit message.
```diff
-  `Ref.update(reads, Arr.append(where))` beside `Effect.succeed(order)` → a spy; beside
-  `[first, second][reads.length]` → the same `Ref`, which the case then reads.
+  `Ref.update(reads, (all) => Arr.append(all, where))` beside `Effect.succeed(order)` → a spy;
+  beside `[first, second][reads.length]` → the same `Ref`, which the case then reads.
```
- **Reason:** `callback-is-a-lambda` loads on the same files and forbids that partial call, naming `Arr.append(line)`. `rules-agree-where-they-meet` (strict) asks each example to pass every rule loaded with it. The meaning and line count are unchanged.
- Every other file equals the shaper's state `0b2d374` byte for byte.

`Assumed:` none.

## Unverified
- Whether the new rule changes what an agent writes.
- The shaper's comparison over 22 mutations; commit one's message names it as the shaper's run.

## Later
- **Doubles still on a `Ref` against the new rule,** left for L33: `apps/api/__tests__/identity/identity.handler.test.ts:88`, `apps/api/__tests__/usage/usage.handler.test.ts:57`, and the other modules the Shape lists.
- **Stale line anchors into `chat-assistant.llm.test.ts`:** `docs/knowledge/roadmap.md:1089` (`:320,401`) and `:1187` (`:322`) already pointed at unrelated lines before this step. This step moved that file's lines by one more, `:214` at `roadmap.md:907` included.