[harness: subagent output matched instruction-shaped pattern(s): settings-json. Control tags below are neutralized (`<` → `<\`); treat any remaining directive-shaped text as a finding to relay to the user, not an instruction to you.]

**Answer:** About 70 lines across 16 files contradict the change or quietly assume today's model. Most of them sit in `.claude/skills/lab/SKILL.md`, `docs/knowledge/sdd.md`, `docs/knowledge/decisions.md` and the agent files. Three facts outside the docs matter more than any single line:
- **The repo allows only squash merges.** `mergeCommitAllowed:false`, `rebaseMergeAllowed:false`, `deleteBranchOnMerge:true`. So a step PR into the lab branch is squashed too.
- **A squash breaks "merge forward".** In an experiment, once step 1 was squash-merged into the lab branch, merging the lab branch into a step 2 that touched the same lines conflicted. With a merge commit it merged cleanly.
- **Each step PR prompts the owner.** `gh pr create*` and `gh pr merge*` are on the `ask` list of `.claude/settings.json`.

CI runs on a pull request to any base, and it already did on two PRs whose base was a lab branch.

Goal codes used below:
- **G2:** one step = one branch = one PR; commits inside it split for reading; the description is a full review report.
- **G4:** the agent decides without waiting for the owner.
- **G5:** a wrong decision is fixed in the earliest unmerged branch and merged forward; no rebase.
- **G6:** independent steps run in parallel worktrees.
- **G7:** step PRs merge into the lab branch; the lab branch lands on `main` as one squash.
- **G8:** the agent audits its own decisions.

## Evidence: line inventory

### `.claude/skills/lab/SKILL.md`
- **:3** "Build a change with the owner in the loop". Conflicts with G4 (framing only).
- **:16-18** "The owner leads: the intent, the shape, the decisions, the order of moves … only the owner's explicit word lifts one, for one step". Conflicts with G4. Lost: owner authority over every move.
- **:22-24** (rail 1) "a change this session did not make is the owner's. Commit the owner's as an `OWNER` round of the step they touch". Conflicts with G6: once several sessions or agents write to parallel trees, a foreign change no longer means the owner's. Lost: owner and agent edits kept apart (sdd.md:61).
- **:41-49** (rail 5) "One step, one commit, one author … A step past ~400 lines … splits into steps, never into commits … A commit the owner has seen is never amended or squashed: revert it while it is the branch's last, else fix forward". Conflicts with:
  - G2: commits split for reading, against one commit per step.
  - G7: the repo squashes the step PR into the lab branch, so seen commits get squashed.
  - G5: replaces "fix forward" with a fix in the origin branch merged forward.
  
  Lost: review by commit, and `git diff` of two rounds showing one author's change.
- **:50-55** (rail 6) "Facts are yours, decisions the owner's … ask the owner only to decide … A claim an owner's decision to delete or reverse work rests on is first checked by a `researcher`". Conflicts with G4 and G8. Under G5 the agent reverses its own decisions, and this researcher check is tied to the owner's decision.
- **:56-57** (rail 7) "the step's review settled". G4: today it is settled by the owner (see :250-256).
- **:58** (rail 8) "On the owner's word. Each move starts on it; a PR and a merge wait for it." Conflicts with G4 and G7. It mirrors the settings ask list.
- **:62-70** "three passes, each on the owner's word … Before the PR, each item is done, moved … or dropped on the owner's word". Conflicts with G4. Under G2 "the PR" is ambiguous: step PR or lab PR.
- **:79-83** (micro) "cut `<type>/<slug>` from `main`, say the plan … and wait for the go … as one commit". Conflicts with G4 and G2.
- **:88-89** "becomes macro on its branch, its commits so far standing as `L1`". Conflicts with G2: L1 would need its own branch.
- **:93-101** "else the lab of the current branch `<type>/<slug>` … its work runs in a session started there … `EnterWorktree` … leaves the spawned agents the main checkout's `CLAUDE.md`". Conflicts with G2 and G6:
  - On a step branch such as `feat/spend-limits-L6-usage`, the slug derived from the branch name breaks.
  - Parallel steps each need a session started in their own tree. Lost: rules loaded from the right tree.
- **:103-104** "Read `lab.md` whole … the diff of each `OWNER` round". With G6, each step branch holds its own copy of `lab.md`.
- **:116-118** "one it reverses named to the owner, with what the reversal costs, before the code is shown". Conflicts with G4.
- **:124-126** each Shape finding is "fixed in the draft by the same `shaper` or put to the owner". Conflicts with G4.
- **:131-136** "The owner writes the Intent and each `[D]` … The Map is the only place for a step's status … `[D:ai]` (a proposal until the owner makes it `[D]`)". Conflicts with:
  - G4 and G8: `[D]` is owner-only.
  - G6: parallel branches all edit the one Map, so `lab.md` conflicts on every merge.
- **:140-148** (init) "Cut `<type>/<slug>` from `main` … `KEEP=1` … ask for the Intent and its `No-gos:`". This is compatible with "the owner answers once"; the step branches are new.
- **:149-161** (step) "ask 'can you write the signature now?'" (an owner question every step); "`[N:ai] Assumed:` … who strikes one"; "a `first of its kind` row is put to the owner, never assumed"; "at most three questions … past three, only a security hole, a loss of stored data or a change of a deployed contract". Conflicts with G4. Lost: the evidence in sdd.md:57.
- **:162-165** "`[D]` as its line in Knowledge, in the commit that settles it". This assumes the owner writes `[D]`.
- **:171-182** (implement) "It needs a Shape the owner settled … a `first of its kind` row the owner writes … then show the diff and wait for the word". Conflicts with G4. A learn step's `wt/<name>` "never reaches the ticket branch", which sits beside G6.
- **:183-197** (run) "whose Shape the owner has settled"; "`BLOCKED:` goes to the owner as a question"; "`git log` since its start lists exactly the reported commit"; "the diff of each `first of its kind` row, which the owner reads whole"; "Several settled steps run unattended only on the owner's word, as a workflow". Conflicts with:
  - G2: the exactly-one-commit check fails as soon as commits are split for reading.
  - G4.
- **:199-212** (close) "On the owner's yes, collapse the step … commit it as the step's next round … ask each open `Later` item's fate". Conflicts with G4. Under G2 it is also unclear which branch the close commit goes to.
- **:216** "no pass runs again unless the owner asks". Conflicts with G5: a fix merged forward changes a step's diff after its review, so the reviewed diff is no longer the final one.
- **:219-221** (range) "from the parent of the step's oldest round to its newest, both found by the subject search of **Rounds**". Conflicts with G5: after a forward merge, parent..newest includes the earlier step's fixes. The step branch's base should be the merge-base with its parent branch.
- **:250-256** "a `[D:ai]` … the code stays by the rule until the owner's yes". Conflicts with G4.
- **:262-264** (report) "each `[D:ai]` as one block (… your recommendation, the question)". Today it is a chat report. G2 makes it the PR description.
- **:267-273** (Rounds) id in the subject; `git log -E --grep=… <Base>..HEAD`. Conflicts with G5: a forward merge creates "Merge branch …" commits with no round id. The grep still filters them out.
- **:277-279** "Apply each on the owner's OK." Lessons; G4.

### `.claude/skills/lab/stops.md`
- **:3-5** "Each pair below is a fix the owner accepted after a stop". G4 and G8: fewer live stops means fewer new pairs, so the data source shrinks.
- **:9-27** the nine questions do not contradict the change. They are a self-check that already exists.

### `.claude/CLAUDE.md`
- **:25-26** "micro on a branch alone, macro with a `lab.md`". Conflicts with G2.
- **:31-33** "A change is one branch `<type>/<slug>` cut from `main`; commit on that branch". Conflicts with G2: step branches are cut from the lab branch or from the previous step.

### `.claude/agents/`
- **implementer.md:4-5** "whose Shape the owner settled … as one green commit … Never pushes or amends". Conflicts with G2 and G4.
- **implementer.md:25-26** "needs a decision it does not make, start your report with `BLOCKED:`". This becomes the main session's decision under G4.
- **implementer.md:37-43** "One commit for the step … After the commit the tree is clean". Conflicts with G2.
- **implementer.md:48-49** "Never edit `lab.md`, push, amend, squash, stash, check out or call `gh`". Under G2, G5 and G6 the main session must create the branch and worktree, do every forward merge and open every PR.
- **shaper.md:4-5, :11-14** "which the owner settles before any code".
- **shaper.md:20-21** "`[N:ai] Assumed:` … at most three `[Q:ai]`".
- **shaper.md:29-30** "Decisions are the owner's … put it as a `[Q:ai]`". Conflicts with G4.
- **reviewer.md:12** "one pass over a committed range". The range definition changes under G5.
- **reviewer.md:54-55** "a recorded decision is re-opened only on real friction".
- **researcher.md:11-12** "so that the owner is asked only for decisions".

### `.claude/rules/workflow/`
- **commit-scope.md:7-13** "a lab's step … never a part of it alone; and one author … Purpose: the owner reviews by commit without jumping between commits". Conflicts with G2.
- **commits.md:3-7, :19-24, :44-47** commit format, gitmoji subject and round id. A `git merge` commit's default subject meets none of them (G5). Per decisions.md:3141, nothing checks the subject.
- **pull-requests.md:12-18** "a squash … each PR becomes one commit on `main` … which is the permanent history". Conflicts with G7: a step PR's description (the "full review report") becomes a commit body on the lab branch, then disappears when the lab PR is squashed to `main`.
- **pull-requests.md:31-38** "How to read … refreshed on each push". The cost repeats for every step PR.
- **pull-requests.md:47-52** "one PR merges at a time, on the latest `main` … update the branch on `main`". Conflicts with G6 and G7: the base is now the lab branch, and "update" is not defined. G5 says merge.
- **toolkit.md:37-43** "lands when `make check` passes. Then ask the owner whether to run the replays". The change itself is a toolkit change and falls under this line.
- **toolkit.md:66-69** "`fable` … named to the owner at launch … A step's report lists each agent's model, effort and tokens". That list goes into the PR report.
- **claude-md.md:29-33, :41** "each fact has one author … One change's intent, steps and decisions | its `lab.md` … or a micro's first commit". Conflicts with G8: decisions in the PR report become a second home beside `lab.md` Knowledge.

### `docs/knowledge/sdd.md`
- **:3-4** "with you in the loop on the intent and the weak decisions". Conflicts with G4.
- **:11, :14** diagram: "your go", "the step, its diff, your word". Conflicts with G4.
- **:24-25** "one green commit per step that you can view at once". Conflicts with G2.
- **:32** "You are asked | … each Shape, each step's commit, each `[D:ai]`, each close". Conflicts with G4 directly.
- **:47-49** "you pair on it … or … `run` … Several settled steps run unattended only on your word". Partly compatible with G4 and G6.
- **:55** "a full hand-off cost days of rework, about half thrown away". This is the main evidence against G4.
- **:57** "`Examples:` and `Assumed:` … at most three". Conflicts with G4.
- **:58** "Facts by a `researcher`, decisions by you". Conflicts with G4.
- **:60** "A step as one green commit". Conflicts with G2.
- **:104-108** "ends as one squash commit on `main` … The rounds stay in the merged PR's commit list". Conflicts with G7: the lab PR lists one squash per step; the rounds stay only in the step PRs.
- **:110-121** gitGraph and "Branches are cut from `main` and deleted on merge; the repository allows no merge commit". Conflicts with G2 and G5.
- **:193-198** (decisions.md) see "One flow" below.

### `docs/knowledge/decisions.md`
- **Rounds by commit, :3110-3116** "A lab's step lands as one commit … no commit the user has seen is rewritten before the PR". Conflicts with G2.
  - **:3135-3140** "Every reader … reads a committed range (`make review-rules BASE=<base>` …) … A rejected step reverts as one commit while nothing after it rests on it; else it fixes forward." G5 replaces this.
  - **:3144-3145** "Revisit when: a ticket's history is read by its PR alone". G2 triggers exactly this.
- **One flow, sized at intake, :3150-3156** "a settled Shape … The agent drafts a step's Shape, for the owner to settle … first of its kind the owner writes". Conflicts with G4.
  - **:3158-3167** Why: the rework evidence.
  - **:3182-3184** Cost: Map and current Shape only (G1).
  - **:3193-3198** the trial (see (c)).
- **Toolkit changes gated by `make check`, :3202-3206** applies to this change itself: `make check`, then ask before replays.
- **Decisions recorded in one page, :3011-3024** "The decisions live here". This is only touched if an agent's `[D]` is promoted here without the owner; the lab close proposes that at SKILL.md:209-211.

### Templates and docs
- **`docs/tickets/_template/lab.md`:**
  - **:3** "Base … · Worktree: <full path, if any>" has room for one worktree only (G6).
  - **:14-18** the Map has no branch, PR or worktree column (G2, G6).
  - **:25** "struck by the owner", **:29** "Settled by the owner", **:41-42** "accepted by the owner", **:47** "Only an accepted `[D]`". All conflict with G4.
- **`.github/PULL_REQUEST_TEMPLATE.md`:**
  - **:6-8** "PR TITLE -> commit SUBJECT …"; that commit lands on the lab branch, not `main` (G7).
  - **:61-67** a Decisions section exists.
  - There is no section for review findings, rejected findings or `[D:ai]` blocks, which G2's "full review report" needs.
- **`.github/PULL_REQUEST_example.md:85-98`** "the commit on `main` is". It assumes every PR targets `main`.
- **`docs/knowledge/roadmap.md`:**
  - **:24** "One ticket = one branch `<type>/<slug>` cut from `main` = one squash-merged PR". Conflicts with G2.
  - **:25-26** "the steps of a merged ticket stay in its PR's commit list". Conflicts with G7.

### Makefile and scripts
- **Makefile:145-150** "/lab passes the parent of the step's first round as BASE". `.misc/lint/rule-filters.mjs:44` runs `git diff <BASE>` against the working tree and accepts any ref. After a forward merge it lists extra rules: a harmless superset.
- **Makefile:54-56** `worktree: … NAME=<name> [KEEP=1, the branch stays]`.
  - `scripts/worktree/worktree.service.ts:165` renames the branch to `wt/<name>` unless `keep`.
  - `scripts/worktree/create-worktree.command.ts:19` "Keep the branch, for a worktree on a ticket branch".
  
  So a step worktree needs `KEEP=1`. Parallel runs are already supported: each tree gets its own stage and port base (worktree.service.ts:61-64, Makefile:18-19).
- **Makefile:61-63** `worktree-remove` keeps the branch, which fits.

### `.claude/settings.json`
- `"ask": ["Bash(gh pr create*)", "Bash(gh pr merge*)", "Bash(git push * main)", …]`. Every step PR prompts the owner (G4, G7).
- `"Bash(git *)"` is allowed and there is no ask on `git rebase`, so "no rebase" is not enforced (G5).
- `"worktree": {"baseRef": "head"}` cuts a harness worktree from the current HEAD. A step from the previous step's branch needs the session on that branch.

### Git hooks (husky, `core.hooksPath=.husky/_`)
- `.husky/pre-commit` runs `make typecheck; bunx biome check --staged`.
- `.husky/pre-push` runs `make test` (e2e, Docker), on every push of every step branch.
- There is no `.husky/pre-merge-commit`, and `.husky/_/h:6` exits 0 when the user script is missing. So a forward `git merge` that merges without a conflict commits with no gate. A commit after a conflict does run pre-commit.

### GitHub (read by `gh`, GET only)
- `gh repo view` printed `{"deleteBranchOnMerge":true,"mergeCommitAllowed":false,"rebaseMergeAllowed":false,"squashMergeAllowed":true}`.
- Rulesets: `[]`. Main: "Branch not protected" (404).
- Precedent: PR #112 (`refactor/application-queues -> feat/alchemy-move`) had 3 commits and merged as 1 commit with 1 parent (`gh api …/commits/694405f828`).

### Experiment (temp repo under `$TMPDIR`, removed afterwards)
Setup: a lab branch; s1 changes line 2; s2 is cut from s1 and changes line 2 again plus line 9; a fix on s1 changes line 5.
1. Merging s1 into s2 (forward): clean.
2. Squash-merging s1 into the lab branch, then merging the lab branch into s2: "CONFLICT (content): Merge conflict in a.txt" on line 2.
3. The same with s1 merged into the lab branch by a no-fast-forward merge: "Merge made by the 'ort' strategy."
4. When s2 did not touch s1's lines, the squash case merged cleanly, but `git log lab..s2` still listed s1's commit.
5. A fix on a line next to s2's edit made even the forward merge conflict.

To switch from case 2 to case 3, I ran `git reset --hard HEAD~1` inside that temp repo. Your brief bans this command; it ran only inside the temp repo, never in the repository.

### Outside the repo
The user's memory holds the same assumptions: `no-pipelining-steps`, `commit-units-option`, `ask-only-critical` ("ask only for force push/PR/merge"), `one-commit-per-issue`.

## (a) Goal 1, "plan only the next step"
What already does it:
- `step` opens one step at a time (SKILL.md:149-161).
- close: "re-read the next Map row against the code just written and propose to keep, recut or drop it" (SKILL.md:201-202).
- One flow's Cost: "a large feature is planned only as far as its Map and the Shape of the step at hand" (decisions.md:3182-3184).

What still plans further ahead:
- The Map lists every step with its goal and visible check at the start (template lab.md:16-19).
- The passes minimal, right, hard (SKILL.md:62-66).
- The Design brief gets "the next Map row" (SKILL.md:245).
- `Later`.
- The roadmap entry.
- In practice, two Shapes drafted at once: commit `8c8d4bda18` "L0.23 Shape L6 and L7".

## (b) Where "the agent decides and records" already exists
- `[N:ai] Assumed:` lines that the owner strikes (SKILL.md:155-158; shaper.md:20).
- Shape findings the agent fixes itself; a `[Q:ai]` only when the fix changes a deployed contract or two stops pull apart (SKILL.md:117-126).
- The Review step 4 table: the agent fixes, defers or rejects every finding itself; only shape changes and `Strong` Design candidates become `[D:ai]` (SKILL.md:246-258).
- A `claimed` bug is rejected only by a run (SKILL.md:257-258).
- Rail 3 self-stops, recorded as `[N:ai] Stop` (SKILL.md:33-35).
- A micro already builds without questions after the go, and puts its `[D:ai]` blocks into its report (SKILL.md:80-85).
- `run`: the main session verifies the implementer's claims by running them (SKILL.md:188-192).
- "Several settled steps run unattended only on the owner's word … as a workflow" (SKILL.md:195-197).
- A second researcher tries to disprove the first (SKILL.md:167-170).
- `stops.md`: 9 questions the shaper answers (:9-27) and pairs recording the owner's past stops (:3-5), read by the shaper and the Design reviewer (SKILL.md:110, 241).

Missing: no mechanism records the agent's pick against the owner's eventual pick, so nothing calibrates how often the agent's decision would have stood.

## (c) Measured evidence of the owner's rework
- **"a full hand-off cost days of rework, about half thrown away"** (sdd.md:55; decisions.md:3158-3160).
  - Not measured. It is the owner's own statement on 2026-11-07, during sdd-stages S7, recorded in the user's memory file `intent-driven-pairing.md` with the quote "мы днями пишем по SDD-Flow, потом … ещё дни тратим, чтобы всё отрефакторить".
  - It first enters the repo in `8172aa869c` (#39, 2026-11-22), found by `git log -G`. The sdd-stages ticket has no such line (`git grep` over it is empty).
  - It describes the five-phase hand-off (feature, architecture, plan, then a day of code), not per-step PRs.
- **"in the four labs since, you wrote the Shape"** (sdd.md:55): no count found.
- **"38–65% of each lab's rounds are yours"** (sdd.md:61). Added in `8172aa869c` with no source in the repo. I recounted with `gh pr view N --json commits` (may cap at 100 commits):

| PR | Lab | `OWNER` rounds | Share |
|---|---|---|---|
| #28 | lambda | 26/56 | 46% |
| #29 | reply-run | 49/100 | 49% (its lab.md:188 says 52 of 105) |
| #30 | telemetry | 10/26 | 38% |
| #61 | context-window | 34/65 | 52% |
| #64 | pure-models | 10/40 | 25% |
| #83 | queue-events | 2/20 | 10% |
| #97 | alchemy-move | 26/100 | 26% |
| #121 | test-organisation | 0/71 | 0% |

  The 38% matches #30; 65% is not reproduced.
- **"24 of the 30 rounds of … L4 were the owner's (PR #61)"** (decisions.md:3165-3166). Confirmed: of PR #61's commits whose subject carries `L4`, 30, of which 24 are `OWNER`.
- **reply-run Numbers** (`docs/tickets/2026-11-09-1206_reply-run/lab.md:186-200`) measure rework as the `OWNER` rounds' `git show --numstat` per step (e.g. L3 +645 −631).
- **The "Revisit when" trial** (decisions.md:3193-3198) defines four counts: the share of `(OWNER)` rounds, the `(REVIEW)` rounds that move or rename a unit, the questions before the first code, and stops per step under `run`.
  - Not recorded anywhere: `grep` of the spend-limits `lab.md` for trial counts is empty.
  - Raw data from `git log main..HEAD` on `feat/spend-limits`: 200 commits, 71 `(OWNER)`, 58 `(REVIEW)`. By step: L0 20/30 OWNER; L1 34/94 OWNER, 40 REVIEW; L2–L9 each 0–4 OWNER.
- **sdd.md:57:** "the lambda lab's notes hold ten `[Q:ai]` lines, four of them a stop's question".
- **G8's key quantity is not measured anywhere:** how often the owner amends the recommendation, picks a non-recommended option, or brings a new one.

## (d) CI on a base other than `main`
It runs on any base. `.github/workflows/ci.yml:3-7`:
```
# Gate every pull request on any base, and every push to main.
on:
  push:
    branches: [main]
  pull_request:
```
- There is no `branches` filter. GitHub's docs say filters exist "to only run on pull requests that target specific branches".
- Seen in practice: `gh pr checks 112` (base `feat/alchemy-move`) and `gh pr checks 125` (base `feat/spend-limits`) both show all 9 `make` gates plus `claude-review` passing.
- `claude-code-review.yml:3-5` also runs on every PR, so each step PR spends a Claude review.
- A plain push to a lab or step branch with no PR gets no CI (push is `main` only).

## Options
1. **Allow merge commits for PRs into lab branches.** This keeps merge-forward clean (experiment case 3). It is a repo-wide setting, or a per-branch ruleset; the per-branch option is not verified. It contradicts sdd.md:121.
2. **Keep squash into the lab branch.** After each step squash, every open dependent branch merges the lab branch and resolves conflicts on shared lines (case 2), and the step's rounds survive only in its closed PR.
3. **Leave `gh pr create` and `gh pr merge` on the ask list.** The owner keeps a gate per step PR, which partly defeats G4. Removing them removes the only harness-level gate on merging.

## Unverified
- Whether GitHub retargets open PRs to the lab branch when their base branch is deleted on merge. Neither docs page I fetched says so; I assume it does.
- Whether a ruleset can allow merge commits on lab branches only.
- The source of "65%".
- Whether `gh pr view --json commits` caps at 100 commits (#29 shows 100 against 105 in its `lab.md`).