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
   on something not asked for, the same thing fixed twice, or a test weakened. After two failed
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
6. **Facts are yours, decisions the owner's.** Answer a question from the code and `repos/`, or
   hand it to a `researcher`; ask the owner only to decide. A claim is held to
   `claim-only-what-was-seen`, a library's to `library-facts-from-the-pinned-version`. A claim an
   owner's decision to delete or reverse work rests on is first checked by a `researcher`, given
   the claim alone.
7. **Done is visible:** a command or link the owner can repeat, `make check` green, and the
   step's review settled; a case seen only on a stub is not fixed.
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
2. **Rail 1.**
3. **Read** `lab.md` whole at the session's first move and after a compaction; later, the step's
   section. A build step whose section holds no `### Shape` goes back to its Shape (step 5) before
   its next round, however many rounds it has.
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
stays in git, each round named by its id, never by a hash. Markers: the owner's `[Q]` question,
`[A]` answer, `[R]` research, `[DO]` task, `[D]` decision, `[!]` stop; yours end in `:ai`:
`[Q:ai]`, `[A:ai]`, `[D:ai]` (a proposal until the owner makes it `[D]`; one you write outside
a review holds what an `Assumed:` line holds (Every move step 5), asked as **Review** › When it runs
says), `[N:ai]` (a note).

## Moves

- **`init <topic> [worktree]`:** the slug is the topic in kebab case, the type (`feat`, `fix`,
  `refactor`, `chore`, `docs`) the kind of change. Cut `<type>/<slug>` from `main` once
  `git status --short` is empty (a micro's branch stays as it is); with `worktree`,
  `git worktree add -b <type>/<slug> .claude/worktrees/<slug> main`, then
  `make worktree NAME=<slug> KEEP=1` inside it, and continue in a session started there, as
  [Every move](#every-move) step 1 says; with `worktree`, the stages below run in that session.
  A roadmap entry of the slug seeds the lab, and its status becomes a link to the folder. Three
  stages follow, each once the one before it ends, each section they write held to a page; they
  run at `init` alone, so a micro made macro runs none:
  1. **Business**, into Context: `researcher`s in parallel, given the owner's words and the
     entry, if any, one each on the idea, the
     requirements, the risks and the constraints, the entry's dated facts re-checked among them.
     You write Context: each answer an `[A:ai]` with its sources, each question no fact settles
     as open, the entry's lines it relies on quoted and the entry linked at the commit read. An
     entry's fact a `researcher` finds false stands corrected in Context, and the entry's line is
     named to the owner.
  2. **Architecture**, into Fit: one `shaper`, given the owner's words, the entry and Context,
     drafting rows as Every move step 5 asks, their review and showing left to stage 3 and the
     end of `init`, in two cuts: across the layers, `repos/`, AWS and the runtime, then through
     the module the feature changes most, which you name. You write its lines into Fit, `init`'s
     sketch: a line per unit the feature adds or changes, with its neighbour; a unit the two cuts
     draw apart is an `Assumed:` line with both as its options. Past the owner's answer Fit is
     never redrawn: a step's `shaper` is given the sketch lines of the units it draws, and its
     Shape is their home from then.
  3. **The audit**: its review (**Review** › When it runs) on Context and Fit, each finding
     decided as its step 4 says. The same `shaper`, continued by `SendMessage`, then
     revises Fit by the decided findings and drafts from the Design report Options: minimal,
     medium and full, each with its Map rows, trade-offs, risks and what it leaves to `Later`,
     from the entry's options where it holds some; and the Intent and its `No-gos:`, the owner's
     words quoted.

  Write `lab.md`, commit it as `L0.1 Start the lab` and show it as Every move step 5 does. The
  owner answers once: rewrites the Intent, picks a size, strikes `Assumed:` lines, answers the
  questions, capped as `step` says, and says whether to be asked along the way. An answer that
  changes Fit or a size goes back to the `shaper` first, its redraw reviewed as **Review** › When
  it runs says. The answer lands as the next `L0` round, its `[D]` lines in Knowledge and the Map
  drawn from the size picked; the first step opens as `step` does.
- **`step <goal>`:** ask "can you write the signature now?": no makes a `learn` step, yes a
  `build` step; in a mixed goal the unknown parts come first. Its pass is `minimal` until the
  whole feature has been played. In an unfamiliar area, run the reference example (the library's
  docs, `repos/`) as is, write how into the step's Reference, and propose a budget of reference +
  N lines; an overrun stops and asks. A bug's step starts from one command that shows it failing,
  found by phases 1 and 2 of `mattpocock-skills:diagnosing-bugs`; that command is its visible check.
  A build step opens with the `Examples:` its `shaper` writes, one to three a rule,
  Given/When/Then in the words the `CLAUDE.md` files define, each naming the seam that tests it.
  Its `Decisions:` (Every move step 5) reach the owner once, before its code, who strikes an
  `Assumed:` line to change it. In that batch at most three questions besides the lines `Decisions:`
  lists, `[Q:ai]` lines and chat together, each with your recommendation; past three, only a case of
  a kind never deferred.
- **Your move, or none:** a phrase is the marker it would be. With none, answer each open marker,
  in this order: `[!]` by rail 3; `[Q]` as an `[A:ai]` now, or as an `[R]` saying why it needs a
  run or wide reading; `[DO]` with the owner's other words, as **Review** › When it runs says;
  `[D]` as its line in Knowledge, in the commit that settles it; `[R]` as `research` does.
- **`research <q>`:** `[R] <q>` in the step's Notes, and a `researcher` in the background,
  given the question without the owner's guess and the paths it concerns. At a key
  fork in an unfamiliar area, a second gets the first's answer to disprove; where it fails, the
  answer stands; where it succeeds, show both and the run that would decide. Each answer lands
  as an `[A:ai]` with its sources.
- **`run [L<n>]`:** the step named, else the Map's step in progress, and with two in progress,
  the one the owner names when asked. It needs a Shape the owner settled, which its `shaper`
  drafts where every row names a neighbour; a `first of its kind` row the owner writes, or writes
  with the `shaper`. A learn step's draft, by an `implementer`, lives in its own worktree
  (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
  inside it) and never reaches the ticket branch; only its answer and proof come back, a command
  or a snippet of at most 20 lines. A build step goes to an `implementer`,
  given the folder, the step id, its first round's id and which round it is (a skeleton, the
  bodies after one, or the step whole), the neighbours its Shape names and, in a worktree, the
  order to read rules from that tree, in the background, so the owner's words reach you. First
  tell the owner in a few lines what the step will produce, each file or rule it changes and how,
  and that the tree is the agent's until it reports: you commit nothing meanwhile and write only
  the ticket's folder, and an edit of his found then is committed by rail 1 after the report.
  A report that starts with `BLOCKED:` goes to the owner as a question, its green commits
  standing and its red unit left in the tree; one that names only an edit of his is no question:
  commit that edit alone, by its path, as rail 1 says. The answer, each Shape row it changes
  redrawn first, goes to the same `implementer` by `SendMessage` with the next free id, and the
  build's one review waits for its last commit and reads them all. After any other,
  `make check` is green, `git log` since the commit the round's brief was given at lists exactly
  the reported commits and `git status --short` shows only the ticket's folder and edits of the
  owner's, else hand it back. An
  agent's claim that something cannot fail, is never reached or contradicts an earlier report or
  commit is the agent's until a run decides it: run it yourself, judging by the command's exit
  status rather than by one expected message, before it reaches the owner or a commit; else relay
  it as "<agent> claims, not run".
  Then its review (**Review** › When it runs), its fixes handed to the same `implementer` as one
  fix pass, one commit, with its id (**Rounds**). A skeleton then goes to the owner as its diff;
  rejected whole, it goes
  back to the Shape (Every move step 5), else its bodies go on the owner's word to the same
  `implementer` by `SendMessage`, drawn from the code and the Shape as they then stand. After the
  bodies, or the step whole, propose the Output and present the step, its commits, findings and
  duration, the numbered list of his words (**Review** › When it runs), with the diff of each
  `first of its kind` row, which the owner reads whole, and the
  `Assumed:` lines of the report's *Deviations* in the order of `Decisions:` (Every move step 5),
  the `decided` ones as a count. Several settled steps run unattended only on the owner's word, as a
  workflow that gives each step whole, with no skeleton, to an `implementer` this way.
- **`review [L<n> | all] [design]`:** as **Review** says.
- **`close [L<n>]`:** a build step closes once its visible check ran, the reviews **Review** ›
  When it runs gives it are settled and each of its `[D:ai]` is made `[D]`, applied as an
  `[N:ai]`, or struck.
  Propose its Output, and for each stop whose fix the owner accepted, the rule line it adds or
  replaces, as `difference-ends-in-rule-or-code` asks. Re-read the next Map row against the code
  just written and the size this step came to, and
  propose to keep it, divide it (rail 5), recut it or drop it, with its skeleton first where a
  signal of rail 4 fired.
  On the owner's yes, collapse the step to its heading and Output, set its Map row `done`, add
  its accepted lines to Knowledge and the rule lines to their rules, and commit it as
  the step's next round, with no source: a close is no rework; its PR then lands as
  **Branches** says. A learn step's worktree then goes:
  its draft committed on `wt/<name>`, as the removal refuses uncommitted work, then
  `make worktree-remove DIR=<its path> YES=1` from the main tree, and `git branch -D wt/<name>`,
  which drops the draft. The whole lab, once every step is `done`: run every Map row's visible
  check and show the output, `review all`, propose where each line of Knowledge goes (a
  requirement or a fact where `line-sits-in-its-layer` places it, an account for people to
  `docs/knowledge/`), ask each
  open `Later` item's fate, mark the slug's roadmap row done with a link to the folder and cut its
  entry's section, propose the lessons, and commit as the next `L0` round; its PR opens as
  **Branches** says.

## Review

**When it runs.** A change is **big** when it changes what a Shape row states (rail 1), adds a
unit (a new file, or a signature new to an existing file, not a changed one; a test file is
none) or is of a kind never deferred (**Passes and `Later`**); else
small. A review runs only as this table says, each pass once, in a fresh context; where two rows
fit, the lower one holds:

| What happened | What runs |
|---|---|
| A plan (a Shape, a micro's plan) with a new unit, an `Assumed:` line or a line `Decisions:` lists; `init`'s Context and Fit, and their redraw on the owner's answer; a redraw of **Back to the Shape** | Rules and Design, before the owner reads it |
| Any other plan; a learn step's draft | none; a plan's code is reviewed after it |
| A round built: a skeleton, its bodies, a step whole (all its commits), a micro | its review, before the owner reads it |
| A review's fixes | `make check` alone; a big fix is first a `[D:ai]` (step 4) |
| The owner's words on a step's build or its result (a fix asked in chat, a `[DO]`), and his edits, each committed by rail 1 | none by itself: each word goes into the step's Notes (a micro's, into its report); one that voids the work in flight (a row it builds, a `Decisions:` line) stops it, and the step goes back to its Shape (a micro's plan is redrawn, as rail 3 says). After the build's review, or at once when no build runs, you show his words and the edits no review read as one numbered list, each sized big or small with your recommendation, and propose the plan's Rules and Design before its code, or none, and its round's review now or at the close. The words he picks are built in one run by the step's `implementer`, each unit of meaning a commit with the source `(OWNER)`, given its first id, its report checked as `run` says; at the step's close (a micro's, before its PR) you list once the changes no review read, and ask |
| The `[D:ai]` you write outside a review, gathered in the step's Notes (a micro's, in its report) until the move's report | you count them: three or fewer are asked then, each with its options; more go first to the Rules pass, you apply those it tags `decided` and ask the rest |
| A case of a kind never deferred | its plan as the first row says, before its code; the build that holds it, whole, Intent, Hunt, Rules, Design and Outside once it is built; an owner's word of such a kind the same, at once, never gathered for the close |
| The lab's close; the owner's "review" | `review all` once, what the steps' reviews decided passed as settled; the review asked |

1. Rail 1; commit your own open step; `make check` green, the hand-back's run standing where
   nothing outside the ticket's folder changed since.
2. **The range** is `git diff <base> <end>`: for `L<n>` on a branch of its own, after a
   `git fetch --prune`, `git diff origin/<its target>...<its newest round>` (**Branches**), and
   once its PR is merged, from that merge commit's first parent to it; for one with
   none (a learn step, the `L1` a micro became), from the parent of the step's oldest round to
   its newest, both found by the subject search of **Rounds**; for a skeleton, that one
   round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
   owner's rounds between are seen; for a change after a review, its rounds; for those gathered,
   from the round its `Reviewed to` line names (step 5) to the newest; for `all` and a
   micro change, from the Base `lab.md` names, else `git merge-base main HEAD`, to `HEAD`; for a
   plan, the draft and the files its rows name; for a batch of `[D:ai]`, the files their options
   touch.
3. **A `reviewer` agent per pass below, in parallel**; each brief names its
   pass, the range, its sources, the word limit of 400 and the findings already decided on this
   range (for bodies, on their skeleton too), in a worktree the order to read everything from
   that tree, and nothing else. Each names the files of its range it did not judge; a pass that
   names one, or stops at its word limit, runs again on that part before step 4. A skeleton gets
   Rules and Design,
   its bodies Intent, Hunt and Rules; a range of docs, config or moves alone gets Intent and
   Rules, and Hunt too when it changes a guard (a lint config or plugin, a manifest's `exports`
   or dependencies, a permission list, a hook).
   - **Intent**: the step's goal, Shape and Knowledge (for `all`, the Intent, the
     Map and Knowledge; for a micro change, the owner's request quoted), the range's files and
     their callers;
   - **Hunt**: the range's files, their callers and, for a test fake, the adapter
     it stands in for; past ~1,000 changed lines, a reviewer for each ~1,000, split by folder,
     each unit with its tests;
   - **Rules**, up to three reviewers (one on a plan or `[D:ai]`), the range's files split between
     them, the files of one top folder never in two groups but a module's past ~1,000 changed
     lines, split by its folders: each gets its files, the rules
     `make review-rules PATHS="<its files>"` lists and each `CLAUDE.md` above its files; the first
     also gets the `Assumed:` lines (a plan's, the `implementer`'s, your `[D:ai]`) and the Intent
     (at `init`, the owner's words) and Knowledge quoted, and tags them;
   - **Design**, on a range that changes behaviour, but a skeleton's bodies, and on any given
     `design`, word limit 600: the range's files and their callers, the data rules
     (`stored-record-declared-once`, `storage-crossed-in-one-place`, `effect-model-variants`,
     `repository-question-is-a-where`, `write-names-its-rows`, `write-opens-no-transaction`,
     `update-writes-only-what-it-changes`, `drizzle-where-is-its-filter`,
     `invariant-held-by-the-database`, `implied-value-is-stored`,
     `drizzle-descending-index-states-its-null-order`), `unit-keeps-one-purpose`,
     `wrap-or-compose-by-who-needs-it` and `minimal-inside-each-unit`, each `CLAUDE.md` above the
     range's files, `repos/effect` and `repos/alchemy` to search, and of `lab.md` the step's
     Shape, the next Map row and `Later`, a micro change's plan, or `init`'s Context and Fit,
     quoted; at `init`, it also returns the three sizes, minimal, medium and full.
   - **Outside**, on a range that changes behaviour, but a skeleton: no `reviewer` but a
     `general-purpose` agent, whose brief is only to invoke the `code-review` skill with
     `<level> <base>`, the level its effort, `medium`, or `high` on a wide or subtle range, never
     with `--comment` or `--fix`, and to return its findings as they came. It gets no Shape and
     no decided findings, so its read is not anchored on yours; each finding is `claimed` until
     you read the lines it cites, and one they refute is dropped with those lines quoted.
4. **Decide** on each finding as its report states it. None is set aside: one you decline ends in
   this step as `difference-ends-in-rule-or-code` says, the edit of a rule put to the owner as a
   `[D:ai]`, and one a test refutes ends as that test, which lands with the fixes. The first
   line below that fits decides:
   - its fix is big (**When it runs**) for another reason than its kind, or changes a signature, a
     type or what a test asserts: a `[D:ai]`, as the Design line below forms one;
   - it breaks the intent, or is of a kind never deferred: fix it, a behaviour one test first; a
     test that stays green refutes it, quoted;
   - a rule finding: fix it;
   - a `Strong` Design candidate: a `[D:ai]` in Notes with
     its `path:line`, its scenario, `shown` or `claimed` as the report marks it, and what the
     system loses without it; a cost the code or a rule already records is no reason to drop it;
     a `Worth exploring` or `Speculative` one: a `Later` line; a candidate that breaks a rule
     quotes that rule's Requirement and Purpose, and the code stays by the rule until the owner's
     yes, which lands the code and the rule's edit in one commit;
   - the feature runs without it: a `Later` line. A `claimed` bug is refuted only by a run: its
     input as a test that stays green, quoted.

   The fixes land as one `REVIEW` commit, rail 2 first for each, their test support as
   `test-support-lives-with-its-users` and `double-is-the-plainest-for-its-job` say. After `run`,
   the fixes go to its `implementer`.
5. **Report:** the `REVIEW` commit; after the review of a step's round built, the line
   `[N:ai] Reviewed to L<n>.<r>` in its Notes (a micro's, in its report, by its commit's
   subject), the newest round its
   range held, which the review of a change after it leaves as it is; each `[D:ai]` as one
   block (what is wrong, what it leads to, the options with their cost, your recommendation, the
   question); each declined finding with its end. On a step's open PR, the report also goes
   into its body's Review section, `gh pr edit <n> --body-file <file>`.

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

A macro's lab branch holds its `L0` rounds, a vendored pull (`make vendor-<lib>`) among them, as
its PR to `main` carries the pull's `git-subtree-*` lines, its learn steps' and the `L1` a micro
became, and lands on `main` by one squash; each other step is a branch and a PR into it, never
rebased. You read GitHub's side from `origin/<branch>` after a `git fetch --prune`, and
`git switch` to the branch a round lands on only while no agent works in the tree and
`git status --short` is empty. Of the merges, only a merge forward, a step's branch taking its
target, is a round, of that step: `:wrench: chore(<slug>): L<n>.<r> Merge <what>`.

- **A step's branch** `<type>/<slug>-L<n>` is cut when `step` opens it, from `origin/` of the
  newest step's branch there not yet merged, else of the lab's branch, and pushed. Its target is
  that step's branch while it exists on `origin`, else the lab's branch.
- **After rail 1**, the local lab branch takes `origin/` of itself by `git merge --ff-only`, and
  each open step whose target holds a commit it lacks merges it, with no word of the owner,
  `git merge -m "<subject>" origin/<target>`, the lowest step first; a conflict you resolve there,
  in `lab.md` each side's change kept, one Map row a step, and one in code you show the owner
  before the merge commit.
- **Its PR** opens on the owner's word after the review of its first round built, as a draft into
  its target titled `<gitmoji> <type>(<slug>): <Subject> (L<n>)`, the reports of its reviews so
  far in its body (Review step 5); from then each round and merge on its branch is pushed. After
  the close, `gh pr ready <n>`, and on the owner's word
  `gh pr merge <n> --merge --subject "<the PR's title>"`, as `squash-merge-with-the-description`
  allows.
- **A fix lands where its decision was made:** a round of that step, on its branch while it is
  unmerged, else on a branch `<type>/<slug>-L<n>.<r>` cut from `origin/` of the lab's branch,
  named by its first round, with a PR of its own. A closed step's section takes the fix's Notes
  and redrawn rows under its Output until the fix's close; its Map row stays `done`.
- **A step the owner drops** has its PR closed unmerged on his word, its branch kept, its Map row
  `dropped`, and so has each step stacked on it; its rework opens as a new step, its `shaper`
  given the dropped step's Shape.
- **The lab's PR** opens as a draft at the lab's close, on the owner's word, its How to read
  starting with the step PRs in their order, each linked; once `review all` is settled,
  `gh pr ready <n>`, and remind the owner that an ultra review of it, `/code-review ultra <n>`,
  is his to type and is billed.

## Lessons

A lesson is a mistake that recurred in this lab (a stop, a `REVIEW` round, a declined finding).
It ends as `difference-ends-in-rule-or-code` says; a lesson of this process ends as a line of this
skill or of an agent's definition that replaces the one it corrects. Apply each on the owner's OK.
