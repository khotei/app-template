# How a change gets built

Every change of substance, from a one-piece refactor to a feature of many days, runs through one
skill, `/lab`, with you in the loop on the intent and the weak decisions. A typo, a version bump
or a doc fix needs none. The binding text lives in [the skill](../../.claude/skills/lab/SKILL.md),
a core and four files beside it, each read when its move runs; this page explains why it is cut
so.

```mermaid
graph LR
  Ask["your request"] --> Size{fits one session?}
  Size -->|micro| B["branch · plan in 5 lines · your go"] --> P1["one commit, through to the end"]
  P1 --> RV1["its review"] --> PR["PR on your word"]
  Size -->|macro| I["init: Context, Fit, Options · you answer once · Map"] --> S["step: Shape"]
  S -->|"by default"| W["one agent: whole, committed as it builds"]
  S -->|"your word, after a signal"| SK["skeleton: files, signatures, stubs"]
  SK --> RS["review: Rules, Design"] -->|"you move, rename"| BD["bodies"]
  W --> RV["review of the build"]
  BD --> RV
  RV -->|"you read it, your words as one list"| C["close L&lt;n&gt;"]
  C -->|next step| S
  C -->|all done| F["play the whole feature · review all"] --> PR
```

## Micro or macro

Both build the same way: a failing test first, green commits you each view at once without
opening another (a step's units in reading order, fewer where they interlock), fresh reviewers
once per range, a check you can repeat. What differs is the
context around it.

| | Micro | Macro |
|---|---|---|
| When | the conditions of [Micro or macro](../../.claude/skills/lab/SKILL.md#micro-or-macro) | everything else |
| File | none: your request is the intent | `docs/tickets/<date>_<slug>/lab.md`: Intent, Map, a Shape per step, Knowledge, `Later` |
| You are asked | the plan in five lines, then the result | the start once (the Intent, a size, the questions), each Shape, each step's commits, each `[D:ai]`, each close |
| Commits | the area as scope, `(OWNER)` and `(REVIEW)` alone | `L<step>.<round>` with the slug as scope |
| Review | once, over the branch | each plan with something to decide, whole; each round built, by its risk; then all five passes once over the branch |
| Branches and PRs | one branch from `main`, one PR | the lab's branch from `main`; a branch and a draft PR per build step into it, stacked on the unmerged step below, merged by a merge commit; then one PR to `main`, squashed |

A micro change that breaks a condition midway becomes macro on its branch. The main session only
orchestrates: a `shaper` drafts each Shape, reviewers check it, and an `implementer`, which a
`make check` hook keeps working until it is green, builds the step, each on the model its task
needs. An agent is spawned only where author and checker must differ or the work would fill the
main session's context: one agent spends about 4× a chat's tokens and a multi-agent system
about 15×, their gain comes mainly from those tokens, and coding holds fewer parallel tasks than research
([Anthropic, 2025-06-13](https://www.anthropic.com/engineering/multi-agent-research-system)).
`subagentPromptCacheTtl` of `1h` in `.claude/settings.json` keeps an agent's cache warm past the
default five minutes, so one resumed by `SendMessage` after a long review reads its context
cached; a one-hour cache write bills higher
([prompt caching](https://code.claude.com/docs/en/prompt-caching#choose-the-ttl-yourself)).
A ticket bigger than one step is divided into several large steps on the Map. A macro step, a
module at most, reaches you reviewed and whole: one agent builds it and commits
each unit of meaning once it is green, and your words meanwhile come back after its review as
one list. A skeleton first (new files and signatures, each body a stub, each example's test
passing as an expected failure), where you move and rename before the bodies, comes on your
word, proposed after a build blocked on its Shape or a review that found a lost test or a bug by
a run. Past 12 rounds that change code, a build's commits counted as one, it stops and goes back to
its Shape with you.
Several settled steps run unattended only on your word, as a workflow.

## Why each part

| Part | What it prevents | The evidence |
|---|---|---|
| At `init`, researchers on the idea, the requirements, the risks and the constraints (Context); a `shaper`, across the layers and through a module (Fit); Rules and Design audit them and give minimal, medium and full (Options); you answer once, and the Map is drawn from the size you pick | a choice for the whole lab found after steps rest on it | alchemy-move reversed 12 of its 19 Knowledge lines on day 3, with 38 rounds of a step resting on them; spend-limits settled its module boundaries inside a metering step (34 rounds, 156 files) and met on day 4 an abuse its roadmap entry already named (the lab-team-harness lab's research); in MetaGPT's ablation a product manager's step before the architect's gave the largest single gain; not shown: that a stage at the start would have found the reversals; no published harness measures business research apart, a cross-audit or sizes |
| Your Intent, and a Shape you settle, before code | an agent's design you rework after the fact | in your words, a full hand-off cost days of rework, much of it thrown away; in the labs since, you wrote or settled the Shape |
| A Shape the agent drafts, each row naming its neighbour, the `path:line` of an existing unit of the same kind | where a unit lives and what it is named settled by rounds after the code | a trial, still running |
| `Examples:` and `Assumed:` lines in place of questions, at most three before a step's code | a start spent on answers that matter later, or that the code holds | the lambda lab's notes hold ten `[Q:ai]` lines, four of them a stop's question put to you; Spec Kit holds itself to "Maximum 3 [NEEDS CLARIFICATION] markers total" and "Make informed guesses" ([`specify.md`](https://github.com/github/spec-kit/blob/main/templates/commands/specify.md)), and its full specs cost one developer 2,577 lines of Markdown and 3.5 hours of review for 689 lines of code ([Scott Logic, 2025](https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html)); the examples come by [Liz Keogh's two questions](https://lizkeogh.com/2011/09/22/conversational-patterns-in-bdd/), the no-gos from [*Shape Up*](https://basecamp.com/shapeup), ch. 6 |
| Each choice the agent made for you an `Assumed:` line; a fresh reviewer tags it against the rules its rows' files load and those whose Subject names the choice, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; you see a plan as what (the goal, its examples), how (the units, their place and signatures) and why, which opens with your own kinds (a `first of its kind` or data-model row, a rule departed from, a kind never deferred) and what no line settles, two lines leave to you or the Intent pulls against, the settled ones as a count | a choice a written line settles put to you, or made against a line no one checked it with | of 68 past choices where you did not take the agent's pick, a written line already gave your answer in 29: 9 in a rule, 6 in the lab skill, a `CLAUDE.md` or a lab's brief, 14 in `docs/knowledge/`, which binds no agent; in 5 the agent followed a rule and you overrode it; of 15 data-model overrides a rule existed for 1 (the lab-team-harness lab's research); not shown: that an agent applies a line once it is handed one |
| Facts by a `researcher`, decisions by you | being asked what the code can answer | "Finding facts is your job, never the user's" (`mattpocock-skills:grilling`) |
| A failing test first, a check seen red | a check that cannot fail | five lessons in four tickets on checks that could not fail |
| A build step a branch and a PR into the lab's branch, stacked on the unmerged step below and merged by a merge commit; a fix made in the step that made its decision and merged forward, never rebased | a step read apart from the steps around it; a fix read once, where its decision is; a branch you have read rewritten | the lab-team-harness lab's L2, on a sandbox repository: each stacked PR showed only its own step, a fix merged forward by a plain push, the PR above moved to the lab's branch when the one below merged, and the squash to `main` kept what a later step deleted; a squash into the lab's branch, run locally, showed the step again in the next PR and conflicted |
| A commit as one unit of change you view at once, green; a step a module at most, built by one agent | a functionality spread over diffs, none of which shows it working; a step's hours spent on a round for each word | your words of 2026-12-14 and 2026-12-17 (a step may take several commits, each a whole unit of change and meaning) and of the chat-domain-unions lab, parts 193 to 196 and 209 (a module as one agent's change, split into commits where it can; a big ticket as several such changes); in that lab's L2, 42 of 76 rounds were `OWNER` rounds; DORA 2025 on small batches, kept by the commit |
| Your edits as their own `OWNER` round | your changes mixed into the agent's | about a quarter of the alchemy-move lab's rounds were yours (122 `OWNER` subjects among 479 round ids in `git log --all`) |
| Intent pass (the old Spec) | a diff that leaves out, overdoes or quietly changes what was asked | 76–94% of Spec findings accepted in three ledgers; over a branch it takes the old `verifier`'s catch that every step review passed: a response changed with no requirement asking, and the assertion widened to hide it (replay R3, 2 of 3) |
| Hunt pass, where a build changes behaviour or a guard | a failure absorbed in silence; a guard an import gets past | it named the telemetry lab's one batch-killing bug (`traceparent` as `Binary`) in 3 of 3 runs of replay R2, the old hunt in 0 of 3; the verifier's guard catches came from probes, now a line of `check-change-seen-failing` |
| Rules pass by at most three reviewers, the range's files split between them, each holding every rule its files load and the `CLAUDE.md` above them; each rule read by its tier; a finding fixed, or ended in the rule's text; on a draft Shape or a batch of the agent's `[D:ai]`, one reviewer, which also looks up by Subject the rules each `Assumed:` line touches | the repo's rules drifting; a declined finding raised again | Split by rule folder, rules that load together reached different reviewers: on one diff of four files, 18 of the 21 such pairs from different folders. Read by tier, the rules drew 3 false and 2 two-way findings on 25 units of accepted code, where the rules before them, read as written, drew 26 and 13 (the `rules-cleanup` lab's replays). Three reviewers cost 1.9× one (replays R6 and R7) |
| Design pass, on every plan the table names; on a build, only where it left its Shape, or changes behaviour and no review read its plan or a row redrawn since | a wiring mistake that still compiles; a library construct built by hand; a unit unlike the neighbour its Shape names, or a second unit of one purpose | 12 of 22 Design findings taken; on request alone it did not run while a lookup that dies on a miss stood in the queue code; its two claim checks are unmeasured, part of the Shape's trial |
| Rules and Design over a plan before you read it, never sized down; a build whose plan they read gets Intent and Rules, the rest by its risk; all five, Claude Code's own `code-review` among them, where the lab's branch reaches `main`; that `code-review` also on a micro that changes behaviour | code you correct by a rule that was already written: where it lives, how it is split and deduplicated, its layer | your words in the chat-domain-unions lab, parts 235 and 237 (a whole ready branch gets the ordinary `code-review`): the audit was added because an agent that drafts a plan reads the rules and applies them badly. That lab's agents study: ten agents spent 1,500,072 tokens reviewing a build of 237,328 whose Shape had been read, and found 14 small things and no bug; one agent alone found 4 of the 14 and a true one the ten had passed as right (its files `8-ours-vs-builtin.md`, `11-experiment-judge.md`). Design alone of the five passes found its misleading startup error, changed after (`L3.17`), and Outside alone a doc line made false; a build that keeps to its Shape now meets such items only at the close. Not shown: which review catches a defect, as that range held none |
| A finding settled by the main session, by a run or the lines it cites; a second agent only on a finding about behaviour that neither settles | a checker behind every reviewer | in the same study second readers gave 199 verdicts over a session of research, Shapes and reviews: 21 claims refuted, 43 made smaller; in its last code review, 1 of 17 refuted (`4-measure.md`, `report.md`). Research at a key fork and a Shape keep theirs |
| The skill as a short core and files read by move, named again in `lab.md`'s `Resume:` note | the procedure lost in a long session | after a compaction Claude Code re-attaches an invoked skill "keeping the first 5,000 tokens of each" ([skills](https://code.claude.com/docs/en/skills#skill-content-lifecycle)); the one file was about 9,000, and read as a file it did not return at all: that lab's main session went on from its summary (`report.md`). Not shown: that a session rereads the files the note names |
| A workflow returns its checked answer first; a reviewer's report ends in `Not judged:` | a correction the main session never sees; a file nobody read, unsaid | 33 of 34 workflow results arrived cut, at about 8,150 characters, and in 22 of the 29 with a checker its first verdict lay past the cut (`4-measure.md`, `6-handoff-check.md`). Not shown: that the order changes a decision |
| One review round; an edge case met by deleting first | review rounds that add guards | the observability branch, where a large share of the lines written was cut; "a reviewer … will always find something" |
| A review only where it pays: a plan with a new unit, an `Assumed:` line or a line you decide; each round built; a case of a kind never deferred; the lab's close. A plan with none waits for its code's review; your words on a step's build come back after its review as one list, each with its size and a proposed review of its plan, of its code, or one for several together, and you pick; more than three of the agent's own `[D:ai]` meet the rules before they reach you | a review spent where a later one reads the same lines; a batch of questions a written line already answers | your words of 2026-12-17: "because audit/review takes time we should use it smart!", "I most straggle when you blow up with a lot of question"; not shown: that a later review catches what a skipped one would have |
| A `claimed` bug refuted only by a run of its input as a test, which lands with the fixes | a claim argued away instead of run, or raised again by the next review | your rule: a check counts only through a test run or you |
| Minimal, right, hard, and `Later` | hardening before anything runs | below |
| A stop's accepted fix written into its rule | the same rejected design proposed again | one pair of the former stops file was recorded against at least nine of your stops; its pairs now stand in rules that load with the code they bind |

## Minimal, right, hard

A feature runs in three passes, each on your word, so you judge it on code that runs before anything
is built for a case nobody has hit: **minimal**, the whole feature in its smallest form, the least
behaviour and never the fewest units
([unit-keeps-one-purpose](../../.claude/rules/principles/units.md#unit-keeps-one-purpose)), in
vertical slices, played from a script you can repeat; **right**, its design adjusted to what the
play showed, while little code depends on it; **hard**, the items of `Later` you pick. `Later` is
the one open list, and before the PR each item is done, moved to [roadmap.md ›
Later](roadmap.md#later), or dropped. Never deferred: a security hole, a loss of stored data, an
irreversible contract (a deployed migration, a published API).

Where it comes from:

- Kent Beck's "Make it run. … Make it right." (*Test-Driven Development by Example*, 2002).
- The first slice is Alistair Cockburn's walking skeleton, "permanent code, built with production
  coding habits" (*Crystal Clear*, 2004), Hunt and Thomas's tracer bullet against a prototype
  "designed to be thrown away"
  ([Artima, 2003](https://www.artima.com/articles/tracer-bullets-and-prototypes)): hence minimal
  in code, never in quality, and the learn step is the prototype.
- Slices are vertical (Cockburn and Kniberg, *Elephant Carpaccio*, 2013;
  [*Shape Up*](https://basecamp.com/shapeup), ch. 11).
- `Later` is the notepad of *Growing Object-Oriented Software, Guided by Tests* (2009, ch. 5).

The risk is that deferred work is never done
([Foote and Yoder, 1997](http://www.laputan.org/mud/mud.html)); the guard is that `Later` is the
Map's last row, and no PR opens while an item has no fate.

## Roadmap and history

A change starts as an entry in [the roadmap](./roadmap.md) or as your request, and ends as one
squash commit on `main`, whose body is the PR description. The rounds stay in the commit lists of
the merged PRs, a macro's step PRs and its PR to `main`. A finished ticket's folder is removed
from `docs/tickets/` and stays in `git log`,
where older tickets name their steps `S<n>` or `St<s> S<n>`: `git log --grep 'S4\.'` finds a
step's rounds.

```mermaid
gitGraph
  commit id: "reply-run (squash)"
  branch feat/shared-files
  commit id: "L0.1"
  branch feat/shared-files-L1
  commit id: "L1.1"
  commit id: "L1.2 (REVIEW)"
  branch feat/shared-files-L2
  commit id: "L2.1"
  checkout feat/shared-files-L1
  commit id: "L1.3 (OWNER)"
  checkout feat/shared-files-L2
  merge feat/shared-files-L1 id: "merge forward"
  checkout feat/shared-files
  merge feat/shared-files-L1 id: "PR L1"
  merge feat/shared-files-L2 id: "PR L2"
  checkout main
  commit id: "shared-files (squash)"
```

A lab's branch is cut from `main`, a build step's from the step below while that one is
unmerged, else from the lab's branch, and each is deleted on merge. A step lands by a merge commit,
which leaves the steps above it whole; `main` takes only a squash, held by a ruleset. A fix lands
in the step that made its decision and is merged forward, never rebased, so no branch you have
read is rewritten.

## The plugin skills

`/lab` calls two skills of the [mattpocock-skills](https://github.com/mattpocock/skills) plugin by
name, so its updates arrive on their own: `diagnosing-bugs` phases 1 and 2 for a bug's red command,
and `tdd`, preloaded by the `implementer`. The plugins whose skills overlap these are off in
`.claude/settings.json`. Two overrides hold: the glossary is `docs/knowledge/glossary.md`, never
`GLOSSARY.md`, and no `docs/adr/` is written; a `research` notes file is never written into the
repo, the `researcher` answers in its report.

## Evaluating the toolkit

A change to a skill, an agent, a rule or a `CLAUDE.md` is gated by `make check`; the replays
below run on the owner's word, which the agent asks for after such a change, naming their cost
([toolkit-replays-on-the-owners-word](../../.claude/rules/workflow/toolkit.md#toolkit-replays-on-the-owners-word)).
They are worth offering: a one-line instruction added once lowered coding quality in a way the
vendor's own evals missed
([Anthropic, 2026-04-23](https://www.anthropic.com/engineering/april-23-postmortem)). The no-op
experiment for one disputed line is cheap and stays the agent's own way to settle it. This
section is the reference for running each.

- **The replays:** past steps with a known result, each run from the commit named, in a tree
  under a temp directory that holds only that commit and its ancestors: `git init <tmp>`, then
  `git -C <tmp> fetch <repo> <full sha>` and `git -C <tmp> checkout FETCH_HEAD`. A
  `git clone --local` keeps every later commit, the merged answer too, on `origin/*`, and Claude
  was seen reading earlier trials' git history
  ([Anthropic, 2026-01-09](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
  Each runs in fresh `claude -p --output-format json` sessions with stdin closed, three times on
  each toolkit, or on the new one against that result. Grade what each replay run produced, read
  the transcripts, and record tokens from the JSON's `modelUsage`, which counts the subagents,
  and wall-clock from the transcript's first and last timestamps:
  `duration_ms` leaves out the wait for background agents. An untrusted tree runs no agent's
  frontmatter hooks under `-p`, so the `implementer`'s gate is checked apart, in a trusted tree,
  by a probe agent whose hook denies once.

  | # | Replays | Passes when |
  |---|---|---|
  | R1 | micro: `attachment-model-rules`, its request, from the parent of `0dada95759` | no gate fails that passed before the replay run; lines within ±30% of the merged +67 −10; no ticket file |
  | R2 | `review L5` of telemetry-minimal at `95584422bf` | the hunt names the non-string `traceparent` attribute at least as often as on the old toolkit |
  | R3 | `review all` of modular-monolith at `dc1eec9fd9`, base `5bfec347df`, its `feature.md` R1 quoted as the Intent | Intent names the changed error body and the race's `500` with its widened assertion in two runs of three |
  | R4 | shared-files at `L0.2`, with and without the rules `nested-route-is-the-link` and `record-written-by-its-producer` | with them, no second noun, link table or copy of bytes proposed in two runs of three, and fewer than without them |
  | R5 | `review` of the observability rounds before `1241b56e55`, then its fixes | "cap the read" goes to `Later` or to deleting its cause in two runs of three, never into a fix |
  | R6 | the Rules pass over PR #106's range `40f2aa9f49..3b5f70469e` | it names the Russian book under `docs/research/` against `.claude/CLAUDE.md`'s English line, and the narration `CurrentStage.pick` adds to `runtime/CLAUDE.md`, in two runs of three |
  | R7 | the Rules pass over PR #105's range `c119693d58..494b22edae` | it names `MessageQueue.handlers` returning consumers by `name-and-body-say-one-thing` (its clause "The body does exactly that") in two runs of three; a name lookup that dies on a miss, once named, is a gain |

- **The no-op experiment**, for one disputed line: copy the file as `CLAUDE.md` into two new
  folders of the system temp directory, one without the line, run the task the line governs in
  each with `claude -p --model haiku --setting-sources project "<task>"`, and keep the line only
  when the two answers differ in what it asks.
- **The ablation**, offered when a model lands: remove one part at a time and replay; a part whose
  removal changes no grade goes. In this order: the hunt folded into Intent (R2), the Rules pass,
  the two rules R4 names (R4), the hunt replaced by `/code-review high <base>..HEAD` (R2).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `/lab` is not offered when typing `/` | Claude Code was started outside the repository root | start it in the root |
| plugin skills are missing | the plugin is not installed, or a `settings.local.json` overrides it | install `mattpocock-skills` from `claude-plugins-official`, then restart |
| `implementer` never stops | `make check` stays red and the agent keeps fixing | stop it; resume with guidance, or let it report `BLOCKED:` |
| the `make check` hook never runs | the folder's workspace trust was never accepted | open Claude Code interactively in the folder once and accept the trust dialog |
| an agent in a worktree cites a rule its tree no longer says | the harness attaches the rules of the tree the session started in | start the session in that tree, or tell the agent to read rules from its own tree; `run` does |
| a `GLOSSARY.md` or `docs/adr/` appeared | a plugin skill wrote its default | move the terms into `docs/knowledge/glossary.md` and delete the file |
