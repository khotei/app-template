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
| File | none: your request is the intent | `ai-docs/tickets/<date>_<slug>/lab.md`: Intent, Map, a Shape per step, Knowledge, `Later` |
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

| Part | What it prevents | Why |
|---|---|---|
| At `init`, researchers on the idea, the requirements, the risks and the constraints (Context); a `shaper`, across the layers and through a module (Fit); Rules and Design audit them and give minimal, medium and full (Options); you answer once, and the Map is drawn from the size you pick | a choice for the whole lab found after steps rest on it | a choice reversed late puts in doubt every step that rests on it; in MetaGPT's ablation a product manager's step before the architect's gave the largest single gain |
| Your Intent, and a Shape you settle, before code | an agent's design you rework after the fact | a change handed off whole, with no design agreed first, came back as days of rework, much of it thrown away |
| A Shape the agent drafts, each row naming its neighbour, the `path:line` of an existing unit of the same kind | where a unit lives and what it is named settled by rounds after the code | still a trial: not yet shown to spare those rounds |
| `Examples:` and `Assumed:` lines in place of questions, at most three before a step's code | a start spent on answers that matter later, or that the code holds | [Spec Kit](https://github.com/github/spec-kit/blob/main/templates/commands/specify.md) caps its questions at three and guesses the rest; [a trial of its full specs](https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html) wrote more specification than code; the examples follow [Liz Keogh's questions](https://lizkeogh.com/2011/09/22/conversational-patterns-in-bdd/) |
| Each choice the agent made for you an `Assumed:` line; a fresh reviewer tags it against the rules its rows' files load and those whose Subject names the choice, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; you see a plan as what (the goal, its examples), how (the units, their place and signatures) and why, which opens with your own kinds (a `first of its kind` or data-model row, a rule departed from, a kind never deferred) and what no line settles, two lines leave to you or the Intent pulls against, the settled ones as a count | a choice a written line settles put to you, or made against a line no one checked it with | often, where you overrode the agent's pick, a written line already gave your answer; for a data-model choice almost none did, so those come to you |
| Facts by a `researcher`, decisions by you | being asked what the code can answer | finding facts is the agent's job, never yours (`mattpocock-skills:grilling`) |
| A failing test first, a check seen red | a check that cannot fail | checks that could not fail turned up again and again, and such a check is green whatever the code does |
| A build step a branch and a PR into the lab's branch, stacked on the unmerged step below and merged by a merge commit; a fix made in the step that made its decision and merged forward, never rebased | a step read apart from the steps around it; a fix read once, where its decision is; a branch you have read rewritten | a stacked PR shows only its own step; a squash into the lab's branch shows the step again in the next PR and conflicts there |
| A commit as one unit of change you view at once, green; a step a module at most, built by one agent | a functionality spread over diffs, none of which shows it working; a step's hours spent on a round for each word | with a round for each word of yours, more than half of a large step's rounds were such words; DORA's small batches are kept by the commit |
| Your edits as their own `OWNER` round | your changes mixed into the agent's | a sizeable share of a lab's rounds are yours, too many to lose inside the agent's |
| Intent pass (the old Spec) | a diff that leaves out, overdoes or quietly changes what was asked | most of its findings are accepted; over a whole branch it caught what every step's review passed: a response changed unasked, its assertion widened to hide it |
| Hunt pass | a failure absorbed in silence; a guard an import gets past | it named a wrongly typed attribute that killed a whole batch, which an earlier form of the hunt missed; gaps in guards were caught by another agent's probes, not by it |
| Rules pass by at most three reviewers, the range's files split between them, each holding every rule its files load and the `CLAUDE.md` above them; each rule read by its tier; a finding fixed, or ended in the rule's text; on a draft Shape or a batch of the agent's `[D:ai]`, one reviewer, which also looks up by Subject the rules each `Assumed:` line touches | the repo's rules drifting; a declined finding raised again | split by rule folder, rules that load together reached different reviewers; read without tiers, the rules drew many false findings on accepted code; each reviewer added costs more |
| Design pass, on a plan before you read it, and on a build where [the skill's table](../../.claude/skills/lab/review.md) gives it | a wiring mistake that still compiles; a library construct built by hand; a unit unlike the neighbour its Shape names, or a second unit of one purpose | about half of its findings are taken; left to a request, it did not run while a lookup that dies on a miss stood in the code; its checks of neighbour and purpose are still a trial |
| Reviews sized by a build's risk, a plan's never, the whole set once at the lab's close: [when each runs](../../.claude/skills/lab/review.md) | code you correct by a rule that was already written: where it lives, how it is split and deduplicated, its layer | an agent drafting a plan applies the rules badly; once the plan was reviewed, all passes over its build cost several times the build and found no bug |
| A finding settled by the main session, by a run or the lines it cites; a second agent only on a finding about behaviour that neither settles | a checker behind every reviewer | second readers refuted few claims, though they narrowed more, and refuted almost none of a code review's; research at a key fork and a plan keep theirs |
| The skill as a short core and files read by move, named again in `lab.md`'s `Resume:` note | the procedure lost in a long session | after a compaction Claude Code re-attaches only the start of an invoked skill ([skills](https://code.claude.com/docs/en/skills#skill-content-lifecycle)), and one read as a file did not return at all |
| A workflow returns its checked answer first; a reviewer's report ends in `Not judged:` | a correction the main session never sees; a file nobody read, unsaid | a long workflow result arrives cut, and a checker's verdict written late in it fell past the cut |
| One review round; an edge case met by deleting first | review rounds that add guards | a reviewer will always find something, and where rounds kept adding guards a large share of the lines was later cut |
| A review only where it pays: a plan with a new unit, an `Assumed:` line or a line you decide; each round built; a case of a kind never deferred; the lab's close. A plan with none waits for its code's review; your words on a step's build come back after its review as one list, each with its size and a proposed review of its plan, of its code, or one for several together, and you pick; more than three of the agent's own `[D:ai]` meet the rules before they reach you | a review spent where a later one reads the same lines; a batch of questions a written line already answers | reviews take time, and many questions at once lose you; not shown: that a later review catches what a skipped one would have |
| A `claimed` bug refuted only by a run of its input as a test, which lands with the fixes | a claim argued away instead of run, or raised again by the next review | an argued refutation proves nothing: you trust a bug's refutation only when a test run, or you, gave it |
| Minimal, right, hard, and `Later` | hardening before anything runs | you judge the feature on code that runs before anything is built for a case nobody has hit ([below](#minimal-right-hard)) |
| A stop's accepted fix written into its rule | the same rejected design proposed again | kept in a list of its own, an accepted fix did not stop the design from returning; a rule loads with the code it binds |

## Minimal, right, hard

A feature runs in three passes, each on your word, so you judge it on code that runs before anything
is built for a case nobody has hit: **minimal**, the whole feature in its smallest form, the least
behaviour and never the fewest units
([unit-keeps-one-purpose](../../.claude/rules/principles/units.md#unit-keeps-one-purpose)), in
vertical slices, played from a script you can repeat; **right**, its design adjusted to what the
play showed, while little code depends on it; **hard**, the items of `Later` you pick. `Later` is
the one open list, and before the PR each item is done, moved to [roadmap.md ›
Later](../roadmap.md#later), or dropped. Never deferred: a security hole, a loss of stored data, an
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

A change starts as an entry in [the roadmap](../roadmap.md) or as your request, and ends as one
squash commit on `main`, whose body is the PR description. The rounds stay in the commit lists of
the merged PRs, a macro's step PRs and its PR to `main`. A finished ticket's folder is removed
from `ai-docs/tickets/` and stays in `git log`,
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
`.claude/settings.json`. Two overrides hold: the glossary is `ai-docs/knowledge/glossary.md`, never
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
  | R6 | the Rules pass over PR #106's range `40f2aa9f49..3b5f70469e` | it names the Russian book among the range's research files against `.claude/CLAUDE.md`'s English line, and the narration `CurrentStage.pick` adds to `runtime/CLAUDE.md`, in two runs of three |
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
| a `GLOSSARY.md` or `docs/adr/` appeared | a plugin skill wrote its default | move the terms into `ai-docs/knowledge/glossary.md` and delete the file |
