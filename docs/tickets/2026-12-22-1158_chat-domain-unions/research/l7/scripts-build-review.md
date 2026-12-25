# L7's build, reviewed: `scripts/`, twelve commits (`L7.5` to `L7.16`)

Run on 2026-12-25 over `81c772b3ba..b53f71704f` as the workflow `review-l7-build`: Intent (`opus medium`), two Hunt reviewers (`opus high`: the worktree's removal; the stage commands), Rules (`opus medium`), Design (`opus high`), then a second reader (`opus high`) on each behaviour finding. 6 agents, 1,351,407 tokens, 186 tool calls, about 11 minutes. Everything below is the agents' own account; what the main session ran itself is in the step's Notes.

## The count

26 findings from 5 of 5 reviewers; 10 of kind data-loss; 19 read by a second reader: 19 confirmed, 0 refuted, 0 unsettled

## Findings of kind data-loss

- HW1 [hunt-worktree] data-loss regression of L7.8 and L7.9 scripts/worktree/worktree.service.ts:141 — After the real-path fix, two entries of git's list can resolve to one tree, and `getRemovable` (line 238) takes the first. It happens when a worktree folder was deleted by hand and its name became the readable link of another tree: git still lists the dead entry, not as prunable. The branch, commit and lock are then the dead entry's: the report advises `git branch -D` of an unrelated branch with unmerged work, a detached tree's report names the wrong commit, and a locked tree is reset before git refuses it. The wrong branch is a regression: the base's code named the right one. It needs the dead path to sort before the live one. — shown — second reader: confirmed: Two of git's entries can resolve to one real path, and `Arr.findFirst` takes the dead one. The wrong branch in the `git branch -D` advice is a regression of L7.8 and L7.9. The locked tree being reset is not a regression, as the base did it too, but it defeats the check L7.9 added. The fix holds (`fs.lstat`; a printed path that is itself a link keeps that path): in a fixed copy the report named `wt/feature`, the locked tree was refused with exit 1 before the reset, the nested letter-case tree was still refused, and the unit cases of real paths stayed green. It needs a case with two entries, the first through a sibling link. — fix: In `list`, an entry whose printed path is itself a link keeps that path, as one whose folder is gone does (`fs.lstat`, `isLink`, else `fs.realPath`). Built in a scratch copy: the locked tree is refused, the report names `wt/feature`, the letter-case cases still hold, 81 worktree cases pass. Add a case whose list holds two entries, the first through a sibling link.
- HW2 [hunt-worktree] data-loss pre-existing scripts/worktree/worktree-policy.ts:52 — A tree moved by hand and repaired as the command's own refusal advises (`git worktree repair <path>`, worktree.model.ts:51) still holds its nested worktree, which git lists at the old, missing path. `ensureHoldsNone` passes, and the reset and removal delete the nested worktree with its uncommitted files, exit 0. The base's code does the same. — shown — second reader: confirmed: After a move by hand and a repair of the outer tree alone, the inner worktree and its uncommitted files are deleted. The base deletes them too, but HEAD's new not-found sentence (worktree.model.ts:51) is what now leads a person to that half repair. The small fix holds: say to repair each worktree the moved tree holds too, which was run and makes the check refuse. The walk of the disk for `.git` files was not built. — fix: Make the not-found sentence say to repair each worktree the moved tree holds too. In full: before the reset, look on disk for another `.git` file under the tree whose `gitdir:` points into this repository, and refuse with `WorktreeNestedError`; its cost is a walk of the tree.
- HW3 [hunt-worktree] data-loss rare: the folder must become a link within the prompt scripts/worktree/worktree.service.ts:227 — `remove` resolves the confirmed path again. If the folder itself is replaced by a link to another tree while the prompt waits, that other tree is reset and removed, not the one the person confirmed, and the report names the first one's branch. — shown — second reader: confirmed: `remove` resolves the confirmed path again, so a folder replaced by a link during the prompt sends the reset and the removal to another tree. The base reset that other tree but did not delete it, so HEAD is worse here, though the case is very rare. The fix holds: with `remove` refusing where the resolved tree differs from the path it was handed, the same run ended with exit 1, no reset and both folders kept. `remove`'s doc must then ask for a real path. — fix: `remove` refuses where the tree it resolves differs from the real path it was handed, with a case for it.
- HW4 [hunt-worktree] data-loss narrow window scripts/worktree/worktree.service.ts:268 — A commit made in a detached tree while its reset runs is not met by git, as the tree is clean. The removal succeeds and the report names the commit read before the reset, so the newer commit has no name. The doc at line 98 says a change during the reset is met by git alone. — shown — second reader: confirmed: A commit made during the reset leaves the tree clean, so git removes it and the report names the older commit. The doc's sentence is false for this change. This is the same fault as D2. The fix holds: reading the tree again after the reset and reporting that made the report name the new commit (`c4ba91b...`). — fix: Read HEAD and the branch again after the reset, just before git's removal, and report those; or correct the doc comment.
- HW6 [hunt-worktree] data-loss pre-existing, needs two rare conditions scripts/worktree/worktree.service.ts:268 — With `core.ignorecase=false` on a disk that ignores case, a tree git lists in another letter case passes the checks and is reset, then `git worktree remove` refuses the disk's spelling as `not a working tree`: the stage is gone and the tree is kept. The base's code does the same. — shown — second reader: confirmed: It is true and older than the range, and it needs a setting git does not write by default on such a disk; the stage is lost and the tree is kept. Handing git the path it printed works in git, but `list` drops that path, so `Worktree` would have to carry both spellings. The cost looks larger than the case is worth, so it fits an entry in Later. — fix: Hand git's removal the path git printed for the tree.
- HW7 [hunt-worktree] data-loss nit: no submodule in this repository scripts/worktree/worktree.service.ts:247 — A tree with an initialised submodule passes every check and is reset, and only then does git refuse to remove it. This repository tracks no `.gitmodules` outside `repos/`, so nothing is hit today. — shown — second reader: confirmed: It is true, older than the range, and cannot happen in this repository today. No code change is needed. One line in docs/knowledge/tooling.md would be enough, as its list of the trees git would keep (the main tree, a locked one, uncommitted work, a folder git does not list) reads as complete. — fix: None now, or one line in `docs/knowledge/tooling.md`, whose list of what the command refuses before the reset reads as complete.
- HS1 [hunt-stage] data-loss nit scripts/worktree/worktree.service.ts:266 — The removal's reset empties MAKEFLAGS but not GNUMAKEFLAGS, which GNU Make 4.x also reads. With GNUMAKEFLAGS=-i or -n exported and `bun scripts/main.ts remove-worktree` called directly, a failed or merely printed reset passes as a success: git removes the tree, exit 0, and its stage stays in floci. Not reached through `make worktree-remove`, as the outer 4.x make clears the variable, nor on GNU Make 3.81, which does not read it. — shown — second reader: confirmed: The hole exists only when the script is called directly, with GNU Make 4.x and an exported GNUMAKEFLAGS, so it is a nit. The fix holds: with `GNUMAKEFLAGS: ''` beside `MAKEFLAGS: ''` the same run ended with exit 2 and the tree kept. The expected reset call in the test changes with it (4 cases read it). — fix: Add `GNUMAKEFLAGS: ''` beside `MAKEFLAGS: ''` in the reset's env, and to the reset's expected call in remove-worktree.command.test.ts.
- D1 [design] data-loss Strong scripts/worktree/worktree.service.ts:268 — `git worktree remove` acts on checks read before the reset. The doc at :98-99, Decision 7 and L7.11's message say git meets a change made during the reset, but git does not refuse a worktree added inside the tree in an ignored folder, nor an untracked file hidden by `status.showUntrackedFiles=no`. Both are deleted with exit 0. The old code had the same window; the claim that git covers it is new. — shown — second reader: confirmed: Git does not meet every change made during the reset, so the doc at worktree.service.ts:98-99, Decision 7 of the Shape and L7.11's message state a false fact, and uncommitted work is lost. Decision 7 accepted the window on the ground that git refuses, so it does not settle these cases. The fix holds: `getRemovable(tree)` again after the reset refused both cases with exit 1 and kept the files. One unit case, "names the branch the tree stood on when it was removed", then needs a third scripted list. The stage is still gone in these cases, and a short window stays between that check and git's removal. — fix: Call `getRemovable(tree)` again after the reset and before `git worktree remove`, and return that `Worktree`. Run in the copy: both cases refused with the step's own sentences, exit 1, files kept; `scripts/__tests__/worktree` 80 passed, 1 failed, whose scripted list needs a third answer. Correct the doc at :98-99 and the sentence in docs/knowledge/tooling.md, and L7.11's false sentence in the PR's description. Cost: git's reads run three times; the stage is still gone in these cases.
- D2 [design] data-loss Worth exploring scripts/worktree/worktree.service.ts:283 — `remove` answers the `Worktree` read before the reset. For a detached tree the reported commit is the last name its commits have, so a commit made during the reset is lost from the report: the tree is clean, git removes it, and the older commit is printed. — shown — second reader: confirmed: The report describes the tree as it was before the reset, so a commit made during it is left with no name. It is the same fault as HW4, and D1's one change ends both, provided `remove` returns the later read. — fix: The same change as D1: return the `Worktree` read after the reset. Run in the copy: the report then named the new commit (`52d1112`).
- D3 [design] data-loss Speculative scripts/worktree/worktree.service.ts:271 — The reads that find the symlinks (`readDirectory`, `lstat`, `readLink`) run after the tree is removed. If one fails, the command ends in a stack trace and the report never prints, so a detached tree's commit is named nowhere. — shown — second reader: confirmed: A failure to read the links after git's removal hides the report, and with it the only name of a detached tree's commit. It is older than the range in its order; what is new is that the lost report now matters. The fix holds, at the stated cost of a link made during the reset left dangling. The trigger shown is contrived, and the likelier one, a link removed by a second removal at the same time, was not run, so Speculative is a fair rating. — fix: Find the links before the reset and only delete them after git's removal. Cost: a link made during the reset is left dangling.

## Other behaviour and test findings a second reader confirmed

- I1 [intent] test removed-case-leaves-its-claim-proven (strict) scripts/worktree/worktree.service.ts:119 — L7.7 removed the case "refuses git dirs of one line", which asserted the defect `git printed no common dir of /trees/a`. Its message sends the claim to WorktreeState.buildGitDirs, whose case holds the `none` alone. No case holds that getMain dies on it: with getMain going on with { commonDir: '', gitDir: printed }, a lone line passes as a linked worktree whose main tree is `.`, and the suite stays green. — shown — second reader: confirmed: The death on a missing common dir (worktree.service.ts:118-121) has no case, and the case L7.7's message names proves only the `none`. This breaks `removed-case-leaves-its-claim-proven`. The code itself is right. The proposed fix holds: one case at a command's seam asserting the defect and no destroying call. — fix: Add one case at the command's seam (create-worktree or remove-worktree) where `rev-parse` answers one line, asserting the defect `git printed no common dir of <tree>` and no change made, in the form of "dies on a main tree's key the .env cannot hold".
- I2 [intent] test scripts/worktree/worktree.service.ts:130 — The Shape and a Decision of L7.7 say `list` dies where git's output lacks what it always prints, and no case holds it. With `list` answering [] on an undecodable list the suite stays green; by reading, `make worktree` would then see no other tree and could hand out a port base another tree holds. — shown — second reader: confirmed: No case holds that `list` dies on a list it cannot decode, a behaviour L7.7 added and states as a Decision. The code is right and only the proof is missing. The fix holds, and the case can share a table with I1's. The consequence for `make worktree` (a port base another tree holds) was read, not run. — fix: Add one case where `git worktree list --porcelain -z` prints an entry with no path, asserting the defect and no change made.
- HW5 [hunt-worktree] test scripts/worktree/remove-worktree.command.ts:44 — No case holds L7.11's stated decision that the command passes the real path the person confirmed, so that a symlink moved during the prompt cannot change the target. The wrong body `worktrees.remove(flags.dir)` keeps every worktree case green. — shown — second reader: confirmed: The behaviour is right, but no case holds L7.11's stated decision that the command passes the confirmed real path. The proposed case holds. — fix: Add a case that gives `--dir <folder>/a-name`, points that link at `b` while the prompt waits, answers `y`, and expects the reset and removal of `a`.
- HS2 [hunt-stage] behaviour pre-existing scripts/stage/stage-command.ts:47 — Older than the range. `alchemy drift --repair` exits 3 (EXIT_DRIFT_UNCHECKED) when an interrupted deploy left a row `creating` or `updating`, even with nothing to repair, and `runAll` stops there. After a Ctrl-C or a failed deploy in the middle of `make app-start`, running it again, as docs/knowledge/aws.md:180 advises, exits 3 and never reaches `dev`, the deploy that recovers the row. `make test-e2e` (line 75) stops the same way. The way out the docs name for a failed repair is `make reset`, which destroys the tree's dev data. — claimed — second reader: confirmed: After an interrupted deploy, `make app-start` stops at the repair with exit 3 and never reaches `dev`, whose plan resumes `creating` and `updating` rows (src/Plan.ts:2067 on). `make test-e2e` stops the same way. It is older than the range. By reading, the fix holds: let code 3 of the repair alone pass on, and stop on any other. The unit cases that use 3 as any failure then need another code. It should be run once on a stage of its own before it lands. — fix: Let the repair's exit code 3 pass on to `dev` (and to the e2e tests), and stop on any other code. Otherwise correct docs/knowledge/aws.md:180, which says to run make app-start again.
- HS3 [hunt-stage] test nit scripts/__tests__/stage/test-e2e.command.test.ts:41 — "… naming make app-deploy" cannot tell the two refusal texts apart, as both hold `make app-deploy` and `make app-start`. With the texts of `refusalByKind` swapped, `make test-e2e STAGE=prod` would say "prod is a tree's stage … make app-deploy takes STAGE=prod" and every case stays green. The same holds at reset.command.test.ts:69, start-app.command.test.ts:94 and in deploy-app.command.test.ts. — shown — second reader: confirmed: Both texts hold `make app-deploy` and `make app-start`, so the cases cannot tell them apart. The proposed assertions hold. It is a nit: the texts are right today. — fix: Assert the part only one text has: `deploys to AWS` for reset, start-app and test-e2e, `is a tree's stage` for deploy-app.
- HS4 [hunt-stage] test nit scripts/__tests__/llm-price/refresh-llm-price.command.test.ts:18 — "refuses a tree with no .alchemy/app.env" does not hold which file is missing, because NoDotEnvTest answers NotFound for every path. A body that reads `.env` in place of `.alchemy/app.env` stays green, while a real tree, which has a `.env`, would fail on DATABASE_URL. — shown — second reader: confirmed: The case's title names `.alchemy/app.env`, but `NoDotEnvTest` answers NotFound for every path, so it does not hold which file is read. The proposed double holds. It is a nit. — fix: Use a FileSystem.layerNoop whose readFileString fails NotFound for `.alchemy/app.env` alone and answers '' for any other path.
- HS5 [hunt-stage] test nit scripts/__tests__/stage/reset.command.test.ts:36 — "removes the tree's env file once the stage is destroyed" holds the removal, not the order. With `removeAppEnv` moved before the destroys, every case stays green, though a failed reset would then have removed the settings of a stage that still stands. The claim is older than the range, which only changed the case's form. — shown — second reader: confirmed: The title says "once the stage is destroyed", but no case holds the order, so a failed reset could remove the settings of a stage that still stands. The code is right, and the gap is older than the range. The proposed assertion holds. It is a nit. — fix: In "ends with a failed destroy's exit code and destroys nothing after it", run over `recordRemovals` and assert that `removed` is empty.
- R1 [rules] test double-is-the-plainest-for-its-job; assertion-sees-what-it-claims (strict) scripts/__tests__/worktree/remove-worktree.command.test.ts:41 — `findChanges` claims to give "the calls that destroy" but keeps only calls holding `make` or `remove`, and `recordSpawner` (scripts/__tests__/testing/spawner.test-fake.ts:16) lets any unanswered command print nothing and succeed. So `remove` could also run `git branch -D wt/a`, or `git worktree unlock` before its checks, and every case stays green, "... and keeps its branch" included. — shown — second reader: confirmed: No case sees an extra destructive call, a deleted branch included, though the first case's title says the tree "keeps its branch". The first fix holds: compare the whole recorded calls in that one case. The other option, a recorder that dies on an unanswered command, was not run; it would also need an answer for `make` and for git's removal in every such case, so the first is the plainer one. — fix: Compare the removal's whole recorded calls in the first case (line 92), git reads included; or let `recordSpawner` die on a command `answers` leaves out wherever a case gives answers.
- R2 [rules] test behaviour-lands-with-its-failing-test; claim-only-what-was-seen (strict) scripts/__tests__/worktree/worktree-state.test.ts:64 — `buildLinked` answers none where an entry lacks its path or its commit (scripts/worktree/worktree-state.ts:25), but only the missing path has a case: a missing HEAD accepted as '' would let a detached tree's report name a blank commit with every case green. The behaviour came with L7.7 (4546019f17), whose message says "No behaviour changes" but for `-z` and then that the defect is "now in list". — shown — second reader: confirmed: The refusal of an entry with no commit came with L7.7 and has no case; a table of two rows holds it. The complaint on the message is weaker: L7.7 does open with "No behaviour changes", but its own second Decision says the defect is "now in list", so the message contradicts itself more than it hides the change. One clause in the PR's description settles that. — fix: Make the case a table of two rows, an entry with no path and one with no commit; correct L7.7's sentence in the PR's description.

## Findings with no second reader (rules of form, a message, a doc)

- I3 [intent] message red-test-questions-the-code-first: "The change's message names each case so edited and which of these two reasons held" (form) scripts/__tests__/worktree/remove-worktree.command.test.ts:381 — L7.5 edits the expected reset of "removes the worktree picked from git worktree list and confirmed on a terminal". Its message names the case among the red ones but leaves it out of "Cases removed or edited", where the reason for the edit is given for the first case alone. L7.12 lists the same case correctly. — n/a — fix: Name the case and its reason (the change alters the asked call) in the PR description, or in L7.5's message if the commit is still rewritten.
- R3 [rules] rule test-support-lives-with-its-users (form) scripts/__tests__/worktree/remove-worktree.command.test.ts:41 — `findChanges`, new in L7.9, is a one-call read of a recorder into another shape, which the rule counts as a helper a test file does not declare for its own cases; create-worktree.command.test.ts:65 writes the same kind of filter in each case. — n/a — fix: Write the read in the cases' own text; if R1 is ended by comparing whole calls, the function shrinks or goes.
- R4 [rules] rule .claude/CLAUDE.md: Code, docs and rules are written in English. (none) scripts/__tests__/worktree/worktree-state.test.ts:43 — The lock's reason is Russian text (also line 46), new in L7.7, in a case named for a reason of two lines, not for other alphabets. — n/a — fix: Use an English reason of two lines, `locked an agent\nworks here`, and the same text in the expected value.
- R5 [rules] rule .claude/CLAUDE.md: A test file's parts, in order: imports, constants, fixture variants, doubles, a `<flow>` function per operation, then describe (none) scripts/__tests__/worktree/remove-worktree.command.test.ts:25 — `runCli`, the flow function, stands before the file's constants and fixtures, against the stated order of a test file's parts; the same in create-worktree.command.test.ts:22, deploy-app.command.test.ts:11, reset.command.test.ts:17, start-app.command.test.ts:17 and test-e2e.command.test.ts:12. The order is older than the range in the two base files read (remove-worktree, start-app), but L7.6 rewrote the stage files to give the scripts' tests one form. — n/a — fix: Move `runCli` to just above the `describe` or `layer` in the six files.
- R6 [rules] rule comment-says-why (form) scripts/__tests__/testing/git.test-util.ts:1 — The docs of `printWorktrees` and of `alchemy` (scripts/__tests__/testing/alchemy.test-util.ts:1), both new, do not name the export's role as test support, where the neighbours do: cli.test-layer.ts:16, terminal.test-fake.ts:12, spawner.test-fake.ts:13. — n/a — fix: Open the docs with the role: "A helper: ..." for `printWorktrees`, "A fixture: ..." for `alchemy`.
- R7 [rules] rule comment-says-why (form) scripts/__tests__/stage/start-app.command.test.ts:23 — The doc on `buildRepair` describes two functions ("The argvs ... for a start of `stage` in `mode`: the repair, then the run"), while `buildRepair` takes no mode and builds one argv; `buildDev` has no doc. — n/a — fix: Delete the doc, as the two names say it, or give each function its own sentence.
- R8 [rules] doc line-sits-in-its-layer (strict) scripts/CLAUDE.md:38 — The line says the commands' tests run over doubles of the spawner, the terminal and the file system alone, but both worktree command tests run over the real BunFileSystem in a temporary folder (remove-worktree.command.test.ts:81, create-worktree.command.test.ts:53), as docs/knowledge/tooling.md:111 says. The line is older than the range and untouched by it. — n/a — fix: On the owner's word: "over doubles of the spawner and the terminal, and a double or a temporary folder of the file system".

## Not judged

- hunt-worktree not judged: the files of the range outside `scripts/worktree/` and its tests (`scripts/stage/`, `scripts/llm-price/`, `runtime/app.stack.ts`, `docs/knowledge/aws.md` and `roadmap.md`), which are other passes'; `scripts/stage/`, the `Makefile` and `docs/knowledge/tooling.md` were read only for what a removal relies on.
- hunt-stage not judged: `scripts/worktree/*` and its tests, beyond the reset call in `remove` and what the scratch runs passed through (another pass's part); `docs/knowledge/roadmap.md` and `tooling.md`, read only where they touch the stage commands; a real `alchemy drift`, `destroy` or `dev`, and floci down or at another image, which rest on reading because running them is not allowed here.
- rules not judged: the PR's title and body, not written yet; whether each commit alone is green and the red runs its message states, not rerun; every changed file was read.
- design not judged: the test files under `scripts/__tests__/` as tests (I read the shared support in `testing/`, and ran `__tests__/worktree` over D1's change only); the wording of `docs/knowledge/aws.md` and `docs/knowledge/roadmap.md`, which other passes own; the behaviour on Linux and of a real Alchemy reset, which were not run.

## The reports

### intent

# Intent pass (label I), step L7, range 81c772b3ba..b53f71704f

**Verdict:** the build does what the Shape and parts 274, 285 and 399 ask. I found no loss of data, no behaviour change beyond the listed ones, and no unit that departs from its row. There are three small findings: one removed claim that no case holds now, its new twin, and one line missing from a commit message.

## Findings

- `scripts/worktree/worktree.service.ts:119` — `removed-case-leaves-its-claim-proven` (strict): `L7.7` removed "refuses git dirs of one line", which asserted the defect `git printed no common dir of /trees/a`. The message sends the claim to `WorktreeState.buildGitDirs`, "builds the git dirs of one line", "on which getMain dies". That case holds the `none` alone; nothing holds the death. — `rev-parse` prints one line, and `getMain` made to go on with `{ commonDir: '', gitDir: printed }` → the folder passes as a linked worktree whose main tree is `.`, suite green — shown: that body put into a copy of HEAD, `bun --bun vitest run --project unit scripts` → `Tests 115 passed (115)` — fix: one case at the command's seam (`create-worktree` or `remove-worktree`), `rev-parse` answering one line, asserting that defect and no change made. The file's "dies on a main tree's key the .env cannot hold" already shows the form.
- `scripts/worktree/worktree.service.ts:130` — the Shape says "`list` and `getMain` die where git's output lacks what it always prints", and `L7.7` states it as a `Decision:`. No case holds the `list` half. — git's list holds an entry with no path, and `list` made to answer `[]` on the `none` → `make worktree` would see no other tree and could hand out a port base another tree holds, suite green — shown: that body in the same copy → `Tests 115 passed (115)` (the port consequence is read, not run) — fix: one case, `git worktree list --porcelain -z` printing `[['HEAD 1a2b']]`, asserting the defect and no change made.
- `scripts/__tests__/worktree/remove-worktree.command.test.ts:381` — `red-test-questions-the-code-first`, "The change's message names each case so edited and which of these two reasons held" — form. `L7.5` also edits the expected reset of "removes the worktree picked from git worktree list and confirmed on a terminal". Its message names that case among the red ones but leaves it out of "Cases removed or edited", which gives the reason for the first case alone. `L7.12` lists the same case correctly. — fix: say it in the PR description, or in the message if the commit is still rewritten.

## Checked against the Shape

- **Units, names and signatures (rows 1 to 10):** each is as written. That covers `Worktree`'s fields, `WorktreeGitDirs`, the two new errors and their texts, the six `Result` checks, `list`'s real paths, the order inside `getRemovable` and `setUp`, `remove(dir)` answering the `Worktree`, the unexported `WorktreeKeptError` and `ensureNameFree`, `ProgramError`, `AppEnvMissingError` and `buildStart`. The four reported deviations match the tree.
- **Examples:** every one has its case. I put wrong bodies into copies of the commits, and each turned red the cases its message names:
  - `L7.6`: the reset's failure ignored, 1 failed and 9 passed.
  - `L7.7`: the main tree kept, 4 cases.
  - `L7.8`: NotFound not caught, 1 case.
  - `L7.9`: four bodies, red in 1, 2, 1 and 3 cases.
  - `L7.13`: each of the two name checks left out, 1 case each.
  - `L7.16`: no catch, 1 case.
- **The 13 items:**
  - *Run* over a copy of HEAD against a scratch repository of mine, whose `reset` only prints: items 1 (with a two-line reason), 2 (a folder inside a tree, and a tree moved by hand), 3, 4, 8, 9 (a taken branch name: exit 128, no link, no `.env`), 10 (`pr-3` refused, the two other texts name `make test-e2e`) and 11.
  - Item 8 was run with the real `STAGE_ARG` line of the `Makefile`: `STAGE=other` on the line gave the nested reset no `-s`. With `-i` and a failing reset the tree was kept.
  - *By their cases and by reading:* items 5, 6, 7, 12 and 13, and of item 2 another repository's tree.
- **Statements, guards and checks deleted:**
  - The floci image guard, `readUnchecked` and `docker inspect` are gone on the owner's word (part 285).
  - `git branch --show-current` is replaced by git's list.
  - The defect on a lone git dir moved from `ensureLinked` to `getMain` (first finding).
  - The link's name check now runs before the rename and again at the link.
  - The doc of `shapeByKind` is gone by Decision 10.
- **Other changes a person can see, all following from settled rows, so no finding:**
  - The pick of `make worktree-remove` shows each tree by its real path.
  - A listed folder that cannot be read stops `make worktree` and `make worktree-remove` (Decision 1's cost).
  - No harmless flag of the outer make reaches the reset (`L7.12` says so).
  - `test-e2e --help` names the refusal, as `make help` does.
  - `git worktree list -z` needs a newer git than the plain list did. I did not check from which version, and no text says it.
- **Cases removed or edited:** the other rows of the Shape's table hold. `pr-12` is held by `StagePolicy.ensureKind`, and uncommitted work by `WorktreePolicy.ensureClean`.

## The commits

- **Counts:** the unit suite, run on each commit's `scripts/` over a copy of HEAD's other files, gives 554, 556, 561, 563, 572, 572, 574, 574, 576, 577, 577 and 578, as the messages say. The type check printed nothing at each. The "N failed and M passed" lines agree with those totals; I did not rerun them.
- **Decisions the Shape says are owed:** all present: `L7.6` on the port step's table row, `L7.7` on the interim `RemovableWorktree`, `L7.8` on real paths with both options refused.
- **`L7.6`'s two figures for the upper edge** (9 and 10) are stated apart, and the 10 matches `v4-runs/port-property.txt`.
- **Library facts:** `L7.5` on `Floci.ts` and `L7.15` on `drift` match the vendored source: the switch returns before the container is looked up, and `scan` builds without the stack's program.
- **Format:** subjects are at most 45 characters past the round id, bodies are within 72, and each has a reading order and `Refs:`.
- **Whole alone:** no commit leaves a doc or a comment false for a later one to correct, beyond the deviation already reported for `remove`'s doc until `L7.12`. The line anchors of `roadmap.md` go in the commits that would break them.

`make check`, the e2e runs, lint and format were not run by me, so "`make check`, exit 0" and "166 e2e cases" in the messages stay the implementer's claims, but for HEAD. My scratch copy and repository are left under `&lt;work>`. The tree is clean at `b53f71704f`.

Not judged: none

### hunt-worktree

## Hunt, the worktree commands (`HW`), over `81c772b3ba..b53f71704f`

**Verdict.** The checks hold for every ordinary way to name a folder. I found one regression from the step's own real-path fix (HW1), one remaining way to delete a nested worktree's uncommitted files (HW2, also in the old code), and five smaller ones.

**How it was run.** Copies of HEAD and of the base `81c772b3ba` (`git archive`, without `repos/` and `docs/tickets/`, `bun install --frozen-lockfile`) were driven by `bun &lt;copy>/scripts/main.ts …`. They ran against scratch repositories of my own whose `make reset` only prints. Git 2.54.0, GNU Make 3.81, a Mac disk that ignores letter case. `&lt;s>` is the scratch folder. Nothing ran against this repository but reads.

### Findings

- `scripts/worktree/worktree.service.ts:141` — bug, new with L7.8 and L7.9 — a worktree folder `feature` was deleted by hand, then its name became the readable link of another tree (`feature -> wf_agent-7`). Git still lists `feature`, and not as prunable, because its `.git` resolves through the link. `list` puts both entries through `realPath`, so two entries have `tree = &lt;s>/wf_agent-7`, and `getRemovable:238` takes the first in git's order. → The branch, commit and lock are the dead entry's. Three wrong outcomes, each shown:
  - **Wrong branch in the report.** It says `its branch old-work stays: git branch -D old-work deletes it`, though the tree stood on `wt/feature`. `old-work` held an unmerged commit. The base's code named `wt/feature`.
  - **Wrong commit for a detached tree.** The report names `2133f6f`, though the tree stood at `6ecce71`, whose commit then has no name.
  - **The lock is missed.** The tree is reset, then git refuses with `cannot remove a locked working tree`, exit 128, and the stage is gone.
  - It needs the dead path to sort before the live one; in every run it did.
  - shown: `remove-worktree --dir ../wf_agent-7 --yes`.
  - Fix: in `list`, an entry whose printed path is itself a link keeps that path, as one whose folder is gone does (`fs.lstat`, then `isLink`). Built in my copy: the locked tree is refused, the report names `wt/feature`, a tree listed in another letter case is still removed, a nested one in another case is still refused, and the 81 worktree cases pass. Add a case with two entries, the first through a sibling link.

- `scripts/worktree/worktree-policy.ts:52` — intent, "a tree that holds another worktree" is refused; the base's code does the same — tree `a` holds the worktree `a/nested/c`, with an untracked file, under an ignored folder. `mv a a2`, then `git worktree repair a2`, which is what the refusal at `worktree.model.ts:51` advises. Git now lists `a2`, and still lists `c` at the old, missing path. → `ensureHoldsNone` passes, `a2` is reset and removed, exit 0, and `c` is deleted with its untracked file. shown.
  - Fix, the cheap half: the sentence says to repair each worktree the moved tree holds too.
  - Fix, the full half: before the reset, look on disk for another `.git` file under the tree whose `gitdir:` points into this repository, and refuse with `WorktreeNestedError`. Its cost is a walk of the tree.

- `scripts/worktree/worktree.service.ts:227` — bug — while the prompt for `d2` waits, `d2` is moved aside and a link `d2 -> r` takes its place; the person answers `y`. → `remove` resolves the path again: tree `r` is reset and removed, never the one confirmed, and the report names `d2`'s branch `pd2`. shown. Rare: it needs the folder itself to become a link within the prompt.
  - Fix: `remove` refuses where the tree it resolves differs from the real path it was handed.

- `scripts/worktree/worktree.service.ts:268` — bug, narrow — a detached tree gets a commit while its reset runs. → The tree is clean, so git removes it. The report says `git branch &lt;name> 70581ea… keeps its commits`, while HEAD was `f2ef79b…`, which nothing names. shown. The doc at `:98` says a change during the reset "is met by git alone"; a commit is not met by git.
  - Fix: read HEAD and the branch again after the reset, just before git's removal, and report those; or correct the doc.

- `scripts/worktree/remove-worktree.command.ts:44` — missing test — L7.11's message says the command passes the real path the person confirmed, "so a symlink moved during the prompt cannot change the target". With the body `worktrees.remove(flags.dir)`, which breaks that, all 81 worktree cases stay green. shown.
  - Fix: a case that gives `--dir &lt;folder>/a-name`, points that link at `b` during the prompt, answers `y`, and expects the reset of `a`.

- `scripts/worktree/worktree.service.ts:268` — bug, rare; the base's code does the same — `core.ignorecase=false` on a Mac disk and a tree git lists in another letter case (`case/w`). → `getRemovable` accepts it, the stage is reset, then `git worktree remove &lt;s>/Case/w` answers `is not a working tree`, exit 128. shown.
  - Fix: hand git's removal the path git printed.

- `scripts/worktree/worktree.service.ts:247` — a refusal of git's own that no check covers — a tree with an initialised submodule. → It is reset, then git says `working trees containing submodules cannot be moved or removed`, exit 128. shown. This repository tracks no `.gitmodules` outside `repos/`, so nothing is hit today.
  - Fix: none now, or one line in `docs/knowledge/tooling.md`, whose list of what the command refuses reads as complete.

### What held, each run for real

- **Folders given:** relative with `..`, a trailing slash, a relative and an absolute symlink, the readable link beside `agent-1`, another letter case, a space, Cyrillic, a decomposed `й`. Each reset and removed exactly that tree. A folder inside a tree, the main tree and a missing folder each get one sentence, exit 1, no reset. `/` and a file inside a tree stop with git's own message, exit 128.
- **The tree the command runs in** is refused from a decomposed-name folder and from another letter case.
- **Prunable:** an entry whose folder is gone is refused with the not-found sentence, and does not stop the removal of another tree.
- **Work in the tree:** an untracked file under `status.showUntrackedFiles=no` and staged-only work are refused. A stash survives. A file ignored by a global gitignore, and an edit hidden by `--skip-worktree`, are deleted, as git's own removal does.
- **During the prompt:** a lock is refused with its reason; a branch switch and a detached commit are reported as they stood after it.
- **A failed reset** (exit 2) removes nothing, also under an outer `make -i … STAGE=other`. `STAGE=other` still reaches the reset as an environment variable; the `Makefile` counts it on the command line alone, and the scripts read `.env`.
- **`create`:** a name another branch has and a detached HEAD each exit 128, with no link and no `.env`. A file or folder of that name is refused before the rename. A rerun in a tree listed in another letter case keeps `PORT_BASE`. A rerun after a hand rename puts `wt/&lt;name>` back.
- **`create`, a note and no finding:** a rerun after a tree with a lower base was removed moves `PORT_BASE` (3020 to 3010). The doc's "the first port base past the main tree's" says so.
- **`list`'s parse:** the space, Cyrillic, `detached` and gone-folder entries ran for real. The two-line lock reason was read in its unit case. A path with a newline was only reasoned about: `getMain` splits on it, and `list` still leaves out the main tree.
- **Wrong bodies tried:** `--force` on git's removal and a dropped `ensureOutside` are red. Swallowing every `realPath` failure, not only NotFound, stays green, so the settled "any other failure stops the command" has no case.

### Not run

- A linked worktree of a bare repository: my probe stood in the bare folder, where `git rev-parse --show-toplevel` stops the command with exit 128 before any reset. From another worktree of it, nothing ran.
- `fs.realPath` failing with something other than NotFound, on a real disk.
- Linux.
- Two `make worktree` runs at once.

My scratch copies and repositories stay under `&lt;work>`. `git status --short` of the tree under review prints nothing.

Not judged: the files of the range outside `scripts/worktree/` and its tests (`scripts/stage/`, `scripts/llm-price/`, `runtime/app.stack.ts`, `docs/knowledge/aws.md` and `roadmap.md`), which are other passes'; `scripts/stage/`, the `Makefile` and `docs/knowledge/tooling.md` were read only for what a removal relies on.

### hunt-stage

# Hunt HS: the stage commands and the rest of L7 (`81c772b3ba..b53f71704f`)

No spelling I tried makes a removal, run through `make`, reset another tree's stage, `prod` or `pr-&lt;n>`. There are five findings: one hole that needs GNU Make 4.x and a direct `bun scripts/main.ts` call, one bug older than the range, and three tests that stay green under a wrong body.

Everything ran in a `git archive` copy of the HEAD (without `repos/` and `docs/`) and in a scratch git repository whose `reset` only prints. Both are under `&lt;work>`. No Alchemy, docker or project `make` target was run, and the tree is unchanged.

## Findings

- **HS1** `scripts/worktree/worktree.service.ts:266` — data loss, narrow. The reset's environment empties `MAKEFLAGS` but not `GNUMAKEFLAGS`, which GNU Make 4.x also reads.
  - Input: `GNUMAKEFLAGS=-i` or `-n` exported in the shell, GNU Make 4.4.1, and `bun scripts/main.ts remove-worktree --dir &lt;tree> --yes` called directly.
  - Outcome: with `-i` the failed reset is ignored. With `-n` the reset only prints. Both times git removes the tree and the command exits 0, so the stage stays in floci with no tree.
  - Shown: scratch run on 4.4.1, `make: [Makefile:6: reset] Error 1 (ignored)`, then `Removed …/c4`, exit 0.
  - Not reached through `make worktree-remove`: the outer 4.x make clears the variable, and tree `d4` was kept. 3.81 does not read it.
  - Fix: add `GNUMAKEFLAGS: ''` beside `MAKEFLAGS: ''`, and to the reset's call in the tests.
- **HS2** `scripts/stage/stage-command.ts:47` (and `:75`) — bug older than the range. `alchemy drift --repair` exits 3 when an interrupted deploy left a row `creating` or `updating`, even with nothing to repair. `runAll` then stops.
  - Input: Ctrl-C, or a failed deploy, in the middle of `make app-start`; then `make app-start` again, as `docs/knowledge/aws.md:180` advises.
  - Outcome: the command exits 3 and never reaches `dev`, the deploy Alchemy says recovers such a row. `make test-e2e` stops the same way. The way out the docs name for a failed repair is `make reset`, which destroys the tree's dev data.
  - Claimed, by reading the pin: `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts` (`EXIT_DRIFT_UNCHECKED = 3`, "`deploy` recovers it"), `src/Drift.ts:191-200`, `src/Apply.ts:812` and `:1089`. On our side the unit case "ends with a child's exit code and spawns nothing after it" uses code 3 itself.
  - Fix: let the repair's exit 3 pass on to `dev` or the tests, and stop on any other code. Otherwise correct `aws.md:180`.
- **HS3** `scripts/__tests__/stage/test-e2e.command.test.ts:41` (also `reset.command.test.ts:69`, `start-app.command.test.ts:94`, and `deploy-app.command.test.ts`) — weak test. Both texts of `refusalByKind` hold `make app-deploy` and `make app-start`, so the assertion cannot tell them apart.
  - Input: the two texts swapped in `stage.model.ts`, so `make test-e2e STAGE=prod` says "prod is a tree's stage … make app-deploy takes STAGE=prod".
  - Outcome: 115 of 115 cases pass. Shown.
  - Fix: assert the part only one text has: `deploys to AWS` for `reset`, `start-app` and `test-e2e`, and `is a tree's stage` for `deploy-app`.
- **HS4** `scripts/__tests__/llm-price/refresh-llm-price.command.test.ts:18` — weak test, new in the range. `NoDotEnvTest` answers NotFound for every path, so the case does not hold which file is missing.
  - Input: `readAppEnv` reading `.env` in place of `.alchemy/app.env`.
  - Outcome: 115 of 115 pass, while a real tree, which has a `.env`, would fail on `DATABASE_URL`. Shown.
  - Fix: a stub that fails NotFound for `.alchemy/app.env` alone and answers `''` for any other path.
- **HS5** `scripts/__tests__/stage/reset.command.test.ts:36` — weak test whose claim is older than the range, which only changed its form. "removes the tree's env file once the stage is destroyed" holds the removal, not the order.
  - Input: `removeAppEnv` moved before the two destroys in `StageService.reset`.
  - Outcome: 115 of 115 pass, though a failed reset would then have removed the settings of a stage that still stands. Shown.
  - Fix: in the failed-destroy case, use `recordRemovals` and assert that nothing was removed.

## What was checked and holds

- **The reset's stage.** On GNU Make 3.81 and 4.4.1 I ran `STAGE=other` on make's line (alone, with `-i` and with `-e`), `-k`, `-n`, and `STAGE` with `MAKEFLAGS=-i` in the environment.
  - Whenever the nested make ran, it got no `-s` and an empty `MAKEFLAGS`, and it read the tree's own `.env`. A failed reset kept the tree each time.
  - `STAGE=other` does reach the nested make as an environment variable. `STAGE_ARG` ignores that origin, and Alchemy does not read `$STAGE` (`flags.ts`, `resolveStage`).
  - `make -i worktree-remove` with a failing reset keeps the tree and still exits 0, as `-i` asks of the outer make.
- **`ALCHEMY_FLOCI_EXTERNAL=1`** (`Floci.ts:515-533`, read; the installed `Local/` folder is identical).
  - floci up, at any image: a health check, then return. Nothing is started, recreated or emptied.
  - floci down: `FlociError` after three retries, so by reading the reset fails and the tree stays. This happens only when a row needs a local provider; a tree with an empty state passes, as the Shape says.
  - The process's variable wins over `.env`.
- **Stage names.** `prod` and `pr-12` are `deploy`. `PR-12`, `Prod`, `pr-`, `pr-1a` and a tree's name are `dev`, so they run on floci.
  - An empty name, or one with a slash, a space or a newline, counts as `dev`; Alchemy's `--stage` pattern does not match it, so by reading Alchemy refuses it.
  - `STAGE=""` in `.env` reads as absent.
  - The real CLI refused `prod` or `pr-&lt;n>` for `reset`, `start-app` and `test-e2e`, and a tree's stage and `PR-12` for `deploy-app`. Each gave one correct sentence and exit 1.
- **`APP_MODE`.** `drift` and `destroy` go through `buildWithoutProgram` (`Operations.ts:123-148`). In `runtime/` only `shapeByKind`, inside the stack's program, reads the variable. The deleted doc comment was false, and `dev` alone needs the value.
- **`refresh-llm-price`**, run with the network denied.
  - Missing file: one sentence, exit 1.
  - Unreadable file, a folder at that path, no `DATABASE_URL`, an empty one, a malformed one, or an unreachable database: exit 1 with a stack trace, not one sentence. The Shape asks for the sentence only for the missing file, so this is no finding.
  - The password I planted in the malformed and unreachable URLs did not appear in the output I read.
- **`scripts-program.service.ts`.** A child's exit code passes through, and a program that cannot start prints its error and exits 1. I found no failure in this range that prints nothing or exits 0.
- **Other wrong bodies that stay green**, on lines the range did not change: `extendEnv: true` dropped, `errorReported` turned to `true`, and `app.env` removed in `--mode local`. No case's name claims them. As a control, removing the `NotFound` catch turns its case red.

Not judged: `scripts/worktree/*` and its tests, beyond the reset call in `remove` and what the scratch runs passed through (another pass's part); `docs/knowledge/roadmap.md` and `tooling.md`, read only where they touch the stage commands; a real `alchemy drift`, `destroy` or `dev`, and floci down or at another image, which rest on reading because running them is not allowed here.

### rules

Rules pass (R) over `81c772b3ba..b53f71704f`, step L7, tree `.claude/worktrees/chat-domain-unions-L7-scripts`.

The changed source, `Makefile`, docs and the three changed lines of `scripts/CLAUDE.md` break no strict rule I can cite. The findings are in the tests, their support, one commit message and one old line of `scripts/CLAUDE.md`. No finding is a loss of data in today's code. R1 is the one that matters: the removal's tests cannot see an extra destructive call.

Seen at HEAD: the 12 changed test files pass, `115 passed (115)` (`bun --bun vitest run --project unit &lt;the 12 files>`). `make doc-lint` was run and showed no complaint. The wrong bodies below were put in and taken back in a copy of HEAD in my scratch folder, which is removed; the clean copy gave `115 passed (115)` before and after them. The worktree is unchanged.

## Findings

- `scripts/__tests__/worktree/remove-worktree.command.test.ts:41` (with `scripts/__tests__/testing/spawner.test-fake.ts:16`) — R1 — `double-is-the-plainest-for-its-job` ("Each double holds only the operations the case's flow may call, so any other call fails the case") and `assertion-sees-what-it-claims` ("the comparator sees every field of what it compares") — strict
  - `findChanges` says it gives "the calls that destroy", but keeps only calls that hold `make` or `remove`. `recordSpawner` lets any command it was not told of print nothing and succeed.
  - `remove` also running `git branch -D wt/a` → the branch is deleted, and the case "… and keeps its branch" stays green, because it reads the report's text alone. Shown: `115 passed (115)`.
  - `remove` running `git worktree unlock &lt;dir>` before its checks, which would undo the lock's refusal → also `115 passed (115)`.
  - Fix: compare the removal's whole recorded calls in the first case (line 92), its git reads included. Or let `recordSpawner` die on a command `answers` leaves out, wherever a case gives answers.

- `scripts/__tests__/worktree/worktree-state.test.ts:64` — R2 — `behaviour-lands-with-its-failing-test` — strict
  - `WorktreeState.buildLinked` answers none "where an entry lacks its path or its commit" (`scripts/worktree/worktree-state.ts:25`). Only the missing path has a case.
  - A missing `HEAD` accepted as `''` → a detached tree's report would name a blank commit. Shown: `115 passed (115)` with that body.
  - It came with `L7.7` (`4546019f17`), whose message opens "No behaviour changes … but that git's list is asked for with -z" and then says the defect is "now in list", so the message contradicts itself (`claim-only-what-was-seen`, strict).
  - Fix: make the case a table of two rows, no path and no commit. Correct the message's sentence in the PR's description.

- `scripts/__tests__/worktree/remove-worktree.command.test.ts:41` — R3 — `test-support-lives-with-its-users` ("a function … that does one call of a case (… reads a recorder into another shape) … is a helper") — form
  - `findChanges` came in with `L7.9`. `create-worktree.command.test.ts:65` writes the same kind of filter in each case.
  - Fix: write the read in the cases' own text. If R1 is ended by comparing whole calls, the function has less to do or goes.

- `scripts/__tests__/worktree/worktree-state.test.ts:43` (and `:46`) — R4 — `.claude/CLAUDE.md`: "Code, docs and rules are written in English."
  - The lock's reason is Russian text, new in `L7.7`. The case is named for "a reason of two lines", not for other alphabets.
  - Fix: `locked an agent\nworks here`.

- `scripts/__tests__/worktree/remove-worktree.command.test.ts:25` — R5 — `.claude/CLAUDE.md`: "A test file's parts, in order: imports, constants, fixture variants, doubles, a `&lt;flow>` function per operation of the unit under test, then `describe`"
  - `runCli`, the flow function, stands before the constants and fixtures here and in `create-worktree.command.test.ts:22`, `deploy-app.command.test.ts:11`, `reset.command.test.ts:17`, `start-app.command.test.ts:17` and `test-e2e.command.test.ts:12`.
  - The order is older than the range in the two base files I read (remove-worktree, start-app). `L7.6` rewrote the stage files under the subject "Give the scripts' tests one form". Elsewhere the flow function comes last (`application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:70`).
  - Fix: move `runCli` down to just above the `describe` or `layer` in the six files.

- `scripts/__tests__/testing/git.test-util.ts:1` and `scripts/__tests__/testing/alchemy.test-util.ts:1` — R6 — `comment-says-why` ("A test-support export's doc names its role") — form
  - Both docs are new and say what the value is, not its role. Their neighbours name it: `cli.test-layer.ts:16` ("A fixture: …"), `terminal.test-fake.ts:12` ("A scripted sequence …"), `spawner.test-fake.ts:13` ("A recorder …").
  - Fix: open them "A helper: …" and "A fixture: …".

- `scripts/__tests__/stage/start-app.command.test.ts:23` — R7 — `comment-says-why` — form
  - The doc "The argvs … for a start of `stage` in `mode`: the repair, then the run" sits on `buildRepair`, which takes no mode and builds one argv. `buildDev` has no doc.
  - Fix: delete it, as the two names say it, or give each function its own sentence.

- `scripts/CLAUDE.md:38` — R8 — `line-sits-in-its-layer` ("A fact states what is") — strict; older than the range, untouched by it
  - The line says the commands' tests run "over doubles of the spawner …, the terminal and the file system alone". Both worktree command tests run over the real `BunFileSystem` in a temporary folder (`remove-worktree.command.test.ts:81`, `create-worktree.command.test.ts:53`), as `docs/knowledge/tooling.md:111` says.
  - Fix, on the owner's word: "over doubles of the spawner and the terminal, and a double or a temporary folder of the file system".

## The three changed lines of `scripts/CLAUDE.md`

They hold.
- Docker leaves the list of effects: no source under `scripts/` runs docker.
- `test-e2e` joins the kind check (`scripts/stage/stage.service.ts:109`).
- "`drift` and `destroy` run no stack's program" matches the pinned source by reading: `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts:73-76` and the doc of `buildWithoutProgram` in `Operations.ts`. Neither was run.
- The file has 40 lines against a limit of 120.

## Docs

- `aws.md`, `tooling.md` and `roadmap.md`: I read each sentence the range writes against the code and found none false. The order of the removal's checks, the second check, the reset's stage and variables, the rename as the first change, the flow blocks and the workaround's row match `worktree.service.ts`, `stage-command.ts` and `Makefile:22`.
- The `aws.md` anchor `#when-the-stand-fails` did not appear among the level-two headings I listed. I did not check deeper headings; `make doc-lint` showed no complaint.
- The `InvalidVpcID.NotFound` row rests on the lab's record.

## Commit messages

- `subject-line`: the longest subject past the prefix and round id is 45 characters. No body line passes 72.
- `gitmoji-and-type`: each pair is in the list. The nine `fix` commits each state a wrong behaviour. `L7.14` says of AWS that it is "by reading". `L7.15` changes the variables `drift` gets and says so; a person sees no change.
- `decision-paragraph`, `refs-paragraph`, `round-id-opens-the-subject`, `scope-of-the-subject`: none.
- `one-change-per-commit`: none. Each body names its reading order. The repair row of `aws.md` in `L7.15` is the Shape's Decision 13. I did not rerun "green" per commit.
- `removed-case-leaves-its-claim-proven` and `red-test-questions-the-code-first`: each message names its removed or edited cases, and the cases named as holding the claims exist at HEAD.

## `Assumed:` lines

- `open`: the name `SetUpOptions`. One neighbour is cited (`PutOptions`, `packages/aws/s3/s3.client.ts:20`), and a form choice needs two. It needs taste alone, and the pick breaks nothing.
- `decided`: `drift` gets no `APP_MODE` (the Shape's and the implementer's) — `minimal-inside-each-unit`, "no dead code".
- `decided`: `remove` takes the folder and answers the tree its own check read — `method-applies-its-own-rules`, "relies on no other call having run first".
- `decided`: `WorktreeGitDirs` stays an interface — two neighbours the Shape cites, `ChatContextCut` and `UserMessageParts`.
- None is `pull` or `against intent`.

## Rule files, each read whole

- `always/always.md`: R2 (the message). `always/rules-for-rules.md`: none.
- `deploy/deploy.md`: none.
- `effect/errors.md`, `functions.md`, `layers.md`, `modules.md`, `schemas.md`: none in each.
- `principles/comments.md`: R6, R7.
- `principles/arguments.md`, `business-rules.md`, `choices.md`, `deliveries.md`, `deployed-names.md`, `failures.md`, `flows.md`, `functions.md`, `imports.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `names.md`, `records.md`, `services.md`, `simplicity.md`, `steps.md`, `units.md`, `words.md`, `writes.md`: none in each. The bare `Service` names, `ensureHoldsNone`, `getMain` and the table of effects in `start` are already on the lab's or the roadmap's lists.
- `rules-for-rules/layers-and-form.md`: R8. `rules-for-rules/set-and-loading.md`: none.
- `tests/doubles.md`: R1, R3. `tests/verdicts.md`: R1. `tests/source.md`: R2.
- `tests/cases.md`, `effect.md`, `levels.md`, `backend.md`, `checks.md`: none in each. The port rule has a row at each edge and a property. `Data.TaggedError`s are compared by class and picked fields.
- `typescript/typescript.md`: none.
- `workflow/agents.md`, `toolkit.md`, `commit-scope.md`, `commits.md`: none in each.
- `workflow/pull-requests.md`: inconclusive, as there is no PR text to judge.
- `.claude/CLAUDE.md`: R4, R5. `scripts/CLAUDE.md`: R8. `runtime/CLAUDE.md`: none.

Not judged: the PR's title and body, not written yet; whether each commit alone is green and the red runs its message states, not rerun; every changed file was read.

### design

**Design pass (D), the build of L7 (`scripts/`), `81c772b3ba..b53f71704f`**

The checks run before the reset, and nothing is destroyed before every one of them has passed. The gap is the second destroying step: `git worktree remove` runs on answers read before the reset. The plan says git itself meets a change made during the reset. In my runs git did not meet two of the kinds the step checks for, and the files were deleted with exit 0.

There are three candidates. One re-read ends D1 and D2; D3 is a separate small move. No wiring mistake that still compiles was found.

Every run used a scratch repository of mine, whose `reset` prints and then sleeps, or only prints. The code was a copy from `git archive b53f71704f`. Git 2.54.0, GNU Make 3.81, Bun 1.5.0. Nothing ran against this repository.

### D1: check the tree again after the reset, before git deletes it. Strong

`scripts/worktree/worktree.service.ts:268`

The doc at `:98-99` says "a change made during the reset is met by git alone". Decision 7 and the message of `L7.11` say git refuses then. That holds for a lock and for uncommitted work under git's default config. It is false for the two checks the step added because git does not make them:

| During the reset | What happened | Exit |
|---|---|---|
| `git worktree add &lt;tree>/nested/in` in an ignored folder, with an unsaved file in it | both trees deleted, the inner one listed as `prunable` | 0 |
| an untracked file written, with `status.showUntrackedFiles=no` | the file deleted | 0 |
| the same file under git's default config | git refuses, the file is kept | 128 |

A reset destroys a stage's resources, so this window is likely longer than the prompt's. I did not time a real one. The old code had the same window. What is new is the claim that git covers it.

Before:

```ts
const worktree = yield* getRemovable(dir)
const { tree } = worktree
yield* programs.run('make', ['-C', tree, 'reset'], { env: … })
yield* programs.run('git', ['worktree', 'remove', tree])
…
return worktree
```

After:

```ts
const { tree } = yield* getRemovable(dir)
yield* programs.run('make', ['-C', tree, 'reset'], { env: … })
// The reset takes its time, and git deletes a worktree the tree holds, or a file its config hides.
const worktree = yield* getRemovable(tree)
yield* programs.run('git', ['worktree', 'remove', tree])
…
return worktree
```

- **Run with the change:** the first two cases are refused with the step's own sentences, exit 1, both files kept.
- **Tests:** `scripts/__tests__/worktree` gives 80 passed and 1 failed. The failure is "names the branch the tree stood on when it was removed, not when it was asked", whose scripted list needs a third answer.
- **Cost:** git's reads run three times. The stage is still gone in these cases. A window of milliseconds remains between the last read and git's removal.
- **Texts to change with it:** the doc at `:98-99`, and the sentence in `docs/knowledge/tooling.md` on when the checks run again. The false sentence in `L7.11`'s message is corrected in the PR's description.
- **`behaviour-only-as-asked`:** a fix of a loss of stored data counts as asked.

### D2: report the commit the tree stood at when it was removed. Worth exploring

`scripts/worktree/worktree.service.ts:283`

`remove` answers the `Worktree` read before the reset. On a detached tree the printed commit is the last name its commits have (Decision 3). A commit made during the reset leaves the tree clean, so git removes it, and the report names the older commit. In my run `eaff71a` was committed and the report said `72260c9`, exit 0.

The change is D1's. With it, the same run printed `52d1112`, the new commit.

### D3: find the symlinks before the reset, so nothing that reads can fail after the removal. Speculative

`scripts/worktree/worktree.service.ts:271`

`readDirectory`, `lstat` and `readLink` run after the tree is gone. If one fails, the command ends in a stack trace and `describeRemoved` never prints. For a detached tree, the commit is then named nowhere. I showed it with a parent folder that can be written but not listed. By reading, a sibling link removed between `readDirectory` and `lstat` by a second removal does the same; that was not run.

Before:

```ts
yield* programs.run('git', ['worktree', 'remove', tree])
const entries = yield* fs.readDirectory(folder)
const links = yield* Effect.filter(…)
yield* Effect.forEach(links, (link) => fs.remove(link), { discard: true })
```

After:

```ts
const links = yield* listLinksTo(tree)   // the same reads, before the reset
yield* programs.run('make', …)
yield* programs.run('git', ['worktree', 'remove', tree])
yield* Effect.forEach(links, (link) => fs.remove(link), { discard: true })
```

Cost: a link made during the reset is left dangling. The reads themselves are older code. What the step adds is a report that now carries the commit's only name.

### The questions of the brief

- **Order of checks and effects.** `getRemovable` runs all its checks, then the reset, then git's removal. The body holds that order, not the types. `remove` takes a folder and checks it itself (`method-applies-its-own-rules`), so no caller can skip a check. A type could not state that a check is still fresh, so I propose none.
- **Checks that go stale.**
  - Between the prompt and the reset: covered by the second check.
  - Between the reset and git's removal: D1 and D2.
  - Between `ensureNameFree` and the symlink in `setUp`: `AlreadyExists` leads to the check again, nothing lost.
- **Is `list` the one place for paths?** Yes, for every entry of git's list: `:182`, `:238` and `ensureHoldsNone` all read it. The other operands are `fs.realPath(dir)` in `getRemovable`, and git's `--show-toplevel` for `tree` in `setUp` and `here`. The last two are printed paths. The plan's runs show `--show-toplevel` in the disk's spelling from a shell in another letter case (`v4-runs/letter-case.txt`, not repeated here), so no caller compares a list path as printed. The exception is an entry whose folder is gone, which holds nothing to lose.
- **Policies.** All of `WorktreePolicy` and `StagePolicy.ensureKind` are pure `Result` functions over values, with no dependency (`business-rule-is-pure`, `pure-code-returns-plain-values`).
- **Units that only forward.** None is added. `readUnchecked` went with its one caller. The range adds no service.
- **Beyond the Shape.** Nothing. Each new check, error and variable is in the Shape's table of what it saves.
- **Wiring.** `refusalByKind` is total over `StageKind`, and the mode table in `start` is indexed by `AppMode`. The kind check stands in all four stage methods, held by the body; the Shape settled that form in row 7, so I do not raise it.

### The three claims

1. **Neighbours.** The units follow the neighbours their rows name. `ensureUnlocked` has the form of the other policy checks. `AppEnvMissingError` sits beside what raises it, as in `scripts/scripts-confirm.ts:4`. The kind check in `testE2e` is the line `reset` has. I found no divergence the Shape does not state.
2. **No unit already has a new unit's purpose.** Searches over tracked files, `repos/` left out:

```text
git grep -nE "git-common-dir|worktree list|'locked'" -- '*.ts' '*.mjs' (no docs, no tests)
  buildGitDirs, buildLinked, WorktreeGitDirs: only scripts/worktree/{worktree-state,worktree.service,worktree.model,remove-worktree.command}.ts
git grep -nE "class \w*(Exit|Spawn|Program|Process)\w*Error|type \w*(Program|Process|Exit)\w* =" -- '*.ts'
  ProgramError: no line printed; the pattern asks for a character run my own class names do not match,
  so I also read `git grep -n "ProgramError"`: declared once, scripts/scripts-program.service.ts:27
git grep -n "AppEnvMissingError|ScriptsAppEnv|appEnvFileName" -- '*.ts'
  AppEnvMissingError: declared once, scripts/scripts-app-env.ts:12
git grep -n "WorktreeLockedError|WorktreeNotFoundError|SetUpOptions|WorktreeGitDirs" -- '*.ts'
  each declared once: worktree.model.ts:80, :47, worktree.service.ts:37, worktree.model.ts:110
git grep -nE "…|ensureUnlocked" -- '*.ts' (no tests)
  ensureUnlocked: worktree-policy.ts:37, its one call worktree.service.ts:243
```

   The searches by a pattern of class names (`class \w*…Error`) printed nothing even for classes that exist, so they prove nothing. The claim rests on the searches by name and on reading `scripts/` whole. A unit of the same purpose under another name outside `scripts/` is therefore not ruled out for the errors and `ProgramError`.
3. **Service names.** The range adds or renames no module service, so `name-carries-its-role` has nothing to judge. `WorktreeService`, `StageService` and `ProgramService` are older names, already on the roadmap. The renamed method `setUp` is a verb.

No fold or merge of units is proposed.

My scratch folders stay under `&lt;work>`. The worktree's `git status --short` is empty.

Not judged: the test files under `scripts/__tests__/` as tests (I read the shared support in `testing/`, and ran `__tests__/worktree` over D1's change only); the wording of `docs/knowledge/aws.md` and `docs/knowledge/roadmap.md`, which other passes own; the behaviour on Linux and of a real Alchemy reset, which were not run.


## The outside read

A `general-purpose` agent (`opus high`, 48,989 tokens) ran the `code-review` skill at `high` over the same range, with no Shape and no decided findings. One finding, `scripts/worktree/worktree.service.ts:127`, important: `git worktree list --porcelain -z` needs a git that has `-z`, which the skill put at 2.36 from memory. The `implementer` then read git's release notes: `Documentation/RelNotes/2.36.0` introduces it. End: `docs/knowledge/tooling.md` names 2.36 as the least git the two targets need; no fallback and no version check, which nobody asked for.

## The decision on each, and its end in `L7.17`

- HW1: fixed, by another fix than the one the second reader saw hold. That one (an entry reached by a link keeps its printed path) ended HW1 and opened two faults the `implementer` showed in scratch repositories: a worktree moved into another tree's ignored folder was deleted with its untracked file, and `make worktree`'s command run twice moved `PORT_BASE` from 3010 to 3020. `list` now answers one entry a folder, the folder's own before one whose path is a link. The main session ran the scratch script again on `L7.17`: the report names `wt/feature`; the locked tree is refused, exit 1; the nested file is kept; `PORT_BASE=3010` both times.
- D1, D2, HW4: fixed: `remove` checks the tree again after the reset and reports that last read.
- HW3: fixed: `remove` refuses a real path a link has taken, before the reset and after it.
- D3: fixed: the links are found before the reset. Cost, in the commit: a link made during the reset stays dangling, and a file that takes a found link's name during it is deleted.
- HS1: fixed: `GNUMAKEFLAGS` emptied too.
- HW2: the not-found sentence alone; the walk of the disk is a `Later` line.
- HW7: one line in `tooling.md`.
- I1, I2, HW5, R2, R1 with R3, HS3, HS4, HS5: cases added or sharpened, each seen red on a wrong body; no fault in the source.
- R4, R5, R6, R7: fixed. I3: corrected by a sentence of `L7.17`'s message.
- HS2, HW6, and the case the new `list` leaves (a tree moved by hand with a link at its old path, removed by its new path: reset, then git fails with exit 255, the tree kept): `Later`, each put to the owner.
- R8 (`scripts/CLAUDE.md:38`): an instruction's line, the owner's to change.
