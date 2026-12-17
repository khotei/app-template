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
| L2 | The stack on GitHub itself: a step PR landed by merge commit, a retarget on auto-delete, a fix merged forward, `main` held to squash by a ruleset · visible: a sandbox repository's PR links | minimal | learn | in progress |
| L3 | The owner settles a step's form on code before its bodies: a skeleton round (files in place, signatures, bodies `Effect.die('todo')`, tests red); an `OWNER` round that changes the form updates the Shape; no build step without a Shape; a step past 12 rounds stops and returns to its Shape; `implement` reviews as `run` does before the owner reads · visible: the next lab's rounds a step, and its `(OWNER)` rounds that move code or reshape an API | minimal | build | in progress |
| L4 | The agent decides by class of decision; a Decision pass checks each choice, by subject, against the rules, each `CLAUDE.md`, the skill's rails and the lab's Intent and Knowledge; the report opens with what no line decides · visible: a step's report, and the owner's overrides counted | minimal | build | todo |
| L5 | A step is a branch and a PR with its review report; a fix lands where the decision was made and merges forward · visible: two stacked step PRs of the next product feature | minimal | build | todo |
| L6 | `init` runs business, architecture and audit stages and writes Context, Fit, Options, Intent, No-gos and Map · visible: `/lab init` on the next product feature | minimal | build | todo |
| L7 | The main session orchestrates on `fable`, each run a workflow agent with a model picked for its task; opened only if L3–L6 leave a gap a stronger model would close · visible: a step report's table of agents, models and tokens | minimal | build | todo |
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

Reference: [research/github.md](research/github.md), the same flow in local repositories ·
Budget: no code; one sandbox repository of dummy files

### Notes

- [A:ai] Run on a private sandbox, `khotei/lab-stack-sandbox`, PRs 1–4
  ([research/github-sandbox.md](research/github-sandbox.md)); the agent's commands, not re-run by
  the main session. A stacked PR shows only its own step; a fix on the lower step merges forward
  by a plain push; `gh pr merge --merge` of the lower step deletes its branch and GitHub moves the
  upper PR to the lab branch, mergeable and with its diff unchanged; a fix branch for the merged
  step works the same way; the lab branch then squashes into `main` as one commit, and code a
  later step deleted does not come back.
- [A:ai] A fix to a merged step that touches lines next to a later step's edits conflicts when
  the lab branch is merged forward, and is resolved by hand in that step's branch.
- [A:ai] `delete_branch_on_merge` also deletes the lab branch when it lands on `main`.
- [A:ai] The two rulesets were not run: GitHub refuses rulesets on a private repository of this
  account ("Upgrade to GitHub Pro or make this repository public"). `app-template` is public, so
  a ruleset can exist there; whether it is honoured is still unshown.
- [Q:ai] How the rulesets get their run. (A) Make the sandbox public for the run: dummy files
  only, the owner's to allow. (B) Create both on `app-template` in `evaluate` mode, which logs
  and refuses nothing; I assume that mode is open to this repository. (C) Skip the rulesets: the
  owner merges by the right button by hand, and nothing refuses the wrong one. Recommended: A.
- [D] (the owner, 2026-12-17) "ok allow all, but squash should be auto selected." Read by the
  agent as: the repository allows both merge methods, and squash is the method GitHub offers
  first. Whether "allow all" also allows the sandbox to go public for the ruleset run is not
  clear from the words, so it stays private until the owner says.
- [R] How does GitHub pick the merge method a PR's button offers first, and can a repository
  set it?
- [A:ai] A `researcher` (`opus medium`, 2026-12-17), from GitHub's documentation: "The default
  merge method creates a merge commit"
  (docs.github.com, *About merge methods on GitHub*); a repository can only allow or disable each
  method, and its REST fields hold no default method; a ruleset's `allowed_merge_methods` limits
  the methods of a branch "across the user interface and APIs" (GitHub changelog, 2024-12-04);
  rulesets are open to a public repository of a free account, to a private one only from Pro.
  `gh pr merge` with no method flag and no terminal to prompt stops with an error (gh 2.106.0,
  `pkg/cmd/pr/merge/merge.go:308-309`). Not documented: whether a squash-only ruleset hides the
  other methods of the button or only refuses them; that the button remembers a user's last
  choice is the researcher's assumption.
- [N:ai] So the owner's "squash should be auto selected" has one way: a ruleset on `main` that
  allows squash alone, which leaves nothing to select. Its run needs a public repository.

### Output

<Proposed at the step's close.>

## L3 — The owner settles a step's form on code before its bodies

Reference: none, an instruction change · Budget: the skill grows by about 23 lines (276 → about 299,
counted from the drafts below); the agents grow by about 12

Examples: (the agent's, for the owner to strike)

1. **Skeleton round.** Given a step whose Shape adds a new file `OrderPricer` with two Examples,
   moves `order.util.ts`, and adds a parameter to the existing `Orders.place`. When `/lab run L4`
   runs, `L4.1` holds:
   - the new file with `price(order)` and the body `Effect.die(['todo', order])`;
   - the move;
   - two `it.effect.fails` tests;
   - a green `make check`.

   `Orders.place` is not touched in `L4.1`. Its new parameter lands with the bodies. The Rules and
   Design passes review `L4.1`, and the owner reads it before any body exists. · seam: `git show
   --stat <L4.1>`; `git show <L4.1> | grep -c 'it.effect.fails'`
2. **The owner moves the new file.** Given the owner moves the new file while reading the skeleton:
   - `L4.3 (OWNER)` holds the move alone;
   - `L4.4`, with no source, holds `lab.md` alone, with the row redrawn to the new path and ending
     `(L4.3)`;
   - the bodies round is briefed from the code and that row.

   The bodies' review covers the range from `L4.2 (REVIEW)` to the bodies round, so it sees `L4.3`.
   · seam: `git show --stat -M <L4.3>` lists the rename and not `lab.md`; `git show --stat <L4.4>`
   lists `lab.md` alone
3. **A rejected skeleton.** Given the owner rejects the skeleton whole, the next round is `:rewind:
   revert(<slug>): L4.3 Revert L4.1 and L4.2`, and the step goes back to its Shape. · seam: the
   revert's subject names both rounds
4. **No new unit.** Given a step that only moves a module, changes an existing signature or fixes a
   bug, it runs whole: one commit, then its review, then the owner. The same holds for a `[DO]` and
   for a step the owner lets run unattended. · seam: the step's first round holds no
   `Effect.die('todo')`
5. **The round cap.** Given `L4` has 12 rounds that change files outside the ticket's folder, with
   its `lab.md`-only redraws not counted, and the owner asks for one more change:
   - the main session writes `[N:ai] Stop (12 rounds): …`;
   - the step goes back to its Shape.

   The step's close still runs at the cap. · seam: the Rounds search with `-- . ':!docs/tickets'` `|
   wc -l`
6. **`implement` reviews like `run`.** Given `/lab implement L4` on a settled Shape, the owner first
   sees code after its review and the `REVIEW` round. · seam: the order of the step's rounds
7. **A build step with no Shape.** Given a build step at round 7 with no `### Shape`, it goes back
   to its Shape before round 8. · seam: `lab.md` shows `### Shape` before round 8's commit

### Shape

**Already there:**
- **Point 1 (skeleton):** rail 4 (`.claude/skills/lab/SKILL.md:33-35`) already names
  `it.effect.fails` over `Effect.die('todo')`, but inside one commit, with no read by the owner
  between form and bodies. In code there is no `it.effect.fails` (`git grep -n "it\.effect\.fails"
  -- application apps kernel packages runtime scripts`).
- **Point 2 (redraw after an `OWNER` round):** none. Rail 1 (`:22-24`) commits the owner's edits,
  and nothing redraws the Shape.
- **Point 3 (no build step without a Shape):** in part. `implement` (`:164-165`) and `run` (`:175`)
  need a settled Shape, and Every move step 5 (`:99-100`) drafts one for a `[DO]`. Nothing covers a
  step already some rounds in.
- **Point 4 (round cap):** none in the skill. The `[D]` sits in `lab.md:199-201`.
- **Point 5 (`implement` reviews like `run`):** `run` (`:185-187`) and a micro change (`:74`)
  already review before the owner reads. `implement` shows the diff after the Rules pass alone
  (`:172-174`).

**Decisions:**
1. **`one-change-per-commit`, settled by the owner on 2026-12-17:** "commit should include
   deliverable part wich could be reviewd at once without looking in differrent commits. Each step
   could be done with multiple commits, but commits should be comperhansive and sinle unit of change
   and meaning."
   - So a step may land as several commits, each one unit that is read whole and green without
     opening another. A skeleton is one such unit, its bodies another.
   - Rail 5 (S4) is rewritten in these words, so the skill's rows hold under the owner's words
     whatever happens to the rule.
   - The rule still says "a step of a planned change, or a task … never a part of it alone", which
     reads narrower than the owner means. Row C1 brings its text to the owner's meaning and waits
     for the owner's yes.
   - Until C1 lands, a skeleton's commit body quotes the owner's words as the instruction that
     `two-rules-pull-apart` step 1 asks for.
2. **`mattpocock-skills:tdd`** forbids "writing all tests first" and asks for "one test → one
   implementation" (its `SKILL.md:32,37`, plugin 1.3.1). A skeleton writes each Example's test at
   once. These are the Examples the owner settled, and the bodies round still takes them one at a
   time, each run red. Row I3 states the departure.
3. **Review, "One round per step or branch"** (`SKILL.md:210`). A step with a skeleton gets two
   review rounds:
   - the skeleton gets Rules and Design;
   - its bodies get Intent, Hunt and Rules, with no second Design (Assumed below).
4. **The pairing path goes.** `implement` showed the diff after the Rules pass alone; now every
   agent commit reaches the owner reviewed. That ends `docs/knowledge/sdd.md:47`'s "its commit shown
   to you before its review". A `[DO]` runs whole and is reviewed like a micro change. The wait it
   adds for the owner is not measured.
5. **The Shape's redraw is a round of its own.** It is `lab.md` alone, with no source, right after
   the `OWNER` round it records. The `OWNER` commit stays the owner's alone. Cost: one more commit
   per `OWNER` round that changes what a Shape row states. That commit is not counted toward the
   cap. A row the owner wrote is struck, not rewritten (`SKILL.md:124`).
6. **What the cap counts.** It counts only a build step's rounds that change a file outside the
   ticket's folder, with the close never counted.
   - Run on this lab's 9 `L0` rounds: the Rounds search finds 9, and with `-- . ':!docs/tickets'` it
     finds 0.
   - A skeleton step's counted floor is 2 to 4 rounds: the skeleton and the bodies, plus a `REVIEW`
     after each when it has findings. That leaves 8 to 10 rounds for `OWNER` rounds and fixes.
   - A learn step keeps its line budget instead of a cap (`SKILL.md:143-145`).
7. **Biome refuses an unused parameter.** `make lint` runs with `--error-on-warnings`. Probed on a
   scratch copy with the tree's config:
   - `(quantity: number) => Effect.die('todo')` fails `noUnusedFunctionParameters`, and the printed
     fix renames the parameter to `_quantity`;
   - `Effect.die(['todo', quantity, price])` passes Biome and `tsc` 7.0.2 (strict,
     `noUnusedParameters`);
   - `Layer.succeed(Orders, { place: () => Effect.die('todo') })` passes both too.

   So a stub names the parameters it leaves unused, and the signature line stays unchanged in the
   bodies' diff.
8. **`it.effect.fails` is `register(it.fails)`** (`repos/effect/packages/vitest/src/index.ts:299`).
   Probed with vitest 5.1.0 and @effect/vitest 4.2.1:
   - over `Effect.die('todo')`: "1 expected fail", green;
   - over a body that passes: "Expect test to fail", red.

   So the bodies round has to make each test plain, and `make check` catches it if it does not.
9. **A skeleton holds new units only.** A changed signature of an existing unit keeps its body and
   lands with the bodies. Stubbing that body would make the unit's existing tests and callers die.
   This is reasoned, not run.

**Rows.** Each new text is given in full, and each replaces the passage quoted for it.

**S1. `.claude/skills/lab/SKILL.md`, rail 1** (`:22-24`). It replaces "Commit the owner's as an
`OWNER` round of the step they touch."
```
1. **The owner's edits first.** Before you write anything, read `git status --short`. At the
   session's first move, ask whose the changes are; later, a change this session did not make is
   the owner's. Commit the owner's as an `OWNER` round of the step they touch, after reading its
   diff. Where it changes what a Shape row states (a unit's folder, name or signature, a model's
   fields, a table), the next round, `lab.md` alone and with no source, redraws each such row as
   the code now stands, ending in that `OWNER` round's id; a row the owner wrote is struck, the
   new one under it.
```

**S2. SKILL.md, rail 3** (`:28-32`). It replaces "fixes, go back to the intent. Each stop is a line
…".
```
3. **Stop.** `[!]`, or a phrase such as "too much", "hack?", "do we need this?", stops the whole
   move; then show by a run what goes: delete the candidate, run, show what broke. Stop yourself
   on something not asked for, the same thing fixed twice, or a test weakened; after two failed
   fixes, go back to the intent; before a build step's 13th round that changes a file outside the
   ticket's folder (the search of **Rounds** with `-- . ':!docs/tickets'`, an `OWNER` one counted
   like any other, the close never), go back to its Shape (Every move step 5). Each stop is a line
   `[N:ai] Stop (<signal>): <what went>` in the step's Notes.
```

**S3. SKILL.md, rail 4** (`:33-35`). It replaces the whole rail; the stub's content moves to row I3.
```
4. **Form, then red, then green.** A build step that adds a unit (a new file, or a new signature
   in an existing file) lands its form first as a skeleton round, as the `implementer`'s
   definition says, which the owner reads as code before the bodies; a step with no new unit, and
   one the owner lets run unattended, runs whole. A behaviour is a failing test first, through the
   interface the Shape names, as `behaviour-lands-with-its-failing-test` asks; a check, as
   `check-change-seen-failing` asks.
```

**S4. SKILL.md, rail 5** (`:36-41`). It replaces "One step, one commit, one author …" and "splits
into steps, never into commits. The rounds after it are …".
```
5. **Each commit one unit, one author** (`one-change-per-commit`): a commit is one deliverable
   unit of change and meaning, read whole without opening another commit, and green; an agent's
   lands with its `lab.md` lines, reviewed, before the owner reads it. A step is one such commit,
   or its skeleton and then its bodies (rail 4); a Shape names a step's commits where it has more
   than one. A step past ~400 changed lines of code and tests splits into steps. Its other rounds
   are the owner's edits as `OWNER`, the Shape's redraws (rail 1), each review's fixes as one
   `REVIEW`, and the step's close. A commit the owner has seen is never amended or squashed:
   revert it while it is the branch's last, else fix forward. The owner's "don't commit" holds
   until their next "commit", which covers only what exists then.
```

**S5. SKILL.md, Micro or macro** (`:73-74`). It replaces "as one commit, as `run` does;".
```
  wait for the go. Then an `implementer` builds it through to the end as one commit, as `run`
  does a step with no skeleton; the owner's request stands for Intent and Shape and is quoted in
```

**S6. SKILL.md, Every move step 3** (`:94-95`). It replaces "section and the diff of each `OWNER`
round rail 1 made." Rail 1 now reads that diff.
```
3. **Read** `lab.md` whole at the session's first move and after a compaction; later, the step's
   section. A build step whose section holds no `### Shape` goes back to its Shape (step 5) before
   its next round, however many rounds it has.
```

**S7. SKILL.md, Every move step 5** (`:117-118`). It replaces "what it assumed; you write the result
into `lab.md`." This is the one "back to the Shape" path that S2, S6 and S10 call.
```
   step 4 says, fixed in the draft by the same `shaper` or put to the owner, as its author misses
   what it assumed; you write the result into `lab.md`. **Back to the Shape**, at a build step's
   round cap (rail 3), on a skeleton the owner rejects whole (its rounds first undone by a
   `revert` round, as **Rounds** says) and on a build step with no `### Shape` (step 3): its
   `shaper` redraws the Shape from the code that stands, and the owner closes the step there, its
   rest a new step, or settles the redraw, from which the round cap counts again.
```

**S8. SKILL.md, Your move** (`:157-158`). It replaces "`[DO]` as `implement` does;".
```
  run or wide reading; `[DO]` by an `implementer` as one commit, as `run` does a step with no
  skeleton; `[D]` as its line in Knowledge, in the commit that settles it; `[R]` as `research`
  does.
```

**S9. SKILL.md, `implement`** (`:170-174`). It replaces "A build step goes whole to an
`implementer`, checked as `run` says: … then show the diff and wait for the word."
```
  answer and proof come back, a command or a snippet of at most 20 lines. A build step runs as
  `run` says, its review whole before the owner reads it.
```

**S10. SKILL.md, `run`**, two passages.

The opening (`:175-178`) replaces "given the folder, the step id, its round's id, the neighbours …".
```
- **`run L<n>`:** a build step whose Shape the owner has settled goes to an `implementer`,
  given the folder, the step id, its round's id and which round it is (a skeleton, the bodies
  after one, or the step whole), the neighbours its Shape names and, in a worktree, the order to
  read rules from that tree. First tell the owner in a few lines what the step will produce: each
  file or rule it changes, and how.
```
The close of the move (`:185-189`) replaces "Then `review`, its fixes … one commit; then propose the
Output … this way."
```
  Then `review`, its fixes handed to the same `implementer` as one fix pass, one commit. A
  skeleton then goes to the owner as its diff; rejected whole, it goes back to the Shape (Every
  move step 5), else its bodies go on the owner's word to the same `implementer` by
  `SendMessage`, drawn from the code and the Shape as they then stand. After the bodies, or the
  step whole, propose the Output and present the step, its commits, findings and duration, with
  the diff of each `first of its kind` row, which the owner reads whole. Several settled steps run
  unattended only on the owner's word, as a workflow that gives each step to an `implementer`
  this way.
```

**S11. SKILL.md, Review intro** (`:210`). It replaces "One round per step or branch, in fresh
contexts;".
```
One round per step or branch, a skeleton and its bodies each a round of its own, in fresh
contexts; no pass runs again unless the owner asks.
```

**S12. SKILL.md, Review step 2** (`:213-215`). It replaces "…search of **Rounds**; for `all` …".
```
2. **The range** is `git diff <base> <end>`: for `L<n>`, from the parent of the step's oldest
   round to its newest, both found by the subject search of **Rounds**; for a skeleton, that one
   round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
   owner's rounds between are seen; for `all` and a micro change, from the Base `lab.md` names,
   else `git merge-base main HEAD`, to `HEAD`.
```

**S13. SKILL.md, Review step 3** (`:217-220`). It replaces "range, and nothing else. A range of
docs, config or moves alone gets …".
```
   pass, the range, its sources, the word limit of 400 and the findings already decided on this
   range (for bodies, on their skeleton too), and nothing else. A skeleton gets Rules and Design,
   its bodies Intent, Hunt and Rules; a range of docs, config or moves alone gets Intent and
   Rules, and Hunt too when it changes a guard (a lint config or plugin, a manifest's `exports`
   or dependencies, a permission list, a hook).
```

**I1. `.claude/agents/implementer.md`, description** (`:4-5`). It replaces "commits it as one green
commit and reports it."
```
  Builds one lab step, or a micro change's plan, whose Shape the owner settled, test first,
  commits it, or its skeleton and then its bodies, each as one green commit, and reports it.
  Spawned by /lab run. Never pushes or amends.
```

**I2. implementer.md, the opening** (`:20-21`). It replaces "a lab and one step id, a micro change's
plan, or a fix pass for either."
```
You are **implementer**. `/lab run` gives you a lab, one step id and its round (a skeleton, the
bodies after it, or the step whole), a micro change's plan, or a fix pass for any. You take it to
ready for review and stop.
```

**I3. implementer.md, a new bullet after "Test first"** (after `:31`). It replaces the stub's
content that S3 cuts from rail 4.
```
- **A skeleton** is the step's form alone, its new units only: each new file and each new
  signature the Shape names, a new declaration with no body (a model's fields, a table) whole,
  and the step's moves and renames of existing code; each new body `Effect.die('todo')`, naming
  the parameters it leaves unused (`Effect.die(['todo', quantity])`) so the signature line stays
  unchanged in the bodies' diff; each Example's test at once as `it.effect.fails`, against
  `tdd`'s one test at a time, as they are the Examples the owner settled. A changed signature of
  an existing unit keeps its body and lands with the bodies. The bodies round makes each test
  plain, one at a time, run red before its body, as `behaviour-lands-with-its-failing-test` asks.
```

**I4. implementer.md, "One commit for the step"** (`:32-33`; `:34` stays). It replaces "**One commit
for the step** (`one-change-per-commit`), committed only behind the check's".
```
- **One commit a round** (`one-change-per-commit`): the step whole, its skeleton or its bodies,
  as the brief names; committed only behind the check's status, `make check && git add <paths> &&
```

**I5. implementer.md, Report › Verification** (`:59`). It replaces "each Example's test, run red."
```
- **Verification:** each command run, with its trimmed output; each Example's test, run red (a
  skeleton's, passing as `fails`).
```

**H1. `.claude/agents/shaper.md`, the opening** (`:11-14`). It replaces "Later the main session may
send you the review's findings decided against the draft: return the whole revised Shape."
```
You are **shaper**. `/lab` gives you a step's goal, the lab's Intent, Knowledge and the step's
`Later` lines, and the paths it concerns; you return its Shape, which the owner settles before
any code, naming the step's commits where it lands as more than one. Later the main session may
send you the review's findings decided against the draft, or a step that goes back to its Shape:
return the whole Shape, revised, or redrawn from the code that stands, each row marked built,
changed by its round's id, or still to build.
```

**R1. `.claude/agents/reviewer.md`, the opening** (`:12-16`). It replaces "Given a draft Shape
instead, you judge its rows, their files and neighbours as the diff they will become."
```
You are **reviewer**, one pass over a committed range, in a fresh context on purpose: you judge
the diff, not how it was made. Given a draft Shape instead, you judge its rows, their files and
neighbours as the diff they will become; given a skeleton, whose bodies die and whose tests
expect to fail on purpose, its form, never a missing body. The brief names the pass, the range,
the sources, the word limit and the findings already decided, which you do not raise again. Read
the sources it names; open more only when the diff touches a contract they do not quote, and say
so.
```

**T1. `docs/tickets/_template/lab.md`, the Shape placeholder** (`:29-33`). It replaces "<Settled by
the owner: `Already there:`, … partial, error.>".
```
<Settled by the owner, and redrawn after each `OWNER` round that changes what a row states:
`Already there:`, `Decisions:`, then a row per unit (a function, a service, where the rule lives,
an error, the interface its test goes through) with its neighbour, and the step's commits where
it lands as more than one. A wire shape (a route, a message or a column another process reads)
adds what its caller sees, its errors by name and status and, for a message, what a second
delivery does; a web component adds its five states: ideal, empty, loading, partial, error.>
```

**D1. `docs/knowledge/sdd.md`**, four passages.

The Mermaid lines (`:14-18`) replace the "you pair" and "run" branches through `RV --> C … --> S`.
```
  S -->|"new unit"| SK["skeleton: files, signatures, stubs"]
  SK --> RS["review: Rules, Design"] -->|"you move, rename"| B["bodies"]
  S -->|"no new unit"| B
  B --> RV["review L&lt;n&gt;"] -->|"you read it"| C["close L&lt;n&gt;"]
  C -->|next step| S
```
Line `:24` replaces "one green commit per step that you can view at once".
```
Both build the same way: a failing test first, green commits you each view at once without
opening another (a step's skeleton, then its bodies), fresh reviewers once per range, a check you
can repeat. What differs is the
```
Lines `:47-48` replace "A macro step goes one of two ways: … before you see it."
```
A macro step reaches you reviewed: first its skeleton (new files and signatures, each body a
stub, each example's test passing as an expected failure), where you move and rename, then its
bodies; a step with no new unit comes whole. Past 12 rounds that change code it stops and goes
back to its Shape with you.
```
Line `:60` replaces the table row "A step as one green commit, viewed at once; …".
```
| A commit as one unit of change you view at once, green; a step past ~400 lines split into steps | a functionality spread over diffs, none of which shows it working | your words of 2026-12-14 and 2026-12-17 (a step may take several commits, each a whole unit of change and meaning); DORA 2025 on small batches, kept by the step's size |
```

**C1. OUTSIDE THE SCOPE, AWAITS THE OWNER'S YES. `.claude/rules/workflow/commit-scope.md`,
`one-change-per-commit` › Requirement** (`:5-10`). It replaces "one functionality a reader can view
at once, whole and green … never a part of it alone;". The one-author clause, the reading-order
clause, Applicability, Purpose and Tier stay as they are.
```
- **Requirement:** one deliverable unit of change and meaning, its tests and docs with it, that a
  reader reviews whole without opening another commit, green under the command that runs every
  gate, which the project's instructions name; a step of a planned change or a task lands as one
  such commit or several (`a function here, its tests in the next` → `a unit's form, each new
  body a stub and each test expected to fail, then its bodies`); and one author: the agent's
  work, the owner's edits and a review's fixes are each a commit of their own, a later one
  holding only something new. Its body names the reading order, from the model to its callers
  and tests, as the diff lists files by path.
```

**Visible check:**
- `make check` exits 0. It holds the 100-column width and the backticked paths of the skill, the
  agents, `sdd.md` and, after C1, the rule.
- `wc -l .claude/skills/lab/SKILL.md` shows about 299.
- Then ask the owner whether to run the replays, naming their cost, as
  `toolkit-replays-on-the-owners-word` asks.
- On the next real build step, the owner can check by these commands:
  - `git log --oneline -E --grep='^:[a-z0-9_-]+: [a-z]+\(<slug>\): (L[0-9]+\+)*L<n>(\+L[0-9]+)*[. ]'
    <Base>..HEAD` lists the skeleton round first;
  - the same command with `-- . ':!docs/tickets'` counts 12 rounds or fewer;
  - `git show <skeleton> | grep -cE "Effect\.die\(|it\.effect\.fails"` is above 0;
  - for each `(OWNER)` round where `git show --stat -M` shows a rename (`=>`), the next round's stat
    lists `lab.md` alone.
- The measure the step exists for: the count of `(OWNER)` rounds that move code or reshape an API
  after the bodies round, against spend-limits' 18 in L1 and L2.

### Notes

- [N:ai] Assumed: a skeleton gets the Rules and Design passes, and its bodies get Intent, Hunt and
  Rules with no second Design, as the owner settled the form on code. Striking this adds one Design
  reviewer per step on the bodies (`opus high`, a 600-word limit), which may raise again a form the
  owner settled.
- [N:ai] Assumed: without R1's line, a Hunt or Design reviewer reads a dying body as a bug. This was
  not run.
- [N:ai] Assumed: a micro change keeps its one commit and gets no skeleton, as its condition already
  asks for "a signature the owner can write now".
- [N:ai] Assumed: `docs/knowledge/sdd.md` (row D1) is the lab's explainer for people and
  `docs/tickets/_template/lab.md` (row T1) is the lab skill's own template. Neither is a rule nor a
  `CLAUDE.md`, so both are inside the owner's scope as I read it.
- [N:ai] Assumed: "skeleton" means skeleton code here: stubs behind real signatures that do not run.
  It is not `sdd.md:86`'s "walking skeleton", a thin slice that does run. The word is kept as the
  owner's.
- [Q:ai] Apply C1's rule text? Recommended: yes.
- [D] (the owner, 2026-12-17: "ok allow all", to three questions put together: C1's rule text,
  this Shape, and the rulesets of L2) The Shape is settled as drafted, its `Assumed:` lines
  standing, and row C1 lands with it: the one change outside the ticket's scope this step makes.
- Later: fold `implement` into `run`, two moves that now build a step the same way —
  `.claude/skills/lab/SKILL.md:164-189` — open
- Later: mark a skeleton in its subject (`(FORM)`), which pays only if a step holds more than one
  skeleton — `.claude/skills/lab/SKILL.md:262-270` — open

**Unverified:**
- **A real skeleton commit under every gate.** Only these were seen, on scratch copies with the
  tree's versions:
  - vitest: `it.effect.fails` over `Effect.die('todo')` gave "1 expected fail", and over a passing
    body gave "Expect test to fail";
  - Biome `--error-on-warnings`: it refuses an unused parameter and passes the two forms in Decision
    7;
  - `tsc` 7.0.2: it passes both forms.

  Not run: `effect-tsgo` diagnostics, `migration-check` for a table in a skeleton,
  `api-client-check`, a web component's stub, and the e2e run.
- **The pathspec count around merges.** It was seen to filter this lab's 9 `L0` rounds down to 0. A
  merge round may be left out by git's history simplification, which I did not check.
- **The changed-signature case.** That stubbing an existing unit's body would turn its tests and
  callers red is reasoned, not run.
- **The new lines' effect on agents.** It is not shown that a skeleton cuts the owner's form rounds;
  the research says the same of a fuller Shape. Nor was any of these run with and without its line:
  that the preloaded `tdd` yields to I3, that reviewers given R1 stop reporting stubs, or that an
  `implementer` continued by `SendMessage` after a long read by the owner keeps its context
  usefully.
- **The size of the skill.** The line counts come from the drafts, not from an edited file.

### Output

<Proposed at the step's close.>

## Knowledge

<Only an accepted [D] or Output.>

## Later

- The squash recipe's check (`git diff L...S` unchanged by the sync) as a script — L4 — open
- Whether GitHub's "changes since your last review" reads well over forward merges — L2 — open
- The 65,536-character limit of a PR body, undocumented by GitHub — L4 — open
- `sdd.md`'s three unreproduced numbers — docs/knowledge/sdd.md:55,66, decisions.md:3160 — open
- alchemy-move's `lab.md` merged with a stale Map and Knowledge — research/harness-present.md — open
