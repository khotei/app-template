# Lab team harness

Flow: lab · Worktree: `.claude/worktrees/lab-team-harness` (branch `chore/lab-team-harness`, cut
from `main`; `main` was merged in twice: L0.3 after PR #124, spend-limits, and L0.6 after PR #126,
rules-cleanup, which rewrote the skill, the agents and the rules this lab reads)

## Intent

Proposed by the agent from the owner's words of 2026-12-16; the owner rewrites it.

The lab keeps its moves (`init`, `step`, `run`, `review`, `close`, one `lab.md`) and becomes the
harness of a development team. `init` runs three stages one after another, each by parallel
agents: business (idea, requirements, risks, constraints), then architects and leads who start
from that result (how the feature fits the code, `repos/`, AWS and the runtime, across layers and
through one module), then an audit of both against the system (what is possible, how the pieces
compose, trade-offs, what a minimal, a medium and a full implementation look like). Then each
step is planned, audited, built, audited again and opened as its own branch and PR into the lab
branch, which lands on `main` as one squash. The owner answers once, before the work starts; the
agent then decides, audits its decisions and reports them in each PR. The main session runs on
`fable` and only orchestrates: every other run is a workflow agent whose model and effort the
orchestrator picks for its task.

The owner's words, verbatim:

> This should in a result this should be like harness of development team which working on lab.
> research feature,context,... businness owners and analytics -> create high level feature with
> requirements with context restrictions. […] research architects&team leads looking for
> implementation, edge cases, high level arhictecture, modules […] audit previous 2 steps with
> knowledget gained from them. Both of the teams starting discussion from results of previous
> steps. […] Minimal implementation, Full implementation, trade-offs, restsk... Then plan,
> audit...

> It should work as now (lab) but more like harnesses with parallel agents with audit like we
> discuss. and with this multi plan+branches...

> And agent orchestrator should analyes context and ticket (step/agent) and pick model and effort
> for it, which will fit best to get best results.

> Like I think current main window will be fabel med/high and it will orchestrate all others runs
> on ultracode mode

> d will autid overall plan, then plan nearest stage then audit it, then implement, and then audit
> again yes? Then create prs, then smae with next step...

> Audit should go and look how new feature fit current design/codebase/libs/runtime... Business
> pick idea,requirements,resks,... Then Architects&Lead look how it could fit to our system look
> in horizontal&vertical slices of the system, look in repos, aws... Then Audit it... To know how
> to fit,compose,pices together, waht passible,what not, trade-offs, minimal,medium,full
> implementatino looks like. And then other lab flow...

> Вот ты как и агент, который смотрит на этот план […] как roadmap для самого себя, для
> эффективной работы. […] что работает, что не работает, там может какую-то статистику изучить
> и сделать выводы о том, какая эффективная работа могла бы быть

> Docs это чисто для человека. Документация, которую читает как бы человек, чтобы лучше
> вникнуть. А все, что для агента, должно быть в соответствующих файлах агента. То есть или в
> рулсах, или в Cloud MD файлах. Вот. Со всем остальным я согласен.

The first request of the day (one step = one branch = one PR, autonomous decisions under audit,
goals 1–8) is kept whole in [research/request.md](research/request.md).

No-gos (proposed): no return of `feature.md`, `architecture.md`, `plan.md` or `verification.md`
as files of their own; no rebase or force-push of a branch the owner has seen; no native GitHub
stack (`gh stack`), which needs both; no agents debating each other as a check of correctness; no
change to "`main` changes only through a squash-merged PR".

Scope, the owner's words of 2026-12-17: "Current ticket I assume should deal only with lab and
lab agents." So a step changes `.claude/skills/lab/` and `.claude/agents/`; a rule, a
`CLAUDE.md`, `.claude/settings.json` and the repository's settings are outside, and a step that
needs one names it to the owner first.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Dropped before its start, on the owner's word of 2026-12-16: decisions are checked against the written rules by a Decision pass (L4), so no calibration runs | minimal | learn | dropped |
| L2 | The stack on GitHub itself: a step PR landed by merge commit, a retarget on auto-delete, a fix merged forward, `main` held to squash by a ruleset · visible: a sandbox repository's PR links | minimal | learn | done |
| L3 | The owner settles a step's form on code before its bodies: a skeleton round (files in place, signatures, bodies `Effect.die('todo')`, tests red); an `OWNER` round that changes the form updates the Shape; no build step without a Shape; a step past 12 rounds stops and returns to its Shape; `implement` reviews as `run` does before the owner reads · visible: the next lab's rounds a step, and its `(OWNER)` rounds that move code or reshape an API | minimal | build | done |
| L4 | The agent decides by class of decision; a Decision pass checks each choice, by subject, against the rules, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; the report opens with what no line decides · visible: a step's report, and the owner's overrides counted | minimal | build | done |
| L5 | A step is a branch and a PR with its review report; a fix lands where the decision was made and merges forward · visible: two stacked step PRs of the next product feature | minimal | build | in progress |
| L6 | `init` runs business, architecture and audit stages and writes Context, Fit, Options, Intent, No-gos and Map · visible: `/lab init` on the next product feature | minimal | build | done |
| L7 | The main session orchestrates on `fable`, each run a workflow agent with a model picked for its task; opened only if L3–L6 leave a gap a stronger model would close · visible: a step report's table of agents, models and tokens | minimal | build | dropped (the owner, 2026-12-18) |
| L8 | Later: the items of the open list the owner picks | hard | build | todo |

The order follows what the record of past labs shows (Notes, *What the record says about the
agent*), on the owner's word of 2026-12-16: first what removes the agent's measured errors (a
form settled before code, the rule seen at the choice), then what makes thrown-away code cheap to
the owner (branches and PRs), then what no number yet supports (the stages, the stronger model).
L3–L7 are rough on purpose: only the step at hand gets a Shape.

## L1 — How often a blind auditor decides as the owner did

Dropped; its section holds the Notes of the lab's start until the first step opens. The plan of
the calibration that was weighed and not run is in the round L0.2.

### Notes

Sources for every line below: the researchers' answers in [research/](research/), each checked by
me where a line says "re-run"; an answer a second researcher tried to disprove says so.

**The corpus (goal 8)**

- [A:ai] 204 cases of "agent proposed → owner decided" were extracted from every lab's `lab.md`
  history: 96 in alchemy-move ([research/corpusA.json](research/corpusA.json)), 108 in the other
  twelve labs ([research/corpusB.json](research/corpusB.json)). Of the 179 with an outcome: 112
  accepted (63%), 29 amended, 8 another listed option, 18 an option nobody listed, 12 rejected.
- [A:ai] Agreement differs by kind of decision (accepted of those with an outcome, both files):
  library idiom 12 of 14, error handling 15 of 19, naming 7 of 9, placement 22 of 31, scope cut 10
  of 14, test strategy 12 of 19, API contract 7 of 13, data model 12 of 26, process 3 of 7,
  tooling and infrastructure 9 of 23. The kinds and classes are the researchers' reading.
- [A:ai] The table overstates agreement. A second researcher checked 24 cases: 2 outcome classes
  were wrong (both "accepted" that were not), and 5 of 7 "accepted" alchemy-move Shape points only
  restated what the owner had already decided in `brief.md`
  ([research/corpusA.disprove.md](research/corpusA.disprove.md),
  [research/corpusB.disprove.md](research/corpusB.disprove.md)). 11–22 pairs are missing, mostly
  choices made in chat ("variant A").
- [A:ai] "Accepted" is not "right": at least 21 accepted decisions were reversed later, mostly by
  the owner (7 in alchemy-move, 14 elsewhere). One decision, a module's public surface, went
  through 10 rounds in about 30 hours ([research/ownerRounds.md](research/ownerRounds.md) § 3).
- [A:ai] Most of the owner's direction is not in the corpus at all: about 45 owner decisions had no
  agent proposal before them, from alchemy-move's L5 on the Shapes were written from the owner's
  words, and where the owner left the recommendation it was mostly by changing the frame, toward a
  simpler or more native setup, not by picking another listed option.
- [A:ai] Nearly every case leaks its answer at the commit before it: the brief, `Knowledge`, a
  rule or the code already say it (11 of 12 sampled in the smaller labs). Of 24 sampled, one case
  gave the auditor both options and no answer.
- [A:ai] Published evidence does not show a model standing in for one person's judgement: the best
  person-specific simulation reached 72.8% on survey items against 59.3% for the most common
  answer and 79.5% for the person's own answers two weeks later; no study measures producing the
  option the person would invent ([research/selfaudit.md](research/selfaudit.md) § 4). What has a
  measured effect: the judge answers alone in a separate call before it sees the proposal (wrong
  judgements 14 of 20 → 3 of 20, a small sample), no "yours" or "recommended" label, a back-test
  with nothing written after the decision, and a report that shows the case for each option.
  Readers of a list of made decisions accept them: "users accept 93% of them anyway" (Anthropic,
  auto mode).
- [A:ai] Hashimoto's practice supports unattended execution and an adversarial second agent, and
  not design decisions without the owner: he accepts each task himself before that agent runs, and
  says "it's almost 100% hit rate that I find a problem" on critical code and "prevention is
  better than recovery" ([research/hashimoto.md](research/hashimoto.md), the video's transcript
  included).

**What the owner changes after the agent (the size of goal 5)**

- [A:ai] `(OWNER)` rounds are 42% of spend-limits' rounds (59 of 141) and 25% of alchemy-move's
  (121 of 485). Of spend-limits' 25 code-changing ones, 11 move code and 7 change a service's API
  shape; 2 add behaviour.
- [A:ai] Of the lines the agent's rounds added in spend-limits, about 35% are gone by the step's
  close, an upper bound that counts moves. Review fixes L1.41–L1.43 polished code an owner's
  decision then deleted whole.
- [A:ai] Ten later commits rewrote code a closed step had written; nine followed an owner's
  decision, one the agent's. These are the cases "fix where it was made" would handle.
- [A:ai] The owner answers fast: the median gap from an agent round to the next `(OWNER)` round is
  6.2 minutes in spend-limits and 9.9 in alchemy-move; three overnight gaps hold 32.7 of the
  branch's 73.7 hours. So "not waiting" saves nights and absences, not the minutes between rounds.
- [A:ai] The costly reversals were lab-level and found late: alchemy-move reversed 12 of its 19
  Knowledge lines on day 3, with 38 rounds of L2 resting on them; spend-limits settled its module
  boundaries inside a metering step (34 rounds, then the ddd-structure lab), and found identity
  rotation on 2026-12-16 though roadmap entry 34 already named it
  ([research/harness-present.md](research/harness-present.md) § 3). That a start-of-lab stage
  would have found them is the researcher's judgement.

**What the record says about the agent, and what the lab does with it**

The owner asked the agent to read this lab as a roadmap for its own work. The agent cannot
inspect how it works; every line here is read from the git record above, none from introspection.

- [N:ai] **It errs in form, not in logic.** The owner's code rounds move code and reshape an API;
  2 of 25 add behaviour. The decision comes after the owner reads built code, though a Shape
  existed. So the Shape shows the form as code, the file tree and the signatures, and the owner
  settles that before any body is written (L3).
- [N:ai] **It does not hold the deciding line at the choice.** 29 of 68 overrides had a written
  answer; 9 of those lines sat in `.claude/rules`, 14 in `docs/knowledge` alone, 6 in the skill,
  a `CLAUDE.md` or the brief. So a choice is checked by subject, not by path (L4). Not shown:
  that the agent applies a line once it is handed one.
- [N:ai] **Rules cannot decide a data model.** Of 15 such overrides one had a rule then, 10 got
  one only from the owner's decision. So a data-model row is the owner's, like a `first of its
  kind` row (L3, and the classes of L4).
- [N:ai] **A step grows and the agent does not stop.** spend-limits L1 ran 91 rounds,
  alchemy-move L8 249, the others 2 to 76. So a step has a round cap, and passing it means the
  Shape is wrong, not that one more round is needed (L3).
- [N:ai] **It adds machinery.** In this lab alone: parallel stages and a blind auditor, both
  withdrawn by the owner; up to ten reviewer runs a step. Rail 2 already weighs this; the lab
  adds review by group (L5) and puts its own heaviest parts last (L6, L7).
- [N:ai] **A second copy of it errs where it does.** Agreement between runs of one model fails
  on shared errors ([research/selfaudit.md](research/selfaudit.md)). So a check is a command
  where one exists, and a reviewer only where a written line is there to compare with.
- [N:ai] **Its context does not last a lab.** This session was compacted once and went on from
  `lab.md`. So what a later move needs is written there, as today.
- [D] (the owner, 2026-12-16: "Со всем остальным я согласен") The Map is recut in this order,
  and the six lines above stand as the lab's reading of the agent.
- [D] (the owner, 2026-12-16, words in the Intent) **`docs/` is for a human reader; what binds
  an agent lives in a rule or a `CLAUDE.md`.** So the Decision pass does not search
  `docs/knowledge`; a line there that decided an override (the 14 above, for example the e2e
  setup in `tooling.md`) binds an agent only once it is a rule.
- [N:ai] Moving those lines belongs to the lab `rules-cleanup` (branch `docs/rules-cleanup`),
  which owns the written corpus and whose No-gos leave the lab's moves to this one. Until it
  lands, L4 misses what those 14 lines would have caught. The list of them:
  [research/decisions-coverage.md](research/decisions-coverage.md) § 1.
- [D] (the owner, 2026-12-16: "ok") **The round cap.** After 12 rounds, an `OWNER` round
  counted like any other, a step stops and goes back to its Shape with the owner. The number is
  the agent's assumption; the record gives only the range.

**After the merge of rules-cleanup (L0.6): what the new toolkit changes here**

Read at L0.6: `.claude/skills/lab/SKILL.md`, `.claude/agents/*.md`,
`.claude/rules/workflow/*.md`, `.claude/rules/rules-for-rules/*.md`, `.claude/CLAUDE.md`. The
merge had no conflict and `make check` exits 0. Lines above this block that name a deleted file
are the record of what was weighed, not the present state.

- [A:ai] `docs/knowledge/decisions.md` and `.claude/skills/lab/stops.md` are deleted. What binds
  an agent is a rule with a Tier (`strict` or `form`, `tier-sets-how-a-rule-is-read`) or a line
  of a `CLAUDE.md` (`line-sits-in-its-layer`). So the Decision pass (L4) reads two sources
  beside the lab's own Intent and Knowledge, and the note on precedents above has nothing left
  to apply to.
- [A:ai] A difference between code and a rule already has its ends:
  `difference-ends-in-rule-or-code`, and Review step 4 now says "None is set aside". So "an
  override becomes a rule line" is the skill's `close` already, and L4 adds only the record of
  each choice and its check before the owner reads.
- [N:ai] The owner's class "a reversal of `decisions.md`" reads now as: a departure from a
  `strict` clause, which the Shape's `Decisions:` line already names to the owner.
- [A:ai] The skill no longer bars a reviewer from a workflow (the old "never inside a Workflow,
  ultracode or not" is gone), and the Rules pass is "up to three reviewers", split by the
  range's files. Two of the three ways to cut the review's cost are thus in the skill; the one
  left is that `implement` still shows the owner the diff after the Rules pass alone.
- [A:ai] **A correction to L3.** The `shaper` already writes "its signatures in code" and a row
  a unit with its neighbour's `path:line` (`.claude/agents/shaper.md`), and did before this
  merge (`git show fa2bdeddc9~1:.claude/agents/shaper.md`). So the owner's rounds that move code
  or reshape an API came with a Shape that showed the form. Why they came is not known; a
  `researcher` is reading each such round of spend-limits against the Shape of its time
  ([R] below). L3's first half waits for that answer; its round cap and the whole review before
  the owner reads do not.
- [R] For each `(OWNER)` round of spend-limits that moves code or reshapes an API: did the
  step's Shape state what the owner changed, and did the code follow it?
- [A:ai] The answer ([research/shape-vs-owner-rounds.md](research/shape-vs-owner-rounds.md)): of
  the 18 such rounds in spend-limits, in 9 the Shape stated the thing, 8 of them as code, the
  code followed it and the owner changed it on seeing the code, three times against a Shape the
  owner wrote or chose; in 8 the Shape was silent, on code that earlier `OWNER` rounds had
  changed without the Shape being updated or that `main` held; none departed from the Shape. A
  sample of 10 from alchemy-move: 9 came in steps with no Shape at all (L7, L8). Not shown:
  whether a fuller Shape would have stopped any of them.
- [D] (the owner, 2026-12-17: "do it both, and snap them in parallel", to the two questions
  put: these five points as L3's goal, its Shape drafted now; and L2, L5 and L7 kept in this
  ticket, each asking for its change outside the scope when it opens) L3 and L2 open together.
- [D:ai] (settled by the line above) **What L3 becomes.** A Shape that shows more is no answer: it showed the form and the
  form still changed once the code stood. Proposed, in the skill and the agents alone:
  (1) **a skeleton round before the bodies**: the step's files in place, each signature, each
  body `Effect.die('todo')`, each Example's test red, as rail 4 already asks; the owner reads
  that small diff as code and moves or renames there, and the bodies follow in the next round;
  (2) **an `OWNER` round that changes the form updates the Shape** in the same commit, so the
  next unit is drawn from what stands; (3) **no build step without a Shape section**, however
  many rounds in; (4) the round cap of 12; (5) `implement` reviews as `run` does before the
  owner reads. Cost of (1): one more stop a step, and a skeleton the owner must open.
- [A:ai] Outside the scope the owner set, by step: L2 and L5 need the repository's merge
  settings, a ruleset, the `ask` list of `.claude/settings.json` and an Applicability on
  `squash-merge-with-the-description`, which asks a squash of every PR's merge; L7 needs
  `agent-model-fits-the-task`, which keeps the main session on `opus` and `fable` to one spawn a
  step. L3, L4 and L6 stay inside the skill and the agents.

**The stages of `init`**

- [A:ai] Today's lab covers the architecture stage and the plan one step at a time (`learn` steps,
  `research` with a second researcher, the Shape and its Rules and Design passes). No agent
  researches the business side: the Intent is the owner's 3–6 lines. Nothing audits Intent and Map
  together before code; `review all` does after it (`.claude/skills/lab/SKILL.md:228-229`).
- [A:ai] The old five-phase cycle is not the model to return to: requirements were reworded after
  the architecture (14 of 38 in chat-core by more than 20%), plans grew 2–3× during the build, and
  the `architecture.md` Direction and Assumptions sections were read by nothing found
  ([research/harness-past.md](research/harness-past.md)). Its two parts with catches of their own
  were the verifier and the per-step Spec pass, now Intent.
- [A:ai] The repository ran one cross-audit, the design audit of 2026-11-17: 64 new findings and
  19 disputes settled, 9 of them by a run, for about 4.2M tokens; 8 planners started before it
  ended burned 1.1M and were stopped.
- [A:ai] Three numbers the docs cite were not reproduced: "ticket prose outweighed the code
  2.6 : 1" (recounts give 0.6–2.0), "about half thrown away" (the owner's words only), "~4,700
  lines" of the observability branch (2,969 inserted). The case itself holds: that branch's
  +1,046 lines of code were discarded and rebuilt as +207.
- [A:ai] Published harnesses: explicit requirement and design steps before code are measured
  (MetaGPT: human revisions 10 → 2.5 with all roles), as is a verification against the task's
  objective (+15.6% success in MAST) and a few targeted questions to the decider (+9.8 points).
  Agents debating does not beat one agent, and a reviewer asked for findings gave a clean result 5
  times in 111. Nobody has measured separate business and technical research, a cross-audit, or
  minimal-against-full options ([research/harness-published.md](research/harness-published.md)).

**Branches and PRs (goals 2, 5, 6, 7)**

- [A:ai] The repository allows only squash merges, deletes a branch on merge and has no ruleset;
  re-run 2026-12-16: `gh api repos/khotei/app-template`, `…/rulesets` → `[]`.
- [A:ai] `gh pr list`, `gh pr view` and `gh api graphql` all work here; the request's "REST only"
  does not hold.
- [A:ai] PRs into a branch other than `main` are already practice: 28 of them, 9 into
  `feat/alchemy-move` (`gh pr list --state all --json baseRefName`). CI runs on a pull request to
  any base (`.github/workflows/ci.yml:4-7`).
- [A:ai] While steps are unmerged, a fix on step 1 merged forward into steps 2 and 3 needs no
  force-push, and each PR's diff shows only its own step, when a dependent step's PR has the
  previous step's branch as its base. With the lab branch as base it shows the earlier step too.
  Run twice in temp repositories ([research/github.md](research/github.md),
  [research/github.disprove.md](research/github.disprove.md)).
- [A:ai] A squash of a step into the lab branch breaks the steps above it: the next PR shows the
  squashed step again, a merge of the lab branch conflicts wherever the later step touched the
  earlier one's lines, and code the later step deleted comes back with no conflict. A three-merge
  recipe (`<squash>^1`, `-s ours <squash>`, the lab branch) repairs it under two preconditions and
  silently reverts work when one fails. With a true merge commit none of it happens.
- [A:ai] When a merged PR's branch is deleted GitHub moves the PRs based on it to that PR's base
  (GitHub docs, quoted in research/github.md). A ruleset can hold `main` to squash while the
  repository allows merge commits; one community thread reports the rule not honoured. Neither was
  run on GitHub.
- [A:ai] Two parallel steps that append to one list of `lab.md` conflict under either merge
  method; edits to separate sections merge.
- [A:ai] Every stacking tool but git-town, getcord/spr and ghstack rebases and force-pushes;
  GitHub's native stacks need linear history ([research/tools.md](research/tools.md)).
- [A:ai] About 70 lines in 16 files assume one branch, one commit per step and the owner's word
  per move ([research/breaks.md](research/breaks.md)). `gh pr create*` and `gh pr merge*` are on
  the `ask` list of `.claude/settings.json`, so each step PR prompts the owner; the `implementer`
  may not push or call `gh` (`.claude/agents/implementer.md:48-49`).

**The proposed flow**

```mermaid
gitGraph
  commit id: "main"
  branch feat/slug
  commit id: "L0.1 lab.md: Intent, options, Map"
  branch feat/slug-L1
  commit id: "L1.1 step"
  commit id: "L1.2 (REVIEW)"
  branch feat/slug-L2
  commit id: "L2.1 step"
  checkout feat/slug-L1
  commit id: "L1.3 decision changed"
  checkout feat/slug-L2
  merge feat/slug-L1 id: "merge forward"
  commit id: "L2.2 (REVIEW)"
  checkout feat/slug
  merge feat/slug-L1 id: "PR L1 (merge commit)"
  merge feat/slug-L2 id: "PR L2 (merge commit)"
  checkout main
  commit id: "slug (one squash)"
```

**Open choices**

- [D] (the owner, 2026-12-16: "ok" to B, after the options were shown again) **How a step PR lands in the lab branch.** (A) Squash, as the repository allows today,
  with the three-merge recipe after every landing; its failure is silent. (B) Allow merge commits
  in the repository and hold `main` to squash by a ruleset: one setting and one ruleset, both
  reversible; `main` also needs the ruleset to refuse a direct push of a merge commit. Recommended:
  B, checked in L2 on a sandbox repository before this one changes.
  - [N:ai] The owner, 2026-12-16: "I don't want to merge changes which I don't review. Like if I
    review l1 ok -> merge but l2 I don't like, or want delete... I take l1 and work again (on
    base), and then next..." So steps land bottom-up, one at a time, on the owner's word, and an
    open step above may be dropped and recut from the base. A squash of the landed step breaks the
    open one above it (above), which leaves two ways: (B) merge commits, by the GitHub button; (C)
    the lab branch fast-forwarded to the step's tip, `git push origin <step>:<lab>`, which needs
    no setting; that GitHub then marks the step's PR merged is assumed, for L2 to check. Landing a
    whole chain top-down by squash was run locally and gives the right tree, but lands unreviewed
    steps with the reviewed one, so it is out. Settled: B, as the owner reads a PR on GitHub and
    merges there; the ruleset also refuses a squash into a lab's branches. The repository's
    settings change only after L2 shows on a sandbox that the ruleset is honoured.
- [D:ai] **A dependent step's PR base.** The owner's words: "its PR targets the lab branch".
  (A) The lab branch: the PR shows every unmerged step below it. (B) The previous step's branch;
  GitHub moves it to the lab branch when that step merges. Recommended: B; an independent step
  targets the lab branch.
- [D:ai] **A wrong decision in a step already merged into the lab branch.** (A) A fix branch cut
  from the lab branch, its own small PR, then the lab branch merged forward into the open steps.
  (B) Revert the step's merge: every open step loses what it builds on, and the corrected step is
  reviewed again whole. Restoring the step's branch does not work (it shows the whole step again
  and conflicts). Recommended: A.
- [D] (the owner, 2026-12-16: "ok", the recommended option) **What the agent decides alone.** The evidence gives no ground to replace the owner's
  judgement in general: 63% accepted at best, 21 of those reversed later, the owner's own frame
  changes outside any option list. (A) Everything, reported after. (B) By class: the agent decides
  where a check, a rule or a neighbour settles it and the stack can still change it; the owner
  decides a `first of its kind` row, a reversal of `decisions.md`, a deployed contract, a security
  hole, a loss of data, and the kinds L1 shows below a threshold the owner names; those questions
  are asked in one batch before a step's code, and the step does not wait mid-way. (C) As today.
  Recommended: B, its threshold set after L1.
- [N:ai] **The auditor.** A blind auditor and its calibration were proposed and withdrawn: the
  owner, 2026-12-16: "review this is our reviwers … he take shape and look how this shape fit our
  rules. no?" The Rules and Design passes on a draft Shape already audit a choice a rule decides.
- [A:ai] Could the written rules have decided the owner's overrides? All 68 cases where the
  owner did not take the agent's pick, checked at the commit before each
  ([research/decisions-coverage.md](research/decisions-coverage.md)): in 29 a written line already
  gave the owner's answer and the agent missed it (13 of them one owner move, the alchemy-move e2e
  redraw); 26 are decided by a rule, a stop pair or a decision written since; 8 could become a
  general rule line; 5 are one-off product or scope calls. In 5 cases the agent followed a rule
  and the owner overrode it.
- [A:ai] 20 of those 29 deciding lines sit where the Rules pass never looks: `docs/knowledge/*.md`,
  the lab skill, `CLAUDE.md`, the lab's brief. `make review-rules` walks `.claude/rules` only
  (`.misc/lint/rule-filters.mjs:35-46`) and picks by path: 40 of 51 rule files for any `.ts`.
- [A:ai] Nobody found reads every option an agent weighed
  ([research/decisions-practice.md](research/decisions-practice.md),
  [research/decisions-products.md](research/decisions-products.md)). Teams send a person to the
  risky or listed paths (Anthropic: a classifier picks the tier, "some paths always need a
  person"), judge the rest against a standard a person wrote once and a fresh reviewer, log the
  decision (OpenAI ExecPlans: Decision, Rationale, Date/Author), and turn each override into a
  rule, a lint or a test while keeping that set small (OpenAI's `AGENTS.md` is about 100 lines;
  ours: 2,937 lines of rules, 3,225 of `decisions.md`). No source gives a measured override rate.
- [D] (the owner, 2026-12-16: "ok") **A Decision pass in place of the auditor and the calibration.** The agent writes each
  choice as a record (question, options, pick, the units each option touches, a decision it
  reverses). One fresh `reviewer` checks it against the whole written corpus, chosen by subject
  and not by path: the rules, `docs/knowledge/`, `stops.md`, the skill's rails, the lab's Intent
  and Knowledge. It tags each: a line decides it (quoted `path:line`); two lines pull apart; no
  line decides it; the pick follows a rule and the Intent pulls against it. The owner reads the
  last three tags and the never-deferred kinds, first in the PR report; the first tag is a count.
  An override becomes a stop pair or a rule line in the same PR. On the corpus that leaves about
  18 of 68 to the owner. Cost: one reviewer a step, and a rule set that grows unless a line it
  adds names the line it replaces (`lesson-changes-a-rule`).
- [N:ai] The owner, 2026-12-16, after the "ok" above: "I'm audit decisions, cut it, because a lot
  of stuff is not like rule, but my view in current state and point in applicaiton. not something
  is requried for everyone, and sometime it even do worse, when I ask you why do this and don't
  that you show me decisions for antoher liek context or situation. And memory too..." This
  amends the Decision pass in two places, proposed: (1) only a rule, a line required of every
  change, can decide a choice; a recorded decision, a stop pair or a memory is a precedent, shown
  with the situation it was taken in, and never decides alone; (2) an override is written into
  this lab's Knowledge, and becomes a rule only on the owner's word at the lab's close, as `close`
  already asks. The count "about 18 of 68 left to the owner" was made with decisions and stop
  pairs deciding, so it understates what stays the owner's; it is not recounted.
- [D] (the owner, 2026-12-16: "ok", the recommended option) **Where the stages of `init` write.** (A) Sections of `lab.md` written as `L0` rounds:
  Context (business), Fit (architecture), Options (the audit: minimal, medium, full, trade-offs,
  risks), then Intent, No-gos and Map; this reverses the Cost line of *One flow, sized at intake*
  ("no EARS requirements, no `architecture.md`"), whose evidence is partly unreproduced above.
  (B) Only strengthen what exists: carry the roadmap entry into the Intent and add one audit of
  Intent and Map before code. (C) The old files: rejected on record. Recommended: A, each section
  held to a page, sized by the micro-or-macro rule so a small change skips the stages.
- [D:ai] **The audit's method.** It checks each claim of the two stages against a source (a
  `path:line`, a library's source in `repos/`, a run), then every finding is decided with a reason,
  as Review step 4 does; it holds no quota of findings and no debate. Planning starts only after
  it ends.
- [D:ai] **Whether the Map gets a second audit.** The audit stage already produces the Map; a
  separate audit of the same Map right after repeats it. Recommended: one audit at `init`, and the
  Map audited again only when a step's close reverses a lab-level line of Knowledge.
- [D] (the owner, 2026-12-16: "ok", the recommended option) **Where the owner answers once.** Recommended: after the audit stage: pick the size
  (minimal, medium or full), strike `Assumed:` lines, answer the batch of questions, say whether to
  be asked along the way. After that the owner reviews step PRs when they choose; a dependent
  step starts from the unreviewed step below it.
- [D:ai] **Commits inside a step PR.** The owner's "commits split for reading (today's rounds)"
  reads as the rounds of rail 5 kept: one commit for the step, then `OWNER`, `REVIEW` and close.
  The decision of 2026-12-14 (*Rounds by commit*) stands; its line "a commit the owner has seen is
  never amended" also stands, as a fix lands as a new commit and a merge.
- [D:ai] **`lab.md` under parallel steps.** Each step branch writes only its own section; the
  Map's status, Knowledge and Later are written on the lab branch by the main session.
- [D:ai] **The main session on `fable`, every run a workflow.** It rewrites three lines: the main
  session "orchestrates … on `opus`" and "`fable` spends the subscription's limits fastest"
  (`.claude/rules/workflow/toolkit.md`, `agent-model-fits-the-task`); reviewers "never inside a
  Workflow, ultracode or not" (`SKILL.md`, Review step 3); an agent only "where author and checker
  must differ or the work would fill your context". A workflow starts only with ultracode on or on
  the owner's word, which a skill cannot set. Cost seen today: 14 agents, 2.1M tokens, 66 minutes
  for this research.
- [D:ai] **The model table.** Add rows for the business researcher, the architecture researcher,
  and the audit; keep the three questions. Whether the cap of one `fable` agent
  per step stays is the owner's.
- [D:ai] **Step PRs and the `ask` list.** (A) Keep the prompt on `gh pr create`: one click per
  step. (B) Allow it; `gh pr merge` stays asked. Recommended: B, as a draft PR is the owner's
  reading surface and opens nothing on `main`.

- [D] (the owner, 2026-12-16) **Every finished task is reviewed before the owner reads it; no
  review waits for a group.** The agent proposed that steps which stack or share a file get
  Intent, Hunt and Design once, on the group's whole diff. The owner: "Нет […] я же ревьюлю, по
  сути, каждый микрокоммит […] нужно, чтобы аудит все равно проходил после каждой фиксированной,
  завершенной задачи. […] мне возвращается код, я начинаю его ревьювить, а он оказывается не
  готов […] дождаться прям последнего коммита сложно […] я правлю код, потом запускаю аудит, и
  оказывается, что просто можно было запустить аудит, и он уже там некоторые вещи исправил".
  The proposal is withdrawn (its text: round L0.2).
- [A:ai] The skill hands the owner unreviewed code today: `implement` runs only the Rules pass
  and then "show the diff and wait for the word"; Intent, Hunt and Design come with a later
  `review` or `close` (`.claude/skills/lab/SKILL.md`, Moves › `implement`). `run` and a micro
  change review before they present.
- [D:ai] **How the cost falls without a wait.** (1) `implement` reviews as `run` does, so every
  path shows the owner reviewed code. (2) The passes are sized by the diff: moves, docs and
  config get Intent and Rules, as today; the Rules pass starts one reviewer per rules folder
  that `make review-rules` returns lines from, not always three. (3) A round on files a review
  already covered (an `OWNER` round, a later small refactor) is reviewed as its own diff, the
  earlier findings named as settled, never as the step again. What each saves is not measured.

### Output

<Proposed at the step's close.>

## L2 — The stack on GitHub itself

### Output

On GitHub itself, run on the private sandbox `khotei/lab-stack-sandbox` (PRs 1–4,
[research/github-sandbox.md](research/github-sandbox.md)): a step PR stacked on another shows
only its own step; a fix on the lower step merges forward by a plain push; a step merged by
`gh pr merge --merge` has its branch deleted and the PR above it moved to the lab branch, its
diff unchanged; a fix branch for a merged step lands the same way; the lab branch squashes into
`main` as one commit, and code a later step deleted does not come back. A fix that touches lines
next to a later step's edits conflicts on the merge forward and is resolved by hand there.

Not run, on the owner's word of 2026-12-17 ("3 no", the sandbox stays private): the two rulesets.
GitHub offers a merge commit first and lets no repository set another default
(a `researcher`'s reading of its documentation); only a ruleset narrows a branch's methods, and
a private repository of this account may hold none. So with both methods allowed nothing refuses
the wrong one, and the method is named in each command: `--merge` for a step, `--squash` for
`main`.


## L3 — The owner settles a step's form on code before its bodies

### Output

A build step that adds a unit lands its form first as a skeleton round (new files and
signatures, each body a stub, each Example's test an expected failure), reviewed by the Rules
and Design passes, which the owner reads as code before the bodies; a step with no new unit, a
`[DO]` and a step run unattended run whole. After an `OWNER` round that changes what a Shape row
states, the next round redraws that row. A build step goes back to its Shape before its 13th
round that changes a file outside the ticket's folder, on a skeleton the owner rejects whole,
and when it has no Shape. `implement` runs as `run` does, so the owner reads code after its
review. `one-change-per-commit` reads in the owner's words: a commit is one deliverable unit of
change and meaning, and a step may take several. Rounds L3.3 and L3.4 hold it.

Not shown: that a skeleton cuts the owner's rounds that move code or reshape an API (18 in
spend-limits' L1 and L2); that a real skeleton commit passes every gate of `make check`; that
agents read the new lines as meant. The replays were offered and not run, on the owner's word.

Later, from the Shape's review: fold `implement` into `run`; mark a skeleton in its subject.


## L4 — The agent decides by class, and each choice is checked before the owner reads

### Output

One table at the head of the skill's Review says when a review runs, and every move points to
it: a plan with a new unit, a record or a line the owner decides gets Rules and Design before
the owner reads it, any other plan none; each round built gets its review; a review's fixes
`make check` alone; small changes after a step's review wait for its close, where one review
reads them if any is typed other than `refactor` or `docs`; a big change (a Shape row changed,
a new unit, a kind never deferred) gets its plan's and its round's review at once. Each choice
the agent made for the owner is an `[N:ai] Assumed:` record with its options and pick, which one
Rules reviewer tags `decided`, `pull`, `open` or `against intent` against the rules, each
`CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge. A plan reaches the owner as
What, How, Why, the settled records as a count. The main session's `[D:ai]` outside a review are
gathered until the move's report: three or fewer are asked together, more meet the Rules pass
first. The `implementer` stops only for the owner's kinds. Rounds L4.5 and L4.6 hold it; the
Shape, its declined findings and the owner's answers are in round L4.4.

Not shown: that the reviewer, given the path list and the Subject index, picks the line that
settles a record; that agents read the new lines as meant; that a later review catches what a
skipped plan review would have. The replays were offered with their cost and not run, on the
owner's word.

## L5 — A step is a branch and a PR, and a fix lands where its decision was made

Reference: L2's run on the private sandbox (`research/github-sandbox.md`, items 2–5 and 8), and these probes, each in a temp directory or read-only:

- **`lab.md` under a stack.** In a temp repository: L2 was cut from L1 and opened, then L1 closed on its own branch. `git merge --no-edit lab-L1` in L2 then gave `CONFLICT (content): Merge conflict in lab.md`, on the two adjacent Map rows. When both branches also add a Knowledge line, that line conflicts too.
- **The pre-push hook.** One `git push origin main b1 b2` to a bare remote ran the hook once, with all three refs on its stdin.
- **A nested branch name.** `git branch feat/x/L1` next to an existing `feat/x` gives `fatal: cannot lock ref 'refs/heads/feat/x/L1': 'refs/heads/feat/x' exists`.
- **A merge message after a conflict.** `git merge -m ":wrench: chore(s): L2.4 Merge x" x` stopped on a conflict. After the resolution, `git commit --no-edit` kept that subject, with two parents.
- **The sandbox's merges.** Read with `gh api …/commits/<sha>`: PRs 1–3 have `parents=2` and the subject `Merge pull request #1 from <owner>/feat/x-L1` (and so on); PR 4 has `parents=1` and the subject `Lab x (#4)`. `gh pr list --head feat/x-L1 --state all` still finds `1 MERGED` after GitHub deleted the branch.
- **This lab's own merges.** `git log --merges main..HEAD` lists two: `:wrench: chore(lab-team-harness): L0.6 Merge main after PR #126` and `… L0.3 Merge main after PR #124`.

Budget: reference + 60 lines. Measured on a scratch copy with every row applied by a script: the skill goes from 329 to 362 lines (+45 −12) and `sdd.md` from 186 to 203 (+23 −6). No new prose line is over 100 characters.

Examples. These hold under the recommended answers: A2 (b), Q1 (b), O5 (b). The seams are four:
- a PR, as `gh pr view <n> --json baseRefName,files,state,mergeable,body` shows it;
- a branch's history, as `git log --first-parent origin/<branch>` shows it;
- `lab.md`;
- the output of `git merge`.

- **Two stacked steps.**
  - Given: the lab `feat/order-export`, with L1's draft PR open into it.
  - When: `step` opens L2.
  - Then: after a `git fetch`, `feat/order-export-L2` is cut from `origin/feat/order-export-L1`, which becomes its target. Once its first round built has its review, and on the owner's word, its draft PR opens into `feat/order-export-L1`. Its files are L2's alone, and that review's report is in its body.
  - Seam: `gh pr view`.
- **A fix in a step whose PR is open.**
  - Given: L1 and L2 are open and stacked. During L2 the owner decides that L1's export should stream its rows.
  - When: the fix is built.
  - Then:
    - With no agent working in the tree, you `git switch` to `feat/order-export-L1`. The `implementer` builds `L1.5` there, and it is pushed.
    - At the next move's start, after the fetch, `origin/feat/order-export-L1` holds `L1.5`, which L2 lacks. L2 merges it as round `L2.<r>`, `:wrench: chore(order-export): L2.<r> Merge L1.5`, and that is pushed.
    - L2's PR files do not change, and L2's review range, `git diff origin/feat/order-export-L1...<L2's newest>`, holds no line of `L1.5`.
  - Seam: `git log`, `gh pr view --json files`.
- **A close, a merge, a retarget.**
  - Given: L1's review is settled, and L2 is open on top of it.
  - When: the owner says yes at L1's close.
  - Then:
    - The close round lands on L1's branch, then `gh pr ready`. On his word, `gh pr merge <n> --merge --subject ":wrench: chore(order-export): L1.<r> Merge L1"` runs.
    - GitHub deletes L1's branch and moves L2's PR onto `feat/order-export`.
    - At the next move's start, `origin/feat/order-export` holds what L2 lacks, so L2 merges it. `lab.md`'s Map rows conflict (L1 `done` next to L2 `in progress`), and both rows are kept.
  - Seam: `gh pr view --json baseRefName,mergeable`, `lab.md`.
- **A fix to a step already merged and closed.**
  - Given: L1 is merged and collapsed to its Output, and L2 is open.
  - When: the owner finds L1's file name wrong.
  - Then:
    - `feat/order-export-L1.9` is cut from `origin/feat/order-export`, and its round is `L1.9`.
    - L1's section takes its Notes back under the Output, `[N:ai] Reviewed to L1.9` among them, together with any redrawn row. Its Map row stays `done`. The fix's close collapses the section again, with the Output updated.
    - Its own draft PR is reviewed as **Review** › When it runs says and merged by `--merge`. L2 then takes the lab's branch at the next move's start.
  - Seam: `gh pr list`, `lab.md`.
- **A conflict in code.**
  - Given: the fix `L1.5` changes the line right above one that L2 deletes.
  - When: L2 merges `origin/feat/order-export-L1`.
  - Then: git stops with `CONFLICT (content)`. You show both sides to the owner, and his word commits the merge with its resolution.
  - Seam: the output of `git merge`.
- **A step the owner drops.**
  - Given: L1 is merged. L2's PR is open, and L3 is stacked on L2.
  - When: the owner rejects L2.
  - Then:
    - On his word, L2's and L3's PRs are closed unmerged. Their branches are kept, and their Map rows read `dropped`.
    - The rework opens as L4, cut from `origin/feat/order-export`, its `shaper` given L2's Shape.
  - Seam: `gh pr view --json state`, the Map.
- **The owner edits code while L2 is checked out.**
  - Given: L2's branch is checked out, and the owner edits a file of L1's unit.
  - When: the next move starts.
  - Then: rail 1 commits it as it stands, on L2's branch, as an `OWNER` round of the step it touches. It reaches L1's PR only if he asks for it as a fix of L1.
  - Seam: `git log`.
- **The lab's PR.**
  - Given: every step is merged.
  - When: the lab closes.
  - Then: the PR `feat/order-export` → `main` opens, and its How to read starts with the step PRs in their order. On his word it squashes, and `main` gets one commit with one parent.
  - Seam: `git log -1 --format=%P main`.
- **A micro.**
  - Given: a micro change.
  - Then: one branch from `main`, one PR into `main`, squashed, and no step branch.
  - Seam: `gh pr view --json baseRefName`.

### Shape

**Already there:**

- **The lab's branch and its squash.** `init` cuts `<type>/<slug>` from `main` (`SKILL.md:158-163`), and its PR squashes as `squash-merge-with-the-description` says (`pull-requests.md:3-15`).
- **An owner's edit is committed where it is.** Rail 1 commits it as an `OWNER` round of the step it touches, with no switch of branch (`SKILL.md:22-28`). It needs no row.
- **PRs into a base other than `main`.**
  - This is already practice: #106–#114 went into `feat/alchemy-move`, and #125 into `feat/spend-limits` (`gh pr list --state all`).
  - CI runs on a PR to any base (`.github/workflows/ci.yml:4-7`).
  - The Claude review runs on every `opened`, `synchronize`, `ready_for_review` and `reopened` event, drafts included (`claude-code-review.yml:3-5`; the job has no `if`).
- **What prompts the owner.** `gh pr create*` and `gh pr merge*` are on the `ask` list of `.claude/settings.json`. The `implementer` never pushes, checks out or calls `gh` (`implementer.md:59`).
- **Reviews.** The `Reviewed to` line (Review step 5) and the table of when a review runs (`SKILL.md:239-253`).
- **The PR template.** Summary, What changed, How it works and How to read, Decisions, Refs (`.github/PULL_REQUEST_TEMPLATE.md:34-72`). It has no place for review findings.
- **The round search skips GitHub's merges.** Its grep needs a gitmoji first (`SKILL.md:321-323`), and GitHub's default merge subject is `Merge pull request #n from …`.
- **The repository today** (`gh api repos/{owner}/{repo}`, 2026-12-17): `allow_merge_commit:false`, `allow_squash_merge:true`, `delete_branch_on_merge:true`, `visibility:public`; `…/rulesets` has length 0.
- **Missing: step branches.** Searched with `git grep -n -e 'merge forward' -e 'merged forward' -e '--merge\b' -e 'gh pr' -e 'git switch' -e 'rebase' -- .claude/skills .claude/agents docs/tickets/_template .claude/rules`. It has one hit, `pull-requests.md:5`, which is the squash.

**Decisions:**

1. **What the owner answers.** Everything is in **Open for the owner** at the end, one list in one pass, and nothing in it is assumed accepted. Which rows wait for which answer:
   - The rows hold only with O1–O4. O4 is needed by every row that names a step's branch (rows 2, 5, 7 and 8).
   - O5 and O6 each stand alone.
   - O7 comes with Q1 (b).
   - A1, A2, A4 and Q1 each pick the text of the rows they name.
2. **Rules departed from or changed inside the scope:** none. Rail 5's "else fix forward" is the skill's own line, and row 1 replaces it.
3. **A `first of its kind` or data-model row:** none.
4. **A case of a kind never deferred:** none. O1 narrows who can write `main` and opens nothing.
5. **Records by the Rules pass's tags.**
   - `against intent`: A2. Open, item 1.
   - `open`: A1 and A4 (items 2 and 3), and Q1 (item 4).
   - `decided`: 7. Each is listed below with the line that settles it, as I read it; the Rules pass's report holds its own citations.
     - **A3.** Build steps alone get a branch and a PR; `L0` rounds and learn steps land on the lab's branch. Settled by `implement`'s "A learn step's draft … never reaches the ticket branch; only its answer and proof come back" (`SKILL.md:192-194`): a learn step's rounds change `lab.md` alone.
     - **A5.** You resolve a conflict in `lab.md` by keeping both sides, and show a conflict in code to the owner before the merge commit. Settled by `one-change-per-commit`'s "one author", and by rail 6's "decisions the owner's".
     - **A6, as amended.** A step's branch takes its target whenever the target holds a commit it lacks, checked at each move's start after a `git fetch`, the lowest step first. Settled by the owner's goal 5: "A merge happens only when an earlier branch has something a later one lacks" (`research/request.md`).
     - **A7.** The Map keeps the step's status, `in progress` from `step` and `done` at the close, and no PR number is written; `gh pr list --head <branch> --state all` finds it, even after the branch is deleted (probe). Settled by `one-home-per-requirement` ("a list a search reproduces" has its home there), and by "The Map is the only place for a step's status" (`SKILL.md:149`).
     - **A8.** A micro is unchanged; the `L1` it becomes is named in the Branches intro. Settled by Micro's "cut `<type>/<slug>` from `main`" (`SKILL.md:83-84`).
     - **Q2, now a record.** `lab.md`'s lab-level lines travel with each step's rounds. Settled by "`[D]` as its line in Knowledge, in the commit that settles it" (`SKILL.md:181-182`).
     - **Q3, now a record.** A step's PR opens after the review of a built round, never before one. Settled by the Intent's order, "built, audited again and opened as its own branch and PR" (`lab.md:17-18`).
6. **Notes for you.**
   - **[N:ai]** When the owner answers O1, the `L0` round that writes his answer strikes Knowledge's older "[D] (2026-12-17) No ruleset is run or set: …".
   - **[N:ai]** GitHub offers stacked PRs a banner that links them into a stack, which rebases and force-pushes (`research/github.md`, Q6a). The No-gos rule that out, so the banner is declined.

**Rows.** Each row replaces whole lines of the file as it stands now.

1. **`SKILL.md:51-54`** (rail 5). Waits for O4. Without it, "fix forward" puts a fix above the decision it fixes, and the habit of every stacking tool, a rebase, goes unrefused.
   Now:
   ```text
      step's close. A commit the owner has seen is never amended or squashed: revert it while it is
      the branch's last, or with its later rounds when it is a skeleton the owner rejects whole,
      else fix forward. The owner's "don't commit" holds until their next "commit", which covers
      only what exists then.
   ```
   Becomes:
   ```text
      step's close. A commit the owner has seen is never amended, squashed or rebased: revert it
      while it is its branch's last, or with its later rounds when it is a skeleton the owner rejects
      whole, else fix it in the step that made its decision (**Branches**). The owner's "don't
      commit" holds until their next "commit", which covers only what exists then.
   ```
2. **`SKILL.md:98-99`** (Every move step 1). Waits for O4. Without it, on `feat/x-L2` the slug reads as `x-L2`. And in a worktree whose tree is on a step's branch, `git worktree list` never shows the lab's branch, so the session stays in the wrong tree.
   Now:
   ```text
      lab of the current branch `<type>/<slug>`. When `git worktree list` shows that branch in
      another tree, its work runs in a session started there (`rex session new <name> --cwd <tree>`):
   ```
   Becomes:
   ```text
      lab of the current branch, `<type>/<slug>` or a step's `<type>/<slug>-L<n>…`. When
      `git worktree list` shows that branch, or one of its steps', in another tree, its work runs in
      a session started there (`rex session new <name> --cwd <tree>`):
   ```
3. **`SKILL.md:227`** (`close`, a step). Waits for O2 and O3. Without it, a closed step's PR stays a draft and is never merged.
   Now:
   ```text
     the step's next round, with no source: a close is no rework. A learn step's worktree then goes:
   ```
   Becomes:
   ```text
     the step's next round, with no source: a close is no rework; its PR then lands as
     **Branches** says. A learn step's worktree then goes:
   ```
4. **`SKILL.md:235`** (`close`, the lab). Without it, the lab's PR does not list its step PRs.
   Now:
   ```text
     entry's section, propose the lessons, and commit as the next `L0` round.
   ```
   Becomes:
   ```text
     entry's section, propose the lessons, and commit as the next `L0` round; its PR opens as
     **Branches** says.
   ```
5. **`SKILL.md:256-257`** (Review step 2). Waits for O4. There is one range per case, and `<base>` keeps its one sense, the left side of `git diff`.
   - Without it, after `L1.5` is merged forward, `review L2` (from the parent of L2's oldest round) reads `L1.5` a second time, and a local branch that GitHub has moved gives a stale range.
   - The range of the rounds gathered since `Reviewed to` (case c) can still span a merge forward. That stays a `Later` line (below).

   Now:
   ```text
   2. **The range** is `git diff <base> <end>`: for `L<n>`, from the parent of the step's oldest
      round to its newest, both found by the subject search of **Rounds**; for a skeleton, that one
   ```
   Becomes:
   ```text
   2. **The range** is `git diff <base> <end>`: for `L<n>` on a branch of its own, after a
      `git fetch`, `git diff origin/<its target>...<its newest round>` (**Branches**); for one with
      none (a learn step, the `L1` a micro became), from the parent of the step's oldest round to
      its newest, both found by the subject search of **Rounds**; for a skeleton, that one
   ```
6. **`SKILL.md:313`** (Review step 5), written for Q1 (b). Waits for O7. Without it, the PR the owner reads carries no findings.
   Now:
   ```text
      question); each declined finding with its end.
   ```
   Becomes:
   ```text
      question); each declined finding with its end. On a step's open PR, the report also goes
      into its body's Review section, `gh pr edit <n> --body-file <file>`.
   ```
   Under Q1 (a), the second sentence reads "…the report is also its comment, `gh pr comment <n> --body-file <file>`.", and row 8 says "its first comments" in place of "in its body".
7. **`SKILL.md:323`** (Rounds). Waits for O4. Without it, two branches cut from one point each take the same next id, `L0`'s included, as each sees only its own history.
   Now:
   ```text
     finds `L2.1` and `L1+L2`, not `L21`.
   ```
   Becomes:
   ```text
     finds `L2.1` and `L1+L2`, not `L21`. A new round's id, an `L0` one too, follows the highest
     it finds after a `git fetch` with `--branches --remotes ^<Base>` in place of `<Base>..HEAD`.
   ```
8. **A new section after `SKILL.md:324`**, before **Lessons**. Written for A2 (b), A1 (a), A4 (a) and O5 (b); waits for O1–O4.
   - Without it, none of the goal exists. Each part, removed, loses one thing:
     - the intro: which branch holds what, the fetch, the switch rule and every merge's subject;
     - the step's branch: which branch, and so which diff, the owner reads;
     - the move's start: `lab.md` and code from the branch below, without which the step works on a stale copy;
     - the PR: when it opens and how it merges;
     - the fix: where it lands, and where a closed step's Notes go;
     - the drop: the owner's "l2 I don't like, or want delete";
     - the lab's PR: the step PRs in their order.
   - Under O5 (a), the intro's last sentence and every `-m`/`--subject` go.

   ```text
   ## Branches

   A macro's lab branch holds its `L0` rounds, its learn steps' and the `L1` a micro became, and
   lands on `main` by one squash; each other step is a branch and a PR into it, never rebased. You
   read GitHub's side from `origin/<branch>` after a `git fetch`, and `git switch` to the branch a
   round lands on only while no agent works in the tree. Each merge is a round of the step whose PR
   it lands, else of the step whose branch takes it: `:wrench: chore(<slug>): L<n>.<r> Merge <what>`.

   - **A step's branch** `<type>/<slug>-L<n>` is cut when `step` opens it, from `origin/` of the
     newest step's branch whose PR is open, else of the lab's branch: that branch is its target,
     until GitHub moves its PR onto the lab's branch.
   - **At each move's start**, each open step whose target holds a commit it lacks merges it,
     `git merge -m "<subject>" origin/<target>`, the lowest step first; a conflict you resolve there,
     both sides kept in `lab.md`, and one in code you show the owner before the merge commit.
   - **Its PR** opens on the owner's word after the review of its first round built, as a draft into
     its target, the reports of its reviews so far in its body (Review step 5); from then each round
     and merge on its branch is pushed. After the close, `gh pr ready <n>`, and on the owner's word
     it merges as `squash-merge-with-the-description` says, with `--subject "<subject>"`.
   - **A fix lands where its decision was made:** a round of that step, on its branch while its PR
     is open, else on a branch `<type>/<slug>-L<n>.<r>` cut from `origin/` of the lab's branch,
     named by its first round, with a PR of its own. A closed step's section takes the fix's Notes
     and redrawn rows under its Output until the fix's close; its Map row stays `done`.
   - **A step the owner drops** has its PR closed unmerged on his word, its branch kept, its Map row
     `dropped`, and so has each step stacked on it; its rework opens as a new step.
   - **The lab's PR**: its How to read starts with the step PRs in their order, each linked.
   ```
9. **`sdd.md:35`** (Micro or macro table). Waits for O2. Without it, the table hides the biggest difference between the two.
   Becomes: line 35, then a new row:
   ```text
   | Branches and PRs | one branch from `main`, one PR | the lab's branch from `main`; a branch and a draft PR per build step into it, stacked on the open step below, merged by a merge commit; then one PR to `main`, squashed |
   ```
10. **`sdd.md:64`** (Why each part). Waits for O2. Without it, a person sees the stack but not what it prevents.
    Becomes: line 64, then a new row:
    ```text
    | A build step a branch and a PR into the lab's branch, stacked on the open step below and merged by a merge commit; a fix made in the step that made its decision and merged forward, never rebased | a step read apart from the steps around it; a fix read once, where its decision is; a branch you have read rewritten | the lab-team-harness lab's L2, on a sandbox repository: each stacked PR showed only its own step, a fix merged forward by a plain push, the PR above moved to the lab's branch when the one below merged, and the squash to `main` kept what a later step deleted; a squash into the lab's branch, run locally, showed the step again in the next PR and conflicted |
    ```
11. **`sdd.md:107-108`** (Roadmap and history).
    Now:
    ```text
    squash commit on `main`, whose body is the PR description. The rounds stay in the merged PR's
    commit list. A finished ticket's folder is removed from `docs/tickets/` and stays in `git log`,
    ```
    Becomes:
    ```text
    squash commit on `main`, whose body is the PR description. The rounds stay in the commit lists of
    the merged PRs, a macro's step PRs and its PR to `main`. A finished ticket's folder is removed
    from `docs/tickets/` and stays in `git log`,
    ```
12. **`sdd.md:112-123`** (the graph and the line under it). Waits for O1 and O2. Without it, the page says "the repository allows no merge commit".
    Now: the gitGraph of `feat/shared-files` (`L2.4`, `L2.6 (REVIEW)`, `L2.7 (OWNER)`), then:
    ```text
    Branches are cut from `main` and deleted on merge; the repository allows no merge commit.
    ```
    Becomes:
    ````text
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

    A lab's branch is cut from `main`, a build step's from the step below while that one's PR is
    open, else from the lab's branch, and each is deleted on merge. A step lands by a merge commit,
    which leaves the steps above it whole; `main` takes only a squash, held by a ruleset. A fix lands
    in the step that made its decision and is merged forward, never rebased, so no branch you have
    read is rewritten.
    ````

There is no row in `.claude/agents/` or in the template. The `implementer` builds on whichever branch you switched to, and already may not push, check out or call `gh` (`implementer.md:59`). The template names no branch (A7).

**The commit.** The step lands as one commit, with no skeleton, as it adds no unit. The text of O3, O4, O5 (a) and O7, whichever the owner accepts, goes into the same commit. O1, then O2, run as commands before the next product lab's first step PR merges. The commit body's reading order: `SKILL.md`, `sdd.md`, then the rules, `CLAUDE.md` and the template, as accepted.

**Later.** These are lines for `lab.md`, which the main session writes.

- **New, from this draft:**
  - The range of rounds gathered since `Reviewed to`, or a bodies range, that spans a merge forward also holds the lower step's fix (beside row 5). Item: Review step 2.
  - Push every branch a move changed in one `git push origin <branch>…`, as the pre-push hook runs `make test` once per push (probe). Item: Branches.
  - Parallel independent steps, each in its own worktree (goal 6). Item: Branches.
  - The owner's review comments on a step's PR are read by no move. Item: rail 1.
- **The three earlier lines, settled:**
  - "The squash recipe's check as a script": dropped. With merge commits into the lab's branch, the recipe never runs. Nothing is lost while O2 holds; if O2 is refused, the recipe and this line return together.
  - "Whether GitHub's 'changes since your last review' reads well over forward merges": kept. Only the owner's first review of a real stacked PR shows it, and no row depends on it.
  - "The 65,536-character limit of a PR body": dropped. The largest PR body in the repository is 23,636 characters (`gh pr list --state all --limit 300 --json body`, max length), and a step's body holds one step's reports. What is lost: nothing checks a body's length. A body over the limit is assumed to be refused by GitHub at that edit, which was not run.

**Visible check:**

- This step: `make check` exits 0.
- The goal, on the next product lab:
  ```sh
  git fetch
  gh pr list --state all --limit 100 --json number,headRefName,baseRefName,state \
    --jq '.[] | select(.headRefName | startswith("<type>/<slug>-L")) | [.number,.headRefName,.baseRefName,.state] | @tsv'
  git log --first-parent --merges --format='%s' origin/<type>/<slug>
  gh api repos/{owner}/{repo}/rulesets --jq '.[].name'
  ```
- Expected:
  - Two step PRs. While both are open, the upper one's base is the lower one's branch; then both read `MERGED`, with base `<type>/<slug>`.
  - Two merge subjects `:wrench: chore(<slug>): L<n>.<r> Merge …`.
  - One ruleset, `main-squash-only`.

**Open for the owner.** Nothing here is assumed accepted; the step is built only after these answers.

1. **A2 (`against intent`): where a step's branch is cut, and what its PR targets.**
   - My earlier "Departs from: none" was wrong. These lines pull against each other:
     - The Intent says each step is "opened as its own branch and PR into the lab branch" (`lab.md:17-18`).
     - The owner's request says "a dependent step from the previous step's branch), and its PR targets the lab branch" (`research/request.md`, goal 2).
     - For stacking: Knowledge's "[D] Where the owner answers once" says "a dependent step starts from the unreviewed step below it" (`lab.md:430-433`), the Map's L5 row says "two stacked step PRs", and L2's Output shows the stack working.
   - Options:
     - (a) Always from `origin/` of the lab's branch, with the PR into it. The next step waits for the lower step's merge, or is built without its code.
     - (b) Stacked: cut from the newest open step's branch, with its PR into that branch, which GitHub moves onto the lab's branch at the merge.
     - (c) The request read literally: cut from the previous step's branch, with the PR into the lab's branch. Its diff then shows the lower step's code again (`research/github.md` Q3).
   - Recommended: (b), the only one where a step both builds on the unreviewed step below and shows only its own diff.
   - Under (a):
     - Row 8's first bullet becomes "…cut … from `origin/` of the lab's branch, its target", and its drop bullet loses "and so has each step stacked on it".
     - Rows 9, 10 and 12 lose "stacked".
     - The Examples "Two stacked steps" and "A close, a merge, a retarget" change, and "A step the owner drops" closes L2 alone.
     - The visible check expects both PRs based on the lab's branch.
2. **A1 (`open`): a step's branch name.**
   - Options:
     - (a) `<type>/<slug>-L<n>`.
     - (b) `<type>/<slug>/L<n>`: git refuses it next to `<type>/<slug>` (probe).
     - (c) `<type>/<slug>-L<n>-<topic>`: readable in `git branch`, but longer, and the PR title already names the topic.
   - Recommended: (a).
   - Under (c), row 2's pattern `-L<n>…` still matches; only row 8's name changes.
3. **A4 (`open`): a fix to a step already merged.**
   - Options:
     - (a) A branch `<type>/<slug>-L<n>.<r>` cut from the lab's branch, with its own PR.
     - (b) Revert the step's merge: every open step loses what it builds on, and the step is reviewed again whole.
     - (c) Restore the step's branch: it shows the whole step again and conflicts (`research/github.disprove.md`, Q4).
   - Recommended: (a). Under (b), row 8's fix bullet becomes "else revert its merge, and the step lands again whole".
4. **Q1 (`open`): where a review's report goes on a step's PR.**
   - Options:
     - (a) A comment per review, by `gh pr comment`: no template change.
     - (b) The PR body's Review section, by `gh pr edit`. This is what the owner's goal 2 asks ("Its description is a full review report"), and it needs O7, outside the scope.
   - Either way the repository is public, so the report is public.
   - Recommended: (b). Rows 6 and 8 are written for it; under (a) they read as row 6 says.
5. **O1: the ruleset on `main`, set first.**
   - Knowledge already holds the owner's `[D]` (2026-12-17, "C") to set it on `app-template` when L5 opens, and his `[D]` ("ok do it") that L5 shows the exact rule and asks. When he answers, the older `[D]` "No ruleset is run or set" is struck.
   - Now: no ruleset.
   - Proposed: `gh api -X POST repos/{owner}/{repo}/rulesets --input main-squash-only.json`, with this file:
     ```json
     {"name":"main-squash-only","target":"branch","enforcement":"active",
      "conditions":{"ref_name":{"include":["~DEFAULT_BRANCH"],"exclude":[]}},
      "rules":[{"type":"pull_request","parameters":{"required_approving_review_count":0,
       "dismiss_stale_reviews_on_push":false,"require_code_owner_review":false,
       "require_last_push_approval":false,"required_review_thread_resolution":false,
       "allowed_merge_methods":["squash"]}}]}
     ```
   - Cost:
     - A PR into `main` merges only by squash.
     - Per GitHub's docs as the researchers read them (not run), the rule also refuses a direct push to `main`. `.claude/CLAUDE.md` already asks that.
     - Whether it binds the owner as admin is not shown.
     - Reversible by `DELETE …/rulesets/<id>`.
   - Rows that wait: 8 and 12.
6. **O2: merge commits allowed, after O1.**
   - Now: `allow_merge_commit:false`.
   - Proposed: `gh api -X PATCH repos/{owner}/{repo} -F allow_merge_commit=true`.
   - Cost:
     - GitHub's merge button then offers a merge commit first (L2's Output), and only O1 refuses one on `main`.
     - Knowledge's `[D]` "C" records that a merge commit GitHub makes carries the account's name and address as its author, which twice stopped a public sandbox. On `main`, all 66 first-parent commits already carry an author address that is not a noreply one (one distinct address; 65 of them committed by GitHub as PR squashes; counted, not printed), and the repository is public. So the step merges would add the same address to a history that already shows it.
     - Reversible.
   - Rows that wait: 3, 8, 9, 10 and 12.
7. **O3: `squash-merge-with-the-description`** (`.claude/rules/workflow/pull-requests.md:3-15`).
   - Now: its Requirement opens "a squash, by `gh pr merge <n> --squash --body-file <file>`, …", and it has no Applicability.
   - Proposed: after line 10, add
     ```text
     - **Applicability:** a PR into a branch other than the trunk (a step of a planned change into
       that change's branch) merges by a merge commit, `gh pr merge <n> --merge`, which the
       repository then also allows; that branch reaches the trunk by the squash above.
     ```
     and append to its Purpose: "A squash of a step into its change's branch would show the step again in the PR above it and bring back what a later step deleted."
   - Cost: the file grows from 54 to 59 lines, within its 120.
   - Rows that wait: 3 and 8.
8. **O4: `.claude/CLAUDE.md:104-106`.**
   - Now:
     ```text
     - **`main` is the trunk and changes only by a merged PR** of one branch `<type>/<slug>` cut from
       it, every commit made on that branch. `chore/monorepo-setup` is a kept branch, outside every
       cleanup.
     ```
   - Proposed:
     ```text
     - **`main` is the trunk and changes only by a merged PR** of one branch `<type>/<slug>` cut from
       it, every commit made on that branch or on one merged into it by a PR. `chore/monorepo-setup`
       is a kept branch, outside every cleanup.
     ```
   - Cost: none in lines. The file stays at 120, its limit, and the widest new line is 95 characters.
   - Rows that wait: 1, 2, 5, 7 and 8. Every step-branch row breaks the line as it stands.
9. **O5: the messages of merge commits.**
   - Options:
     - **(a) An exception in each rule's Applicability.** Add `- **Applicability:** a merge commit on a branch that reaches the trunk by a squash keeps the message git or the forge writes.` to `commit-format`, `subject-line`, `scope-of-the-subject`, `gitmoji-and-type`, `round-id-opens-the-subject` and `refs-paragraph`, which takes `commits.md` from 57 to 63 lines.
       - `.claude/CLAUDE.md:107-110` stays as it is. Rewrapped to name the exception, it takes 5 lines (measured), and the file is at its 120 limit. The rules ask for "the message template the project's instructions name", so their Applicability decides which commits that line's template binds.
       - Cost: a fact line that reads wider than it binds.
     - **(b) Every merge gets a round's subject**, as this lab's two merges already did. This is in scope: row 8's intro sentence, plus `-m` and `--subject` in its commands, with no rule change.
       - Cost: every merge counts as a round, toward rail 3's cap too (my reading of git's history simplification, not run).
       - `:wrench: chore` names configuration in the pairs list.
   - Recommended: (b), with two agreeing neighbours and no rule edit.
   - Stands alone.
10. **O6: the Claude review on draft PRs** (`.github/workflows/claude-code-review.yml:13-14`).
    - Now: `claude-review:` has no `if`, so every push to every open step PR runs a review.
    - Proposed: add the line `    if: ${{ !github.event.pull_request.draft }}` under `claude-review:`.
    - Cost: a step gets one Claude review, at `gh pr ready`.
    - Recommended. Reversible. Stands alone.
11. **O7: a Review section on a step's PR** (`.github/PULL_REQUEST_TEMPLATE.md:30-31`), with Q1 (b).
    - Now: line 30 `  │  UI diffs, scratch context — useful for review, noise in git history.    │`, then the closing `  └…┘`.
    - Proposed: insert between them
      ```text
        │                                                                          │
        │  ── A step's PR (into its lab's branch) ──                               │
        │  Add `## Review` after Decisions: each review's report, newest first:    │
        │  its REVIEW commit, the findings fixed, those declined with their ends,  │
        │  and each [D:ai]. A PR into main has no Review section.                  │
      ```
    - Cost: the template grows by 5 lines inside its comment block, which the squash leaves out. The body is rewritten on each review, and it is public.
    - Rows that wait: 6 and 8.

**The owner's answers, 2026-12-18** (his words quoted; the step is built on them):

- [D] Item 1 (A2): (b), stacked. "OK"
- [D] Item 2 (A1): (a), `<type>/<slug>-L<n>`. "OK"
- [D] Item 3 (A4): (a), an own branch from the lab's branch. "OK"
- [D] Item 4 (Q1): (b), the PR body's Review section. "yes"
- [D] Items 5 and 6 (O1, O2): the ruleset on `main`, then merge commits allowed. "yes", "yes"
- [D] Item 7 (O3): the Applicability as written. "OK"
- [D] Item 8 (O4): the `CLAUDE.md` line as written. "OK"
- [D] Item 9 (O5): (b), a round's subject. "yes". On the gitmoji pair of a merge: "same as we
  have on squash"; [N:ai] read as: a step PR's merge takes the PR's title, a merge forward keeps
  `:wrench: chore`. [D] "ok" to that reading.
- [D] Item 11 (O7): the template lines as written. "OK"
- [D] Item 10 (O6): the Claude review skips a draft PR. "run review when we done with step and
  move it from draft"
- [D] At the lab's PR, once it is ready, an ultra review: "maybe lets try same but with
  ultraUltrareview when we merge all steps into base and move base from draft to ready". [N:ai]
  The agent cannot start `/code-review ultra <n>`; the owner types it, and it is billed, so the
  skill reminds him and names that.
- [D] L6: the business stage and Fit stay as built; L7 is dropped from this lab. "ok"
- [D] L5 is built in this branch, the repository's settings with it, before the PR. "OK"
- [N:ai] Set 2026-12-18 by `gh api`: the ruleset `main-squash-only` (id 29890477, `active`),
  then `allow_merge_commit:true`; the reply showed `allow_squash_merge:true` and
  `delete_branch_on_merge:true` unchanged. Not run: that the ruleset refuses a merge commit or
  a direct push to `main`.
- [D] L6: one `shaper` for Fit. "Ok, single". The other three `[D:ai]` of L6 are open, the
  roadmap lines done in L0.17.
- [D] A `fable` agent is an option where it pays over `opus`; each such spawn is asked first,
  with its effort and the reason.

Unverified:

- **The ruleset.** Whether O1's ruleset is honoured on `app-template`, whether it binds the owner as admin, and whether it refuses a direct push to `main`. All three come from GitHub's docs as the researchers read them; nothing ran.
- **Drafts and O6.** That GitHub refuses to merge a draft PR was not run; the skill does not rely on it. That `github.event.pull_request.draft` is the field O6's `if` needs was not run either.
- **Merges and the round cap.** That a merge forward is counted by rail 3's round cap (`git log -- . ':!docs/tickets'`) is my reading of git's history simplification, not run.
- **The retargeted PR's conflict.** That GitHub shows it as local git does is assumed from L2, where the two agreed.
- **The PR body limit.** That GitHub refuses a body over 65,536 characters rather than cutting it was not run.
- **The Mermaid graph.** Whether it renders with branch names that hold `/` and `-` was not seen.
- **The agents.** Whether they read the new lines as meant: no replay, on the owner's standing word.

### Output

<Proposed at the step's close.>

## L6 — `init` runs three stages, and the owner answers once

### Output

`init` runs three stages one after another, each section held to a page: business
(`researcher`s in parallel on the idea, the requirements, the risks and the constraints) into
Context; architecture (two `shaper`s in parallel, one across the layers, one through a module)
into Fit, `init`'s sketch; an audit (Rules and Design) whose report gives Options, minimal,
medium and full. The owner answers once, and the Map is drawn from the size he picks; a step's
`shaper` is given Fit's lines of its units, and its Shape is their home from then. The move
`implement` is folded into `run`. The agent's written choice is an `Assumed:` line wherever the
skill and the agents said "record". Rounds L6.2–L6.4 hold it; L6.5 holds the fixes of the
review of the whole branch, which stood for the step's own. The Shape, its `Assumed:` lines and
the reviews' findings are in round L6.1.

Not shown: that a stage at the start finds what past labs reversed mid-way; that two `shaper`s
return one coherent Fit; how many lines the owner reads at a real `init`; that agents read the
new lines as meant. The replays were not run, on the owner's standing word.

Open for the owner, none of which the build waited for:
- [D:ai] Narrow the business stage to the entry's facts and open questions. Built as the Intent
  says, four subjects. For narrowing: requirements written before the architecture were
  reworded after it (chat-core, 14 of 38 by more than a fifth). Against: in MetaGPT's ablation
  the requirements role gave the largest single gain. Recommended: keep as built.
- [D:ai] One `shaper` for Fit instead of two. Built as the Intent says, two. For one:
  misalignment between agents is about a third of the failures MAST counts. Recommended: one.
- [D:ai] Drop Fit from `init` (the Design review's Strong candidate). For: after `init` only a
  step's `shaper` reads it; a one-step lab's Fit repeats its Shape; the owner's read at `init`
  grows from about 10 lines to an estimated 200. Against: the owner's `[D]` names the section.
  Recommended: keep, count the read at the first real `init`, weigh again.
- [D:ai] `docs/knowledge/roadmap.md:9-10` ("seeds the lab's Intent" → "Context and Intent") and
  `:20` ("implement" → "run"): outside the scope, two lines of a page for people.

## Knowledge

- [D] (the owner, 2026-12-16) A step PR lands in the lab branch by a merge commit, the lab
  branch on `main` by one squash; shown to work on GitHub in L2.
- [D] (the owner, 2026-12-17) No ruleset is run or set: the merge method is named in each
  `gh pr merge` command, and nothing refuses the wrong one.
- [D] (the owner, 2026-12-17) "Each step could be done with multiple commits, but commits should
  be comperhansive and sinle unit of change and meaning."
- ~~[D] (the owner, 2026-12-16) Every finished task is reviewed before the owner reads it; no
  review waits for a group of steps.~~ → 2026-12-17 below ("Between a step's review and its
  close nothing is fixed").
- [D] (the owner, 2026-12-17) What binds an agent lives in a rule or a `CLAUDE.md`; `docs/` is
  for a human reader.
- [D] (the owner, 2026-12-17: "ok do it") The ruleset on `main` waits for L5, which shows the
  exact rule and asks; L4 opens next.
- [D] (the owner, 2026-12-17) "yes in main only squash, but in between branches we could
  merge": one ruleset, on `main`, squash alone; no rule on a lab's or a step's branch.
- [D] (the owner, 2026-12-17: "C") That ruleset is not tried on a sandbox: it is set on
  `app-template` when L5 opens. A public sandbox was stopped twice, as a merge commit GitHub
  makes carries the account's name and address as its author; the two sandboxes,
  `khotei/lab-stack-sandbox` and `khotei/lab-stack-sandbox-2`, stay private and are the owner's
  to delete.
- [D] (the owner, 2026-12-17) A plan is shown as What (the goal and its Examples), How (the
  units, their place and signatures) and Why (the choices, those no rule settles first).
- [D] (the owner, 2026-12-17) "Because audit/review takes time we should use it smart!": when a
  review runs is the one table of the skill's Review; the main session's own questions are
  gathered, and more than three meet the rules before they reach the owner.
- [D] (the owner, 2026-12-17) The replays: "we don't need it, just ask in future and alert about
  this timings,tokens. I'll run it when desicde that this is worth."
- [D] (the owner, 2026-12-17: "1 ok") Between a step's review and its close nothing is fixed:
  "нельзя же детерминировать, что делать ... в промежутках это должно быть гибким". On each
  change the owner asks for there, the agent names its size and proposes a review of the plan,
  of the code, or one for several changes together; the owner picks. Fixed are a Shape's review,
  a built round's review and a kind never deferred. This replaces, for such changes, L4's rows
  "small changes wait for the close" and "a big change gets both reviews".
- [D] (the owner, 2026-12-17: "ok") Knowledge is this lab's log of decisions: a new `[D]` on an
  older one's subject strikes the older, which stays readable, "чтобы напомнить", if the work
  comes round to it again.

## Later

- Fold `implement` into `run`, two moves that now build a step the same way — .claude/skills/lab/SKILL.md, Moves — in L6 (the owner, 2026-12-17: "ok")
- Mark a skeleton in its subject (`(FORM)`) — .claude/skills/lab/SKILL.md, Rounds — dropped (the owner, 2026-12-17: "ok")
- The squash recipe's check (`git diff L...S` unchanged by the sync) as a script — dropped in L5's Shape: with merge commits into the lab's branch the recipe never runs; it returns if the owner refuses merge commits
- Whether GitHub's "changes since your last review" reads well over forward merges — kept: only the owner's first review of a real stacked PR shows it
- The 65,536-character limit of a PR body, undocumented by GitHub — dropped in L5's Shape: the largest PR body in the repository is 23,636 characters, and a step's body holds one step's reports
- `sdd.md`'s three unreproduced numbers — docs/knowledge/sdd.md:55,66, decisions.md:3160 — done in round L0.16: two rewritten without a number; the third, "38–65% of each lab's rounds", was already gone from the page
- alchemy-move's `lab.md` merged with a stale Map and Knowledge — research/harness-present.md — dropped (the owner, 2026-12-17: "close it")
- "record" also means a stored row in this project (`stored-record-declared-once`); naming the
  agent's one an `Assumed:` line would leave the word one sense. Item:
  `.claude/skills/lab/SKILL.md` Every move step 5, with L6 (the owner, 2026-12-17: "ok").
- The main session types each round, and that type decides whether a close's review runs; the
  close's Intent reviewer could check the type of each round in its range. Item:
  dropped (the owner, 2026-12-17: "ok"): round L4.8 removed the rule that read a round's type.
- Rename `docs/knowledge/sdd.md` to `docs/knowledge/lab.md`, every link with it: the page is the
  lab's guide for people and the old name misleads — done in round L0.16 (the owner, 2026-12-17: "1 ok").
- The range of rounds gathered since `Reviewed to`, or a bodies range, that spans a merge forward
  also holds the lower step's fix — .claude/skills/lab/SKILL.md, Review step 2 — open (L5's Shape)
- Push every branch a move changed in one `git push`, as the pre-push hook runs once per push —
  .claude/skills/lab/SKILL.md, Branches — open (L5's Shape)
- Parallel independent steps, each in its own worktree (goal 6) — Branches — open (L5's Shape)
- The owner's review comments on a step's PR are read by no move — rail 1 — open (L5's Shape)
- Step 5's sentence "Which source wins is set by the rules, not here: …" retells which rule
  decides which case (`line-earns-its-place`) — .claude/skills/lab/SKILL.md, Every move step 5 —
  open (the review of the whole branch)
- The word "stub" in `one-change-per-commit` ("each new body a stub") also names a test double
  in the test rules (`rules-agree-where-they-meet`); proposed: "a placeholder that dies when
  run" — .claude/rules/workflow/commit-scope.md:9 — the owner's word (a rule's edit)
- No gitmoji pair fits a merge commit; L0.3 and L0.6 used `:wrench: chore` — .claude/CLAUDE.md,
  the pairs — the owner's word, with L5's question on merge subjects
- L7 (the main session on `fable`, each run a workflow agent) is not opened: L3–L6 were never
  run on a product feature, so no gap is shown. The session of this lab itself ran on `fable`,
  against `agent-model-fits-the-task`'s "the main session … on `opus`"; the owner picks the
  session's model — the Map's L7 row — the owner's word: drop it, or keep it for after a real lab
- One `shaper` draws Fit at `init` (L6.7, the owner's word of 2026-12-18: "leave it. We will
  check performance of it and pick then on real tasks"). At the first real `init`, count the
  units the Design review finds missing from Fit on a layer the `shaper` did not draw; one such
  unit brings the second `shaper` back (`.claude/skills/lab/SKILL.md`, Moves › `init`, stage 2).
