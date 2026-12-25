# The review of L7’s Shape, third revision

The whole result of the workflow `review-l7-shape-v3`, run on 2026-12-25 over `scripts-shape-v3.md` and `scripts-shape-v3.diff` at `1b3e00b3bf`, its range what the third revision changes against the reviewed second and what the move over today’s tree could have broken: three `reviewer` agents (Rules on `opus medium`, Design and the second reader on `opus high`), 369,730 tokens, 84 tool calls, about 10 minutes. Home and temp paths are replaced by placeholders. What the main session decided on each finding is in `lab.md`, L7’s Notes.

## Summary

4 findings from 2 of 2 reviewers; 1 of kind data-loss; second reader: 4 confirmed, 0 refuted, 0 unsettled

## The finding of a loss of data

- D1 [design] data-loss docs/tickets/2026-12-22-1158_chat-domain-unions/research/l7/scripts-shape-v3.diff:2715 — `ensureHoldsNone(tree, worktrees)` compares paths by `Str.startsWith`, but git lists a worktree in the letter case it was added with. On a case-insensitive disk a tree holding a worktree listed under another case passes the check, and the reset and removal take the inner worktree and its uncommitted files too. HEAD does the same (scripts/worktree/worktree-policy.ts:46), but the Shape's line 188 claims git's paths are canonical. — shown — second reader: confirmed: Git keeps the letter case a worktree was added with, so `ensureHoldsNone` misses a nested tree spelled otherwise, and its uncommitted files are deleted. HEAD already does this; the plan keeps it while line 188 claims the paths are canonical. The fix holds: with `fs.realPath` over each entry's `tree` in `WorktreeService.list` (NotFound keeps the printed path), the same set-up is refused with exit 1 and the inner files stay; `tsc -b scripts` is clean and 112 unit cases pass. No existing case covers it, so a case whose list spells the inner tree otherwise must be added. — fix: In `WorktreeService.list`, pass each entry's `tree` through `fs.realPath`, keeping the printed path on NotFound, so every comparison is of canonical paths. Add a case whose list spells the inner tree otherwise than the folder. Built in a copy: types pass, 112 unit cases pass.

## The other findings, each confirmed by the second reader

- R1 [rules] message claim-only-what-was-seen (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l7/scripts-shape-v3.md:15 — The Shape compares two different measurements of the buildPortBase property: '15 of 20 ... none' is the property's case run alone, while 'Red in 20 of 20 runs at each edge' is the whole test file with the two new table rows. Run alone, the redrawn property is red in 20 of 20 runs at the lower edge but only 9 of 20 at the upper one, so the row taken: [3019] is what holds the upper edge steadily. Line 223 repeats it by naming the step one shorter 'at either edge' as the property's break. — shown — second reader: confirmed: The 20 of 20 belongs to the whole file. The redrawn property alone always catches the lower edge and catches the upper one in about half the runs (11/20 here, 9/20 in the finding); the row `taken: [3019]` is what always catches the upper edge. The proposed fix holds: correct the wording at lines 15 and 223 and in commit 2's message, and leave the test as drawn. Line 223 does list the two rows before its 'Break:', so there it is imprecise rather than false. — fix: At line 15 say that the 20 of 20 is the whole file and that the two rows hold each edge; at line 223 give the edge break to the rows. Do not claim it for the property in commit 2's message. The test itself stays as drawn.
- D2 [design] behaviour docs/tickets/2026-12-22-1158_chat-domain-unions/research/l7/scripts-shape-v3.diff:2699 — `listed.tree === tree` refuses a linked worktree that git does list, when git holds its path in another letter case than the disk: the text says it is "no folder git lists", and its advice (`git worktree repair <path>`) changes nothing. HEAD's code removes such a tree. The Shape's line 188, "Git prints canonical paths, so an entry's `tree` equals `fs.realPath(dir)`", is false. — shown — second reader: confirmed: This is a regression of the plan against HEAD: `listed.tree === tree` refuses a tree git does list, whichever spelling is typed, and the advised `git worktree repair` does not help. It fails safe, as nothing is destroyed. Line 188's 'Git prints canonical paths, so an entry's `tree` equals `fs.realPath(dir)`' is false for letter case. The fix in `list` holds: the fixed copy removed the same tree with exit 0. — fix: The same step in `list` as D1, after which this tree was removed with exit 0. Correct line 188 of the Shape: git resolves symlinks but keeps the letter case it was given.
- D3 [design] behaviour docs/tickets/2026-12-22-1158_chat-domain-unions/research/l7/scripts-shape-v3.diff:2626 — `other.tree !== tree` counts the tree itself as another one where git lists it in another letter case, so a rerun of `make worktree` moves the tree's own PORT_BASE by a step, though a rerun is documented as safe to repeat. HEAD does the same (scripts/worktree/worktree.service.ts:144). — shown — second reader: confirmed: `other.tree !== tree` counts the tree itself as another one when git lists it in another letter case, so a rerun moves its own PORT_BASE. HEAD already does this and the plan leaves it. The one fix in `list` holds here too, because `git rev-parse --show-toplevel` printed the disk's spelling even from a shell in the other one, so the compared `tree` and `here` need no change. — fix: The same step in `list` as D1.

## How each verdict was reached

- **R1: confirmed.** Ran `bun --bun vitest run --project unit scripts/__tests__/worktree/worktree-setup.test.ts`, 20 runs per body, in a scratch copy of HEAD with scripts-shape-v3.diff applied. Property alone (`-t "keeps a step from every base taken"`): right body red 0/20; lower edge one shorter (`minimum: base - portStep + 2`) red 20/20; upper edge one shorter (`maximum: base + portStep - 2`) red 11/20. Whole file: 20/20 at each edge. In the last upper-edge run the only failure was the row `taken [3019]` ('1 failed | 14 passed'), with the property green. The shaper's v3-runs/port-property.txt says it itself: 'its whole test file run 20 times under each body', then 'Before, with the property as the second revision drew it, its case alone, 20 runs a body'. Shape line 15 sets the two figures side by side ('red in 15 of 20 runs ... Red in 20 of 20 runs at each edge') without naming the difference.
- **D1: confirmed.** Scratch repository on this case-insensitive disk (git 2.54.0, `nested/` ignored, `reset` only prints). `git worktree add -b oP ../wt-P; git worktree add -b iP ../WT-P/nested/in; echo x > ../wt-P/nested/in/untracked`. Git lists `<s>/Case/wt-P` and `<s>/Case/WT-P/nested/in`. Plan's code, `bun <copy>/scripts/main.ts remove-worktree --dir ../wt-P --yes`: `RESET of <s>/Case/wt-P ... floci=1`, `Removed <s>/Case/wt-P; its branch oP stays`, exit 0. The inner folder with its untracked file is gone and its entry is `prunable gitdir file points to non-existent location`. HEAD's code gave the same result. Control with one spelling: refused, `holds the worktree <s>/Case/wt-c/nested/in`, exit 1. Neither the Shape's Later list, lab.md's `## Later` nor the v1 review mentions letter case.
- **D2: confirmed.** Scratch repository with the folder `Case` on disk: `git worktree add -b b1 ../../case/wt-a`, which git lists as `<s>/case/wt-a`. Plan's code, `remove-worktree --dir ../wt-a --yes`: `<s>/Case/wt-a is no folder git lists as a linked worktree: ...`, exit 1. The same after `git worktree repair ../wt-a`, and the same with `--dir ../../case/wt-a`, the spelling git lists. HEAD's code on a tree added the same way: `Removed <s>/Case/wt-b`, exit 0.
- **D3: confirmed.** Scratch trees added as `../../case/n<v>`, folder `<s>/Case/n<v>`, `create-worktree --app app --name <v>` run twice in each. Plan's code: PORT_BASE=3010, then 3020. HEAD's code: 3010, then 3030 (3020 was held by the tree before it). Fixed copy: 3010, then 3010. Repeated from a shell standing in the `case/` spelling: plan 3040 then 3050, fixed 3040 then 3040. A rerun is documented as safe: docs/knowledge/tooling.md:359 'Every step is safe to repeat, so a rerun finishes a run that stopped midway'; Shape line 105 'A rerun stays safe'.

## Not judged, as each pass says

- rules not judged: commit bodies and the PR text, which are not written yet; every other file of the diff was judged.
- design not judged: `v3-commits/commit-1.diff` to `commit-11.diff` as separate states (read only by search, for where the redrawn units land); `docs/knowledge/{aws,tooling}.md`, `Makefile`, `scripts/CLAUDE.md` and `runtime/app.stack.ts` only for statements the redraw could make false, not for their wording; the text of `usage-rules-v12.diff` and `user-identity-rules-v7.diff`, not opened, as the Rules pass owns them.

## Report: rules

**Rules pass (R), the third revision of the `scripts/` Shape, step L7 of `chat-domain-unions`, over `1b3e00b3bf`**

The delta v3 makes against v2 breaks no rule in code, tests or docs. There is one finding, on the Shape's own text: a comparison of two different measurements. It changes no code.

### Finding

- `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l7/scripts-shape-v3.md:15` (repeated as the property's break at `:223`) — `claim-only-what-was-seen` — strict — the text compares two different measurements.
  - **The mix:** "15 of 20 … none" was the property's case run alone. "Red in 20 of 20 runs at each edge" was the whole test file run, with the two new table rows in it. `v3-runs/port-property.txt` says so; the Shape does not.
  - **What the property does alone:** I ran it 20 times a body. The right body was red 0 times, the lower edge one shorter 20, the upper edge one shorter 9. At the upper edge the row `taken: [3019]` is the steady check. The property still misses that break in about half its runs.
  - **Shown:** in my copy, `bun --bun vitest run --project unit scripts/__tests__/worktree/worktree-setup.test.ts -t "keeps a step from every base taken"`, 20 runs a body.
  - **Fix:** at `:15` say the 20 of 20 is the whole file and that the rows hold each edge; at `:223` give the edge break to the rows. The commit 2 message should not claim it for the property. The test stays: rows and property together meet `test-checks-a-requirement`.

### The delta, checked and kept

- **`verb-marks-the-kind-of-work`, in today's text and L11's:**
  - Every `ensure…` v3 draws answers nothing: `ensureStage`, `ensureLinked`, `ensureOutside`, `ensureUnlocked`, `ensureHoldsNone`, `ensureClean`, `ensureKind`, `ensureNameFree`, `ensureSuccess`.
  - `buildGitDirs`, `buildLinked` and `buildPortBase` are pure. `getRemovable` reads one named worktree and fails where there is none.
- **`effect-module-for-the-shape`:**
  - `Effect.fromOption(option, onNone)` exists at the pin (`repos/effect/packages/effect/src/Effect.ts:2006`), and the repositories call it the same way.
  - `Array.isArray` in the spawner fake stays: with `Arr.isArray`, `tsc -b` fails with TS18047 and TS2339, as it does not narrow a `ReadonlyArray`.
- **`method-applies-its-own-rules`:** `remove` calls `getRemovable(dir)` itself, and `testE2e` checks its stage's kind itself.
- **`absence-spelled-by-its-kind`:** `branch`, `lock` and the lock's `reason` are `Option`s, each a legitimate absence.
- **`parameters-readable-at-the-call`:** `ensureOutside(tree, here)` has two strings, but it is an equality check. It fails only when they are equal, so a swap gives the same result, which the Applicability allows.
- **`one-change-per-commit`:**
  - All eleven diffs apply in turn over HEAD. At each, `tsc -b --force`, `bun lint`, `bun fmt --check`, `make doc-lint` and the unit tests of `scripts` pass in my copy (91 tests at c1, 112 at c11).
  - Each of the six `roadmap.md` anchors changes in the commit that shifts it.
  - I found no doc comment, `scripts/CLAUDE.md` line or `tooling.md` line false at its own commit.
- **Docs hunks:** no mention of a removed unit is left in the final tree outside the tickets.
- **The Shape's other claims:** the library and code lines it cites land, its size totals and commits table match `numstat`, and `wrong-bodies.txt` holds 54 `RED` lines.
- **Note, not a finding:** the Shape names `commits/` and `runs/` (`:1`, `:15`, `:193`, `:278`, `:330`), while the kept folders are `v3-commits/` and `v3-runs/`.

### `Assumed:` lines

- **`open`** — the options type `SetUpOptions` (Shape `:231`, which tags it `decided`). I found no line that settles an options type's name. The Shape cites one neighbour, `PutOptions` (`packages/aws/s3/s3.client.ts:20`), and a form choice needs two. It needs taste only; the pick breaks nothing.
- **`decided`** — `drift` without `APP_MODE` (`:229`): `minimal-inside-each-unit`. Alchemy's `Alchemist/Drift.ts` says of drift "so the stack's program never runs". This is by reading; no run was made.
- **`decided`** — `remove` takes the folder and answers the tree (`:230`): `method-applies-its-own-rules`, "the method applies those rules itself and relies on no other call having run first".
- **`decided`** — `WorktreeGitDirs` stays an interface (`:232`): a form choice with two agreeing neighbours, `ChatContextCut` (`application/core/chat/domain/chat-context/chat-context-cutter.ts:10`) and `UserMessageParts` (`application/core/chat/domain/message/message-factory.ts:15`). The line of `.claude/CLAUDE.md` "a model a `Schema` class, a `Model.Class` or a union" binds a model; this is a value computed and passed on. The owner's part 363 leaves settled Shapes outside `application/` as written.

None is `pull` or `against intent`.

### Rule files, each read whole

- `always/always.md`: the finding above (`claim-only-what-was-seen`).
- `always/rules-for-rules.md`: none.
- `deploy/deploy.md`: none.
- `effect/errors.md`, `effect/functions.md`, `effect/layers.md`, `effect/modules.md`, `effect/schemas.md`: none in each.
- `principles/arguments.md`, `principles/business-rules.md`, `principles/choices.md`, `principles/comments.md`, `principles/deliveries.md`, `principles/deployed-names.md`, `principles/failures.md`: none in each.
- `principles/flows.md`, `principles/functions.md`, `principles/imports.md`, `principles/module-edges.md`, `principles/module-flows.md`, `principles/modules.md`, `principles/names.md`: none in each.
- `principles/records.md`, `principles/services.md`, `principles/simplicity.md`, `principles/steps.md`, `principles/units.md`, `principles/words.md`, `principles/writes.md`: none in each.
- `rules-for-rules/layers-and-form.md`, `rules-for-rules/set-and-loading.md`: none in each, on the `scripts/CLAUDE.md` hunks.
- `tests/backend.md`, `tests/cases.md`, `tests/checks.md`, `tests/doubles.md`, `tests/effect.md`, `tests/levels.md`, `tests/source.md`, `tests/verdicts.md`: none in each.
- `typescript/typescript.md`: none.
- `workflow/agents.md`, `workflow/toolkit.md`: none in each.
- `workflow/commit-scope.md`: none for whole and green. Inconclusive for the reading order in each body, as no commit message is written yet.
- `workflow/commits.md`: inconclusive beyond the subjects the commits table drafts, for the same reason.
- `workflow/pull-requests.md`: inconclusive, as there is no PR yet.
- `.claude/CLAUDE.md`, `scripts/CLAUDE.md`, `runtime/CLAUDE.md`: none in each.

The rule diffs not yet landed: in L11's, I checked the hunks that load on `scripts/` and found no conflict. Those of L4 and L6 edit only `data/repositories.md`, `application/CLAUDE.md` and `kernel/CLAUDE.md`, which bind nothing here.

### Not run

`make check` as a whole, the unit tests outside `scripts` (the Shape's 554 to 575 are read from `v3-runs/`), the other wrong bodies, the e2e, and every command that touches a stage, a worktree or a container. My scratch copy is left at `<a temp dir>`. The worktree under review is unchanged.

Not judged: commit bodies and the PR text, which are not written yet; every other file of the diff was judged.

## Report: design

### Design pass over L7's third revision (`scripts-shape-v3`)

**Verdict.** The redraw keeps every protection the second revision had. `remove` runs the whole of `getRemovable` again and does not trust the first pass. One premise of the Shape is false, and it was there before this revision: "Git prints canonical paths, so an entry's `tree` equals `fs.realPath(dir)`" (Shape, line 188). On a case-insensitive disk (macOS, the owner's) git keeps the letter case it was given at `git worktree add`. Three comparisons rest on that premise. One of them lets a tree be removed together with the worktree it holds. One four-line change in `list` fixes all three.

How I worked: a copy of HEAD without `repos/`, with the whole v3 diff applied there. `tsc -b scripts` printed no error, `bun lint scripts` found no problem, and the unit suite gave `112 passed (112)`. I drove the real commands against a scratch repository of mine whose `reset` only prints. `<s>` below is that repository's folder.

### Findings

- **D1 (data loss)** `scripts-shape-v3.diff:2715` (`ensureHoldsNone(tree, worktrees)`, comparing at `:2251` by `Str.startsWith`) — the nested-worktree check misses a worktree git lists under another letter case — tree `<s>/wt-d`, ignored folder `nested/` (as `.claude/worktrees` is ignored here), inner tree added as `<s>/WT-D/nested/in` and holding an untracked file → `RESET of <s>/wt-d`, `Removed <s>/wt-d`, exit 0, and the inner tree and its file are gone — shown. HEAD does the same (`scripts/worktree/worktree-policy.ts:46`), so the revision does not add it. Its line 188 vouches for the opposite, though. Fix: C1.
- **D2 (behaviour, new against HEAD)** `scripts-shape-v3.diff:2699` (`listed.tree === tree`) and Shape line 188 — a linked worktree that git does list is refused as "no folder git lists" — tree added as `../case/wt-Case2`, where the folder on disk is `Case` → `WorktreeNotFoundError`, exit 1. HEAD's code removed such a tree with exit 0. The text's own advice does not help: after `git worktree repair` the list still says `case/` and the refusal stays. By reading, the pick without `DIR` would offer this tree and then refuse it. Nothing is lost, but the person has no way out through the command. Fix: C1, and correct line 188.
- **D3 (behaviour, at HEAD too)** `scripts-shape-v3.diff:2626` (`other.tree !== tree`; HEAD `scripts/worktree/worktree.service.ts:144`) — a rerun of `make worktree` in such a tree counts the tree's own `.env` as another tree's, though the docs say every step is safe to repeat — `create-worktree --name four` run twice in `<s>/Case/n4`, listed as `case/n4` → `PORT_BASE=3020`, then `3030` — shown on the plan and on HEAD. Fix: C1.

How likely this is today: all 13 worktrees of this repository are listed under one spelling, `<the main checkout>`, so none I can see is hit now. It takes one `git worktree add` with an absolute path typed in another case.

### Changes to the shape

### C1. `list` answers canonical paths — Strong — `scripts-shape-v3.diff:2589`

Before:

```ts
Effect.fromOption(WorktreeState.buildLinked(printed), () => '…').pipe(Effect.orDie),
```

After, one more step in the same pipe:

```ts
Effect.flatMap(
  Effect.forEach((worktree) =>
    fs.realPath(worktree.tree).pipe(
      // An entry whose folder is gone keeps the path git printed.
      Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeed(worktree.tree)),
      Effect.map((tree) => new Worktree({ ...worktree, tree })),
    ),
  ),
),
```

I built it in a second copy. Types pass and the suite stays at 112 passed. The tree listed as `case/wt-Case2` is removed. The outer tree is refused with `holds the worktree <s>/wt-g/nested/in`. The rerun keeps `PORT_BASE=3020`. The signature does not change, as `ProgramError` already holds `PlatformError`. It needs one case per symptom, with a list spelled otherwise than the folder. A Linux CI cannot make such a folder by case, but a list that names the tree through a symlinked parent gives the same mismatch on both.

I propose no other change. The one other candidate, `getMain` called for its refusal alone, is already on the Shape's Later list.

### What was asked, answered

**`getRemovable`, each case driven for real.** No refusal printed `RESET`.

| `--dir` | Result |
|---|---|
| a folder inside a listed tree | `WorktreeNotFoundError` text, exit 1 |
| a file inside a tree | git's `cannot change to …: Not a directory`, exit 128 |
| another repository's linked tree | `WorktreeNotFoundError` text, exit 1 |
| another repository's main tree, this main tree, a folder in it, an empty value | "is the main tree", exit 1 |
| a missing folder | `WorktreeNotFoundError` text, exit 1 |
| a folder in no repository | git's `not a git repository`, exit 128 |
| the tree the command runs in: `.`, a trailing slash, another letter case | "is the tree this command runs in", exit 1 |
| a symlink to a tree, a trailing slash, `/tmp` for `/private/tmp`, another letter case in `--dir` | resolved to the right tree, which is reset and removed |
| a tree git itself lists in another letter case | D2 |

- **Folding `ensureListed` in:** no check was dropped. `remove` calls `getRemovable(dir)`, so its second pass reads git's list again and finds the entry by the same lookup. On a real terminal, a tree locked during the prompt was refused with its reason `late`, and a tree given an untracked file during the prompt was refused as uncommitted work, neither with a reset. A branch switched during the prompt was reported as the new one.
- **`ensureNameFree` answers nothing:** neither caller reads a value. `AlreadyExists` still runs the check again. A file at the link's path is refused before the rename. A taken branch name and a detached HEAD each exit 128 with no link and no `.env`.
- **`ensureSuccess` answers nothing:** both callers, `run` and `read`, still fail with the child's code (git's 128 came through both). `run` is `Effect<void, ProgramError>` through `ensureSuccess`'s own `Effect.asVoid`.
- **`ensureStage` answers nothing:** `setUp` builds `stage` once, checks that value and writes that value. No stale one exists.
- **The property on `buildPortBase`:** it holds the code's rule, at least a step from each base taken and at least a step past the main tree's. The two rows are the edges: 3001 and 3019 are each nine from 3010. "The first free one" is held by the table alone, which is enough. The Shape's "20 of 20 at each edge" is the whole test file, rows included. The property alone went red in 6 of 6 runs at the lower edge and 4 of 6 at the upper one, so the row is what pins the upper edge. No change is needed.
- **`refresh-llm-price.command.ts`:** two hunks, the import and the provider. The refresh, its layers and its output are as L4 left them. With no `.alchemy/app.env` it prints the one sentence and exits 1, where HEAD prints a `PlatformError` with a stack trace. That is Decisions 7 and 10 and nothing more.
- **`docs/knowledge/roadmap.md` and the six anchors:** the six are there, and no `path:line` anchor into a file this step edits is left in `docs/knowledge`, `.claude`, `scripts` or `runtime`. The Shape's second visible check prints nothing.
- **`Assumed:` on `WorktreeGitDirs`:** the pick is right. Part 363 (`lab.md:7063`) leaves the settled Shapes "as written", and the built chat keeps interfaces for values computed and passed on (`chat-context-cutter.ts:10`, `message-factory.ts:15`). A class would add a constructor call in `buildGitDirs` and in each test's fixture, and a check of two strings that `Option.all` already proves present.

### The three claims

- **Neighbours:** the units redrawn since the second revision follow theirs. The policy's checks answer `Result<void, …>` as `run-limit-policy.ts:10` does. An absence fails by `Effect.fromOption`, as at `worktree.service.ts:134` and `:140`. No divergence.
- **No existing unit with a new unit's purpose:** `git grep -lwE "(class|type|interface|readonly|const) <name>" HEAD -- '*.ts'` for each of `ProgramError`, `AppEnvMissingError`, `WorktreeNotFoundError`, `WorktreeLockedError`, `SetUpOptions`, `WorktreeGitDirs`, `buildGitDirs`, `buildLinked` and `ensureUnlocked`. Only `ProgramError` prints anything: `stage.service.ts` and `worktree.service.ts`, the two local copies row 6 folds into one. `git grep -nE "class \w*(NotFound|Locked|Missing)\w*Error" HEAD -- '*.ts'` printed nothing in that copy. That second search is weaker than it looks, as `WorktreeEnvMissingError` and `StageMissingError` exist at HEAD and it missed them; I read both, and neither has a new error's purpose.
- **Names of module services:** none is new or renamed. `WorktreeService`, `StageService` and `ProgramService` stay, already a roadmap item.

### Not run

`make check`, the e2e run, any Alchemy or docker command, and a price refresh with a real `.alchemy/app.env`. The eleven commits were not applied one by one; the main session's check stands for that. My scratch copies stay in `<a temp dir>`. The worktree under review is clean.

Not judged: `v3-commits/commit-1.diff` to `commit-11.diff` as separate states (read only by search, for where the redrawn units land); `docs/knowledge/{aws,tooling}.md`, `Makefile`, `scripts/CLAUDE.md` and `runtime/app.stack.ts` only for statements the redraw could make false, not for their wording; the text of `usage-rules-v12.diff` and `user-identity-rules-v7.diff`, not opened, as the Rules pass owns them.

