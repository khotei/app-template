# L33: the build and its review

An `implementer` (`opus medium`), an Intent and Rules reviewer (`opus medium`), a Hunt reviewer (`opus high`); 599,982 tokens.

## Summaries

- intent-rules: The range builds what the Shape draws for L33. I found one small form break and no strict one.

**Scope**
- The range holds 18 test files and `docs/knowledge/roadmap.md`. No production file, rule file or `CLAUDE.md` changes.
- Against the shaper's `l33-final.diff`, the `.ts` files differ only by what the implementer reported: `discard: true` twice, one reworded comment, two arguments collapsed to one line, and L34's case converted to spies.
- No guard, check or assertion is lost.

**Runs in my copy of the head**
- `make typecheck`: exit 0.
- `make lint`: exit 0, no problems in 380 files, 416 files formatted.
- Unit project: 505 passed in 89 files.

**What to act on**
- **F1 (form, the only defect):** `recordUsages` and `recordAsked` are named as recorders but return a bare one-call spy. Written inline, as the sibling tests of the same range do, the two files are 3 lines shorter each and stay green.
- **N1:** one array under `__tests__` that a double fills is still left in chat, `counted`, which L32 missed.
- **N2 to N4:** three doc remarks.

**Rules read whole**
Every file `make review-rules` listed for the 19 changed files, with its result:
- `application/CLAUDE.md`, `tests/doubles.md` and `principles/words.md`: F1. N1 also comes from `tests/doubles.md`.
- `none` for the other files under `tests/`: `cases`, `effect`, `levels`, `source`, `verdicts`, `backend`.
- `none` for `effect/`: `errors`, `functions`, `layers`, `modules`.
- `none` for `principles/`: `arguments`, `business-rules`, `choices`, `comments`, `deliveries`, `deployed-names`, `failures`, `flows`, `functions`, `imports`, `module-edges`, `module-flows`, `modules`, `names`, `records`, `services`, `simplicity`, `steps`, `units`, `writes`.
- `none` for `typescript/typescript.md` and `deploy/deploy.md`.
- `none` for `always/always.md`, `always/rules-for-rules.md`, `workflow/commits.md` and `workflow/commit-scope.md`.
- `inconclusive` for `workflow/agents.md` and `workflow/pull-requests.md`: this range shows no agent spawn and no PR.
- `effect/schemas.md` was read but for a few lines at the end of its first rule, where my output was cut. The range declares no schema.

The `CLAUDE.md` files of the root, `application`, `apps`, `kernel`, `packages` and `scripts` were read whole. Only F1 comes from them.

**`Assumed:` lines:** the implementer names none. The Shape's one for L33, that `scripts/` follows the rule, is `decided` by `effect-recorder-keeps-in-a-spy`, whose `paths:` include `scripts/**/__tests__/**`.

Not judged: none.

- hunt: Hunt pass over 8d0cada51e..HEAD (0de7140999): no lost test, no weakened test, no double that answers otherwise. Both revisions list the same 505 unit case names and pass 505 of 505. I ran 63 mutations of production code on a copy of the base and a copy of the head. Every one failed at least one case, and the failing cases were identical on both sides each time. No spy is made at module level, and I saw no flake: 10 runs of each of the 14 changed test files alone, and 10 runs of them together with the scripts and chat tests. In my copy of the head, `make typecheck` and `make lint` are clean. The diff of docs/knowledge/roadmap.md was read, and its moved anchor checked. My copies, scripts and logs are in /private/tmp/claude-501/s/964436684703/scratchpad/l33-review/hunt/. Nothing in the repository or the worktree was changed.

Not judged: none for the Hunt. The Rules, Intent and Design passes were not this brief.

## defects

- intent-rules/F1 application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:68; packages/aws/queue/__tests__/queue-poll.test.ts:56 [form. test-support-lives-with-its-users: "The cases of one file write a step of one call in their own text, however many of them repeat it". one-concept-one-form: a new function takes the form its neighbours have. application/CLAUDE.md:106, for the first site only: "a recorder `record<Thing>()` → `{ …, layer }`, a repository's → `{ …, mock }`".]: `recordUsages()` and `recordAsked()` are new functions whose whole body is one `Spy.effect(…)` call. They take the name `record<Thing>` but return a bare spy that the case must read with `ranWith`. Every other `record…` function at the head returns an object holding a layer, a mock, a method or the log lines, with its reads. In usage the agreeing neighbours are `recordLlmUsageSums` (testing/llm-usage-repository.test-fake.ts:13), `recordBilledOwners` (testing/user-llm-usage-meter.test-fake.ts:12) and `recordLlmPriceWrites` (use-cases/refresh-llm-price.use-case.test.ts:23). The same range writes the same job another way: packages/aws/queue/__tests__/message-queue.test.ts and packages/aws/s3/__tests__/s3.client.test.ts make the spy inline and type the layer's parameter as `(x) => Effect.Effect<void>`. Both functions are in the shaper's diff, but the Shape's text does not name them. || shown: `git grep -n -E "(function|const) record[A-Z]" HEAD -- '*.ts'` lists the recorders, and only these two return a bare spy. In my copy I wrote the spies inline and typed the parameters as the siblings do: `make typecheck` and `make lint` were clean, 19 of 19 cases passed, and the files went from 300 to 297 and from 409 to 406 lines. || proposal: Drop both functions. Each case writes `const rows = Spy.effect((_row: LlmUsage) => Effect.void)` or `const asked = Spy.effect((_call: Asked) => Effect.void)`, and the layers take `rows: (row: LlmUsage) => Effect.Effect<void>` and `asked: (call: Asked) => Effect.Effect<void>`. This removes 3 lines from the meter's test above the cited cases, so its roadmap anchor `:213-250` then moves to `:210-247`.

## notes

- intent-rules/N1 application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:506,511,516 [effect-recorder-keeps-in-a-spy, form clause (a spy or a `Ref`), on code this range leaves. Neighbours that met the same choice: ask-message.use-case.test.ts:332 and refresh-llm-price.use-case.test.ts:167, both with `DbTransaction.layerTestAround(record('transaction'))` over a spy.]: This is the one array left under `__tests__` that a double of an Effect service fills for the case to assert. The hook given to `DbTransaction.layerTestAround` pushes a snapshot of three counts into `counted`, and the case compares that array. It answers nothing from it. It is chat's file, so L32's scope, and I found no mention of it in L32's build review, whose visible check searched `.push(` only in `apps/api` and `apps/queues`. It keeps snapshots rather than call arguments, so it is a borderline miss, and L33 did not cause it. || shown: `git grep -n -E "Ref\.make|\.push\(" HEAD` over `__tests__`, each project site read. In my copy, `const counted = Spy.effect((_at: Record<string, number>) => Effect.void)`, `yield* counted({…})` and `yield* ranWith(counted)` gave clean typecheck and lint, and 21 of 21 cases passed. || proposal: Convert these three lines in this step, or add the site to `Later` with the rule's id.

- intent-rules/N2 docs/knowledge/glossary.md:645 [none: a doc line that is partly false. The range does not edit it.]: The Fake entry says a `.test-fake.ts` is "over a `Spy`". After L33 it holds for every Effect recorder in such a file but two: `recordSpawner` (scripts/__tests__/testing/spawner.test-fake.ts:23, a `Ref` it answers from) and `recordLogs` (packages/testing/log.test-fake.ts:29, an array a logger fills). L32's review (its N2) left the line alone provided L33 landed, but L33 cannot make it wholly true, since the Shape keeps `recordSpawner` on its `Ref`. The implementer reported this too. || shown: A count of `Spy.effect` per `*.test-fake.ts` in my copy: 5 files hold one and 7 hold none, spawner and log among the 7. || proposal: "over a `Spy`, one per service" → "one per service", with the last clause reading "or also keeping the calls it takes, in a `Spy` unless it answers from them".

- intent-rules/N3 docs/knowledge/roadmap.md:1139 and docs/knowledge/roadmap.md:979 [none: stale anchors into files the range edits.]: Two open items point at the wrong lines of files this range changes. Line 1139 cites `llm.client.test.ts:103,117,154`, where `createMessage` is passed by name at 100, 123 and 138, and `timedOut` at 132 and 153. Line 979 cites `queues.test.ts:60,65`, where the two test services' keys sit near lines 36 and 41. By the implementer's report both were already wrong before the range, and it lists both as Later. || shown: Both anchors opened at the head in my copy. Their state at the base is the implementer's claim. || proposal: Correct both in this step's roadmap edit, which already re-anchors the meter's test three lines below the first.

- intent-rules/N4 apps/web/__tests__/shared/api.client.test.ts:16; apps/web/__tests__/vite.config.test.ts:15 [effect-recorder-keeps-in-a-spy, its Subject: "a double in a test of Effect services"]: Two more arrays keep requests for a case to assert. One is filled by an async `fetch` handed to `buildFetch`, the other by a real `Bun.serve` handler. Neither callback returns an effect, so `Spy.effect` does not fit, and I agree they stay. The rule does not say so, and the first stands in for `FetchHttpClient.Fetch`, which the case provides as an Effect service, so a later review could raise it again. || shown: Both files read at the head. || proposal: On the owner's word, one phrase in the rule's Applicability: a double whose operation returns no effect (a `fetch`, a server's handler) is outside it. Nothing in this step.

## unverified

- intent-rules: The 13 breaks of production code named in the two commit messages, and their failing cases, were not run again.

- intent-rules: `make check`, the e2e run (144 cases) and the docs' link check were not run, as the limits say. Markdown lint ended in an error in my copy, so `roadmap.md` is not linted by me.

- intent-rules: Old and new doubles were not compared over the same breaks. That they keep the same calls comes from reading the diff and from the green unit run.

- hunt: The e2e tests and `make check` were not run, as the brief's limits say. No file under `__e2e__` is in the range.

- hunt: The mutation runs covered the unit project only: application/generic, application/supporting, apps, packages, kernel and scripts for the first 55 mutations, and application/core for the other 8.

- hunt: The mutations of the final 8 were not run against apps/api and apps/queues, whose chat handlers do not use the two shared recorders.

## checkedRight

- intent-rules/C1 packages/aws/queue/__tests__/queue-poll.test.ts:83; packages/aws/queue/__tests__/queues.test.ts:65; kernel/llm/__tests__/llm-call.test.ts:46; scripts/__tests__/testing/spawner.test-fake.ts:23; apps/rest-api/__tests__/testing/rest-api.test-layer.ts:35; six lines in application/core/chat/__tests__ [effect-recorder-keeps-in-a-spy (strict: read by its runs; form: a spy or a `Ref`)]: The 11 `Ref.make` lines left under `__tests__` each hold what a double answers from: batches still to hand out, the build number in a label, a length or history that picks the next reply, the cookies, and in chat the requests sent before, whether the rival finished, three counts that pick the next read, and the Run found. They are the ones the Shape names. No project `.ts` file uses `Spy.calls` or `Spy.args`. Every spy the range adds is made inside a case or a function the case calls, none at module level. || shown: `git grep -n -E "Ref\.make|\.push\(|Spy\.(calls|args)" HEAD`, each project site opened, the five in reply-to-message.use-case.test.ts included, which the implementer had not re-read. || proposal: none

- intent-rules/C2 application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:93; application/supporting/usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:44 [effect-module-for-the-shape (form): `Effect.forEach` with `{ discard: true }` where its results are not read]: Both `Effect.forEach` calls the range adds drop their results and take `discard: true`. The older one at refresh-llm-price.use-case.test.ts:37 returns its results, so it rightly takes none. || shown: `git grep -n "forEach(" HEAD` over the tests, the three sites read. || proposal: none

- intent-rules/C3 kernel/llm/__tests__/llm.client.test.ts:78; packages/aws/queue/__tests__/queue-poll.test.ts:243; packages/aws/queue/__tests__/testing/queue.test-fake.ts:21 [callback-is-a-lambda]: Handing a spy over by its name is right here. `withRequestUsageRecorder` provides the recorder as a value, as chat-assistant.llm.test.ts:347 and :385 already do. `layerMessageQueueTest` installs it as the `send` method. `buildConsume` calls its `handle` with the body alone, so no extra argument reaches the spy. || shown: `buildConsume`, `layerMessageQueueTest` and the uses of `withRequestUsageRecorder` read at the head. || proposal: none

- intent-rules/C4 docs/knowledge/roadmap.md:1142 and docs/knowledge/roadmap.md:1158 [claim-only-what-was-seen; the Shape's L33 doc lines]: The new anchor `:213-250` covers the same two spots as `:209-254` did at the base: the call's `purpose` argument and the assertion on `logs[0]?.error`. The Shape's `:212-249` is off by the line `discard: true` adds. The item on one job done two ways drops "how a mock's calls are recorded", as the Shape asks. Its counts, 71 places and about 42 in tests, are the old research's and still include the recorders. `docs/knowledge/testing.md` rows (3) and (4), `application/CLAUDE.md:106-110` and `scripts/CLAUDE.md` stay true, but for F1's first site against `application/CLAUDE.md:106`. || shown: The base and head lines of the meter's test printed one after the other; the doc lines opened. || proposal: none

- intent-rules/C5 commits 8db5b924fe and 0de7140999 [commit-format, subject-line, round-id-opens-the-subject, decision-paragraph, refs-paragraph, one-change-per-commit, claim-only-what-was-seen]: The subjects are 39 and 50 characters past the prefix and round id, imperative and capitalised. No body line passes 72. Both have `Decision:` paragraphs, a `Seen:` paragraph, a reading order, and `Refs:` before the trailer. The first names rail 5 and the owner's word it rests on. The counts they state for `Ref.make` hold: 20 to none, 25 to 4, and 11 in all. || shown: `git log --format=%B` measured by awk; `git grep -c "Ref.make"` at 8d0cada51e and `git grep -n` at the head, with the `__e2e__` line left out as the message's pattern does. || proposal: none

- intent-rules/C6 the 18 changed `.ts` files [red-test-questions-the-code-first, removed-case-leaves-its-claim-proven, assertion-sees-what-it-claims, secret-is-redacted]: No case is removed or renamed and no expected value changes. Kept values of several parts reach the spy as named fields (`{ options, where }`, `{ answer, owner }`, `{ body, url }`, `{ credential }`, `{ user }`), never as a tuple. The secret in the identity handler's case stays `Redacted` until the assertion unwraps it. || shown: The whole diff read; unit project 505 passed in 89 files. || proposal: none

- hunt/H1 packages/aws/queue/__tests__/queue-poll.test.ts:133 [(1) no case dropped, no assertion loosened]: Over the 14 changed test files, every case keeps its name and every changed assertion keeps its expected value and exactness. Orders are still compared with deepStrictEqual on the whole list. The "nothing was called" checks (`[]` in the meter, the price refresh and identity) and the counts of receives (10 and 11, 5 and 6) are kept. || shown: `bun --bun vitest run --project unit --reporter=json` in both copies: 505 passed each; `diff` of the sorted "file :: case" lists is empty. `git diff -U12 8d0cada51e..HEAD -- '*.ts'` read whole: in the assertions only the reader changes, `Ref.get(x)` to `ranWith(spy)`. || proposal: none

- hunt/H2 packages/testing/spy.test-util.ts:8 [(2) each double answers and keeps as before]: Spy.effect records a run when its effect starts, not when the method is called. Every old Ref.update was also the first step of the double's effect, so the moment of keeping is the same. This holds for the queue poller's receive (kept before it takes a batch or waits for good), its delete (kept before the refusal), the handler that dies after its message is kept, and s3's put that dies after its header. Spy.runs also lists pending, failed and interrupted runs. That changes nothing here, because every spy in the range is `Effect.void` or `Effect.succeed`, with any wait, failure or clock step chained outside it. An insert of an empty list still keeps nothing, and a list is still kept row by row, in order. || shown: Read at the head: repos/effect/packages/effect/src/testing/Spy.ts (`recordRuns`: `history.add(run)` inside `Effect.suspend`), and Layer.ts `mockImpl`, which hands back the given method itself, so a spy passed as a method stays the spy. || proposal: none

- hunt/H3 application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:173 [(3) mutation: usage, identity, user, apps/api]: 24 mutations, each caught by the same cases on the base and the head. Usage (14): insert, or price insert or update, built and never run; insert run twice; price read before the period; period read twice; the user, the limit, the range's end or the term dropped or changed; sum read twice; insert handed the updates or a reversed list; page read inside the transaction. Identity (3): registered twice, wrong hash stored, read by the wrong secret. User (4): wrong where, read twice, credential insert lost, credential written before the user. apps/api (3): authenticate twice, getCurrent twice, wrong user. || shown: `python3 mut.py` (log mut.log, failing case names in mut.json): 24 of 24 SAME, 1 to 6 failed cases each, over 312 cases run per side. || proposal: none

- hunt/H4 packages/aws/queue/__tests__/queue-poll.test.ts:86 [(3) mutation: packages/aws, kernel/llm, scripts]: 31 mutations, each caught by the same cases on the base and the head. queue-poll.ts (12): final hide lost or for the short time, no rehide, rehide before its delay, delete lost, delete before hide, delete of every message, permit kept by an empty receive, 11 batches at once, retry at 6 s, receive visibility dropped, batch handled twice. message-queue.ts (3): handler run twice, body sent twice, send built and never run. queues.ts (3): QueueUrl dropped, polled at another URL, the build's scope winning. s3 (5): disposition dropped, later batches lost, batches deleted twice or in reverse, Quiet dropped. kernel/llm (4): an extra record on an answer, unanswered record lost, wrong bytes, request sent twice. scripts (4): removal lost, run twice, of another path, before the destroy. || shown: The same run of mut.py: 31 of 31 SAME, 1 to 7 failed cases each. || proposal: none

- hunt/H5 packages/aws/queue/__tests__/testing/queue.test-fake.ts:19 [(3) mutation: the shared recorders that chat's tests read]: `recordMessages` and `recordBilledOwners` changed in this range but are asserted only by chat's tests, which the range does not edit. 8 mutations of chat's use cases and its summariser are caught by the same cases on both sides: the ask's message send never run or sent twice, the chat initialization skipped or sent first, the retry's send never run, the title billed as a reply, the reply billed twice, the summary billed to nobody. || shown: `python3 mut2.py` (failing case names in mut2.json): 8 of 8 SAME, 1 to 8 failed cases each, over the 189 cases of application/core. || proposal: none

- hunt/H6 application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:68 [(4) no spy shared by two cases, no flake]: Every `Spy.effect` in the changed files is made inside a case's own function or inside a recorder function that each case calls for itself. `recordUsages` and `recordAsked` are module-level functions, not module-level spies. For `it.effect.each`, the spy is made per row. || shown: `git grep -n "Spy\."` and the recorders' names over the head, each site in the range read. 10 runs of each of the 14 files alone: no failure. 10 runs of the 14 files with the scripts and chat tests: 298 of 298 passed each time. || proposal: none

- hunt/H7 docs/knowledge/roadmap.md:1142 [the moved anchor]: The new anchor 213-250 names the same lines of the meter's test as 209-254 did at the base. || shown: `git show` of both revisions with `sed`: base line 207 is head line 211, and base line 252 is head line 248. || proposal: none

## The build's report

Both commits are built on `test/chat-domain-unions-L33` in `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple`. The tree is clean and nothing is pushed.

## Commits
**`8db5b924fe`** `:white_check_mark: test(chat-domain-unions): L33.2 Spy on the calls the other modules take`: 12 files, +115 −150
- `application/generic/identity/__tests__/services/identity-authenticator.test.ts`: 26 lines changed
- `application/generic/user/__tests__/services/user-reader.test.ts`: 18
- `application/generic/user/__tests__/use-cases/register-user.use-case.test.ts`: 25
- `application/supporting/usage/__tests__/`:
  - `services/llm-usage-period-calculator.test.ts`: 18
  - `services/user-llm-usage-calculator.test.ts`: 11
  - `services/user-llm-usage-meter.test.ts`: 60
  - `testing/llm-usage-repository.test-fake.ts`: 15
  - `testing/user-llm-usage-meter.test-fake.ts`: 18
  - `use-cases/refresh-llm-price.use-case.test.ts`: 29
- `apps/api/__tests__/identity/identity.handler.test.ts`: 24
- `apps/api/__tests__/usage/usage.handler.test.ts`: 19
- `docs/knowledge/roadmap.md`: 2

**`0de7140999`** `:white_check_mark: test(chat-domain-unions): L33.3 Spy on the calls packages, kernel and scripts take`: 8 files, +97 −108
- `packages/aws/queue/__tests__/`:
  - `message-queue.test.ts`: 38
  - `queue-poll.test.ts`: 79
  - `queues.test.ts`: 15
  - `testing/queue.test-fake.ts`: 12
- `packages/aws/s3/__tests__/s3.client.test.ts`: 22
- `kernel/llm/__tests__/llm.client.test.ts`: 20
- `scripts/__tests__/testing/cli.test-layer.ts`: 14
- `docs/knowledge/roadmap.md`: 5

`git diff --shortstat 8d0cada51e..HEAD -- '*.ts'`: 18 files changed, 209 insertions(+), 254 deletions(-). The only file outside `__tests__` is `docs/knowledge/roadmap.md`. `git status --short` is empty.

## Hunks
Every hunk applied cleanly with `git apply --3way`. I left the roadmap hunks out of the second patch and made that edit by hand.

## Changed against the shaper's diff
- **`discard: true`** added to the two `Effect.forEach` calls whose results are dropped: the usage insert in `user-llm-usage-meter.test.ts` and the price insert in `refresh-llm-price.use-case.test.ts`.
- **Comment in the meter's test:** "appends each usage to `rows`" now reads "keeps each usage in `rows`", since `rows` is a spy.
- **Two `layerApiTest({ … })` arguments** in `apps/api` are collapsed to one line (layout only).
- **L34's case in `queue-poll.test.ts`** is kept. Its `asked` and `handled` only kept calls, so both are now spies, and `buildConsume(handled)` takes the spy itself.
- **Roadmap, the meter's test:** the anchor is `:213-250`, not the shaper's `212-249`, because `discard: true` adds a line.
- **Subjects:** both are the shortened form. The first proposal was 53 characters past the round id. These are 39 and 50.

`Assumed:` lines: none. The Shape and the rule settled every choice.

## Verification
- **`make check`:** exit 0 for each commit, run twice each, the second time chained to the commit. Counts were the same every time: 505 unit tests in 89 files, 144 e2e tests in 22 files.
- **Library names:** `Spy.effect` and `Spy.runs` read in `repos/effect/packages/effect/src/testing/Spy.ts`. No project `.ts` file uses `Spy.calls` or `Spy.args`.
- **Breaks of production code:** 13, each run against its unit tests and undone. All 13 failed the cases they should:
  - L33.2 (6):
    - credential insert built and never run: 1 failed
    - usage insert built and never run: 6
    - price insert built and never run: 2
    - price update built and never run: 2
    - changed secret hash: 2
    - changed read limit: 2
  - L33.3 (7):
    - env file removal built and never run: 1
    - s3 delete: 2
    - s3 disposition: 1
    - poll's delete URL: 1
    - poll's records dropped: 9 (L34's case among them)
    - poll's receive URL: 2
    - recorded `max_tokens`: 2

## Visible check
`git grep -n "Ref.make" -- ':(glob)**/__tests__/**'` lists 11 lines, and none only keeps calls.

| Line | State the double answers from |
|---|---|
| `application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts:26` `requests` | count of requests sent before |
| `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:152` `finished` | whether the rival finished |
| same, `:454` `chatReads` | count that picks the next chat |
| same, `:626` `chatsRead` | count that picks the next chat |
| same, `:627` `messageWheres` | count that picks the next page |
| same, `:760` `found` | the Run found |
| `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:35` `jar` | the cookies |
| `kernel/llm/__tests__/llm-call.test.ts:46` `sentAt` | its length picks the next reply |
| `packages/aws/queue/__tests__/queue-poll.test.ts:83` `left` | batches still to hand out |
| `packages/aws/queue/__tests__/queues.test.ts:65` `builds` | the build number in the reply's label |
| `scripts/__tests__/testing/spawner.test-fake.ts:23` `calls` | history that picks the script's next answer |

For the five `reply-to-message` lines I took the meaning from the Shape and L32's review, and did not read those cases again.

## Glossary, not edited
The Fake entry's "over a `Spy`" is false for two recorders:
- `scripts/__tests__/testing/spawner.test-fake.ts:23`, on a `Ref`.
- `packages/testing/log.test-fake.ts`, on an array filled by a synchronous `Logger`. `effect-double-is-a-layer` says such a logger is no double.

The other `*.test-fake.ts` recorders keep their calls in a spy. The rest are stubs, a script or fixtures that keep no calls.

## Unverified
- I did not compare old and new doubles over the same breaks. I ran the breaks only on the new ones.
- `make review-rules` listed the rules for these files. I checked the code against the tests rules on doubles and Effect tests, and did not go through every other listed rule.

## Later
- `docs/knowledge/roadmap.md:1139` cites `llm.client.test.ts:103,117,154`. These were already off by a few lines before this step (`createMessage` stood at 100 and 123, `timedOut` at 153), and L33.3 shifts that file again.
- `docs/knowledge/roadmap.md:979` cites `queues.test.ts:60,65` for the test services' keys. They stood at 35 and 40 before this step, and are now one line lower.
- `apps/web/__tests__/vite.config.test.ts:21` and `apps/web/__tests__/shared/api.client.test.ts:18` still keep requests in an array. One is filled by a real Bun server, the other by a promise `fetch`. Neither is a double of an Effect service, so I left both.