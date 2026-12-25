# L9's fourth revision, reviewed as a plan

Run on 2026-12-25 over `kernel-runtime-shape-v4.md` and its diff at `d21778a09e`, as the workflow `review-l9-shape-v4`: Rules (`reviewer`, `opus medium`), Design (`reviewer`, `opus high`), then a second reader (`reviewer`, `opus high`) on each finding. 3 agents, 643,570 tokens, 110 tool calls, about 9 minutes. The agents' own account; the main session ran none of it.

## The count

8 findings from 2 of 2 reviewers; 0 of a kind never deferred (contract or data-loss); second reader: 8 confirmed, 0 refuted, 0 unsettled

## Findings, each with the second reader's verdict

- R1 [rules] rule assertion-sees-what-it-claims; one-source-per-fact (strict) tag=decided kernel-runtime-shape-v4.md:168 — Row 5's redrawn case compares the two dev commands by assert.sameMembers, which drops the order of a command line's arguments, and removes the settings file by a replace that does nothing when it is absent. A command with its flags after the entry passes, though bun then hands them to the script; an api dev script that lost --env-file=../../.alchemy/app.env passes too. This is also the first Assumed line (:282): decided by these two rules, and pick (c) goes against them. — shown — second reader: confirmed: The finding holds, and pick (c) of the first Assumed line goes against a written strict line. The comparison should be whole text, by `assert.strictEqual(script with its port, command with the settings file inserted after the root .env)`.

I ran that form. It is red on the plan's two texts as they stand, because the dev scripts put --inspect before --watch. It is green once either side is reordered. With the command reordered, it goes red when the entry comes first (2 red) and when the api script loses the settings file (1 red).

Of the two reorderings, D1's is cheaper: change the order in the new `AppProcess.buildCommand`. Reordering the scripts, as R1 proposes, also makes README.md:86 stale, since it prints `--inspect=... --watch`. Keep R1's insertion of the settings file, because D1's version does not see that loss. — fix: Write the flags in one order in both places (move --watch before --inspect in the two dev scripts, so the stack's text stays) and compare whole texts by assert.strictEqual: the script with its port filled in, against the command with the settings file inserted after the root .env.
- R2 [rules] message two-rules-pull-apart (strict) kernel-runtime-shape-v4.md:313 — Commit 13 follows the owner's word (part 319) against the 'effect operations' clause of effect-module-for-the-shape, which asks for Effect.filterOrFail on a check of an outside answer, or Effect.flatMap into Effect.fromResult on a refusal. Its planned Decision paragraph gives the cost but does not name the line it bends, and no not-landed rule diff changes that clause. — n/a — second reader: confirmed: Only the message falls short. The code is the owner's settled Decision 5 (part 319) and stays. Commit 13's `Decision:` paragraph should name the 'effect operations' clause of `effect-module-for-the-shape` beside the cost it already gives.

The second half of the fix also holds, as a proposal for the owner's word: one detail saying that a check that hands nothing back is raised on a piped effect by `Effect.tap` into `Effect.fromResult`. Part 319 binds every `ensure...`, so the same bend will recur. It does not block the build. — fix: Name the clause in commit 13's Decision paragraph, and propose to the owner one detail in it: a check that hands nothing back is raised by Effect.tap into Effect.fromResult.
- R3 [rules] test effect-test-comparators (form) application/generic/user/__e2e__/data/user.repository.e2e.ts:95 — Decision 11 (Shape :65) drops the encoded comparison of a stored row as the losing side of a pull with minimal-inside-each-unit, but there is no pull: a createSelectSchema(credentials) written in the test keeps the comparator and leaves the kernel no export for tests. Were it a pull, step 4 of two-rules-pull-apart gives the side the edited code already takes, assertSchemaEquals. Neighbours in the file compare encoded at :48, :59 and :79. — shown — second reader: confirmed: There is no pull. The four exports can go and the comparator can stay, because the schema can be built in the test from the table. Decision 11's reason is therefore false.

The first fix holds for this file. The same form fits `user.table.e2e.ts` (:30 at HEAD), whose "every hex digit" case the plan also moves to deepStrictEqual. The severity is form only: the plan's `assert.deepStrictEqual` is not weaker here, since the three columns are strings and the case passed. — fix: Build the schema in the test with createSelectSchema(credentials) and keep assertSchemaEquals; or drop the claim of a pull and have the owner add a detail for rows of plain strings.
- R4 [rules] doc one-change-per-commit (strict) docs/knowledge/roadmap.md:1142 — The Shape (:347) says one anchor goes stale, roadmap.md:1143. The line above it cites runtime/app.stack.ts:134, right at HEAD and :132 after the diff. Line 1135 cites app.stack.ts:129 for Effect.all(workerFunctions), which is :130 at HEAD and :128 after. Lines 872 and 878 cite llm-call.ts:37-42 and :66, stale at HEAD already and moved again by rows 1 and 16. — shown — second reader: confirmed: Exactly one more anchor is made stale by this step: roadmap.md:1142, right at HEAD and wrong after commits 3 to 5. The plan's "One anchor goes stale" (:347) is an undercount. The plan expects L7 to rewrite that line, but L7 is not in this tree.

The other three (:872, :878, :1135) were stale before this step, which only moves them further, so they are older faults that are cheap to end here. The fix holds: use names in place of line numbers, as the plan already does for :1143. — fix: In the commits that move them, replace the line numbers by names (AppsLambda's apiUrl, workerFunctions, LlmCall.isWorthRetrying, LlmCall.failAsLlmError), as the Shape already plans for :1143.
- R5 [rules] rule name-carries-its-role (form) tag=decided kernel-runtime-shape-v4.md:283 — No break. The Assumed line on the file left with projectName alone is settled by 'the kebab form of the one name it exports'; the pick, project-name.ts, follows it. — n/a — second reader: confirmed: No defect: the pick follows the rule. The second Assumed line can be marked decided by `name-carries-its-role`, with no code change. — fix: None; mark the line decided by name-carries-its-role.
- R6 [rules] rule minimal-inside-each-unit (form) tag=decided kernel-runtime-shape-v4.md:284 — No break. The Assumed line on the columns' schemas only tests read is settled by the dead-code clause, which removes such code without a proposal; the pick follows it. All four names are read only by their table files and tests. — shown — second reader: confirmed: No defect: the removal is settled by the dead-code clause, and the third Assumed line can be marked decided by `minimal-inside-each-unit`. Only the comparator that replaces the schemas in the tests is open to fault, which is R3. — fix: None; mark the line decided by minimal-inside-each-unit.
- D1 [design] test one-source-per-fact (strict) Strong kernel-runtime-shape-v4.md:168 — Row 5's new case compares the two dev commands with assert.sameMembers, which ignores order. buildCommand with the entry before its flags (`bun api.main.ts --env-file=../../.env --watch --inspect=...`) makes Bun hand the flags to the script, so the process runs with no root .env, no watch and no inspector, and the case stays green. — shown — second reader: confirmed: The finding holds and is the same defect as R1; end them together. D1's choice of where to reorder is the better one: only the new `buildCommand` changes, and the dev scripts and README.md:86 stay true.

Its comparison needs R1's addition. If the test still strips the settings file from the script with a `replace`, a script that lost that file passes; inserting the file into the command instead turns that red (1 failed, seen).

The plan's "same text" claims (row 5, :290) then become "the same words in another order". That touches a tree's `dev` stage only, never a deploy. — fix: Put --inspect before --watch in AppProcess.buildCommand, the order the dev scripts and README.md:86 already have, and compare whole strings: assert.strictEqual(command, script). With the two orders made equal in the copy, the strict form passes 4 of 4. Line 290 of the plan then says the same words, not the same text.
- D2 [design] doc claim-only-what-was-seen (strict) kernel-runtime-shape-v4.md:291 — The plan says a deployed stage sees only the Lambdas' bundled code change, and row 15 (line 113) says no. Commit 12 edits bun.lock, which the web build's memo hashes (lockfile: true in runtime/apps/web.app.ts), so the next deploy also runs web/Build again. No resource id moves and none of the web's hashed sources changed; an identical build output is unverified. — shown — second reader: confirmed: What moves is the state of one resource, the web's `Build` under `web`: its stored input hash changes, so the next deploy plans an update and runs `vite build` once more. No resource is replaced or renamed, and no secret, queue, table or stored row moves, so the plan's main claim (nothing a deployed stage holds moves) stands.

Line 291 and row 15's Stage cell are still incomplete, and the wording fix holds. Not run: whether the rebuilt output is byte-identical, and so whether the web's Lambda and S3 files stay untouched; a build before and after, compared by `hash.output`, would decide it. Nothing is deployed on AWS today by the roadmap's own words ("Built, never run on AWS"). — fix: Correct the sentence and row 15's Stage cell: the bundled code of the Lambdas, and one more run of the web's build, whose hash reads bun.lock. No code change.

## Not judged

- rules not judged: the three instruction diffs (`claude-line-v4.diff`, `rule-choices-v4.diff`, `rule-scopes-v2.diff`), as the brief sets them apart; `kernel-runtime-shape-v4-over-l7.diff`, not opened; the integration cases, `make check`, an Alchemy plan and a deploy, not run.
- design not judged: the bodies of the test hunks outside rows 5, 13 and 16 and the three instruction diffs (other passes' part, or excluded by the brief); the `Command.Dev` and `AppEnvResource.File` resources of the `dev` and `local` shapes, read and not declared in my stack; the web build's output, not built.

## The decision on each

- R1 with D1: fixed in the fifth revision: `--inspect` before `--watch` in `AppProcess.buildCommand`, whole texts compared by `assert.strictEqual`, the settings file inserted into the command.
- R3: fixed: `assertSchemaEquals` kept over a schema built in the test from the table; Decision 11 is no pull.
- R4: fixed: the roadmap's anchors by name in the commits that move them.
- D2: the sentence and row 15's Stage cell corrected: one more run of the web's build.
- R2: commit 13's `Decision:` names the clause it bends; the clause's detail is kept in an instruction diff for the owner's word.
- R5, R6: no change; the two `Assumed:` lines are `decided`.

## The reports

### rules

Rules pass (R) over the fourth revision of L9's Shape. I applied `kernel-runtime-shape-v4.diff` to a copy of `d21778a09e` and read the changed files there. I read every rule `make review-rules` lists, the `CLAUDE.md` files above the changed files, and the three not-landed rule diffs by their changed lines.

**Result:** one strict break in code (row 5's comparing test), one strict break in a planned commit message (commit 13), and two smaller items: a comparator, and anchors left stale. The three `Assumed:` lines are all `decided`; the pick on the first goes against what decides it. I found no rule break on a deployed name.

## Findings

- R1 `kernel-runtime-shape-v4.md:168` — `assertion-sees-what-it-claims` ("a list of like values (a command line's arguments, ...) is a list, not a tuple, and keeps its order") and `one-source-per-fact` ("Such a copy is compared with its source by a test") — strict.
  - `assert.sameMembers` drops the order, and `.replace(settingsFile, '')` does nothing when the text is absent. So the case passes two real breaks.
  - (a) `buildCommand` returning `bun ${app}.main.ts --env-file=../../.env --watch --inspect=...` → 4 of 4 green. Bun 1.5.0 hands flags written after the entry to the script: a probe with `--env-file` after the entry left the variable unset and put the flag in `argv`. The app would then start with no root `.env`, and by the same reading with no watch and no inspector.
  - (b) the api's `dev` script losing `--env-file=../../.alchemy/app.env` → 4 of 4 green, though the case is named "its dev script's words but the settings file".
  - Fix: write the flags in one order in both places (`--watch` before `--inspect` in the two `dev` scripts keeps the stack's text as it is). Then compare whole texts with `assert.strictEqual`: the script with its port filled in, against the command with the settings file inserted after the root `.env`.
- R2 `kernel-runtime-shape-v4.md:313` (commit 13) — `two-rules-pull-apart` ("its message ... names both rules, or the line the owner's instruction bends, and what the losing side costs") — strict.
  - Row 16 replaces an `Effect.filterOrFail` with `Effect.tap` over `Effect.fromResult`. `effect-module-for-the-shape` (`.claude/rules/effect/modules.md`, "effect operations", a form clause) asks for `filterOrFail` on a check of an outside answer, and for `Effect.flatMap` into `Effect.fromResult` on a refusal. Neither text admits the tap.
  - The code stands on the owner's word (part 319), so I raise nothing against it. But the planned `Decision:` ("the tap, and what holds it") gives the cost and not the line it bends. None of `rule-choices-v4.diff`, the L11, the L4 and the L6 rule diffs changes that clause.
  - Fix: name the clause in commit 13's `Decision:`. Propose to the owner one detail in that clause: a check that hands nothing back is raised by `Effect.tap` into `Effect.fromResult`.
- R3 `kernel-runtime-shape-v4.md:65` (Decision 11), landing in `application/generic/user/__e2e__/data/user.repository.e2e.ts:95` — `effect-test-comparators` ("a row or rows a storage read returns ...: the actual and the expected encoded through the read's shape") — form.
  - Decision 11 calls this a pull with `minimal-inside-each-unit`. It is none, as one form meets both rules: `Schema.Array(createSelectSchema(credentials))` written in the test. The kernel then exports nothing for a test, and the comparator stays. That edit of this file passed `tsc -b application` in my copy; I did not run the case.
  - Were it a pull, step 4 of the order gives "in code the change edits, the side the code already takes", which is `assertSchemaEquals`.
  - Neighbours in the same file compare encoded: `:48`, `:59`, `:79`. The two plain comparisons of raw rows I found are in another module (`application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:116`, `:126`), so they do not outvote the clause.
  - Fix: build the schema in the test, or drop the claim of a pull and have the owner add a detail for rows of plain strings. The same holds for the kernel's `takes a hash of every lower-case hex digit` case, if it is reopened.
- R4 `docs/knowledge/roadmap.md:1142` — `one-change-per-commit` ("its tests and docs with it") — strict.
  - The Shape says "One anchor goes stale" (`kernel-runtime-shape-v4.md:347`) and names `:1143` alone. The line above it cites `runtime/app.stack.ts:134`, right at HEAD (`const apiUrl = ...`) and `:132` once the diff is applied.
  - `:1135` cites `runtime/app.stack.ts:129` for `Effect.all(workerFunctions)`, which is `:130` at HEAD and `:128` after. `:872` and `:878` cite `llm-call.ts:37-42` and `:66`; both are stale at HEAD already, and rows 1 and 16 move their targets again.
  - Fix: in the commits that move them, replace the numbers by names (`AppsLambda`'s `apiUrl`, `workerFunctions`, `LlmCall.isWorthRetrying`, `LlmCall.failAsLlmError`), as the Shape plans for `:1143`.

## The three `Assumed:` lines

- R1, `:282`, how much of the two `dev` commands is compared — `decided`, and the pick (c) is against it. `one-source-per-fact` asks for a copy compared with its source, and `assertion-sees-what-it-claims` says a command line's arguments keep their order. (c) is closer than (a) or (b), but it is a set of words, not the command.
- R5, `:283`, the file left with `projectName` alone — `decided`, the pick follows. `name-carries-its-role`: a file that no suffix fits is `&lt;part>-&lt;what>` "or the kebab form of the one name it exports", which is `project-name.ts`.
- R6, `:284`, the columns' schemas only tests read — `decided`, the pick follows. `minimal-inside-each-unit`: dead code is code "that no production path, caller of the API or operator reads and no published interface offers on purpose. It goes with its tests and doubles, without a proposal."

None is `pull`, `open` or `against intent`. Part 394 ("в целом код не должен поменяться") is not bent: no behaviour goes with the schemas.

## What I checked on the redrawn rows

- **Row 13.** `git grep` over the tracked tree, `docs/tickets` and `repos` aside: `ChatColumns`, `CredentialColumns`, `LlmPriceColumns` and `LlmUsageColumns` are read only by their table files and by tests. No doc or entry names them. Each edited case keeps its claim: the cascades by a count, the stored row by its value.
- **Row 1.** `AiErrorReason` at the pin has 19 members, the match has the same 19 arms, and `NetworkError.reason` has the three words of the inner table. No default arm.
- **Row 16.** `ensureFinished` hands back nothing, as the not-landed text of `verb-marks-the-kind-of-work` asks, and returns a `Result`, as `pure-code-returns-plain-values` asks. The order in `ask` stays typed: `retry` and `failAsLlmError` accept only an `AiError`.
- **Workaround rows.** `DBCluster.ts:248`, `:256` and `redactStream` say what the plan says, and `secretForms` has no minimum length.

## The thirteen commits

- `subject-line`: none. Each subject is 31 to 40 characters, imperative, with no full stop.
- `gitmoji-and-type`: none. Commits 6 and 11 change tests alone; commit 10 changes tests and the one line of docs about them. Commit 12 is a removal; its move of `client-s3` to the dev dependencies is part of it. No `refactor` changes what a user gets; commit 4 renames one tracing span, which the Shape states.
- `one-change-per-commit`: R4. On green, by the kept runs each commit passed the type check, lint, format, doc-lint and unit tests. `make check`'s other gates were not shown per commit, so "green under every gate" is inconclusive until the build.

## Each rule

- always: `two-rules-pull-apart` R2, R3 (its step 4); `library-facts-from-the-pinned-version` none; `claim-only-what-was-seen` R4 (the "one anchor" claim).
- rules-for-rules: `one-home-per-requirement` none; `tier-sets-how-a-rule-is-read` none; `difference-ends-in-rule-or-code` R2 (the clause to amend).
- data/models, data/repositories, data/tables: none. No table, constraint, where or write changes.
- deploy: none. No stack value is newly read through `Config`.
- effect/errors none; effect/functions none; effect/layers none; effect/modules R2; effect/schemas none.
- principles: arguments, business-rules, choices, comments, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, names, records, services, steps, units, words and writes none; simplicity R1 (`one-source-per-fact`), the rest of it none. `deployed-name-renamed-by-migration` by reading alone: the dead-letter id is the same string, and no id, prop or message changes.
- tests: backend none; cases none; checks none (`runs/fresh-install.txt` shows `TS2307` for each of the three packages dropped); doubles none; effect R3; levels none; source none; verdicts R1.
- typescript none.
- workflow: agents none for this range; commit-scope R4; commits none, but for commit 13's `Decision:` in R2; pull-requests inconclusive, as no PR exists yet.
- `CLAUDE.md`: root none; `application/` none (its `relations` clause waits for `claude-line-v4.diff`, already decided); `kernel/` none; `runtime/` none. `apps/`, `packages/`, `scripts/` and `application/core/chat/` have no changed file under them.

Not judged: the three instruction diffs (`claude-line-v4.diff`, `rule-choices-v4.diff`, `rule-scopes-v2.diff`), as the brief sets them apart; `kernel-runtime-shape-v4-over-l7.diff`, not opened; the integration cases, `make check`, an Alchemy plan and a deploy, not run.

### design

# Design pass over L9's Shape, fourth revision (label D)

**Result.** Nothing a deployed stage holds is replaced, renamed or read differently. I ran this as well as reading it. There are two findings:
- **D1**: row 5's new test still passes a command that starts Bun with no watch and no inspector.
- **D2**: a false line in the plan. A deploy after this step also rebuilds the web.

I worked in my own copy of `d21778a09e`, once as it stands and once with `kernel-runtime-shape-v4.diff` applied (it applies clean). Both were installed with `bun install --frozen-lockfile --ignore-scripts`, and I have removed the copy. The branch moved to `f6152c38cd` while I worked; that commit adds 6 lines to `request.md` and nothing else.

## What a deployed stage can see

**The declared stack is the same.** I declared the database, every queue of `AppQueues`, the web's site, the worker Lambdas and the api Lambda into an in-memory Alchemy stack. I did it for stage `prod` and for a tree's stage, with a fake HTTP client that answered only `DescribeAvailabilityZones`. I then dumped each resource's id, type and props, old against new: `cmp` says identical. Output expressions show only as opaque values in the dump, and bindings were not dumped.

| Asked | Answer | Shown by |
|---|---|---|
| The dead-letter queue's id | `chat-initialized-dlq`, `message-retried-dlq`, `user-message-created-dlq`, the same before and after. The physical name comes from stack, id, stage and instance (`repos/alchemy/packages/alchemy/src/PhysicalName.ts:15`), and only a changed name or `fifo` replaces a queue (`repos/alchemy/packages/aws/src/SQS/Queue.ts:635-656`) | the stack dump |
| `AuroraDatabase(id: string)` | `database/Cluster`, `database/Writer`, `database-access`, `database-password`, `database-secret` and the rest are unchanged. `app.e2e.stack.ts` changes one import line only | the stack dump; the diff for the e2e stack |
| The master user's secret | The same text for 10 made-up passwords, each with and without a `Redacted` label: quote, backslash, Cyrillic, Chinese, emoji, newline, U+2028, a control character, empty, a lone surrogate. Key order stays `password`, `username` | a script over both `buildSecretString`, `cmp` identical |
| The api's 60 s | The Lambda's `timeout` is a `Duration` of 60000 ms before and after. The Router's route holds `"readTimeout":60` before and after, in seconds | the stack dump |
| Renamed span, function and file | No id moves. `main` is still `api.app.ts` and `workers.app.ts`. The bundles' module lists differ by `resource-name.ts` gone (both) and `api-deadline.ts` added (api) | Alchemy's own Lambda bundler over both trees |
| Entries by name, three packages dropped | Both bundles build. Their external imports and unresolved-import warnings are the same before and after (`mysql2/promise` and `react-devtools-core`, both there today). The installed store is the same 297 folders, so no library gets a second copy; only the kernel's three links go | the same bundler run; `diff` of the two stores |
| The two `dev` commands | The same words in the same order, for port bases 0, 3000 and 3100 | a script over both forms |

No Alchemy plan was run. The one thing a deploy would do that the plan does not say is D2.

## Findings

- `kernel-runtime-shape-v4.md:168` — bug in the new test (`one-source-per-fact`) — `buildCommand` with the entry moved before its flags → Bun hands the flags to the script, so the process runs with no `.env`, no watch and no inspector, and the test stays green — shown: the wrong body in my copy, `Tests 4 passed (4)` — compare the two as whole strings (candidate D1).
- `kernel-runtime-shape-v4.md:291` — false fact in the plan, row 15 at `:113` too — a deploy after commit 12 → `web/Build` runs again, though the plan says a deployed stage sees only the Lambdas' code — shown: the web build's input hash moves — correct the sentence; no code changes (D2).

### D1. Compare the `dev` command as one string — Strong

`kernel-runtime-shape-v4.md:168`, `v4-commits/commit-3.diff:61`. `assert.sameMembers` ignores order, and in a `bun` command order carries meaning: a flag after the entry belongs to the script. In a probe, `bun a.ts --env-file=e.env --smol` gave `argv: ["--env-file=e.env","--smol"]` and an empty `execArgv`.

The two texts differ in order only in `--watch` and `--inspect`. Give the command the scripts' order, which `README.md:86` also prints, and compare strings.

```ts
// before
`bun --env-file=../../.env --watch --inspect=localhost:${…}/${app} ${app}.main.ts`
assert.sameMembers(command.split(' '), script.split(' '))
// after
`bun --env-file=../../.env --inspect=localhost:${…}/${app} --watch ${app}.main.ts`
assert.strictEqual(command, script)
```

- **Checked:** with the two orders made equal (I swapped the scripts in my copy), the strict form passes, 4 of 4.
- **Cost:** two words swap in the tree's `dev` command, so "the same text" at `:290` becomes "the same words". No deploy runs this command.
- **Without it:** `make app-start` can lose the debugger, the restart on save and the root `.env` under a green suite.

### D2. A deploy also rebuilds the web

`runtime/apps/web.app.ts` gives the web build `lockfile: true`, so its input hash reads the whole `bun.lock`, which commit 12 edits. `Website/Server.ts` answers `update` when that hash differs. With Alchemy's `hashDirectory` the hash goes from `d0a9c7fd…` to `233f46ca…`; with the lockfile left out it is the same in both trees. No id moves, and none of the web's hashed sources changed. I did not run the build, so an identical output is unverified.

Suggested text: "the bundled code of the Lambdas, and one more run of the web's build, whose hash reads `bun.lock`". Row 15's "no" changes with it.

## The redrawn rows as design

- **Row 5, two texts compared or one built value.** Comparing is right here. `package.json` cannot import a value, so the copy is one `one-source-per-fact` allows with a comparing test. The one real single source is the stack running `bun run dev`, already a `Later` line. Only the comparison's form is wrong (D1).
- **Row 13, four schemas only tests read.** They are dead code by `minimal-inside-each-unit`: no production file under `application`, `kernel`, `apps` or `scripts` reads them, and nothing offers them on purpose. A later reader loses nothing that is not one `createSelectSchema(&lt;table>)` away. `ChatContext` as an interface keeps the column's type, and the chat's model has its own schema for the read.
- **Row 16, a `Result&lt;void>` raised in a `tap`.** A caller of `ask` loses nothing: it still gets the whole answer. What is given up is a type saying the answer finished, and no caller reads one. The plainest slip, returning the `Result` from `tap` unraised, is refused by tsc (`TS2769` in my probe). The form matches `RunLimitPolicy.ensureBelowLimit`.

## Wiring, neighbours, names

- **A mistake that still compiles:** `readTimeout` is a plain number, so `Duration.toMillis` in place of `toSeconds` would pass tsc. Alchemy's type is `number`, so no plain change of ours makes tsc refuse it. The value today is right.
- **Library constructs built by hand:** none found in the redrawn rows.
- **Neighbours:** `AppProcess` follows `AppEnvResource`, a class of statics in `runtime/common/`. `apiDeadline` follows `appEnvFileName`, a camelCase constant, in a file of its own because its two readers may not import each other (Decision 2). `ensureFinished` follows `RunLimitPolicy`. No unexplained divergence.
- **No existing unit has a new unit's purpose:**
  - `git grep -nE "buildCommand|--inspect=localhost" -- ':!repos' ':!docs'`: only `README.md:86`, the two `dev` scripts and `runtime/app.stack.ts:91,97`, the lines the row replaces.
  - `git grep -nE "Duration\.(seconds|minutes)\(" -- runtime apps kernel packages ':!*__tests__*'`: 9 lines, of which only `runtime/apps/api.app.ts:78` is the api's deadline.
- **Module services:** none new or renamed, so `name-carries-its-role` has nothing to judge.

Not judged: the bodies of the test hunks outside rows 5, 13 and 16 and the three instruction diffs (other passes' part, or excluded by the brief); the `Command.Dev` and `AppEnvResource.File` resources of the `dev` and `local` shapes, read and not declared in my stack; the web build's output, not built.

