# L28: the check of its Shape

Rules (`opus medium`) and Design (`opus high`) read the first draft; the shaper (`opus high`) revised it. The whole workflow: 4 agents, 853,652 tokens.

## Answer

Revised Shape at /private/tmp/claude-501/s/964436684703/scratchpad/l28-shape/tool-tests-shape-v2.md (diff tool-tests-v2.diff, commits-v2/). Tool cases: 125 before, 77 go, 48 stay (the first draft: 79 and 46). Of the 77, 35 leave every break held by a staying case and 42 leave at least one held by none (33 loud or nothing lost, 9 quiet, which are five breaks). Unit run: 582 cases in 95 files before, 505 in 88 after (both run in my copy). Diff: 13 files, 19 lines added, 928 removed; the tests alone 16 and 922. Per commit: L28.2 547 cases, L28.3 510, L28.4 505. Exit codes with the whole diff and again on each of the three commits: make lint 0, bun fmt --check 0, make typecheck 0, make doc-lint 0, make link-check 0, make test-unit 0. Plants over the unit suites of scripts, runtime, apps/web, packages/config and kernel/config: 37 of 37 breaks on the kept claims are red. The three commit diffs applied in turn give the same tree as the whole diff.. 14 findings: 14 taken, 0 declined.

## Findings

- R1 [rules] intent Part 485, third row: the Keep table is kept whole Decision 3; scripts/__tests__/stage/reset.command.test.ts:59 — The edit of a case the owner keeps whole is not needed. The precedence of the flag over the .env lives in StageService.resolve, which every stage command calls. With the flag planted to lose to the .env and reset's old fixture restored, start-app's kept refusal over a tree's .env turns red, and it is green without the plant. — shown — fix: Leave reset.command.test.ts untouched. In start-app.command.test.ts provide layerDotEnvTest('STAGE="app-template_main"\n') instead of NoDotEnvTest to the kept refusal, and point the 'flag wins' row at it. Decision 3 and its question then go.

- R2 [rules] strict removed-case-leaves-its-claim-proven The cases, create-worktree: 'keeps a link that already holds the name, wherever it points' — The Shape says 'seen: finishes on a second run as on the first', but that case only has a link to its own tree. A link to another tree that is refused, or silently replaced by a link to this tree, leaves every scripts case green. The replacement is quiet and also passes make typecheck, so the 36/43 split and the list of quiet breaks are each off by one. — shown — fix: Correct the row: 'a link to its own tree: seen; a link to another tree: nothing; refused is loud, replaced is quiet'. Change the counts to 35 and 44 and add the break to Decision 2's quiet list. The case still goes by his second row.

- R3 [rules] strict two-rules-pull-apart Commits table, L28.3 — The message of L28.3 counts 8 of its 37 cases with no holder but names only rule-tested-once-at-its-lowest-unit. Those 8 bend the strict removed-case-leaves-its-claim-proven, and an owner's instruction decides a change only where its message names the line it bends and the cost. — n/a — fix: Add removed-case-leaves-its-claim-proven to L28.3's message, with the 8 cases and what breaks for each (buildStart, buildRepairE2e, the three refusals of ensureStage, the shared prefix, the one-line git dirs, the lock's second line).

- R4 [rules] strict claim-only-what-was-seen Commits table, L28.2 — The subject 'Cut the scripts' cases that fail loud' is false. This commit removes the cases on --keep, the modes, STAGE for the e2e run and the tree's own port base, which Decision 2 calls quiet. A reader of git log --oneline would take the whole cut as loud. — n/a — fix: Use a subject that says what goes, such as 'Cut the scripts' argument and port cases'. The quiet breaks stay in the body.

- R5 [rules] strict one-home-per-requirement Decision 4; scripts/CLAUDE.md:38 — The new clause 'the classes of statics beside the commands have no test of their own' lists what git ls-files reproduces. The next change that follows behaviour-lands-with-its-failing-test and rule-tested-once-at-its-lowest-unit puts a test at such a class and makes the line false. The Shape says the present line stays literally true, so nothing forces an edit. — n/a — fix: Drop Decision 4 and commit L28.5 and leave the line as it stands. If he wants the wording narrowed, drop the last clause; once the line lands, ask him about the replays, as toolkit-replays-on-the-owners-word says. — for the owner

- R6 [rules] strict rule-reads-whole-alone; rules-agree-where-they-meet Decision 6; the line drawn for .claude/rules/tests/source.md — The drawn line uses 'a stage', a word of this project's deploy tool, in a rule that must bind in any project. It also frees a developer's tool from a test in behaviour-lands-with-its-failing-test alone, while test-checks-a-requirement (strict) loads on the same test files and still asks for both edges of a tool's limit, so the two rules answer one case differently. — n/a — fix: Hand the branch a neutral wording ('unsaved work, a deployed environment, a secret'), and name test-checks-a-requirement as the second rule that must take the same case in its Applicability. — for the owner

- R7 [rules] intent Part 485, second row: the main path of make worktree stays Decision 2, first row (make worktree KEEP=1) — The question does not tell him that KEEP=1 is the documented route of every lab: .claude/skills/lab/init.md:10 runs make worktree NAME=<slug> KEEP=1, and docs/knowledge/tooling.md:788 gives KEEP=1 as part of the .env repair. For a lab it is the main path he keeps, and its break is quiet: with --keep ignored all scripts cases pass and bun lint is clean. — shown — fix: Add the two places to the row and recommend that the 13-line case 'keeps the branch with --keep' stays, as part of the main path. — for the owner

- D1 [design] strict removed-case-leaves-its-claim-proven Shape, table of create-worktree.command.test.ts, row "leaves no link and no .env where git refuses the branch's rename"; decisions 2 and 7 — The Shape calls the break loud, but the dropped case is the only one that stops a tree from taking another tree's stage. Input: agent-1 is set up as x, then agent-2 is set up with the same name. If the rename's failure is passed over, the script exits 0 and agent-2/.env holds STAGE=app_x, agent-1's stage. If the .env is written before the rename, it exits 128 but leaves the same .env. Both breaks are green in the unit cases, typecheck and lint after the diff, and red under the base's case. That a later reset of one tree then takes the other's data is read, not run. — shown — fix: Keep this case, in place of "refuses a directory that takes the name, before it changes anything" (whose break only renames a branch before a refusal) or beside it, and correct the row and decision 7. — for the owner

- D2 [design] strict removed-case-leaves-its-claim-proven Shape, decision 2 ("None destroys work, a stage or a secret") and the row "leaves the tree's .env readable and writable by its owner alone" — ConfigWriter's cases hold the writer, not that setUp leaves the file as the writer made it. Input: a chmod 0644 after the write in setUp. Outcome: the file with ANTHROPIC_API_KEY is readable by others, nothing is said, and every unit case, typecheck and lint is green. The base's case was red under it. So a quiet break that exposes a secret is missing from decision 2's table. — shown — fix: Add one line to the kept case "renames the branch wt/<name> …": assert.strictEqual((yield* fs.stat(`${tree}/.env`)).mode & 0o777, 0o600) (seen red under the break, green without it). If the owner's row "the write of the env file: removed" stands as is, name the break in decision 2 and drop the sentence. — for the owner

- D3 [design] strict removed-case-leaves-its-claim-proven scripts/__tests__/worktree/create-worktree.command.test.ts, makeWorktree (the kept case "finishes on a second run as on the first"); Shape, decision 2, row 2 — The kept second-run case runs over an empty git worktree list, so it cannot see the tree's own port base counted as taken, which the Shape lists as a quiet break. With the tree listed in the fixture, the case is red under that break and green without it. The quiet breaks fall from five to four. — shown — fix: Add to makeWorktree's stdout: 'git worktree list --porcelain -z': printWorktrees([[`worktree ${tree}`, 'HEAD 1a2b', 'detached']]). Remove row 2 of decision 2 and count four quiet breaks. printWorktrees then has two readers, so it leaves decision 8.

- D4 [design] form minimal-inside-each-unit Shape, decision 4 and commit L28.5; scripts/CLAUDE.md:38 — The present line stays true after the cut, as the Shape itself says, so nothing forces the edit. The added clause ("the classes of statics beside the commands have no test of their own") asks nothing of an agent and goes false with the first such test. Decision 6's rule line is what would stop such tests. — n/a — fix: Drop L28.5 and leave scripts/CLAUDE.md:38 as it is; keep decision 6. — for the owner

- D5 [design] strict claim-only-what-was-seen Shape, decision 2, row 3 ("make app-start MODE=local or stack runs as dev") and the buildStart row — The row names only a dev command lost whole. The same dropped case also held dev against deploy. Input: buildStart runs `alchemy deploy --stage=<tree's stage>`. Outcome: unit cases, typecheck and lint stay green, and the tree's stage is planned outside dev. By reading, Alchemy then asks to approve the plan on a terminal and changes nothing without one, so it is not unasked, but it is a deploy and the owner should see it in the row. — shown — fix: Add to row 3: a dev swapped for deploy passes every gate, and Alchemy then asks to approve the plan (read).

- D6 [design] strict claim-only-what-was-seen Shape, table of worktree-setup.test.ts, row "buildPortBase > the six rows with a base taken …" — "Loud: a port in use" is shown only for two equal bases. Where bases overlap in part, one tree's api can meet another tree's web port. In a probe a listener on localhost started beside a Bun.serve on the same port of every address, with no error. It needs a base set by hand, as the scripts write steps of 10, so it stays a rare case. That the api and Vite bind these two ways in a real start was not run. — shown — fix: Write in the row: loud for equal bases; a partial overlap, only from a base set by hand, may be quiet. The case still goes.

- D7 [design] strict claim-only-what-was-seen Shape, Commits, the subject of L28.2 "Cut the scripts' cases that fail loud" — The subject says the cut cases fail loud, but this commit removes the KEEP, port base, MODE, STAGE and app.env cases of start-app, test-e2e and create-worktree, which decision 2 lists as quiet. A reader of git log --oneline gets a false fact. — n/a — fix: Name what goes, for example "Cut the scripts' cases of arguments and ports".

## Taken

- R1: reset.command.test.ts is untouched. start-app's kept refusal of prod now runs over a tree's .env (STAGE="app-template_main"). With the flag planted to lose to the .env it is red; with the old fixture everything is green. The first draft's question on reset is gone (decision 4).

- R2: Both plants repeated and green: a link to another tree refused (loud), and replaced (quiet, typecheck and lint exit 0). The row is corrected and the break is in decision 3's table. The split was recounted case by case with the definition stated: 35 held, 42 not, of 77.

- R3: L28.3's message now names removed-case-leaves-its-claim-proven with the 8 cases and what breaks for each. L28.2 and L28.4 name it with their own counts too (29 of 35, 5 of 5).

- R4: The subject is now "Cut the scripts' argument and port cases"; the quiet breaks are named in the body.

- R5: Commit L28.5 and its decision are dropped, and scripts/CLAUDE.md is untouched. Its last point stays true as it reads, which decision 6 says, so no question is left.

- R6: The rule wording is neutral (unsaved work, a deployed environment, a secret) and covers both rules, test-checks-a-requirement and behaviour-lands-with-its-failing-test. Found while checking: .claude/rules/tests/cases.md is already at its 120-line limit, so the branch must also move a rule. That cost is in the question (decision 5).

- R7: The case "keeps the branch with --keep" stays in the diff (13 lines, red under two plants of the break). Both documented uses of KEEP=1 are in decision 2, as a question to the owner.

- D1: The case "leaves no link and no .env where git refuses the branch's rename" stays in the diff. It is red under the .env written before the rename, the link written before it, and the refusal passed over. It is kept beside the taken-folder case, not in place of it: the list's words "the taken name" match that title. The swap is an option in decision 7; whether the case stays is asked in decision 2.

- D2: The mode assertion is added to the main path's case, whose title now ends "for its owner alone". It is red under a chmod 0644 and under a writer bypassed. The same wrong claim stood in the app-env row (the stack's .alchemy/app.env at 0644 is green everywhere); that row is corrected and the break added to the quiet list.

- D3: makeWorktree now lists the tree as git does. "finishes on a second run as on the first" is red when the tree's own port base counts as taken, and everything is green without the line. The break leaves the quiet list; printWorktrees has two readers and leaves the supports' decision.

- D4: The same end as R5: L28.5 is dropped, and the rule question (now decision 5) stays.

- D5: Repeated: dev swapped for deploy passes the unit cases, typecheck and lint. It is in the first row of decision 3's table, with Alchemy's approval read at deploy.ts:203.

- D6: The buildPortBase row says equal bases are loud, and a partial overlap from a base set by hand may be quiet. My own probe gave the same result: two of Bun's servers on one port give EADDRINUSE, while a localhost server beside one on every address listens.

- D7: The same end as R4: the new subject for L28.2.

## Unverified

- - make check whole, the e2e run, make worktree, make app-start and make reset: not allowed here, so not run.
- Read from the code, not run: what a floci restart shows at first use, two trees on one port in a real start, how the api and Vite bind their ports, the worker's start without its key, Alchemy's refusal of a bad stage name and its question before a deploy, and a reset of one of two trees that share a stage.
- Runs of others that I did not repeat: the first draft's "seen" for loud breaks with no holder; its plants on --force, a failed git read, the pick always deploy and the secret's JSON; the push of a renamed branch; what a broken order of make worktree leaves in a real repository (the review's); the inspector port's EADDRINUSE and Vite's exit on an empty cache (the list's).
- Decision 11's search for units left without a reader is the first draft's, not repeated; lint and typecheck pass.
- Seen beside the step in a scratch repository, by the script itself: create-worktree --name x --keep in a second tree exits 0 and writes the first tree's STAGE=app_x. It is a fault of production code and is proposed for Later (decision 10).

- slips: None that I know of. My files are under shaper-v2/ and the named result files; git reset --hard and git checkout ran only in my own copy, and the first draft's files are as they were.

- rules not judged: The gates on each of the four drawn commits taken alone (only the whole diff was run); the 582-case count before the cut; the 'seen' rows beyond the five plants rerun; every 'read' row except e2e.test-setup.ts:78; the 25 rule files on production code (deploy, effect, typescript and 19 of principles), read by rule id only, as the diff changes no production file.

- design not judged: The four commits' gates one by one (only that together they give the same tree as tool-tests.diff outside repos/). What a floci restart, a reset of a stage two trees share, Vite on an empty cache or the worker without its key really do, as no app start, reset or e2e run is allowed here. The Shape's count "36 with a holder, 43 without", beyond the cases planted.
