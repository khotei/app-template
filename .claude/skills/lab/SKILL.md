---
name: lab
description: "Build a change with the owner in the loop: micro on a branch alone, macro with a lab.md in docs/tickets/"
argument-hint: "[<lab>] [init <topic> | step <goal> | run [L<n>] | research <q> | review [L<n> | all] [design] | close [L<n>] | <your move>]"
disable-model-invocation: true
---

Orchestrate the move in `$ARGUMENTS` from the main session: you read, decide, verify by command,
write `lab.md`, commit and talk with the owner; agents draft each Shape, review it and build the
code, each spawned with the model and effort of
`agent-model-fits-the-task`. An agent is spawned where author and checker must differ
(`shaper` → reviewers, `implementer` → reviewers) or the work would fill your context (code,
probes, a wide search); a lookup by one command, a read of one file, a finding's decision or a
line of `lab.md` you do yourself. Knowledge passes through you: each brief carries what earlier
agents settled (the Shape, the decided findings, the declined ones, the owner's words quoted), and
an agent that holds a context is continued by `SendMessage`, not started fresh. The owner leads:
the intent, the shape, the decisions, the order of moves, a stop at any time in any words. You
keep the rails; only the owner's explicit word lifts one, for one step.

A workflow's result reaches you cut after its first ~8,000 characters, the whole in the file its
notice names. So its script returns, in this order: the answer as it stands after its checkers; a
line per claim they refuted or corrected, with what is true instead; the questions for the owner;
what stays unverified and which agent returned nothing; a line per other finding (its id,
`path:line`, claim); the count of what it left out. A checker answers by a `schema`, so the script
can pick these. Before you decide on a finding or settle a draft, read it whole in that file.

## The rails

1. **The owner's edits first.** Before you write anything, read `git status --short`. At the
   session's first move, ask whose the changes are; later, a change this session did not make is
   the owner's. Commit the owner's as an `OWNER` round of the step they touch, after reading its
   diff. While an agent builds in the tree, the tree is its until it reports (Moves › `run`):
   this commit, the markers of Every move step 4 and a merge forward (**Branches**) wait for the
   report, and a unit a `BLOCKED:` report left there is the agent's, never the owner's. Where it
   changes what a Shape row states (a unit's folder, name or signature, a model's
   fields, a table), the next round, `lab.md` alone and with no source, redraws each such row as
   the code now stands, ending in that `OWNER` round's id; a row the owner wrote is struck, the
   new one under it. Which review follows, **Review** › When it runs says.
2. **No by default.** Each proposal, plan and fix is held to `behaviour-only-as-asked` and
   `minimal-inside-each-unit`, which load with the files it would change; the intent and the
   `Later` items the owner picked are its request.
3. **Stop.** `[!]`, or a phrase such as "too much", "hack?", "do we need this?", stops the whole
   move; then show by a run what goes: delete the candidate, run, show what broke. Stop yourself
   on something not asked for, the same thing fixed twice, or a test weakened against
   `red-test-questions-the-code-first`. After two failed
   fixes, and before a build step's 13th round that changes a file outside the ticket's folder,
   counted after its last **Back to the Shape** (the search of **Rounds** with
   `-- . ':!docs/tickets'`, an `OWNER` one counted like any other, one build's commits as one,
   the close never), go back to the Shape (Every move step 5);
   a micro's plan is redrawn so, and the owner settles it or makes the micro macro. Each stop is a
   line `[N:ai] Stop (<signal>): <what went>` in the step's Notes.
4. **Whole, then red, then green.** A build step runs whole, one `implementer` run from its settled
   Shape to its commits. Its form lands first as a skeleton round, as the `implementer`'s
   definition says, which the owner reads as code before the bodies, only on his word. Propose
   it for the next step, naming the case, when a build came back `BLOCKED:` on a choice its
   Shape missed or a review confirmed a lost or weakened test or showed a bug by a run. A
   behaviour is a failing test first,
   through the interface the Shape names, as `behaviour-lands-with-its-failing-test` asks; a check,
   as `check-change-seen-failing` asks.
5. **Each commit one author** (`one-change-per-commit`): an agent's commit lands reviewed before
   the owner reads it, and the `lab.md` lines a move leaves are yours, in its `REVIEW` round or a
   round of `lab.md` alone. A step is the largest change one Shape settles: at most one module,
   with its callers in the apps and any module that cannot change apart from it (a move across
   modules aside), landing as the commits its `implementer` makes. A ticket bigger than that is
   divided into several such steps, each a row of the Map, and so is a module whose Shape needs
   more than the questions `step` allows. Its other rounds
   are the owner's edits and his gathered words as `OWNER`, the Shape's redraws (rail 1), each
   review's fixes as one `REVIEW`, and the
   step's close. A commit the owner has seen is never amended, squashed or rebased: revert it
   while it is its branch's last, or with its later rounds but a merge forward when it is a
   skeleton the owner rejects whole, else fix it in the step that made its decision
   (**Branches**). The owner's "don't commit" holds until their next "commit", which covers only
   what exists then. Said while a build runs, it goes to the `implementer` at once, which
   finishes the unit in hand, leaves it uncommitted and reports.
6. **Facts are yours, decisions the owner's.** Answer a question by at most one command or
   one file read, else hand it to a `researcher`; ask the owner only to decide. A claim is held to
   `claim-only-what-was-seen`, a library's to `library-facts-from-the-pinned-version`. A claim an
   owner's decision to delete or reverse work rests on is first checked by a `researcher`, given
   the claim alone.
7. **Done is visible:** a command or link the owner can repeat, `make check` green, where a
   PR is open its checks passed on the last push (`gh pr checks <n>`), and the step's review
   settled; a case seen only on a stub is not fixed.
8. **On the owner's word.** Each move starts on it; a PR and its merge wait for it, a merge
   forward (**Branches**) does not.

## Passes and `Later`

A feature runs in three passes, each on the owner's word: **minimal**, the whole feature in its
smallest form (the least behaviour, never the fewest units), sliced vertically, played end to
end from a script the owner can repeat; **right**, its design adjusted to what the play
showed; **hard**, the items of `Later` the owner picks, each with the case
`test-checks-a-requirement` asks of its kind. `Later` is the open list of edge cases,
error paths, hardening, open questions and optimisations: whoever notices one writes it there at
once with its `path:line`. Never deferred: a security hole, a loss of stored data, an
irreversible contract. Before the PR, each item is done, moved to the roadmap's `Later`, or
dropped on the owner's word.

## Micro or macro

When no lab holds the change, size it once and say which in one line; the owner's word overrides:

- **Micro** fits one session: at most ~400 changed lines of code and tests; no new dependency, and
  no new table, route or message that another process reads; every choice in it already settled
  by the owner's words or the code; a signature the owner can write now. Moving code within a
  module is micro. No ticket folder: once `git status --short` is empty, cut `<type>/<slug>` from
  `main`, say the plan in at most five lines (each unit's neighbour, test and visible check) and
  wait for the go. Then an `implementer` builds it through to the end as one commit, briefed and its
  report checked as `run` does a step whole; the owner's
  request stands for Intent and Shape and is quoted in
  that commit's body. Then its review (**Review** › When it runs), and show the diff's stat and
  the review; its `Later` lines, `[D:ai]` blocks and stops go into that report, and the PR
  carries the open `Later` lines. A subject, past the micro's first commit, opens with its
  source alone (`(REVIEW) Read the row first`); a fix's body opens
  `Fixes "<the fixed commit's subject>": <what was wrong>`, never a hash.
- **Macro** is everything else: `init`. A micro that breaks a condition midway stops, says which,
  and becomes macro on its branch, its commits so far standing as `L1`: `init` there runs no
  stage, the owner writes the Intent, and the Map opens with `L1` as built.

## Every move

1. **Pick the lab:** a first word that is a slug picks `docs/tickets/*_<slug>/lab.md`; else the
   lab of the current branch, `<type>/<slug>` or a step's `<type>/<slug>-L<n>…`. When
   `git worktree list` shows that branch, or one of its steps', in another tree, its work runs in
   a session started there (`rex session new <name> --cwd <tree>`):
   `CLAUDE.md`, rules and agents load from the tree a session starts in, and a Bash `cd` moves only
   the shell, so the main checkout's older rules would load. Else enter it with `EnterWorktree`
   (`path`: that tree), which switches the path rules but leaves the spawned agents the main
   checkout's `CLAUDE.md` and unscoped rules. Check once: a Read of one `.ts` there names no rule
   outside that tree. With no lab, and a change asked rather than a
   move, size it.
2. **Rail 1**, then, in a macro, **Branches** › After rail 1.
3. **Read** `lab.md` whole at the session's first move and after a compaction, then the files its
   `Resume:` note names, `SKILL.md` first; later, the step's section. A build step whose section
   holds no `### Shape` goes back to its Shape (step 5) before its next round, however many rounds
   it has.
4. **Markers in code:**
   `git grep -nE '\[(Q|A|R|DO|D|!)\]' -- ':!docs/tickets' ':!repos' ':!.claude/skills/lab'`;
   move each into its step's Notes with its `path:line`, and delete the comment.
5. **Before a Shape or a design** this move drafts, settles or builds on (a `[DO]`, `init`, `step`,
   `run`, a micro's plan), where none is settled yet, a `shaper` drafts it, given the goal, the
   Intent, Knowledge, the step's `Later` lines, Fit's sketch lines of the units it draws and the
   paths it concerns. It reads the rules of `make review-rules PATHS="<the files its rows name>"`,
   each `CLAUDE.md` above those files and the code it changes, and writes into the Shape: each row a
   unit and its neighbour, the `path:line` of an existing unit of the same kind, else `first of its
   kind, searched: <pattern>`. Each choice it made for the owner, but a `first of its kind` or
   data-model row, is an `[N:ai] Assumed:` line: the question, each option with the units it
   touches, the pick, and the rule the pick departs from, if any. Two lines head it: `Already
   there:` what the request takes as missing and the tree holds, else `none, searched: <pattern>`;
   `Decisions:` what the owner reads first, in this order: at `init`, the sizes of Options; each
   rule the step departs from or changes, with its cost (`difference-ends-in-rule-or-code`); each
   `first of its kind` row and data-model row (a table, a column, a model's fields); each case of a
   kind never deferred (**Passes and `Later`**); each `Assumed:` line its review tags `pull` (a
   `[Q:ai]`, its pick struck), `open` or `against intent`; then the count it tags `decided`. A rule
   the draft breaks it fixes in the draft and notes as an `[N:ai]`; it becomes a `[Q:ai]` only when
   the fix changes a deployed contract or `two-rules-pull-apart` leaves the pick to the owner. Which
   source wins is set by the rules, not here: a library's names and behaviour by
   `library-facts-from-the-pinned-version`, a rule against the code by
   `tier-sets-how-a-rule-is-read`, two rules by `two-rules-pull-apart`. Its review runs as
   **Review** › When it runs says, each finding decided as its step 4 says, fixed in the draft by
   the same `shaper` or put to the owner. You write the result into `lab.md` (a micro's plan stays
   its five lines in chat, its `Assumed:` lines in its report), each `Assumed:` line under its tag,
   and show it in three parts: What, the goal and its `Examples:`; How, the rows, their place and
   signatures; Why, `Decisions:`. **Back to the Shape**, at rail 3, on a skeleton the owner rejects
   whole (its rounds first undone by a `revert` round, as
   **Rounds** says), on a word of his that voids a build in flight (its `implementer` is stopped,
   then undoes by file name what it has not committed; its commits stand, and the next build's
   review reads them too) and on a build step with no `### Shape` (step 3): its `shaper` redraws the
   Shape from the code that stands, and the owner closes the step there, its rest a new step, or
   settles the redraw, and the round cap counts the rounds after its round.
6. **The move**, below. After each write to `lab.md`, one chat line says what it wrote.

## The file

`docs/tickets/<YYYY-MM-DD-HHmm>_<slug>/lab.md`, from `docs/tickets/_template/lab.md`. The owner
writes each `[D]` and the Intent, or rewrites the one `init` proposes, in any language; you
never rewrite an owner's line. Knowledge
is the lab's log of decisions, one in force a subject: a new `[D]` on the subject of an older one
strikes it (`~~…~~`) and the older ends in `→ <date> below`; a struck line stays, binds nothing,
and is named to the owner when a proposal would return to it.
The Map is the only place for a step's status. A closed step keeps only its Output; the rest
stays in git, each round named by its id, never by a hash. The `Resume:` note under the Map,
rewritten as each move starts, names the step, the move and the files of this skill to reread
after a reload or a compaction. Markers: the owner's `[Q]` question,
`[A]` answer, `[R]` research, `[DO]` task, `[D]` decision, `[!]` stop; yours end in `:ai`:
`[Q:ai]`, `[A:ai]`, `[D:ai]` (a proposal until the owner makes it `[D]`; one you write outside
a review holds what an `Assumed:` line holds (Every move step 5), asked as **Review** › When it runs
says), `[N:ai]` (a note).

## Moves

A move or a section whose line here links a file is written there: read that file whole before you
start the move or follow a line that names the section, and again after a compaction.

- **`init <topic> [worktree]`:** the branch, Context, Fit and Options, the owner's one answer:
  [init.md](init.md).
- **`step <goal>`**, **`run [L<n>]`**, **`close [L<n>]`:** a step's Shape opened, its build, its
  close and the whole lab's: [step.md](step.md); in a macro, its branch and PR too:
  [branches.md](branches.md). A micro is built as `run` says.
- **Your move, or none:** a phrase is the marker it would be. With none, answer each open marker,
  in this order: `[!]` by rail 3; `[Q]` as an `[A:ai]` now, or as an `[R]` saying why it needs a
  run or wide reading; `[DO]` with the owner's other words, as **Review** › When it runs says;
  `[D]` as its line in Knowledge, in the commit that settles it; `[R]` as `research` does.
- **`research <q>`:** `[R] <q>` in the step's Notes, and a `researcher` in the background,
  given the question without the owner's guess and the paths it concerns. At a key
  fork in an unfamiliar area, a second gets the first's answer to disprove; where it fails, the
  answer stands; where it succeeds, show both and the run that would decide. Each answer lands
  as an `[A:ai]` with its sources.
- **`review [L<n> | all] [design]`:** as **Review** says.

## Review

When a review runs, its range, its passes, the decision on each finding and the report:
[review.md](review.md).

## Rounds

- **The id** opens the subject: `L<step>.<round>` (`L2.3 Refuse a duplicate order`); `L0` is the
  lab itself, its start and its close. Each commit has an id of its own; a build's commits,
  which rail 3 counts and
  **Review** reads as one round built, carry no source, nor do a Shape's redraw, a merge forward
  and a close. Any other commit past a step's first names its source: `(OWNER)` the owner's word
  or edit, `(REVIEW)` a review's finding. A fix's body opens
  `Fixes L<n>.<r>: <what was wrong>`; a revert's subject names each round it reverts.
- **A step's rounds**, by subject, since the Base `lab.md` names, else `main`:
  `git log -E --grep='^:[a-z0-9_-]+: [a-z]+\(<slug>\): (L[0-9]+\+)*L2(\+L[0-9]+)*[. ]' <Base>..HEAD`
  finds `L2.1` and `L1+L2`, not `L21`. A new round's id, an `L0` one too, follows the highest
  it finds after a `git fetch --prune` with `--branches --remotes ^<Base>` in place of
  `<Base>..HEAD`.

## Branches

A step's branch and PR, a merge forward, where a fix lands, a dropped step, the lab's PR:
[branches.md](branches.md).

## Lessons

A lesson is a mistake that recurred in this lab (a stop, a `REVIEW` round, a declined finding).
It ends as `difference-ends-in-rule-or-code` says; a lesson of this process ends as a line of this
skill or of an agent's definition that replaces the one it corrects. Apply each on the owner's OK.
