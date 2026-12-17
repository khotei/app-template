---
name: lab
description: "Build a change with the owner in the loop: micro on a branch alone, macro with a lab.md in docs/tickets/"
argument-hint: "[<lab>] [init <topic> | step <goal> | implement [L<n>] | run L<n> | research <q> | review [L<n> | all] [design] | close [L<n>] | <your move>]"
disable-model-invocation: true
---

Orchestrate the move in `$ARGUMENTS` from the main session: you read, decide, verify by command,
write `lab.md`, commit and talk with the owner; agents draft each Shape, review it and build the
code, each spawned with the model and effort of
`agent-model-fits-the-task`. An agent is spawned where author and checker must differ
(`shaper` → reviewers, `implementer` → reviewers) or the work would fill your context (code,
probes, a wide search); a lookup by one command, a read of one file, a finding's decision or a
line of `lab.md` you do yourself. Knowledge passes through you: each brief carries what earlier
agents settled (the Shape, the decided findings, the rejected ones, the owner's words quoted), and
an agent that holds a context is continued by `SendMessage`, not started fresh. The owner leads:
the intent, the shape, the decisions, the order of moves, a stop at any time in any words. You
keep the rails; only the owner's explicit word lifts one, for one step.

## The rails

1. **The owner's edits first.** Before you write anything, read `git status --short`. At the
   session's first move, ask whose the changes are; later, a change this session did not make is
   the owner's. Commit the owner's as an `OWNER` round of the step they touch.
2. **No by default.** A proposal to add something says what the system loses without it. No
   timeout, cap, retry or guard that the intent or a `Later` item the owner picked does not name.
   When a review finds an edge case in code this branch wrote, first try deleting its cause.
   This rail weighs behaviour, never units: a unit that takes a purpose out of another, or wraps
   or composes one instead of editing it, adds no behaviour, and a fold for fewer lines is no
   deletion (`minimal-inside-each-unit`).
3. **Stop.** `[!]`, or a phrase such as "too much", "hack?", "do we need this?", stops the whole
   move; then show by a run what goes: delete the candidate, run, show what broke. Stop yourself
   on something not asked for, the same thing fixed twice, or a test weakened; after two failed
   fixes, go back to the intent. Each stop is a line `[N:ai] Stop (<signal>): <what went>` in the
   step's Notes.
4. **Red, then green.** A behaviour is first a failing test through the interface the Shape
   names, in an existing `__tests__/` or `__e2e__/` folder (`it.effect.fails` over
   `Effect.die('todo')` while the body is missing), by the rules of `.claude/rules/tests/`. A
   check is first seen failing on the break it is meant to catch.
5. **One step, one commit, one author.** A step lands as one commit: its whole functionality,
   ready to view at once, its tests, docs and `lab.md` lines with it, its body's reading order
   leading from the model to its callers, once `make check` is green and before the owner reads
   it (`.claude/rules/workflow/commit-scope.md`). A step past ~400 lines of code, tests apart,
   splits into steps, never into commits. A later commit holds only something new, each by one
   author: the owner's edits as `OWNER`, a review's fixes as one `REVIEW`, the step's close; so
   `git diff` of two rounds shows what one of them changed. A commit the owner has seen
   is never amended or squashed: revert it while it is the branch's last, else fix forward. The
   owner's "don't commit" holds until their next "commit", which covers only what exists then.
6. **Facts are yours, decisions the owner's.** Answer a question from the code and `repos/`, or
   hand it to a `researcher`; ask the owner only to decide. A claim carries the `path:line` or the
   run that shows it whole, else says "I assume": what a library decides (a predicate, a default,
   a retry) is shown at its source in `repos/`, never at our call of it. A claim an owner's
   decision to delete or reverse work rests on is first checked by a `researcher`, given the claim
   alone.
7. **Done is visible:** a command or link the owner can repeat, `make check` green, and the
   step's review settled; a case seen only on a stub is not fixed.
8. **On the owner's word.** Each move starts on it; a PR and a merge wait for it.

## Passes and `Later`

A feature runs in three passes, each on the owner's word: **minimal**, the whole feature in its
smallest form (the least behaviour, never the fewest units), sliced vertically, played end to
end from a script the owner can repeat; **right**, its design adjusted to what the play
showed; **hard**, the items of `Later` the owner picks, each with the test its kind of bug has in
`docs/knowledge/testing.md › How bugs are caught`. `Later` is the open list of edge cases,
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
  wait for the go. Then an `implementer` builds it through to the end as one commit, as
  `run` does; the owner's request stands for Intent and Shape and is quoted in
  that commit's body. Then `review all`, and show the diff's stat and the review;
  its `Later` lines, `[D:ai]` blocks and stops go into that report, and the PR carries the open
  `Later` lines. A subject carries the area as its scope and, past the first pass, opens with its
  source alone (`(REVIEW) Read the row first`); a fix's body opens
  `Fixes "<the fixed commit's subject>": <what was wrong>`, never a hash.
- **Macro** is everything else: `init`. A micro that breaks a condition midway stops, says which,
  and becomes macro on its branch, its commits so far standing as `L1`.

## Every move

1. **Pick the lab:** a first word that is a slug picks `docs/tickets/*_<slug>/lab.md`; else the
   lab of the current branch `<type>/<slug>`. When `git worktree list` shows that branch in
   another tree, its work runs in a session started there (`rex session new <name> --cwd <tree>`):
   `CLAUDE.md`, rules and agents load from the tree a session starts in, and a Bash `cd` moves only
   the shell, so the main checkout's older rules would load. Else enter it with `EnterWorktree`
   (`path`: that tree), which switches the path rules but leaves the spawned agents the main
   checkout's `CLAUDE.md` and unscoped rules. Check once: a Read of one `.ts` there names no rule
   outside that tree. With no lab, and a change asked rather than a
   move, size it.
2. **Rail 1.**
3. **Read** `lab.md` whole at the session's first move and after a compaction; later, the step's
   section and the diff of each `OWNER` round rail 1 made.
4. **Markers in code:**
   `git grep -nE '\[(Q|A|R|DO|D|!)\]' -- ':!docs/tickets' ':!repos' ':!.claude/skills/lab'`;
   move each into its step's Notes with its `path:line`, and delete the comment.
5. **Before a Shape or a design** this move drafts, settles or builds on (a `[DO]`, `step`,
   `implement`, a micro's plan), a `shaper` drafts it, given the goal, the Intent, Knowledge, the
   step's `Later` lines and the paths it concerns. It reads [stops.md](stops.md) whole, the rules
   of `make review-rules PATHS="<the files its rows name>"` and the code it changes, asks its
   questions, and writes the answers to 2 and 9 into the Shape: each row a unit and its neighbour,
   the `path:line` of an existing unit of the same kind, else
   `first of its kind, searched: <pattern>`. Two lines head it: `Already there:` what the request
   takes as missing and the tree holds, else `none, searched: <pattern>`; `Decisions:` those of
   `docs/knowledge/decisions.md` on the flow or unit it changes, one it reverses named to the owner,
   with what the reversal costs, before the code is shown. A question that fails it fixes in the
   draft and notes as an `[N:ai]`; it becomes a `[Q:ai]` only when the fix changes a deployed
   contract or two stops pull apart. How a library construct is written follows `repos/`, then the
   rule of `.claude/rules/`, then the neighbour; where a unit lives and its name,
   `docs/knowledge/architecture.md`, `unit-keeps-one-purpose`, `wrap-or-compose-by-who-needs-it`
   and `name-carries-its-role`, then the neighbour. Before the owner sees it, the draft gets the
   Rules and Design passes of **Review**, on the draft and its rows' files instead of a range, the
   rules those of
   `make review-rules PATHS="<the files its rows name>"`; each finding is decided as **Review**
   step 4 says, fixed in the draft by the same `shaper` or put to the owner, as its author misses
   what it assumed; you write the result into `lab.md`.
6. **The move**, below. After each write to `lab.md`, one chat line says what it wrote.

## The file

`docs/tickets/<YYYY-MM-DD-HHmm>_<slug>/lab.md`, from `docs/tickets/_template/lab.md`. The owner
writes the Intent and each `[D]`, in any language; you never rewrite an owner's line.
The Map is the only place for a step's status. A closed step keeps only its Output; the rest
stays in git, each round named by its id, never by a hash. Markers: the owner's `[Q]` question,
`[A]` answer, `[R]` research, `[DO]` task, `[D]` decision, `[!]` stop; yours end in `:ai`:
`[Q:ai]`, `[A:ai]`, `[D:ai]` (a proposal until the owner makes it `[D]`), `[N:ai]` (a note).

## Moves

- **`init <topic> [worktree]`:** the slug is the topic in kebab case, the type (`feat`, `fix`,
  `refactor`, `chore`, `docs`) the kind of change. Cut `<type>/<slug>` from `main` once
  `git status --short` is empty (a micro's branch stays as it is); with `worktree`,
  `git worktree add -b <type>/<slug> .claude/worktrees/<slug> main`, then
  `make worktree NAME=<slug> KEEP=1` inside it, and continue in a session started there, as
  [Every move](#every-move) step 1 says.
  A roadmap entry of the slug seeds the Intent: a `researcher` re-checks its dated facts, and its
  status becomes a link to the folder. Write `lab.md`, commit it as `L0.1 Start the lab`, and ask
  for the Intent and its `No-gos:`; its first step opens as `step` does.
- **`step <goal>`:** ask "can you write the signature now?": no makes a `learn` step, yes a
  `build` step; in a mixed goal the unknown parts come first. Its pass is `minimal` until the
  whole feature has been played. In an unfamiliar area, run the reference example (the library's
  docs, `repos/`) as is, write how into the step's Reference, and propose a budget of reference +
  N lines; an overrun stops and asks. A bug's step starts from one command that shows it failing,
  found by phases 1 and 2 of `mattpocock-skills:diagnosing-bugs`; that command is its visible check.
  A build step opens with the `Examples:` its `shaper` writes, one to three a rule,
  Given/When/Then in the glossary's words, each naming the seam that tests it, and an
  `[N:ai] Assumed:` line for each choice it made for the owner, who strikes one to change it; a
  `first of its kind` row is put to the owner, never assumed. Before its code at most three
  questions besides those rows reach the owner, `[Q:ai]` lines and chat together, each with your
  recommendation; past three, only a security hole, a loss of stored data or a change of a
  deployed contract.
- **Your move, or none:** a phrase is the marker it would be. With none, answer each open marker,
  in this order: `[!]` by rail 3; `[Q]` as an `[A:ai]` now, or as an `[R]` saying why it needs a
  run or wide reading; `[DO]` as `implement` does; `[D]` as its line in Knowledge, in the commit
  that settles it; `[R]` as `research` does.
- **`research <q>`:** `[R] <q>` in the step's Notes, and a `researcher` in the background,
  given the question without the owner's guess and the paths it concerns. At a key
  fork in an unfamiliar area, a second gets the first's answer to disprove; where it fails, the
  answer stands; where it succeeds, show both and the run that would decide. Each answer lands
  as an `[A:ai]` with its sources.
- **`implement [L<n>]`:** the step named, else the Map's step in progress. It needs a Shape the
  owner settled, which its `shaper` drafts where every row names a neighbour; a `first of its
  kind` row the owner writes, or writes with the `shaper`
  ([decision](../../../docs/knowledge/decisions.md#one-flow-sized-at-intake)). A learn step's
  draft, by an `implementer`, lives in its own worktree
  (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
  inside it) and never reaches the ticket branch; only its
  answer and proof come back, a command or a snippet of at most 20 lines. A build step goes whole
  to an `implementer`, checked as `run` says: each behaviour's test (rail 4), its body, a `Later`
  line for each issue it leaves, one commit (rail 5); then the Rules pass of **Review** on that
  commit, its findings decided as step 4 says and fixed by the same `implementer` in one
  `REVIEW` commit; then show the diff and wait for the word.
- **`run L<n>`:** a build step whose Shape the owner has settled goes to an `implementer`,
  given the folder, the step id, its round's id, the neighbours its Shape names and, in a
  worktree, the order to read rules from that tree. First tell the owner in a few lines what the
  step will produce: each file or rule it changes, and how.
  A report that starts with `BLOCKED:` goes to the owner as a question, its red unit left in the
  tree. After any other, `make check` is green, `git log` since its start lists exactly the
  reported commit and the tree is clean, else hand it back. An agent's claim that something cannot
  fail, is never reached or contradicts an earlier report or commit is the agent's until a run
  decides it: run it yourself, judging by the command's exit status rather than by one expected
  message, before it reaches the owner or a commit; else relay it as "<agent> claims, not run".
  Then `review`, its fixes handed to the same `implementer` as one fix pass, one commit; then
  propose the Output and present the step, its commits, findings and duration, with the diff of
  each `first of its kind` row, which the owner reads whole. Several settled steps run
  unattended only on the owner's word, as a workflow that gives each step to an `implementer`
  this way.
- **`review [L<n> | all] [design]`:** as **Review** says.
- **`close [L<n>]`:** a build step closes once its visible check ran and its review is settled.
  Propose its Output, and for each stop whose fix the owner accepted, its before → after pair for
  [stops.md](stops.md). Name the step's size, and past rail 5's limit propose a split into steps;
  re-read the next Map row against the code just written and propose to keep, recut or drop it.
  On the owner's yes, collapse the step to its heading and Output, set its Map row `done`, add
  its accepted lines to Knowledge and the pairs to `stops.md`, and commit it as
  the step's next round, with no source: a close is no rework. A learn step's worktree then goes:
  its draft committed on `wt/<name>`, as the removal refuses uncommitted work, then
  `make worktree-remove DIR=<its path> YES=1` from the main tree, and `git branch -D wt/<name>`,
  which drops the draft. The whole lab, once every step is `done`: run every Map row's visible
  check and show the output, `review all`, propose what of Knowledge moves to `docs/knowledge/`
  (terms to the glossary, a binding rule to a decision of `docs/knowledge/decisions.md`), ask each
  open `Later` item's fate, mark the slug's roadmap row done with a link to the folder and cut its
  entry's section, propose the lessons, and commit as the next `L0` round.

## Review

One round per step or branch, in fresh contexts; no pass runs again unless the owner asks.

1. Rail 1; commit your own open step; `make check` green.
2. **The range** is `git diff <base> <end>`: for `L<n>`, from the parent of the step's oldest
   round to its newest, both found by the subject search of **Rounds**; for `all` and a micro
   change, from the Base `lab.md` names, else `git merge-base main HEAD`, to `HEAD`.
3. **A `reviewer` per pass, in parallel**, each started by the Agent tool, never inside a
   Workflow, ultracode or not, so a review runs the agents this list names; each brief names its
   pass, the range, its sources, the word limit of 400 and the findings already rejected on this
   range, and nothing else. A range of docs, config or moves alone gets Intent and Rules, and
   Hunt too when it changes a guard (a lint config or plugin, a manifest's `exports` or
   dependencies, a permission list, a hook).
   - **Intent**: the step's goal, Shape and Knowledge (for `all`, the Intent, the
     Map and Knowledge; for a micro change, the owner's request quoted), the range's files and
     their callers;
   - **Hunt**: the range's files, their callers and, for a test fake, the adapter
     it stands in for;
   - **Rules**, three reviewers, the output of `make review-rules BASE=<base>` split between them by
     folder: one gets `.claude/rules/principles/` and `typescript/`; one `effect/`, `tests/`,
     `data/` and `deploy/`; one `workflow/`, the `CLAUDE.md` of each touched workspace and, on an
     instruction file, `mattpocock-skills:writing-for-agents`. Only the design reviewer alone named
     a body that does not do what its name says, and only the split named a doc that broke a
     `CLAUDE.md` line, at 1.9× one reviewer's cost
     ([sdd.md](../../../docs/knowledge/sdd.md#why-each-part));
   - **Design**, on a range that changes behaviour and on any given `design`,
     word limit 600: the range's files and their callers, [stops.md](stops.md), the rules of
     `.claude/rules/data/`, `unit-keeps-one-purpose`, `wrap-or-compose-by-who-needs-it` and
     `minimal-inside-each-unit`,
     `docs/knowledge/architecture.md`, the decisions of `docs/knowledge/decisions.md` that bind
     those files, `repos/effect` and `repos/alchemy` to search, and of `lab.md` the step's Shape,
     the next Map row and `Later`, or a micro change's plan, quoted.
4. **Decide** on each finding as its report states it:
   - it breaks the intent, or is of a kind never deferred: fix it, a behaviour one test first; a
     test that stays green refutes it, so drop it and say so, quoting the test;
   - a rule finding marked `hard`: fix it; marked `judgement`: a `Later` line, or rejected;
   - its fix changes the shape (a signature, a module, a type, what a test asserts), and every
     `Strong` Design candidate: a `[D:ai]` in Notes with its `path:line`, its scenario, `shown` or
     `claimed` as the report marks it, and what the system loses without it; a cost the code or
     docs already record is no reason to drop it; a `Worth exploring` or `Speculative` one: a
     `Later` line; a candidate that breaks a rule quotes that rule's Requirement and Purpose, and
     the code stays by the rule until the owner's yes, which lands the code and the rule's edit in
     one commit;
   - the feature runs without it: a `Later` line; any other: rejected, with one reason. A
     `claimed` bug is rejected only by a run: its input as a test that stays green, quoted.

   The fixes land as one `REVIEW` commit, rail 2 first for each; a fix that adds a test helper,
   a fake or a test wrapper is replaced by a plainer test. After `run`, the fixes go to its `implementer`.
5. **Report:** the `REVIEW` commit; each `[D:ai]` as one block (what is wrong, what it leads to,
   the options with their cost, your recommendation, the question); the rejected findings.

## Rounds

- **The id** opens the subject: `L<step>.<round>` (`L2.3 Refuse a duplicate order`); `L0` is the
  lab itself, its start and its close. Past the first pass a source follows: `(OWNER)` the
  owner's word or edit, `(REVIEW)` a review's finding. A fix's body opens
  `Fixes L<n>.<r>: <what was wrong>`; a revert's subject names each round it reverts.
- **A step's rounds**, by subject, since the Base `lab.md` names, else `main`:
  `git log -E --grep='^:[a-z0-9_-]+: [a-z]+\(<slug>\): (L[0-9]+\+)*L2(\+L[0-9]+)*[. ]' <Base>..HEAD`
  finds `L2.1` and `L1+L2`, not `L21`.

## Lessons

A lesson is a mistake that recurred in this lab (a stop, a `REVIEW` round, a rejected finding).
A product one becomes a pair in [stops.md](stops.md); a toolkit one proposes a check, or a line
that replaces one it names. Apply each on the owner's OK.
