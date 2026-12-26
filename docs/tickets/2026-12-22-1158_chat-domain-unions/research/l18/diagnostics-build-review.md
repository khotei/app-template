# L18, the three Effect diagnostics: the build review

One workflow over `a5f43796c5..0cccf4fd81` in the step's tree: Intent and Rules (`opus medium`),
Hunt (`opus high`), a second reader (`opus high`). 4 findings, 4 confirmed, no behaviour bug. What
each ended as is in the Notes of `## L18` in [lab.md](../../lab.md).

## Confirmed, put to the owner

None.

## Confirmed, decided by the main session

- L18-I1 [l18-intent] message commit-format (form) application/supporting/usage/infra/data/llm-price.repository.ts:102 — The message of 0cccf4fd81 (L18.4) gives two source references that do not open as written: `packages/effect/src/internal/effect.ts:1501-1510` lacks its `repos/effect/` prefix, and `SqlClient.ts:381-387` is a bare file name. The cited lines themselves do say what the message claims. — shown — second reader: confirmed: Both references are shortened and do not open as written, but what they claim is true and each file can still be found. The cited rule, `commit-format`, does not itself ask for full paths; the nearest line is `claim-only-what-was-seen`. The commit is already on `origin/refactor/chat-domain-unions-L18`, so it stays as it is. Smallest change: give the two full paths, `repos/effect/packages/effect/src/internal/effect.ts:1501-1510` and `repos/effect/packages/effect/src/sql/SqlClient.ts:381-387`, in the PR's description or the next commit's message. — fix: Write `repos/effect/packages/effect/src/internal/effect.ts:1501-1510` and `repos/effect/packages/effect/src/sql/SqlClient.ts:381-387`; if the commit is not rewritten, put them in the PR description.

- L18-I2 [l18-intent] message commit-format; .claude/CLAUDE.md: a body wrapped at 72 (form) scripts/worktree/worktree.service.ts:291 — One body line of the message of ffe1cbec93 (L18.2), the one citing scripts/worktree/worktree.service.ts:291, is 73 characters, one over the wrap width. — shown — second reader: confirmed: One body line is one character too long. It is a form break with no false fact in it. The commit is already pushed (`git branch -r --contains 0cccf4fd81` -> `origin/refactor/chat-domain-unions-L18`), so it is not worth a rewrite. Smallest change: none to the commit; keep the same sentence within 72 if it is carried into the PR's description. — fix: Move its last word to the next line if the message is rewritten anyway; not worth a rewrite alone.

- L18-R1 [l18-rules] doc one-change-per-commit (strict) docs/knowledge/observability.md:9 — The page says the spans under the api's POST are the services' `Effect.fn('<Service>.<method>')` spans. Since L18.4 an ask also runs `LlmUsageGlobalBudgetLimiter.ensureBelowBudget`, whose span is opened by `Effect.withSpan` (application/supporting/usage/services/llm-usage-global-budget-limiter.ts:34, called at application/core/chat/services/run-limiter.ts:30). A reader who searches for that span as an `Effect.fn` finds nothing. The commit updated architecture.md for the same change but left this line, against 'its tests and docs with it'. — shown — second reader: confirmed: L18.4 made the sentence untrue for one span under the POST: its name still has the form `<Service>.<method>`, but `Effect.withSpan` opens it, not `Effect.fn`. What a trace shows has not changed. Smallest change, at docs/knowledge/observability.md:9-10: "Under it come the services' spans, each named `<Service>.<method>`, and each statement with `db.query.text`", with the rest of the sentence kept. — fix: Name the spans, not the call that opens them: "Under it come the services' spans, each named `<Service>.<method>`, and each statement with `db.query.text`".

- L18-H1 [l18-hunt] doc docs/knowledge/tooling.md:633 — The lazyEffect bullet says a function of no argument that returns an Effect is refused as a member of a service and as an exported function. A function exported by `export { later }` or `export default () => …`, and a member of a `Context.Reference`, pass `make typecheck`, and the bullet's list of what passes names none of them. The tree has none of the three today. — shown — second reader: confirmed: The bullet says the gate holds more than it does: it refuses only a function whose own declaration carries `export`. The text is the drawn text word for word, so this is a gap in the draft, not a departure from it. It is a doc nit, as the finding itself reports no such place in the tree. Smallest change, to the last sentence of docs/knowledge/tooling.md:632-633: add that a function exported by `export { ... }` or `export default`, and a member of a `Context.Reference`, pass too. — fix: Add to the bullet's last sentence that a function exported by `export { … }` or `export default`, and a member of a `Context.Reference`, pass too.

## Refuted by the second reader

None.

## Not judged

- l18-intent not judged: the run-time behaviour of `runtime/app.stack.ts` and of the changed files under `__e2e__/` and `apps/e2e/`, read and type-checked only, as this pass may not run `make test-e2e` or a stack.
- l18-rules not judged: how the changed calls run on a backend (the `__e2e__` files, `packages/aws/__tests__/testing/e2e/bucket.test-util.ts`, `apps/e2e/testing/stand.test-layer.ts`, `runtime/app.stack.ts`), as this pass may use no stage; they were read and type-checked only.
- l18-hunt not judged: `runtime/app.stack.ts` as deployed (read and type-checked only, no deploy allowed), and the prose of `docs/knowledge/architecture.md` and `docs/knowledge/roadmap.md` beyond the names they state (the Intent and Rules passes' part).

## The reports

### l18-intent

Intent pass (label I) over L18, a5f43796c5..0cccf4fd81. The range does what the Shape and part 472 ask, and nothing else. There are two findings, both form nits in commit messages and neither about code.

#### Findings

- `application/supporting/usage/infra/data/llm-price.repository.ts:102` (message of 0cccf4fd81, body lines 22 and 30) — `commit-format` — form — two source references do not open as written. `packages/effect/src/internal/effect.ts:1501-1510` lacks its `repos/effect/` prefix, and this repo has a `packages/` of its own with no `effect` in it. `SqlClient.ts:381-387` is a bare file name. The lines themselves say what the message claims. — shown: `git ls-tree 0cccf4fd81 packages/effect | wc -l` prints 0 — fix: write `repos/effect/packages/effect/src/internal/effect.ts:1501-1510` and `repos/effect/packages/effect/src/sql/SqlClient.ts:381-387`, as L18.2 and L18.3 do for theirs. If the commit is not rewritten, put them in the PR description.
- `scripts/worktree/worktree.service.ts:291` (message of ffe1cbec93, message line 24) — `commit-format`, with `.claude/CLAUDE.md` "a body wrapped at 72" — form — one body line is 73 characters. — shown: `awk 'length($0)>72'` over the message — fix: move its last word to the next line if the message is rewritten anyway; not worth a rewrite alone.

#### Checked: the diff against the Shape

- **Sites.** In my own copy of a5f43796c5, each diagnostic turned on alone made the type gate exit 2, with 41, 1 and 5 errors. The positions are identical to the three `sites-*.txt` lists. All 47 have the answered form at 0cccf4fd81.
- **Whole diff.** 42 files, +220 -142, as the Shape states. By commit: 30 files +162 -90, 4 files +15 -13, 19 files +57 -53, each as the Shape's table says.
- **Drawn diffs.** The added and removed lines of each commit equal those of its file in `commits-v2/`. There is no deviation.
- **L18.2.** The 27 `.ts` files hold 41 `concurrency: 1` more than before. With whitespace, commas and those options removed, all 27 equal their old text.
- **L18.3.** `Layer.effect(StrangerApiClient, ApiClient)` agrees with L19's sentence in `effect-generator-form` ("A service handed on whole, nothing done to it, is its key itself").
- **L18.4.** Each of the five members is an `Effect.Effect<…>` whose last pipe step is `Effect.withSpan` with its old span name. That agrees with L19's item in `effect-function-form`. Every caller and double follows; the remaining `refresh()` and `ensureBelowBudget()` calls are the tests' own flow functions, which stay by a settled Assumed line.
- **Nothing lost or widened.** No guard, check or statement is deleted. No test assertion is changed, widened or removed. I found no change to a route, a status or a stored column.
- **Severity.** The three are `error` in the base map (`tsconfig.base.json:64-66`). `git grep` over the tracked files outside `repos/` and `docs/tickets/` finds no override and no `@effect-diagnostics` directive in code.
- **Instructions.** No file under `.claude/` and no `CLAUDE.md` changed.
- **Docs.** The roadmap's item loses one name a commit and is gone at L18.4. `architecture.md:328` follows the new form. A probe file confirmed what the three `tooling.md` bullets say is refused and passed, and `schema.json` confirms the three defaults (`off`, `suggestion`, `suggestion`).
- **Gate.** `make typecheck` in the tree: exit 0. The unit project in my copy: 598 passed.

#### Checked: the messages

True, seen by me:
- the counts, error codes and exit codes;
- the three put-backs: `stage.service.ts:75` alone (TS377188), `rest-api.test-layer.ts:55` (TS377017), and `worktree.service.ts:63` (TS377091) beside its caller's type errors;
- every cited line: `internal/effect.ts:5174-5175`, `:5100-5103`, `:4819-4831`, `:1501-1510`; `Context.ts:69`; `Redis.ts:210`; `SqlClient.ts:381-387`; `10_basics.ts:89,143`; `worktree.service.ts:291`, and `:280` before L18.2;
- "each run prepares its statement anew, keeping only the columns' decoders", read in Drizzle's `_prepare` and `execute`;
- "a defect's trace no longer names the line that called the operation": a small script printed the caller's line for `Effect.fn` and not for `Effect.withSpan`. The message marks this comparison as the Shape author's.

Decisions: the first `Decision:` of each commit names part 472, the rejected options and the cost. The second ones of L18.2 (`Effect.filter` and its kin) and L18.4 (`select` built once) are not the owner's picks and rightly do not cite him. L18.3 and L18.4 name the clauses they bend and say L19 edits them.

Subjects: 45, 40 and 44 characters past the prefix and round id, imperative, with an allowed gitmoji and type pair. `Refs:` is the last paragraph before the trailer.

Not reproduced by me: L18.4's span probes and its Postgres probe of `select`, and the `make check` results each message states (152 e2e cases). The main session reports `make check` green on the last commit only.

I removed my own copy; the tree is clean at 0cccf4fd81.

Not judged: the run-time behaviour of `runtime/app.stack.ts` and of the changed files under `__e2e__/` and `apps/e2e/`, read and type-checked only, as this pass may not run `make test-e2e` or a stack.

### l18-rules

L18, Rules pass (R), range a5f43796c5..0cccf4fd81

One finding. It is a doc line that L18.4 made partly untrue. I found no rule break in the code, the tests, the gate's configuration or the two edited docs.

#### Finding

- `docs/knowledge/observability.md:9` — `one-change-per-commit`: "one deliverable unit of change and meaning, its tests and docs with it" — strict (whole). The page says that under the api's `POST` come "the services' `Effect.fn('<Service>.<method>')` spans". Since 0cccf4fd81, an ask runs `budgets.ensureBelowBudget` (`application/core/chat/services/run-limiter.ts:30`), whose span is opened by `Effect.withSpan` (`application/supporting/usage/services/llm-usage-global-budget-limiter.ts:34`). A reader who searches for that span's source as `Effect.fn('LlmUsageGlobalBudgetLimiter.ensureBelowBudget')` finds nothing. L18.4 updated `architecture.md` for the same change but not this line, and the Shape's list of docs does not name the file. The tip of the L19 branch still has the old line. Fix: "the services' spans, each named `<Service>.<method>`". Shown: `git grep -n withSpan -- '*.ts' ':!repos'` lists five sites, that limiter among them; `sed -n 9,10p docs/knowledge/observability.md`.

#### What I ran

- **In the tree:** `make typecheck` and `make doc-lint` printed no error. The seven unit test files the range changes: 43 passed.
- **In my own copy (now removed), a probe of every claim in the three `tooling.md` bullets.** Every claim tried held.
  - Refused: `forEach` and `all` without the option (TS377188); a one-`yield*` generator, returned or not, and a service's key among them (TS377017); a no-argument member returning an Effect, a Stream or a Layer, an exported interface's member and an exported function (TS377091).
  - Passed: each form the bullets say passes.
- **A second probe** in `application/**/__tests__`, `application/**/services` and `scripts/stage`. The three diagnostics fire in all three places. The bans of the two `overrides` entries still hold: `globalDateInEffect` fires in both `application` folders, and `anyUnknownInErrorContext` fires outside tests and stays off inside them.
- **Defaults and codes** match `node_modules/@effect/tsgo/schema.json` and `docs/rules/*.md`.
- **Effect and Drizzle citations** I opened at the pin: `Context.ts:69`, `internal/effect.ts:4819-4831, 5100-5103, 5174-5175, 1501-1510`, `SqlClient.ts:381-387`, `40_sql/10_basics.ts:89,143`, `Redis.ts:210`, and Drizzle's `PgSelect._prepare`. Each says what the message says it does. `_prepare` builds a new statement on each run and keeps only the field list and the row mapper or shape.

#### The five operations, against the text of functions.md at 65fbe60ae8

| Operation | Effect value | Span | Callers and doubles |
|---|---|---|---|
| `RefreshLlmPriceUseCase.refresh` | `Effect.gen(…)` piped | last step, old name, once | command, unit flow and e2e case follow |
| `LlmPriceRepository.select` | a pipe over the query | last step, old name, once | refresh, e2e case and the recorder's `select` follow |
| `LlmPricePageClient.read` | a pipe | last step, old name, once | refresh, its test and two doubles follow |
| `LlmUsageGlobalBudgetLimiter.ensureBelowBudget` | `Effect.gen(…)` piped | last step, old name, once | run-limiter, unit flow and two doubles follow |
| `WorktreeService.list` | a pipe | last step, old name, once | the command and two inner calls follow |

- No variable carries a stated type; the type sits on the service's shape.
- No double's member differs in kind from its service's member. The function members beside them (`ensureBelowLimit`, `insert`, `update`, `count`, `sum`) stay lambdas.
- No double records or counts at construction. The effect doubles are constant `Effect.succeed`, `Effect.fail` or `Effect.void` values, and the recorder's `Ref.update` still runs per call.
- `Layer.effect(StrangerApiClient, ApiClient)` is the form the new `effect-generator-form` sentence gives.
- The no-argument `Effect.fn` operations left are the handlers in `apps/api`, which a framework's builder installs and which are no service's members. The diagnostic passes them too.

#### Each rule file

- **always/always.md:** none. The messages name the clauses bent and their costs.
- **always/rules-for-rules.md:** none. The clause "a service's operation that takes no argument is the effect itself" at `tooling.md:629` was weighed in the plan check (R3) and kept, so I do not raise it.
- **data/** models.md, repositories.md, tables.md: none. `update` of a list still ends at its first miss, and `select` takes no where as the catalogue's one reader.
- **deploy/deploy.md:** none.
- **effect/** errors.md, functions.md (as L19 leaves it), layers.md, modules.md, schemas.md: none.
- **principles/** arguments.md, business-rules.md, choices.md, comments.md, deliveries.md, deployed-names.md, failures.md, flows.md, functions.md, imports.md, module-edges.md, module-flows.md, modules.md, names.md, records.md, services.md, simplicity.md, steps.md, units.md, words.md, writes.md: none.
- **tests/** backend.md, cases.md, checks.md, doubles.md, effect.md, levels.md, source.md, verdicts.md: none. No assertion, expected value or case changed. `check-change-seen-failing` is met by the messages and by my probes.
- **typescript/typescript.md:** none. No object handed to `Effect.all` relies on an order of its keys that the lint reports.
- **workflow/commit-scope.md:** the finding above.
- **workflow/commits.md:** none raised. One body line of ffe1cbec93 is 73 characters against the 72 named, and it holds an unbroken path.
- **workflow/agents.md, workflow/pull-requests.md:** inconclusive. No spawn and no PR is in the range.
- **rules-for-rules/layers-and-form.md** (`line-sits-in-its-layer`, named by the brief): none. No instruction file is in the range.
- **CLAUDE.md files:** root, application, application/core/chat, apps, kernel, packages, runtime and scripts: none. No line of them turns false.

#### Notes for the main session, not findings

- `.claude/rules/typescript/typescript.md:100` shows `Effect.all([reserve, charge])`. Pasted literally, it is now refused by TS377188. The example elides the option and the file is outside the range; L19 may want to look at it, as its version still has the line.
- When L19 lands, the `tooling.md` bullets on `lazyEffect` and `unnecessaryEffectGen` can link the two rules, as the Shape plans.
- My first `make review-rules` call passed newlines in `PATHS`, so the shell tried to run one listed test file as a command and was refused ("Permission denied"). Nothing ran, `git status` stayed clean, and the second call listed the rules.

I read whole every unit L18.3 and L18.4 change. For L18.2 I read whole the units in the usage, queue-poll, message-queue and worktree files, and the rest by their diff, where only the option and the layout change. I ran no backend test.

Not judged: how the changed calls run on a backend (the `__e2e__` files, `packages/aws/__tests__/testing/e2e/bucket.test-util.ts`, `apps/e2e/testing/stand.test-layer.ts`, `runtime/app.stack.ts`), as this pass may use no stage; they were read and type-checked only.

### l18-hunt

Hunt (H): L18, a5f43796c5..0cccf4fd81

No behaviour bug found. There is one finding, in a doc line. All probes ran in two copies of mine, one of `a5f43796c5` and one of `0cccf4fd81`, since removed; the logs and probe files stay in `/private/tmp/claude-501/s/964436684703/scratchpad/l18-review/`.

#### Finding

- `docs/knowledge/tooling.md:633` — bug (doc) — `const later = () => save(1); export { later }`, `export default () => save(2)`, or a member `z: () => Effect` of a `Context.Reference` → the bullet says a function of no argument "is refused (TS377091) as a member of a service ... and as an exported function", yet `make typecheck` passes all three, and none is in the bullet's list of what passes. The tree has none of the three today, so no code is wrong. — shown: `make typecheck` over `packages/db/zz-probe.ts` with the three diagnostics on: no TS377091 at lines 48, 50 and 51, while the service members at 41, 42 and 46 are refused — add to the last sentence: a function exported by `export { … }` or `export default`, and a member of a `Context.Reference`.

#### (1) L18.2, the 41 sites

- **Only the option changed.** With whitespace, commas and the 41 `concurrency: 1` removed, all 27 `.ts` files of the commit equal their old versions (own script: 27 files, 41 options, every file equal).
- **Options objects.** Every site that had `discard: true` keeps it. No site held a `mode`, `concurrentFinalizers` or another third argument. No tracked `.ts` file of ours uses `withConcurrency` or a concurrency of `'inherit'` (`git grep`).
- **Same path, from the code at the pin.** The installed `effect@4.2.1` `internal/effect.ts` is identical to the vendored one. `resolveConcurrency` (`:5174`) answers `Math.max(1, c ?? 1)`, and `forEach` then takes `forEachSequential` (`:5103`), which reads only `discard`. `all` over a list hands its options on; over a struct it hands on `concurrency` alone, with `mode` and `discard` read before, as they were.
- **Same path, by a run.** `forEach`, `all` of a tuple and `all` of a struct, with and without `discard`, second step failing: both forms log `s1, e1, s2` and the same `Exit`. Interrupted in step 2, both log `s1, s2, i2`. `'unbounded'` answered differently in the failing and passing cases, so the probe can tell the forms apart.

#### (2) L18.4, a value where a call was

One probe file ran over the old and the new tree. The two outputs are byte for byte the same.

| Operation | At construction | Two runs of one value |
|---|---|---|
| `ensureBelowBudget` | nothing | reads the clock on each run: the term starts at 1970-01-01, then at 1970-01-04 after `TestClock.adjust('3 days')` |
| `LlmPricePageClient.read` | 0 requests | 2 requests, each with its own answer; `HttpClient.make` makes its `AbortController` per run |
| `RefreshLlmPriceUseCase.refresh` | nothing | page, transaction, select, insert, update, in that order both times, with new ids; also run twice at once |
| `WorktreeService.list` | 0 processes | git spawned on each run, and a later failure is not remembered |
| `LlmPriceRepository.select` | Drizzle's builder only | see below |

- **`select` in a transaction.**
  - From the code: the builder's `evaluate` calls `execute()`, which prepares again on each run (`pg-core/query-builders/runnable.js`). Only `config.mapper` or `config.shape` is kept. The connection is found at run time from the fiber's context (`SqlClient.ts:381-387`).
  - On my own Postgres 18, three times, old and new alike: two open transactions each read their own uncommitted row alone, also through a nested `run`, and a read outside both sees none.
  - An earlier version of that probe had a race between B's commit and the outside read, so its `outside` line differed between the trees. With a barrier added, it did not.
  - A read after a rollback was right, and 20 reads at once were equal.
- **Spans.** Each operation opens one span per run, of its old name, under its caller, with the same child spans and the same end. `Effect.fn`'s further arguments already ran inside its span, and `withSpan` is the last step of each new pipe, so both cover the same steps, `orDie` included. `read` retried by a caller opens one span per attempt, before and after. No operation retries inside itself.
- **Doubles.** None hides a per-call evaluation: each is an `Effect.succeed`, `Effect.fail` or `Effect.void` of a constant, or the effect the case hands over.
- **Mutants.** The same mutant gives the same verdict and the same number of failures in both trees (339 unit cases):

| Mutant | Old | New |
|---|---|---|
| the budget check never run | 2 fail | 2 fail |
| `select` never run | 3 fail | 3 fail |
| `select` before the page's read | 1 fails | 1 fails |
| `list` twice in `getRemovable` | 4 fail | 4 fail |
| the prompt lists nothing | 2 fail | 2 fail |
| budget, `read` or `select` run twice | pass | pass |

  The last row is a gap the tests had before; the step neither made nor widened it, and no claim says "once".
- **A new way to slip is refused.** `budgets.ensureBelowBudget` written with no `yield*` fails `make typecheck` (TS377001, `floatingEffect`) and `bun lint`.

#### (3) L18.3, the stranger's client

`StrangerApiClient.layer` still provides its own `layerApiClientTest(baseUrl)`, a second layer with a second cookie jar. Over a recording `HttpClient`, old and new alike: the two clients are different instances; after the first answers set `user=u1` and `user=u2`, the user sends only `u1` and the stranger only `u2`.

#### (4) The gate

- One old form of each kind was put back (`stage.service.ts:75`, the stranger's generator, `LlmPricePageClient.read` as a function with its callers). With all three on, `make typecheck` exits 2 with exactly those three lines. Turning one diagnostic off removes its line alone. The clean tree exits 0.
- **What each guard lets pass:**
  - `missingConcurrencyOption`: `Effect['forEach'](…)`, `(Effect.forEach)(…)` and `concurrency: n` where `n` may be `undefined`, beside what `tooling.md` lists. A `forEach` imported by name from `effect/Effect`, or held in a `const`, is refused.
  - `unnecessaryEffectGen`: `const t = yield* Tag; return t`, `yield* f(); return`, and `Effect.gen({ self }, …)`.
  - `lazyEffect`: a nested member, a parameter of type `void`, a type alias, an abstract class's member, an exported object's member, and the three forms of the finding.
- None of the three absorbs an error, and no error handling was added or removed in the range.

#### The e2e run

`make test-e2e` in the tree, three times, one after another: exit 0 each time, 23 files and 152 cases passed. The verdict did not change, and the tree is clean after.

Not judged: `runtime/app.stack.ts` as deployed (read and type-checked only, no deploy allowed), and the prose of `docs/knowledge/architecture.md` and `docs/knowledge/roadmap.md` beyond the names they state (the Intent and Rules passes' part).
