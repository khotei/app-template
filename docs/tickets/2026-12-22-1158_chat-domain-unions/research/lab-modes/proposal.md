# The lab's modes: the largest change that keeps the quality

Read against `80cff8a2f5` (the branch `refactor/chat-domain-unions-L2`). Paths without a revision
are at that commit; `lab.md` and `request.md` are `docs/tickets/2026-12-22-1158_chat-domain-unions/`
in the working tree, whose only changes since that commit are in those two files (`git diff --stat
80cff8a2f5 HEAD -- .claude docs/knowledge docs/tickets/_template`: empty). Nothing in the
repository was edited. This is the first proposal revised by its refutation; section 9 says what
each point changed. The ready-to-apply diff of the skill and of three agents' definitions is
`skill.diff` beside this file (`git apply --check --verbose`: "Checking patch" for each of the four
files, exit 0).

## 1. The answer in eight lines

1. **Policy, from the owner's parts 193, 195 and 196:** a build step, a module at most, is built by
   one `implementer` run from a Shape settled once, committing each unit of meaning as soon as it
   is green, so each commit runs every gate on its own state; fewer commits where meanings
   interlock. The owner's words during the build are gathered into one list after its review.
2. **Where the time went:** L2 ran 76 rounds, 42 of them `OWNER`. Reviews were already batched (at
   least 8 code reviews over 60 rounds that changed code); the cost was a round for each word: 55
   of the 74 gaps between L2's commits were under 10 minutes, 216 of about 615 active minutes. That
   is the most a change of process can save, and those minutes also hold the owner's own reading.
3. **Stays, because it caught errors:** the Shape and its Rules and Design review before code (4
   design errors before any code); the test seen red first; every gate green on each commit, run
   by the agent; one review over the whole build; the owner reading the Decisions before and the
   result after; an agent's claim run before it reaches him.
4. **Goes, because it cost time and caught little:** a round for each word; the ~400-line split
   into steps; the skeleton as the default; the main session's gate after every round (about 40
   runs in L2, 0 catches), kept once per hand-back.
5. **Commits are made as the agent builds (option B):** no stash, no saved patch, no rule change.
   The cut after a whole build (option A) stays an option with its loss window and a rule detail.
   Where the parts of a change compile only together, fewer commits is the honest form; part 30
   asked for a step as one.
6. **Where a bigger batch weakens quality, the text compensates:** Hunt and Rules get one reviewer
   for each ~1,000 changed lines, as the 400-word cap of each reviewer, not its reading, limits a
   pass; a test runs red against a placeholder body, never a missing export; a skeleton is
   proposed by a signal that can fire (a review-confirmed lost or weakened test, a build
   `BLOCKED:` on a Shape gap, a bug shown by a run) and turns off again.
7. **The text:** skill 420 → 426 lines, `implementer` 81 → 88, `shaper` 41 → 40, `reviewer` one
   line changed; the lab template and `docs/knowledge/lab.md` (section 6). No rule must change.
8. **The owner decides:** depth by a signal, step by step (M1), or a named mode for the lab (M2);
   commits as built (B) or cut after (A); a stop after the first commit, one unit of each kind, or
   none.

## 2. Today, in one diagram and ten lines

One build step by the skill's text (`SKILL.md:41-57`, `:216-252`, `:282-291`):

```
owner ──step──▶ main ──goal──▶ shaper ──Shape──▶ reviewers(Rules,Design) ──▶ main
main ──Decisions──▶ OWNER (stop 1)
main ──skeleton──▶ implementer ──make check && commit──▶ hook: make check ──▶ main: make check
main ──▶ review(Rules,Design) ──fixes──▶ implementer: 1 commit, 3 gates
main ──skeleton diff──▶ OWNER (stop 2)
main ──bodies──▶ implementer: 1 commit, 3 gates ──▶ review(Intent,Hunt,Rules,Outside)
        ──fixes──▶ implementer: 1 commit, 3 gates ──▶ OWNER (stop 3: step presented)
each word of the owner ──[DO]──▶ implementer: 1 commit, 3 gates ──▶ a review proposed
close ──▶ OWNER (stop 4)          a step past ~400 lines: all of it again, per step
```

- **L2's rounds:** 76 (`git log main..80cff8a2f5` by subject): 42 `(OWNER)`, 12 `(REVIEW)`; 60 of
  them change files outside the ticket folder, 38 `OWNER`, 11 `REVIEW`, 11 with no source (`git
  diff-tree -m --first-parent` of each, `-- . ':!docs/tickets'`).
- **Where the time went** (`git log --first-parent --format=%ct`, the 75 first-parent L2 commits,
  74 gaps):

  | Gap between commits | Count | Minutes |
  |---|---|---|
  | under 10 min | 55 | 216 |
  | 10 to 30 min | 15 | 220 |
  | 30 min or more, same day | 3 | 179 |
  | overnight | 1 | 744, not counted |

  The three long ones: L2.7 to L2.8, the skeleton's review (65 min); L2.13 to L2.14, the bodies'
  review and docs (40 min); L2.64 to L2.65 (74 min), spanning the four-agent `RunSend` research
  (`lab.md:2440-2447`). Reviews and research stay in every option. The owner sent parts 41 to 196
  during L2, 156 parts, about one every 4 minutes of active time: at most the 216 minutes of short
  gaps can be saved, and they also hold his reading and typing.
- **Gates:** about 3 runs of `make check` per one-commit round on the same tree: the agent's chain
  (`implementer.md:49`), its hand-back hook (`.claude/hooks/make-check.sh:19-20`), the main session
  (`SKILL.md:238`). About 127 in L2, the main session's about 40 of them, every one exit 0
  (`lab.md:1914-2470`). L2.19 and L2.20, built in one resume, were committed 49 s apart
  (`lab.md:2053`), which bounds one run then, if each commit ran its chain (unverified).
- **Reviews were batched already:** the `Reviewed to` lines at `lab.md:1936`, `1984`, `2191`,
  `2256` and `2369`, and the reviews of L2.37 to L2.39, L2.50 to L2.58 and L2.61 to L2.71
  (`lab.md:2288`, `2393`, `2456`): at least 8 code reviews over 60 code rounds. The five reviews
  from L2.37 to L2.71 each read 3 to 11 rounds: 5.68M tokens, 99 findings, no bug shown by a run.
- **Tokens:** 38.8M recorded for agents in L2's Notes: research 31%, review 26%, building 24%,
  shaping 19% (whether a resume's figure is cumulative is unverified). The research was the
  owner's design questions (nine studies at `lab.md:2440-2447`, two at `2380-2386`), which this
  proposal keeps.
- **The skill's text makes a word a round:** `[DO]` "by an `implementer` as one commit"
  (`SKILL.md:218`); "one fix pass, one commit" (`:244-245`); a review per round built (`:286`);
  the skeleton for any new unit (`:41-46`); the ~400-line split (`:50-51`); the main session's
  gate per round (`:238`).

## 3. The options

Costs are for one module the size of `usage` (34 files and 1,384 lines without tests, 24 test
files: `git ls-tree -r 80cff8a2f5 application/supporting/usage`), assuming about 2,000 changed
lines with tests and 3 commits. They are counts from each option's text, not measured runs.

### M1. One default, whole and committed as it builds; the skeleton proposed by a signal (recommended)

**(a) Policy.**
- A build step is the largest change one Shape settles, a module's at most (part 193: "module by
  module").
- One `implementer` run builds it in reading order; each new unit's test runs red against a
  placeholder body; each unit of meaning is committed once green, behind its own `make check`,
  with nothing of the next in the tree (option B, below).
- The owner's words during the build or its review go into Notes; one that voids the work in
  flight stops it; the rest are shown after the review as one numbered list, his picks built as
  one round by the same `implementer`. His edits are still committed by rail 1, after the build
  reports: the tree is the agent's until then.
- The skeleton round runs only on his word. The main session proposes it for the next step,
  naming the case, after a build `BLOCKED:` on a choice its Shape missed, a review that confirmed
  a lost or weakened test, or a bug a review showed by a run; after a step whose review shows none,
  it proposes whole again. This is part 28's "alerts when it is good, when bad and need step by
  step". It would have fired in this lab: L2.27's review confirmed two weakened cases
  (`lab.md:2174-2177`).
- The review reads the whole build; Hunt and Rules get one reviewer per ~1,000 changed lines.

**(b) One step.**

```
owner ──step──▶ main ──▶ shaper ──Shape──▶ reviewers(Rules,Design) ──▶ main
main ──Decisions, ≤3 questions──▶ OWNER (stop 1)
main ──run, in the background──▶ implementer: per unit: test red ▶ body ▶ make check && commit
               hook at hand-back: make check
owner's words meanwhile ──▶ Notes; one that voids the build stops it
main: make check; git log = the N commits ──▶ review: Intent, Hunt(1 per ~1k lines),
      Rules(1 per ~1k, ≤3), Design, Outside, a verifier per pass
main ──decided fixes──▶ same implementer: 1 REVIEW commit
main ──result + his words as one numbered list──▶ OWNER (stop 2) ──picks──▶ 1 OWNER round
close ──▶ OWNER (stop 3)
```

**(c) Text:** `skill.diff`; the core in section 6. **(d) Quality:** the table after the options.
**(e) Cost:** 1 step; 3 implementer runs (the build, its `REVIEW` fix, one gathered `OWNER`
round); about 11 gate runs (3 commits, the hook and the main session for the build, then 3 each for
the two later rounds); 3 owner stops; 9 to 15 reviewer runs (2 on the plan; Intent, 2 Hunt, 2
Rules, Design, Outside, up to 6 verifiers). **(f) Rules:** `one-change-per-commit` as written,
each commit green on its own state, a step "one such commit or several" (`commit-scope.md:7-8`);
`destroy-or-expose-only-on-the-owners-word` untouched, nothing taken out of the tree;
`behaviour-lands-with-its-failing-test` inside the build.

### M2. Named modes, set at `init` (parts 31, 39 and 196)

**(a) Policy.** A header line of `lab.md` names the lab's depth, set at `init` and changed on the
owner's word: **light** is micro; **standard** is M1's build; **deep** is today's macro step (a
skeleton, its bodies, a round a word, a review a round). M1's signals propose a change of depth
instead of a skeleton step.

**(b) One step:** standard as M1's diagram; deep as section 2's.

**(c) Text:** M1's hunks with rail 4 reading the header, plus:

```diff
@@ -96,3 +96,13 @@
 - **Macro** is everything else: `init`. A micro that breaks a condition midway stops, says which,
   and becomes macro on its branch, its commits so far standing as `L1`: `init` there runs no
   stage, the owner writes the Intent, and the Map opens with `L1` as built.
+
+A macro lab runs at the depth its header names, set at `init` and changed on the owner's word:
+
+| Depth | A step's build | Its review | The owner asked |
+|---|---|---|---|
+| standard | whole, committed as it builds (rail 4) | once a build; his words gathered | at the Shape, after the review |
+| deep | a skeleton, then its bodies; a round a word | each round | at the Shape, the skeleton, each round |
+
+A signal of rail 4 proposes the other depth to the owner, naming the case.
```

```diff
--- a/docs/tickets/_template/lab.md
@@ -3 +3 @@
-Flow: lab · Base: <the commit it was cut from, when not `main`> · Worktree: <full path, if any>
+Flow: lab · Depth: standard \| deep · Base: <the commit it was cut from, when not `main`> · Worktree: <full path, if any>
```

**(e) Cost:** standard as M1, deep as today; about 10 more lines of the skill and one header
field. **(f) Rules:** as M1; each added line must bind and change what an agent does
(`line-earns-its-place`), which the table does, as it sets which flow the main session runs.
**Against M1, by substance:** M2's depth is chosen at `init`, before any evidence, and holds for
the lab; M1 asks at the step where the evidence appears. M2 gives the names the owner asked for;
the two stack (M2's header, M1's signals as the "alerts" of part 28).

### M3. No mode: a `Build` column on each Map row

**(a) Policy.** Each build row carries `Build`: `whole` (the default), `skeleton` or `rounds`; the
main session proposes it with the Shape, and the signals set the next rows. **(c) Text:** M1's
hunks plus a column of the template's Map. **(e) Cost:** as M1 at `whole`; one column more in
every lab. **(f) Rules:** as M1. It is M2 at the grain of a step, a field read on every row for a
choice M1 asks only when a signal fires.

### M4. Only cut the waste; steps and skeletons stay

**(a) Policy.** Rails 4 and 5 stay (the skeleton for a new unit, the ~400-line split); the owner's
words are gathered as in M1; the main session runs `make check` once per hand-back. **(e) Cost:**
at least 5 steps; about 20 implementer runs; about 40 to 60 gate runs; about 20 owner stops; about
45 reviewer runs. **(f) Rules:** none touched. It does not give part 193's "single agents change"
for a module.

### The options side by side

| | Today, by the text | L2 as it ran | M1 (recommended) | M2 | M3 | M4 |
|---|---|---|---|---|---|---|
| Steps for the module | at least 5 (~400 lines each) | 1 | 1 | 1 standard / 5 deep | 1 at `whole` | at least 5 |
| Implementer runs | about 20 + 1 a word | about 32 resumes | 3 | as M1 / today | as M1 | about 20 |
| Gate runs | about 60 + 3 a word | about 127 | about 11 | as M1 / today | as M1 | about 40-60 |
| Owner stops (PRs aside) | about 20 + 1 a word | 42 `OWNER` rounds | 3 | 3 / about 20 | 3 | about 20 |
| Reviewer runs | about 45 | at least 8 code reviews | 9-15 | as M1 / today | as M1 | about 45 |
| Skill lines | 420 | 420 | 426 | about 436 | about 427 | about 422 |

### Quality, by the error class (one module built under M1, against today)

| Error class | Today | Under M1 | What the text adds for it |
|---|---|---|---|
| A behaviour change nobody asked for (the abort since L2.67) | the batched review of L2.61 to L2.71 (`lab.md:2456-2463`) | the same pass, over about 2,000 lines | Hunt and Rules one reviewer per ~1,000 lines; Intent and Design read the whole at 400 and 600 words: weaker there |
| A test that passes for the wrong reason | the skeleton's `it.effect.fails` in history; the review's probes (L2.40's `id`, `lab.md:2296`) | red inside the build, the failing line quoted in the report: the agent's claim only | red against a placeholder body, never a missing export (`implementer`); the review's probes stay. Weaker |
| A doc line left false | review | a doc is committed with the unit it describes and edited again in a later commit for the next; no gate reads it | none; about equal |
| A rule bent unseen | the Rules pass; for one module one reviewer in practice, as `SKILL.md:318` never puts one top folder's files in two groups | Rules split by the module's folders past ~1,000 lines | the split; better for a module |
| A false statement in a commit message | review, 9 or more found (`lab.md:1986-1988`, `2185-2187`, `2239`, `2307-2309`, `2399-2402`) | fewer messages, each written right after its unit | none; about equal |
| A design claim a refuter overturns | before code | before code | none; unchanged |
| The owner's redesign after reading code (16 of his rounds; the Shape redrawn at L2.26 and L2.36) | after a round of about 100 lines | after the module and its review: the review redone | Q3's stop after the first commit, on his word; the skeleton by signal |

Sharpness: L2.27's review (5,016 lines, 8 agents, `lab.md:2171-2191`) found no behaviour bug, 15
findings, and confirmed the two weakened cases; what it missed is unknown. The cap of 400 words
per reviewer (`SKILL.md:306`) is what M1's split acts on; the ~1,000-line point is an assumption
(L2's last two reviews already ran two hunts, `lab.md:2393`, `2456`).

### "Organise into commits": what gives green commits, and its cost

`make check` reads the working tree, and `sh-lint` lists files by `git ls-files -co`
(`Makefile:141`): a gate run checks the tree, not a commit. A commit is green on its own state only
if the tree held nothing else when its gate ran.

**B. Commit as you build (recommended).** The agent builds in reading order, the model before its
callers, each unit with its tests, and commits each unit of meaning behind `make check && git add
<paths> && git commit` once it is green, before writing anything of the next. Before each commit
`git status --short` shows only its paths and the ticket's folder, else `BLOCKED:`. Parts green
only together land together; a later change to a committed unit is a commit of its own, its body
naming the one it changes. Nothing is saved, taken out or put back; an agent that stops midway
leaves its committed work and its current unit in the tree. No rule needs a new line. Precedent:
L2.37 to L2.39 were three commits of one `implementer` run, each behind its chain (renames,
repositories, one error type; `lab.md:2280-2287`), whose review found no bug in a run.

Cost: the history shows a unit, then its rework when a later unit taught the agent something; the
owner reading by commit meets the unit twice. The ticket folder is in the tree during each gate
(the main session writes `lab.md` there): `link-check` reads `docs/**/*.md` (`Makefile:146-149`),
so a broken link in the main session's `lab.md` turns an agent's gate red; it never makes a commit
green that its own state would fail, but for a committed doc that links into an uncommitted ticket
file. The e2e setup drops and re-migrates its database on each run
(`runtime/__tests__/testing/e2e/e2e.test-setup.ts:42-43`), so a schema the build left on the stage
does not leak into a later commit's run.

**A. Build whole, then cut** (the first draft's procedure, with the refutation's fixes):
1. With `git status --short` showing only the agent's paths and the ticket's folder, `git add -N`
   each new file, save `git diff HEAD --binary --no-renames -- <paths>` to a patch at a path the
   brief names in the main session's scratchpad, then `git restore --staged -- <paths>`.
2. `git apply -R <patch>`: the tree is back at the round's start.
3. For each commit in reading order: `git apply --include=<path> … <patch>`, then
   `make check && git add -A -- <paths> && git commit`.
4. At the end `git diff <start> HEAD --binary --no-renames` equals the patch.

Shown by the first draft on a throwaway repository (git 2.54.0): a staged move, an edit and a new
file cut into two commits whose diff matched the patch; never run on this repository. Cost: between
step 2 and the last commit the work exists only as the patch, so its path must be named in the
brief and in every report, a `BLOCKED:` one too; a file is never split, so a file whose hunks
belong to two commits (a shared doc, a barrel `index.ts`) joins them, or the agent writes its
earlier state by `Edit` (untested); `implementer.md:59-62` ("never … stash"; "undo a probe with
`Edit`, with `rm` by name, or with `git restore <path>`") must allow `git apply -R` of its own
saved patch, and `destroy-or-expose-only-on-the-owners-word` takes a detail (section 6), as the cut
is a stash in effect, both on the owner's word; about five commands more per commit; binary files,
mode changes and a migration's snapshot under `git apply --include` untested. It buys a history by
meaning with no fix-ups.

**The honest form is often fewer commits.** In a remodel a model's union changes every caller, so
the model, its repository and its use cases compile only together; L2.27 was one commit of 5,016
lines (`lab.md:2162-2163`). The owner asked for a step as one commit (part 30) and for "single unit
change, maybe few" (part 193). Under B or A a module of L4 is expected to land as 1 to 4 commits:
the moves and renames L3's rules ask, then the remodel, split only where files do not interlock.

Not proposed: a temporary worktree per commit, which under the user's worktree rules needs its own
install, `.env`, ports and stage (`make worktree`) per commit.

## 4. Quality's floor

What no option drops, the case from this lab that shows why, the largest batch it works at, and the
signal that the batch was too large.

1. **A Shape settled once, its Rules and Design review before code.** Before any code it caught: a
   die case that passes on the skeleton's placeholder (`lab.md:1891`); design B writing `id` in the
   SET, shown by two compiled probes (`2064-2067`); `selectFirst` taking a where with a wrong
   column (`2126-2127`); the limits' line that must stay interruptible (`2440-2441`). Batch: one
   module's Shape. Too large: it needs more than the three questions `SKILL.md:212-215` allows; the
   main session proposes a split before code.
2. **The test seen red first** (`behaviour-lands-with-its-failing-test`, strict). L2.38's tests
   ran red first, 13 of 133 e2e and 36 of 172 unit (`lab.md:2282-2283`); a review's probe found an
   assertion part never seen red, L2.40's `id` (`2296`). Batch: any. Under M1 a new unit's test
   runs red against its placeholder body, never a missing export, and the report quotes the
   failing line.
3. **Every gate green on each commit, run by the agent; the main session's run once per
   hand-back.** The agent's own run caught the e2e seed L2.27 broke (1 of 130, `lab.md:2164-2167`);
   the main session's about 40 re-runs caught none. Batch: one commit, on a tree that holds only it
   (section 3). Too large: rail 3's two failed fixes, which bind the main session; the agent's own
   is its `BLOCKED:`.
4. **One review over the whole build, no reviewer given more than it can report on.** L2.27's Hunt
   confirmed two weakened test cases (`lab.md:2174-2177`); reviews also found `RunWhere` missing the
   owner keys (`2298-2299`) and the `TitleChatWhere` hole (`2361-2362`). Batch: one module's build,
   Hunt and Rules one reviewer per ~1,000 changed lines. Too large: a pass reports `inconclusive`,
   names fewer files than it was given, or reaches its word cap; a count of findings is no signal
   (L2.61 to L2.71: 31 and no bug, `lab.md:2456-2472`).
5. **The owner reads the Decisions before code and the result after.** 16 of his 38 code rounds
   began from code he read (by `request.md`'s notes on each part; approximate). Batch: one module;
   Q3 adds a read after the first commit.
6. **Commits whole, green, one author** (`one-change-per-commit`). Reviews caught at least 9 false
   facts in commit messages (lines in section 3's table). A build's commits are one author's: the
   main session commits nothing while it runs, and an owner's edit waits for the report, as rail 1
   commits it.
7. **An agent's claim run before it reaches the owner** (`SKILL.md:240-243`). The main session
   twice reported a claim before its refutation came back (`lab.md:2450-2455`).
8. **A kind never deferred** (security, stored data, an irreversible contract) keeps its plan
   review and full passes (`SKILL.md:290`); a module step with a migration is one.

## 5. The owner mid-step

The new table row of `SKILL.md`'s **Review** decides it; rail 1 is unchanged for his edits.

1. The build runs in the background, so his words reach the main session meanwhile. Each goes into
   the step's Notes as its marker (and verbatim into `request.md`, this lab's practice, not the
   skill's). A word that voids the work in flight (it changes a row being built, reverses a
   `Decisions:` line, or is a `[!]`) stops the build, and the step goes back to its Shape.
2. His edits: the main session told him at the start that the tree is the agent's until it
   reports; an edit found then is committed by rail 1 after the report, as an `OWNER` round. Before
   each commit the agent sees only its paths and the ticket's folder in `git status --short`, else
   it stops with `BLOCKED:`. An edit of his to a file the agent also changes cannot be told apart
   by the agent and lands in its commit; that cost stays.
3. After the review is decided, the main session shows one numbered list: his words quoted and his
   edits no review read, each with what changes and where, big or small, and a recommendation.
4. He answers by numbers; his picks are built as one `OWNER` round by the same `implementer`, its
   review proposed now or gathered at the close.

```
You:   1 ok 2 no 3 later
Agent: L4.7 (OWNER) builds 1; 2 is dropped with your reason; 3 is a Later line.
```

The signal, as an alert:

```
Agent: L4's review confirmed a weakened test (the delete compares by id alone). Next step with
       a skeleton you read before the bodies? Recommended: yes, for L5 only.
You:   ok
```

## 6. The recommendation: M1, commits as built (B), no stop after the first commit

**Why.** It does what parts 193, 195 and 196 ask (one agent's change, the largest batch, organised
into commits) and keeps each mechanism of section 4; where a bigger batch weakens one, the text
adds a split or a check (section 3's table). Its depth is proposed at the step where the evidence
appears, which part 28 asked for. B needs no rule change and has no loss window. No stop (Q3),
because L4's modules follow the chat module he already shaped and read, the neighbour of every
row, and part 140 says "ask me when finish" and part 38 skipped his read of L2's skeleton.

**The skill** (`skill.diff`, the `SKILL.md` part, whole):

```diff
--- a/.claude/skills/lab/SKILL.md
+++ b/.claude/skills/lab/SKILL.md
@@ -34,22 +34,24 @@
    on something not asked for, the same thing fixed twice, or a test weakened. After two failed
    fixes, and before a build step's 13th round that changes a file outside the ticket's folder,
    counted after its last **Back to the Shape** (the search of **Rounds** with
-   `-- . ':!docs/tickets'`, an `OWNER` one counted like any other, the close never), go back to
-   the Shape (Every move step 5);
+   `-- . ':!docs/tickets'`, an `OWNER` one counted like any other, one build's commits as one,
+   the close never), go back to the Shape (Every move step 5);
    a micro's plan is redrawn so, and the owner settles it or makes the micro macro. Each stop is a
    line `[N:ai] Stop (<signal>): <what went>` in the step's Notes.
-4. **Form, then red, then green.** A build step that adds a unit (a new file, or a signature new to
-   an existing file, not a changed one) lands its form first as a skeleton round, as the
-   `implementer`'s definition says, which the owner reads as code before the bodies; a step with no
-   new unit, and one the owner lets run unattended, runs whole. A behaviour is a failing test first,
+4. **Whole, then red, then green.** A build step runs whole, one `implementer` run from its settled
+   Shape to its commits. Its form lands first as a skeleton round, as the `implementer`'s
+   definition says, which the owner reads as code before the bodies, only on his word. Propose
+   it for the next step, naming the case, when a build came back `BLOCKED:` on a choice its
+   Shape missed or a review confirmed a lost or weakened test or showed a bug by a run; after a
+   step whose review showed none, propose whole again. A behaviour is a failing test first,
    through the interface the Shape names, as `behaviour-lands-with-its-failing-test` asks; a check,
    as `check-change-seen-failing` asks.
 5. **Each commit one author** (`one-change-per-commit`): an agent's commit lands reviewed before
    the owner reads it, and the `lab.md` lines a move leaves are yours, in its `REVIEW` round or a
-   round of `lab.md` alone. A step is one commit, or as many as its Shape names (a skeleton, then
-   its bodies, at rail 4). A step
-   past ~400 changed lines of code and tests splits into steps. Its other rounds are the owner's
-   edits as `OWNER`, the Shape's redraws (rail 1), each review's fixes as one `REVIEW`, and the
+   round of `lab.md` alone. A step is the largest change one Shape settles, a module's at most (a
+   move across modules aside), landing as the commits its `implementer` makes. Its other rounds
+   are the owner's edits and his gathered words as `OWNER`, the Shape's redraws (rail 1), each
+   review's fixes as one `REVIEW`, and the
    step's close. A commit the owner has seen is never amended, squashed or rebased: revert it
    while it is its branch's last, or with its later rounds but a merge forward when it is a
    skeleton the owner rejects whole, else fix it in the step that made its decision
@@ -86,8 +88,8 @@
   by the owner's words or the code; a signature the owner can write now. Moving code within a
   module is micro. No ticket folder: once `git status --short` is empty, cut `<type>/<slug>` from
   `main`, say the plan in at most five lines (each unit's neighbour, test and visible check) and
-  wait for the go. Then an `implementer` builds it through to the end as one commit, as `run`
-  does a step with no skeleton; the owner's request stands for Intent and Shape and is quoted in
+  wait for the go. Then an `implementer` builds it through to the end as one commit; the owner's
+  request stands for Intent and Shape and is quoted in
   that commit's body. Then its review (**Review** › When it runs), and show the diff's stat and
   the review; its `Later` lines, `[D:ai]` blocks and stops go into that report, and the PR
   carries the open `Later` lines. A subject, past the micro's first commit, opens with its
@@ -215,9 +217,8 @@
   a kind never deferred.
 - **Your move, or none:** a phrase is the marker it would be. With none, answer each open marker,
   in this order: `[!]` by rail 3; `[Q]` as an `[A:ai]` now, or as an `[R]` saying why it needs a
-  run or wide reading; `[DO]` by an `implementer` as one commit, as `run` does a step with no
-  skeleton; `[D]` as its line in Knowledge, in the commit that settles it; `[R]` as `research`
-  does.
+  run or wide reading; `[DO]` with the owner's other words, as **Review** › When it runs says;
+  `[D]` as its line in Knowledge, in the commit that settles it; `[R]` as `research` does.
 - **`research <q>`:** `[R] <q>` in the step's Notes, and a `researcher` in the background,
   given the question without the owner's guess and the paths it concerns. At a key
   fork in an unfamiliar area, a second gets the first's answer to disprove; where it fails, the
@@ -230,13 +231,15 @@
   (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
   inside it) and never reaches the ticket branch; only its answer and proof come back, a command
   or a snippet of at most 20 lines. A build step goes to an `implementer`,
-  given the folder, the step id, its round's id and which round it is (a skeleton, the bodies
-  after one, or the step whole), the neighbours its Shape names and, in a worktree, the order to
-  read rules from that tree. First tell the owner in a few lines what the step will produce: each
-  file or rule it changes, and how.
+  given the folder, the step id, its first round's id and which round it is (a skeleton, the
+  bodies after one, or the step whole), the neighbours its Shape names and, in a worktree, the
+  order to read rules from that tree, in the background, so the owner's words reach you. First
+  tell the owner in a few lines what the step will produce, each file or rule it changes and how,
+  and that the tree is the agent's until it reports: you commit nothing meanwhile and write only
+  the ticket's folder, and an edit of his found then is committed by rail 1 after the report.
   A report that starts with `BLOCKED:` goes to the owner as a question, its red unit left in the
   tree. After any other, `make check` is green, `git log` since the commit the round's brief was
-  given at lists exactly the reported commit and the tree is clean, else hand it back. An
+  given at lists exactly the reported commits and the tree is clean, else hand it back. An
   agent's claim that something cannot fail, is never reached or contradicts an earlier report or
   commit is the agent's until a run decides it: run it yourself, judging by the command's exit
   status rather than by one expected message, before it reaches the owner or a commit; else relay
@@ -255,8 +258,8 @@
   When it runs gives it are settled and each of its `[D:ai]` is made `[D]`, applied as an
   `[N:ai]`, or struck.
   Propose its Output, and for each stop whose fix the owner accepted, the rule line it adds or
-  replaces, as `difference-ends-in-rule-or-code` asks. Name the step's size, and past rail 5's
-  limit propose a split into steps; re-read the next Map row against the code just written and
+  replaces, as `difference-ends-in-rule-or-code` asks. Name the step's size; re-read the next
+  Map row against the code just written and
   propose to keep, recut or drop it.
   On the owner's yes, collapse the step to its heading and Output, set its Map row `done`, add
   its accepted lines to Knowledge and the rule lines to their rules, and commit it as
@@ -275,7 +278,8 @@
 ## Review
 
 **When it runs.** A change is **big** when it changes what a Shape row states (rail 1), adds a
-unit (rail 4; a test file is none) or is of a kind never deferred (**Passes and `Later`**); else
+unit (a new file, or a signature new to an existing file, not a changed one; a test file is
+none) or is of a kind never deferred (**Passes and `Later`**); else
 small. A review runs only as this table says, each pass once, in a fresh context; where two rows
 fit, the lower one holds:
 
@@ -283,9 +287,9 @@
 |---|---|
 | A plan (a Shape, a micro's plan) with a new unit, an `Assumed:` line or a line `Decisions:` lists; `init`'s Context and Fit, and their redraw on the owner's answer; a redraw of **Back to the Shape** | Rules and Design, before the owner reads it |
 | Any other plan; a learn step's draft | none; a plan's code is reviewed after it |
-| A round built: a skeleton, its bodies, a step whole, a `[DO]`, a micro | its review, before the owner reads it |
+| A round built: a skeleton, its bodies, a step whole (all its commits), a micro | its review, before the owner reads it |
 | A review's fixes | `make check` alone; a big fix is first a `[D:ai]` (step 4) |
-| After the review of a step's last round built, a change the owner asks for or makes: an edit, a fix asked in chat, a `[DO]` | none by itself: you size it, big or small, and propose in one line, each review with its agents: the plan's Rules and Design before its code, or none; its round's review now, or gathered with the changes after it. The owner picks; at the step's close (a micro's, before its PR) you list once the changes no review read, and ask |
+| The owner's words on a step's build or its result (a fix asked in chat, a `[DO]`), and his edits, each committed by rail 1 | none by itself: each word goes into the step's Notes; one that voids the work in flight (a row it builds, a `Decisions:` line) stops it, and the step goes back to its Shape. After the build's review, or at once when no build runs, you show his words and the edits no review read as one numbered list, each sized big or small with your recommendation, and propose the plan's Rules and Design before its code, or none, and its round's review now or at the close. The words he picks are built as one round by the step's `implementer`; at the step's close (a micro's, before its PR) you list once the changes no review read, and ask |
 | The `[D:ai]` you write outside a review, gathered in the step's Notes (a micro's, in its report) until the move's report | you count them: three or fewer are asked then, each with its options; more go first to the Rules pass, you apply those it tags `decided` and ask the rest |
 | A case of a kind never deferred | its plan as the first row says, before its code; its round Intent, Hunt, Rules and Design, then, not at a close |
 | The lab's close; the owner's "review" | `review all` once, what the steps' reviews decided passed as settled; the review asked |
@@ -297,7 +301,7 @@
    none (a learn step, the `L1` a micro became), from the parent of the step's oldest round to
    its newest, both found by the subject search of **Rounds**; for a skeleton, that one
    round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
-   owner's rounds between are seen; for a change after a review, its round; for those gathered,
+   owner's rounds between are seen; for a change after a review, its rounds; for those gathered,
    from the round its `Reviewed to` line names (step 5) to the newest; for `all` and a
    micro change, from the Base `lab.md` names, else `git merge-base main HEAD`, to `HEAD`; for a
    plan, the draft and the files its rows name; for a batch of `[D:ai]`, the files their options
@@ -313,9 +317,11 @@
      Map and Knowledge; for a micro change, the owner's request quoted), the range's files and
      their callers;
    - **Hunt**: the range's files, their callers and, for a test fake, the adapter
-     it stands in for;
+     it stands in for; past ~1,000 changed lines, a reviewer for each ~1,000, split by folder,
+     each unit with its tests;
    - **Rules**, up to three reviewers (one on a plan or `[D:ai]`), the range's files split between
-     them, the files of one top folder never in two groups: each gets its files, the rules
+     them, the files of one top folder never in two groups but a module's past ~1,000 changed
+     lines, split by its folders: each gets its files, the rules
      `make review-rules PATHS="<its files>"` lists and each `CLAUDE.md` above its files; the first
      also gets the `Assumed:` lines (a plan's, the `implementer`'s, your `[D:ai]`) and the Intent
      (at `init`, the owner's words) and Knowledge quoted, and tags them;
```

**The agents** (`skill.diff`, after the skill): the `implementer` (81 → 88 lines): its description;
"A step past ~400 changed lines … proposed split" becomes "With no skeleton, a new unit's test runs
red against its placeholder body, as a skeleton's does, never against a missing file or export";
**One commit a round** becomes **Commits as you build** (reading order, each unit of meaning
committed once green with nothing of the next in the tree, parts green only together landing
together, a later change to a committed unit a commit of its own, `git status --short` checked
before each commit, ids from the brief's onward); the report's **Commits** and the failing line
quoted. Its "never … stash" lines (`:59-62`) stay as they are: B takes nothing out of the tree. The
`shaper` (41 → 40): the Shape no longer names the step's commits. The `reviewer`: "one per pass or
per part of a large one".

**The lab template** (`docs/tickets/_template/lab.md`; `git apply --check` of this hunk: exit 0):

```diff
@@ -48,6 +48,6 @@
 `Already there:`, `Decisions:` (what the owner reads first, as the lab skill's Every move step 5 lists it),
 then a row per unit (a function, a service, where the rule lives,
-an error, the interface its test goes through) with its neighbour, and the step's commits where
-it lands as more than one. A wire shape (a route, a message or a column another process reads)
+an error, the interface its test goes through) with its neighbour. A wire shape (a route, a
+message or a column another process reads)
 adds what its caller sees, its errors by name and status and, for a message, what a second
 delivery does; a web component adds its five states: ideal, empty, loading, partial, error.>
```

**`docs/knowledge/lab.md`** (a doc for people; five places the change makes false: the diagram's
skeleton branch, "a step's skeleton, then its bodies", the paragraph on how a macro step reaches
the owner, the evidence row of a commit and a step, whose "DORA 2025 on small batches, kept by the
step's size" no longer holds, and the review row's "a change you ask for after a step's review";
`git apply --check`: exit 0):

```diff
@@ -12,8 +12,10 @@
   P1 --> RV1["its review"] --> PR["PR on your word"]
   Size -->|macro| I["init: Context, Fit, Options · you answer once · Map"] --> S["step: Shape"]
-  S -->|"new unit"| SK["skeleton: files, signatures, stubs"]
+  S -->|"by default"| W["one agent: whole, committed as it builds"]
+  S -->|"your word, after a signal"| SK["skeleton: files, signatures, stubs"]
   SK --> RS["review: Rules, Design"] -->|"you move, rename"| BD["bodies"]
-  S -->|"no new unit"| BD
-  BD --> RV["review of the bodies"] -->|"you read it"| C["close L&lt;n&gt;"]
+  W --> RV["review of the build"]
+  BD --> RV
+  RV -->|"you read it, your words as one list"| C["close L&lt;n&gt;"]
   C -->|next step| S
   C -->|all done| F["play the whole feature · review all"] --> PR
@@ -23,6 +25,6 @@
 
 Both build the same way: a failing test first, green commits you each view at once without
-opening another (a step's skeleton, then its bodies), fresh reviewers once per range, a check you
-can repeat. What differs is the
+opening another (a step's units in reading order, fewer where they interlock), fresh reviewers
+once per range, a check you can repeat. What differs is the
 context around it.
 
@@ -47,8 +49,10 @@
 cached; a one-hour cache write bills higher
 ([prompt caching](https://code.claude.com/docs/en/prompt-caching#choose-the-ttl-yourself)).
-A macro step reaches you reviewed: first its skeleton (new files and signatures, each body a
-stub, each example's test passing as an expected failure), where you move and rename, then its
-bodies; a step with no new unit comes whole. Past 12 rounds that change code it stops and goes
-back to its Shape with you.
+A macro step, a module at most, reaches you reviewed and whole: one agent builds it and commits
+each unit of meaning once it is green, and your words meanwhile come back after its review as
+one list. A skeleton first (new files and signatures, each body a stub, each example's test
+passing as an expected failure), where you move and rename before the bodies, comes on your
+word, proposed after a build blocked on its Shape or a review that found a lost test or a bug by
+a run. Past 12 rounds that change code it stops and goes back to its Shape with you.
 Several settled steps run unattended only on your word, as a workflow.
 
@@ -65,5 +69,5 @@
 | A failing test first, a check seen red | a check that cannot fail | five lessons in four tickets on checks that could not fail |
 | A build step a branch and a PR into the lab's branch, stacked on the unmerged step below and merged by a merge commit; a fix made in the step that made its decision and merged forward, never rebased | a step read apart from the steps around it; a fix read once, where its decision is; a branch you have read rewritten | the lab-team-harness lab's L2, on a sandbox repository: each stacked PR showed only its own step, a fix merged forward by a plain push, the PR above moved to the lab's branch when the one below merged, and the squash to `main` kept what a later step deleted; a squash into the lab's branch, run locally, showed the step again in the next PR and conflicted |
-| A commit as one unit of change you view at once, green; a step past ~400 lines split into steps | a functionality spread over diffs, none of which shows it working | your words of 2026-12-14 and 2026-12-17 (a step may take several commits, each a whole unit of change and meaning); DORA 2025 on small batches, kept by the step's size |
+| A commit as one unit of change you view at once, green; a step a module at most, built by one agent | a functionality spread over diffs, none of which shows it working; a step's hours spent on a round for each word | your words of 2026-12-14 and 2026-12-17 (a step may take several commits, each a whole unit of change and meaning) and of the chat-domain-unions lab, parts 193 to 196 (a module as one agent's change, split into commits where it can); in that lab's L2, 42 of 76 rounds were `OWNER` rounds; DORA 2025 on small batches, kept by the commit |
 | Your edits as their own `OWNER` round | your changes mixed into the agent's | about a quarter of the alchemy-move lab's rounds were yours (122 `OWNER` subjects among 479 round ids in `git log --all`) |
 | Intent pass (the old Spec) | a diff that leaves out, overdoes or quietly changes what was asked | 76–94% of Spec findings accepted in three ledgers; over a branch it takes the old `verifier`'s catch that every step review passed: a response changed with no requirement asking, and the assertion widened to hide it (replay R3, 2 of 3) |
@@ -72,5 +76,5 @@
 | Design pass, on a range that changes behaviour | a wiring mistake that still compiles; a library construct built by hand; a unit unlike the neighbour its Shape names, or a second unit of one purpose | 12 of 22 Design findings taken; on request alone it did not run while a lookup that dies on a miss stood in the queue code; its two claim checks are unmeasured, part of the Shape's trial |
 | One review round; an edge case met by deleting first | review rounds that add guards | the observability branch, where a large share of the lines written was cut; "a reviewer … will always find something" |
-| A review only where it pays: a plan with a new unit, an `Assumed:` line or a line you decide; each round built; a case of a kind never deferred; the lab's close. A plan with none waits for its code's review; for a change you ask for after a step's review the agent names its size and proposes a review of its plan, of its code, or one for several such changes together, and you pick; more than three of the agent's own `[D:ai]` meet the rules before they reach you | a review spent where a later one reads the same lines; a batch of questions a written line already answers | your words of 2026-12-17: "because audit/review takes time we should use it smart!", "I most straggle when you blow up with a lot of question"; not shown: that a later review catches what a skipped one would have |
+| A review only where it pays: a plan with a new unit, an `Assumed:` line or a line you decide; each round built; a case of a kind never deferred; the lab's close. A plan with none waits for its code's review; your words on a step's build come back after its review as one list, each with its size and a proposed review of its plan, of its code, or one for several together, and you pick; more than three of the agent's own `[D:ai]` meet the rules before they reach you | a review spent where a later one reads the same lines; a batch of questions a written line already answers | your words of 2026-12-17: "because audit/review takes time we should use it smart!", "I most straggle when you blow up with a lot of question"; not shown: that a later review catches what a skipped one would have |
 | A `claimed` bug refuted only by a run of its input as a test, which lands with the fixes | a claim argued away instead of run, or raised again by the next review | your rule: a check counts only through a test run or you |
 | Minimal, right, hard, and `Later` | hardening before anything runs | below |
```

**How the four contradictions the refutation found end in this diff.** (1) The micro stays one
commit: `SKILL.md:89` loses only "as `run` does a step with no skeleton", and the `implementer`
names "a micro plan … one commit". (2) The owner's edits stay rail 1's, committed after the
report, and are listed in the gathered list only for their review; the agent's status check
refuses a foreign path before each commit. (3) `implementer.md:59-62` needs no change under B,
which takes nothing out of the tree; under A it must change (section 3). (4) The main session
commits nothing while a build runs (`run`), so the agent's ids follow on from the brief's and
"lists exactly the reported commits" holds.

**On the sizes.** `line-earns-its-place` (`set-and-loading.md:66-78`) asks that each line binds now
and changes what an agent writes; it counts no lines. Each line added binds the main session or an
agent (the signals, the background run, the commit freeze, the reviewer split). Rail 3's cap now
counts one build's commits as one round, so a module built in many commits does not hit the 13-round
cap of rework.

**Rule changes, as options for the owner.**
- **None needed (recommended).** `one-change-per-commit` lets a step land "as one such commit or
  several" (`commit-scope.md:7-8`); under B each commit runs every gate on its own state, so "whole
  and green" holds as written (`:18`).
- **Option: cheaper gates on all but the last commit** (`one-change-per-commit`, Applicability),
  not recommended. Added: "Of the commits one agent's run lands, each before the last is green
  under the gates that need no running stage (the type check, the lint, the unit tests), the last
  under every gate." Gain: no e2e per earlier commit. Cost: an earlier commit can fail its e2e
  unseen, and a bisect can land on it.
- **Option, only with A: a detail in `destroy-or-expose-only-on-the-owners-word`.** Today
  (`agents.md:42-44`): "no `git clean`, `git reset --hard` or `git stash`, and no `git checkout` or
  `git restore` over work another author made; an own edit is undone by restoring its file by name
  or editing it back;". Appended: "an agent's own uncommitted work, saved first as a patch at a path
  its brief names, is taken out and put back by `git apply`;". With it, `implementer.md:60-61`
  becomes "Never edit `lab.md`, push, amend, squash, stash, check out or call `gh`; take your own
  work out only by `git apply -R` of the patch you saved for a cut".

**After it lands,** `toolkit-replays-on-the-owners-word` (`toolkit.md:31-39`) asks the owner
whether to run the replays R1 to R7 (`docs/knowledge/lab.md:163-185`), "hours and millions of
tokens" (`toolkit.md:37`), no measured figure. Only R1 (a micro build) builds anything; none
replays a macro build, so none would show M1's build. The owner declined them once in this lab
(part 37: "2 no"); his standing word: "just ask in future and alert about this timings,tokens"
(`docs/tickets/2026-12-16-1745_lab-team-harness/lab.md:631-632`).

**L4 under M1.** After L3's rules (the Map row, `lab.md:353`), one module a step, in the order of
parts 193 and 194:

1. **`usage`** (34 files, 1,384 lines, 24 test files; money, so each agent `opus high`, "subtle"
   in `agent-model-fits-the-task`). Its `shaper` draws the Shape with the chat module as each
   row's neighbour; Rules and Design review it; the owner reads the Decisions once (stop 1). One
   `implementer`, in the background, commits as it builds: expected 1 to 4 commits (the moves and
   renames L3's rules ask, then the remodel, split where files do not interlock). The main session
   runs `make check` once and checks the commits; one review (Intent, Hunt and Rules split past
   ~1,000 lines, Design, Outside, a verifier per pass); one `REVIEW` round; the result and his
   gathered words as one list (stop 2); one `OWNER` round if he picks any; close (stop 3). A
   migration, if the Shape needs one, makes it a kind never deferred: full passes on its plan.
2. **`user` with `identity`:** one step, as `identity` reads `user`'s `UserStore`.
3. **What lies outside the modules:** one step on the same pattern, its Shape listing what
   remains.

Three owner stops a module, plus each PR on his word. Most likely to go wrong: he first reads
`usage`'s code after about 2,000 lines are built and reviewed, and one pattern objection reworks
the module and redoes its review. That is the cost of Q3's "no"; its "yes" pays one stop to avoid
it.

## 7. Questions for the owner

Each holds whatever the other two get.

1. **Depth:** one default, built whole, with a skeleton for the next step proposed to you only
   after a signal, and you decide (M1, recommended; part 28's "alerts when it is good, when bad"),
   or a named mode, standard or deep, in `lab.md`'s header, set at `init` (M2, about 10 lines
   more)? Take M1?
2. **Commits:** the agent commits each unit as it builds (B, recommended: no rule change, no loss
   window; the history can show a unit and later its rework), or builds whole and cuts by a saved
   patch (A: a history by meaning; the work lives only in a patch during the cut; one detail in
   `destroy-or-expose-only-on-the-owners-word` and an edit of the `implementer`'s no-stash line)?
   Take B?
3. **A stop after the first commit**, one unit of each kind (a model, its repository, a use case,
   with tests), so you read the pattern before the rest is built? Recommended for L4: no, as each
   row follows the chat module you already shaped and read, and part 140 asks to be asked when
   finished. The stop costs one wait and one resume of the agent (L2's resumes: 188,699 to 346,078
   tokens, `lab.md:2417`, `2469`). Its text, if yes, appended to rail 4: "The first commit is one
   unit of each kind the Shape adds, with its tests; the owner reads it, unreviewed, before the
   rest goes on his word", which bends rail 5's "reviewed before the owner reads it" for that
   commit. No stop?

## 8. Unverified

- That an `implementer` spawned in the background lets the owner's words reach the main session
  mid-build, and that the main session can stop it then; the `run` hunk and section 5 rest on it.
- How long `make check` takes: the 49 s between L2.19 and L2.20 bounds one run only if that commit
  ran its chain; the task's brief said about four minutes.
- The ~1,000-line point for splitting Hunt and Rules: an assumption; L2.27's one Hunt read 5,016
  lines, and what it missed is unknown.
- Why `SKILL.md:318` keeps one top folder's files in one Rules group: `git log -S "one top folder
  never in two groups"` leads to `303302199d`, whose message gives no reason; splitting a module's
  files by its folders may lose what it protected.
- That a module of L4 lands as 1 to 4 commits, and that a unit of `usage` can be green alone.
- Option A's cut on this repository (binary files, mode changes, a migration's snapshot).
- The cost counts of section 3 and the module's size (about 2,000 changed lines, 3 commits): from
  the texts, not from runs.
- Whether the token figures in L2's Notes are per resume or cumulative.
- The 16 owner rounds that began from code he read: by `request.md`'s notes on each part.
- That an owner's edit to a file the agent also changed lands unseen in the agent's commit:
  inferred, not run.
- The replays' time and tokens.

## 9. What the refutation changed

1. (1) Numbers that hold (rounds, review tokens, module size, the diff's context): kept; the gaps
   table recounted as mine (55/216, 15/220, 3/179, 1/744; the refutation's 54/206 and 16/230).
2. (1) "A review per small round": dropped; reviews were batched (at least 8 code reviews over 60
   code rounds), and sections 1 and 2 now blame the round per word, not reviews.
3. (1) The agent's "2 catches": now 1; `lab.md:2283` is a test's red-first evidence, and floor
   item 3 cites only the e2e seed.
4. (1) "8.56M on single words": dropped; it was the owner's design research, which M1 keeps, and
   it is no longer counted as a saving.
5. (1) The time table: added, with its reading that at most the 216 minutes of short gaps can be
   saved, which also hold the owner's reading.
6. (2) The quality table by error class: taken in (section 3), each row with what the text adds or
   "weaker".
7. (2) The 400-word cap: answered by one Hunt and Rules reviewer per ~1,000 changed lines, a
   module's Rules split by its folders (`SKILL.md:318`), and `reviewer.md`'s description.
8. (2)/(Verdict) "Rules splits three ways" for one module: corrected; the text now allows the
   split it claimed.
9. (3) "Green holds approximately": stated, with the ticket folder the only difference, through
   `link-check`, and the e2e's rebuild noted.
10. (3) The shared doc: under B a doc goes with each unit it describes, edited again later; under A
    a file spanning two commits joins them.
11. (3) The patch's loss window: named as A's cost, with its fix (the path in the brief and in
    every report).
12. (3) Option B: added, compared, and recommended; A becomes an option with its two text edits.
13. (3) "Fewer commits is the honest form": said, with parts 30 and 193.
14. (4.1) The micro: stays one commit; `:89` drops only its reference to `run`.
15. (4.2) The owner's edits: stay rail 1's, after the report; the agent's status check refuses
    foreign paths; the unseen case is named.
16. (4.3) The no-stash lines: B leaves `implementer.md:59-62` true; A's edit of them is written
    out.
17. (4.4) The ids: the main session commits nothing while a build runs.
18. (4.5) The `[DO]` builder: the table row names the step's `implementer`.
19. (4.6) `docs/knowledge/lab.md:67`'s evidence cell: rewritten.
20. (4.7) The `implementer`'s "red after two fixes" line: dropped (one home, rail 3).
21. (4.8) `line-earns-its-place`: cited for what it asks, not for a count.
22. (4.9) Sizes: restated, skill 426, `implementer` 88, `shaper` 40, `reviewer` 92.
23. (5) Named modes: put to the owner as Q1, argued by substance, not by line count.
24. (5) Part 28's alert: the signal now includes a review-confirmed lost or weakened test, so it
    would have fired at L2.27; it is put to the owner as an alert and turns off after a clean step.
25. (5) More than asked: the module cap stays as part 193's "module by module"; the Hunt split
    stays as the cap's answer; the `agents.md` detail leaves the recommendation and remains only
    under A.
26. (6) The questions: now independent and including modes (Q1 modes, Q2 B or A, Q3 the stop).
27. (Verdict) The L4 risk: named in section 6; the first-commit stop it proposed is Q3, not
    recommended for L4, with its cost.
