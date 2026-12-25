# The review of L12's first Shape as a plan

Rules (`opus medium`) and Design (`opus high`) over the first draft of the move of `usage`, `user` and `identity` into the chat's folders, then a second reader (`opus high`) on each finding; 543,867 tokens. Kept as it came. Each finding's decision is in `lab.md`, `## L12`.

## The answer

8 findings from 2 of 2 reviewers; 0 of a kind never deferred (contract or data-loss); second reader: 8 confirmed, 0 refuted, 0 unsettled

## Confirmed by the second reader

- R1 [rules] rule one-change-per-commit (strict) modules-layout-shape-v1.md:12 — The code commits land without the application/CLAUDE.md lines they make false. After commit 2 the settings sit in infra/settings/ while application/CLAUDE.md:75 still says 'in usage beside the unit that reads it', and :16-19 and :26-28 still give the three modules services/facade/, data/, adapters/ and .service. The instructions diff applies only after three other waiting diffs, and the plan gives no order between those and commits 1 to 3. — shown — second reader: confirmed: True. One nuance: the plan is not silent. Its lines 12, 29 and 97 state the cost, and that the lines land after the three waiting diffs, but nothing orders those diffs against commits 1 to 3. The main fix holds: the three waiting diffs first, then the move with its instruction lines, on the owner's word (lab.md:8334-8335 holds those diffs for it). I ran the instructions diff only whole, with commit 3; the cut by module was not run, and without it commits 1 and 2 leave the lines false. Drawing over the live text works only if usage-rules-v12 and user-identity-rules-v7 are redrawn too. — fix: Land the three waiting diffs before L12.1, then cut the instructions diff by module, each part in its own code commit, on the owner's yes to question 1. If the three must wait, draw the same lines over the live text.
- R2 [rules] rule one-change-per-commit; rule-loads-where-it-can-be-broken; difference-ends-in-rule-or-code (strict) modules-layout-shape-v1.md:104 — Commit 3 as cut (commit-3.diff, 11 files) is red under make doc-lint, a gate of make check: four rule files keep the filter application/*/*/data/**, which matches no file after the move. The filters can go neither in an earlier commit (they still match user's data/) nor in a later one (commit 3 would be red). — shown — second reader: confirmed: True: the 15-file form is the only green form of commit 3 that loses no rule. An earlier commit would be green but would unload four rule files from user's repository, so that route fails by lost rules, not by a red gate. The fix holds. The plan already says as much in Decision 1 and question 1, so what is left to change is its commit list (line 104), which still offers the 11-file form as the default. — fix: Make the 15-file form the only form of commit 3: the four filters go in it on the owner's yes, recorded in its message as L1.2 (86f26c6974) did; without his yes commit 3 does not land.
- R3 [rules] rule name-carries-its-role (A use case is <Verb><Object>UseCase); application/CLAUDE.md:11-12 (form) tag=decided modules-layout-shape-v1.md:22 — LlmPriceRefresher in use-cases/llm-price-refresher.use-case.ts has neither the class name nor the file name of a use case. All five neighbours take the rule's side: ask-message.use-case.ts:28, reply-to-message.use-case.ts:46, retry-message.use-case.ts:24 and title-chat.use-case.ts:24 of the chat, and register-user.use-case.ts:10 of user. L1 left the chat in the same passing state and L2 ended it. The strict clause of command-runs-in-its-use-case is met either way. — n/a — second reader: confirmed: True, as a form break the plan itself names (its line 13) and puts to the owner as question 2. The rename fix holds and is green, but only on his yes: L12 was framed as `no class renamed`, and the rename changes the span to `RefreshLlmPriceUseCase.refresh`. lab.md:8393 also lists `RefreshLlmPriceUseCase` among names with an open doubt, so question 2 should say so. On a no, the bent clause is named in the message and a Later line holds it. — fix: Take question 2 as yes and land the rename to RefreshLlmPriceUseCase in this step. On a no, the message names the clause bent and a Later line holds it.
- R4 [rules] rule name-carries-its-role (the closed list of roles in the project's instructions) (form) modules-layout-shape-v1.md:30 — The plan says Refresher leaves the closed list of roles in application/CLAUDE.md on a yes to question 2, but no diff removes it. The glossary's copy of the list does lose it, so the two would disagree and the first role an agent reads would have no unit. — shown — second reader: confirmed: True: the plan's line 30 promises an edit of application/CLAUDE.md that no diff holds, and the glossary's list would disagree with it. The fix holds: cut the whole clause (`Refresher`, it syncs its records from an outside source (`refresh`);), live lines 54-55, in the option's commit on a yes to question 2. Same finding as D2. — fix: Add the cut of the Refresher clause at application/CLAUDE.md:54 to the option's commit.
- D1 [design] design command-runs-in-its-use-case (form: the use case's name); name-carries-its-role (form) Strong modules-layout-shape-v1.md:13 — Leaving LlmPriceRefresher under that name in use-cases/ is a half-move. L1 kept class names only as a stage before L2, which replaced all three of the chat's kept names; no step follows L12 for usage. One of six use cases would break the folder's <verb>-<object>.use-case.ts form, and Refresher would stay a service role that no service holds. — shown — second reader: confirmed: True: the half-move is real, and `Refresher` would be a listed service role held only by a unit in use-cases/. The fix holds as a fourth commit on the owner's yes to question 2, not as part of the move: it renames a class and a span that L12's frame (`no class renamed`) leaves alone. It must also carry the application/CLAUDE.md cut of R4 and D2. Same subject as R3. — fix: Take the rename to RefreshLlmPriceUseCase in refresh-llm-price.use-case.ts as L12's fourth commit, in the same PR; on the owner's yes to question 2.
- D2 [design] doc Strong modules-layout-shape-v1.md:30 — The plan says Refresher leaves the closed list of roles in application/CLAUDE.md and the glossary, but the option diff edits only the glossary and the instructions diff keeps the role. After every diff, application/CLAUDE.md still opens its role list with Refresher, so the two lists disagree and a next sync command would be written as a service. — shown — second reader: confirmed: True, and a duplicate of R4: one hunk ends both. The fix holds: add the cut of the `Refresher` clause (application/CLAUDE.md:54-55 in the live file) to the option diff and put it to the owner with question 2. — fix: Add to the option a hunk of application/CLAUDE.md that drops the Refresher role, and put it to the owner with question 2.
- D3 [design] doc Strong modules-layout-shape-v1.md:12 — The application/CLAUDE.md diff cannot land with L12 alone: it applies only after the three waiting rule diffs, whose landing has no date. If L12 merges first, the file every agent loads still orders a new file of user, usage or identity into the old layout (services/facade/, .service, data/), undoing the move. — shown — second reader: confirmed: True, and the same defect as R1. That a stale file would lead an agent to undo the move is a reading of its text, not a run. The first fix holds and was run: the three waiting diffs, the globs and these lines land with L12 on one yes to question 1. The second fix is possible only at the cost of redrawing two of the waiting diffs. — fix: Ask question 1 whole: the three waiting diffs, the globs and these lines land with L12; or cut a version of these lines over 8db0a381b7 that lands with commit 3.
- D4 [design] doc one-change-per-commit: one deliverable unit of change and meaning, its tests and docs with it (strict) Worth exploring modules-layout-shape-v1.md:120 — The plan puts off to Later the lines that place a module's adapters/ and queues/ at its root (architecture.md:41 and :61, glossary.md:314 and :489, ai.md:5). usage/adapters/ was the last folder that made them true for any module, so this move makes them false everywhere and they are docs of this change. — shown — second reader: confirmed: True in its core, too wide in its cause. This move ends the last module that fits the `adapters/` wording of architecture.md:41 and :61 and glossary.md:314, so those are docs of commit 2. The `queues/` half and ai.md:5 (the chat's own assistant) have been stale since L1, not through this move, and glossary.md:489 says no such adapter stands today. The fix holds with architecture.md:41 rewrapped; ai.md:5 and glossary.md:489 can ride along as the same one-word correction or stay in Later. — fix: Edit those five places to infra/queues/ and infra/adapters/ in commit 2, which moves usage's adapters; leave the README images and the two dead roadmap anchors in Later.

## Unverified

- rules not judged: the four moved e2e files and register-user.use-case.e2e.ts were type-checked and linted but not run (Postgres is outside this pass's limits); link-check, migration-check, sh-lint and api-client-check were not run by me; the commit bodies are not written yet.
- design not judged: the e2e suites, a deploy or plan, `migration-check`, `link-check`, `sh-lint` and `api-client-check` (outside my limits); the line anchors edited in `docs/knowledge/roadmap.md`, read in the diff but not each opened; the wording of the three waiting rule diffs, only applied in turn.

## The reports

### rules

# Rules pass over the Shape of L12 (label R)

The move itself breaks no strict rule in the code. Four findings, all about what lands with it and what one file is called: R1 and R2 are strict, R3 and R4 are form.

I applied the three commit diffs in turn over 8db0a381b7 in a copy of my own. I ran the type check, lint, format check, unit project and doc lint on each commit.

| Commit | Type check, lint, format | Unit | Doc lint |
|---|---|---|---|
| 1 identity | pass | 91 files, 570 cases pass | exit 0 |
| 2 usage | pass | 91 files, 570 cases pass | exit 0 |
| 3 user | pass | 91 files, 570 cases pass | exit 1, four `unmatched-filter` |
| 3 with the rule-glob diff | not rerun | not rerun | exit 0 |

## Findings

- **R1** `modules-layout-shape-v1.md:12` — `one-change-per-commit` ("its tests and docs with it") — strict — The code commits land without the `application/CLAUDE.md` lines they make false.
  - After commit 2 the settings sit in `infra/settings/`, while `application/CLAUDE.md:75` still says "in usage beside the unit that reads it".
  - `:16-19` and `:26-28` still give all three modules `services/facade/`, `data/`, `adapters/` and `.service`. `:18-19` tells an agent that a file added to a module follows that layout.
  - The instructions diff does not apply to the live file (`git apply --check`: patch failed at `application/CLAUDE.md:4`). It applies only after the three waiting diffs, and the plan gives no order between those three and commits 1 to 3.
  - Fix: land the three waiting diffs before L12.1. Then cut the instructions diff by module, each part in its own code commit, on the owner's yes to question 1. If the three must wait, draw the same lines over the live text.
- **R2** `modules-layout-shape-v1.md:104` — `one-change-per-commit` ("green under the command that runs every gate") — strict — Commit 3 as cut (`commit-3.diff`, 11 files) is red under `make doc-lint`, a gate of `make check`.
  - `rule-loads-where-it-can-be-broken` (strict) also asks for the edit: a scope matches "only the folders the project's instructions name as its own", and no module has a root `data/` after the move.
  - `difference-ends-in-rule-or-code` puts an edit of a rule on the owner's word.
  - So the four filters land inside commit 3 on his yes, and without it commit 3 does not land. It cannot be a commit before or after: before, the filters still match `user`'s `data/`; after, commit 3 was red.
  - Commit 3's message records his word, as L1.2 did (`86f26c6974`: "on the owner's word for this step").
  - Fix: make the 15-file form the only form of commit 3.
- **R3** `modules-layout-shape-v1.md:22` — `name-carries-its-role` ("A use case is `<Verb><Object>UseCase`") and `application/CLAUDE.md:11-12` (`<verb>-<object>.use-case.ts`) — form — `LlmPriceRefresher` in `use-cases/llm-price-refresher.use-case.ts` has neither the class name nor the file name of a use case.
  - All five neighbours take the rule's side: `application/core/chat/use-cases/ask-message.use-case.ts:28`, `reply-to-message.use-case.ts:46`, `retry-message.use-case.ts:24`, `title-chat.use-case.ts:24` and `application/generic/user/use-cases/register-user.use-case.ts:10`.
  - The chat did pass through this state: L1.2 left `chat-messager.use-case.ts` and `chat-title-generator.use-case.ts`. The remodel L2 ended it, and none of those names is left. L1 is a precedent for a passing state, not for keeping it.
  - The strict clause, the one that puts the command in a use case, is met either way.
  - Fix: take question 2 as yes and land the rename in this step. On a no, the message names the clause bent and a `Later` line holds it.
- **R4** `modules-layout-shape-v1.md:30` — `name-carries-its-role` (roles are a closed list the project's instructions hold) — form — The plan says `Refresher` leaves the list in `application/CLAUDE.md`, but no diff removes it.
  - With every diff applied (code, globs, the three waiting ones, instructions, option), `git grep Refresher` over `application`, `kernel`, `docs/knowledge`, `scripts` and `.claude` still prints `application/CLAUDE.md:47`. That is `:54` in the live file.
  - The glossary's copy of the list does lose it, so the two would disagree, and the first role an agent reads would have no unit.
  - Fix: add the cut of the `Refresher` clause to the option's commit.

## What the brief asked to read hardest

**Which services run a command** (`command-runs-in-its-use-case`), judged by their methods:

| Unit | What its method does | Place |
|---|---|---|
| `LlmPriceRefresher.refresh` | two reads, a diff, two writes in a transaction it opens; called by `make llm-prices` | a command: `use-cases/` is right |
| `LlmUsageGlobalBudgetLimiter.ensureBelowBudget` | one sum and a policy check, no write | `services/` |
| `UserLlmUsageLimiter.ensureBelowLimit` | reads through the calculator and checks, no write | `services/` |
| `UserLlmUsageCalculator.getCurrent` | reads and derives, no write | `services/` |
| `LlmUsagePeriodCalculator.getCurrent` | one read and derives, no write | `services/` |
| `UserLlmUsageMeter.billTo` | inserts one usage as a step of another command's model call; no handler receives it as a request | `services/` |
| `UserReader.read` | one read | `services/` |
| `IdentityAuthenticator` | `authenticate` reads; `recognise` runs a command | decided (L6's Decision 9), not raised |

**Direction of imports** (`dependencies-point-one-way`). I listed the imports of every non-test file outside `domain/` in the three modules, and the cross-part imports of their `domain/`. None goes up the order.
- `domain/`: `user`'s model entry from `llm-usage.model.ts:4`, and `packages/schema`.
- `infra/data/`: own `domain/`, `kernel/data`, `packages/{db,schema}`, and `drizzle-orm` in `llm-usage.repository.ts`.
- `infra/adapters/` and `infra/settings/`: own `domain/`; the settings also `packages/config`.
- `services/`: own `domain/`, `infra/data/`, `infra/settings/` and other files of `services/`; `EntityOrder` of `kernel/data`; `/llm/model` in the meter; identity's service takes `user`'s two entries.
- `use-cases/`: own `domain/`, `infra/data/` and `packages/{db,schema}`; the refresher also `infra/adapters/`, as `title-chat.use-case.ts:13` does.
- No service imports `use-cases/` or `infra/adapters/`.

**Keys** (`service-key-is-unique-by-its-path`). 14 keys change. Each is the scope, the new folder and the name. My search for a repeated key in the copy printed none.

**Rules that stop loading** (`rule-loads-where-it-can-be-broken`). I ran `make review-rules` on each of the 29 moved files at its old and its new path. The lists are equal for 27. The two settings files lose `data/models.md`, `data/repositories.md` and `data/tables.md`. That is no loss of a binding rule: a setting holds no stored record, where or table, and the chat's settings load the same set. No fifth rule file names an old folder.

**Tests mirror their sources** (`files-sit-with-what-changes-with-them`). Every moved test's path mirrors its source.

## Assumed lines, by tag

- `open` — **how it is cut** (Shape `:25`). `one-change-per-commit`: a step "lands as one such commit or several". Both cuts pass once R1 and R2 are met. It needs taste.
- `decided` — **`.service` leaves** (Shape `:20`). `name-carries-its-role`: a file "takes the suffix they give that folder, which may be none"; `application/CLAUDE.md:12-13`: "a file `<name>.ts`, no suffix, the folder naming the kind". The live `:18` ("Their services are `.service`") says the reverse until R1 is met.
- `decided` — **`facade/` and the inner folders go** (Shape `:21`). `application/CLAUDE.md:12` gives `services/` files, not folders, and `files-sit-with-what-changes-with-them` leaves these folders to the project's instructions.
- `decided` — **where the refresher goes** (Shape `:22`). `command-runs-in-its-use-case` (strict) decides `use-cases/`. The name is decided too, by the form clause R3 cites, and the pick is against it: see R3.
- `decided` — **where the settings go** (Shape `:23`). `application/CLAUDE.md:13-15` puts `settings/` in `infra/`. The live `:75` says otherwise for usage, and the owner's order for the chat's layout settles it (`two-rules-pull-apart`, step 1). The line goes with R1.
- `decided` — **no `CLAUDE.md` for `usage`** (Shape `:24`). `line-earns-its-place` and `one-home-per-requirement`: no new fact, so no file.

None is `pull` or `against intent`.

## Each rule read

Rule files `make review-rules` lists for the files at their new paths:
- `always/always.md`: `two-rules-pull-apart` none; `library-facts-from-the-pinned-version` none (no library name is new); `claim-only-what-was-seen` none: the plan's check results that I reran agree.
- `always/rules-for-rules.md`: `difference-ends-in-rule-or-code` cited in R2; the others none.
- `principles/names.md`: `name-carries-its-role` R3, R4; `verb-marks-the-kind-of-work` none.
- `principles/records.md`: none (table above).
- `principles/modules.md`, `imports.md`, `module-edges.md`, `module-flows.md`: none. Entries keep their names, and `usage` and `identity` import only `user`.
- `effect/layers.md`: none. That `LlmPriceRefresher.layer` closes its client is an open roadmap item (`docs/knowledge/roadmap.md:1068`), not of this move.
- `principles/services.md`, `units.md`, `simplicity.md`, `words.md`, `comments.md`: none.
- `principles/arguments.md`, `business-rules.md`, `choices.md`, `deliveries.md`, `failures.md`, `flows.md`, `functions.md`, `steps.md`, `writes.md`: none. Bodies are unchanged but for indentation.
- `effect/errors.md`, `functions.md`, `modules.md`, `schemas.md`: none, for the same reason.
- `data/models.md`, `repositories.md`, `tables.md`: none, as they stand and as the waiting diffs reword them. No statement of a repository changes.
- `typescript/typescript.md`: none.
- `tests/backend.md`, `cases.md`, `doubles.md`, `effect.md`, `levels.md`, `source.md`, `verdicts.md`: none. No case or assertion changes, and the unit count stays 570.
- `workflow/commit-scope.md`: R1, R2. `workflow/commits.md`: none on the three subjects the plan gives; inconclusive for the bodies, which are not written. `workflow/pull-requests.md`: inconclusive, there is no PR text. `workflow/agents.md`: none.

Rule files that load on the instruction diffs:
- `rules-for-rules/set-and-loading.md`: R2. `application/CLAUDE.md` comes to 104 lines, within 120.
- `rules-for-rules/layers-and-form.md`: none on the changed lines. One old sentence the instructions diff keeps can be read two ways: "`use-cases/` import those" may or may not carry over the limit on `infra/adapters/`. The chat already reads it as allowed, so I raise no finding.
- `workflow/toolkit.md`: none. `toolkit-replays-on-the-owners-word` is planned at Shape `:11`.

`CLAUDE.md` files:
- root `.claude/CLAUDE.md`: none. The `.service` suffix stays in the closed list, with three files of `scripts/` using it.
- `application/CLAUDE.md`: R1, R3, R4.

Beyond the sources named, I opened the L1.2 commit message, the `Makefile` gates, and `principles/deployed-names.md` with `tests/checks.md`. The last two do not load on these files; no deployed name and no check's configuration changes.

My copy is at `a scratch copy`. The tree is untouched.

Not judged: the four moved e2e files and `register-user.use-case.e2e.ts` were type-checked and linted but not run (Postgres is outside this pass's limits); `link-check`, `migration-check`, `sh-lint` and `api-client-check` were not run by me; the commit bodies are not written yet.

### design

# L12 as a plan: Design pass (D)

**Verdict.** The move is sound, and I found nothing of kind `contract`. All 36 files of `application/` keep their bodies, every file lands where its like sits in the chat, and no old folder or suffix is left. Four things should change before it is built:
- D1: rename the refresher in this step.
- D2: the rename's diff misses the instruction line that defines the role.
- D3: the `application/CLAUDE.md` diff does not apply on L12 alone.
- D4: four doc passages become false because of this move and are put off to `Later`.

My copy is `a scratch copy` (`before/`, `after/`, `chain/`). I opened these beyond the quoted sources: `records.md`, `flows.md`, `names.md`, `simplicity.md`, `apps/api/usage/usage.handler.ts`, `kernel/llm/llm-usage-meter.ts`, `repos/effect/packages/effect/src/Context.ts`, the L1 and L2 merges, and branch L7's `refresh-llm-price.command.ts`.

## 1. Does anything a user, an operator or a deployed stage sees change?

No, by these checks on the copy with the three commits applied.

| What | Result |
|---|---|
| Bodies | 36 of 36 `.ts` files of `application/` in the diff are the same text once imports, keys, white space and commas are dropped |
| Span names | 104 `Effect.fn` / `withSpan` literals over application, apps, scripts, kernel, packages and runtime, tests included; `diff` is empty |
| `Context.Service` keys | 14 change, none is doubled, and each spells its file's folder. No tracked file outside `docs/tickets` and `repos` holds an old key as text, and no code of ours reads `.key`. The one reader is Effect's defect `Service not found: <key>` (`repos/effect/packages/effect/src/Context.ts`), as the plan says |
| Meter's key | `LlmUsageMeter.Class` hands its key straight to `Context.Service` (`kernel/llm/llm-usage-meter.ts:26`) and derives nothing from it |
| Lambda entries | `main: import.meta.url` in `runtime/apps/api.app.ts:76` and `workers.app.ts:26`; neither names a moved path |
| Manifests, `tsconfig`, apps, runtime, kernel, packages, scripts, `openapi.json`, the generated client | 0 files in the diff |
| Importers | apps, scripts and other modules reach the three only by `.`, `/domain` and `/testing`. A probe past the entry gets TS2882 for a moved file of each module |
| Lint zone | There is one zone, `apps/web` from `packages`. A probe importing `packages/schema` and `packages/db` is still refused by `import/no-restricted-paths`. It names no moved folder. `apps/web` importing `application/usage` is refused by TS2882 |
| Gates | type check 0; lint 0 (372 files); format 0; unit 91 files and 570 cases; `doc-lint` fails with exactly the four `unmatched-filter` errors, and passes with the globs diff |

No wiring mistake that still compiles: every `layer` body and both sides of each `Layer.provide` are unchanged.

## 2. The move against the chat

**Placement, one by one**
- `services/` limiters: same place and shape as `services/run-limiter.ts`.
- `UserLlmUsageCalculator` and `LlmUsagePeriodCalculator`: they read a repository and derive, beside the chat's `chat-context-reader.ts`. Right.
- `UserLlmUsageMeter`: beside `chat-context-summariser.ts`. The likeness is loose (the meter writes a row, the summariser writes nothing), but `Meter` is a listed service role, so `services/` is right.
- The two settings: the same form as `infra/settings/user-run-limit.ts`. L2 moved the chat's there too, from `use-cases/`.
- `LlmPriceRefresher`: `use-cases/` is right, as it orders reads, a diff and two writes in one transaction. It imports its adapter as `title-chat.use-case.ts` does. Its name is D1.
- `UserReader`: the same place and form as the chat's reader.

**Leftovers.** No `services/facade`, `.service` file, setting beside a service, test under an old path or empty folder remains under `application/`. The only old-path mentions left are `application/CLAUDE.md:16` and `:18` (D3).

**Alike among themselves.** Yes: each holds only those of `domain/`, `infra/{adapters,data,settings}`, `services/` and `use-cases/` that it has files for. The one odd file is `llm-price-refresher.use-case.ts`.

**No `controllers/`.** Right. `records.md:15` defines an aggregate as two or more kinds of record, and `one-unit-per-actor-and-aggregate` applies to an aggregate. The plan does not say who serves an actor's reads today:
- in usage, `UserLlmUsageCalculator.getCurrent`, called by `apps/api/usage/usage.handler.ts:11`, and its read filters by `userId`, so the strict clause holds;
- in user, nobody: `UserReader.read` serves `identity`, not an actor;
- in identity, `IdentityAuthenticator`.

A `UserLlmUsageController` would only pass the call through. I do not propose it.

**Missing files.** None. The 29 renames, the `domain/` folders and 11 other files cover all of `git ls-files` for the three modules. Those 11 are the three `index.ts`, the `__tests__/testing/` files, and `user`'s use case with its two suites; all fall under the plan's "They stay".

**Design claims.** No unit is new, so there is no `git grep` per new unit to run, and no service is renamed by the three commits. No library construct is built by hand by the move.

## 3. The two questions for the owner

**Question 1 (globs and `application/CLAUDE.md`): yes, but ask it whole.**
- A no on the globs keeps `make doc-lint` red, so commit 3 cannot land.
- A no, or a delay, on `application/CLAUDE.md` leaves a file that tells the next agent to add `.service` files under `services/facade/`.
- As drawn, that second diff cannot land with L12 alone (D3).

**Question 2 (the rename): yes, and in this step.** Leaving the name is a half-move. L1 did keep class names (`chat-messager.use-case.ts`, `chat-replier.use-case.ts`, `chat-title-generator.use-case.ts`), but as a stage before L2, which replaced all three with `ask-message`, `reply-to-message`, `retry-message` and `title-chat`. No step follows L12 for `usage`, so "as L1 did" would make L1's middle state the final one.

| Option | Cost |
|---|---|
| Keep the name in `use-cases/` | 0 files now; one of six use cases breaks the folder's `<verb>-<object>` form; `Refresher` stays a service role that no service holds; the rename returns as `Later` work |
| Rename | 8 files, +57 −49, plus the role's line in `application/CLAUDE.md`; one span name changes, which nothing under `runtime/`, `kernel/`, `packages/` or `apps/` names |
| `services/llm-price-refresher.ts` | against the strict clause of `command-runs-in-its-use-case` |

The plan's worry about L7 is small: a three-way merge of the renamed script with branch L7's version gives 0 conflicts.

## 4. Candidates

### D1. Rename the refresher as the step's fourth commit — Strong
`modules-layout-shape-v1.md:13`, `:30`
```ts
// before: use-cases/llm-price-refresher.use-case.ts
export class LlmPriceRefresher extends Context.Service<…>
// after: use-cases/refresh-llm-price.use-case.ts
export class RefreshLlmPriceUseCase extends Context.Service<…>
```
- **Scenario:** the owner lists the six use cases and sees five commands and one agent noun.
- **Lost without it:** the folder no longer lists the system's commands by name, which is the Purpose of `command-runs-in-its-use-case` ("a command is found by its name").
- Keep it a commit of its own, so commit 2 stays a pure move.

### D2. The rename must also end the `Refresher` role — Strong
`option-refresh-use-case-name-v1.diff` edits the glossary's list of roles, not `application/CLAUDE.md`. With every diff applied, `Refresher` is still at line 47 of that file.
```diff
- - Service roles after `Controller` and `Repository`, first yes wins: `Refresher`, it syncs its
-   records from an outside source (`refresh`); `Limiter`, another module …
+ - Service roles after `Controller` and `Repository`, first yes wins: `Limiter`, another module …
```
- **Scenario:** an agent adds a second sync, reads "first yes wins: `Refresher`" and writes a service for a command.
- **Lost without it:** the glossary and the instruction file give two different closed lists.

### D3. Make the instruction diff land with the move — Strong
`modules-layout-shape-v1.md:12`, `:29`. On the tree after commit 3, `git apply --check modules-layout-instructions-v1.diff` fails. It applies only after the three waiting diffs (L11, L4, L6).
```text
before: commit 3 lands; CLAUDE.md follows "once the three waiting diffs land", no date
after:  one question: the three waiting diffs, the globs and these lines land with L12,
        or a cut of these lines over 8db0a381b7 lands with commit 3
```
- **Scenario:** L12 merges first, and the next agent adds a file to `user` "following its module's layout" as `services/facade/x.service.ts`.
- **Lost without it:** the layout the owner ordered is undone by the instruction every agent loads.

### D4. Take the root-level `adapters/` lines out of `Later` — Worth exploring
`modules-layout-shape-v1.md:118-120`. After L1, `usage/adapters/` was the last folder that made these lines true for any module. This move makes them false everywhere, so they are docs of this change (`one-change-per-commit`: "its tests and docs with it").
```diff
- a module's `queues/` and `adapters/`
+ a module's `infra/queues/` and `infra/adapters/`
```
- **Places:** `architecture.md:41`, `:61`; `glossary.md:314`, `:489`; `ai.md:5`. The README images (`roadmap.md:1000`) and the two dead anchors (`roadmap.md:1013`, `:1121`) can stay in `Later`.
- **Lost without it:** the map's diagram and the glossary's **Adapter** entry name a folder no module has.

## 5. Small notes, no change asked
- At git's default `-M`, 26 of the 29 renames show as renames. The three re-indented files show as delete and add, so commit 2's message should name `-M40%`, as the plan's visible check does.
- Decision 5 would read better with the names of who serves the actor's reads (section 2).

Not judged: the e2e suites, a deploy or plan, `migration-check`, `link-check`, `sh-lint` and `api-client-check` (outside my limits); the line anchors edited in `docs/knowledge/roadmap.md`, read in the diff but not each opened; the wording of the three waiting rule diffs, only applied in turn.

