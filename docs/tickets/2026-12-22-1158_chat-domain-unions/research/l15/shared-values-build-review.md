# L15, the build review of `L15.4` to `L15.14`

Three reviewers (Intent and Rules on `opus medium`, Hunt on `opus high`) and a second reader
(`opus high`) over `d7600613e3..8680e9a285`, 746,595 tokens, 102 tool calls, 7 minutes. Not rerun by
the main session. 10 findings from 3 of 3 reviewers; second reader: 10 confirmed (0 for the owner, 0 big), 0 refuted, 0 unsettled; of a kind never deferred: 0.

## Confirmed

- I1 [intent] message application/supporting/usage/domain/llm-usage/llm-usage.model.ts:21 — The message of 334d97d098 (L15.4) says usage's held fields sit among the fields of LlmPrice, which L16 reorders. Of the twelve, eleven sit in LlmUsage and only one in LlmPrice (llm-price.model.ts:25). This is apart from the known wrong count. — shown — second reader: confirmed, small: Only one of the twelve held fields, `LlmPrice.model`, sits among the fields L16 reorders. The other eleven are `LlmUsage`'s, whose fields L16 does not move; they wait only to land in the same commit. This is separate from the known wrong count. Smallest fix: one sentence in the PR beside the corrected count, with no rewrite of the commit. — fix: State it in the PR beside the corrected count: one held field sits in LlmPrice; the other eleven, in LlmUsage, wait only to land in the same commit.

- I2 [intent] message apps/e2e/api/chat.e2e.ts:21 — The doc of caseTimeout and the subject of 7c6772a84c (L15.13, 'Give each waiting e2e case one time') claim every case that waits for the worker. The journey's second case (:80) polls the worker at :95-96 and takes none, and the message does not name it. No wrong run follows, as it polls once for 15 s under 30 s; the code follows the Shape. — shown — second reader: confirmed, small: I2, R1 and H1 are one defect. Six cases wait for the worker and five take `caseTimeout`; the sixth (:80) polls once for 15 s under vitest's 30 s, so no run goes wrong and the code is as the Shape's item 7 draws it. Smallest fix: narrow the doc to what the five share, a case that polls twice or polls over a stand of its own, and state the sixth case in the PR. Passing `caseTimeout` at :80 is not needed. — fix: Say in the PR that the case that polls once keeps vitest's limit. Passing caseTimeout there too goes past the Shape and is the owner's call.

- I3 [intent] message commit-format (form) application/core/chat/__tests__/testing/chat-limiter.test-fake.ts:12 — One body line of f6a4e61976 (L15.11), the one that opens 'Decision: the shared doubles take the test layers' names', is 73 characters, past the 72 the project names. — shown — second reader: confirmed, small: One body line of L15.11 is one character too long. It costs nothing but form. Smallest fix: none on the commit; wrap the line at 72 where the paragraph is carried into the squash's description. — fix: No rewrite of the commit; wrap the line in the squash's description.

- I4 [intent] doc docs/knowledge/architecture.md:348 — The map's row of kernel/config/app-env.ts lists appEnvFileName but not the appEnvFilePath now exported beside it, and the row of config-stage.ts (:349) leaves out defaultAppMode, while the range added insertOnly to the like list at :335. Neither row is false and the Shape does not name them: a gap, not a deviation. — shown — second reader: confirmed, small: I4 and R5 are one defect at :348: the row lost its completeness when `appEnvFilePath` was exported, though no sentence of it is false. The row at :349 needs nothing, since it describes `AlchemyStage` and names neither `AppMode` nor `StageKind`. Smallest fix: add `appEnvFilePath`, the file's path from the tree's root, at the end of the row at :348, for example in the commit that folds `ScriptsAppEnv`, which makes that constant the one name of the path. — fix: Add appEnvFilePath to the row at :348 and defaultAppMode to the row at :349, or leave both on the owner's word.

- R1 [rules] doc comment-says-why; claim-only-what-was-seen (form for the doc; strict for the message) apps/e2e/api/chat.e2e.ts:20 — The doc of caseTimeout says it is what a case that waits for the worker may take, and L15.13's message says three cases had a number, two that wait the same way gave none, and all five read it. A sixth case (line 80, polling at 92-97) also waits for the worker and takes no caseTimeout, so it runs under vitest's 30 s. The false part is the text; one 15 s poll may well fit in 30 s. — shown — second reader: confirmed, small: One defect with I2 and H1: the text is too wide, while the code follows the Shape and is not flaky. Smallest fix: have the doc say a case that polls twice, or polls over a stand of its own, and name the sixth waiting case, which keeps vitest's 30 s, in the PR's description. — fix: Say in the doc which cases take it (one that polls twice, or builds its own stand), or give the case at line 80 caseTimeout; state the sixth case in the PR's description.

- R2 [rules] message claim-only-what-was-seen (strict) application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:27 — L15.12's message (7954310d8f) says three rows in two repositories' e2e tests dated their users by DateTime.makeUnsafe(0). They are three places, not three rows: the chat's constant dates every user seedUsers inserts in nine calls, and usage's two places insert three users. — shown — second reader: confirmed, small: The message should say three places, not three rows; the rows are many more. That the stored rows stay the same is true. Smallest fix: write "three places" in the PR's description, beside the two wrong facts already known. — fix: Correct it to three places in the PR's description, beside the two wrong facts already known.

- R3 [rules] rule test-support-lives-with-its-users (form) application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:97 — The canned one-chat read is still written by hand, { getOne: () => Effect.succeed(chat) }, here and at application/core/chat/__tests__/controllers/user-chat-controller.test.ts:151, though it is now the shared stubChatRead. Agreeing neighbours: ask-message.use-case.test.ts:125 and retry-message.use-case.test.ts:91. — shown — second reader: confirmed, small: The one-chat read stub is still written by hand in two files the range did not touch, though it now has a shared name; `test-support-lives-with-its-users` is form, and two neighbours are on its side. The Shape's item 4 lists only the ask's and the retry's tests, so this is a place the Shape missed, not a deviation of the build. Smallest fix: `recordChatWrites(stubChatRead(chat))` and `recordChatWrites(stubChatRead(read))`, each with its import; no assertion changes. — fix: Write recordChatWrites(stubChatRead(chat)) and recordChatWrites(stubChatRead(read)), each with its import.

- R4 [rules] rule effect-module-for-the-shape (form) packages/schema/__tests__/schema-field.test.ts:89 — The new case writes Struct.keys(fields).includes('orderId') where Effect's Array module names the check. The only other .includes( in the project's TypeScript is the case it was copied from (line 64), one neighbour and not the two that would outvote the clause. — shown — second reader: confirmed, small: The new line writes by hand what `Arr.contains` names, and only one neighbour, the line it was copied from, does the same, so the clause is not outvoted. The Shape's Assumed line settles that the case has the form of `Never`'s, not this spelling. Smallest fix: `Arr.contains(Struct.keys(fields), 'orderId')` with `Array as Arr` imported, and the same at :64 so the two cases still read alike. — fix: Arr.contains(Struct.keys(fields), 'orderId'), with Array as Arr imported; line 64 too if wanted.

- R5 [rules] doc one-change-per-commit (strict) docs/knowledge/architecture.md:348 — Minor. The row lists what kernel/config/app-env.ts exports and ends with appEnvFileName. L15.7 exports appEnvFilePath beside it and leaves the row as it was, while L15.4 added its new name to the row at line 335. — shown — second reader: confirmed, small: One defect with I4's first half: a small gap in the map, with no false sentence, so the rule cited as strict costs a reader one missing name and nothing more. Smallest fix: add `appEnvFilePath` to the row at :348, for example in the commit that folds `ScriptsAppEnv`. — fix: Add appEnvFilePath to the row, for example in the commit that folds ScriptsAppEnv.

- H1 [hunt] doc apps/e2e/api/chat.e2e.ts:20 — The doc of `caseTimeout` says it is what a case that waits for the worker may take, and commit 7c6772a84c (L15.13) says it gives each waiting case one time, all five. A sixth case, 'a reload after the reply lists the chat's two messages…' (:80), also asks and polls the Run under pollTimeout (:96) but takes no caseTimeout, so it stays under vitest's 30 s. It polls once for 15 s, so the 30 s still covers the poll: the sentence is false, the case is not flaky. — shown — second reader: confirmed, small: One defect with I2 and R1: the doc's sentence and the commit's count are false for the sixth waiting case, and the case itself is not flaky, as one 15 s poll ends well under 30 s. Smallest fix: the doc names a case that polls twice, or polls over a stand of its own (the case at :174 has its own stand but polls nothing), and the PR corrects the count. — fix: Pass `caseTimeout` to the reload case too, or have the doc name what the five share (it polls twice, or it builds a stand of its own); correct the count in the PR description.

## Unverified

- intent not judged: none. Limits within that: the e2e files (apps/e2e/api/chat.e2e.ts, chat.repository.e2e.ts, llm-usage.repository.e2e.ts, e2e.test-setup.ts) were read, not run, as the brief forbids; the seven known lines of request.md are settled.
- rules not judged: none of the 36 files; workflow/pull-requests.md, workflow/agents.md and the replay question of workflow/toolkit.md have nothing in the range to judge; e2e files were read, not run, by the limits.

## The reports

### intent

````text
# Intent pass, L15 build, d7600613e3..8680e9a285

**Verdict.** The build is the Shape. I found no behaviour change, no place of an item left out and no place unified that should stay a literal. There are four small findings: three on commit messages (I1, I2, I3), one of which also touches a code comment, and one on a doc (I4).

## How the build was held to the Shape
- **Diff against the drawn commits:** I compared each of the eleven commits with its drawn diff `research/l15/commits-v2/commit-L15.2.diff` to `commit-L15.12.diff`, by `diff` with index and hunk-header lines dropped. All eleven came out with no differing line outside `docs/tickets/`. So no hunk is unplaced, except the seven known lines of `request.md` in L15.11.
- **Figures:** `git diff --shortstat` outside the ticket gives 36 files, +370 -374. Each commit's own size equals the Shape's table; L15.11 is +111 with the seven known lines, +104 without.
- **Unit cases:** 598 passed, run in my own copy of 8680e9a285.
- **Generated files:** `apps/rest-api/openapi.json` and `apps/web` have no diff over the range.

## The eleven items
Each line of the Visible check was run at 8680e9a285.

| # | item | result |
|---|---|---|
| 1 | insertOnly | The call stands in `schema-field.ts:20` and in usage's twelve held fields (`llm-price.model.ts:25`; `llm-usage.model.ts:21-24, 28, 33, 43-47`). The chat's six and the codec test's two read the static. |
| 2 | AskLimitError, askLimitErrors | One type (`run-limit.model.ts:25`) and one list (`chat.http.ts:28`). The limiter, both use cases and the controller read the type, both endpoints spread the list, and the order of the errors is kept. |
| 3 | maxReceiveCount | One (`chat.queues.ts:8`), value 3. The fixture in `packages/aws/queue` stays, as settled. |
| 4 | limiters' doubles | Each of the seven names is declared once. `git grep` finds none of the old names outside `docs/tickets/`. |
| 5 | appEnvFilePath | One (`app-env.ts:10`). The five copies that cannot import it are each compared by a test row. The pinning literals stay. |
| 6 | epoch | The only `DateTime.makeUnsafe(0)` is in `clock.test-fixture.ts:4`. |
| 7 | caseTimeout | One `60_000` (`chat.e2e.ts:24`), read by five cases. See I2. |
| 8 | postgresVersion | One (`aurora-database.template.ts:23`). |
| 9 | defaultAppMode | One (`config-stage.ts:18`). `start-app --help` still prints `Default: dev`. |
| 10 | DEFAULT_LOCAL_ENDPOINT | No `DEFAULT_FLOCI_PORT` is left in `runtime`. |
| 11 | isDestructive | The two conditions stand once (`remove-worktree.command.test.ts:36-37`), read at eleven places. |

- **Names, homes, exports and docs:** as the Shape's Rows give them.
- **Cases:** the new `insertOnly` case, the two `apps/web` rows and the renamed MCP case are present under their titles. The two `dev` rows read the path from its source.
- **Sentences made false:** `architecture.md:335`, `roadmap.md:993` and the three docs are edited. `roadmap.md:905` stays, as held.
- **Rule edit:** both hunks of `models.md` are Decision 1's text exactly.
- **Not built, as settled:** the three questions (no line in `application/CLAUDE.md`, both advice texts unchanged, `ScriptsAppEnv` kept) and the held commit on usage's fields.
- **Deleted statements:** the half sentence of `replyDelivery` now lives in the doc of `maxReceiveCount`. The doc of the setup's `awsEndpoint` now lives in the doc of `setup`. "Postgres 18" in the template's prose now lives in the constant. None is lost.
- **Test expectations:** no test takes an expected value from the code's own constant, except the comparisons of a copy with its source that item 5 asks for.

## The messages
All eleven have a subject with its id within 50 characters, a what and why, `Seen`, a reading order and `Refs:`. Each `Assumed:` line of the Shape has its `Decision:` paragraph in its commit.

Facts I reran, each as the message says:
- **L15.4:** `['update']` alone gives 1 failed, 24 passed; `['jsonUpdate']` alone gives 6 failed, 19 passed, five of them in `makeUpdate`.
- **L15.7:** the file renamed gives 9 failed of 598, the nine the message describes.
- **L15.8:** the help text.
- **L15.14:** 6 failed without `make`, 3 failed without `remove`, of 25.

Not rerun: the type-check probes of L15.5 and the deploy's `noop` lines of L15.9.

## Findings
- I1 `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:21` — message of 334d97d098 (L15.4): "usage's eleven fields ... wait for step L16's merge, which reorders the fields of `LlmPrice` they sit among" — of the twelve held fields eleven sit in `LlmUsage` and one in `LlmPrice` (`llm-price.model.ts:25`), so a reader is told L16 touches all of them where it bars one. This is apart from the known wrong count. — shown: `git grep -n "FieldExcept(\['update'" 8680e9a285` — state it in the PR beside the count: one field sits in `LlmPrice`, the other eleven wait only to land in the same commit.
- I2 `apps/e2e/api/chat.e2e.ts:21` — the constant's doc ("What a case that waits for the worker may take") and the subject of 7c6772a84c ("Give each waiting e2e case one time") claim every waiting case — the journey's second case (`:80`, "a reload after the reply lists ...") polls the worker at `:95-96` and takes no `caseTimeout`, so it stays under vitest's 30 s (`vitest.config.ts:26`). The message does not name it. No wrong run follows: it polls once, 15 s. The Shape draws only the two that poll twice, so the code follows it. — shown: `grep` of `pollTimeout|caseTimeout` — smallest fix: one sentence in the PR that the case that polls once keeps vitest's limit. Or pass `caseTimeout` there too, which goes past the Shape and is the owner's call.
- I3 `application/core/chat/__tests__/testing/chat-limiter.test-fake.ts:12` — `commit-format` (form: "wrapped at the width they name", 72) — one body line of f6a4e61976, "Decision: the shared doubles take the test layers' names, `<Subject>Test`", is 73 characters. — shown: `awk 'length>72'` over the message — no rewrite needed; wrap it in the squash's description.
- I4 `docs/knowledge/architecture.md:348` — the row of `kernel/config/app-env.ts` closes its list of names with `appEnvFileName` and leaves out the `appEnvFilePath` exported beside it. The row of `config-stage.ts` (`:349`) likewise leaves out `defaultAppMode`. The range did add `insertOnly` to the like list at `:335`. Neither row became false, and the Shape's list of sentences does not name them, so this is a gap in the map, not a deviation. — shown: `git grep` — add the two names, or leave it on the owner's word.

Not judged: none. Limits within that: the e2e files (`apps/e2e/api/chat.e2e.ts`, `chat.repository.e2e.ts`, `llm-usage.repository.e2e.ts`, `e2e.test-setup.ts`) were read, not run, as the brief forbids; the seven known lines of `request.md` are settled.
````

### rules

````text
# Rules pass (R): L15, d7600613e3..8680e9a285

Five findings. Two are false or incomplete statements of fact (strict: R1's message part, R2). One is a doc row left out (R5, minor). Two are form (R3, R4). No value, route, import direction or published surface breaks a rule.

I read the whole range and each changed file's part that the diff touches, the 47 rule files `make review-rules` lists, and the `CLAUDE.md` of the root, `application`, `application/core/chat`, `apps`, `kernel`, `packages`, `runtime` and `scripts`. Probes ran in my own copy of 8680e9a285, since removed.

The tree's HEAD is now `b1ff914ca1` (L15.15), after the range. It records the owner's part 460: the static is named in `application/CLAUDE.md`, the three texts on the env file stay, and `ScriptsAppEnv` goes. I judged none of that as missing.

## Findings

- R1 `apps/e2e/api/chat.e2e.ts:20` — `comment-says-why` (form: a comment that is wrong goes), and in the message of L15.13 `claim-only-what-was-seen` (strict). The doc says `caseTimeout` is "what a case that waits for the worker may take", and the message says three cases had a number, "two that wait for the worker the same way gave none" and "all five read `caseTimeout`".
  - A sixth case waits for the worker too and takes no limit: "a reload after the reply lists the chat's two messages…" (`:80`, its poll at `:92-97`, closed at `:109`). It runs under vitest's 30 s (`vitest.config.ts:26`).
  - It polls once, 15 s, so 30 s may well be enough. The false part is the text, not necessarily the limit.
  - Shown: `grep -n "it\.\(effect\|live\)\|caseTimeout\|pollTimeout" apps/e2e/api/chat.e2e.ts` gives `Effect.timeout(pollTimeout)` at 96 and no `caseTimeout` between 80 and 111.
  - Fix: either say in the doc which cases take it (one that polls twice, or that builds its own stand), or give the sixth case `caseTimeout`. State the sixth case in the PR's description.
- R2 commit `7954310d8f` (L15.12), at `application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:27` — `claim-only-what-was-seen` (strict). The message says "Three rows in two repositories' e2e tests … dated their users by `DateTime.makeUnsafe(0)`". They are three places, not three rows.
  - The chat's constant dates every user `seedUsers` inserts (`:38`), in nine calls, three of them with two users.
  - Usage's `seedUsers` inserts two users (`llm-usage.repository.e2e.ts:95`), and `:147` inserts one.
  - Shown: `grep -n "seedUsers\|userCreatedAt"` on the file.
  - Fix: correct it in the PR's description, with the two known wrong facts.
- R3 `application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:97` and `application/core/chat/__tests__/controllers/user-chat-controller.test.ts:151` — `test-support-lives-with-its-users` (form: a double a second file needs stands once in the shared support). Both still write the canned one-chat read by hand, `{ getOne: () => Effect.succeed(chat) }`, which is now `stubChatRead`.
  - This is code the range leaves. The agreeing neighbours are `ask-message.use-case.test.ts:125` and `retry-message.use-case.test.ts:91`. `title-chat.use-case.test.ts:98` already takes the message's stub that way.
  - Shown: with `recordChatWrites(stubChatRead(chat))` and `recordChatWrites(stubChatRead(read))` in my copy, `tsc -b` printed no error and the two suites with `packages/schema` gave 42 passed.
  - Fix: those two replacements, each with its import.
- R4 `packages/schema/__tests__/schema-field.test.ts:89` — `effect-module-for-the-shape` (form: a value's Effect module in place of the language's function). The new case writes `Struct.keys(fields).includes('orderId')`.
  - The only other `.includes(` in the project's TypeScript is the case it was copied from (`:64`). That is one neighbour, not the two that would outvote the clause.
  - Shown: `git grep -nE "\.includes\(" -- '*.ts' ':!repos'` finds those two lines alone. The replacement type-checks and passes.
  - Fix: `Arr.contains(Struct.keys(fields), 'orderId')`, in `:64` too if wanted.
- R5 `docs/knowledge/architecture.md:348` — `one-change-per-commit` (strict: a unit's docs land with it). Minor. The row lists what `kernel/config/app-env.ts` exports and ends with `appEnvFileName`. L15.7 exports `appEnvFilePath` beside it and leaves the row as it was, while L15.4 did add its new name to the row at `:335`.
  - Shown: `git grep -n "appEnvFileName\|appEnvFilePath" -- docs/knowledge` gives that one row, without the path.
  - Fix: add `appEnvFilePath` to the row. The commit that folds `ScriptsAppEnv` touches the same name.

## The points asked to be read hardest

**`one-source-per-fact`, item by item**
- 1: `FieldExcept(['update', …])` stands in `schema-field.ts:20`, the rule, and usage's two files (12, held on purpose).
- 2: the type once, the list once. `satisfies` over the exported type is the type check the rule accepts in place of a test.
- 3: one definition in `application`. The queue package's fixture is a fact of its own.
- 4: R3 above.
- 5: no code copy left that could import the name. `runtime/common/app-env.ts:113` derives from `appEnvFileName`. The test compares each of the five copies with the source, which is what the rule asks: `appEnvFileName` renamed in my copy gave 9 failed of 598, the five copies among them.
- 6: no `DateTime.makeUnsafe(0)` outside `clock.test-fixture.ts`.
- 7: R1 above.
- 8: `ci.yml:69` is settled under For Later.
- 9 to 11: none left.

**Exports and imports**
- `AskLimitError` leaves by the chat's model entry, taken by `apps/rest-api`, a reader of that kind. `domain/` imports only usage's and user's model entries, core to supporting and generic.
- `appEnvFilePath` and `defaultAppMode` leave by `/config`, whose entry may re-export its files whole. Their readers, `scripts` and `runtime`, may import it.
- `DEFAULT_LOCAL_ENDPOINT` is imported in `runtime/`, where the root `CLAUDE.md` allows Alchemy. It is re-exported at `repos/alchemy/packages/aws/src/AuthProvider.ts:61` and at the same line of the installed `2.0.0-beta.88`, from `FlociConstants.ts`, `http://localhost:${DEFAULT_FLOCI_PORT}` with port 4566.

**The edited rule**
- It reads whole alone: `insertOnly` is defined in the clause that uses it, and no path or project symbol is named.
- Its example passes its own clause, and the file holds 119 lines (limit 120).
- `git grep FieldExcept` outside `docs/tickets` finds no other instruction with the inline form.

**Doubles**
- They are `Layer.mock`s given through the open constructions, and hold only the operation the flow calls. No case takes an expected value from production's own constant beyond the comparisons of copies.
- `layers-are-statics-of-their-service` would by its letter put a double of our own service used by several files as `static layerTest` on that service. The plan check settled the chat's shared support as the home (its R8), so it is not raised.

**Commit messages**
- Subjects run 29 to 40 characters past the prefix and id. Gitmoji and type pairs, `Refs:`, `Decision:` paragraphs and reading order are present.
- One body line of L15.11 is 73 characters wide. Commits before the range on this branch hold longer body lines (74, 76 and 77), so by `tier-sets-how-a-rule-is-read` it is no finding.
- Claims I ran again and found true: L15.4 (1 failed, 24 passed; then 6 failed, 19 passed), L15.7 (9 of 598), L15.8 (`Default: dev`), L15.14 (6 failed of 25; then 3).
- Not run again: every `make check`, the e2e counts, L15.5's type-check probes, L15.9's `noop` lines.

## Rules, each with its findings

- always.md: `two-rules-pull-apart` none; `library-facts-from-the-pinned-version` none; `claim-only-what-was-seen` R1, R2.
- rules-for-rules.md (always): none in the three.
- data/models.md: none (usage's twelve calls are settled as held). data/repositories.md, data/tables.md: none, no such code changed.
- deploy/deploy.md: none.
- effect/errors.md, effect/schemas.md, effect/layers.md: none. effect/functions.md: none (`isDestructive` is called in a lambda). effect/modules.md: R4.
- principles/arguments, business-rules, choices, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, names, records, services, simplicity, steps, units, words, writes: none. For `deployed-names`, no queue, route or resource name moved. For `entry-import-measures-the-reload`, no process entry gained an import.
- principles/comments.md: R1.
- rules-for-rules/layers-and-form.md, set-and-loading.md: none.
- tests/backend, cases, effect, levels, source, verdicts: none. No case was removed; the `insertOnly` case checks a rule of the models and goes red with either key dropped. tests/doubles.md: R3.
- typescript/typescript.md: none.
- workflow/commit-scope.md: R5 (the seven lines of `request.md` are known). workflow/commits.md: none. workflow/pull-requests.md: inconclusive, no PR in the range. workflow/agents.md: inconclusive, the spawns are not in the diff. workflow/toolkit.md: inconclusive; `toolkit-replays-on-the-owners-word` asks the owner about the replays once the rule edit lands, and lab.md's `Later` line on replays names only L14.8 and L14.11.
- `CLAUDE.md` files (root, application, application/core/chat, apps, kernel, packages, runtime, scripts): none.

## The Shape's Assumed lines

`pull`: none. `against intent`: none. `open`: none. All eight are `decided`:

1. The type stands in `domain/run-limit/run-limit.model.ts`. `application/CLAUDE.md`: "`domain/` imports `effect`, another module's model entry"; `module-publishes-a-small-surface`: models and "their errors" leave by the models' entry.
2. The list stays in `apps/rest-api`. `apps/CLAUDE.md`: "an endpoint or a middleware lists the bare error class"; `one-source-per-fact`: no comparing test where "the reader's type check … refuses every difference".
3. The web's error keeps its literal path. `one-source-per-fact` would move the fact to "a shared part below every reader"; `packages/CLAUDE.md` keeps in `ui` only "the settings the web reads". Neither loss is concrete harm, as a test catches the drift, so step 4 of `two-rules-pull-apart` keeps the side the code already takes. The Shape names both lines, and the owner's part 460 keeps the text.
4. `chatsReading` and `idsOf` move too. `test-support-lives-with-its-users`: "When a second file needs one of these, it moves, once, to the shared support nearest both files." R3 is the rest of the same case.
5. The doubles take `<Subject>Test`. `layers-are-statics-of-their-service`, as the plan check's R8 settled it.
6. The journey's first case takes `caseTimeout`. `behaviour-only-as-asked`: the message states what is lost without it, and the accepted review's row P1 asks for one limit. R1 is about the text only.
7. One case is added for `insertOnly`. `test-checks-a-requirement`: "a rule the code under test applies", here `stored-record-declared-once`'s "a field the insert alone sets is left out of updates".
8. The Postgres version leaves the two comments. `comment-says-why`: "A comment or a doc never restates the code"; `one-source-per-fact`.

Not judged: none of the 36 files; `workflow/pull-requests.md`, `workflow/agents.md` and the replay question of `workflow/toolkit.md` have nothing in the range to judge; e2e files were read, not run, by the limits.
````

### hunt

````text
# Hunt (H): L15, d7600613e3..8680e9a285

I found no behaviour change. There is one finding, a doc comment and a commit message that miscount the e2e cases that wait for the worker. The probes and mutants ran in two copies of my own, `/private/tmp/claude-501/s/964436684703/scratchpad/l15-review/H-old` (d7600613e3) and `H-new` (8680e9a285), on the unit project only.

## Findings

- H1 `apps/e2e/api/chat.e2e.ts:20` — the doc of `caseTimeout` calls it "What a case that waits for the worker may take", and commit 7c6772a84c is titled "Give each waiting e2e case one time" and says "two that wait for the worker the same way gave none … All five read `caseTimeout` now". A sixth case, "a reload after the reply lists the chat's two messages…" (`:80`), also asks and polls the Run under `pollTimeout` (`:96`). It takes no `caseTimeout`, so it stays under vitest's 30 s (`vitest.config.ts:26`). It polls once, for 15 s, so the 30 s still covers that poll: this is a false sentence, not a flaky case. — shown: `grep -nE "caseTimeout|pollTimeout\)|it\.(live|effect)\(" apps/e2e/api/chat.e2e.ts` — fix: either pass `caseTimeout` to that case, or have the doc name what the five share (it polls twice, or it builds a stand of its own). Correct the count in the PR description.

## What was run

- **`SchemaField.insertOnly`**: a probe printed each field of `select`, `insert`, `update`, `json`, `jsonCreate` and `jsonUpdate`, with its AST tag, identifier and context, for Chat, UserMessage, AssistantMessage, AskedMessage and the four Runs. `diff` of old and new was empty. `update` and `jsonUpdate` hold no `userId`, `chatId` or `userMessageId`.
  - Mutant `['update']`: 1 failed, the new case.
  - Mutant `['jsonUpdate']`: 6 failed, five of them `SchemaRowCodec.makeUpdate`, as the commit says.
- **`AskLimitError`**: type-level equalities on the errors of `RunLimiter.ensureWithinLimits`, `AskMessageUseCase.ask` and `RetryMessageUseCase.retry` against the old unions passed under `tsc -b application`. A deliberately wrong control was the only error. The controller already used the same three-class union, and its signatures are unchanged.
- **`askLimitErrors`**: same classes, same order, read in the diff. `openapi.json` is byte-identical between the two copies, and the snapshot test passes on the new code.
  - The first two classes swapped: the snapshot test goes red.
  - Each of the three classes dropped from the list in turn: the type check refuses at `apps/api/chat/chat.handler.ts:14` and `:64`. The commit says two of these were not rerun; both hold.
- **`maxReceiveCount`**: both copies print 3 and 900000 ms for the two reply queues, 3 and 120000 ms for the title's.
- **`appEnvFilePath`**: `ScriptsAppEnv.path`, which the reset and the `stack` start remove, prints `.alchemy/app.env` in both copies. The kernel's log text is pinned by its literal test. Each of these drifted copies turned its own row red:
  - the web's `dev` script
  - the web's error
  - the MCP script
  - the workers' `dev` script
  - `appEnvFileName` renamed: 9 failed of 598, as the commit says
- **`defaultAppMode`**: `APP_MODE` decodes to `dev` from an empty environment in both copies. The constant's type is exactly `'dev'`. The `start-app --help` output has the same md5 in both. With the constant set to `'local'`, one case goes red.
- **`postgresVersion`**: the template string evaluates to `aurora-postgresql18`, and the engine version is still `'18'`.
- **`DEFAULT_LOCAL_ENDPOINT`**: the installed constant prints `http://localhost:4566` and equals the old template string. The port is fixed: Alchemy builds the endpoint from `DEFAULT_FLOCI_PORT` (`repos/alchemy/packages/aws/src/Local/FlociConstants.ts:8-10`) and starts floci on that same constant (`FlociServices.ts:60`). No tracked project file sets a floci port, so no tree can move it.
- **Moved doubles**: compared body by body, `chatsReading` with `stubChatRead`, the two inline passing stubs and `usagesPassing` with `UsagesPassingTest`, `usagesRefusing`, `budgetsPassing`, `limitsPassing`, `limitReached` and `idsOf`. All are identical in all three files, and no `Effect.provide` lost a layer. The order-recording cases keep their own `Layer.mock`.
- **`epoch`**: `DateTime.toDateUtc(epoch).getTime()` is 0, equal to `new Date(0)`.
- **`caseTimeout`**: two cases go from 30 s to 60 s, three stay at 60 s, and none loses time. `git diff -w` shows no change inside a body beyond a line wrap.
- **`isDestructive`**: all eleven old predicates were the same `contains 'make' || contains 'remove'`. With the `make` half off, 6 of 25 fail; with the `remove` half off, 3 of 25.
- **Whole unit project on the new copy**: 598 passed. That count is from mutant runs that broke nothing, the two named below.

## What the checks let pass (not findings)

- The three cases titled "…the settings file the stack writes" compare each copy with `appEnvFilePath`, not with the path the stack writes. That path is built apart, `resolve(dotAlchemy, appEnvFileName)` (`runtime/common/app-env.ts:113`). With that line changed to write `x-app.env`, all 598 unit cases stay green. The gap is older than the step, and the Shape drew these titles.
- No unit case sees `maxReceiveCount` set to 4 (598 passed). This was so before the step too.

## Limits

No e2e file was run, as the brief asks. The e2e edits (`chat.e2e.ts`, `chat.repository.e2e.ts`, `llm-usage.repository.e2e.ts`, `e2e.test-setup.ts`) were judged by reading and by the values above, on top of the main session's `make check`.

Not judged: none
````
